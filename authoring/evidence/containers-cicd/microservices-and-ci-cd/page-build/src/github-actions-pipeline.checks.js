/* Workflow checks for the practice editors (yamlLite from compose-lite.js; rules only, nothing is run). */
function ghObj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function ghList(v){return v==null?[]:Array.isArray(v)?v:[v];}
function ghSteps(job){return ghList(ghObj(job).steps).map(ghObj);}
function ghFind(steps,re){for(var i=0;i<steps.length;i++){if(re.test(String(steps[i].uses||''))){return i;}}return -1;}
function ghLoad(text){var y=yamlLite(text),d=y.doc;return {d:(d&&typeof d==='object'&&!Array.isArray(d))?d:{},P:y.problems.slice()};}
/* A small reader for GitHub expressions: github.* names, 'strings', == != && || ! and parentheses. */
function ghEval(src,ctx){var t=[],re=/\s*(\|\||&&|==|!=|!|\(|\)|'(?:[^']|'')*'|[A-Za-z_][\w.\-]*)/y,m,i=0;src=src.trim();
  while(i<src.length){re.lastIndex=i;m=re.exec(src);if(!m){throw new Error('token');}t.push(m[1]);i=re.lastIndex;while(/\s/.test(src.charAt(i))){i++;}}
  var p=0;function peek(){return t[p];}
  function val(x){var v=x;if(x&&x.k==='id'){if(!(x.n in ctx)){throw new Error('name');}v=ctx[x.n];}return v;}
  function truthy(v){v=val(v);return !(v===''||v===false||v===null||v===0);}
  function prim(){var x=t[p++];if(x===undefined){throw new Error('end');}
    if(x==='('){var v=or();if(t[p++]!==')'){throw new Error('paren');}return v;}
    if(x==='!'){return !truthy(prim());}
    if(x.charAt(0)==="'"){return x.slice(1,-1).replace(/''/g,"'");}
    if(x==='true'){return true;}if(x==='false'){return false;}if(x==='null'){return null;}
    if(/^[A-Za-z_]/.test(x)){return {k:'id',n:x};}throw new Error('token');}
  function eq(){var a=prim();while(peek()==='=='||peek()==='!='){var o=t[p++],b=prim(),x=val(a),y=val(b);
      var same=(typeof x==='string'&&typeof y==='string')?x.toLowerCase()===y.toLowerCase():x===y;a=o==='=='?same:!same;}return a;}
  function and(){var a=eq();while(peek()==='&&'){p++;var b=eq();a=truthy(a)?b:a;}return a;}
  function or(){var a=and();while(peek()==='||'){p++;var b=and();a=truthy(a)?a:b;}return a;}
  var r=or();if(p<t.length){throw new Error('extra');}return truthy(r);}
var GH_PR={'github.event_name':'pull_request','github.ref':'refs/pull/7/merge','github.ref_name':'7/merge','github.base_ref':'main','github.head_ref':'feature','github.ref_type':'branch'};
var GH_MAIN={'github.event_name':'push','github.ref':'refs/heads/main','github.ref_name':'main','github.base_ref':'','github.head_ref':'','github.ref_type':'branch'};
/* Judges the push input: {state:'ok'|'true'|'false'|'plain'|'quotes'|'unreadable'|'pr'|'main', pr, main} */
function ghPush(v){var s=v==null?'false':String(v).trim();
  if(s==='true'){return {state:'true'};}if(s==='false'){return {state:'false'};}
  var m=/^\$\{\{([\s\S]*)\}\}$/.exec(s);
  if(!m){return {state:s.indexOf('${{')>=0?'unreadable':'plain'};}
  if(m[1].indexOf('"')>=0){return {state:'quotes'};}
  try{var pr=ghEval(m[1],GH_PR),mn=ghEval(m[1],GH_MAIN);return {state:pr?'pr':(mn?'ok':'main'),pr:pr,main:mn};}catch(e){return {state:'unreadable'};}}

