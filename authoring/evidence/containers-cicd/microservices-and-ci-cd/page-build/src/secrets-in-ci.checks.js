/* Checks for the two workflow editors (A2 move a password into a secret, A4 cut a publish job to least access). They
   read the file with yamlLite; flow maps such as { contents: read } are reported as not supported. */
function sKeys(o){return Object.keys(o||{}).filter(function(k){return k!=='__line';});}
function sObj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function sPerms(d,job,P,k){var p=d.permissions!==undefined?d.permissions:job.permissions,pl=d.permissions!==undefined?cLine(d,'permissions'):cLine(job,'permissions');
  if(typeof p==='string'&&p.charAt(0)==='{'){P.push({line:pl,kind:'limit',msg:'Not supported here: write permissions as a block of keys, not as a { ... } map.',k:k});return {p:p,limit:true};}
  return {p:p,line:pl};}
var S_SECRET=/^\$\{\{\s*secrets(\.REGISTRY_PASSWORD|\[\s*'REGISTRY_PASSWORD'\s*\])\s*\}\}$/;
function secCheck2(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),job=sObj(sObj(d.jobs)['sign-in']),step=sObj((job.steps||[])[0]),e=sObj(step.env),run=String(step.run||'');
  function bad(k,line,msg){P.push({line:line,kind:'error',msg:msg,k:k});}
  if(!job['runs-on']||!run){bad('secret',1,'Keep the sign-in job and its step.');}
  var v=String(e.REGISTRY_PASSWORD===undefined?'':e.REGISTRY_PASSWORD),vl=cLine(e,'REGISTRY_PASSWORD',1);
  if(/literal-pw/.test(text)){bad('secret',vl,'The literal value is still in the file.');}
  else if(!S_SECRET.test(v)){bad('secret',vl,'REGISTRY_PASSWORD is not yet read from the secrets context: reference the secret as the env example does.');}
  if(/\b(echo|cat)\b[^|]*\$\{?\{?\s*(secrets\.|REGISTRY_PASSWORD)/.test(run)&&!/--password-stdin/.test(run)){bad('secret',cLine(step,'run'),'This step would print the secret to the log.');}
  var pr=sPerms(d,job,P,'perm'),p=pr.p,pm=sObj(p),ks=sKeys(pm),pl=pr.line;
  if(!pr.limit){
    if(p===undefined||p===null){bad('perm',1,'The permissions block does not yet give contents read access.');}
    else if(typeof p==='string'){bad('perm',pl,'Grant only the one permission this workflow needs.');}
    else if(pm.contents==='write'){bad('perm',pl,'contents: write grants more than this workflow needs: read is enough.');}
    else if(pm.contents!=='read'){bad('perm',pl,'The permissions block does not yet give contents read access.');}
    else if(ks.length!==1){bad('perm',pl,'Grant only the one permission this workflow needs.');}}
  var ok=!P.length,perm=!pr.limit&&p!==undefined&&typeof p==='object'&&p!==null&&pm.contents==='read'&&ks.length===1;
  return {problems:P,output:['Simulated log, nothing was executed:','Run printenv REGISTRY_PASSWORD | docker login ...','env: REGISTRY_PASSWORD: ***','GITHUB_TOKEN permissions: '+(perm?'contents: read':'(not limited yet)')],ok:ok,
    summary:'The credential left the file, and the token can do only what this job needs.',k:{perm:perm,secret:S_SECRET.test(v)&&!/literal-pw/.test(text)}};}

var S_TOK=/secrets\.GITHUB_TOKEN|secrets\[\s*'GITHUB_TOKEN'\s*\]|github\.token/;
function secCheck4(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),jobs=sObj(d.jobs),jk=sKeys(jobs),job=sObj(jobs[jk[0]]),steps=(job.steps||[]).map(sObj);
  function bad(k,line,msg){P.push({line:line,kind:'error',msg:msg,k:k});}
  if(!jk.length||!steps.length){bad('perm',1,'Keep the publish job and its step.');}
  var pr=sPerms(d,job,P,'perm'),p=pr.p,pm=sObj(p),ks=sKeys(pm),pl=pr.line||1,permOk=false;
  if(!pr.limit){
    if(p===undefined||p===null){bad('perm',1,'Add a permissions block that grants only what this job uses.');}
    else if(typeof p==='string'||ks.some(function(k){return k!=='contents'&&k!=='packages';})||pm.contents==='write'){bad('perm',pl,'Grant only what this job uses: it reads code and pushes one image.');}
    else if(pm.packages!=='write'){bad('perm',pl,'The push needs write access to packages.');}
    else if(pm.contents!=='read'){bad('perm',pl,'The job checks out code, so it needs read access to contents.');}
    else{permOk=true;}}
  var vals=[],tokenVars={};steps.forEach(function(s){var en=sObj(s.env),wi=sObj(s.with);sKeys(en).concat(sKeys(wi)).forEach(function(k){var v=String(en[k]!==undefined?en[k]:wi[k]);vals.push(v);if(en[k]!==undefined&&(/secrets\./.test(v)||/github\.token/.test(v))){tokenVars[k]=1;}});});
  var other=vals.some(function(v){return /secrets\./.test(v)&&!S_TOK.test(v);}),tok=vals.some(function(v){return S_TOK.test(v);});
  if(other||!tok){var sl=1;steps.forEach(function(s){var en=sObj(s.env);sKeys(en).forEach(function(k){if(/secrets\.|github\.token/.test(String(en[k]))){sl=cLine(en,k);}});});
    bad('token',sl,'Sign in with the token GitHub makes for this run.');}
  var masks={},leak=false,ll=1;
  steps.forEach(function(s){var run=String(s.run||'');if(!run){return;}
    run.split(/&&|;|\n/).forEach(function(st){st=st.trim();var mk=st.match(/::add-mask::(\$\{[^}]*\}|\$[A-Za-z_]\w*)/);
      if(mk){masks[mk[1].replace(/\s+/g,'')]=1;return;}
      if(!/^(echo|printf)\b/.test(st)||/\|/.test(st)){return;}
      var ex=st.match(/\$\{\{[^}]*\}\}|\$\{[^}]*\}|\$[A-Za-z_]\w*/g)||[];
      ex.forEach(function(x){var nm=(x.match(/^\$\{?([A-Za-z_]\w*)/)||[])[1],tk=tokenVars[nm]||/secrets\.|github\.token/.test(x);if(tk&&!masks[x.replace(/\s+/g,'')]){leak=true;ll=cLine(s,'run');}});});});
  if(leak){bad('leak',ll,'This step prints part of the token, and a derived value is not hidden automatically.');}
  var ok=!P.length;
  return {problems:P,output:['Simulated log, nothing was executed:','GITHUB_TOKEN permissions: '+(permOk?'contents: read, packages: write':'(too broad or incomplete)'),'sign-in token: '+(tok&&!other?'made for this run':'a stored secret'),leak?'a derived token value would reach the log':'no token-derived value is printed'],ok:ok,
    summary:'The job has only the access it uses, signs in with the run\u2019s token and prints nothing secret.',k:{perm:permOk,token:tok&&!other,leak:!leak&&!pr.limit}};}
function secTicks(text,r){return r.k||{};}
