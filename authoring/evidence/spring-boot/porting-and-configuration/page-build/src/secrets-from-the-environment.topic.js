var TOPIC={
acts:['context','properties','check','start'],
predict:{correct:'jar',
 why:{
 jar:'Boot packages <code>application.properties</code> inside the jar as a plain text file, so anyone who can open the jar can read the key. The repository\'s access rules stay behind.',
 nobody:'A jar is an archive, and the properties file inside it is plain text, not compiled code.',
 repo:'The jar carries its own copy of the file, so the repository\'s access rules do not follow it to the partner\'s server.',
 admins:'Nothing needs decompiling: the file is readable text, and anyone who gets the jar can open it, not only admins.'}},
mcq:{
 3:{correct:'a',why:{
  a:'Right. Logs are copied, shipped and retained, so a logged secret spreads far.',
  b:'DEBUG can still be enabled in production. The secret must not be logged at any level.',
  c:'Many people and systems can read logs, and they live a long time.',
  d:'Base64 is reversible encoding, not protection.'}}},
code:{
 /* Activity 2: each key is checked on its own line of the properties file (comments do not count; check() reads the raw source for commented-out secrets). */
 2:{mode:'rules',file:'application.properties',goals:['key','hook'],flags:'',
  success:'Done: both secrets now come from the environment.',
  rules:keyRules('key','app\\.payment\\.api-key','winter2026','APP_PAYMENT_(APIKEY|API_KEY)','API key','<code>app.payment.api-key</code>')
   .concat(keyRules('hook','app\\.payment\\.webhook-secret','whsec-41c9','APP_PAYMENT_(WEBHOOKSECRET|WEBHOOK_SECRET)','webhook secret','<code>app.payment.webhook-secret</code>')),
  check:function(x){
   if(x.stage!=='checked'){return null;}
   x.src.split('\n').forEach(function(l){if(!/^\s*[#!]/.test(l)){return;}
    if(l.indexOf('winter2026')>=0){x.fail('key','The old key value is still in the file as a comment; a commented line is still committed.');}
    if(l.indexOf('whsec-41c9')>=0){x.fail('hook','The old webhook secret is still in the file as a comment; a commented line is still committed.');}});
   if(x.g.key&&x.g.hook&&/\$\{APP_PAYMENT_(API_KEY|WEBHOOK_SECRET)\}/.test(x.src)){
    return 'Done: both secrets now come from the environment. Works: the placeholder reads the variable by the name you wrote. The table\'s name is the one Boot documents, and that variable also overrides the key with no placeholder.';}
   return null;},
  example:{title:'With both variables set when the app starts (an example, not run here):',
   lines:['app.payment.api-key = the value of the key\'s variable','app.payment.webhook-secret = the value of the webhook\'s variable']}},
 /* Activity 4 (the final): a canned terminal that starts the reports service. */
 4:{goals:['fail','ok'],canned:{
  supported:'This practice terminal starts the reports service with java -jar app.jar.',
  next:{fail:'Start the service as it is first, and read why it stops.',ok:'Now start it with the token set for that one command.'},
  commands:[
   {re:'^export\\b',out:function(l){return {text:'Not supported here: this practice terminal keeps no shell state; put the variable before java on the same line.',cls:'w',goal:false,msg:'Nothing started: that command is not supported here.'};}},
   {re:'^(env\\s+)?(\\S+=(?:"[^"]*"|\'[^\']*\'|\\S*)\\s+)*java\\b',out:startReports}]}}}
};
/* One placeholder rule set per key: diag rules (explain only) first, the strict rule last. */
function keyRules(goal,key,secret,names,what,label){
 var k=key+'\\s*[=:]\\s*';
 return [
  {goal:goal,diag:true,re:key+'\\s*[=:]',msg:'The team keeps every key in the file with a placeholder, so readers see the app needs it; this key\'s line is gone.'},
  {goal:goal,diag:true,no:true,re:k+'\\$\\{'+key+'\\s*[:}]',msg:'The placeholder names the key itself; name its environment variable.'},
  {goal:goal,diag:true,no:true,re:k+'\\$\\{[^}]*:\\s*\\}',msg:'The placeholder has a default (an empty one), so a missing variable would not stop startup.'},
  {goal:goal,diag:true,no:true,re:k+'\\$\\{[^}:]*:[^}]+\\}',msg:'The placeholder has a default, so a missing variable would not stop startup.'},
  {goal:goal,diag:true,no:true,re:k+'\\$\\{(?!('+names+')\\})[^}]+\\}',msg:'By the team\'s convention, the variable is named after the key with Boot\'s rule from the table.'},
  {goal:goal,diag:true,no:true,re:k+'[A-Z][A-Z0-9_]*(\\s|$)',msg:'The value is the variable\'s name as plain text; only a placeholder reads the variable.'},
  {goal:goal,diag:true,no:true,re:k+secret,msg:'The committed '+what+' value is still in the file.'},
  {goal:goal,re:k+'\\$\\{('+names+')\\}(\\s|$)',msg:label+' does not read its environment variable through a placeholder with no default yet.'}];}
var SUPPORTED_LINE='This practice terminal starts the reports service with java -jar app.jar.';
function unsupported(){return {text:'Not supported here. '+SUPPORTED_LINE,cls:'w',goal:false,msg:'That command is not supported in this practice terminal.'};}
function unq(v){var m=/^"([^"]*)"$|^'([^']*)'$/.exec(v);return m?(m[1]!==undefined?m[1]:m[2]):v;}
/* Parses [env] [NAME=value ...] java -jar app.jar [--key=value ...]. The service reads @Value("${app.reports.token}"), and its file holds ${APP_REPORTS_TOKEN} with no default. */
function startReports(l){
 var t=l.match(/(?:[^\s"']|"[^"]*"|'[^']*')+/g)||[],i=0,env={},cli={},viaEnv=false,m;
 if(t[i]==='env'){viaEnv=true;i++;}
 while(i<t.length&&t[i]!=='java'){m=/^([^=]+)=(.*)$/.exec(t[i]);
  if(!m){return unsupported();}
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(m[1])){
   if(viaEnv){return unsupported();}
   return {text:'bash: '+t[i]+': command not found',cls:'e',goal:false,msg:'A shell variable name cannot contain dots, so the shell tried to run that word as a command. The variable\'s name is the one the placeholder asks for.'};}
  env[m[1]]=unq(m[2]);i++;}
 if(t[i]!=='java'||t[i+1]!=='-jar'||t[i+2]!=='app.jar'){return unsupported();}
 for(i+=3;i<t.length;i++){m=/^--([^=\s]+)=(.*)$/.exec(t[i]);if(!m){return unsupported();}cli[m[1]]=unq(m[2]);}
 var started='Tomcat started on port 8080 (http) with context path \'/\'\nStarted ReportsApplication in 1.234 seconds (process running for 1.567)';
 if(env.APP_REPORTS_TOKEN!==undefined){
  if(env.APP_REPORTS_TOKEN===''){return {text:started,goal:false,msg:'It started, but with an empty token: nothing real was supplied.'};}
  return {text:started,goal:'ok',msg:'Started: the placeholder read the token from the environment variable.'};}
 if(cli['app.reports.token']!==undefined){return {text:started,goal:false,msg:'It started from a command-line argument; the task supplies the token from the environment.'};}
 var other=Object.keys(env).length>0;
 return {text:'ERROR Application run failed\n...\nCaused by: org.springframework.util.PlaceholderResolutionException: Could not resolve placeholder \'APP_REPORTS_TOKEN\' in value "${APP_REPORTS_TOKEN}" <-- "${app.reports.token}"',cls:'e',goal:'fail',
  msg:other?'It stopped again: the failure names the exact variable it could not resolve, and that is not the one you set.':'It stopped at startup: the placeholder names a variable that is not set, and it has no default.'};}
