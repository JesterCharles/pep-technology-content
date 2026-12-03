var TOPIC={
acts:['context','e2e','scope','isolation'],
predict:{correct:'h2',
 why:{
 h2:'<code>@SpringBootTest</code> loads the full application context with real beans. With H2 on the classpath and no datasource URL set, Boot starts an embedded H2 database, and the repository reads from it.',
 mock:'Nothing is mocked unless you ask: <code>@MockitoBean</code> is what replaces a bean, and none is present.',
 prod:'By default no real server starts, and the datasource comes from your configuration. With no URL set, as here, Boot starts the embedded H2 rather than reaching a production database.',
 none:'<code>MockMvc</code> is how the request is sent, not what is loaded. <code>@SpringBootTest</code> loads the full context, so the repository is real and the request reaches it.'}},
code:{
 /* Activity 3: main's four classify rows, one radio group each (r1..r4). */
 3:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={r1:'web',r2:'jpa',r3:'boot',r4:'web'},
    ask={r1:'<strong>A blank title returns 400 with the right body</strong>: only the web layer and validation are involved; which annotation loads just that?',
     r2:'<strong>A custom JPQL query returns the right rows</strong>: only persistence is under test; which annotation loads just that?',
     r3:'<strong>Creating a booking then reading it through the API</strong>: the behavior depends on several real layers together; which annotation loads them all?',
     r4:'<strong>A controller maps not found to 404</strong>: the service can be a fake, and the mapping is web-layer behavior; which annotation loads just that?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'You picked the fitting scope.';}
   if(none){return 'Choose an annotation for every check first, then Check rows.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 2: main's three rules (same patterns, widened for this.mvc and the matcher forms); diag rules only name the gap. */
 2:{mode:'rules',file:'WorkshopIntegrationTest.java',goals:['app','get'],flags:'',
  success:'Done: the test goes through the whole app.',
  rules:[
   {goal:'app',diag:true,re:'@WebMvcTest\\b',no:true,msg:'<code>@WebMvcTest</code> loads only the web layer. The test needs the annotation that loads the whole application.'},
   {goal:'app',re:'@SpringBootTest\\b',msg:'The class does not load the whole application yet.'},
   {goal:'app',re:'@AutoConfigureMockMvc\\b',msg:'The class does not provide <code>MockMvc</code> yet.'},
   {goal:'get',diag:true,re:'\\bperform\\s*\\(\\s*(MockMvcRequestBuilders\\s*\\.\\s*)?post\\s*\\(',no:true,msg:'The request is a POST. The ticket lists workshops, which is a different HTTP method.'},
   {goal:'get',diag:true,re:'\\bperform\\s*\\(',msg:'The test does not perform a request with <code>mvc</code> yet.'},
   {goal:'get',diag:true,re:'\\bperform\\s*\\(\\s*(MockMvcRequestBuilders\\s*\\.\\s*)?get\\s*\\(\\s*"\\/workshops"',msg:'The request is not a GET to <code>/workshops</code> yet.'},
   {goal:'get',diag:true,re:'isCreated\\s*\\(',no:true,msg:'<code>isCreated()</code> is status 201. A request that lists workshops should succeed with 200.'},
   {goal:'get',re:'\\b(this\\s*\\.\\s*)?mvc\\s*\\.\\s*perform\\s*\\(\\s*(MockMvcRequestBuilders\\s*\\.\\s*)?get\\s*\\(\\s*"\\/workshops"\\s*\\)[^;]*?\\.\\s*andExpect\\s*\\(\\s*(MockMvcResultMatchers\\s*\\.\\s*)?status\\s*\\(\\s*\\)\\s*\\.\\s*(isOk\\s*\\(\\s*\\)|is\\s*\\(\\s*200\\s*\\))\\s*\\)',msg:'The test does not perform the GET and expect status 200 yet.'}],
  example:{title:'Once this runs in a Spring Boot app, a test run would report (an example, not run here):',
   lines:['WorkshopIntegrationTest > listsWorkshops()  PASSED']}},
 /* Activity 4, the final: the old isolation MCQ becomes a setup method, with the old fix (a known state before each test). */
 4:{mode:'rules',file:'BookingFlowTest.java',goals:['each','clear'],flags:'',
  success:'Done: every test now starts from an empty bookings table.',
  rules:[
   {goal:'each',diag:true,re:'@BeforeAll\\b',no:true,msg:'<code>@BeforeAll</code> runs once for the whole class. The second test would still see the first one\'s rows.'},
   {goal:'each',diag:true,re:'@AfterEach\\b',no:true,msg:'<code>@AfterEach</code> runs after each test, so the first test still starts from whatever was left behind. The task asks for a method that runs before each one.'},
   {goal:'each',diag:true,re:'@Transactional\\b',no:true,msg:'<code>@Transactional</code> is another way to isolate tests, but this task asks for a method that runs before each test.'},
   {goal:'each',re:'@BeforeEach\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*(public\\s+|protected\\s+)?void\\s+\\w+\\s*\\(\\s*\\)',msg:'No method is marked to run before each test yet.'},
   {goal:'clear',diag:true,re:'\\bdeleteById\\s*\\(',no:true,msg:'<code>deleteById</code> removes one row. Every booking has to go.'},
   {goal:'clear',diag:true,re:'@BeforeEach[^{]*\\{[^}]*\\bbookings\\b',msg:'The setup method does not use <code>bookings</code> yet.'},
   {goal:'clear',re:'@BeforeEach[^{]*\\{[^}]*\\b(this\\s*\\.\\s*)?bookings\\s*\\.\\s*(deleteAll|deleteAllInBatch)\\s*\\(\\s*\\)\\s*;',msg:'The setup method does not remove every booking yet.'}]}}
};
