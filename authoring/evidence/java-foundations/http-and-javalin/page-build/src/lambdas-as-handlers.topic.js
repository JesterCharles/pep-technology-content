var TOPIC=(function(){
function C(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</code>';}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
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
/* Main's BookController world: a fresh store per send. */
var STORE=[{id:1,title:'Good Omens',year:1990},{id:2,title:'Small Gods',year:1992}];
function bookWorld(){var store=STORE.map(function(b){return {id:b.id,title:b.title,year:b.year};});
  function at(id){for(var k=0;k<store.length;k++){if(String(store[k].id)===id){return k;}}return -1;}
  function missing(res){res.status=404;res.body_out=JSON.stringify({error:'No book with id '+res.pp.id});res.type='application/json';}
  function list(res){res.body_out=JSON.stringify(store);res.type='application/json';}
  function one(res){var k=at(res.pp.id);if(k<0){missing(res);return;}res.body_out=JSON.stringify(store[k]);res.type='application/json';}
  function ctxArg(a,e,name){if(a.length!==1||!a[0]||a[0].$type!=='Context'){throw new JV.Problem('error','error: '+name+' takes the Context as its one argument',e.p);}}
  return {exceptionDepth:function(t,m){return t===m?0:-1;},
    objects:{BookController:{listBooks:function(a,e,res){ctxArg(a,e,'listBooks');list(res);},getBook:function(a,e,res){ctxArg(a,e,'getBook');one(res);}}},
    refs:{'BookController.listBooks':list,'BookController.getBook':one}};}
function noMappers(r,m){if(m.length){throw new JV.Problem('limit','not supported in this practice editor: exception handlers in this activity',m[0].p);}}
function form(res){return res&&res.route?res.route.h.form:null;}
/* Main's lane items, sorted with one radio row each (name fi1..fi5). */
var KINDS=[
 {lane:'yes',ok:'One abstract method: a lambda supplies '+C('handle')+'.',w:'It is an interface with exactly one abstract method.'},
 {lane:'no',ok:'Two abstract methods: a lambda could fill only one of them.',w:'Count the methods with no body: there are two.'},
 {lane:'yes',ok:'Only '+C('greet')+' is abstract; the default method already has a body.',w:'A default method has a body, so it does not count.'},
 {lane:'no',ok:'A lambda can implement only an interface, not a class.',w:'It has one abstract method, but it is a class, not an interface.'},
 {lane:'yes',ok:C('equals(Object)')+' matches a public method of '+C('Object')+', so it does not count; only '+C('test')+' is left.',w:'Every object already has '+C('equals(Object)')+', so it does not count toward the one abstract method.'}];
return {
acts:['context','rewrite','targets','references','routes'],
predict:{correct:'same',
 why:{
 same:C('Handler')+' has exactly one abstract method, '+C('handle(Context)')+'. Both the anonymous class and the lambda supply its body, so both register the same behaviour: the lambda is a shorter way to implement '+C('Handler')+'\'s one method.',
 iface:'A lambda may implement an interface, as long as it has exactly one abstract method.',
 nohandle:'The lambda\'s body becomes the body of '+C('handle')+'; Javalin calls '+C('handle')+' as usual.',
 override:C('@Override')+' is an optional compiler check, not a requirement.'}},
code:{
 2:{file:'HelloApp.java',goals:['hello','bye'],
  app:{method:'addGreetingRoutes',world:{exceptionDepth:function(t,m){return t===m?0:-1;}},check:noMappers,reqs:['GET /hello','GET /bye']},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){return null;}
   var h=x.res[0],b=x.res[1],fh=form(h),fb=form(b);
   var okH=h.status===200&&h.type==='text/plain'&&h.body_out==='Hello, Javalin',okB=b.status===200&&b.type==='text/plain'&&b.body_out==='Bye, Javalin';
   g.hello=fh==='lambda'&&okH?1:0;g.bye=fb==='lambda'&&okB?1:0;
   if(!h.route||!b.route){return 'A request no longer matches a route. Keep both routes\' methods and paths as they were.';}
   var anon=(fh==='anon'?1:0)+(fb==='anon'?1:0);
   if(anon){return (anon===2?'Both handlers are':'One handler is')+' still '+(anon===2?'anonymous classes':'an anonymous class')+'. Keep only the parameter name and the body, joined by an arrow.';}
   if(fh==='ref'||fb==='ref'){return 'That is a method reference; this activity asks for lambdas that keep each body.';}
   if(!okH||!okB){return 'The handlers are lambdas now, but a response changed. Keep the same '+C('ctx.result(...)')+' calls.';}
   return 'Same responses, written as lambdas: each lambda\'s body is the body of '+C('Handler.handle')+'.';}},
 3:{goals:['sorted'],apply:function(x){var g=x.g,blank=0,wrong=[];
   KINDS.forEach(function(it,i){var v=x.val('fi'+(i+1));if(!v){blank++;}else if(v!==it.lane){wrong.push('<li><strong>Type '+(i+1)+'</strong>: '+it.w+'</li>');}});
   g.sorted=!blank&&!wrong.length?1:0;
   if(blank){return 'Sort every type first: '+blank+(blank===1?' type still has':' types still have')+' no answer.';}
   if(wrong.length){return (wrong.length===1?'One type is':wrong.length+' types are')+' in the wrong column:</p><ul>'+wrong.join('')+'</ul><p>Change '+(wrong.length===1?'it':'them')+' and check again.';}
   return 'All five are right. A lambda needs an interface with exactly one abstract method, after leaving out default methods, static methods and public '+C('Object')+' methods such as '+C('equals')+'.</p><ul>'+KINDS.map(function(it,i){return '<li><strong>Type '+(i+1)+'</strong>: '+it.ok+'</li>';}).join('')+'</ul><p>';}},
 4:mcq(4,{
  r1:{ok:'right',expl:{
    call:'This would not compile: `ctx` exists only inside a handler, and the call would pass the result of `deleteBook` (nothing) instead of a handler.',
    args:'A method reference has no argument list.',
    right:'The class, `::`, and the method name: Javalin passes the Context when it calls it.',
    ctx:'`deleteBook` belongs to `BookController`, not to the Context.'},
    mis:{call:'Here `ctx` is not in scope, and a handler must be something Javalin can call later, per request.',args:'Drop the parentheses and arguments.',ctx:'The part before `::` is where the method lives.'}},
  r2:{ok:'right',answer:'`ErrorPages::notFound`: both parameters, the exception and the Context, are passed along in the same order.',expl:{
    right:'Both parameters are passed to `notFound` in the same order, so the method reference fits.',
    args:'A method reference has no argument list.',
    e:'`notFound` belongs to `ErrorPages`, not to the exception.',
    none:'A method reference passes along every parameter of the functional interface\'s method, here two.'},
    mis:{args:'Drop the parentheses and arguments.',e:'The part before `::` is where the method lives.',none:'The number of parameters does not matter, as long as they match.'}}}),
 5:{file:'BookRoutes.java',goals:['list','get'],
  app:{method:'addBookRoutes',world:bookWorld,check:noMappers,reqs:['GET /books','GET /books/2']},
  check:function(x){var g=x.g;
   if(x.stage==='error'&&/::\s*\w+\s*\(/.test(x.src.replace(/\/\/[^\n]*/g,''))){return 'It would not compile: a method reference has no argument list. Drop the parentheses and the arguments after the method name.';}
   if(x.stage==='error'&&/^invalid method reference: cannot find symbol \w+ in (?!BookController$)\w+$/.test(x.first.msg)){return 'It would not compile: '+C(x.first.msg)+'. The part before '+C('::')+' is where the method lives, and these methods belong to '+C('BookController')+', not to the Context.';}
   if(x.stage!=='ran'){return null;}
   var a=x.res[0],b=x.res[1];
   var okA=a.status===200&&a.body_out===JSON.stringify(STORE),okB=b.status===200&&b.body_out===JSON.stringify(STORE[1]);
   g.list=form(a)==='ref'&&okA?1:0;g.get=form(b)==='ref'&&okB?1:0;
   if(!a.route||!b.route){return 'A request no longer matches a route. Keep each route\'s method and path.';}
   if(!okA||!okB){return 'A route now answers differently: check that each route still refers to the same '+C('BookController')+' method as before.';}
   var lam=[a,b].filter(function(r){return form(r)!=='ref';}).length;
   if(lam){return (lam===1?'One route still uses':lam+' routes still use')+' a lambda. Replace each one with the class name, '+C('::')+' and the method name.';}
   return 'Same behaviour: each method reference points Javalin at the existing method, which it calls once per request.';}}}
};})();
