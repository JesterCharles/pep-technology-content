var TOPIC={
acts:['context','defense','script','dev'],
predict:{correct:'real',
 why:{
 real:'A profile condition decides which beans exist. Without <code>dev</code>, the open chain is never created, so <code>real</code> applies and the default stays protected.',
 open:'Profile conditions decide which beans exist, not their order in the file.',
 both:'The open chain does not exist without the <code>dev</code> profile, so there is nothing for the most permissive one to win against.',
 neither:'<code>real</code> is marked <code>!dev</code>, so it exists whenever <code>dev</code> is not active, and it protects the endpoints.'}},
mcq:{
 2:{correct:'guard',why:{
  guard:'A startup check runs on the production server itself, so it catches a profile that tests and code review never saw, and it refuses to start the app.',
  test:'The test runs in the build, before deployment, so it never sees the variable set later on the production server.',
  cors:'CORS controls which browser pages may read responses. It does not decide who is logged in or which chain applies.',
  default:'The environment variable is exactly what activates the profile, so setting it turns the open chain on.'}},
 3:{correct:'every',why:{
  every:'Right. Activation belongs on developer machines, not in the packaged defaults.',
  memory:'Only if every deployment remembers to do that. Depending on memory is the risk.',
  noact:'It will. That is the problem.',
  slow:'Speed is not the concern here.'}}},
code:{
 4:{mode:'rules',file:'DevSecurityConfig.java',goals:['profile','permit','cors'],flags:'',
  success:'Done: the open chain exists only under dev, permits every request and allows only the local front end.',
  rules:[
   {goal:'profile',diag:true,re:'@Profile\\s*\\(\\s*(value\\s*=\\s*)?\\{?\\s*"!dev"',no:true,msg:'A <code>!dev</code> condition makes the open chain exist everywhere except under <code>dev</code>. It should exist only under <code>dev</code>.'},
   {goal:'profile',diag:true,re:'@Profile\\s*\\(\\s*(value\\s*=\\s*)?\\{?\\s*"(?!dev")',no:true,msg:'The profile name is not <code>dev</code>.'},
   {goal:'profile',re:'@Bean\\s+@Profile\\s*\\(\\s*(value\\s*=\\s*)?\\{?\\s*"dev"\\s*\\}?\\s*\\)\\s+(public\\s+)?SecurityFilterChain\\s+open\\b|@Profile\\s*\\(\\s*(value\\s*=\\s*)?\\{?\\s*"dev"\\s*\\}?\\s*\\)\\s+@Bean\\s+(public\\s+)?SecurityFilterChain\\s+open\\b',msg:'The open chain is not limited to the <code>dev</code> profile yet.'},
   {goal:'permit',diag:true,re:'\\.\\s*authenticated\\s*\\(',no:true,msg:'<code>authenticated()</code> still asks every caller to log in; the open chain should let every request through.'},
   {goal:'permit',re:'anyRequest\\s*\\(\\s*\\)\\s*\\.\\s*permitAll\\s*\\(\\s*\\)|requestMatchers\\s*\\(\\s*"\\/\\*\\*"\\s*\\)\\s*\\.\\s*permitAll\\s*\\(\\s*\\)',msg:'This chain does not permit all requests yet.'},
   {goal:'cors',diag:true,re:'setAllowedOrigins\\s*\\(\\s*List\\.of\\s*\\(\\s*"\\*"',no:true,msg:'A wildcard origin lets every site read responses. Allow only the front end\'s origin.'},
   {goal:'cors',diag:true,re:'___',no:true,msg:'The origin placeholder <code>___</code> is still in the code.'},
   {goal:'cors',re:'setAllowedOrigins\\s*\\(\\s*(List\\.of|Arrays\\.asList|Collections\\.singletonList)\\s*\\(\\s*"http:\\/\\/localhost:5173"\\s*\\)\\s*\\)|addAllowedOrigin\\s*\\(\\s*"http:\\/\\/localhost:5173"\\s*\\)',msg:'CORS does not allow exactly the front end\'s origin yet: check its scheme, host and port.'}],
  example:{title:'Once this runs in a Spring Boot app, a request would behave like this (an example, not run here):',
   lines:['with dev: GET /workshops from http://localhost:5173  200, CORS allowed','without dev: this chain does not exist']}}}
};
