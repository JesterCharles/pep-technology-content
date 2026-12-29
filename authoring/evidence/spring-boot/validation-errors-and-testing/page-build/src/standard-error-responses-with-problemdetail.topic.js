var TOPIC={
acts:['context','build','compare','types'],
predict:{correct:'shape',
 why:{
 fewer:'It changes how failures are described, not how often they occur.',
 retry:'Retries are a client decision.',
 shape:'A client can parse every error the same way.',
 enc:'Problem details is a format with no encryption in it.'}},
code:{
 /* Activity 2: main's four rules, split by goal; the diag rules first only name the gap, the strict rules decide each tick. */
 2:{mode:'rules',file:'ApiErrors.java',goals:['status','title','prop'],flags:'',
  success:'Done: the error now follows the standard.',
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['409 application/problem+json','{"title":"Workshop full","status":409,"detail":"Workshop 3 is full","instance":"/workshops/3/bookings","workshopId":3}']},
  rules:[
   {goal:'status',re:'___',no:true,msg:'A <code>___</code> placeholder is still in the code.'},
   {goal:'status',diag:true,re:'forStatusAndDetail|setDetail',msg:'The problem has no detail message yet.'},
   {goal:'status',diag:true,re:'HttpStatus\\.CONFLICT|valueOf\\s*\\(\\s*409\\s*\\)|\\b409\\b',msg:'The problem is not a 409 conflict yet.'},
   {goal:"status",no:true,re:"forStatusAndDetail\\s*\\(\\s*\\d",msg:"<code>forStatusAndDetail</code> takes one of the named <code>HttpStatus</code> values, not a number."},
   {goal:'status',re:"ProblemDetail\\s*\\.\\s*forStatusAndDetail\\s*\\(\\s*(HttpStatus\\.CONFLICT|HttpStatusCode\\s*\\.\\s*valueOf\\s*\\(\\s*409\\s*\\))\\s*,|ProblemDetail\\s*\\.\\s*forStatus\\s*\\(\\s*(HttpStatus\\.CONFLICT|HttpStatusCode\\s*\\.\\s*valueOf\\s*\\(\\s*409\\s*\\)|409)\\s*\\)[\\s\\S]*\\.setDetail\\s*\\(",msg:'Create it with the factory shown in the reading, using the status for a conflict.'},
   {goal:'title',diag:true,re:'\\.setTitle\\s*\\(',msg:'No title is set yet.'},
   {goal:'title',re:'\\.setTitle\\s*\\(\\s*"Workshop full"\\s*\\)',msg:'The title is not the one named in the task yet.'},
   {goal:'prop',diag:true,re:'\\.setProperty\\s*\\(',msg:'No extra property is set yet.'},
   {goal:'prop',re:'\\.setProperty\\s*\\(\\s*"workshopId"\\s*,',msg:'The extra property is not named <code>workshopId</code> yet.'}]},
 /* Activity 3: a topic simulator; the app's mode (problem details off or on) lives in the terminal's state. */
 3:{goals:['off','on'],sim:function(x){return pdSim(x);}},
 /* Activity 4, the final: each handler's own setType call; check() compares the two URIs on the raw source. */
 4:{norm:function(s,H){return H.inlineVar(s,'(?:java\\.net\\.)?URI ?\\. ?create ?\\( ?"[^"]*" ?\\)|new URI ?\\( ?"[^"]*" ?\\)');},mode:'rules',file:'ApiErrors.java',goals:['full','gone'],flags:'',
  success:'Done: each problem now has its own type.',
  example:{title:'Once this runs in a Spring Boot app, the two problems would differ in their type (an example, not run here):',
   lines:['409  type: your URI for the full workshop','410  type: your own, different URI for the cancelled session']},
  check:function(x){var u=function(c){var m=new RegExp(c+'\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(\\s*(?:URI\\s*\\.\\s*create|new\\s+URI)\\s*\\(\\s*"([^"]+)"').exec(x.clean);return m?m[1]:null;},
    a=u('WorkshopFull'),b=u('SessionCancelled');
   if(a&&b&&a===b){x.fail('gone','This type is the same as the other problem\'s, so a client could not tell them apart.');}return null;},
  rules:[
   {goal:'full',diag:true,re:'setProperty\\s*\\(\\s*"type"',no:true,msg:'<code>type</code> is a standard member with its own setter; an extra property named type is not the same thing.'},
   {goal:'full',re:'WorkshopFull\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(\\s*URI\\s*\\.\\s*create\\s*\\(\\s*"about:blank"',no:true,msg:'<code>about:blank</code> is what a problem has by default; it names no particular kind of problem.'},
   {goal:'full',diag:true,re:'WorkshopFull\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(',msg:'The full-workshop problem has no type yet.'},
   {goal:'full',re:'WorkshopFull\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(\\s*(URI\\s*\\.\\s*create\\s*\\(\\s*"[a-z][a-z0-9+.-]*:[^"]+"\\s*\\)|new\\s+URI\\s*\\(\\s*"[a-z][a-z0-9+.-]*:[^"]+"\\s*\\))\\s*\\)',msg:'The type is not a URI built from a full address yet.'},
   {goal:'gone',diag:true,re:'setProperty\\s*\\(\\s*"type"',no:true,msg:'<code>type</code> is a standard member with its own setter; an extra property named type is not the same thing.'},
   {goal:'gone',re:'SessionCancelled\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(\\s*URI\\s*\\.\\s*create\\s*\\(\\s*"about:blank"',no:true,msg:'<code>about:blank</code> is what a problem has by default; it names no particular kind of problem.'},
   {goal:'gone',diag:true,re:'SessionCancelled\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(',msg:'The cancelled-session problem has no type yet.'},
   {goal:'gone',re:'SessionCancelled\\s+\\w+\\s*\\)\\s*\\{[^}]*\\.setType\\s*\\(\\s*(URI\\s*\\.\\s*create\\s*\\(\\s*"[a-z][a-z0-9+.-]*:[^"]+"\\s*\\)|new\\s+URI\\s*\\(\\s*"[a-z][a-z0-9+.-]*:[^"]+"\\s*\\))\\s*\\)',msg:'The type is not a URI built from a full address yet.'}]}
}
};
/* The practice terminal for Activity 3. It reads: java [-Dname=value] -jar app.jar [--name=value], and one invalid POST. */
var PD_SUP='This practice terminal starts the app with java -jar app.jar and answers one invalid POST to localhost:8080/workshops.',
 PD_NEXT={off:'Start the app with the default settings, then send the invalid POST.',on:'Now start it with the problem details property on, then send the same POST again.'};
