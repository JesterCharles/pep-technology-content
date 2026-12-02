var TOPIC=(function(){
function C(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</code>';}
/* Main's BookStore world (fresh per send): books.all(), books.save(book) with the next id, books.find(id) or BookNotFoundException. */
var HIER={BookNotFoundException:['BookNotFoundException','RuntimeException','Exception'],IllegalArgumentException:['IllegalArgumentException','RuntimeException','Exception'],IllegalStateException:['IllegalStateException','RuntimeException','Exception'],RuntimeException:['RuntimeException','Exception'],Exception:['Exception']};
function world(){var store=[{$type:'Book',id:1,title:'Good Omens',year:1990},{$type:'Book',id:2,title:'Small Gods',year:1992}],nextId=3;
  function isBook(v){return v&&v.$type==='Book';}
  return {
    exceptionDepth:function(thrown,mapped){return (HIER[thrown]||[thrown]).indexOf(mapped);},
    objects:{books:{
      all:function(a,e){if(a.length){throw new JV.Problem('error','error: all() takes no arguments',e.p);}return store.map(function(b){return b;});},
      save:function(a,e){if(a.length!==1||!isBook(a[0])){throw new JV.Problem('error','error: incompatible types: save needs a Book',e.p);}var b={$type:'Book',id:nextId++,title:a[0].title,year:a[0].year};store.push(b);return b;},
      find:function(a,e){if(a.length!==1||typeof a[0]!=='string'){throw new JV.Problem('error','error: incompatible types: find needs the id as a String',e.p);}
        for(var k=0;k<store.length;k++){if(String(store[k].id)===a[0]){return store[k];}}throw new JV.Thrown('BookNotFoundException','No book with id '+a[0]);}}}};}
/* books: in addPostRoute it is the method's parameter, so a handler cannot declare it again; addNotFoundHandler has no books.
   Only the parser's own declarations and uses are read, after the fixed route the app registers first (main's check). */
function names(h,decl,use){if(h.form==='ref'){use.push({v:h.cls,p:h.p});return;}
  [h.param,h.eparam].forEach(function(n){if(n){decl.push({v:n,p:h.p});}});
  function ex(e){if(e.k==='name'){use.push({v:e.v,p:e.p});}if(e.o){ex(e.o);}(e.a||[]).forEach(ex);}
  (h.body||[]).forEach(function(st){if(st.k==='let'){decl.push({v:st.name,p:st.p});}if(st.e){ex(st.e);}});}
function check(routes,mappers,app){
  mappers.forEach(function(m){if(!HIER[m.cls]){throw new JV.Problem('error','error: cannot find symbol: class '+m.cls,m.p);}});
  var decl=[],use=[];routes.slice(1).forEach(function(r){names(r.h,decl,use);});mappers.forEach(function(x){names(x.h,decl,use);});
  var d=decl.filter(function(x){return x.v==='books';})[0],u=use.filter(function(x){return x.v==='books';})[0];
  if(d&&app.books){throw new JV.Problem('error','error: variable books is already defined in method addPostRoute(JavalinConfig,BookStore)',d.p);}
  if(d){throw new JV.Problem('limit','not supported in this practice editor: a handler parameter or variable named books; use another name',d.p);}
  if(u&&!app.books){throw new JV.Problem('error','error: cannot find symbol: variable books (this method has no books parameter)',u.p);}}
function body(r){try{return JSON.parse(r.body_out);}catch(e){return undefined;}}
function saved(x,id,title){var xb=body(x);return x.status===201&&x.type==='application/json'&&xb&&xb.id===id&&xb.title===title;}
function errOk(x,id){var xb=body(x);return x.type==='application/json'&&xb&&typeof xb==='object'&&!Array.isArray(xb)&&xb.error==='No book with id '+id;}
/* Main's lane items for the Context calls, sorted with one radio row each (name cc1..cc4). */
var CALLS=[
 {lane:'path',ok:C('7')+' fills the '+C('{id}')+' segment, so '+C('ctx.pathParam("id")')+'.',w:{query:'There is no '+C('?')+' in this request.',body:'A '+C('GET')+' like this sends no body; the 7 is in the path.'}},
 {lane:'query',ok:C('year')+' comes after '+C('sort=')+' in the query, so '+C('ctx.queryParam("sort")')+'.',w:{path:'The route '+C('/books')+' has no '+C('{...}')+' segment.',body:'The value is in the URL, not a body.'}},
 {lane:'body',ok:'The book is JSON in the request body, so '+C('ctx.bodyAsClass(Book.class)')+'.',w:{path:'The path holds no book data.',query:'There is no query; the book travels in the body.'}},
 {lane:'path',ok:C('ana')+' fills the '+C('{name}')+' segment, so '+C('ctx.pathParam("name")')+'.',w:{query:'There is no '+C('?')+' in this request.',body:'The value is a path segment.'}}];
return {
acts:['context','read','post','exceptions'],
predict:{correct:'book7',
 why:{
 book7:'Javalin compares the method and the path with each route. '+C('/books/7')+' has two segments, so it matches '+C('/books/{id}')+', and '+C('ctx.pathParam("id")')+' returns the text '+C('7')+'. The query is not part of the path.',
 all:C('/books')+' matches only a path with one segment; '+C('/books/7')+' has two.',
 brace:C('{id}')+' names the parameter in the route; the value comes from the request.',
 query:'The query after '+C('?')+' is not part of the path, so it is not in the path parameter.'}},
code:{
 2:{goals:['sorted'],apply:function(x){var g=x.g,blank=0,wrong=[];
   CALLS.forEach(function(it,i){var v=x.val('cc'+(i+1));if(!v){blank++;}else if(v!==it.lane){wrong.push('<li><strong>Need '+(i+1)+'</strong>: '+it.w[v]+'</li>');}});
   g.sorted=!blank&&!wrong.length?1:0;
   if(blank){return 'Choose a call for every need first: '+blank+(blank===1?' still has':' still have')+' no answer.';}
   if(wrong.length){return (wrong.length===1?'One need has':wrong.length+' needs have')+' the wrong call:</p><ul>'+wrong.join('')+'</ul><p>Change '+(wrong.length===1?'it':'them')+' and check again.';}
   return 'All four are right. A value in a '+C('{...}')+' path segment comes from '+C('pathParam')+', a value after '+C('?')+' from '+C('queryParam')+', and a JSON body from '+C('bodyAsClass')+'.</p><ul>'+CALLS.map(function(it,i){return '<li><strong>Need '+(i+1)+'</strong>: '+it.ok+'</li>';}).join('')+'</ul><p>';}},
 3:{file:'BookApp.java',goals:['saved','answer'],
  app:{method:'addPostRoute',books:true,fixed:'CFG.routes.get("/books", $c -> $c.json(books.all()));',world:world,check:check,
   reqs:['POST /books {"title":"Dune","year":1965}','POST /books {"title":"Emma","year":1815}','GET /books']},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){return null;}
   var p=x.res[0],q=x.res[1],gl=x.res[2],gb=body(gl),qb=body(q);
   function has(t){return Array.isArray(gb)&&gb.some(function(b){return b&&b.title===t;});}
   var c1=p.status===201&&q.status===201,c2=saved(p,3,'Dune')&&saved(q,4,'Emma'),c3=gl.status===200&&has('Dune')&&has('Emma');
   g.saved=c3?1:0;g.answer=c2?1:0;
   var bad=!c1?(p.status!==201?p:q):(!saved(p,3,'Dune')?p:q),bb=body(bad);
   if(!p.route){return 'No route matched '+C('POST /books')+', so Javalin answered 404. Register a route with the '+C('post')+' method and the path '+C('/books')+'.';}
   if(bad.thrown&&!c2){return 'The handler threw '+C(bad.thrown.cls)+'.';}
   if(!c3){return C('GET /books')+' does not list both new books, so a book was never saved. Save the book from the request body with '+C('books.save')+'.';}
   if(!c1&&bad.status===200){return 'The status is 200, the default: nothing set it. A request that created a book should say so with 201.';}
   if(!c1){return 'The status is '+bad.status+'; a request that created a book answers 201.';}
   if(bad.type!=='application/json'){return bad.type?'The answer is plain text: '+C('result')+' sends text. Send the saved book with the method that writes JSON.':'The answer has no body yet. Send the saved book as JSON.';}
   if(bb&&bb.id===0){return 'The JSON has '+C('"id":0')+': that is the book as it arrived in the request body. '+C('books.save')+' returns a copy with the new id; answer with that one.';}
   if(saved(p,3,'Dune')&&qb&&qb.title==='Dune'){return 'The second request sent Emma, but the answer is Dune again. Answer with the book each request saved, not with fixed values.';}
   if(!c2){return 'A JSON body is not the book that its request saved.';}
   return 'Every request behaves as required: the POST handler reads each body, saves that book, sets 201 and answers with the saved book as JSON.';}},
 4:{file:'BookApp.java',goals:['status','error'],
  app:{method:'addNotFoundHandler',books:false,fixed:'CFG.routes.get("/books/{id}", $c -> $c.json(books.find($c.pathParam("id"))));',world:world,check:check,
   reqs:['GET /books/1','GET /books/99','GET /books/42','GET /authors/3']},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){return null;}
   var a=x.res[0],ab=body(a),r99=x.res[1],r42=x.res[2];
   var c1=a.status===200&&a.type==='application/json'&&ab&&ab.title==='Good Omens',c2=r99.status===404&&r42.status===404,c3=errOk(r99,99)&&errOk(r42,42);
   g.status=c1&&c2?1:0;g.error=c1&&c2&&c3?1:0;
   var b=r99.status!==404?r99:r42;if(c2&&!errOk(r99,99)){b=r99;}else if(c2&&!errOk(r42,42)){b=r42;}var bb=body(b);
   if(!c1){return C('GET /books/1')+' no longer answers with Good Omens: register only the exception handler in this method.';}
   if(b.status===500){return 'Javalin answered 500 because no exception handler matched '+C('BookNotFoundException')+'. Register one with '+C('config.routes.exception')+'.';}
   if(!c2){return 'Your exception handler ran, but the status is '+b.status+'. A missing book is 404.';}
   if(b.type!=='application/json'){return b.type?'The body is plain text. Build a map with an '+C('error')+' entry and send it with the method that writes JSON.':'The body is empty. Send a JSON object with an '+C('error')+' field.';}
   if(!(bb&&typeof bb==='object'&&!Array.isArray(bb)&&'error' in bb)){return 'The JSON needs a field named '+C('error')+'.';}
   if(!c3){return 'The '+C('error')+' field must hold the exception\'s own message, from '+C('e.getMessage()')+'.';}
   return 'Every request behaves as required: the route answers normally, and each thrown exception becomes a 404 with its own message in a JSON error body. '+C('GET /authors/3')+' matched no route, so no handler ran and Javalin answered with its own default 404.';}}}
};})();
