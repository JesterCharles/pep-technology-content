var TOPIC=(function(){
function C(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</code>';}
/* Main's BookController world: a fresh store per send, so DELETE never leaks into the next run. */
var STORE=[{id:1,title:'Good Omens',year:1990},{id:2,title:'Small Gods',year:1992}];
function bookWorld(){var store=STORE.map(function(b){return {id:b.id,title:b.title,year:b.year};});
  function at(id){for(var k=0;k<store.length;k++){if(String(store[k].id)===id){return k;}}return -1;}
  function missing(res){res.status=404;res.body_out=JSON.stringify({error:'No book with id '+res.pp.id});res.type='application/json';}
  function list(res){res.body_out=JSON.stringify(store);res.type='application/json';}
  function one(res){var k=at(res.pp.id);if(k<0){missing(res);return;}res.body_out=JSON.stringify(store[k]);res.type='application/json';}
  function del(res){var k=at(res.pp.id);if(k<0){missing(res);return;}store.splice(k,1);res.status=204;res.body_out='';res.type=null;}
  function ctxArg(a,e,name){if(a.length!==1||!a[0]||a[0].$type!=='Context'){throw new JV.Problem('error','error: '+name+' takes the Context as its one argument',e.p);}}
  return {exceptionDepth:function(t,m){return t===m?0:-1;},
    objects:{BookController:{listBooks:function(a,e,res){ctxArg(a,e,'listBooks');list(res);},getBook:function(a,e,res){ctxArg(a,e,'getBook');one(res);},deleteBook:function(a,e,res){ctxArg(a,e,'deleteBook');del(res);}}},
    refs:{'BookController.listBooks':list,'BookController.getBook':one,'BookController.deleteBook':del}};}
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
acts:['context','rewrite','targets','references'],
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
 4:{file:'BookRoutes.java',goals:['list','get','del'],
  app:{method:'addBookRoutes',world:bookWorld,check:noMappers,reqs:['GET /books','GET /books/2','DELETE /books/1']},
  check:function(x){var g=x.g;
   if(x.stage==='error'&&/::\s*\w+\s*\(/.test(x.src.replace(/\/\/[^\n]*/g,''))){return 'It would not compile: a method reference has no argument list. Drop the parentheses and the arguments after the method name.';}
   if(x.stage==='error'&&/^invalid method reference: cannot find symbol \w+ in (?!BookController$)\w+$/.test(x.first.msg)){return 'It would not compile: '+C(x.first.msg)+'. The part before '+C('::')+' is where the method lives, and these methods belong to '+C('BookController')+', not to the Context.';}
   if(x.stage!=='ran'){return null;}
   var a=x.res[0],b=x.res[1],c=x.res[2];
   var okA=a.status===200&&a.body_out===JSON.stringify(STORE),okB=b.status===200&&b.body_out===JSON.stringify(STORE[1]),okC=c.status===204&&!c.body_out;
   g.list=form(a)==='ref'&&okA?1:0;g.get=form(b)==='ref'&&okB?1:0;g.del=form(c)==='ref'&&okC?1:0;
   if(!a.route||!b.route||!c.route){return 'A request no longer matches a route. Keep each route\'s method and path.';}
   if(!okA||!okB||!okC){return 'A route now answers differently: check that each route still refers to the same '+C('BookController')+' method as before.';}
   var lam=[a,b,c].filter(function(r){return form(r)!=='ref';}).length;
   if(lam){return (lam===1?'One route still uses':lam+' routes still use')+' a lambda. Replace each one with the class name, '+C('::')+' and the method name.';}
   return 'Same behaviour: each method reference points Javalin at the existing method, which it calls once per request.';}}}
};})();