function pdSim(x){var line=x.line.trim(),st=x.E.st;
 var nudge=function(){var l=x.left();return st.mode&&l.indexOf(st.mode)>=0?' Now send the invalid POST.':l.length&&PD_NEXT[l[0]]?' '+PD_NEXT[l[0]]:'';};
 var out=function(a,cls){return a.map(function(s){return [cls||'',s];});};
 if(!line){return {lines:[],msg:'Nothing to run: type a command, then press <kbd>Enter</kbd>.'};}
 var unsup=function(why){return {lines:[['w','Not supported here. '+PD_SUP]],msg:(why||'That command is not supported in this practice terminal.')+nudge()};};
 var PROP='spring\\.mvc\\.problemdetails\\.enabled';
 if(/^java( |$)/.test(line)){
  var jar=/(^| )-jar app\.jar(?= |$)/.exec(line);if(!jar){return unsup();}
  var pre=line.slice(0,jar.index),post=line.slice(jar.index+jar[0].length),val='false',m;
  var dRe=new RegExp('(^| )-D'+PROP+'=(true|false)( |$)'),aRe=new RegExp('(^| )--'+PROP+'=(true|false)( |$)');
  if((m=dRe.exec(pre))){val=m[2];}
  if((m=aRe.exec(post))){val=m[2];}
  var rest=(pre.replace(/^java/,' ').replace(dRe,' ')+' '+post.replace(aRe,' ')).trim();
  if(rest){return unsup();}
  st.mode=val==='true'?'on':'off';
  return {lines:out(['Started WorkshopApplication in 1.9 seconds','Problem details for framework errors: '+st.mode]),msg:'The app is running with problem details '+st.mode+'.'+nudge()};}
 if(/^curl( |$)/.test(line)){
  var url=/(^| )['"]?(http:\/\/)?localhost:8080\/workshops['"]?( |$)/.test(line),
   hdr=/(^| )(-H|--header) ['"][Cc]ontent-[Tt]ype: *application\/json['"]( |$)/.test(line),
   dm=/(^| )(-d|--data|--data-raw) (?:'([^']*)'|"((?:[^"\\]|\\.)*)"|(\S+))/.exec(line),
   inc=/(^| )(-i|--include)( |$)/.test(line);
  if(!url||!hdr||!dm){return unsup('This terminal answers one request: a POST to <code>/workshops</code> with the JSON header and a body.');}
  if(!st.mode){return {lines:out(['curl: (7) Failed to connect to localhost port 8080: Connection refused','Start the app first.'],'e'),msg:'Nothing is listening yet: start the app first.'};}
  var raw=(dm[3]!==undefined?dm[3]:dm[4]!==undefined?dm[4].replace(/\\"/g,'"'):dm[5]).replace(/\s+/g,'');
  if(raw!=='{}'){return unsup('This terminal only answers the invalid request: send the empty JSON object <code>{}</code>.');}
  var on=st.mode==='on',body=on?'{"title":"Bad Request","status":400,"detail":"Invalid request content.","instance":"/workshops"}':'{"timestamp":"2026-11-20T10:15:00.000Z","status":400,"error":"Bad Request","path":"/workshops"}',
   head=['HTTP/1.1 400','Content-Type: '+(on?'application/problem+json':'application/json'),''];
  if(!inc){return {lines:out([body]),msg:'The body is here, but not the status line or the headers: add <code>-i</code> to read them too.'};}
  x.g[st.mode]=1;
  return {lines:out(head.concat([body])),msg:(on?'400 with <code>application/problem+json</code>: the property routes framework exceptions through a handler that returns <code>ProblemDetail</code>, so the body shape and media type change, not the status.':'400 with <code>application/json</code>: Boot\'s default error body.')+nudge()};}
 return unsup();}
