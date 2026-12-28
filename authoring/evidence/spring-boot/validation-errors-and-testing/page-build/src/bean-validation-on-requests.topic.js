var TOPIC={
acts:['context','record','predict','handlers'],
predict:{correct:'invalid',
 why:{
 ok:'Parsing and validating are separate steps: the JSON parses, then the constraints are checked.',
 invalid:'<code>@Valid</code> triggers validation while Spring turns the JSON into the method\'s parameter, so a failure answers 400 and the service is never called.',
 boom:'The service never runs, so nothing inside it can throw.',
 cap:'<code>@NotBlank</code> rejects blank strings, so both fields fail.'}},
code:{
 /* Activity 2: main's three rules, with the true-gap diag rules first; they only explain, the strict rules decide each tick. */
 2:{mode:'rules',file:'NewBooking.java',goals:['email','seats','valid'],flags:'',
  limits:[{re:'@jakarta\\.',msg:'fully qualified annotation names; write the short names, such as <code>@NotBlank</code>.'}],
  success:'Done: invalid bodies now stop at the edge.',
  rules:[
   {goal:'email',diag:true,re:'@NotBlank(\\s*\\([^)]*\\))?\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*String\\s+email\\b',msg:'Nothing rejects an email that is empty or only spaces yet.'},
   {goal:'email',diag:true,re:'@Email(\\s*\\([^)]*\\))?\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*String\\s+email\\b',msg:'Nothing checks that the email is shaped like an email yet.'},
   {goal:'email',re:'@NotBlank(\\s*\\([^)]*\\))?\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*String\\s+email\\b',msg:'The email still lets a blank value through.'},
   {goal:'email',re:'@Email(\\s*\\([^)]*\\))?\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*String\\s+email\\b',msg:'The email is not checked for its shape yet.'},
   {goal:'seats',diag:true,re:'@(PositiveOrZero|Min\\s*\\(\\s*(value\\s*=\\s*)?0L?\\s*\\))',no:true,msg:'That rule still lets zero seats through; zero must be rejected too.'},
   {goal:'seats',diag:true,re:'@(Positive|Min)\\b[^;]*\\b(int|Integer)\\s+seats',msg:'Nothing rejects zero or negative seats yet.'},
   {goal:'seats',re:'(@Positive(\\s*\\([^)]*\\))?|@Min\\s*\\(\\s*(value\\s*=\\s*)?1L?\\s*(,[^)]*)?\\))\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*(int|Integer)\\s+seats\\b',msg:'The seats rule does not reject every value below one yet.'},
   {goal:'valid',diag:true,re:'@(Valid|Validated)\\b',msg:'Nothing tells Spring to check the body against its constraints yet.'},
   {goal:'valid',re:'@(Valid|Validated)\\s+@RequestBody\\s+(final\\s+)?NewBooking\\s+\\w+|@RequestBody\\s+@(Valid|Validated)\\s+(final\\s+)?NewBooking\\s+\\w+',msg:'The validation trigger is not on the request body parameter yet.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['POST /bookings {"email":"x","seats":0}  400  {"timestamp":"...","status":400,"error":"Bad Request","path":"/bookings"}','The messages, such as "must be a well-formed email address", are in the exception; an error handler has to add them.']}},
 /* Activity 3: five rows, one radio group each (r1..r5). A wrong row says what to test, never the result. */
 3:{goals:['r1','r2','r3','r4','r5'],
  apply:function(x){
   var ans={r1:'ok',r2:'id',r3:'title',r4:'cap',r5:'both'},
    ask={r1:'<strong>The first body</strong>: test the title, then the capacity, against the record\'s constraints.',
     r2:'<strong>The GET</strong>: this one has no body; which constraint sits on its <code>id</code>, and does 0 pass it?',
     r3:'<strong>The long title</strong>: count its characters against the <code>@Size</code> limit.',
     r4:'<strong>The zero capacity</strong>: does the capacity constraint allow zero?',
     r5:'<strong>The blank title</strong>: test the title and the capacity separately, and see which fail.'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each request has its result.';}
   if(none){return 'Choose a result for every request first, then Check.'+(none<5?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 4, the final: diag rules name the true gap; the strict rules decide each tick. */
 4:{mode:'rules',file:'RoomController.java',goals:['body','id'],flags:'',
  limits:[{re:'@jakarta\\.',msg:'fully qualified annotation names; write the short names, such as <code>@Positive</code>.'}],
  success:'Done: both handlers now reject bad input.',
  rules:[
   {goal:'body',diag:true,re:'@(Valid|Validated)\\s+(@PathVariable\\s+)?(final\\s+)?(long|Long)\\s+\\w+\\s*\\)',no:true,msg:'The trigger sits on the id, not on the request body.'},
   {goal:'body',diag:true,re:'@(Valid|Validated)\\b',msg:'The record has its rules, but nothing tells Spring to apply them to the body yet.'},
   {goal:'body',re:'@(Valid|Validated)\\s+@RequestBody\\s+(final\\s+)?NewRoom\\s+\\w+|@RequestBody\\s+@(Valid|Validated)\\s+(final\\s+)?NewRoom\\s+\\w+',msg:'The validation trigger is not on the request body parameter yet.'},
   {goal:'id',diag:true,re:'@(Valid|Validated)\\s+(@PathVariable(\\s*\\([^)]*\\))?\\s+)?(final\\s+)?(long|Long)\\s+\\w+',no:true,msg:'A plain number has no rules of its own for that annotation to check; the id needs a constraint.'},
   {goal:'id',diag:true,re:'@(PositiveOrZero|Min\\s*\\(\\s*(value\\s*=\\s*)?0L?\\s*\\))',no:true,msg:'That rule still lets an id of zero through.'},
   {goal:'id',diag:true,re:'@(Positive|Min)\\b[^;{]*\\b(long|Long)\\s+\\w+\\s*\\)|@PathVariable[^;{]*@(Positive|Min)\\b',msg:'Nothing rejects a zero or negative id yet.'},
   {goal:'id',re:'((@Positive(\\s*\\([^)]*\\))?|@Min\\s*\\(\\s*(value\\s*=\\s*)?1L?\\s*(,[^)]*)?\\))\\s+@PathVariable(\\s*\\([^)]*\\))?|@PathVariable(\\s*\\([^)]*\\))?\\s+(@Positive(\\s*\\([^)]*\\))?|@Min\\s*\\(\\s*(value\\s*=\\s*)?1L?\\s*(,[^)]*)?\\)))\\s+(final\\s+)?(long|Long)\\s+\\w+\\s*\\)',msg:'The id rule is not on the path variable parameter yet, or does not reject every value below one.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['POST /rooms {"name":" ","seats":4}  400','GET /rooms/0  400']}}
}
};
