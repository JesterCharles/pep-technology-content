/* Dockerfile reader for the practice editor: instructions, stages and working directories. */
function dfParse(text){var lines=text.split('\n'),out=[],buf='',start=0;
  for(var i=0;i<lines.length;i++){var raw=lines[i],t=raw.trim();if(!buf){start=i+1;}
    if(!buf&&(!t||t.charAt(0)==='#')){continue;}
    if(/\\$/.test(t)){buf+=t.slice(0,-1)+' ';continue;}
    buf+=t;var m=buf.match(/^(\S+)\s*(.*)$/);out.push({line:start,op:m[1].toUpperCase(),args:m[2],raw:buf});buf='';}
  return out;}
function dfWords(args){var a=args.trim();if(a.charAt(0)==='['){try{return JSON.parse(a).map(String);}catch(e){return null;}}return a.split(/\s+/).filter(Boolean);}
var DF_OPS={FROM:1,WORKDIR:1,COPY:1,ADD:1,RUN:1,ENV:1,ARG:1,EXPOSE:1,CMD:1,ENTRYPOINT:1,USER:1,LABEL:1};
/* Multi-stage Dockerfile checks for the practice editor (no engine; rules only). */
function dfStages(text){var ins=dfParse(text),st=[],P=[];
  ins.forEach(function(x){if(!DF_OPS[x.op]){P.push({line:x.line,kind:'limit',msg:x.op+' is not supported in this practice editor.'});return;}
    if(x.op==='FROM'){var f=x.args.split(/\s+/).filter(function(w){return w.indexOf('--')!==0;});st.push({line:x.line,image:(f[0]||'').toLowerCase(),name:/^as$/i.test(f[1]||'')?(f[2]||'').toLowerCase():null,cwd:'/',steps:[]});return;}
    var s=st[st.length-1];if(!s){P.push({line:x.line,kind:'error',msg:'Every Dockerfile starts with FROM.'});return;}
    if(x.op==='WORKDIR'){var w=x.args.trim();s.cwd=w.charAt(0)==='/'?w:(s.cwd.replace(/\/$/,'')+'/'+w);}
    x.cwd=s.cwd;s.steps.push(x);});
  return {st:st,P:P};}
