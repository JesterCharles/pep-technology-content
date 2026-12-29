var TOPIC={
acts:['context','layers','review','refactor'],
predict:{correct:'copied',
 why:{
 nothing:'A scheduled job never goes through a controller, so a rule kept there does not run for it.',
 copied:'A business rule kept in the HTTP layer has to be copied into every new path, or it is skipped. Placed below the web layer, every caller shares it.',
 db:'A database only knows the rules you put in it.',
 moves:'Spring never relocates your code; the rule stays where you wrote it.'}},
mcq:{
 3:{correct:'c',why:{
  a:'The change is right but the reason is not: speed is not the point. Pointing dependencies down keeps the service free of HTTP.',
  b:'It can compile, but a job or test now needs a fake HTTP request to call the service.',
  c:'Dependencies point down, so the service stays callable from a job or a plain test without HTTP.',
  d:'That spreads the HTTP dependency even lower; repositories read data, not headers.'}}},
code:{
 /* Activity 2: four rows, one radio group each (r1..r4). A wrong row names what to ask, never the layer. */
 2:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={r1:'controller',r2:'service',r3:'repository',r4:'service'},
    ask={r1:'<strong>Map <code>POST /bookings</code> and pick status 201</strong>: paths and status codes exist only because of HTTP; which layer talks HTTP?',
     r2:'<strong>Refuse a booking when the workshop is full</strong>: every caller, including a job, must obey this rule; which layer do all callers share?',
     r3:'<strong>Find all bookings for a workshop id</strong>: this is a lookup of stored data; which layer talks to the database?',
     r4:'<strong>Commit two writes together</strong>: the two writes belong to one business operation; which layer knows that?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each job sits in its layer.';}
   if(none){return 'Choose a layer for every job first, then Check rows.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 4, the final: diag rules name the true gap; the strict rules decide each tick. */
 4:{norm:function(s,H){return H.inlineVar(s,'\\w+ ?\\. ?email ?\\( ?\\)');},mode:'rules',file:'BookingController.java',goals:['svc','ctor','thin','call'],flags:'',
  success:'Done: the controller now only calls the service.',
  rules:[
   {goal:'svc',diag:true,re:'\\bBookingService\\s+\\w+\\s*;',msg:'The controller does not have a <code>BookingService</code> field yet.'},
   {goal:'svc',re:'\\b(Booking|Workshop)Repository\\s+\\w+\\s*;',no:true,msg:'A repository is still a field of the controller; it should hold only the service.'},
   {goal:'svc',re:'\\bBookingService\\s+\\w+\\s*;',msg:'The controller does not have a <code>BookingService</code> field yet.'},
   {goal:'ctor',re:'BookingController\\s*\\([^)]*Repository',no:true,msg:'The constructor still takes a repository.'},
   {goal:"ctor",no:true,re:"BookingController\\s*\\(\\s*(?:final\\s+)?BookingService\\s+(\\w+)\\s*\\)\\s*\\{[^}]*?(?<![.\\w]\\s*)\\1\\s*=\\s*\\1\\s*;",msg:"The constructor assigns its parameter to itself, so the field is never set: say which of the two equal names is the field."},
   {goal:'ctor',re:'BookingController\\s*\\(\\s*(final\\s+)?BookingService\\s+\\w+\\s*\\)\\s*\\{[^}]*\\w+\\s*=\\s*\\w+\\s*;',msg:'The constructor does not take only the service and store it yet.'},
   {goal:'thin',re:'\\bisFull\\b',no:true,msg:'The full-workshop check is still in the controller; the service owns that rule now.'},
   {goal:'thin',re:'\\.\\s*(findById|save)\\s*\\(',no:true,msg:'The method still reads or saves through a repository.'},
   {goal:'thin',re:'\\bWorkshopFull\\b',no:true,msg:'The method still throws <code>WorkshopFull</code>; throwing it is the service\'s job now.'},
   {goal:'call',diag:true,re:'\\.\\s*book\\s*\\(',msg:'The method does not call the service\'s <code>book</code> method yet.'},
   {goal:'call',diag:true,re:'\\bbook\\s*\\(\\s*\\w+\\s*,\\s*\\w+\\s*\\.\\s*email\\s*\\(\\s*\\)\\s*\\)',msg:'<code>book</code> is not called with the path id and the body email yet.'},
   {goal:'call',re:'@PathVariable(\\s*\\([^)]*\\))?\\s+(final\\s+)?(long|Long)\\s+(\\w+)[\\s\\S]*@RequestBody\\s+(final\\s+)?NewBooking\\s+(\\w+)[\\s\\S]*\\bbook\\s*\\(\\s*\\4\\s*,\\s*\\6\\s*\\.\\s*email\\s*\\(\\s*\\)\\s*\\)',msg:'<code>book</code> does not receive the path id and the body email yet.'},
   {goal:'call',re:'return\\s+(this\\s*\\.\\s*)?\\w+\\s*\\.\\s*book\\s*\\([^;]*\\)\\s*;|(Booking|var)\\s+(\\w+)\\s*=\\s*(this\\s*\\.\\s*)?\\w+\\s*\\.\\s*book\\s*\\([^;]*\\)\\s*;\\s*return\\s+\\3\\s*;',msg:'The method does not return what <code>book</code> returns yet.'}]}}
};
