/* Helpers over PepJava's AST and traced runs; every check reads what actually compiled and ran. */
var SM=(function(){
 function unit(x){return x.r1&&x.r1.compile&&x.r1.compile.unit;}
 function cls(x,n){var u=unit(x);return u?u.classes.filter(function(c){return c.name===n;})[0]||null:null;}
 function mainOf(x){var c=cls(x,'Main');return c?c.methods.filter(function(m){return m.name==='main';})[0]||null:null;}
 function nodes(x,node,pred){var out=[];if(node){x.pj.walk(node,function(e){if(pred(e)){out.push(e);}});}return out;}
 function rets(x,label){var r=x.pj.run(x.src,{trace:true,maxTrace:4000,maxDepth:1000}),v=[];
  (r.trace||[]).forEach(function(ev){var f=ev.frames[ev.frames.length-1];if(ev.kind==='return'&&f&&f.name===label){v.push(ev.ret);}});return v;}
 function show(x,got){return got&&got.length?got.map(function(l){return x.C(l);}).join(', '):'nothing';}
 return {cls:cls,mainOf:mainOf,nodes:nodes,rets:rets,show:show};
})();
var TOPIC={
acts:['predict','instance','classname'],
predict:{correct:'31',
 why:{
 '31':'The one <code>static</code> field <code>calls</code> keeps counting across calls (1, 2, 3), while each call gets a fresh <code>local</code> that goes from 0 to 1.',
 '33':'<code>local</code> is declared inside <code>ping</code>, so every call creates a new <code>local</code> starting at 0; it reaches only 1.',
 '11':'<code>calls</code> is declared once for the class, not inside the method, so it is not reset to 0 on each call.',
 err:'Each call runs the declaration in its own new frame, which is legal; only declaring the same name twice in one scope is an error.'}},
plain:function(msg){
 if(/^cannot find symbol/.test(msg))return 'Java does not know this name here. A method or field of another class needs that class\'s name and a dot in front; otherwise check the spelling.';
 if(/^non-static variable this cannot be referenced/.test(msg))return 'A <code>static</code> method runs without an object, so it has no <code>this</code>.';
 var v=/^non-static variable (\w+) cannot be referenced from a static context/.exec(msg);
 if(v)return '<code>'+v[1]+'</code> is not <code>static</code>, so each object has its own copy, and <code>static</code> code has no object to read it from.';
 var m=/^non-static method (\w+)/.exec(msg);
 if(m)return '<code>'+m[1]+'</code> is not <code>static</code>, so <code>static</code> code can call it only through an object.';
 return '';},
code:{
 2:{goals:['answer','whymain','local'],apply:function(x){
  /* All three questions are answered before any is checked, so a reveal never locks a question that was not tried. */
  var q=x.E.q||{},open=['a2','static-why-main','static-vs-local'].filter(function(nm){return !(q[nm]&&q[nm].state)&&!x.val(nm);});
  if(open.length){return '<p>Answer all three questions, then press Check.</p>';}
  var m1=x.mcq('a2','b',{
   a:'Not quite. <code>score</code> belongs to a <code>Main</code> object, and no <code>Main</code> object is available for that unqualified <code>score</code> access in the static <code>main</code>, so the program does not compile.',
   b:'<code>score</code> is an instance field, and the static <code>main</code> has no object whose <code>score</code> it could read. Use <code>new Main().score</code>, or make the field static if it is meant to be shared.',
   c:'Not quite. Default values apply to fields of objects that exist; here javac stops before anything runs.',
   d:'Not quite. The mistake is found at compile time; javac rejects the reference to an instance field from a static context.'});
  var m2=x.mcq('static-why-main','no-main-object',{
   faster:'Not quite. <code>static</code> says that a method belongs to the class; it does not make the method run faster.',
   'no-main-object':'A <code>static</code> method belongs to the class, so the launcher calls <code>Main.main</code> without creating a <code>Main</code> object first.',
   'no-objects':'Not quite. <code>main</code> can create objects with <code>new</code> while it runs; <code>static</code> only means that no object is needed to call it.',
   'creates-object':'Not quite. For a <code>static</code> <code>main</code> the launcher creates no object; it calls the method through the class.'});
  var m3=x.mcq('static-vs-local','shared-vs-call',{
   'both-keep':'Not quite. Only the <code>static</code> field keeps its value; each call gives <code>celsius</code> a new value from its argument.',
   swapped:'Not quite. It is the other way round: there is one shared <code>conversions</code>, and each call gets its own <code>celsius</code>.',
   'shared-vs-call':'There is one <code>conversions</code> for the whole class, so it counts every call, while each call gets its own <code>celsius</code> from its argument.',
   'both-reset':'Not quite. <code>conversions</code> starts at 0 once and then keeps counting; <code>celsius</code> takes each call\'s argument, not 0.'});
  x.g.answer=m1.state==='right'?1:0;x.g.whymain=m2.state==='right'?1:0;x.g.local=m3.state==='right'?1:0;
  return [m1.html,m2.html,m3.html].filter(function(h,i,a){return h&&a.indexOf(h)===i;}).join('');}},
 3:{file:'Main.java',cls:'Main',goals:['calls','count'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var main=SM.mainOf(x),mc=SM.cls(x,'Main'),own=mc.methods.filter(function(m){return m.name==='toFahrenheit';}).length>0;
  /* FUS-ST-02, FUS-ST-03: the calls are counted as they ran (n, from the trace), not as call sites in main, so a loop in
     main, or a static helper in Main that converts and prints, counts each call it makes. Every call site in Main's
     methods must still go through the class name. */
  var cs=[];mc.methods.forEach(function(m){cs=cs.concat(SM.nodes(x,m.body,function(e){return e.k==='call'&&e.name==='toFahrenheit';}));});
  var via=cs.filter(function(c){return c.obj&&c.obj.typeRef==='Temperature';});
  var rs=SM.rets(x,'Temperature.toFahrenheit'),n=rs.length;
  /* MRE-SM-03, MRS-ST-01: a labelled line ("20 C = 68.0", "Conversions: 2") shows its value when the value is a whole number in it. */
  var shows=function(l,v){v=String(v);return l===v||new RegExp('(^|[^\\d.\\-])'+v.replace(/[.\-]/g,'\\$&')+'(?!\\.?\\d)').test(String(l||''));};
  var printed=n>=2&&got.length>=n&&rs.every(function(v,i){return shows(got[i],v);});
  var reads=SM.nodes(x,main&&main.body,function(e){return e.k==='field'&&e.name==='conversions'&&e.fieldCls==='Temperature'&&e.staticRef;}).length>0;
  g.calls=!own&&via.length>=1&&via.length===cs.length&&printed?1:0;
  g.count=g.calls&&reads&&got.length===n+1&&shows(got[n],n)?1:0;
  if(own){return C('Main')+' now has its own '+C('toFahrenheit')+'. Remove it and call the one in '+C('Temperature')+' through its class name.';}
  if(!cs.length){return C('main')+' does not call '+C('toFahrenheit')+' yet. Call it through its class name, as '+C('Math.max(3, 7)')+' is called, and print the result.';}
  if(via.length<cs.length){return 'It works, but '+C('toFahrenheit')+' is '+C('static')+': call it through the class name '+C('Temperature')+', with no object.';}
  if(n<2){return 'One '+C('Temperature.toFahrenheit')+' call so far. Print the result of a second one.';}
  if(!printed){return 'Print each '+C('toFahrenheit')+' result: Output should show the converted values first, then the count.';}
  if(!g.count){
   if(got.length===n+1&&shows(got[n],n)&&!reads){return C('main')+' prints the count itself. Print '+C('Temperature.conversions')+', so it follows the calls.';}
   return 'The last line reads '+(got.length>n?C(got[got.length-1]):'nothing')+'. After '+n+' calls, '+C('Temperature.conversions')+' is '+n+': print it as the last line.';}
  return 'All match: each call goes through the class name, and the one shared '+C('conversions')+' counted every call.';}}}
};
