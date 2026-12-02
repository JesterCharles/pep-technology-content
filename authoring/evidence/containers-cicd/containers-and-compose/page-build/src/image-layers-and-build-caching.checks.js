/* Dockerfile reader for the practice editor: instructions, stages and working directories. */
function dfParse(text){var lines=text.split('\n'),out=[],buf='',start=0;
  for(var i=0;i<lines.length;i++){var raw=lines[i],t=raw.trim();if(!buf){start=i+1;}
    if(!buf&&(!t||t.charAt(0)==='#')){continue;}
    if(/\\$/.test(t)){buf+=t.slice(0,-1)+' ';continue;}
    buf+=t;var m=buf.match(/^(\S+)\s*(.*)$/);out.push({line:start,op:m[1].toUpperCase(),args:m[2],raw:buf});buf='';}
  return out;}
function dfWords(args){var a=args.trim();if(a.charAt(0)==='['){try{return JSON.parse(a).map(String);}catch(e){return null;}}return a.split(/\s+/).filter(Boolean);}
var DF_OPS={FROM:1,WORKDIR:1,COPY:1,ADD:1,RUN:1,ENV:1,ARG:1,EXPOSE:1,CMD:1,ENTRYPOINT:1,USER:1,LABEL:1};
function t2Check3(text){
  var ins=dfParse(text),P=[],out=[];
  ins.forEach(function(x){if(!DF_OPS[x.op]){P.push({line:x.line,kind:'limit',msg:x.op+' is not supported in this practice editor (FROM, WORKDIR, COPY, RUN are).'});}});
  var from=ins[0];if(!from||from.op!=='FROM'||!/^(docker\.io\/)?(library\/)?node:24/.test(from.args.trim())){P.push({line:from?from.line:1,kind:'error',msg:'Start with FROM node:24-alpine, as in the starter.'});}
  function idx(f){for(var i=0;i<ins.length;i++){if(f(ins[i])){return i;}}return -1;}
  function isCp(x){return x.op==='COPY'||x.op==='ADD';}function srcs(x){var ws=dfWords(x.args.replace(/(^|\s)--\S+/g,' '))||[];return ws.slice(0,-1).map(function(v){return v.replace(/^\.\//,'').replace(/\/+$/,'');});}var SRC=/^(src|public|index\.html|vite\.config\.js)(\/|$)/;
  var pkg=-1,hp=false,hl=false;ins.forEach(function(x,i){if(pkg>=0||!isCp(x)){return;}var s=srcs(x);if(s.some(function(v){return v==='.'||v==='';})){return;}s.forEach(function(v){var b=v.split('/').pop();if(b==='package*.json'){hp=true;hl=true;}if(b==='package.json'){hp=true;}if(b==='package-lock.json'){hl=true;}});if(hp&&hl){pkg=i;}});
  var ci=idx(function(x){return x.op==='RUN'&&/\bnpm ci\b/.test(x.args);});
  var all=idx(function(x){return (x.op==='COPY'||x.op==='ADD')&&/^\.\/?\s/.test(x.args.trim());});
  var bld=idx(function(x){return x.op==='RUN'&&/\bnpm run build\b/.test(x.args);});
  if(ci<0){P.push({line:ins.length?ins[ins.length-1].line:1,kind:'error',msg:'Keep RUN npm ci: it installs the dependencies.'});}
  if(bld<0){P.push({line:ins.length?ins[ins.length-1].line:1,kind:'error',msg:'Keep RUN npm run build: it builds the site.'});}
  var early=[],lateLine=0;ins.forEach(function(x,i){if(!isCp(x)||i===all){return;}if(srcs(x).some(function(v){return SRC.test(v);})){if(ci>=0&&i<ci){early.push(x);}else if(!lateLine){lateLine=x.line;}}});
  early.forEach(function(x){P.push({line:x.line,kind:'error',msg:'This copy brings source in before npm ci, so a source change reruns npm ci. Copy only the package files before RUN npm ci.'});});
  if(all<0&&!early.length){if(lateLine){P.push({line:lateLine,kind:'limit',msg:'Copying the source in parts is not supported in this practice editor; copy it with one COPY . . after RUN npm ci.'});}else{P.push({line:bld>=0?ins[bld].line:(ins.length?ins[ins.length-1].line:1),kind:'error',msg:'Keep COPY . . so the source reaches the image.'});}}
  if(ci>=0&&pkg<0){P.push({line:ins[ci].line,kind:'error',msg:'npm ci needs package.json and package-lock.json copied first: add a COPY of just those two files before it.'});}
  if(pkg>=0&&ci>=0&&pkg>ci){P.push({line:ins[pkg].line,kind:'error',msg:'Copy the package files before RUN npm ci, not after.'});}
  if(ci>=0&&all>=0&&all<ci){P.push({line:ins[all].line,kind:'error',msg:'COPY . . comes before npm ci, so any source change reruns npm ci. Move COPY . . after it.'});}
  if(all>=0&&bld>=0&&bld<all){P.push({line:ins[bld].line,kind:'error',msg:'npm run build needs the source: put it after COPY . .'});}
  var n=ins.filter(function(x){return x.op!=='FROM';}).length+1,hit=false,k=1,ciCached=false;
  out.push('Simulated: docker build after changing only src/App.jsx (shortened)');
  ins.forEach(function(x){if(!DF_OPS[x.op]){return;}var touches=(x.op==='COPY'||x.op==='ADD')&&(/^\.\/?\s/.test(x.args.trim())||/\b(src|public|index\.html|vite\.config\.js)\b/.test(x.args));if(touches){hit=true;}var cached=x.op!=='FROM'&&!hit;if(x.op==='RUN'&&/npm ci/.test(x.args)&&cached){ciCached=true;}
   out.push(' => '+(cached?'CACHED ':'')+'['+(k++)+'/'+n+'] '+x.op+' '+x.args);});
  var ok=!P.length&&ciCached;
  return {problems:P,output:out,ok:ok,summary:ok?'npm ci stayed CACHED after a source-only change.':'',note:ok?'Only the source copy and the build ran; the slow install was reused.':''};}
function t2Check4(text){
  var P=[],have={},lines=text.split('\n');
  var FILES=['package.json','package-lock.json','src','public','index.html','vite.config.js','node_modules','dist','.git','.env'];
  var NEED={'node_modules':'Installed packages are still sent: the build installs them fresh.','dist':'Old build output is still sent.','.git':'Version-control history is still sent.','.env':'A local secrets file is still sent: it must never reach the image.'};
  lines.forEach(function(l,i){var t=l.trim();if(!t||t.charAt(0)==='#'){return;}if(/[!\[]/.test(t)){P.push({line:i+1,kind:'limit',msg:'Patterns with ! or [ are not supported in this practice editor; write plain names.'});return;}
   var n=t.replace(/^\.\//,'').replace(/^\/+/,'').replace(/^(\*\*\/)+/,'').replace(/\/+$/,'');if(/[*?]/.test(n)){var re=new RegExp('^'+n.replace(/[.+^{}()|$\\]/g,'\\$&').replace(/\*+/g,'.*').replace(/\?/g,'.')+'$');FILES.forEach(function(f){if(re.test(f)){have[f]=i+1;}});return;}have[n]=i+1;
   });
  Object.keys(NEED).forEach(function(k){if(!have[k]){P.push({line:lines.length,kind:'error',msg:NEED[k]});}});
  ['package.json','package-lock.json','src','public','index.html','vite.config.js'].forEach(function(k){if(have[k]){P.push({line:have[k],kind:'error',msg:k+': the build needs it. Remove this line.'});}});
  var sent=FILES.filter(function(f){return !have[f];});
  return {problems:P,output:['Sent to the builder: '+sent.join(', '),'Left out: '+(FILES.filter(function(f){return have[f];}).join(', ')||'nothing')],ok:!P.length,summary:'Only what the build needs is sent.',note:!P.length?'The context now holds only what the build needs; secrets and old output stay out.':''};}

/* Checklist ticks for the Dockerfile editors: they read the same problems as the checks and say only which part is in place. */
function ilTicks(text,r){var P=r.problems||[],o=(r.output||[]).join('\n');function has(re){return P.some(function(p){return re.test(p.msg);});}
  if(!dfParse(text).some(function(x){return x.op==='RUN'&&/\bnpm ci\b/.test(x.args);})){return {};}
  return {lock:!has(/npm ci needs package\.json|Copy the package files before/),cache:!has(/brings source in before|COPY \. \. comes before/)&&/CACHED \[\d+\/\d+\] RUN npm ci/.test(o)};}
