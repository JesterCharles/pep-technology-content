/* t7Check (compose-health.js) grades the file; these wrappers pick the dependent service for each editor. */
function dwApi(text){return t7Check(text,{svc:'api'});}
function dwWorker(text){return t7Check(text,{svc:'worker'});}
/* Checklist ticks: hc = no health-check Problem, wait = no depends_on Problem. Whether the file passes is decided by t7Check. */
function dTicks(text,r){var P=r.problems||[];if(P.some(function(p){return /^Keep both services/.test(p.msg);})){return {};}
  var wait=/depends_on|short form|service_started/;
  return {hc:!P.some(function(p){return !wait.test(p.msg);}),wait:!P.some(function(p){return wait.test(p.msg);})};}
