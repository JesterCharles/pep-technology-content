/* connecting-java-to-postgres-with-jdbc page data: the guess, two button runners (connection attempts, cursor stepper)
   and the final Db.java editor. Simulated: no Java, driver or server runs on this page. */
var CJ_ROWS=[[1,'Amara','Leeds'],[2,'Bo','York'],[3,'Chidi','Leeds']];
var CJ_REFUSED=function(hp){return 'SQLException: Connection to '+hp+' refused. Check that the hostname and port are correct and that the postmaster is accepting TCP/IP connections.';};
/* The two places connect() runs. Each server knows its own databases and its one login. */
var CJ_ENVS=[
 {label:'Your laptop',env:{PGHOST:'localhost',PGPORT:'5432',PGDATABASE:'shop',PGUSER:'shop_app',PGPASSWORD:'secret'},server:{host:'localhost',port:'5432',dbs:['postgres','shop'],user:'shop_app',password:'secret'}},
 {label:'The test job',env:{PGHOST:'db.test',PGPORT:'6432',PGDATABASE:'shop_test',PGUSER:'shop_ci',PGPASSWORD:'ci-only'},server:{host:'db.test',port:'6432',dbs:['postgres','shop_test'],user:'shop_ci',password:'ci-only'}}];
var CJ_VARS={host:'PGHOST',port:'PGPORT',db:'PGDATABASE'};
/* Read a JDBC URL the way the simulation needs it: null when it is not jdbc:postgresql, {bad:true} when the shape is off. */
function cjParse(url){if(!/^jdbc:postgresql:/.test(url)){return null;}
  var m=/^jdbc:postgresql:\/\/([^\/:?]*)(?::([^\/?]*))?\/([^?\/]*)(?:\?(.*))?$/.exec(url);if(!m){return {bad:true};}
  var q={};(m[4]||'').split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0){q[kv.slice(0,i)]=kv.slice(i+1);}});
  return {host:m[1]||'localhost',port:m[2]===undefined||m[2]===''?'5432':m[2],db:m[3],q:q};}
