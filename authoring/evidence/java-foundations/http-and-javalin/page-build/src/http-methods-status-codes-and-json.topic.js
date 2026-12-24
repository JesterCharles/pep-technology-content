var TOPIC=(function(){
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function C(s){return '<code>'+esc(s)+'</code>';}
/* Main's page text uses `code` spans: turn them into <code>, escaping the rest. */
function md(s){return String(s).split('`').map(function(p,i){return i%2?C(p):esc(p);}).join('');}
/* Main's H.mcq as a topic widget: a wrong first answer brings one retry on a new case; a second miss shows the answer,
   locks and sets x.settled, so the engine settles the activity as done without credit (Continue open, checklist line To do).
   Restart activity reopens it; a right answer then completes it with credit. Check stays disabled until an option is chosen,
   so an empty Check never counts as an attempt. */
function mcq(n,cfg){var S={att:0,locked:false},d=document;
  function el(id){return d.getElementById(id);}
  function grp(){return 'a-'+n+'-'+(S.att+1);}
  function chosen(){return d.querySelector('input[name="'+grp()+'"]:checked');}
  function radios(g){return Array.prototype.slice.call(d.querySelectorAll('input[name="'+g+'"]'));}
  function optHtml(i){var sp=i.closest('label').querySelector('.ot');return sp?sp.innerHTML:esc(i.value);}
  function badge(l,arr){var w=l.querySelector('.why');if(!w){w=d.createElement('span');w.className='why';w.innerHTML='<span class="badges"></span>';l.appendChild(w);}
    var b=w.querySelector('.badges');arr.forEach(function(a){var s=d.createElement('span');s.className='badge '+a[1];s.textContent=a[0];b.appendChild(s);});}
  function sync(g){var b=el('apply-'+n);if(b){b.disabled=S.locked||!!(g&&g.answer)||!chosen();}}
  d.addEventListener('change',function(e){if(e.target&&e.target.name===grp()){sync(null);}});
  return {goals:['answer'],
   init:function(){S={att:0,locked:false};var sec=el('activity-'+n);if(!sec){return S;}
     Array.prototype.slice.call(sec.querySelectorAll('.opt')).forEach(function(o){o.classList.remove('right','wrong');var w=o.querySelector('.why');if(w){w.remove();}});
     [1,2].forEach(function(k){var q=el('q-'+n+'-'+k),g=el('g-'+n+'-'+k);if(q){q.hidden=k!==1;}if(g){g.hidden=k!==1;}});return S;},
   render:function(x){sync(x.g);},
   apply:function(x){var r=S.att===0?cfg.r1:cfg.r2,g=grp(),c=chosen();if(!c||S.locked){return 'Choose an answer first.';}
     var ok=c.value===r.ok,ins=radios(g);
     var list='</p><ul>'+ins.map(function(i){return '<li><span class="on">'+optHtml(i)+'</span>'+(i===c?' (your answer)':'')+': '+md(r.expl[i.value])+'</li>';}).join('')+'</ul><p>';
     ins.forEach(function(i){i.disabled=true;});
     var l=c.closest('label');l.classList.add(ok?'right':'wrong');badge(l,[['Your answer','me'],ok?['✓ Correct','ok']:['✗ Not this one','no']]);
     if(ok){x.g.answer=1;return '<strong>'+(S.att===0?'Correct.':'Correct on your second try.')+'</strong>'+list;}
     if(S.att===0){S.att=1;el('g-'+n+'-1').hidden=true;el('g-'+n+'-2').hidden=false;el('q-'+n+'-1').hidden=true;el('q-'+n+'-2').hidden=false;
       return '<strong>Not yet.</strong> '+md(r.mis[c.value])+' Now answer the new question above: same idea, a new case.</p><p><strong>About the first question, which you just answered:</strong>'+list;}
     S.locked=true;x.settled=true;
     ins.forEach(function(i){if(i.value===r.ok){i.closest('label').classList.add('right');badge(i.closest('label'),[['✓ Correct answer','ok']]);}});
     return '<strong>Not this time.</strong> '+md(r.mis[c.value])+'</p><p><strong>The answer:</strong> '+md(r.answer)+list;}};}
/* Main's lane activities (x1 methods, x2 safe or idempotent), one radio row per item, checked with one Check. */
function sort(prefix,items,noun,done){return function(x){var blank=0,wrong=[];
  items.forEach(function(it,i){var v=x.val(prefix+(i+1));if(!v){blank++;}else if(v!==it.lane){wrong.push('<li>'+md(it.n)+': '+md(it.w[v])+'</li>');}});
  x.g.sorted=!blank&&!wrong.length?1:0;
  if(blank){return 'Choose an answer for every '+noun+' first: '+blank+(blank===1?' still has':' still have')+' none.';}
  if(wrong.length){return (wrong.length===1?'One '+noun+' has':wrong.length+' '+noun+'s have')+' the wrong answer:</p><ul>'+wrong.join('')+'</ul><p>Change '+(wrong.length===1?'it':'them')+' and check again.';}
  return 'All '+(items.length===5?'five':'four')+' are right. '+md(done)+'</p><ul>'+items.map(function(it){return '<li>'+md(it.n)+': '+md(it.ok)+'</li>';}).join('')+'</ul><p>';};}
var METHODS=[
 {n:'Show the list of all books',lane:'get',ok:'Reading the collection: `GET /books`.',w:{post:'Nothing is added; the client only reads.',put:'Nothing is replaced; the client only reads.',delete:'Nothing is removed.'}},
 {n:'Add a new book; the server picks its id',lane:'post',ok:'The client cannot name the path yet, so it sends the book to `POST /books`.',w:{get:'`GET` only reads; this adds data.',put:'`PUT` needs the exact path, and the client does not know the new id.',delete:'Nothing is removed.'}},
 {n:'Replace book 7 with a complete new version',lane:'put',ok:'The client knows the path and sends the whole book: `PUT /books/7`.',w:{get:'`GET` only reads.',post:'`POST /books` would add another book instead of replacing book 7.',delete:'The book stays, in a new version.'}},
 {n:'Remove book 7',lane:'delete',ok:'`DELETE /books/7` removes it.',w:{get:'`GET` only reads.',post:'Nothing is added.',put:'`PUT` would store a version of book 7, not remove it.'}},
 {n:'Place an order; each request creates another order',lane:'post',ok:'Each request makes something new for the server to process, so `POST`.',w:{get:'`GET` must not ask for a change, and placing an order changes data.',put:'There is no known path to replace, and repeating it should create another order.',delete:'Nothing is removed.'}}];
var PROPS=[
 {n:'`GET /books`',lane:'both',ok:'It only reads, so it is safe, and therefore idempotent too.',w:{idem:'It asks for no change at all, which makes it safe as well.',neither:'Reading twice changes nothing.'}},
 {n:'`PUT /books/7`',lane:'idem',ok:'It changes book 7, so it is not safe, but sending the same version twice ends in the same state.',w:{both:'It asks for a change, so it is not safe.',neither:'Repeating the same `PUT` leaves the same state, so it is idempotent.'}},
 {n:'`POST /books`',lane:'neither',ok:'It asks for a change, and each repeat may add another book.',w:{both:'It asks for a change, so it is not safe.',idem:'Two identical `POST` requests may add two books.'}},
 {n:'`DELETE /books/7`',lane:'idem',ok:'It changes data, but after the first request book 7 is already gone, so a repeat leaves the same state.',w:{both:'Removing a book is a change, so it is not safe.',neither:'A second identical `DELETE` leaves the same state as the first.'}}];
/* Main's JSON task checks (x3 run): one object; id 7 with title and year kept; authors an array of two non-empty strings;
   publisher an object with non-empty string name and city. Parsing is MJ.json, main's parser wrapper. */
function isStr(v){return typeof v==='string'&&v.trim().length>0;}
function isObj(v){return v!==null&&typeof v==='object'&&!Array.isArray(v);}
return {
acts:['context','methods','safe','status','json'],
predict:{correct:'404',
 why:{
 '404':'The request is well formed, but nothing exists at that path, so the answer is a 4xx client error: 404 means nothing was found there.',
 '200':'200 says the request succeeded, which would hide that the book is missing.',
 '500':'500 means the server itself failed; here it worked and found nothing.',
 '400':'400 is for a request the server will not process; this request is fine.'}},
code:{
 2:{goals:['sorted'],apply:sort('m',METHODS,'operation','Reading uses `GET`; adding with a server-picked id uses `POST`; replacing at a known path uses `PUT`; removing uses `DELETE`.')},
 3:{goals:['sorted'],apply:sort('s',PROPS,'request','Safe methods ask for no change; idempotent methods leave the same state however often they repeat. Every safe method is idempotent, but `PUT` and `DELETE` are idempotent without being safe.')},
 4:mcq(4,{
  r1:{ok:'right',expl:{
    '201':'Nothing was created, because the input was refused.',
    right:'The client sent input the server will not process: a 4xx client error.',
    '404':'The path `/books` exists; only the input is wrong.',
    '500':'The server did not fail; the client\'s input is the problem.'},
    mis:{'201':'A refused request creates nothing.','404':'404 is for a path with nothing at it.','500':'5xx blames the server; here the client sent bad input.'}},
  r2:{ok:'right',answer:'`500 Internal Server Error`: the request was fine, and the server failed while handling it.',expl:{
    '400':'The request was correct; the problem is inside the server.',
    '200':'The server could not finish building the list, so it is not a success.',
    '404':'`/books` exists; the server failed while handling it.',
    right:'An unexpected failure inside the server is a 5xx server error.'},
    mis:{'400':'4xx blames the client, but this request was correct.','200':'An unhandled exception means the work did not succeed.','404':'Nothing is missing; the server crashed.'}}}),
 5:{file:'book.json',json:true,goals:['kept','authors','publisher'],
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.kept=0;g.authors=0;g.publisher=0;return null;}
   var v=x.value,obj=isObj(v);
   var kept=obj&&v.id===7&&isStr(v.title)&&typeof v.year==='number';
   var a=obj?v.authors:undefined,au=Array.isArray(a)&&a.length===2&&a.every(isStr);
   var p=obj?v.publisher:undefined,pu=isObj(p)&&isStr(p.name)&&isStr(p.city);
   g.kept=kept?1:0;g.authors=kept&&au?1:0;g.publisher=kept&&pu?1:0;
   if(!obj){return 'Valid JSON, but '+(Array.isArray(v)?'an array':'a single value')+', not one object: the book is one '+C('{ }')+' object holding all its names.';}
   if(!kept){return 'Valid JSON, but '+C('id')+' must stay 7, with '+C('title')+' a non-empty string and '+C('year')+' a number, as in the starter.';}
   if(a===undefined){return 'Valid JSON, and the starter names are kept. Now add '+C('authors')+' after '+C('"year"')+', with a comma before it.';}
   if(typeof a==='string'){return C('authors')+' is one string. The two names are two values, so they go in an array: '+C('[ ]')+' holding two strings.';}
   if(!Array.isArray(a)){return C('authors')+' must be an array: '+C('[ ]')+' holding two strings.';}
   if(!au){return C('authors')+' holds '+a.length+(a.length===1?' value':' values')+'; it needs exactly two non-empty strings, one per author.';}
   if(p===undefined){return C('authors')+' is right. Now add '+C('publisher')+', with a comma before it.';}
   if(typeof p==='string'){return C('publisher')+' is one string. It needs its own object, '+C('{ }')+', with a '+C('name')+' and a '+C('city')+'.';}
   if(!isObj(p)){return C('publisher')+' must be an object: '+C('{ }')+' holding a '+C('name')+' and a '+C('city')+'.';}
   if(!pu){return C('publisher')+' needs both '+C('name')+' and '+C('city')+', each a non-empty string.';}
   return 'Valid JSON, and every check is met: an array value and a nested object value inside one object.';}}}
};})();
