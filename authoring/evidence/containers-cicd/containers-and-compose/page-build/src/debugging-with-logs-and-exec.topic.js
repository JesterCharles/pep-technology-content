/* Practice terminals for debugging-with-logs-and-exec: find why the API stopped (2), check a setting inside db (3) and the
   second outage (5). Activity 4 is a choice check (TOPIC.choice, engine choiceCheck). */
var TOPIC={
acts:['warmup','logs','exec','choose','outage'],
prompt:function(){return 'shop$';},
complete:function(v){var c=['docker compose ps','docker compose ps -a','docker compose logs ','docker compose exec '];var m=c.filter(function(x){return x.indexOf(v)===0&&x!==v;});return m.length===1?m[0]:null;},
init:function(){return {g:{}};},
/* Look-ups never count as a miss, even where this terminal does not support them (_module.spec.md §1). */
neutral:(function(){var L=['^docker compose (ps|logs|images|top|config|ls)( |$)','^docker (ps|images|logs|inspect|top)( |$)','^docker (container|volume|network|image) (ls|list|inspect)( |$)','^(ls|pwd|cat|clear|help)( |$)'];return {2:L,3:L,5:L};})(),
goals:{2:['ps','logs'],3:['nr','user'],4:['pick'],5:['state','reason','cause']},
predict:{correct:'b',why:{
 a:'<code>docker compose ps</code> shows every running container of the stack.',
 b:'<code>ps</code> lists only running containers; an exited one appears with <code>ps -a</code>.',
 c:'<code>up -d</code> created both services; one of them stopped.',
 d:'Compose does not remove service containers when they exit.'}},
choice:{4:{goal:['pick'],retry:'For each row, first ask: is that container running?',groups:[
 {name:'s1',label:'<code>mailer</code> stops with <code>Exited (2)</code> seconds after it starts',want:'logs',why:{
  logs:'It has exited, so it cannot run commands, but it keeps what it printed, and the last lines usually name the error.',
  exec:'<code>exec</code> needs a running container, and <code>mailer</code> has stopped.',
  ps:'<code>ps -a</code> would only confirm that it exited, which the report already says.'}},
 {name:'s2',label:'The running <code>api</code> saves orders to the wrong database',want:'exec',why:{
  logs:'Logs show what it printed, not which settings it holds.',
  exec:'It runs, so <code>exec</code> can print the value the setting really has inside the container.',
  ps:'It is running, so <code>ps</code> adds nothing new.'}},
 {name:'s3',label:'A teammate\'s <code>curl localhost:9090</code> to the admin page gets Connection refused',want:'ps',why:{
  logs:'Logs say nothing about whether a port is published on your machine.',
  exec:'Running a command inside tells you nothing about what is published, and it fails if the container is down.',
  ps:'Connection refused raises two questions first: is the container Up at all, and is a host port listed under PORTS?'}}]}},
run:function(line,term,S,api){
 var t=S.t,out=[],msg='',step=+term,miss=false,tail=null;function o(c,s){out.push([c,s]);}
 var w=line.trim().split(/\s+/).filter(Boolean),cmd=w.join(' ');o('c',line);
 cmd=(function(ws){var c=ws.join(' '),ctr={'shop-api-1':'api','shop-db-1':'db'};
  if(/^docker (?:ps|container (?:ls|list|ps))(?: (?:-a|--all))?$/.test(c)){return 'docker compose ps'+(/ (?:-a|--all)$/.test(c)?' -a':'');}
  if(c==='docker compose ps --all'){return 'docker compose ps -a';}
  var lg=(ws[0]==='docker'&&ws[1]==='compose'&&ws[2]==='logs')?3:(ws[0]==='docker'&&ws[1]==='logs')?2:(ws[0]==='docker'&&ws[1]==='container'&&ws[2]==='logs')?3:-1;
  if(lg>0){var f=false,svc=[],ok=true;for(var i=lg;i<ws.length;i++){var x=ws[i];
    if(x==='-f'||x==='--follow'){f=true;}else if(x==='-t'||x==='--timestamps'||x==='--no-color'||x==='--no-log-prefix'){}
    else if(/^(?:--tail=|-n=?)\S+$/.test(x)){tail=x.replace(/^(?:--tail=|-n=?)/,'');}
    else if(x==='--tail'||x==='-n'){tail=ws[++i]||'';}else if(x.charAt(0)==='-'){ok=false;}else{svc.push(ctr[x]||x);}}
   tail=/^\d+$/.test(tail)?+tail:null;
   if(ok&&!svc.length&&ws[1]==='compose'){return 'docker compose logs';}
   if(ok&&svc.length===1){return 'docker compose logs '+(f?'-f ':'')+svc[0];}return c;}
  var ex=(ws[0]==='docker'&&ws[1]==='compose'&&ws[2]==='exec')?3:(ws[0]==='docker'&&ws[1]==='exec')?2:(ws[0]==='docker'&&ws[1]==='container'&&ws[2]==='exec')?3:-1;
  if(ex>0){var j=ex;while(j<ws.length&&ws[j].charAt(0)==='-'){if(/^(?:-u|--user|-w|--workdir|-e|--env)$/.test(ws[j])){j++;}j++;}
   if(j<ws.length){return ['docker','compose','exec',ctr[ws[j]]||ws[j]].concat(ws.slice(j+1)).join(' ');}}
  return c;})(w);w=cmd?cmd.split(' '):[];
 var HEAD='NAME         IMAGE         SERVICE   STATUS',five=step===5;
 if(!w.length){o('h','(nothing to run)');}
 else if(cmd==='docker compose ps'){o('o',HEAD);o('o','shop-db-1    postgres:18   db        Up '+(five?'10 minutes':'2 minutes')+' (healthy)');msg=five?'Only db is listed: plain ps shows running containers only.':'Only db is running. Plain ps hides exited containers; add -a.';}
 else if(cmd==='docker compose ps -a'||cmd==='docker compose ps --all'){o('o',HEAD);o('o','shop-api-1   shop-api      api       Exited (1) '+(five?'40':'90')+' seconds ago');o('o','shop-db-1    postgres:18   db        Up '+(five?'10 minutes':'2 minutes')+' (healthy)');
  if(five){api.goal('state');msg='api exited with code 1.';}else{api.goal('ps');msg='api exited with code 1: it started, failed and stopped. Its logs say why.';}}
 else if(cmd==='docker compose logs'){o('o','(every service, interleaved; shortened)');msg='That mixes all services. Name the service name to narrow it: docker compose logs SERVICE.';}
 else if(cmd==='docker compose logs api'||cmd==='docker compose logs -f api'){o('o','api-1  :: Spring Boot ::  (v4.1.1)');o('o','api-1  Starting ShopApplication using Java 25');o('o','api-1  HikariPool-1 - Starting...');
  o('o',five?'api-1  FATAL: database "shop" does not exist':'api-1  FATAL: password authentication failed for user "shop"');o('o','api-1  APPLICATION FAILED TO START (shortened)');if(w.indexOf('-f')>=0){o('h','(the container has exited, so there is nothing new to follow; on a real terminal press Ctrl+C to stop following)');}
  if(tail!==null&&tail<2){msg='--tail shows only the last lines, and the reason stands higher up. Ask for more lines.';}
  else if(five){api.goal('reason');msg='PostgreSQL refused the database the API asks for.';}else{api.goal('logs');msg='The reason: PostgreSQL rejected the login for user shop. Next, check the configuration.';}}
 else if(cmd==='docker compose logs db'||cmd==='docker compose logs -f db'){o('o','db-1  database system is ready to accept connections');
  if(five){o('o','db-1  FATAL: database "shop" does not exist');msg='The database side agrees.';}else{o('o','db-1  FATAL: password authentication failed for user "shop"');o('o','db-1  DETAIL: Role "shop" does not exist.');msg='The database side agrees: no role named shop exists.';}
  if(w.indexOf('-f')>=0){o('h','(the practice terminal shows the latest lines and stops; a real terminal keeps following until Ctrl+C)');}
  if(step===2||five){miss=true;}}
 else if(w[0]==='docker'&&w[1]==='compose'&&w[2]==='exec'){var svc=w[3],rest=w.slice(4).join(' ');
  if(svc==='api'){o('e','service "api" is not running');msg='exec needs a running container. For an exited one, read its logs.';if(step===3){api.goal('nr');}else{miss=true;}}
  else if(svc==='db'){var PV=five?{POSTGRES_USER:'shop',POSTGRES_DB:'orders'}:{POSTGRES_USER:'app',POSTGRES_DB:'shop'};
   var seen=function(n){if(n==='POSTGRES_USER'){if(step===3){api.goal('user');msg='The database was created for user app, but the API logs in as shop: a configuration mismatch, found without printing any password.';}else if(five){msg='The user matches now; the teammate\'s fix holds.';}}
    else if(n==='POSTGRES_DB'){if(five){api.goal('cause');msg='db created its database as orders, but the API asks for shop: a configuration mismatch, found without printing any password.';}else{msg=msg||'The database name matches. Check the user next.';}}}
   if(rest==='printenv'||rest==='env'){o('e','The practice terminal stops here: printing the whole environment would show the database password. Print one variable, such as printenv NAME.');}
   else if(/^printenv( [A-Za-z_][A-Za-z0-9_]*)+$/.test(rest)){var nm=rest.split(' ').slice(1);
    if(nm.indexOf('POSTGRES_PASSWORD')>=0){o('e','The practice terminal stops here: it does not print the password, so printing it is not available in this practice terminal. Print POSTGRES_USER or POSTGRES_DB.');}
    else if(nm.length===1&&!PV[nm[0]]){o('e','In this practice terminal, db can print POSTGRES_USER or POSTGRES_DB; '+nm[0]+' is not available in this practice terminal.');}
    else{nm.forEach(function(n){if(PV[n]){o('o',PV[n]);}});nm.forEach(seen);if(nm.length>1&&!msg){msg='Printed the values this practice terminal holds.';}}}
   else{o('e','In this practice terminal, exec runs printenv NAME only; '+rest.split(' ')[0]+' is not available in this practice terminal.');}}
  else{o('e','no such service: '+(svc||'(none)'));}}
 else if(w[0]==='docker'){o('e',cmd+': not available in this practice terminal (compose ps, ps -a, logs and exec are)');}
 else{o('e',w[0]+': not available in this practice terminal');}
 /* --tail N keeps the last N log lines. */
 if(tail!==null&&/^docker compose logs/.test(cmd)){var logs=out.filter(function(x){return x[0]==='o';}),cut=logs.slice(0,Math.max(0,logs.length-tail));out=out.filter(function(x){return cut.indexOf(x)<0;});}
 var log=api.$('log-'+term);out.forEach(function(x){var dv=document.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
 if(!msg&&out.length&&out[out.length-1][0]==='e'){msg='That command did not run, so nothing changed.';}
 api.say('<p>'+api.esc(msg||'Command run.')+'</p>'+api.goalStatus());
 return {miss:miss,error:!!out.length&&out[out.length-1][0]==='e'};
},
render:function(S,api){var t=S.t,g=t.g||{},f=[];
 if(S.step===5){api.$('m-api').textContent=g.state?'Exited (1)':'State unknown';
  if(g.reason){f.push('API log: database "shop" does not exist');}if(g.cause){f.push('db created database orders');}}
 else{api.$('m-api').textContent=(g.ps||S.step>2)?'Exited (1)':'State unknown';
  if(g.logs||S.step>2){f.push('API log: password authentication failed for user "shop"');}if(g.user||S.step>3){f.push('db expects user app');}}
 api.$('m-find').textContent='Findings: '+(f.length?f.join('; ')+'.':'none yet.');}
};
