/* Shared healthcheck + depends_on check for the Compose topics (meta.shared: ["compose-lite.js", "compose-health.js"]).
   Ported from main's depends-on-with-health-checks page; o.svc names the dependent service (default api; the
   depends-on final passes worker). Needs yamlLite, cLine and cEnv from compose-lite.js. */
function t7Check(text,o){var svcName=(o&&o.svc)||'api',y=yamlLite(text),d=y.doc,P=y.problems.slice(),out=[];
  var sv=d.services||{},api=sv[svcName],db=sv.db,de=cEnv(db);
  if(!api||!db){P.push({line:1,kind:'error',msg:'Keep both services, '+svcName+' and db.'});return {problems:P,output:[],ok:false};}
  var hc=db.healthcheck;
  if(!hc||!hc.test){P.push({line:cLine(sv,'db'),kind:'error',msg:'Give db a healthcheck with a test that runs pg_isready.'});}
  else{var t=hc.test,list=Array.isArray(t)?t:['CMD-SHELL',String(t)],shell=list[0]==='CMD-SHELL',argv=shell?String(list.slice(1).join(' ')).split(/\s+/):list.slice(1).map(String),at=argv.indexOf('pg_isready');
    if(list[0]==='CMD'&&list.length===2&&/\s/.test(String(list[1]).trim())){
      P.push({line:cLine(hc,'test'),kind:'error',msg:'With CMD, each list item is one argument, so "'+String(list[1]).trim()+'" is read as one program name. Split it into items, or use CMD-SHELL.'});}
    else if(['CMD','CMD-SHELL'].indexOf(list[0])<0||at<0){P.push({line:cLine(hc,'test'),kind:'error',msg:'The test must run pg_isready, for example ["CMD-SHELL", "pg_isready -U ... -d ..."].'});}
    else{var opt=function(f){var L={'-U':'--username','-d':'--dbname'}[f],i=argv.indexOf(f,at);if(i<0&&L){i=argv.indexOf(L,at);}if(i>=0){return argv[i+1];}for(var k=at;k<argv.length;k++){if(L&&argv[k].indexOf(L+'=')===0){return argv[k].slice(L.length+1);}}return undefined;};
      [['-U','POSTGRES_USER'],['-d','POSTGRES_DB']].forEach(function(p){var v=opt(p[0]);
        if(v===undefined&&p[0]==='-d'){return;}if(v===undefined){P.push({line:cLine(hc,'test'),kind:'error',msg:'Pass pg_isready -U with the user (POSTGRES_USER). Without it, pg_isready uses a user name this database does not have, and each check can add a failed-connection line to the database log.'});return;}
        if(/^\$\{/.test(v)||(/^\$[A-Z]/.test(v))){P.push({line:cLine(hc,'test'),kind:'error',msg:'With one $, Compose fills '+v+' from your machine, where it is unset. Write $$ so the container expands it: $${'+p[1]+'}.'});return;}
        if(!shell&&/^\$\$/.test(v)){P.push({line:cLine(hc,'test'),kind:'error',msg:'With CMD there is no shell to fill '+v+'. Use CMD-SHELL, or write the value'+(de[p[1]]===undefined?'':', '+de[p[1]])+'.'});return;}
        if(shell&&(v==='$${'+p[1]+'}'||v==='$$'+p[1])){return;}
        if(!/\$/.test(v)&&v===String(de[p[1]])){return;}
        P.push({line:cLine(hc,'test'),kind:'error',msg:p[0]+' must be $${'+p[1]+'} or the same value as '+p[1]+(de[p[1]]===undefined?'':' ('+de[p[1]]+')')+'.'});});}}
  var dep=api.depends_on;
  if(!dep){P.push({line:cLine(sv,svcName),kind:'error',msg:'Make '+svcName+' depend on db with depends_on.'});}
  else if(Array.isArray(dep)){P.push({line:cLine(api,'depends_on'),kind:'error',msg:'The short form only waits for db to be running. Use the long form with condition: service_healthy.'});}
  else if(!dep.db||dep.db.condition!=='service_healthy'){P.push({line:cLine(api,'depends_on'),kind:'error',msg:(dep.db&&dep.db.condition==='service_started')?'service_started only waits for the container to run. Use condition: service_healthy.':'Under depends_on, give db the condition: service_healthy.'});}
  var pad=function(s){return (s+'      ').slice(0,Math.max(5,s.length+1));};
  out.push('Startup with this file (simulated):');
  if(!P.length){out.push('0 s  '+pad('db')+'started (health: starting)');out.push('0 s  '+pad(svcName)+'waiting: db must be healthy');out.push('6 s  '+pad('db')+'pg_isready: accepting connections, so healthy');out.push('7 s  '+pad(svcName)+'started, connects to db:5432');}
  else{out.push('Fix the problems first; then the startup order appears here.');}
  return {problems:P,output:out,ok:!P.length,summary:'db reports health with pg_isready, and '+svcName+' waits for healthy.',note:!P.length?'Compose now holds '+svcName+' back until the database answers.':''};}
