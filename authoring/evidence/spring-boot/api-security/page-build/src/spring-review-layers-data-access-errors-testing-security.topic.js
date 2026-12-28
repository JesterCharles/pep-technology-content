var TOPIC={
acts:['context','layers','leak','proof','fix'],
predict:{correct:'chain',
 why:{
 chain:'Security filters run first, then the controller binds and validates the request, the service applies the rules, and the repository reads or writes the data. An error raised anywhere is mapped to a response at the edge.',
 repo:'That is reversed. A request enters at the web edge, and the repository is the last stop, not the first.',
 ctrl:'Security filters run before the controller is reached, so a rejected request never gets that far.',
 svc:'The service is called from the controller, after the edge has bound and validated the request.'}},
mcq:{
 3:{correct:'owner',why:{
  owner:'This closes broken object level authorization, and the test proves it.',
  entity:'That adds leak and lazy loading risks, and the access problem remains.',
  role:'Every customer has that role, so they can still read each other\'s bookings.',
  jwt:'That makes stolen tokens worse, and it does not touch access.'}}},
code:{
 /* Activity 2: main's four-row classify (r1..r4), one radio group each. */
 2:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={r1:'r',r2:'c',r3:'s',r4:'v'},
    ask={r1:'<strong>The 201 queries</strong>: which layer shows up in the SQL log and owns the query shape?',
     r2:'<strong>The blank title</strong>: where does a trigger on the request body belong?',
     r3:'<strong>The open DELETE</strong>: where is a missing access rule fixed?',
     r4:'<strong>The full workshop</strong>: which layer owns a business rule such as capacity?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each defect is placed in its layer.';}
   if(none){return 'Choose a layer for every row first, then Check.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 4: main's four-row classify (r1..r4), one radio group each. */
 4:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={r1:'w',r2:'p',r3:'d',r4:'b'},
    ask={r1:'<strong>The blank email</strong>: does the proof need security, persistence, or just the web layer?',
     r2:'<strong>The capacity rule</strong>: how much of the framework does one class of logic need?',
     r3:'<strong>The fetch join</strong>: which test loads real persistence?',
     r4:'<strong>The 401</strong>: which test loads the whole chain with security?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each fix has its smallest proof.';}
   if(none){return 'Choose a test for every row first, then Check.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 5:{mode:'rules',file:'BookingController.java',goals:['dto','svc','type','made'],flags:'',
  success:'Done: the handler follows the course rules.',
  rules:[
   {"goal":"dto","diag":true,"re":"@RequestBody\\s+(final\\s+)?Booking\\b","no":true,"msg":"The body is still read into the <code>Booking</code> entity. A client should send a request DTO instead."},
   {"goal":"dto","diag":true,"re":"\\bNewBooking\\s+\\w+\\s*\\)","msg":"<code>create</code> does not take a <code>NewBooking</code> yet."},
   {"goal":"dto","diag":true,"re":"@(Valid|Validated)\\b","msg":"Nothing triggers the DTO's constraints yet, so a blank field would pass straight through."},
   {"goal":"dto","re":"create\\s*\\(\\s*@PathVariable(\\s*\\([^)]*\\))?\\s+(final\\s+)?(long|Long)\\s+\\w+\\s*,\\s*(final\\s+)?(@(Valid|Validated)\\s+@RequestBody|@RequestBody\\s+@(Valid|Validated))\\s+(final\\s+)?NewBooking\\s+\\w+\\s*\\)","msg":"The second parameter is not a validated <code>NewBooking</code> read from the JSON body yet."},
   {"goal":"svc","re":"bookingRepository\\s*\\.","no":true,"msg":"The controller still calls the repository. Data access belongs below the service."},
   {"goal":"svc","re":"[sS]ervice\\s*\\.\\s*\\w+\\s*\\(","msg":"<code>create</code> does not call the service yet."},
   {"goal":"type","diag":true,"re":"\\bBooking\\s+create\\s*\\(","no":true,"msg":"<code>create</code> still returns the <code>Booking</code> entity, which cannot set a status or a header."},
   {"goal":"type","re":"ResponseEntity\\s*<\\s*BookingResponse\\s*>\\s+create\\s*\\(","msg":"The return type does not carry a status, a <code>Location</code> and a <code>BookingResponse</code> yet."},
   {"goal":"made","diag":true,"re":"ResponseEntity\\s*\\.\\s*(ok|accepted)\\s*\\(","no":true,"msg":"The response still answers 200 or 202. A created resource answers 201."},
   {"goal":"made","diag":true,"re":"ResponseEntity\\s*\\.\\s*(created\\s*\\(|status\\s*\\(\\s*(201|HttpStatus\\s*\\.\\s*CREATED)\\s*\\))","msg":"The response does not say 201 yet."},
   {"goal":"made","re":"ResponseEntity\\s*\\.\\s*created\\s*\\(|ResponseEntity\\s*\\.\\s*status\\s*\\(\\s*(201|HttpStatus\\s*\\.\\s*CREATED)\\s*\\)[\\s\\S]*\\.\\s*(location|header)\\s*\\(","msg":"The 201 response has no <code>Location</code> yet."},
   {goal:"made",no:true,re:"\\bNewBooking\\s+(\\w+)\\s*\\)[\\s\\S]*\\.\\s*body\\s*\\(\\s*\\1\\s*\\)",msg:"The body sends the request back. Send what the service returned."},
   {goal:"made",re:"\\.\\s*id\\s*\\(\\s*\\)",msg:"The <code>Location</code> does not name the new booking yet: its id comes from what the service returned."},
   {"goal":"made","re":"\\.\\s*body\\s*\\(\\s*\\w+","msg":"The response does not carry the <code>BookingResponse</code> as its body yet."}
  ],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['POST /workshops/3/bookings  201  Location: /bookings/5','{"id":5,"email":"a@b.c"}']}}
}};
