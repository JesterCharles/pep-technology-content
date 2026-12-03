var TOPIC={
acts:['context','levels','leaks','config'],
predict:{correct:'no',
 why:{
 no:'Spring Boot logs at <code>INFO</code> by default. A <code>DEBUG</code> line is below that level, so it is dropped before anything prints.',
 yes:'Levels exist so that you can filter: a call prints only when its level is at or above the logger\'s level.',
 once:'Logging is not rate-limited this way by default: a line is filtered by its level, not by how often it is called.',
 throws:'A filtered line is simply ignored. Nothing is thrown when a level is disabled.'}},
mcq:{
 3:{correct:'a',
  why:{
  a:'Line 2 logs a password and an email address, and line 4 logs a bearer token, which works as a credential. Lines 1 and 3 hold only an id and a timing.',
  b:'Line 2 is a leak, but so is line 4: anyone who reads a bearer token can use it to act as that caller.',
  c:'Those are the safe lines: an id with an event, and a timing. The leaks are the other two.',
  d:'Lines 1 and 3 are safe: an id and a duration are not a secret or personal data.'}},
 4:{correct:'a',
  why:{
  a:'A property sets the level for one package, and an environment variable or argument can supply it. It takes effect when the app restarts with the new setting.',
  b:'That makes normal detail look like failures.',
  c:'That floods the logs and may expose data.',
  d:'That bypasses levels and structure, and it needs a rebuild.'}}},
code:{
 /* Activity 2: four rows, one radio group each (r1..r4), main's four messages. */
 2:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={r1:'INFO',r2:'ERROR',r3:'WARN',r4:'DEBUG'},
    ask={r1:'<strong>Booking 42 was created</strong>: a key business event worth seeing in production; which level is that?',
     r2:'<strong>Payment call failed, and the booking was not saved</strong>: the operation failed; which level is that?',
     r3:'<strong>Partner replied slowly but successfully</strong>: odd, but the work still succeeded; which level is that?',
     r4:'<strong>Mapping 18 entities to DTOs</strong>: detail useful only while investigating; which level is that?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Your logs will read clearly in production.';}
   if(none){return 'Choose a level for every message first, then Check rows.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}}}
};
