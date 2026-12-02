var TOPIC={
acts:['context','report','own','parts'],
predict:{correct:'ds',
 why:{
 ds:'The class is on the classpath and you defined no bean of your own, so the conditions match and Boot sets up the <code>DataSource</code>.',
 fail:'Boot exists to avoid this for common cases.',
 download:'Boot does not download or install anything at startup.',
 ignore:'Auto-configuration runs while the app starts, not when a request arrives.'}},
/* Activity 3: graded MCQ (one retry, then every option is explained and the activity locks). */
mcq:{
 3:{correct:'off',why:{
  off:'Right. Boot\'s <code>JsonMapper</code> is guarded by a missing-bean condition, so it is not created when the shop already defines one.',
  both:'The condition on Boot\'s bean exists to prevent exactly this, so it does not create a second one.',
  last:'Auto-configuration runs after your own beans are defined, which is what lets it see that the shop\'s bean already exists.',
  del:'Boot never removes a bean you defined to add its own.'}}},
code:{
 /* Activity 2: a topic simulator (two goals can tick on one start): the shop's jar with its flags and properties. */
 2:{goals:['report','console'],sim:function(x){return shopSim(x);}},
 /* Activity 4, the final: main's editor and its rules, split by goal (diag rules only name the gap). */
 4:{mode:'rules',file:'ShopApplication.java',goals:['config','auto','scan'],flags:'',
  success:'Done: the main class spells out what @SpringBootApplication combined, and scanning reaches both packages.',
  rules:[
   {goal:'config',re:'@SpringBootApplication\\b',no:true,msg:'Write the three parts out instead of <code>@SpringBootApplication</code>, which would hide them.'},
   {goal:'config',re:'(public\\s+)?class\\s+ShopApplication\\s*\\{',msg:'Keep the <code>ShopApplication</code> class from the starter.'},
   {goal:'config',re:'SpringApplication\\s*\\.\\s*run\\s*\\(\\s*ShopApplication\\.class\\s*,\\s*\\w+\\s*\\)',msg:'Keep the <code>main</code> method that runs <code>ShopApplication</code>.'},
   {goal:'config',re:'@(SpringBoot)?Configuration\\b',msg:'Nothing makes the class a source of bean definitions yet.'},
   {goal:'auto',re:'@EnableAutoConfiguration\\b',msg:'Auto-configuration is not turned on yet.'},
   {goal:'scan',diag:true,re:'@ComponentScan\\b',msg:'Nothing scans for your components yet.'},
   {goal:'scan',re:'@ComponentScan\\s*\\(([^)]*"com\\.acme(\\.web)?"|[^)]*basePackageClasses[^)]*\\bOrderController\\s*\\.\\s*class\\b)',msg:'Scanning does not reach <code>com.acme.web</code> yet.'},
   {goal:'scan',re:'@ComponentScan\\s*\\(([^)]*"com\\.acme(\\.shop)?"|[^)]*basePackageClasses[^)]*\\bShopApplication\\s*\\.\\s*class\\b)',msg:'Explicit packages replace the default, so scanning no longer covers <code>com.acme.shop</code>.'}],
  example:{title:'Once this runs in a Spring Boot app, startup would show (an example, not run here):',
   lines:['configuration: ShopApplication read as a bean source','scanned: com.acme.shop, com.acme.web -> OrderController found','auto-configuration: conditions evaluated']}}}
};
/* The shop terminal. Reads: java [-Dname=value]... -jar <jar> [args]. Command-line arguments (--name=value) reach the app; -D after the jar name does not. */
var JAR='target/shop-0.0.1-SNAPSHOT.jar',SUP='This practice terminal starts the shop with java -jar and lists its files with ls.',NEXT={report:'Start the shop so that Boot prints its conditions report.',console:'Read the report, then start the shop again with the console\'s condition switched on.'};
var REPORT=['','============================','CONDITIONS EVALUATION REPORT','============================','','','Positive matches:','-----------------','','   DataSourceAutoConfiguration matched:','      - @ConditionalOnClass found required classes \'javax.sql.DataSource\', \'org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType\' (OnClassCondition)'];
function shopSim(x){var line=x.line.trim(),t=line.split(/\s+/);
 var nudge=function(){var l=x.left();return l.length&&NEXT[l[0]]?' '+NEXT[l[0]]:'';};
 if(!line){return {lines:[],msg:'Nothing to run: type a command, then press <kbd>Enter</kbd>.'};}
 var unsup=function(){return {lines:[['w','Not supported here. '+SUP]],msg:'That command is not supported in this practice terminal.'+nudge()};};
 var out=function(a,cls){return a.map(function(s){return [cls||'',s];});};
 if(/^ls( -\w+)*$/.test(line)){return {lines:out(['HELP.md  mvnw  mvnw.cmd  pom.xml  src  target']),msg:'The shop\'s project folder.'+nudge()};}
 if(/^ls( -\w+)* target\/?$/.test(line)){return {lines:out(['classes  shop-0.0.1-SNAPSHOT.jar  shop-0.0.1-SNAPSHOT.jar.original']),msg:'The shop is packaged as <code>shop-0.0.1-SNAPSHOT.jar</code>.'+nudge()};}
 var start=function(app,debug,console){var o=['Starting ShopApplication using Java 25','Tomcat started on port 8080 (http) with context path \'/\''];
  if(console){o.push('H2 console available at \'/h2-console\'. Database available at \'jdbc:h2:mem:3f1c9a2e-5b7d-4c80-9a11-0d4e6f2b8c13\'');}
  o.push('Started ShopApplication in 1.8 seconds');
  if(debug){o=o.concat(REPORT);
   if(console){o.push('','   H2ConsoleAutoConfiguration matched:','      - @ConditionalOnBooleanProperty (spring.h2.console.enabled=true) matched (OnPropertyCondition)','','Negative matches:','-----------------');}
   else{o.push('','Negative matches:','-----------------','','   H2ConsoleAutoConfiguration:','      Did not match:','         - @ConditionalOnBooleanProperty (spring.h2.console.enabled=true) did not find property \'spring.h2.console.enabled\' (OnPropertyCondition)');}
   o.push('','   DataSourceConfiguration.Dbcp2:','      Did not match:','         - @ConditionalOnClass did not find required class \'org.apache.commons.dbcp2.BasicDataSource\' (OnClassCondition)');}
  return o;};
 var mv=/^(\.\/mvnw|mvn)( -q)? spring-boot:run( .*)?$/.exec(line);
 if(mv){var rest=mv[3]||'',dbg=/(^| )--debug\b/.test(rest),o=[];
  if(dbg){o.push('[DEBUG] Reading global settings from /usr/share/maven/conf/settings.xml','[DEBUG] Using local repository at /home/dev/.m2/repository');}
  o=o.concat(start({},false,false));
  return {lines:out(o),msg:(dbg?'That flag went to Maven, which printed its own debug lines; the app never saw it, so no report.':'It started, but without the report.')+nudge()};}
 if(t[0]!=='java'||t.indexOf('-jar')<0){return unsup();}
 var j=t.indexOf('-jar'),jar=t[j+1];if(!jar){return unsup();}
 var pre=t.slice(1,j),post=t.slice(j+2),sys={},app={},i,m;
 for(i=0;i<pre.length;i++){m=/^-D([\w.]+)(?:=(.*))?$/.exec(pre[i]);
  if(!m){return {lines:out(['Unrecognized option: '+pre[i],'Error: Could not create the Java Virtual Machine.','Error: A fatal exception has occurred. Program will exit.'],'e'),msg:'The JVM read <code>'+x.esc(pre[i])+'</code> as its own option; arguments for the app go after the jar name.'+nudge()};}
  sys[m[1]]=m[2]===undefined?'':m[2];}
 if(jar.replace(/^\.\//,'')!==JAR){return {lines:out(['Error: Unable to access jarfile '+jar],'e'),msg:'That jar is not there. The shop\'s jar is in <code>target/</code>, and <code>ls target</code> lists it.'+nudge()};}
 for(i=0;i<post.length;i++){m=/^--([\w.-]+)(?:=(.*))?$/.exec(post[i]);if(m){app[m[1]]=m[2]===undefined?'':m[2];}}
 var dbgOn=sys.debug==='true'||(app.debug!==undefined&&app.debug!=='false'),pn='spring.h2.console.enabled',
  val=app[pn]!==undefined?app[pn]:sys[pn],conOn=val==='true';
 if(dbgOn){x.g.report=1;}if(conOn){x.g.console=1;}
 var msg;
 if(dbgOn&&conOn){msg='The report is printed, and the console started because its property matched in full.';}
 else if(dbgOn){msg='The report is printed. Read its Negative matches for the console, then start the shop again with what that line needs.';}
 else if(conOn){msg='The console started: its log line says so.';}
 else if(val!==undefined){msg='The property is set to <code>'+x.esc(val)+'</code>, so the console stays off.';}
 else if(Object.keys(app).some(function(k){return /h2/.test(k);})){msg='The console is still off: the property must match, in full, the one the report names.';}
 else if(post.some(function(a){return /^-D/.test(a);})){msg='After the jar name, <code>-D…</code> reaches the app as a plain argument, not a system property, so the console stays off.';}
 else{msg='It started, but without the report.';}
 return {lines:out(start(app,dbgOn,conOn)),msg:msg+nudge()};}
