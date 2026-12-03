var TOPIC={
acts:['context','parts','springdoc','compare'],
predict:{correct:'contract',
 why:{
 contract:'An OpenAPI document describes operations, parameters and responses: here, a path <code>id</code> and the two statuses the operation may answer.',
 impl:'A spec describes the HTTP contract, not the implementation.',
 db:'OpenAPI describes the API. It says nothing about storage.',
 always:'A document can drift from behavior, which is why you compare it with actual responses.'}},
code:{
 /* Activity 2: main's four-row where-to-look classify. */
 2:{goals:['rows'],apply:function(x){var K={row0:'parameters',row1:'requestBody',row2:'responses',row3:'schemas'},bad=0,none=0;
  Object.keys(K).forEach(function(k){var v=x.val(k);if(!v){none++;}else if(v!==K[k]){bad++;}});
  if(none){return 'Choose a section for every question first.';}
  if(bad){return 'Not yet: '+bad+(bad===1?' question points':' questions point')+' at the wrong section. Compare each with the table of parts.';}
  x.g.rows=1;return 'Applied: every question points to the section that answers it.';}},
 /* Activity 3: main's dependency choice and the documented-versus-actual comparison as four rows. */
 3:{goals:['rows'],apply:function(x){var K={row0:'ui320',row1:'200-404',row2:'404',row3:'match'},bad=0,none=0;
  Object.keys(K).forEach(function(k){var v=x.val(k);if(!v){none++;}else if(v!==K[k]){bad++;}});
  if(none){return 'Fill in every row first.';}
  if(bad){return 'Not yet: '+bad+(bad===1?' row does':' rows do')+' not match. Check the starter table, the Boot line and the two responses described in the task.';}
  x.g.rows=1;return 'Applied: the right starter publishes the docs, and the actual 404 is a response the document lists.';}},
 /* Activity 4, the final: curl requests to the workshops API; the document lists 200 and 404 for ids. */
 4:{goals:['doc','gap'],canned:{
  supported:'This practice terminal answers GET requests to localhost:8080/workshops/{id}.',
  next:{doc:'Start with a request for a workshop id the document describes.',gap:'Now look for a request whose response the document does not list.'},
  commands:[
   {re:'^curl( -s| -i| --include| -X GET)* [\'"]?(http://)?localhost:8080/workshops/[1-3][\'"]?( -s| -i| --include| -X GET)*$',goal:'doc',
    out:function(l){return found(l);},
    msg:'200: that response is listed in the document.'},
   {re:'^curl( -s| -i| --include| -X GET)* [\'"]?(http://)?localhost:8080/workshops/(0|-[1-9][0-9]*|[4-9][0-9]*|[1-9][0-9]+)[\'"]?( -s| -i| --include| -X GET)*$',goal:'doc',
    out:function(l){return /(^| )(-i|--include)( |$)/.test(l)?'HTTP/1.1 404':'';},
    msg:'404 with an empty body, so a plain curl prints nothing; add <code>-i</code> to see the status line. That response is listed in the document.'},
   {re:'^curl( -s| -i| --include| -X GET)* [\'"]?(http://)?localhost:8080/workshops/([A-Za-z][A-Za-z0-9._-]*|[0-9]+\.[0-9]+)[\'"]?( -s| -i| --include| -X GET)*$',goal:'gap',cls:'e',
    out:function(l){return withHead(l,'400',errBody(400,'Bad Request',pathOf(l)));},
    msg:'400: Spring answers before the handler runs when <code>id</code> is not a whole number. The document lists only 200 and 404, so the document should list this response.'},
   {re:'^curl( -s| -i| --include| -X GET)* [\'"]?(http://)?localhost:8080/workshop/[^ \'"]+[\'"]?( -s| -i| --include| -X GET)*$',cls:'e',
    out:function(l){return withHead(l,'404',errBody(404,'Not Found',pathOf(l)));},
    msg:'No handler maps that path, so this is not the documented operation. Check its spelling.'}]}}
}
};
/* Boot's default error body (DefaultErrorAttributes): timestamp, status, error and path, with one fixed example timestamp. */
function errBody(code,error,path){return JSON.stringify({timestamp:'2026-12-02T10:15:30.123+00:00',status:code,error:error,path:path});}
function pathOf(l){var m=/localhost:8080(\/[^ '"]*)/.exec(l);return m?m[1]:'';}
function hasI(l){return /(^| )(-i|--include)( |$)/.test(l);}
/* With -i (or --include), the status line and the JSON content type come first. */
function withHead(l,code,body){return (hasI(l)?'HTTP/1.1 '+code+'\nContent-Type: application/json\n\n':'')+body;}
/* Ids 1 to 3 exist; the response is the workshop as JSON. */
var WORKSHOPS={1:{id:1,name:'Java recap',seats:16},2:{id:2,name:'Spring intro',seats:12},3:{id:3,name:'REST basics',seats:20}};
function found(l){var id=+/workshops\/(\d)/.exec(l)[1];return withHead(l,'200',JSON.stringify(WORKSHOPS[id]));}