/* Activity 3: the build job after test. */
function ghBuild(text){var r=ghLoad(text),P=r.P,d=r.d,jobs=ghObj(d.jobs),test=ghObj(jobs.test),b=ghObj(jobs.build),out=[];
  var needs=ghList(b.needs).map(String),steps=ghSteps(b),co=ghFind(steps,/^actions\/checkout@/),bp=ghFind(steps,/^docker\/build-push-action@/);
  var w=bp>=0?ghObj(steps[bp].with):{},bl=cLine(jobs,'build',1);
  var after=needs.indexOf('test')!==-1&&ghList(test.needs).map(String).indexOf('build')===-1;
  var ctxOk=w.context==='.'||w.context==='./',pushOk=w.push===undefined||w.push===null||String(w.push)==='false';
  if(P.length){return {problems:P,output:out,ok:false,ticks:{},summary:''};}
  if(!(d.on&&jobs.test&&test['runs-on'])){P.push({line:1,kind:'error',msg:'Keep the trigger and the test job.'});}
  if(!jobs.build){P.push({line:cLine(jobs,'test',1),kind:'error',msg:'Add a job called build under jobs, level with test.'});}
  else{
    if(!b['runs-on']){P.push({line:bl,kind:'error',msg:'The build job needs a runner.'});}
    if(!after){P.push({line:bl,kind:'error',core:true,msg:'Nothing yet makes build wait for test: compare with how the package example waits for lint.'});}
    if(bp<0){P.push({line:bl,kind:'error',msg:'Keep the docker/build-push-action step in the build job.'});}
    else if(co<0){P.push({line:cLine(steps[bp],'uses',bl),kind:'error',msg:'The runner starts without the repository: add a checkout step before the build step.'});}
    else if(co>bp){P.push({line:cLine(steps[bp],'uses',bl),kind:'error',msg:'The build step runs before the checkout step: the runner has no repository files yet.'});}
    if(bp>=0&&!ctxOk){P.push({line:cLine(w,'context',cLine(steps[bp],'with',cLine(steps[bp],'uses',bl))),kind:'error',msg:'Set context under with, so the build step uses the files that checkout copied.'});}
    if(bp>=0&&!pushOk){P.push({line:cLine(w,'push',cLine(steps[bp],'with',bl)),kind:'error',msg:'This build must not publish the image: check the push input.'});}}
  out.push('Simulated run graph, no workflow was executed:','Tests pass: test ok -> build runs','Tests fail: test failed -> build skipped');
  return {problems:P,output:out,ok:!P.length,summary:'A failing test now stops the image build.',note:!P.length?'build waits for test, so no image is built from failing tests.':'',
    ticks:{needs:!!jobs.build&&after,repo:co>=0&&bp>=0&&co<bp,image:bp>=0&&ctxOk&&pushOk}};}

/* Activity 5: build on every run, publish only from main. */
function ghImages(text){var r=ghLoad(text),P=r.P,d=r.d,jobs=ghObj(d.jobs),b=ghObj(jobs.build),out=[];
  var steps=ghSteps(b),co=ghFind(steps,/^actions\/checkout@/),bp=ghFind(steps,/^docker\/build-push-action@/);
  if(P.length){return {problems:P,output:out,ok:false,ticks:{},summary:''};}
  var bl=cLine(jobs,'build',1),w=bp>=0?ghObj(steps[bp].with):{},pl=bp>=0?cLine(w,'push',cLine(steps[bp],'with',cLine(steps[bp],'uses',bl))):bl;
  var repo=co>=0&&bp>=0&&co<bp,j=bp>=0?ghPush(w.push):{state:'none'},pushOk=j.state==='ok';
  if(!d.on||!b['runs-on']){P.push({line:1,kind:'error',msg:'Keep the triggers and the build job with its runner.'});}
  if(bp<0){P.push({line:bl,kind:'error',msg:'Keep the docker/build-push-action step in the build job.'});}
  else{
    if(co<0){P.push({line:cLine(steps[bp],'uses',bl),kind:'error',msg:'The build step has no checkout before it: the runner starts without the repository.'});}
    else if(co>bp){P.push({line:cLine(steps[bp],'uses',bl),kind:'error',msg:'The build step runs before the checkout step: the runner has no repository files yet.'});}
    if(steps[bp]['if']!==undefined){P.push({line:cLine(steps[bp],'if',bl),kind:'error',msg:'Pull requests must still build the image: leave the build step unconditional and control publishing with push.'});}
    var M={'true':'Pull requests would publish images nobody has reviewed.','false':'Now main never publishes: it should still push.',
      plain:'Without ${{ }} this is plain text, not an expression.',quotes:'Strings inside an expression take single quotes.',
      pr:'Pull requests would still publish: the expression is true on a pull request.',main:'Pushes to main would not publish: the expression is false on main.'};
    if(M[j.state]){P.push({line:pl,kind:'error',core:j.state==='true',msg:M[j.state]});}
    else if(j.state==='unreadable'){P.push({line:pl,kind:'limit',msg:'This practice editor cannot read that expression. Compare github.event_name or github.ref with a quoted string.'});}}
  if(bp>=0){out.push('Simulated run, no workflow was executed:','Pull request: image built, push '+(j.state==='ok'||j.state==='main'?'no':j.state==='true'||j.state==='pr'?'yes':'no'),'Push to main: image built, push '+(j.state==='ok'||j.state==='true'||j.state==='pr'?'yes':'no'));}
  return {problems:P,output:out,ok:!P.length,summary:'Pull requests build the image; only main publishes it.',note:!P.length?'The checkout comes first, and push is true only on a push to main.':'',
    ticks:{repo:repo,push:pushOk&&bp>=0&&steps[bp]['if']===undefined}};}
