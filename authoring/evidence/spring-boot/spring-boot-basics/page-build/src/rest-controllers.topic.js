var TOPIC={
acts:['context','bookings','curl','port'],
predict:{correct:'json',
 why:{
 json:'A <code>@RestController</code> writes the return value to the response body. Spring turns the list into JSON, and a method that returns normally answers with status 200.',
 view:'Choosing a view by name is what a plain <code>@Controller</code> does. <code>@RestController</code> writes the return value to the response body instead.',
 empty:'Spring writes the returned value for you: there is no context object to call, and the <code>return</code> is the response.',
 404:'Spring finds annotated handler methods when the application starts, so nothing has to be registered in <code>main</code>.'}},
code:{
 /* Activity 2: main's six rules (regexes unchanged) decide each tick; the diag rules before them only name the gap. */
 2:{mode:'rules',file:'BookingController.java',goals:['rec','rest','get','post'],flags:'',
  success:'Done: the bookings controller is in place.',
  rules:[
   {goal:'rec',diag:true,re:'\\brecord\\s+Booking\\b',msg:'<code>Booking</code> is not declared as a record yet.'},
   {goal:'rec',re:'\\brecord\\s+Booking\\s*\\([^)]*\\blong\\s+id\\b[^)]*\\bString\\s+email\\b[^)]*\\)',msg:'The <code>Booking</code> record does not have a <code>long id</code> and a <code>String email</code> yet.'},
   {goal:'rest',diag:true,re:'@Controller\\b',no:true,msg:'The class is marked as a plain controller, which looks for a view by name. It needs the annotation whose methods write their return value to the response body.'},
   {goal:'rest',re:'@RestController\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*(public\\s+)?class BookingController',msg:'The class is not marked as a REST controller yet.'},
   {goal:'get',diag:true,re:'\\bContext\\s+\\w+\\s*[,)]',no:true,msg:'A handler still takes Javalin\'s <code>Context</code>. In Spring, the method\'s parameters and return value replace it.'},
   {goal:'get',diag:true,re:'@GetMapping',msg:'No method handles GET requests yet.'},
   {goal:'get',diag:true,re:'@GetMapping(\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/bookings"\\s*\\))?\\s',msg:'The GET method is not mapped to <code>/bookings</code>.'},
   {goal:'get',diag:true,re:'@GetMapping[^{]*\\bList<Booking>\\s+\\w+\\s*\\(',msg:'The GET method does not return a <code>List&lt;Booking&gt;</code> yet.'},
   {goal:'get',diag:true,re:'@GetMapping[^{]*\\(\\s*\\)\\s*\\{',msg:'The GET method takes a parameter; listing every booking needs none.'},
   {goal:'get',re:'@GetMapping(\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/bookings"\\s*\\))?\\s+(public\\s+)?List<Booking>\\s+\\w+\\s*\\(\\s*\\)',msg:'The GET method does not match the checklist item yet: check its mapping, return type and parameters.'},
   {goal:'get',re:'@GetMapping[^{]*\\{\\s*return\\s+(this\\s*\\.\\s*)?service\\s*\\.\\s*all\\s*\\(\\s*\\)\\s*;\\s*\\}',msg:'The GET method does not return the service\'s list of every booking.'},
   {goal:'post',diag:true,re:'\\bContext\\s+\\w+\\s*[,)]',no:true,msg:'A handler still takes Javalin\'s <code>Context</code>. In Spring, the method\'s parameters and return value replace it.'},
   {goal:'post',diag:true,re:'@PostMapping',msg:'No method handles POST requests yet.'},
   {goal:'post',diag:true,re:'@PostMapping(\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/bookings"\\s*\\))?\\s',msg:'The POST method is not mapped to <code>/bookings</code>.'},
   {goal:'post',diag:true,re:'@PostMapping[^{]*@RequestBody',msg:'The POST method\'s <code>Booking</code> parameter is not read from the JSON request body yet.'},
   {goal:'post',diag:true,re:'@PostMapping[^{]*\\bBooking\\s+\\w+\\s*\\(',msg:'The POST method\'s return type is not <code>Booking</code> yet.'},
   {goal:'post',diag:true,re:'@PostMapping[^{]*\\{[^}]*\\bsave\\s*\\(',msg:'The POST method does not save the posted booking with the service yet.'},
   {goal:'post',diag:true,re:'@PostMapping[^{]*\\{[^}]*\\breturn\\b',msg:'The POST method does not return the saved booking yet.'},
   {goal:'post',re:'@PostMapping(\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/bookings"\\s*\\))?\\s+(public\\s+)?Booking\\s+\\w+\\s*\\(\\s*(final\\s+)?@RequestBody\\s+(final\\s+)?Booking\\s+\\w+\\s*\\)',msg:'The POST method does not match the checklist item yet: check its mapping, parameter and return type.'},
   {goal:'post',re:'@PostMapping[^{]*@RequestBody\\s+(final\\s+)?Booking\\s+(\\w+)\\s*\\)\\s*\\{\\s*(return\\s+(this\\s*\\.\\s*)?service\\s*\\.\\s*save\\s*\\(\\s*\\2\\s*\\)\\s*;|(final\\s+)?(Booking|var)\\s+(\\w+)\\s*=\\s*(this\\s*\\.\\s*)?service\\s*\\.\\s*save\\s*\\(\\s*\\2\\s*\\)\\s*;\\s*return\\s+\\7\\s*;)\\s*\\}',msg:'The POST method does not return what the service saves from its request-body parameter.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['GET /bookings   200  [{"id":1,"email":"ana@example.com"}]','POST /bookings  200  {"id":2,"email":"lee@example.com"}']}},
 /* Activity 3: main's four command patterns, unchanged; the responses use the workshop record of this page. */
 3:{goals:['get','post'],canned:{
  supported:'This practice terminal answers curl requests to localhost:8080/workshops.',
  next:{get:'Start by listing the workshops with a GET.',post:'Now add one: a POST needs a JSON body and the header that says it is JSON.'},
  commands:[
   {re:'^curl( -s| -i| -X GET)* [\'"]?(http://)?localhost:8080/workshops[\'"]?( -s| -i| -X GET)*$',goal:'get',
    out:function(l){return head(l,'200')+'[{"code":"SB-101","seats":12},{"code":"SB-102","seats":20}]';},
    msg:'200: the GET returned the workshop list as JSON.'},
   {re:'^curl\\b(?=.* [\'"]?(http://)?localhost:8080/workshops[\'"]?( |$))(?=.* (-H|--header) [\'"][Cc]ontent-[Tt]ype: *application/json[\'"])(?=.* (-d|--data|--data-raw) ).*$',goal:'post',
    out:posted,
    msg:'200: Spring read the JSON body into a <code>Workshop</code>, and the handler returned the saved one.'},
   /* A POST with no body (SME-1): the @RequestBody argument is missing, so Spring answers 400, with or without the JSON header. */
   {re:'^curl\\b(?=.* -X POST( |$))(?!.* (-d|--data|--data-raw) )(?=.* [\'"]?(http://)?localhost:8080/workshops[\'"]?( |$)).*$',cls:'e',
    out:function(l){return head(l,'400')+errBody(400,'Bad Request','/workshops');},
    msg:'400 Bad Request: the POST sent no body, so there was no workshop for Spring to read.'},
   {re:'^curl( -s)?( -X POST (http://)?localhost:8080/workshops|( -X POST)? (http://)?localhost:8080/workshops (-d|--data) .+)$',cls:'e',
    out:function(l){return head(l,'415')+errBody(415,'Unsupported Media Type','/workshops');},
    msg:'415 Unsupported Media Type: the request sent a body without saying it is JSON, so Spring did not read it.'},
   {re:'^curl( -s)? (http://)?localhost:8080/workshop$',cls:'e',
    out:function(l){return errBody(404,'Not Found','/workshop');},
    msg:'404 Not Found: no handler maps that path. Check its spelling.'}]}},
 /* Activity 4, the final: port a half-ported Javalin route. Javalin leftovers are named first, then what is missing. */
 4:{mode:'rules',file:'RoomController.java',goals:['map','body','ret'],flags:'',
  success:'Done: the Javalin route is now a Spring handler.',
  rules:[
   {goal:'map',diag:true,re:'@PostMapping|@RequestMapping',msg:'No method handles POST requests yet.'},
   {goal:'map',re:'(@PostMapping\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/?rooms"\\s*\\)|@RequestMapping\\s*\\(\\s*((value|path)\\s*=\\s*)?"\\/?rooms"\\s*\\)[\\s\\S]*@PostMapping(\\s*\\(\\s*\\))?)\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*(public\\s+)?[\\w<>]+\\s+\\w+\\s*\\(',msg:'No method is mapped to POST <code>/rooms</code> yet.'},
   {goal:'body',re:'\\bContext\\s+\\w+\\s*[,)]',no:true,msg:'The method still takes Javalin\'s <code>Context</code>; Spring has no context object to pass.'},
   {goal:'body',re:'bodyAsClass',no:true,msg:'<code>ctx.bodyAsClass</code> is still there; Spring hands the body to a parameter instead.'},
   {goal:'body',diag:true,re:'@PostMapping[^{]*\\(\\s*(final\\s+)?(@\\w+\\s+)?(final\\s+)?Room\\s+\\w+\\s*\\)',msg:'The method does not take a <code>Room</code> parameter yet.'},
   {goal:'body',re:'@PostMapping[^{]*\\(\\s*(final\\s+)?@RequestBody\\s+(final\\s+)?Room\\s+\\w+\\s*\\)',msg:'The <code>Room</code> parameter is not read from the JSON request body yet.'},
   {goal:'ret',re:'ctx\\s*\\.\\s*json',no:true,msg:'<code>ctx.json</code> is still there; in Spring the returned value is the response.'},
   {goal:'ret',diag:true,re:'@PostMapping[^{]*\\b(public\\s+)?Room\\s+\\w+\\s*\\(',msg:'The method\'s return type is not <code>Room</code> yet.'},
   {goal:'ret',re:'@PostMapping[^{]*\\b(public\\s+)?Room\\s+\\w+\\s*\\([^)]*\\)\\s*\\{\\s*(return\\s+(this\\s*\\.\\s*)?service\\s*\\.\\s*add\\s*\\(\\s*\\w+\\s*\\)\\s*;|(final\\s+)?(Room|var)\\s+(\\w+)\\s*=\\s*(this\\s*\\.\\s*)?service\\s*\\.\\s*add\\s*\\(\\s*\\w+\\s*\\)\\s*;\\s*return\\s+\\6\\s*;)\\s*\\}',msg:'The method does not return the <code>Room</code> the service adds yet.'}]}}
};
/* Boot's default error body (DefaultErrorAttributes): timestamp, status, error and path, with one fixed example timestamp. */
function errBody(code,error,path){return JSON.stringify({timestamp:'2026-12-02T10:15:30.123+00:00',status:code,error:error,path:path});}
/* The canned terminal's status line for curl -i (or --include): the status, the JSON content type, then a blank line. */
function head(l,code){return /(^| )(-i|--include)( |$)/.test(l)?'HTTP/1.1 '+code+'\nContent-Type: application/json\n\n':'';}
/* A POST echoes the posted workshop: its code and seats, null or 0 for a field the JSON leaves out (unknown fields are
   ignored; the absent-field behaviour is not verified against a running app). A body that is not a JSON object, or an
   explicit "seats":null (Jackson 3 refuses null for a primitive int, SME-23), gets 400 and ticks nothing. */
function posted(l){var m=/ (?:-d|--data|--data-raw) (?:'([^']*)'|"((?:[^"\\]|\\.)*)"|(\S+))/.exec(l),raw=m?(m[1]!==undefined?m[1]:m[2]!==undefined?m[2].replace(/\\"/g,'"'):m[3]):'',o;
 try{o=JSON.parse(raw);}catch(err){o=undefined;}
 if(o&&typeof o==='object'&&!Array.isArray(o)&&o.seats===null){return {goal:false,cls:'e',text:head(l,'400')+errBody(400,'Bad Request','/workshops'),
  msg:'400 Bad Request: <code>seats</code> is an <code>int</code>, so Spring cannot set it to <code>null</code>. Send a number.'};}
 if(!o||typeof o!=='object'||Array.isArray(o)){return {goal:false,cls:'e',text:head(l,'400')+errBody(400,'Bad Request','/workshops'),
  msg:'400 Bad Request: the body is not a JSON object, so Spring could not read it. Single quotes around the JSON keep its double quotes intact.'};}
 var n=typeof o.seats==='string'&&/^\s*-?\d+\s*$/.test(o.seats)?+o.seats:o.seats;
 if(typeof n!=='number'){return {goal:false,cls:'e',text:head(l,'400')+errBody(400,'Bad Request','/workshops'),
  msg:o.seats===undefined?'400 Bad Request: the JSON has no <code>seats</code>. It is an <code>int</code>, so Spring needs a number for it.':'400 Bad Request: <code>seats</code> is an <code>int</code>, and Spring cannot read this value as a number.'};}
 return head(l,'200')+JSON.stringify({code:typeof o.code==='string'?o.code:null,seats:Math.trunc(n)});}
