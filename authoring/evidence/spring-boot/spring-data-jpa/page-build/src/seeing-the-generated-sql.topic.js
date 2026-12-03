var TOPIC={
acts:['context','logging','matching','extra'],
predict:{correct:'one',
 why:{
 one:'Within one transaction Hibernate already holds entity 7 in memory after the first call, so the second call does not need the database.',
 two:'A repository call does not always reach the database: within one transaction Hibernate answers a second read of the same id from the entity it already loaded.',
 none:'The first read must reach the database; only a repeat read in the same transaction is answered from memory.',
 unknown:'The SQL log shows this directly, which is the point of this topic.'}},
code:{
 /* Activity 2: a .properties file; the rules read its key=value lines (full-line # comments do not count). Diag rules go first and only name the gap. */
 2:{mode:'rules',file:'application-dev.properties',goals:['stmt','bind'],flags:'',
  success:'Done: both loggers are on and show-sql is off.',
  rules:[
   {goal:'stmt',re:'show[-_]sql\\s*[=:\\s]\\s*[Tt][Rr][Uu][Ee]\\b',no:true,msg:'<code>show-sql</code> is still on; it prints to standard output instead of going through the logger.'},
   {goal:'stmt',diag:true,re:'\\blogging\\.level\\.(org\\.hibernate(\\.SQL)?|sql)\\s*[=:]',msg:'No line sets the level of the statement logger yet.'},
   {goal:'stmt',diag:true,re:'\\blogging\\.level\\.org\\.hibernate\\.SQL\\s*[=:]\\s*(info|INFO|warn|WARN|error|ERROR|fatal|FATAL|off|OFF)\\b',no:true,msg:'The statement logger is set to a level that hides its statements; the table lists the level that shows them.'},
   {goal:'stmt',re:'\\blogging\\.level\\.(org\\.hibernate(\\.SQL)?|sql)\\s*[=:]\\s*(debug|trace|DEBUG|TRACE)\\b',msg:'The statement logger is not at a level that shows each statement yet.'},
   {goal:'bind',diag:true,re:'\\blogging\\.level\\.org\\.hibernate(\\.orm(\\.jdbc(\\.bind)?)?)?\\s*[=:]',msg:'No line sets the level of the bind logger yet.'},
   {goal:'bind',diag:true,re:'\\blogging\\.level\\.org\\.hibernate\\.orm\\.jdbc\\.bind\\s*[=:]\\s*(debug|DEBUG|info|INFO|warn|WARN|error|ERROR|fatal|FATAL|off|OFF)\\b',no:true,msg:'The bind logger only shows values at a more detailed level than <code>debug</code>.'},
   {goal:'bind',re:'\\blogging\\.level\\.org\\.hibernate(\\.orm(\\.jdbc(\\.bind)?)?)?\\s*[=:]\\s*(trace|TRACE)\\b',msg:'The bind logger is not at the level that shows bound values yet.'}],
  example:{title:'Once this runs in a Spring Boot app, the log would show (an example, not run here):',
   lines:['DEBUG org.hibernate.SQL : select w1_0.id,w1_0.title from workshops w1_0 where w1_0.id=?','TRACE org.hibernate.orm.jdbc.bind : binding parameter (1:BIGINT) <- [7]']}},
 /* Activity 3: three log lines, one radio group each (l1..l3), restored from main. A wrong row says what to ask, never the call. */
 3:{goals:['l1','l2','l3'],
  apply:function(x){
   var ans={l1:'find',l2:'none',l3:'commit'},
    ask={l1:'<strong>Line 1, the select on workshops</strong>: it loads one row by id; which call loads a workshop?',
     l2:'<strong>Line 2, the select on sessions</strong>: does anything shown in the code read the sessions?',
     l3:'<strong>Line 3, the update</strong>: no statement runs at a setter; what sends the change to the database?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each line is matched, and the one nothing explains is the finding.';}
   if(none){return 'Choose a call for every line first, then Check rows.'+(none<3?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 4, the final: the lazy read that issues the extra selects. The sessions read is named first, then what the fix must keep. */
 4:{mode:'rules',file:'WorkshopListService.java',goals:['fix'],flags:'',
  success:'Done: the list is built from titles alone, so nothing reads the sessions.',
  rules:[
   {goal:'fix',re:'\\bgetSessions\\b',no:true,msg:'The code still reads each workshop\'s sessions; that first read is what issues one select per workshop.'},
   {goal:'fix',re:'\\bfindAll\\s*\\(',msg:'The method no longer loads the workshops with <code>findAll()</code>.'},
   {goal:'fix',re:'\\bgetTitle\\b',msg:'The entries are no longer built from each workshop\'s title.'}],
  example:{title:'Once this runs against the workshops table, the log would show (an example, not run here):',
   lines:['select w1_0.id,w1_0.title from workshops w1_0']}}}
};
