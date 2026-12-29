var TOPIC={
acts:["context","bean","style","test"],
predict:{"correct":"mock","why":{"mock":"<code>@MockitoBean</code> places a mock in the Spring context, so the controller receives it.","both":"A <code>@MockitoBean</code> replaces the bean of that type in the context.","null":"Without a mock or fake, the context would fail to start; with it, the mock is injected.","new":"Nothing in the test creates a real service."}},
mcq:{
 2:{"correct":"notbean","why":{"notbean":"<code>@Mock</code> is not a bean, so the context still has no <code>WorkshopService</code>; <code>@MockitoBean</code> registers one.","nomocks":"Slices commonly use <code>@MockitoBean</code>.","static":"Controllers are ordinary instances.","primary":"That would not put it in the context."}}},
code:{
 3:{goals:['r1','r2','r3'],
  apply:function(x){
   var ans={"r1":"plain","r2":"slice","r3":"full"},
    ask={
     "r1": "<strong>The pricing service</strong>: is any Spring behavior under test?",
     "r2": "<strong>The 404 controller</strong>: which layer maps the exception to a status, and can the service be mocked?",
     "r3": "<strong>The request through to H2</strong>: how many real parts must work together?"
     },
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each row has its answer.';}
   if(none){return 'Choose an answer for every row first, then Check.'+(none<3?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 4:{"mode":"rules","file":"WorkshopControllerTest.java","goals":["bean","stub","verify"],"flags":"","success":"Done: the controller test controls its service.","example":{"title":"Once this runs in a Spring Boot app, the test would show (an example, not run here):","lines":["GET /workshops/7  200","service.get(7L) was called once"]},
  rules:[
   {"goal":"bean","diag":true,"re":"@Mock\\s+(private\\s+)?WorkshopService","no":true,"msg":"A plain <code>@Mock</code> is not a bean in Spring's context, so the controller still has no service to inject."},
   {"goal":"bean","diag":true,"re":"@MockBean\\b","no":true,"msg":"<code>@MockBean</code> is the older annotation; the Spring Framework one is its replacement."},
   {"goal":"bean","re":"@MockitoBean\\s+(private\\s+)?WorkshopService\\s+service","msg":"The <code>WorkshopService</code> field is not a mock bean yet."},
   {"goal":"stub","diag":true,"re":"___","no":true,"msg":"A <code>___</code> placeholder is still in the code."},
   {goal:"stub",no:true,re:"\\bperform\\s*\\((?:(?!@Test\\b|@BeforeEach\\b)[\\s\\S])*\\b(?:when|given|doReturn)\\s*\\(",msg:"The stub comes after the request, so the request was already answered by a mock that returns nothing."},
   {"goal":"stub","re":"(when|given)\\s*\\(\\s*(this\\s*\\.\\s*)?service\\s*\\.\\s*get\\s*\\(\\s*(eq\\s*\\(\\s*7L?\\s*\\)|7L?)\\s*\\)\\s*\\)\\s*\\.\\s*(thenReturn|willReturn)\\s*\\(|doReturn\\s*\\([\\s\\S]*?\\)\\s*\\.\\s*when\\s*\\(\\s*(this\\s*\\.\\s*)?service\\s*\\)\\s*\\.\\s*get\\s*\\(\\s*(eq\\s*\\(\\s*7L?\\s*\\)|7L?)\\s*\\)","msg":"The call to <code>get</code> with id 7 is not stubbed yet."},
   {"goal":"stub","re":"new\\s+Workshop\\s*\\(\\s*7L?\\s*,\\s*\"Intro\"\\s*\\)","msg":"The stub does not return the workshop named in the ticket yet."},
   {"goal":"verify","diag":true,"re":"verify\\s*\\([^;]*\\bnever\\s*\\(","no":true,"msg":"<code>never()</code> checks that a call did not happen, but the controller should have called <code>get</code>."},
   {"goal":"verify","re":"verify\\s*\\(\\s*(this\\s*\\.\\s*)?service\\s*(,\\s*(times\\s*\\(\\s*1\\s*\\)|atLeastOnce\\s*\\(\\s*\\)))?\\s*\\)\\s*\\.\\s*get\\s*\\(\\s*(eq\\s*\\(\\s*7L?\\s*\\)|7L?|anyLong\\s*\\(\\s*\\))\\s*\\)|then\\s*\\(\\s*(this\\s*\\.\\s*)?service\\s*\\)\\s*\\.\\s*should\\s*\\(\\s*(times\\s*\\(\\s*1\\s*\\)|atLeastOnce\\s*\\(\\s*\\))?\\s*\\)\\s*\\.\\s*get\\s*\\(\\s*(eq\\s*\\(\\s*7L?\\s*\\)|7L?|anyLong\\s*\\(\\s*\\))\\s*\\)","msg":"The test does not check that <code>get(7L)</code> was called yet."}]}}
};
