/* Regex sources are written with String.raw so a backslash means itself. A rule's text is checked after comments are
   dropped and whitespace is collapsed; strings are blanked for any rule without a quote of its own. */
var RX=String.raw;
var CREATE_HEAD=RX`\bResponseEntity\s*<\s*Order\s*>\s+create\s*\([^{]*\{`,
 REMOVE_HEAD=RX`\bResponseEntity\s*<\s*Void\s*>\s+remove\s*\([^{]*\{`,
 SUCCESS_STATUS=RX`ok|noContent|created|accepted`,
 SUCCESS_ENUM=RX`OK|CREATED|ACCEPTED|NO_CONTENT`,
 NOT_FOUND=RX`(?:ResponseEntity\s*\.\s*(?:notFound\s*\(\s*\)|status\s*\(\s*(?:404|HttpStatus\s*\.\s*NOT_FOUND)\s*\))\s*\.\s*build\s*\(\s*\)|new\s+ResponseEntity\s*<[^>]*>\s*\(\s*HttpStatus\s*\.\s*NOT_FOUND\s*\))`,
 BAD_REQUEST=RX`(?:ResponseEntity\s*\.\s*(?:badRequest\s*\(\s*\)|status\s*\(\s*(?:400|HttpStatus\s*\.\s*BAD_REQUEST)\s*\))\s*\.\s*(?:build\s*\(\s*\)|body\s*\([^;]*\))|new\s+ResponseEntity\s*<[^>]*>\s*\(\s*(?:[^;]*,\s*)?HttpStatus\s*\.\s*BAD_REQUEST\s*\))`,
 OK_UPDATED=RX`(?:ResponseEntity\s*\.\s*(?:ok\s*\(\s*updated\s*\)|ok\s*\(\s*\)\s*\.\s*body\s*\(\s*updated\s*\)|status\s*\(\s*(?:200|HttpStatus\s*\.\s*OK)\s*\)\s*\.\s*body\s*\(\s*updated\s*\))|new\s+ResponseEntity\s*<[^>]*>\s*\(\s*updated\s*,\s*HttpStatus\s*\.\s*OK\s*\))`,
 IF_NEGATIVE=RX`if\s*\(\s*change\s*\.\s*qty\s*\(\s*\)\s*<\s*0\s*\)\s*\{?\s*return\s+`,
 IF_MISSING=RX`if\s*\(\s*updated\s*==\s*null\s*\)\s*\{?\s*return\s+`;
