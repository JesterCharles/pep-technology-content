/* Activity 2 is a state finder (M2-E1): model and goal are main's PEP_CONFIG functions, verbatim except the
   services/crash line (spec E5, GIFT o1). Activities 3 and 4 are choice checks: one retry, then every option's reason. */
var TOPIC={
acts:['warmup','compare','review','proposal'],
init:function(){return {g:{}};},
goals:{2:['shapes','state'],3:['rows','right'],4:['picked']},
predict:{correct:'b',why:{
 a:'The bug is in report code, but it shares one process, and one heap, with checkout. When that process exits, checkout goes with it.',
 b:'One process means one failure: everything inside it stops together.',
 c:'A JVM cannot restart one part of itself. It runs or it exits as a whole.',
 d:'Running out of heap affects the running process now. It does not wait for a release.'}},
choice:{
 2:{nudge:'This state does not show report code failing while checkout stays up. Change one control and read the box again.',
  settled:'The state to find is two services with report code crashing. Checkout stays up only if <code>api</code> copes when its call to reports fails. Independent deployment, independent scaling and failure isolation are the gains; each one comes with something new to run or to handle.',
  groups:[
   {name:'a2-shape',label:'Shape',want:'services',why:{monolith:'One process: a crash in report code takes checkout down with it.',services:'Report code runs in its own process, so its crash can stay there.'}},
   {name:'a2-event',label:'Event',want:'crash',why:{deploy:'A release restarts reports, but nothing crashes.',spike:'More load is a scaling question, not a failure.',crash:'This is the failure the question asks about.'}}],
  ticks:function(s,t){t.sh=t.sh||{};t.sh[s.shape]=1;return {shapes:!!(t.sh.monolith&&t.sh.services)};},
  model:function (s) {
        var o = {
          'monolith/deploy': ['Deploy: the whole shop image is rebuilt and released.', 'Checkout restarts too, even though only reports changed.', 'Cost shown: every release carries every module.'],
          'monolith/spike': ['Scale: you run more copies of the whole application.', 'Checkout code and memory are copied too, though only reports is busy.', 'Cost shown: you pay to scale what is not busy.'],
          'monolith/crash': ['Fail: the single process exits.', 'Checkout and reports are both down until it restarts.', 'Cost shown: no failure isolation.'],
          'services/deploy': ['Deploy: only the reports image is released.', 'Checkout keeps running throughout.', 'Cost shown: the reports API must stay compatible with its callers.'],
          'services/spike': ['Scale: you run more copies of reports only.', 'Checkout is unchanged.', 'Cost shown: more running pieces to balance and monitor.'],
          'services/crash': ['Fail: reports is down; checkout stays up.', 'Checkout stays up only if api copes when its call to reports fails.', 'Cost shown: calls now cross a network and can fail.'],
        }[s.shape + '/' + s.event];
        return '<p><strong>' + o[0] + '<\/strong><\/p><p>' + o[1] + '<\/p><p>' + o[2] + '<\/p>';
      },
  goal:function (s) { return s.shape === 'services' && s.event === 'crash'; }},
 3:{goal:['rows','right'],retry:'For each row, ask who reads the data and whether they own it.',
  settled:'“Don’t query another service’s tables; call its API” is a common code-review comment.',
  ticks:function(s){return {rows:!!(s.r1&&s.r2&&s.r3&&s.r4)};},
  groups:[
   {name:'a3-r1',label:'<code>api</code> queries the <code>reports-db</code> tables',want:'breaks',why:{breaks:'A direct query couples <code>api</code> to the private schema of <code>reports</code>.',fits:'Read-only SQL still depends on those tables, so a rename can break <code>api</code>.'}},
   {name:'a3-r2',label:'<code>api</code> calls <code>GET /reports/42</code>',want:'fits',why:{fits:'The API is the only way in, so the schema stays private.',breaks:'Calling the owner\'s API is how the pattern shares data.'}},
   {name:'a3-r3',label:'<code>reports</code> renames its own column',want:'fits',why:{fits:'That is the payoff: the owner changes private tables freely.',breaks:'No other service reads that table, so the rename touches only <code>reports</code>.'}},
   {name:'a3-r4',label:'One shared <code>shop</code> schema',want:'breaks',why:{breaks:'Shared tables mean shared schema changes, the coupling the pattern removes.',fits:'Saving an API does not help: both teams now change one schema together.'}}]},
 4:{goal:['picked'],retry:'Weigh each cost against what this team actually needs.',
  groups:[{name:'a4-choice',label:'Best comment',want:'c',why:{
   a:'Nothing here needs independent scaling, so the split buys little. A monolith can also run as several copies.',
   b:'That brings the operational cost and also couples every service through shared tables.',
   c:'Nothing needs independent release or scaling, so the new costs have nothing to pay them back.',
   d:'A monolith can fail too. Its failure just takes down everything at once.'}}]}}
};
