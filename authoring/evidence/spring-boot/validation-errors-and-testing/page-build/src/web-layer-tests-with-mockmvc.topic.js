var TOPIC={
acts:["context","fake","failure","test"],
predict:{"correct":"web","why":{"web":"It is a slice: the web layer for that controller loads, so the service has to be supplied by a fake or mock bean.","all":"That is what <code>@SpringBootTest</code> loads.","none":"It does start a Spring context, limited to the web layer.","tomcat":"MockMvc calls the MVC layer directly, with no real network."}},
mcq:{
 2:{"correct":"fake","why":{"fake":"A simple fake in the slice proves the mapping, with no real service or database.","db":"That turns a focused web test into a far heavier one.","none":"The slice does not load services, so startup fails without a bean.","static":"That is not how controllers work."}}},
code:{
 3:{goals:['r1','r2','r3'],
  apply:function(x){
   var ans={"r1":"route","r2":"data","r3":"input"},
    ask={
     "r1": "<strong>The 404 on the DELETE</strong>: is this a status or a value, and did a handler answer?",
     "r2": "<strong>The JSON path failure</strong>: did the request succeed?",
     "r3": "<strong>The 400 on the POST</strong>: did the request reach the handler?"
     },
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each row has its answer.';}
   if(none){return 'Choose an answer for every row first, then Check.'+(none<3?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 4:{"mode":"rules","file":"WorkshopWebTest.java","goals":["get","status","title","miss"],"flags":"","success":"Done: both tests are in place.","example":{"title":"Once these run in a Spring Boot app, the requests would give (an example, not run here):","lines":["GET /workshops/7   200  {\"id\":7,\"title\":\"Intro\"}","GET /workshops/99  404"]},
  rules:[
   {"goal":"get","diag":true,"re":"\\bperform\\s*\\(","msg":"The test does not send a request yet: MockMvc sends one with <code>perform(...)</code>."},
   {"goal":"get","diag":true,"re":"\\bperform\\s*\\(\\s*(MockMvcRequestBuilders\\s*\\.\\s*)?(post|put|delete|patch)\\s*\\(","no":true,"msg":"The request is not a GET."},
   {"goal":"get","re":"\\bperform\\s*\\(\\s*(MockMvcRequestBuilders\\s*\\.\\s*)?get\\s*\\(\\s*\"\\/workshops\\/(7\"|\\{\\w+\\}\"\\s*,\\s*7L?\\s*\\))","msg":"The test does not perform <code>GET /workshops/7</code> yet."},
   {"goal":"status","diag":true,"re":"\\bstatus\\s*\\(\\s*\\)","msg":"No assertion reads the response status yet."},
   {"goal":"status","re":"\\.andExpect\\s*\\(\\s*(MockMvcResultMatchers\\s*\\.\\s*)?status\\s*\\(\\s*\\)\\s*\\.\\s*(isOk\\s*\\(\\s*\\)|is\\s*\\(\\s*(200|HttpStatus\\s*\\.\\s*OK\\s*\\.\\s*value\\s*\\(\\s*\\))\\s*\\))\\s*\\)","msg":"The test does not assert status 200 yet."},
   {"goal":"title","diag":true,"re":"jsonPath\\s*\\(\\s*\"\\$\\.title\"","msg":"No assertion reads <code>$.title</code> in the JSON body yet."},
   {"goal":"title","re":"\\.andExpect\\s*\\(\\s*(MockMvcResultMatchers\\s*\\.\\s*)?jsonPath\\s*\\(\\s*\"\\$\\.title\"\\s*(\\)\\s*\\.\\s*value\\s*\\(\\s*(\"Intro\"|((Core)?Matchers\\s*\\.\\s*)?(is|equalTo)\\s*\\(\\s*\"Intro\"\\s*\\))\\s*\\)|,\\s*((Core)?Matchers\\s*\\.\\s*)?(is|equalTo)\\s*\\(\\s*\"Intro\"\\s*\\))\\s*\\)","msg":"The title assertion does not expect <code>Intro</code> yet."},
   {"goal":"miss","diag":true,"re":"\"\\/workshops\\/99\"[\\s\\S]*\\bstatus\\s*\\(\\s*\\)\\s*\\.\\s*(isOk|is2xxSuccessful|isCreated)","no":true,"msg":"An unknown id answers 200 here, but the fake throws <code>WorkshopNotFound</code> and the controller answers that with 404."},
   {"goal":"miss","diag":true,"re":"\"\\/workshops\\/99\"[\\s\\S]*\\bstatus\\s*\\(\\s*\\)\\s*\\.\\s*(isBadRequest|isInternalServerError|is4xxClientError|is5xxServerError)","no":true,"msg":"That is not the status for a missing workshop: <code>WorkshopNotFound</code> is answered with 404."},
   {"goal":"miss","diag":true,"re":"\"\\/workshops\\/99\"","msg":"There is no test for <code>GET /workshops/99</code> yet."},
   {"goal":"miss","re":"\\bperform\\s*\\(\\s*(MockMvcRequestBuilders\\s*\\.\\s*)?get\\s*\\(\\s*\"\\/workshops\\/(99\"|\\{\\w+\\}\"\\s*,\\s*99L?\\s*\\))","msg":"The second test does not perform <code>GET /workshops/99</code> yet."},
   {goal:"miss",no:true,re:"[};]\\s*(?:public\\s+|private\\s+)?void\\s+\\w+\\s*\\([^)]*\\)[^{;]*\\{(?:(?!\\bvoid\\b)[\\s\\S])*\"\\/workshops\\/(?:99\"|\\{)",msg:"The method with the request for 99 is not marked as a test, so JUnit would never run it."},
   {"goal":"miss","re":"\\.andExpect\\s*\\(\\s*(MockMvcResultMatchers\\s*\\.\\s*)?status\\s*\\(\\s*\\)\\s*\\.\\s*(isNotFound\\s*\\(\\s*\\)|is\\s*\\(\\s*(404|HttpStatus\\s*\\.\\s*NOT_FOUND\\s*\\.\\s*value\\s*\\(\\s*\\))\\s*\\))\\s*\\)","msg":"The second test does not assert status 404 yet."}]}}
};