var TOPIC={
acts:['context','create-remove','classify','outcomes'],
predict:{correct:'200',
 why:{
 200:'Spring cannot tell that the method created something, so a plain return answers 200. To send 201 with a <code>Location</code> header, the handler has to say so.',
 201:'Spring cannot tell that the method created something. A plain return defaults to 200.',
 204:'204 means no content. This method returns a body, and POST has no special default.',
 202:'Nothing in this code makes the work asynchronous.'}},
mcq:{},
code:{
 /* Activity 3: main's five classify rows, kept as one Apply task (a row group per outcome). */
 3:{goals:['rows'],apply:function(x){var K={row0:'200',row1:'201',row2:'204',row3:'400',row4:'404'},bad=0,none=0;
  Object.keys(K).forEach(function(k){var v=x.val(k);if(!v){none++;}else if(v!==K[k]){bad++;}});
  if(none){return 'Choose a status for every outcome first.';}
  if(bad){return 'Not yet: '+bad+(bad===1?' row has':' rows have')+' a status that does not say what happened. Compare each row with the table.';}
  x.g.rows=1;return 'Applied: every outcome has the status that means what happened.';}},
 /* Activity 2: main's create/remove rules with the names of this page; diag rules (no:true) only name the gap. */
 2:{norm:function(s,H){s=H.inlineVar(s,'service ?\\. ?cancel ?\\( ?id ?\\)');var c='service ?\\. ?cancel ?\\( ?id ?\\)';return H.foldIf(s,c+'(?: ?== ?true)?','! ?'+c+'|'+c+' ?== ?false','service.cancel(id)');},mode:'rules',file:'OrderController.java',goals:['created','done','missing'],flags:'',
  success:'Done: create and remove answer with the right statuses.',
  limits:[{re:RX`new\s+ResponseEntity\s*<[^>]*>\s*\([^;]*HttpStatus\s*\.\s*CREATED`,msg:'the <code>ResponseEntity</code> constructor for a 201 response is outside what this checker reads. Use a builder call instead.'}],
  rules:[
   {goal:'created',diag:true,no:true,re:RX`${CREATE_HEAD}(?:(?!@\w+Mapping).)*return\s+ResponseEntity\s*\.\s*(?:ok\b|status\s*\(\s*(?:200|HttpStatus\s*\.\s*OK)\b)`,msg:'<code>create</code> answers 200, so a client cannot tell that something was created.'},
   {goal:'created',re:RX`${CREATE_HEAD}(?:(?!@\w+Mapping).)*(?:return|=)\s*ResponseEntity\s*\.\s*(?:created\s*\(\s*location\s*\)|status\s*\(\s*(?:201|HttpStatus\s*\.\s*CREATED)\s*\)\s*\.\s*location\s*\(\s*location\s*\))`,msg:'<code>create</code> does not answer 201 with the new order\'s location yet.'},
   {goal:'created',re:RX`${CREATE_HEAD}(?:(?!@\w+Mapping).)*\.\s*body\s*\(\s*placed\s*\)`,msg:'<code>create</code> does not send the new order back yet.'},
   {goal:'created',re:RX`Order\s+placed\s*=\s*service\s*\.\s*place\s*\(\s*body\s*\)\s*;\s*URI\s+location\s*=\s*URI\s*\.\s*create\s*\(\s*"/orders/"\s*\+\s*placed\s*\.\s*id\s*\(\s*\)\s*\)\s*;`,msg:'Keep the starter lines that place the order and build its location.'},
   {goal:'done',diag:true,no:true,re:RX`${REMOVE_HEAD}(?:(?!return\b).)*return\s+ResponseEntity\s*\.\s*(?:ok\b|status\s*\(\s*(?:200|HttpStatus\s*\.\s*OK)\b)`,msg:'A successful <code>remove</code> answers 200, which does not say there is nothing to send.'},
   {goal:'done',re:RX`${REMOVE_HEAD}(?:(?!return\b).)*return\s+(?:ResponseEntity\s*\.\s*(?:noContent\s*\(\s*\)|status\s*\(\s*(?:204|HttpStatus\s*\.\s*NO_CONTENT)\s*\))\s*\.\s*build\s*\(\s*\)|new\s+ResponseEntity\s*<[^>]*>\s*\(\s*HttpStatus\s*\.\s*NO_CONTENT\s*\))`,msg:'A successful cancel does not answer 204 yet.'},
   {goal:'done',re:RX`if\s*\(\s*service\s*\.\s*cancel\s*\(\s*id\s*\)\s*\)`,msg:'Keep the starter cancel check in <code>remove</code>.'},
   {goal:'missing',diag:true,no:true,re:RX`return\s+ResponseEntity\s*\.\s*(?:(?:${SUCCESS_STATUS})\b|status\s*\(\s*(?:20\d|HttpStatus\s*\.\s*(?:${SUCCESS_ENUM})\b))[^;]*;\s*\}(?:\s*\})?\s*$`,msg:'A cancel that finds nothing answers with a success status, which hides that the order does not exist.'},
   {goal:'missing',re:RX`return\s+${NOT_FOUND}\s*;\s*\}(?:\s*\})?\s*$`,msg:'A cancel that finds nothing does not answer 404 yet.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['POST /orders       201  Location: /orders/8','DELETE /orders/8   204','DELETE /orders/99  404']}},
 /* Activity 4, the final: an update with three outcomes. Wrong families are named first, then what is missing. */
 4:{norm:function(s,H){return H.foldIf(s,'updated ?== ?null|null ?== ?updated','updated ?!= ?null|null ?!= ?updated','updated == null');},mode:'rules',file:'OrderController.java',goals:['bad','none','ok'],flags:'',
  success:'Done: each outcome answers with the status that means what happened.',
  rules:[
   {goal:'bad',diag:true,no:true,re:RX`${IF_NEGATIVE}(?:ResponseEntity\s*\.\s*(?:${SUCCESS_STATUS}|notFound)\b|ResponseEntity\s*\.\s*status\s*\(\s*(?:20\d|404|HttpStatus\s*\.\s*(?:${SUCCESS_ENUM}|NOT_FOUND)\b)|new\s+ResponseEntity\s*<[^>]*>\s*\([^;]*HttpStatus\s*\.\s*(?:${SUCCESS_ENUM}|NOT_FOUND)\b)`,msg:'A negative quantity gets a status that does not say the client must fix the input.'},
   {goal:'bad',diag:true,no:true,re:RX`${IF_NEGATIVE}(?:ResponseEntity\s*\.\s*unprocessable(?:Content|Entity)\s*\(|ResponseEntity\s*\.\s*status\s*\(\s*(?:422|HttpStatus\s*\.\s*UNPROCESSABLE_(?:CONTENT|ENTITY)\b)|new\s+ResponseEntity\s*<[^>]*>\s*\([^;]*HttpStatus\s*\.\s*UNPROCESSABLE_(?:CONTENT|ENTITY)\b)`,msg:'422 also tells a client to fix its input, but this API uses 400 for that, as the outcome table shows.'},
   {goal:'bad',re:RX`${IF_NEGATIVE}${BAD_REQUEST}\s*;`,msg:'A negative quantity does not get a status that tells the client to fix its input yet.'},
   {goal:'none',diag:true,no:true,re:RX`${IF_MISSING}(?:ResponseEntity\s*\.\s*(?:${SUCCESS_STATUS})\b|ResponseEntity\s*\.\s*status\s*\(\s*(?:20\d|HttpStatus\s*\.\s*(?:${SUCCESS_ENUM})\b)|new\s+ResponseEntity\s*<[^>]*>\s*\([^;]*HttpStatus\s*\.\s*(?:${SUCCESS_ENUM})\b)`,msg:'An unknown id gets a success status, which hides that the order does not exist.'},
   {goal:'none',re:RX`${IF_MISSING}${NOT_FOUND}\s*;`,msg:'An unknown id does not get the missing-resource status yet.'},
   {goal:'ok',re:RX`(?:return\s+${OK_UPDATED}|(?:final\s+)?(?:ResponseEntity\s*<[^>]*>|var)\s+(\w+)\s*=\s*${OK_UPDATED}\s*;\s*return\s+\1)\s*;\s*\}(?:\s*\})?\s*$`,msg:'A successful change does not return 200 with the updated order yet.'},
   {goal:'ok',re:RX`Order\s+updated\s*=\s*service\s*\.\s*update\s*\(\s*id\s*,\s*change\s*\)\s*;`,msg:'Keep the starter line that updates the order.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['PUT /orders/7/quantity   {"qty":-1}  400','PUT /orders/99/quantity  {"qty":3}   404','PUT /orders/7/quantity   {"qty":3}   200  the updated order']}}
}
};
