var TOPIC={
acts:['context','advice','order','leak'],
predict:{correct:'local',
 why:{
 global:'Advice is the fallback for controllers with no match of their own.',
 both:'One handler runs for one exception.',
 fail:'Having both is allowed. There is a defined order.',
 local:'A controller\'s own <code>@ExceptionHandler</code> is checked before any advice.'}},
code:{
 /* Activity 2: main's four rules; the diag rules first only name the gap, the strict rules decide each tick. */
 2:{norm:function(s,H){return H.inlineVar(s,'\\w+ ?\\. ?getMessage ?\\( ?\\)');},mode:'rules',file:'ApiErrors.java',goals:['advice','handle','status','body'],flags:'',
  success:'Done: all controllers share one mapping for this error.',
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',lines:['GET /workshops/99  404  {"message":"workshop 99 not found"}']},
  rules:[
   {goal:'advice',diag:true,re:'@RestController\\b',no:true,msg:'A <code>@RestController</code> only serves its own paths; sharing handlers across controllers takes a different annotation.'},
   {goal:'advice',diag:true,re:'@(Rest)?ControllerAdvice\\b',msg:'Nothing yet makes this class shared by every controller.'},
   {goal:'advice',diag:true,re:'@RestControllerAdvice\\b|@ControllerAdvice\\b[\\s\\S]*@ResponseBody',msg:'The class is shared by every controller, but its return values are not written to the response body.'},
   {goal:'advice',re:'@RestControllerAdvice(\\s*\\([^)]*\\))?\\s+(public\\s+)?class ApiErrors|@ControllerAdvice(\\s*\\([^)]*\\))?\\s+(public\\s+)?class ApiErrors[\\s\\S]*ResponseEntity\\s*<',msg:'The class should be marked as shared advice whose results are written to the response body.'},
   {goal:'handle',diag:true,re:'@ExceptionHandler',msg:'No method is marked as an exception handler yet.'},
   {goal:'handle',re:'@ExceptionHandler\\s*\\(\\s*(value\\s*=\\s*)?\\{?\\s*WorkshopNotFound\\.class\\s*\\}?\\s*\\)|@ExceptionHandler(\\s*\\(\\s*\\))?\\s+(@\\w+(\\s*\\([^)]*\\))?\\s+)*(public\\s+)?[\\w<>]+\\s+\\w+\\s*\\(\\s*(final\\s+)?WorkshopNotFound\\s+\\w+\\s*\\)',msg:'No method handles <code>WorkshopNotFound</code> yet.'},
   {goal:'status',diag:true,re:'@ResponseStatus|ResponseEntity',msg:'Nothing sets a status, so the handler would answer 200 for an error.'},
   {goal:'status',re:'@ResponseStatus\\s*\\(\\s*((value|code)\\s*=\\s*)?HttpStatus\\.NOT_FOUND\\s*\\)|ResponseEntity\\s*\\.\\s*status\\s*\\(\\s*(404|HttpStatus\\.NOT_FOUND)\\s*\\)|new\\s+ResponseEntity\\s*(<[^>]*>)?\\s*\\([\\s\\S]*?HttpStatus\\.NOT_FOUND\\s*\\)',msg:'The status is not the one for a missing workshop yet.'},
   {goal:'body',diag:true,re:'return\\s+null\\b',no:true,msg:'The handler still returns <code>null</code>, so the client gets no error body.'},
   {goal:'body',diag:true,re:'new\\s+ErrorBody\\s*\\(',msg:'The handler does not build an <code>ErrorBody</code> yet.'},
   {goal:'body',re:'new\\s+ErrorBody\\s*\\(\\s*\\w+\\.getMessage\\(\\)\\s*\\)',msg:'The <code>ErrorBody</code> is not built from the exception\'s message yet.'}]},
 /* Activity 3: three yes/no rows (local, spec, all); the answering handler is shown, never the setting that wins. */
 3:{goals:['answer'],
  apply:function(x){
   var L=x.val('local'),S=x.val('spec'),A=x.val('all');
   if(!L||!S||!A){return 'Answer Yes or No for every row first, then Check.';}
   var out=L==='yes'?'The local handler in <code>WorkshopController</code> answers: 404 "local".'
    :S==='yes'?'The global handler for <code>WorkshopNotFound</code> answers: 404 {"message":"workshop 99 not found"}.'
    :A==='yes'?'The global catch-all answers: 500 {"message":"Something went wrong"}.'
    :'No handler matches, so the default error response answers: status 500.';
   if(L==='no'&&S==='yes'){x.g.answer=1;return out+' That is the specific global handler.';}
   x.g.answer=0;
   return out+' That is not the specific global handler yet: read which handler answered, then ask what outranks the one you want, and whether it exists.';}},
 /* Activity 4, the final: diag rules name the true gap; the strict rules decide each tick. */
 4:{norm:function(s,H){return H.inlineVar(s,'"[^"]+"');},mode:'rules',file:'CatchAll.java',goals:['log','msg','status'],flags:'',
  success:'Done: the handler logs the details and tells the client only what it needs.',
  example:{title:'Once this runs in a Spring Boot app, a failing request would give (an example, not run here):',lines:['client: 500  {"message":"Something went wrong"}','server log: the exception with its stack trace']},
  rules:[
   {goal:'status',diag:true,re:'@ResponseStatus|ResponseEntity',msg:'Nothing sets a status, so this handler answers 200 even though something failed.'},
   {goal:'status',re:'@ResponseStatus\\s*\\(\\s*((value|code)\\s*=\\s*)?HttpStatus\\.INTERNAL_SERVER_ERROR\\s*\\)|ResponseEntity\\s*\\.\\s*status\\s*\\(\\s*(500|HttpStatus\\.INTERNAL_SERVER_ERROR)\\s*\\)|ResponseEntity\\s*\\.\\s*internalServerError\\s*\\(\\s*\\)',msg:'The status does not say that the server failed yet.'},
   {goal:'log',diag:true,re:'printStackTrace|System\\s*\\.\\s*(out|err)',no:true,msg:'Printing to the console is not the logger; the entry should reach the server log.'},
   {goal:'log',diag:true,re:'\\b(log|logger|LOG|LOGGER)\\s*\\.\\s*(error|warn)\\s*\\(',msg:'Nothing logs the exception on the server yet.'},
   {goal:'log',re:'\\b(log|logger|LOG|LOGGER)\\s*\\.\\s*(error|warn)\\s*\\([^;]*,\\s*\\w+\\s*\\)\\s*;',msg:'The log entry does not include the exception itself, so its stack trace is lost.'},
   {goal:'msg',diag:true,re:'new\\s+ErrorBody\\s*\\([^;]*(\\be\\s*[.+,)]|getMessage|toString|getStackTrace)',no:true,msg:'The body still carries details of the exception.'},
   {goal:'msg',re:'new\\s+ErrorBody\\s*\\(\\s*"[^"]+"\\s*\\)',msg:'The response body is not a fixed, generic message yet.'}]}
}
};
