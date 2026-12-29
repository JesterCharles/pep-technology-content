var TOPIC={
acts:["context","classify","decide","test"],
predict:{"correct":"service","why":{"service":"The first frame in your own code is where the failure surfaced.","client":"5xx means the server failed. A bad request would be 4xx.","db":"The message is a null reference in Java code.","controller":"That frame is the caller. The failure is deeper, at line 31."}},
mcq:{
 3:{"correct":"reproduce","why":{"reproduce":"The client can act on a 409, and the test proves it.","catch":"That hides a real failure from the client.","remove":"That removes a rule the data depends on.","restart":"The next duplicate fails the same way."}}},
code:{
 2:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={"r1":"edge","r2":"service","r3":"repo","r4":"edge"},
    ask={
     "r1": "<strong>The 400</strong>: did the request reach the service, or was it stopped at the edge?",
     "r2": "<strong>The <code>NullPointerException</code></strong>: which layer owns the top frame in your own package?",
     "r3": "<strong>The Hibernate exception</strong>: which layer owns the call that failed?",
     "r4": "<strong>The 405</strong>: with no stack trace, read the status and ask who could have caused it."
     },
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each row has its answer.';}
   if(none){return 'Choose an answer for every row first, then Check.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 4:{"mode":"rules","file":"BookingWebTest.java","goals":["exp"],"flags":"","success":"Done: the bug now has a repeatable test.","example":{"title":"Before the fix this test would fail like this, and after it would pass (an example, not run here):","lines":["jakarta.servlet.ServletException: Request processing failed:","  java.lang.NullPointerException: Cannot invoke \"Workshop.isFull()\" ..."]},
  rules:[
   {"goal":"exp","diag":true,"re":"status\\s*\\(\\s*\\)\\s*\\.\\s*(isInternalServerError\\s*\\(\\s*\\)|is5xxServerError\\s*\\(\\s*\\)|is\\s*\\(\\s*500\\s*\\))","no":true,"msg":"That expects today's failure, so it does not describe the fix. Expect the status the ticket asks for."},
   {"goal":"exp","diag":true,"re":"status\\s*\\(\\s*\\)\\s*\\.\\s*(isOk|isCreated|isAccepted|isNoContent|is2xxSuccessful|isBadRequest|isUnauthorized|isForbidden|isConflict|is4xxClientError|isUnprocessableEntity)","no":true,"msg":"That status is not the 404 the ticket asks for."},
   {"goal":"exp","diag":true,"re":"___","no":true,"msg":"A <code>___</code> placeholder is still in the code."},
   {"goal":"exp","re":"\\.andExpect\\s*\\(\\s*(MockMvcResultMatchers\\s*\\.\\s*)?status\\s*\\(\\s*\\)\\s*\\.\\s*(isNotFound\\s*\\(\\s*\\)|is\\s*\\(\\s*(404|HttpStatus\\s*\\.\\s*NOT_FOUND\\s*\\.\\s*value\\s*\\(\\s*\\))\\s*\\))\\s*\\)","msg":"The expectation does not demand a 404 yet."},
   {"goal":"exp","re":"post\\s*\\(\\s*\"\\/bookings\"\\s*\\)","msg":"The request should stay a POST to <code>/bookings</code>."}]}}
};
