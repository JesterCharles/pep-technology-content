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
/* Main's URL-part lane items (x1), one radio row each (name u1..u8). */
var PARTS=[
 {lane:'scheme',ok:'It comes before `://` and names the protocol.',w:{host:'It comes before `://`, so it is not a computer name.',port:'A port is a number after a `:` that follows the host.',path:'A path starts with `/` after the host.',query:'A query comes after `?`.'}},
 {lane:'host',ok:'It follows `://` and names the computer.',w:{scheme:'The scheme ends at `://`; this comes after it.',port:'The port is the number after the next `:`.',path:'The path starts at the first `/` after the host.',query:'A query comes after `?`.'}},
 {lane:'port',ok:'It follows the `:` after the host, so it picks the program on that computer.',w:{scheme:'The scheme is the protocol name before `://`.',host:'The host ends at the `:`; this number comes after it.',path:'The path starts with `/`.',query:'A query comes after `?`.'}},
 {lane:'path',ok:'It starts at the first `/` after the host and port, and names the resource.',w:{scheme:'The scheme comes before `://`.',host:'The host ends before the port and path.',port:'The port is a number after `:`.',query:'The query starts later, at `?`.'}},
 {lane:'query',ok:'It comes after `?`: two `name=value` options joined by `&`.',w:{scheme:'The scheme comes before `://`.',host:'The host comes right after `://`.',port:'The port is a number after the `:` that follows the host.',path:'The path ends where `?` starts the query.'}},
 {lane:'host',ok:'It follows `://` and names a computer: the one you are using.',w:{scheme:'The scheme here is `http`, before `://`.',port:'The port is `7070`, after the `:`.',path:'The path starts at `/books`.',query:'This URL has no `?`, so it has no query.'}},
 {lane:'port',ok:'It follows the `:` after `localhost`.',w:{scheme:'The scheme is the protocol name before `://`.',host:'The host is `localhost`; the number after `:` is something else.',path:'The path starts with `/`.',query:'This URL has no query.'}},
 {lane:'path',ok:'It starts at the first `/` after the port and names one book.',w:{scheme:'The scheme comes before `://`.',host:'The host is `localhost`.',port:'The port is `7070`.',query:'There is no `?`, so this is still the path.'}}];
var PIECES=['https','shop.example.com','8443','/api/orders','status=open&page=2','localhost','7070','/books/42'];
/* Main's request-trace steps (x2), in the trip's order; the page shows them in main's button order [3,0,5,2,4,1] (rows t1..t6). */
var STEPS=[
 {ok:'Every later step uses one of these parts.',when:'Something must happen to the URL itself before any of the other steps can use its parts.'},
 {ok:'A connection needs an address, not a name, so DNS turns the host name into an IP address.',when:'A name lookup needs the host name, which comes from splitting the URL first.'},
 {ok:'With an IP address and a port, the browser connects to the program listening there.',when:'A connection needs an IP address, and the browser has only a name until it looks it up.'},
 {ok:'The request travels over the open connection.',when:'A request travels over a connection, so the connection must be open first.'},
 {ok:'The server program reads the method and path and decides what to send back.',when:'The program can only handle a request after the request has been sent to it.'},
 {ok:'The server answers with a status code, headers and usually a body, which the browser then uses.',when:'A response comes back only after the server program has handled the request.'}];
var STEPN=['Split the URL','Look up the host name','Open a connection','Send the request','The listening program handles it','Read the response'];
var SHOWN=[3,0,5,2,4,1];
function list(items){return '</p><ul>'+items.join('')+'</ul><p>';}
return {
acts:['context','parts','trace','localhost'],
predict:{correct:'port',
 why:{
 port:'The host picks a computer; the port picks which listening program on that computer gets the connection. The path and query are read later, by that program.',
 host:C('localhost')+' names the computer, here the one you are using, not a program on it.',
 path:C('/books')+' names a resource inside the program, after the request has already arrived.',
 query:C('sort=year')+' adds options for the resource; it does not pick a program.'}},
code:{
 2:{goals:['sorted'],apply:function(x){var blank=0,wrong=[];
   PARTS.forEach(function(it,i){var v=x.val('u'+(i+1));if(!v){blank++;}else if(v!==it.lane){wrong.push('<li>'+C(PIECES[i])+': '+md(it.w[v])+'</li>');}});
   x.g.sorted=!blank&&!wrong.length?1:0;
   if(blank){return 'Choose a part for every piece first: '+blank+(blank===1?' still has':' still have')+' no answer.';}
   if(wrong.length){return (wrong.length===1?'One piece is':wrong.length+' pieces are')+' in the wrong part:'+list(wrong)+'Change '+(wrong.length===1?'it':'them')+' and check again.';}
   return 'All eight are right. '+md('Read a URL left to right: scheme before `://`, then the host, an optional `:port`, the path from the next `/`, and an optional query after `?`.')+list(PARTS.map(function(it,i){return '<li>'+C(PIECES[i])+': '+md(it.ok)+'</li>';}));}},
 3:{goals:['ordered'],apply:function(x){var pos=[],blank=0,wrong=[],seen={},dup=[];
   SHOWN.forEach(function(s,r){var v=x.val('t'+(r+1));pos[r]=v;if(!v){blank++;return;}if(seen[v]){dup.push(v);}seen[v]=1;});
   x.g.ordered=0;
   if(blank){return 'Give every step a position first: '+blank+(blank===1?' step still has':' steps still have')+' none.';}
   if(dup.length){return 'Each position holds one step, but position '+dup[0]+' is given to more than one. Give each step its own position.';}
   SHOWN.forEach(function(s,r){if(+pos[r]!==s+1){wrong.push('<li><strong>'+STEPN[s]+'</strong> is not number '+pos[r]+': '+md(STEPS[s].when)+'</li>');}});
   if(wrong.length){return (wrong.length===1?'One step is':wrong.length+' steps are')+' out of place:'+list(wrong)+'Change '+(wrong.length===1?'it':'them')+' and check again.';}
   x.g.ordered=1;
   return 'The trip is in order. Each step needs the one before it: an address needs the host name, a connection needs the address and port, and a response needs a request.</p><ol>'+STEPS.map(function(it,s){return '<li><strong>'+STEPN[s]+'</strong>: '+md(it.ok)+'</li>';}).join('')+'</ol><p>';}},
 4:mcq(4,{
  r1:{ok:'right',expl:{
    yours:'`localhost` on their laptop means their laptop, so your server is never contacted.',
    right:'`localhost` is their own computer, and nothing there listens on 7070.',
    dns:'`localhost` always resolves to the loopback address of the computer making the request.',
    '404':'A status code needs a server to answer; here no program accepts the connection.'},
    mis:{yours:'On their laptop, `localhost` means their laptop.',dns:'`localhost` never reaches another machine.','404':'With nothing listening, there is no response and so no status code.'}},
  r2:{ok:'right',answer:'The connection fails: nothing listens on port 8080, so your server on port 7070 never sees the request.',expl:{
    redirect:'The browser connects only to the port in the URL; it does not search other ports.',
    '404':'Your server listens on 7070, so a request to 8080 never reaches it.',
    right:'The port picks the program, and no program listens on 8080.',
    ok:'Only a request to port 7070 reaches your server.'},
    mis:{redirect:'The browser uses only the port written in the URL.','404':'A 404 would need your server to receive the request.',ok:'Port 8080 is not your server\'s port.'}}})}
};})();
