var TOPIC={
acts:['context','settings','check','staging'],
predict:{correct:'base',
 why:{
 base:'No profile is set, so Boot uses the <code>default</code> profile and never loads <code>application-local.properties</code>. The base file\'s value stands.',
 local:'A profile file joins only while its profile is active, and nothing here activates <code>local</code>.',
 both:'Properties do not join: for one key, one value wins.',
 fail:'Having no active profile is normal: Boot falls back to the <code>default</code> profile and starts.'}},
mcq:{
 3:{correct:'a',why:{
  a:'Right. Command-line arguments outrank environment variables and files.',
  b:'The environment variable outranks the file, but the command line outranks it.',
  c:'The packaged value is only the default.',
  d:'Overlapping sources are normal. One simply wins.'}}},
code:{
 /* Activity 2: rules per goal; diag rules (explain only) go before the strict rules. Comments do not count. */
 2:{mode:'rules',file:'Settings.java',goals:['prefix','fields','value'],flags:'',
  success:'Done: the settings are bound and injected.',
  rules:[
   {goal:'prefix',diag:true,no:true,re:'@ConfigurationProperties\\s*\\(\\s*((value|prefix)\\s*=\\s*)?"app\\.feed\\.(url|limit)"',msg:'The prefix names one whole key; it should be only the part both keys share.'},
   {goal:'prefix',diag:true,re:'@ConfigurationProperties\\b',msg:'The record has no annotation that binds a group of settings yet.'},
   {goal:'prefix',re:'@ConfigurationProperties\\s*\\(\\s*((value|prefix)\\s*=\\s*)?"app\\.feed"\\s*\\)\\s*(@\\w+(\\s*\\([^)]*\\))?\\s*)*(public\\s+)?record\\s+FeedProperties\\b',msg:'<code>FeedProperties</code> is not bound to the keys under <code>app.feed</code> yet.'},
   {goal:'fields',diag:true,no:true,re:'record\\s+FeedProperties\\s*\\(\\s*\\)',msg:'The record has no components yet: it needs one per key under <code>app.feed</code>.'},
   {goal:'fields',diag:true,no:true,re:'record\\s+FeedProperties\\s*\\(\\s*([^()]|\\([^()]*\\))*\\bfeed(Url|Limit)\\b',msg:'Component names are the last part of each key; the prefix already covers the rest.'},
   {goal:'fields',diag:true,no:true,re:'record\\s+FeedProperties\\s*\\(([^()]|\\([^()]*\\))*\\bString\\s+limit\\b',msg:'The <code>limit</code> component should be a number type.'},
   {goal:'fields',re:'record\\s+FeedProperties\\s*\\((?=([^()]|\\([^()]*\\))*\\b[\\w.<>]+\\s+url\\b)(?=([^()]|\\([^()]*\\))*\\b(int|long|Integer|Long|short|Short)\\s+limit\\b)',msg:'The components do not match the <code>url</code> and <code>limit</code> keys yet.'},
   {goal:'value',diag:true,no:true,re:'@Value\\s*\\(\\s*(value\\s*=\\s*)?"app\\.greeting"\\s*\\)',msg:'The key is not inside <code>${...}</code>, so <code>@Value</code> does not look it up as a setting.'},
   {goal:'value',diag:true,no:true,re:'GreetingController\\s*\\(\\s*(final\\s+)?String\\s+\\w+\\s*\\)',msg:'The constructor\'s parameter has no <code>@Value</code>, so Spring has nothing to pass in for it.'},
   {goal:'value',re:'GreetingController\\s*\\(\\s*@Value\\s*\\(\\s*(value\\s*=\\s*)?"\\$\\{app\\.greeting(:[^}"]*)?\\}"\\s*\\)\\s*(final\\s+)?String\\s+\\w+\\s*\\)',msg:'<code>app.greeting</code> is not read into the constructor parameter yet.'}],
  example:{title:'Once this runs in a Spring Boot app, Boot would bind (an example, not run here):',
   lines:['FeedProperties[url=https://feed.example, limit=25]','GreetingController greeting = hello']}},
 /* Activity 4 (the final): a canned terminal that starts the app. Sources: command line > system property > environment > profile file > default. */
 4:{goals:['profile','env'],canned:{
  supported:'This practice terminal starts the app with java -jar app.jar.',
  next:{profile:'Start with the staging profile active first.',env:'Now start it the way staging runs it, with the port from an environment variable.'},
  commands:[
   {re:'^export\\b',out:function(l){return {text:'Not supported here: this practice terminal keeps no shell state; put the variable before java on the same line.',cls:'w',goal:false,msg:'Nothing started: that command is not supported here.'};}},
   {re:'^(env\\s+)?(\\S+=(?:"[^"]*"|\'[^\']*\'|\\S*)\\s+)*java\\b',out:startApp}]}}}
};
var SUPPORTED_LINE='This practice terminal starts the app with java -jar app.jar.';
function unsupported(){return {text:'Not supported here. '+SUPPORTED_LINE,cls:'w',goal:false,msg:'That command is not supported in this practice terminal.'};}
function unq(v){var m=/^"([^"]*)"$|^'([^']*)'$/.exec(v);return m?(m[1]!==undefined?m[1]:m[2]):v;}
/* Parses [env] [NAME=value ...] java [-Dkey=value ...] -jar app.jar [--key=value ...]; prints Boot's profile and Tomcat lines. */
function startApp(l){
 var t=l.match(/(?:[^\s"']|"[^"]*"|'[^']*')+/g)||[],i=0,env={},sys={},cli={},viaEnv=false,m;
 if(t[i]==='env'){viaEnv=true;i++;}
 while(i<t.length&&t[i]!=='java'){m=/^([^=]+)=(.*)$/.exec(t[i]);
  if(!m){return unsupported();}
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(m[1])){
   if(viaEnv){return unsupported();}
   return {text:'bash: '+t[i]+': command not found',cls:'e',goal:false,msg:'A shell variable name cannot contain dots, so the shell tried to run that word as a command. Boot reads an environment variable by its own naming rule.'};}
  env[m[1]]=unq(m[2]);i++;}
 if(t[i]!=='java'){return unsupported();}
 i++;
 while(i<t.length&&t[i]!=='-jar'){m=/^-D([^=\s]+)=(.*)$/.exec(t[i]);if(!m){return unsupported();}sys[m[1]]=unq(m[2]);i++;}
 if(t[i]!=='-jar'||t[i+1]!=='app.jar'){return unsupported();}
 i+=2;
 for(;i<t.length;i++){m=/^--([^=\s]+)=(.*)$/.exec(t[i]);if(!m){return unsupported();}cli[m[1]]=unq(m[2]);}
 var pv=cli['spring.profiles.active']!==undefined?cli['spring.profiles.active']:sys['spring.profiles.active']!==undefined?sys['spring.profiles.active']:env.SPRING_PROFILES_ACTIVE;
 var profiles=pv?pv.split(',').map(function(s){return s.trim();}).filter(Boolean):[];
 var staging=profiles.indexOf('staging')>=0,src,port;
 if(cli['server.port']!==undefined){src='cli';port=cli['server.port'];}
 else if(sys['server.port']!==undefined){src='sys';port=sys['server.port'];}
 else if(env.SERVER_PORT!==undefined){src='env';port=env.SERVER_PORT;}
 else if(staging){src='file';port='8081';}
 else{src='default';port='8080';}
 if(!/^\d+$/.test(port)){return {text:'Not supported here: this practice terminal starts the app only on a numeric port.',cls:'w',goal:false,msg:'Nothing started: the port is not a number.'};}
 var log=(profiles.length?'The following '+profiles.length+(profiles.length>1?' profiles are':' profile is')+' active: '+profiles.map(function(p){return '"'+p+'"';}).join(', '):'No active profile set, falling back to 1 default profile: "default"')
  +'\nTomcat started on port '+port+' (http) with context path \'/\'';
 var r={text:log,goal:false};
 if(!staging){r.msg='The <code>staging</code> profile is not active: '+(profiles.length?'only <code>'+profiles.join(', ')+'</code> is.':'the app started on the <code>default</code> profile.');return r;}
 if(src==='file'){r.goal='profile';r.msg=port+': the <code>staging</code> profile\'s file set the port.';}
 else if(src==='env'){r.goal='env';r.msg=port+': the <code>SERVER_PORT</code> environment variable outranks the profile file.';}
 else if(src==='sys'){r.msg=port+' came from a system property; staging\'s platform supplies it as an environment variable.';}
 else{r.msg=env.SERVER_PORT!==undefined?'Port '+port+': a command-line argument outranks the environment variable.':port+' came from a command-line argument; staging\'s platform supplies it as an environment variable.';}
 return r;}
