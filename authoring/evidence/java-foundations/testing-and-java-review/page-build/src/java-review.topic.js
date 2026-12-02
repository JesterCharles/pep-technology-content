/* Main's multiple-choice question as a topic widget (main's MCQ rule: one retry, then the explained answer and the
   lock; Restart activity reopens it). The engine hosts it through init/apply with an #apply-<n> Check button. */
var MQ=(function(){var d=document;
function qa(s){return Array.prototype.slice.call(d.querySelectorAll(s));}
function opt(name,v){var i=d.querySelector('input[name="'+name+'"][value="'+v+'"]');return i?i.closest('label').querySelector('.ot').innerHTML:v;}
function clear(name){qa('input[name="'+name+'"]').forEach(function(i){var l=i.closest('label');l.classList.remove('right','wrong');Array.prototype.slice.call(l.querySelectorAll('.why')).forEach(function(w){w.remove();});});}
function lock(name,key,v,why){qa('input[name="'+name+'"]').forEach(function(i){i.disabled=true;var l=i.closest('label');
  if(i.value===key){l.classList.add('right');}else if(i.value===v){l.classList.add('wrong');}
  if(i.value===key||i.value===v){var w=d.createElement('span');w.className='why';
   w.innerHTML='<span class="badges">'+(i.value===v?'<span class="badge me">Your answer</span>':'')+(i.value===key?'<span class="badge ok">✓ Correct answer</span>':'<span class="badge no">✗ Not this one</span>')+'</span>'+why[i.value];l.appendChild(w);}});}
function make(name,key,why,goal){return {goals:[goal],
  init:function(){clear(name);return {mcq:null,tries:0};},
  apply:function(x){var st=x.E.st;
   if(st.mcq){return st.msg;}
   var v=x.val(name);if(!v){return 'Choose an answer to the question, then press Check.';}
   st.tries++;
   if(v===key){st.mcq='right';lock(name,key,v,why);x.g[goal]=1;return (st.msg='Correct. '+why[key]);}
   if(st.tries<2){return 'Not yet: one more try before the explanation appears.';}
   st.mcq='revealed';lock(name,key,v,why);x.g[goal]=1;
   var o=opt(name,key);return (st.msg='Not quite. <strong>The answer is'+(/pep-optcode/.test(o)?' the option marked “✓ Correct answer”.</strong> ':':</strong> '+o+'. ')+why[key]);}};}
return {make:make};})();

/* Main's request tracer (Activity 2), ported from its page runtime: Send request traces the chosen method and path through
   the two routes shown on the page and ticks the status it reached; Check my trace settles the activity. Not Javalin. */
