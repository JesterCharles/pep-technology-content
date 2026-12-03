var TOPIC={
acts:['context','last','ties','paging'],
predict:{correct:'second',
 why:{
 second:'Page 0 holds rows 1 to 5, so page 1 holds rows 6 to 10. The sort applies first, and page numbers start at 0.',
 first:'Spring Data pages start at 0 by default.',
 all:'The server limits the query itself. That is the benefit of paging.',
 insertion:'The sort applies first, and page boundaries are multiples of the size.'}},
mcq:{
 2:{correct:'a',why:{
  a:'With size 5 there are 5 pages, numbered 0 to 4, and page 4 holds rows 21 to 23.',
  b:'Pages are numbered from 0, so with size 5 the last page is 4; page 5 is past the end and comes back empty.',
  c:'Page 2 holds rows 11 to 15, which is not the end of the list.',
  d:'With size 10 there are only pages 0 to 2, so page 3 is past the end.'}},
 3:{correct:'b',why:{
  a:'It may hide the symptom, but the order of tied rows is still undefined.',
  b:'Ties leave the row order undefined, so a unique tie-breaker makes page boundaries stable.',
  c:'That defeats the purpose of paging and costs far more.',
  d:'With no sort, the order is even less defined.'}}},
code:{
 /* Activity 4, the final: the strict rules decide each tick; the diag rules before them only name the gap. */
 4:{mode:'rules',file:'WorkshopController.java',goals:['take','pass','map','wrap'],flags:'',
  success:'Done: the database limits the rows and the response has a stable paged shape.',
  rules:[
   {goal:'take',re:'\\blist\\s*\\(\\s*((@\\w+(\\s*\\([^)]*\\))?|final)\\s+)*Pageable\\s+\\w+\\s*\\)',msg:'The handler does not take a <code>Pageable</code> parameter yet.'},
   {goal:'pass',diag:true,re:'\\.\\s*findAll\\s*\\(',msg:'The handler no longer asks the repository for rows with <code>findAll</code>.'},
   {goal:'pass',re:'\\bfindAll\\s*\\(\\s*\\)',no:true,msg:'<code>findAll()</code> still loads every row; the repository does not receive the paging information.'},
   {goal:'pass',re:'\\w+\\s*\\.\\s*findAll\\s*\\(\\s*\\w+\\s*\\)',msg:'The repository does not receive the paging information yet.'},
   {goal:'map',re:'\\.\\s*stream\\s*\\(\\s*\\)',no:true,msg:'The rows are still loaded and streamed; a <code>Page</code> has its own <code>map</code> method.'},
   {goal:'map',diag:true,re:'\\.\\s*map\\s*\\(',msg:'The page\'s content is not converted with <code>map</code> yet.'},
   {goal:'map',re:'\\.\\s*map\\s*\\(\\s*(WorkshopResponse\\s*::\\s*from|\\(?\\s*(\\w+\\s+)?\\w+\\s*\\)?\\s*->\\s*WorkshopResponse\\s*\\.\\s*from\\s*\\(\\s*\\w+\\s*\\))\\s*\\)',msg:'The page content is not converted to <code>WorkshopResponse</code> with <code>from</code> yet.'},
   {goal:'wrap',re:'\\bPage\\s*<\\s*WorkshopResponse\\s*>\\s+list\\s*\\(',no:true,msg:'The handler returns the <code>Page</code> itself; serializing a <code>Page</code> directly has no stable JSON shape, so wrap it.'},
   {goal:'wrap',re:'\\bPagedModel\\s*<\\s*WorkshopResponse\\s*>\\s+list\\s*\\(',msg:'The handler does not return <code>PagedModel&lt;WorkshopResponse&gt;</code> yet.'},
   {goal:'wrap',re:'\\bnew\\s+PagedModel\\s*<',msg:'The mapped page is not wrapped in a new <code>PagedModel</code> yet.'}]}}
};
