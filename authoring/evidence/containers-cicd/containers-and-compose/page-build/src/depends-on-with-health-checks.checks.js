/* t7Check (compose-health.js) grades the file; these wrappers pick the dependent service for each editor. */
/* A bare pg_isready (or one with only -d) still reports healthy, so a missing -U is accepted here; every other Problem stands. */
function dwRun(text,svc){var r=t7Check(text,{svc:svc}),P=r.problems||[],rest=P.filter(function(p){return !/^Pass pg_isready -U/.test(p.msg);});
  if(P.length&&!rest.length){return {problems:[],ok:true,output:['Startup with this file (simulated):','0 s  db    started (health: starting)','0 s  '+svc+' waiting: db must be healthy','6 s  db    pg_isready: accepting connections, so healthy','7 s  '+svc+' started, connects to db:5432'],summary:r.summary,note:'Compose now holds '+svc+' back until the database answers.'};}
  return r;}
function dwApi(text){return dwRun(text,'api');}
function dwWorker(text){return dwRun(text,'worker');}
/* Checklist ticks: hc = no health-check Problem, wait = no depends_on Problem. Whether the file passes is decided by t7Check. */
function dTicks(text,r){var P=r.problems||[];if(P.some(function(p){return /^Keep both services/.test(p.msg);})){return {};}
  var wait=/depends_on|short form|service_started/;
  return {hc:!P.some(function(p){return !wait.test(p.msg);}),wait:!P.some(function(p){return wait.test(p.msg);})};}
