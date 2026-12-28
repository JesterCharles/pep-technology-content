/* Checks for the two workflow editors (A2 move a password into a secret, A4 cut a publish job to least access). They
   read the file with yamlLite. */
function sKeys(o){return Object.keys(o||{}).filter(function(k){return k!=='__line';});}
function sObj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
/* A job's own permissions block replaces the top-level one, so it is the one that counts. */
function sPerms(d,job){var own=job.permissions!==undefined&&job.permissions!==null;return {p:own?job.permissions:d.permissions,line:own?cLine(job,'permissions'):cLine(d,'permissions'),over:own&&d.permissions!==undefined&&d.permissions!==null};}
var S_SECRET=/^\$\{\{\s*secrets(\.REGISTRY_PASSWORD|\[\s*'REGISTRY_PASSWORD'\s*\])\s*\}\}$/;
function secCheck2(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),job=sObj(sObj(d.jobs)['sign-in']),step=sObj((job.steps||[])[0]),e=sObj(step.env),run=String(step.run||'');
  function bad(k,line,msg){P.push({line:line,kind:'error',msg:msg,k:k});}
  if(!job['runs-on']||!run){bad('secret',1,'Keep the sign-in job and its step.');}
  var v=String(e.REGISTRY_PASSWORD===undefined?'':e.REGISTRY_PASSWORD),vl=cLine(e,'REGISTRY_PASSWORD',1);
  if(/literal-pw/.test(text)){bad('secret',vl,'The literal value is still in the file.');}
  else if(/^\$\{\{\s*secrets\s*[.\[]/.test(v)&&!S_SECRET.test(v)){bad('secret',vl,'This reads a secret with another name. The repository secret is named REGISTRY_PASSWORD.');}
  else if(!S_SECRET.test(v)){bad('secret',vl,'REGISTRY_PASSWORD is not yet read from the secrets context: reference the secret as the env example does.');}
  if(/\b(echo|cat)\b[^|]*\$\{?\{?\s*(secrets\.|REGISTRY_PASSWORD)/.test(run)&&!/--password-stdin/.test(run)){bad('secret',cLine(step,'run'),'This step would print the secret to the log.');}
  var pr=sPerms(d,job),p=pr.p,pm=sObj(p),ks=sKeys(pm),pl=pr.line,fine=pm.contents==='read'&&ks.length===1;
  if(pr.over&&!fine){bad('perm',pl,'This job has its own permissions block, and it replaces the top-level one. Limit it here, or remove it.');}
  else{
    if(p===undefined||p===null){bad('perm',1,'The permissions block does not yet give contents read access.');}
    else if(typeof p==='string'){bad('perm',pl,'Grant only the one permission this workflow needs.');}
    else if(pm.contents==='write'){bad('perm',pl,'contents: write grants more than this workflow needs: read is enough.');}
    else if(pm.contents!=='read'){bad('perm',pl,'The permissions block does not yet give contents read access.');}
    else if(ks.length!==1){bad('perm',pl,'Grant only the one permission this workflow needs.');}}
  var ok=!P.length,perm=fine;
  return {problems:P,output:['Simulated log, nothing was executed:','Run printenv REGISTRY_PASSWORD | docker login ...','env: REGISTRY_PASSWORD: ***','GITHUB_TOKEN permissions: '+(perm?'contents: read':'(not limited yet)')],ok:ok,
    summary:'The credential left the file, and the token can do only what this job needs.',k:{perm:perm,secret:S_SECRET.test(v)&&!/literal-pw/.test(text)}};}

var S_TOK=/secrets\.GITHUB_TOKEN|secrets\[\s*'GITHUB_TOKEN'\s*\]|github\.token/;
function secCheck4(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),jobs=sObj(d.jobs),jk=sKeys(jobs),job=sObj(jobs[jk[0]]),steps=(job.steps||[]).map(sObj);
  function bad(k,line,msg){P.push({line:line,kind:'error',msg:msg,k:k});}
  if(!jk.length||!steps.length){bad('perm',1,'Keep the publish job and its step.');}
  var pr=sPerms(d,job),p=pr.p,pm=sObj(p),ks=sKeys(pm),pl=pr.line||1,permOk=false;
  {
    if(p===undefined||p===null){bad('perm',1,'Add a permissions block that grants only what this job uses.');}
    else if(typeof p==='string'||ks.some(function(k){return k!=='contents'&&k!=='packages';})||pm.contents==='write'){bad('perm',pl,'Grant only what this job uses: it reads code and pushes one image.');}
    else if(pm.packages!=='write'){bad('perm',pl,'The push needs write access to packages.');}
    else if(pm.contents!=='read'){bad('perm',pl,'The job checks out code, so it needs read access to contents.');}
    else{permOk=true;}}
  /* GitHub refuses a step with neither run nor uses, and this job exists to push the image. */
  var runs=steps.map(function(s){return String(s.run||'');}),uses=steps.map(function(s){return String(s.uses||'');});
  steps.forEach(function(s,i){if(!runs[i].trim()&&!uses[i].trim()){bad('leak',cLine(s,'name',cLine(s,'env',cLine(s,'run',cLine(job,'steps')))),'GitHub refuses a step with nothing to do: every step needs run or uses.');}});
  if(steps.length&&!runs.some(function(r){return /\b(docker|podman|buildah)\b[^\n]*\bpush\b/.test(r);})&&!uses.some(function(u){return /build-push-action/.test(u);})){bad('leak',cLine(job,'steps'),'Keep the commands that sign in, build and push: this job still has to publish the image.');}
  var vals=runs.filter(function(r){return /secrets\.|secrets\[|github\.token/.test(r);}),tokenVars={};[d,job].forEach(function(o){var en=sObj(o.env);sKeys(en).forEach(function(k){vals.push(String(en[k]));if(/secrets\.|github\.token/.test(String(en[k]))){tokenVars[k]=1;}});});steps.forEach(function(s){var en=sObj(s.env),wi=sObj(s.with);sKeys(en).concat(sKeys(wi)).forEach(function(k){var v=String(en[k]!==undefined?en[k]:wi[k]);vals.push(v);if(en[k]!==undefined&&(/secrets\./.test(v)||/github\.token/.test(v))){tokenVars[k]=1;}});});
  var other=vals.some(function(v){return /secrets\s*[.\[]/.test(v.replace(new RegExp(S_TOK.source,'g'),''));}),tok=vals.some(function(v){return S_TOK.test(v);});
  if(other||!tok){var sl=1;steps.forEach(function(s){var en=sObj(s.env);sKeys(en).forEach(function(k){if(/secrets\.|github\.token/.test(String(en[k]))){sl=cLine(en,k);}});});
    bad('token',sl,'Sign in with the token GitHub makes for this run.');}
  /* A line leaks when it prints a token value: echo or printf, or a pipe that ends in a command which prints text.
     A pipe into docker login --password-stdin prints nothing. A variable cut from the token counts as the token. */
  var masks={},leak=false,ll=1,TEXT=/^(tail|head|cut|rev|base64|sed|awk|cat|tr|tee|fold|xxd|od|md5sum|sha\d+sum)\b/;
  function plain(x){return x.replace(/\s+/g,'').replace(/^\$\{(\w+)\}$/,'$$$1');}
  function tokens(st){return (st.match(/\$\{\{[^}]*\}\}|\$\{[^}]*\}|\$[A-Za-z_]\w*/g)||[]).filter(function(x){return tokenVars[(x.match(/^\$\{?([A-Za-z_]\w*)/)||[])[1]]||/secrets\.|github\.token/.test(x);});}
  steps.forEach(function(s,i){if(!runs[i]){return;}
    runs[i].split(/&&|;|\n/).forEach(function(st){st=st.trim();var mk=st.match(/::add-mask::(\$\{[^}]*\}|\$[A-Za-z_]\w*)/);
      if(mk){masks[plain(mk[1])]=1;return;}
      var as=st.match(/^(?:export\s+)?([A-Za-z_]\w*)=(.*)$/);
      if(as){if(tokens(as[2]).length||/\bprintenv\s+(\w+)/.test(as[2])&&tokenVars[RegExp.$1]){tokenVars[as[1]]=1;}return;}
      var pipe=st.split('|').map(function(x){return x.trim();}),last=pipe[pipe.length-1],env=(pipe[0].match(/^printenv\s+(\w+)/)||[])[1];
      if(!/^(echo|printf)\b/.test(pipe[0])&&!tokenVars[env]){return;}
      if(pipe.length>1&&!TEXT.test(last)){return;}
      var shown=env?['$'+env]:tokens(pipe[0]);
      if(shown.some(function(x){return pipe.length>1||!masks[plain(x)];})){leak=true;var at=text.split('\n').findIndex(function(l){return l.indexOf(st)>=0;});ll=at>=0?at+1:cLine(s,'run');}});});
  if(leak){bad('leak',ll,'This step prints part of the token, and a derived value is not hidden automatically.');}
  var ok=!P.length;
  return {problems:P,output:['Simulated log, nothing was executed:','GITHUB_TOKEN permissions: '+(permOk?'contents: read, packages: write':'(too broad or incomplete)'),'sign-in token: '+(tok&&!other?'made for this run':'a stored secret'),leak?'a derived token value would reach the log':'no token-derived value is printed'],ok:ok,
    summary:'The job has only the access it uses, signs in with the run\u2019s token and prints nothing secret.',k:{perm:permOk,token:tok&&!other,leak:!leak&&!P.some(function(x){return x.k==='leak';})}};}
function secTicks(text,r){return r.k||{};}
