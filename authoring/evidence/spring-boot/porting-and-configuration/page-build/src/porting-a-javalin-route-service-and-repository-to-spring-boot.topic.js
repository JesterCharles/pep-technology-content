var TOPIC={
acts:['context','port','compare','errors'],
predict:{correct:'a500',
 why:{
 a500:'An exception nothing handles reaches Spring Boot\'s error handling, which answers 500 with its own JSON body (<code>timestamp</code>, <code>status</code>, <code>error</code> and <code>path</code>).',
 a404:'Spring reads no meaning from an exception\'s name. A handler decides the status, and none exists yet.',
 a200:'A thrown exception never becomes a normal answer: the request fails instead.',
 nostart:'Handlers are optional, and Spring meets the exception only when a request throws it, so the app starts normally.'}},
code:{
 /* Activity 2: four ticks. Diag rules (the true gaps) come before the strict rules of the same goal. */
 2:{mode:'rules',file:'Tools.java',goals:['repo','svc','inject','get'],flags:'',
  success:'Done: the repository, service and route are ported.',
  rules:[
   {goal:'repo',diag:true,re:'@Component\\s+(public\\s+)?class\\s+InMemoryToolRepository',no:true,msg:'The repository is marked as a plain component; mark it with the stereotype for data access.'},
   {goal:'repo',re:'@Repository\\s+'+ANN()+'(public\\s+)?class\\s+InMemoryToolRepository',msg:'The in-memory repository is not marked with the data-access stereotype yet.'},
   {goal:'svc',diag:true,re:'@(Component|Repository)\\s+(public\\s+)?class\\s+ToolService\\b',no:true,msg:'<code>ToolService</code> is marked as a plain component or a repository; mark it as a service bean.'},
   {goal:'svc',re:'@Service\\s+'+ANN()+'(public\\s+)?class\\s+ToolService\\b',msg:'<code>ToolService</code> is not marked as a service bean yet.'},
   {goal:'inject',diag:true,re:'@Autowired\\s+(private\\s+)?(final\\s+)?(Tool|InMemoryTool)Repository\\s+\\w+\\s*;',no:true,msg:'The repository arrives through an <code>@Autowired</code> field; pass it through the constructor into the <code>final</code> field.'},
   {goal:'inject',diag:true,re:'@Autowired\\s+(public\\s+)?void\\s+set\\w+\\s*\\(',no:true,msg:'The repository arrives through a setter; pass it through the constructor.'},
   {goal:'inject',diag:true,re:'\\bToolService\\s*\\(\\s*(final\\s+)?InMemoryToolRepository\\s+\\w+\\s*\\)',no:true,msg:'The constructor asks for the in-memory class; ask for the <code>ToolRepository</code> interface the field holds.'},
   {goal:'inject',diag:true,re:'\\bToolService\\s*\\(\\s*(final\\s+)?ToolRepository\\s+\\w+\\s*\\)',msg:'<code>ToolService</code> has no constructor that takes a <code>ToolRepository</code> yet.'},
   {goal:'inject',diag:true,re:'new\\s+InMemoryToolRepository\\s*\\(',no:true,msg:'The service still builds its own repository with <code>new</code>, so Spring\'s repository bean is never used.'},
   {goal:"inject",no:true,re:"\\bToolService\\s*\\(\\s*(?:final\\s+)?ToolRepository\\s+(\\w+)\\s*\\)\\s*\\{\\s*\\1\\s*=\\s*\\1\\s*;",msg:"The constructor assigns its parameter to itself, so the field is never set: say which of the two equal names is the field."},
   {goal:'inject',re:'\\bToolService\\s*\\(\\s*(final\\s+)?ToolRepository\\s+(\\w+)\\s*\\)\\s*\\{\\s*(this\\s*\\.\\s*)?repo\\s*=\\s*\\2\\s*;',msg:'The constructor does not store the repository in the <code>final</code> field yet.'},
   {goal:'get',diag:true,re:'\\bContext\\s+\\w+\\s*[,)]',no:true,msg:'The route still takes Javalin\'s <code>Context</code>; in Spring the id arrives as a method parameter.'},
   {goal:'get',diag:true,re:'@GetMapping|@RequestMapping',msg:'No method handles GET requests yet.'},
   {goal:'get',diag:true,re:'@RequestParam',no:true,msg:'The id is read from the query string; in <code>/tools/{id}</code> it is part of the path.'},
   {goal:'get',diag:true,re:'@GetMapping\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/?tools\\/\\{\\w+\\}"\\s*\\)|@RequestMapping\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/?tools"\\s*\\)[\\s\\S]*@GetMapping\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/?\\{\\w+\\}"\\s*\\)|@RequestMapping\\s*\\([^)]*"\\/?tools\\/\\{\\w+\\}"[^)]*RequestMethod\\s*\\.\\s*GET',msg:'No method is mapped to <code>GET /tools/{id}</code> yet.'},
   {goal:'get',diag:true,re:'@PathVariable',msg:'The id parameter is not bound to the <code>{id}</code> part of the path.'},
   {goal:"get",no:true,re:"\"[^\"]*\\{(\\w+)\\}\"\\s*\\)(?:(?!@PathVariable)[^{])*@PathVariable(?:\\s*\\(\\s*(?:(?:name|value)\\s*=\\s*)?\"(?!\\1\")\\w*\"|\\s+(?:final\\s+)?(?:long|Long)\\s+(?!\\1\\b)\\w+)",msg:"The part of the path in braces and the parameter have different names, so Spring could not match them when a request arrives."},
   {goal:'get',re:'(@GetMapping|@RequestMapping)\\s*(\\([^)]*\\))?\\s*'+ANN()+'(public\\s+)?(Tool|ResponseEntity<Tool>)\\s+\\w+\\s*\\(\\s*(final\\s+)?@PathVariable(\\s*\\([^)]*\\))?\\s+(final\\s+)?(long|Long)\\s+\\w+\\s*\\)',msg:'The GET method does not match the checklist item yet: check its return type and its path-variable parameter.'},
   {goal:'get',re:'\\{\\s*return\\s+(ResponseEntity\\s*\\.\\s*ok\\s*\\(\\s*)?(this\\s*\\.\\s*)?service\\s*\\.\\s*get\\s*\\(\\s*\\w+\\s*\\)\\s*\\)?\\s*;\\s*\\}|\\{\\s*(final\\s+)?(Tool|var)\\s+(\\w+)\\s*=\\s*(this\\s*\\.\\s*)?service\\s*\\.\\s*get\\s*\\(\\s*\\w+\\s*\\)\\s*;\\s*return\\s+\\5\\s*;\\s*\\}',msg:'The GET method does not return the tool the service finds for that id.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['GET /tools/1   200  {"id":1,"name":"Drill"}']}},
 /* Activity 3: the Javalin app on 7070 and the Spring port on 8080 answer the same requests; each goal needs both ports with the status shown. */
 3:{goals:['missing','bad'],
  init:function(){SEEN={};return {};},
  canned:{
  supported:'This practice terminal answers curl requests to localhost:7070 (Javalin) and localhost:8080 (the Spring port).',
  next:{missing:'Request an id the service does not know, on both ports.',bad:'Now an id that is not a number, on both ports.'},
  commands:[{re:'^curl\\b',out:curlOut}]}},
 /* Activity 4, the final: the two exception handlers. Rules need a mention; check() reads each handler on its own. */
 4:{norm:function(s,H){return H.inlineVar(s,'\\w+ ?\\. ?getMessage ?\\( ?\\)|"id must be a number"');},mode:'rules',file:'ToolController.java',goals:['nf','bad'],flags:'',
  success:'Done: the Spring port answers both errors as Javalin did.',
  rules:[
   {goal:'nf',re:'@ExceptionHandler[\\s\\S]*ToolNotFound',msg:'Nothing handles <code>ToolNotFound</code> yet.'},
   {goal:'bad',re:'@ExceptionHandler[\\s\\S]*(MethodArgumentTypeMismatchException|NumberFormatException)',msg:'Nothing handles a non-numeric id yet.'}],
  check:function(x){var hs=handlers(x.clean);
   judge(x,'nf',hs.filter(function(h){return /ToolNotFound/.test(h.types);}),404,/new\s+Err\s*\(\s*\w+\s*\.\s*getMessage\s*\(\s*\)\s*\)/,
    ['The <code>ToolNotFound</code> handler sets no status, so it does not answer 404 as Javalin did; give it the not-found status.',
     'The <code>ToolNotFound</code> handler answers 400, but a missing tool is a missing resource, as in Javalin.',
     'The <code>ToolNotFound</code> handler answers a different status than Javalin\'s 404.',
     'The 404 body is not the exception\'s own message, as Javalin\'s was.']);
   judge(x,'bad',hs.filter(function(h){return /MethodArgumentTypeMismatchException|NumberFormatException/.test(h.types);}),400,/new\s+Err\s*\(\s*"id must be a number"\s*\)/,
    ['The bad-id handler sets no status, so it does not answer 400 as Javalin did; give it the status for bad input.',
     'The bad-id handler answers 404, but the id is malformed, not missing.',
     'The bad-id handler answers a different status than Javalin\'s 400.',
     'The 400 body\'s message differs from Javalin\'s.']);
   return null;},
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['GET /tools/57      404  {"error":"tool 57 not found"}','GET /tools/hammer  400  {"error":"id must be a number"}']}}
}
};
function ANN(){return '(@\\w+(\\s*\\([^)]*\\))?\\s+)*';}
/* Boot's default error body (DefaultErrorAttributes): timestamp, status, error and path, with one fixed example timestamp. */
function boot(code,error,path){return JSON.stringify({timestamp:'2026-12-02T10:15:30.123+00:00',status:code,error:error,path:path});}
var SEEN={};
/* What each version answers: Javalin (7070) uses its own handlers and body; the port (8080) has no handlers yet. */
function reply(port,path){var m=/^\/tools\/([^\/?#]*)$/.exec(path);
 if(!m){return port==='7070'?{c:404,r:'Not Found',b:''}:{c:404,r:'',b:boot(404,'Not Found',path)};}
 var id=m[1];
 if(/^\d+$/.test(id)){
  if(id==='1'){return {c:200,r:'OK',b:'{"id":1,"name":"Drill"}',kind:'found'};}
  return port==='7070'?{c:404,r:'Not Found',b:'{"error":"tool '+id+' not found"}',kind:'missing'}:{c:500,r:'',b:boot(500,'Internal Server Error',path),kind:'missing'};}
 return port==='7070'?{c:400,r:'Bad Request',b:'{"error":"id must be a number"}',kind:'bad'}:{c:400,r:'',b:boot(400,'Bad Request',path),kind:'bad'};}
function curlOut(l){
 var u=/(?:^|\s)['"]?(?:http:\/\/)?localhost:(7070|8080)(\/[^\s'"]*)?['"]?(?=\s|$)/.exec(l);
 if(!u){return {text:'Not supported here. This practice terminal answers curl requests to localhost:7070 and localhost:8080.',cls:'w',goal:false,msg:'That curl command is not supported in this practice terminal: ask localhost:7070 or localhost:8080.'};}
 var flags=l.replace(/['"][^'"]*['"]/g,'').split(/\s+/).filter(function(t){return /^-/.test(t);});
 var odd=flags.filter(function(t){return !/^(--include|--show-headers|--silent|-[sSi]+)$/.test(t);});
 if(odd.length){return {text:'Not supported here. This practice terminal runs plain GET requests, with -i to print the status line.',cls:'w',goal:false,msg:'That curl option is not supported in this practice terminal. Use <code>curl -i</code> with a URL.'};}
 var show=flags.some(function(t){return /^--(include|show-headers)$/.test(t)||/^-[a-zA-Z]*i[a-zA-Z]*$/.test(t);});
 var port=u[1],path=u[2]||'/',r=reply(port,path),who=port==='7070'?'Javalin on 7070':'The Spring port on 8080';
 var text=(show?'HTTP/1.1 '+r.c+' '+r.r+'\nContent-Type: application/json\n\n':'')+r.b;
 if(!show){return {text:text,goal:false,msg:who+' printed only the body, so the status cannot be compared yet; the reading shows how to make curl print the status line.'};}
 if(r.c===404&&!r.kind){return {text:text,cls:'e',goal:false,msg:'404: no handler maps that path. Check its spelling.'};}
 var goal=false,msg;
 if(r.kind==='missing'||r.kind==='bad'){SEEN[r.kind+port]=1;
  if(SEEN[r.kind+'7070']&&SEEN[r.kind+'8080']){goal=r.kind;}}
 if(r.kind==='found'){msg=who+' answered 200 with the tool.'+(SEEN.missing7070&&SEEN.missing8080&&SEEN.bad7070&&SEEN.bad8080?'':' Now ask for ids that go wrong.');}
 else if(r.kind==='missing'){msg=who+' answered '+r.c+(port==='7070'?' with its own error body.':' with Spring Boot\'s default error body.');}
 else if(r.kind==='bad'){msg=who+' answered 400'+(port==='7070'?' with its own error body.':' with Spring Boot\'s default error body.');}
 if(goal==='missing'){msg+=' Compared: Javalin gave a 404 where the port gave a 500.';}
 if(goal==='bad'){msg+=' Compared: both gave a 400, with different bodies.';}
 if(SEEN.missing7070&&SEEN.missing8080&&SEEN.bad7070&&SEEN.bad8080){msg+=' Done: the port differs from Javalin on both errors. Activity 4 fixes them.';}
 return {text:text,cls:(r.c>=400?'e':''),goal:goal,msg:msg};}
/* The exception handlers in cleaned source: each starts at the previous statement boundary and ends with its body. */
function handlers(s){var out=[],re=/@ExceptionHandler\b/g,m;
 while((m=re.exec(s))){var i=m.index,before=s.slice(0,i),b=before.search(/[};{][^};{]*$/),start=b<0?0:b+1,rest=s.slice(i),mo=/\)\s*\{/.exec(rest);if(!mo){continue;}
  var open=i+mo.index+mo[0].length-1,depth=0,end=open;
  for(var k=open;k<s.length;k++){if(s[k]==='{'){depth++;}else if(s[k]==='}'){depth--;if(depth===0){end=k;break;}}}
  var chunk=s.slice(start,end+1),header=s.slice(start,open),am=/@ExceptionHandler\s*\(([^)]*)\)/.exec(header),pm=/\(([^()]*)\)\s*$/.exec(header);
  out.push({chunk:chunk,header:header,types:(am?am[1]:'')+' '+(pm?pm[1]:'')});}
 return out;}
function statusOf(h){var rs=/@ResponseStatus\s*\(([^)]*)\)/.exec(h.header),t=rs?rs[1]:'';
 if(!t){var body=h.chunk.slice(h.header.length);if(/\.\s*notF[o]und\s*\(|\bNOT_FOUND\b|\.\s*status\s*\(\s*404\b/.test(body)){return 404;}if(/\.\s*badRequest\s*\(|\bBAD_REQUEST\b|\.\s*status\s*\(\s*400\b/.test(body)){return 400;}return /ResponseEntity|HttpStatus/.test(body)?-1:0;}
 return /NOT_FOUND|\b404\b/.test(t)?404:/BAD_REQUEST|\b400\b/.test(t)?400:-1;}
/* One goal: some handler must have the right status, the right body and no Javalin leftovers; otherwise its first gap is the Problem. */
function judge(x,goal,list,want,bodyRe,msgs){if(!list.length){return;}
 var gaps=list.map(function(h){var st=statusOf(h);
  if(/\bctx\b|\bContext\b/.test(h.chunk)){return 'A handler still uses Javalin\'s <code>ctx</code>; in Spring the status annotation or the return value sets the response.';}
  if(st===0){return msgs[0];}
  if(st!==want){return st===-1?msgs[2]:st===404||st===400?msgs[1]:msgs[2];}
  if(!bodyRe.test(h.chunk)){return msgs[3];}
  return '';});
 if(gaps.some(function(g){return g==='';})){return;}
 x.fail(goal,gaps[0]);}