var TR=(function(){var d=document,E=null;
function $(id){return d.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function chosen(nm){var r=d.querySelector('input[name="'+nm+'"]:checked');return r?r.value:'';}
function paint(){Array.prototype.forEach.call(d.querySelectorAll('#activity-2 .goals li'),function(li){var on=!!(E&&E.g[li.getAttribute('data-goal')]);
  li.classList.toggle('done',on);li.querySelector('.st').textContent=on?'Done':'To do';});}
function trace(m,p){
  var out=['<li>Request arrives: <code>'+esc(m+' '+p)+'</code>.</li>'],status,body,book=/^\/books\/([^/]+)$/.exec(p);
  if(m==='GET'&&book){
   out.push('<li>Route: matches <code>config.routes.get("/books/{id}", …)</code>; the path parameter <code>id</code> is <code>"'+esc(book[1])+'"</code>.</li>');
   out.push('<li>Handler: runs <code>ctx.result("Book " + ctx.pathParam("id"))</code>, so the body is <code>Book '+esc(book[1])+'</code>. It never calls <code>ctx.status</code>.</li>');
   status=200;body='Book '+book[1];}
  else if(m==='POST'&&p==='/books'){
   out.push('<li>Route: matches <code>config.routes.post("/books", …)</code>.</li>');
   out.push('<li>Handler: runs <code>ctx.status(201)</code>, then <code>ctx.result("Created")</code>.</li>');
   status=201;body='Created';}
  else{var other=(p==='/books'||book)?' The path is registered for a different method, but with the default setting <code>prefer405over404 = false</code> Javalin still answers 404, not 405.':'';
   out.push('<li>Route: no endpoint handler is registered for <code>'+esc(m+' '+p)+'</code>, and there are no static files.'+other+'</li>');
   out.push('<li>Handler: none runs.</li>');
   status=404;body=null;}
  out.push('<li>Response: status <strong>'+status+(status===200?' OK':status===201?' Created':' Not Found')+'</strong>'+(body!==null?', body <code>'+esc(body)+'</code>':', Javalin’s default not-found response')+(status===200?'. A handler that sets no status leaves the response at 200.':'.')+'</li>');
  $('trace-2').innerHTML=out.join('');$('trace-status-2').textContent=m+' '+p+' answered '+status+'.';
  if(E){E.st.seen[status]=true;E.g['s'+status]=1;paint();}}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#send-2');if(b){trace(chosen('method-2'),chosen('path-2'));}});
return {goals:['s200','s201','s404'],
  init:function(){var t=$('trace-2');if(t){t.innerHTML='<li>No request sent yet.</li>';}var s=$('trace-status-2');if(s){s.textContent='';}return {seen:{}};},
  render:function(x){E=x.E;},
  apply:function(x){var seen=x.E.st.seen,C=x.C;
   if(!Object.keys(seen).length){return '<strong>Not checked yet:</strong> no request has been sent. Choose a method and a path, press <strong>Send request</strong>, and read the trace first.';}
   var miss=[['200','200 OK from a handler that sets no status'],['201','201 Created from a handler that sets its status'],['404','404 Not Found when no route matches']].filter(function(g){return !seen[g[0]];});
   if(miss.length){return 'Still missing: '+miss.map(function(g){return g[1];}).join('; ')+'. Send another request, then check again.';}
   return 'All three: '+C('GET /books/42')+' matched the get route and its handler set only the body (200); '+C('POST /books')+' matched the post route, whose handler set 201; a pair no route registers got 404, because Javalin found no endpoint handler and, by default, does not switch to 405.';}};})();

var TOPIC={
acts:['context','trace','choose'],
predict:{correct:'a',
 why:{
 a:'<code>new String</code> creates a separate object, so <code>==</code>, which compares references, is false while <code>equals</code>, which compares characters, is true. The loop visits 0 to 4 and counts 1 and 3, so <code>countOdd(5)</code> is 2, and <code>2 / 2</code> is 1.',
 b:'<code>a == b</code> compares references, and <code>new String("pep")</code> is a different object from the literal, so it prints false.',
 c:'Both operands of <code>/</code> are <code>int</code>, so the result is an <code>int</code>; also, <code>countOdd(5)</code> is 2, not 3.',
 d:'That would need <code>countOdd(5)</code> to be 4 or 5. The loop stops before 5 and counts only 1 and 3, giving 2, and <code>2 / 2</code> is 1.'}},
code:{
 2:TR,
 /* Main's Activity 3 question, kept as the final (a purely conceptual page: no editor on main). */
 3:MQ.make('a3','a',{
  a:'An unstubbed mock returns <code>null</code> for <code>find</code>, which is exactly the unknown-code case, and <code>assertThrows</code> checks that the call is refused.',
  b:'With no repository, <code>coupons.find</code> throws a <code>NullPointerException</code>; and the method never returns 0 for an unknown code, it throws.',
  c:'The <code>discount</code> line throws before <code>verify</code> runs, so the test errors; and <code>verify</code> would only check the lookup, not the refusal.',
  d:'<code>discount</code> throws for an unknown code, so the comparison never runs and the test errors with the exception.'},'answer')}
};