function pjoin(a,b){if(b.charAt(0)==='/'){return b;}return (a==='/'?'':a.replace(/\/$/,''))+'/'+b.replace(/^\.\//,'');}
function copyWords(x){var w=dfWords(x.args.replace(/--\S+/g,''))||[];return w;}
function fromOf(x){var m=x.args.match(/--from=(\S+)/);return m?m[1].toLowerCase():null;}
function t3Check2(text){var r=dfStages(text),st=r.st,P=r.P,out=[];
  var last=st[st.length-1],first=st[0];
  if(st.length<2){P.push({line:last?last.line:1,kind:'error',msg:'Add a second stage: a new FROM line on a JRE image.'});}
  if(first&&!first.name){P.push({line:first.line,kind:'error',msg:'Name the build stage with AS so the second stage can copy from it.'});}
  if(first&&!/jdk/.test(first.image)){P.push({line:first.line,kind:'error',msg:'The build stage needs a JDK image to compile, such as eclipse-temurin:25-jdk.'});}
  if(st.length>=2&&(!/jre/.test(last.image)||/jdk/.test(last.image))){P.push({line:last.line,kind:'error',msg:'The last stage should start FROM a JRE image, such as eclipse-temurin:25-jre: it only runs the jar.'});}
  /* A runtime older than the JDK that compiled the jar stops at start. */
  function jv(im){var m=im.split(':').pop().match(/^(\d+)/);return m?+m[1]:null;}
  if(st.length>=2&&/jdk/.test(first.image)&&/jre/.test(last.image)&&jv(first.image)&&jv(last.image)&&jv(last.image)<jv(first.image)){P.push({line:last.line,kind:'error',msg:'Java '+jv(last.image)+' cannot run a jar compiled with Java '+jv(first.image)+': use the same version or a newer one.'});}
  var pkg=first&&first.steps.filter(function(x){return x.op==='RUN'&&/mvnw?\b.*\bpackage\b/.test(x.args);})[0];
  var target=pkg?pjoin(pkg.cwd,'target'):null,jarDest=null,jarUnknown=false;
  if(st.length>=2){var copies=last.steps.filter(function(x){return x.op==='COPY'||x.op==='ADD';});
    if(!copies.length){P.push({line:last.line,kind:'error',msg:'The last stage copies nothing yet: copy the jar from the build stage with COPY --from.'});}
    copies.forEach(function(x){var w=copyWords(x),src=w[0]||'',dst=w[w.length-1]||'';
      if(fromOf(x)!==(first.name||'#')&&fromOf(x)!=='0'){P.push({line:x.line,kind:'error',msg:'Copy from the build stage with --from='+(first.name||'<stage name>')+'; plain COPY reads your project folder and would ship the source.'});return;}
      if(w.length!==2||!/\.jar$/.test(src)||!target||src.replace(/\/[^\/]*$/,'')!==target){P.push({line:x.line,kind:'error',msg:'Copy only the packaged jar: it is in '+(target||'<build workdir>/target')+'/ in the build stage. Copying a whole folder ships the source and the Maven cache.'});return;}
      var base=src.split('/').pop();if(!/\.jar$/.test(dst)&&(dst==='.'||/\/$/.test(dst))){if(/[*?]/.test(base)){jarUnknown=true;P.push({line:x.line,kind:'limit',msg:'A wildcard jar copied into a folder keeps its build name, which this practice editor cannot know. Copy it to a file name such as app.jar.'});return;}var dir=dst.replace(/\/+$/,'');jarDest=(dir===''||dir==='.')?pjoin(x.cwd,base):pjoin(pjoin(x.cwd,dir),base);return;}if(!/\.jar$/.test(dst)){P.push({line:x.line,kind:'error',msg:'Give the copied jar a file name, such as app.jar.'});return;}
      jarDest=pjoin(x.cwd,dst);});
    var start=last.steps.filter(function(x){return x.op==='ENTRYPOINT'||x.op==='CMD';}).pop();
    var runs=last.steps.filter(function(x){return x.op==='RUN'&&/java\b.*-jar/.test(x.args);})[0];
    if(runs){P.push({line:runs.line,kind:'error',msg:'RUN only happens during the build. Start the jar with ENTRYPOINT instead.'});}
    if(!start){P.push({line:last.line,kind:'error',msg:'Start the jar with ENTRYPOINT ["java", "-jar", "<the jar you copied>"].'});}
    else if(!dfWords(start.args)){P.push({line:start.line,kind:'error',msg:'The [ ... ] form needs double quotes around every word and a comma between them, or Docker does not read it as a list.'});}
    else{var w=dfWords(start.args),i=w.indexOf('-jar');var jar=(w[0]==='java'&&i>0&&w[i+1])?pjoin(start.cwd,w[i+1]):null;
      if(!jarUnknown&&(!jar||jar!==jarDest)){P.push({line:start.line,kind:'error',msg:'The start command must run exactly the jar you copied'+(jarDest?' ('+jarDest+')':'')+'.'});}}}
  if(st.length>=2){out.push('Final image (simulated contents):');out.push('  base '+last.image+(/jre/.test(last.image)?': Java runtime only':''));if(jarDest){out.push('  '+jarDest+' from stage '+first.name);}out.push('Left behind in stage '+(first.name||'1')+': JDK, Maven cache, src/');}
  return {problems:P,output:out,ok:!P.length,summary:'The final image holds only a JRE and the jar.',note:!P.length?'The JDK stage packages the jar; the JRE stage holds only the runtime and the jar.':''};}
function t3Check3(text){var r=dfStages(text),st=r.st,P=r.P,out=[];var last=st[st.length-1],first=st[0];
  if(st.length<2){P.push({line:last?last.line:1,kind:'error',msg:'Add a second stage: FROM an nginx image.'});}
  if(first&&!first.name){P.push({line:first.line,kind:'error',msg:'Name the Node stage with AS so nginx can copy from it.'});}
  if(st.length>=2&&!/^(docker\.io\/)?(library\/)?nginx(:|@|$)/.test(last.image)){P.push({line:last.line,kind:'error',msg:'Serve the site from an nginx image, such as nginx:alpine. Node is only needed to build.'});}
  var bld=first&&first.steps.filter(function(x){return x.op==='RUN'&&/npm run build/.test(x.args);})[0];
  if(first&&!bld){P.push({line:first.line,kind:'error',msg:'Keep RUN npm run build in the Node stage: it writes dist.'});}
  var dist=bld?pjoin(bld.cwd,'dist'):null;
  if(st.length>=2){var copies=last.steps.filter(function(x){return x.op==='COPY'||x.op==='ADD';});
    if(!copies.length){P.push({line:last.line,kind:'error',msg:'The nginx stage copies nothing yet: copy the built files with COPY --from.'});}
    copies.forEach(function(x){var w=copyWords(x),src=(w[0]||'').replace(/\/\.?$/,''),dst=(w[w.length-1]||'').replace(/\/$/,'');
      if(fromOf(x)!==(first.name||'#')&&fromOf(x)!=='0'){P.push({line:x.line,kind:'error',msg:'Copy from the Node stage with --from='+(first.name||'<stage name>')+'; plain COPY reads your folder, where dist may be missing or stale.'});return;}
      if(w.length===2&&dist&&src===dist+'/*'){P.push({line:x.line,kind:'error',msg:'With /* Docker copies what is inside each matched folder, so dist/assets loses its folder and the page cannot find those files. Copy '+dist+' itself.'});return;}
      if(w.length!==2||src!==dist){P.push({line:x.line,kind:'error',msg:'Copy only '+(dist||'<build workdir>/dist')+', the built site. Anything more brings node_modules and the source along.'});return;}
      var dabs=(dst===''||dst==='.')?x.cwd:pjoin(x.cwd,dst);if(dabs.replace(/\/+$/,'')!=='/usr/share/nginx/html'){P.push({line:x.line,kind:'error',msg:'nginx serves files from /usr/share/nginx/html: copy dist there.'});}});}
  if(st.length>=2){out.push('Final image (simulated contents):');out.push('  base '+last.image);if(dist){out.push('  /usr/share/nginx/html <- '+dist+' from stage '+first.name);}out.push('Left behind: Node, node_modules, source');}
  return {problems:P,output:out,ok:!P.length,summary:'nginx serves only the built dist folder.',note:!P.length?'Node built the files; nginx serves only dist.':''};}
