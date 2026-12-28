var TOPIC={
acts:['context','build','failures','testing'],
predict:{correct:'threads',
 why:{
 threads:'A call with no timeout can wait a long time, so each waiting request holds a thread, and a busy service runs out of capacity.',
 fast:'Do not assume a short default. Set timeouts deliberately.',
 restart:'Nothing restarts the service for you.',
 cache:'That behavior needs explicit code or a library; the JVM does not do it on its own.'}},
mcq:{
 3:{correct:'none',
  why:{
  none:'Getting no answer at all, refused or timed out, surfaces as <code>ResourceAccessException</code> and is answered here with 503. Some teams answer a read timeout with 504 Gateway Timeout instead, so pick one and document it.',
  ok:'A 200 with a quote is the normal case: there is nothing to report as a failure.',
  nf:'A partner 404 surfaces as <code>HttpClientErrorException</code>. It may be a meaningful 404 for your own API, not a 503.',
  err:'A partner 500 surfaces as <code>HttpServerErrorException</code>: the partner answered with an error, which is 502 territory.'}}
},
code:{
 /* Activity 2: the original editor task (builder, base URL from configuration), now in rules mode with the starters' TODOs. */
 2:{mode:'rules',file:'PartnerClient.java',goals:['b','v','c'],flags:'',
  success:'Done: the client is built from configuration.',
  rules:[
   {goal:'b',re:'RestClient\\.Builder\\s+\\w+',msg:'The constructor does not take a <code>RestClient.Builder</code> yet.'},
   {goal:'v',diag:true,re:'@Value\\s*\\(',msg:'No constructor parameter is read from a property yet.'},
   {goal:'v',diag:true,re:'@Value\\s*\\([^)]*partner\\.base-url',msg:'The <code>@Value</code> does not name the <code>partner.base-url</code> property.'},
   {goal:'v',re:'@Value\\s*\\(\\s*(value\\s*=\\s*)?"\\$\\{partner\\.base-url(:[^}]*)?\\}"\\s*\\)\\s+(final\\s+)?String\\s+\\w+',msg:'The base URL is not a <code>String</code> read from <code>partner.base-url</code> yet.'},
   {goal:'c',re:'RestClient\\s*\\.\\s*create\\s*\\(\\s*"|baseUrl\\s*\\(\\s*"',no:true,msg:'The URL is still typed into the code: take it from the property instead.'},
   {goal:'c',diag:true,re:'RestClient\\s*\\.\\s*create\\s*\\(',no:true,msg:'<code>RestClient.create</code> skips the builder Boot configures: build the client from the injected builder.'},
   {goal:'c',diag:true,re:'\\.\\s*baseUrl\\s*\\(',msg:'The builder does not set a base URL yet.'},
   {goal:'c',re:'\\.baseUrl\\s*\\(\\s*\\w+\\s*\\)[\\s\\S]*?\\.\\s*build\\s*\\(\\s*\\)',msg:'The client is not built from the builder with that base URL yet.'}]},
 /* Activity 4, the final: main's test-without-the-partner MCQ becomes a hands-on test editor. Diag rules only name the gap. */
 4:{mode:'rules',file:'PartnerClientTest.java',goals:['srv','exp'],flags:'',
  success:'Done: the client is tested with no partner and no network.',
  rules:[
   {goal:'srv',diag:true,re:'@MockitoBean\\b',no:true,msg:'<code>@MockitoBean</code> replaces a bean. This test needs canned HTTP answers, so bind a mock server to the builder instead.'},
   {goal:'srv',diag:true,re:'MockRestServiceServer\\b',msg:'No <code>MockRestServiceServer</code> is used yet.'},
   {goal:'srv',diag:true,re:'MockRestServiceServer\\s*\\.\\s*bindTo\\s*\\(',msg:'The mock server is not bound with <code>bindTo</code> yet.'},
   {goal:'srv',diag:true,re:'bindTo\\s*\\(\\s*builder\\s*\\)',msg:'<code>bindTo</code> is not given <code>builder</code> yet, so the client would not talk to the mock server.'},
   {goal:"srv",no:true,re:"new\\s+PartnerClient\\s*\\([\\s\\S]*\\bbindTo\\s*\\(\\s*builder\\b",msg:"The client is built before the mock server is bound to its builder, so its calls would go to the real address."},
   {goal:'srv',re:'(MockRestServiceServer|var)\\s+\\w+\\s*=\\s*MockRestServiceServer\\s*\\.\\s*bindTo\\s*\\(\\s*builder\\s*\\)\\s*\\.\\s*build\\s*\\(\\s*\\)\\s*;',msg:'The mock server is not bound to the builder and built yet.'},
   {goal:'exp',diag:true,re:'\\.\\s*expect\\s*\\(',msg:'The server does not expect a request yet.'},
   {goal:'exp',diag:true,re:"requestTo\\s*\\(\\s*\"https:\\/\\/partner\\.example\\/quote\"\\s*\\)",msg:'The expected request does not name the full address of the quote yet; the mock server compares the whole URL.'},
   {goal:'exp',diag:true,re:'\\.\\s*andRespond\\s*\\(',msg:'The expected request has no canned answer yet.'},
   {goal:'exp',re:"\\b\\w+\\s*\\.\\s*expect\\s*\\(\\s*(MockRestRequestMatchers\\s*\\.\\s*)?requestTo\\s*\\(\\s*\"https:\\/\\/partner\\.example\\/quote\"\\s*\\)\\s*\\)[^;]*?\\.\\s*andRespond\\s*\\(\\s*(MockRestResponseCreators\\s*\\.\\s*)?withSuccess\\s*\\(",msg:'The server does not expect the quote request and answer it with a success response yet.'}]}}
};