var TOPIC={
predict:{correct:'c',
 why:{a:'<code>java.sql.DriverManager</code> is part of the JDK, so the code compiles.',
  b:'the JDK ships the JDBC API but no PostgreSQL driver; pgJDBC is a separate dependency.',
  c:'nothing on the classpath accepts a <code>jdbc:postgresql</code> URL, so <code>DriverManager</code> throws at run time. Whenever a connection fails, the first words of the message tell you which setting to check.',
  d:'JDBC talks to the server over the network itself; it never uses <code>psql</code>.'}},
tasks:{
 2:{prompt:'$',plain:true,
  init:function(){return {last:null,seen:{}};},
  render:function(t,esc){var L={ok:'Connected to shop.',port:'Last try: port 5544 refused.',db:'Last try: database shop_dev not found.',pw:'Last try: password rejected.',drv:'Last try: no driver for the URL.'};
   return '<table class="mtable"><caption class="vh">Environment variables the program reads</caption><thead><tr><th scope="col">Variable</th><th scope="col">Value</th></tr></thead><tbody><tr><td class="mono">PGHOST</td><td class="mono">localhost</td></tr><tr><td class="mono">PGPORT</td><td class="mono">5432</td></tr><tr><td class="mono">PGDATABASE</td><td class="mono">shop</td></tr><tr><td class="mono">PGUSER</td><td class="mono">shop_app</td></tr><tr><td class="mono">PGPASSWORD</td><td>set, not shown</td></tr></tbody></table><p><strong>Program state:</strong> '+esc(t.last?L[t.last]:'No connection yet.')+'</p>';},
  stmts:{
   ok:{sql:'java App',run:function(t){t.last='ok';t.seen.ok=1;return {out:[['o','Connected to database shop at localhost:5432 as shop_app.']],note:'The URL <code>jdbc:postgresql://localhost:5432/shop</code> reached a running server, which accepted the database, the user and the password.'};}},
   port:{sql:'PGPORT=5544 java App',run:function(t){t.last='port';t.seen.early=1;return {out:[['e',CJ_REFUSED('localhost:5544')]],note:'pgJDBC reported this: nothing accepted a connection on that host and port, so no server ever answered. Check <code>PGHOST</code>, <code>PGPORT</code> and that PostgreSQL is running.'};}},
   db:{sql:'PGDATABASE=shop_dev java App',run:function(t){t.last='db';t.seen.server=1;return {out:[['e','SQLException: FATAL: database "shop_dev" does not exist']]};}},
   pw:{sql:'PGPASSWORD=(a wrong one) java App',run:function(t){t.last='pw';t.seen.server=1;return {out:[['e','SQLException: FATAL: password authentication failed for user "shop_app"']],note:'FATAL comes from the server itself: it answered, then rejected the login. Check <code>PGUSER</code> and <code>PGPASSWORD</code>.'};}},
   drv:{sql:'java App   (pgJDBC removed from pom.xml)',run:function(t){t.last='drv';t.seen.early=1;return {out:[['e','SQLException: No suitable driver found for jdbc:postgresql://localhost:5432/shop']],note:'Java reported this before any network call: no driver on the classpath accepts the URL. Check the pgJDBC dependency and the <code>jdbc:postgresql:</code> prefix.'};}}},
  goals:function(t){return {ok:!!t.seen.ok,early:!!t.seen.early,server:!!t.seen.server};}},
 3:{prompt:'>',plain:true,
  init:function(){return {pos:0,ended:false,mapped:[]};},
  render:function(t,esc){var h='<table class="mtable"><caption class="vh">The three rows the query returned, with the cursor position</caption><thead><tr><th scope="col">Cursor</th><th scope="col">id</th><th scope="col">name</th><th scope="col">city</th></tr></thead><tbody>';
   h+='<tr><td>'+(t.pos===0?'&#9654; before row 1':'')+'</td><td colspan="3"></td></tr>';
   CJ_ROWS.forEach(function(r,i){h+='<tr><td>'+(t.pos===i+1&&!t.ended?'&#9654;':'')+'</td><td>'+r[0]+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>';});
   h+='<tr><td>'+(t.ended?'&#9654; after the last row':'')+'</td><td colspan="3"></td></tr></tbody></table>';
   return h+'<p class="mono"><strong>customers</strong> = ['+t.mapped.map(function(p){var r=CJ_ROWS[p-1];return 'Customer['+r[0]+', '+esc(r[1])+', '+esc(r[2])+']';}).join(', ')+']</p>';},
  stmts:{
   next:{sql:'rs.next()',run:function(t){
    if(t.ended){return {out:[['o','false']],note:'<code>next()</code> already returned <code>false</code>; the <code>while</code> loop has ended.'};}
    t.pos++;if(t.pos>CJ_ROWS.length){t.ended=true;return {out:[['o','false']],note:'<code>rs.next()</code> returned <code>false</code>: no rows remain, so the <code>while</code> loop ends.'};}
    var r=CJ_ROWS[t.pos-1];return {out:[['o','true']],note:'<code>rs.next()</code> moved the cursor to row '+t.pos+': id '+r[0]+', name '+r[1]+', city '+r[2]+'.'};}},
   map:{sql:'customers.add(new Customer(rs.getLong("id"), rs.getString("name"), rs.getString("city")))',run:function(t){
    if(t.pos<1||t.ended){return {out:[['e','SQLException: ResultSet not positioned properly, perhaps you need to call next.']],note:(t.ended?'The cursor is after the last row.':'The cursor starts before the first row, so there is no current row to read yet.')};}
    if(t.mapped.indexOf(t.pos)>=0){return {out:[['o','(this row is already in customers)']],note:'In the loop each row is mapped once. Call <code>rs.next()</code> to move on.'};}
    t.mapped.push(t.pos);var q=CJ_ROWS[t.pos-1];return {out:[['o','added Customer['+q[0]+', '+q[1]+', '+q[2]+']']],note:'The getters read the current row, and the constructor turned it into a <code>Customer</code>.'};}}},
  goals:function(t){return {mapped:t.mapped.length===CJ_ROWS.length,end:t.ended};}}},
code:{
 4:{file:'Db.java',method:'connect',goals:['url','creds'],language:'Java with pgJDBC',
  starter:'static Connection connect() throws SQLException {\n    // TODO: build the URL from PGHOST, PGPORT and PGDATABASE\n    String url = "jdbc:postgresql://localhost:5432/shop";\n    // TODO: take the user and password from PGUSER and PGPASSWORD\n    return DriverManager.getConnection(url, "shop_app", "secret");\n}\n',
  starterNote:'That is still the starting code: it works on your laptop only, because every setting is written into it. Change the two lines under the TODO comments, then press <em>Run</em>.',
  fallback:'Change connect() so it builds the URL from PGHOST, PGPORT and PGDATABASE and takes the user and password from PGUSER and PGPASSWORD.',
  limits:function(u,H){var gc=H.calls(u,'getConnection'),out=[];if(!gc.length){return out;}var c=gc[gc.length-1];
   if(c.args.length===2){out.push({line:c.line,msg:'This practice editor reads getConnection(url) or getConnection(url, user, password). Settings passed in a Properties object are beyond it, though they can be correct in your project.'});return out;}
   c.args.forEach(function(r){var inf=H.info(H.value(u,r[0],r[1]));
    if(inf.unk.length){out.push({line:inf.condLine||H.line(u,r[0]),msg:'This practice editor follows a value built from text in quotes, +, +=, local String variables, System.getenv (also with a default for when it is null), Objects.requireNonNull, Integer.parseInt, String.format or formatted. It cannot follow '+inf.unk[0]+' here, though it can be correct in your project.'});}
    else if(inf.vars.length){out.push({line:H.line(u,r[0]),msg:'This practice editor reads only connect() itself, and '+inf.vars[0]+' is defined outside it. Read the setting inside connect().'});}});
   return out;},
  check:function(u,H){var gc=H.calls(u,'getConnection');
   if(!gc.length){return {done:{},notes:['<code>connect()</code> no longer opens a connection. Keep the <code>DriverManager.getConnection(...)</code> call and return what it gives.'],out:['connect() never calls DriverManager.getConnection, so nothing connects.']};}
   var c=gc[gc.length-1],urlV=H.value(u,c.args[0][0],c.args[0][1]),userV=c.args[1]?H.value(u,c.args[1][0],c.args[1][1]):null,pwV=c.args[2]?H.value(u,c.args[2][0],c.args[2][1]):null;
   var out=[],notes=[],okUrl=true,okCred=true,partNote=null,shapeNote=null,driverNote=false,nullNote=null,credNote=false;
   CJ_ENVS.forEach(function(E){var e=E.env,s=E.server,url=H.render(urlV,e),p=cjParse(url);
    out.push(E.label+': PGHOST='+e.PGHOST+' PGPORT='+e.PGPORT+' PGDATABASE='+e.PGDATABASE+' PGUSER='+e.PGUSER+' PGPASSWORD=(set, not shown)');
    var shown=url.replace(/(password=)[^&]*/,'$1(not shown)');out.push('  url = '+shown);
    var user=userV?H.render(userV,e):(p&&!p.bad&&p.q.user!==undefined?p.q.user:null),pw=pwV?H.render(pwV,e):(p&&!p.bad&&p.q.password!==undefined?p.q.password:null);
    var urlRight=!!(p&&!p.bad&&p.host===e.PGHOST&&p.port===e.PGPORT&&p.db===e.PGDATABASE),credRight=user===e.PGUSER&&pw===e.PGPASSWORD;
    if(!urlRight){okUrl=false;}if(!credRight){okCred=false;}
    if(/(^|[^A-Za-z])null([^A-Za-z]|$)/.test(url)){var miss=H.info(urlV).envs.filter(function(n){return !(n in e);});nullNote=nullNote||(miss.length?'<code>System.getenv("'+miss[0]+'")</code> returns <code>null</code>: no environment variable has that name, so the URL contains the text <code>null</code>. Check the name against the settings card.':'The URL contains the text <code>null</code>.');
     out.push('  (the URL contains null; the simulation stops here)','');return;}
    if(!p){driverNote=true;out.push('  SQLException: No suitable driver found for '+shown);return;}
    if(p.bad){shapeNote=shapeNote||'The URL reads <code>'+H.esc(url)+'</code>, but the shape is <code>jdbc:postgresql://host:port/database</code>: check the <code>://</code>, the <code>:</code> before the port and the <code>/</code> before the database.';out.push('  (the URL does not have the host:port/database shape; the simulation stops here)');return;}
    if(p.host!==s.host||p.port!==s.port){out.push('  '+CJ_REFUSED(p.host+':'+p.port)+(p.host===s.host?'':' (simulated: nothing listens at '+p.host+':'+p.port+' here)'));}
    else if(s.dbs.indexOf(p.db)<0){out.push('  SQLException: FATAL: database "'+p.db+'" does not exist');}
    else if(user===null||pw===null){out.push('  (no user or password given; the simulation stops here)');okCred=false;credNote=true;return;}
    else if(user!==s.user||pw!==s.password){out.push('  SQLException: FATAL: password authentication failed for user "'+user+'"');}
    else{out.push('  Connected to database '+p.db+' at '+p.host+':'+p.port+' as '+user+' (simulated)');}
    if(!urlRight&&!partNote){var wrong=[];['host','port','db'].forEach(function(k){var want=e[CJ_VARS[k]];if(p[k]!==want){wrong.push('<code>'+CJ_VARS[k]+'</code> ('+H.esc(want)+', but the URL says '+H.esc(p[k])+')');}});
     if(wrong.length){partNote=E.label+' sets '+wrong.join(' and ')+'. Read '+(wrong.length===1?'that part':'those parts')+' from the environment instead of writing '+(wrong.length===1?'it':'them')+' into the URL.';}}
    if(urlRight&&!credRight&&!credNote){credNote=true;}
    out.push('');});
   if(nullNote){notes.push(nullNote);}
   if(driverNote){notes.push('Output shows <em>No suitable driver found</em>: <code>DriverManager</code> offers the URL to each driver, and pgJDBC accepts only URLs that start with <code>jdbc:postgresql:</code>.');}
   if(shapeNote){notes.push(shapeNote);}
   if(partNote){notes.push(partNote);}
   if(okUrl&&!okCred){notes.push('The user or password is still written into the code, so the test job, which uses its own login, is rejected, and the password would be committed to Git. Take both from <code>PGUSER</code> and <code>PGPASSWORD</code>.');}
   else if(!okUrl&&!okCred&&!notes.length){notes.push('Take the user and password from <code>PGUSER</code> and <code>PGPASSWORD</code> too.');}
   if(!notes.length&&!(okUrl&&okCred)){notes.push('Compare each line of Output with the settings shown above it.');}
   return {done:{url:okUrl,creds:okCred},notes:notes,near:okUrl!==okCred,out:out};}}}
};
