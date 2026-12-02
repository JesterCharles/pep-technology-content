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
acts:['predict','classname','instance'],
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
 2:{file:'Main.java',cls:'Main',goals:['calls','count'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var main=SM.mainOf(x),own=SM.cls(x,'Main').methods.filter(function(m){return m.name==='toFahrenheit';}).length>0;
  var cs=SM.nodes(x,main&&main.body,function(e){return e.k==='call'&&e.name==='toFahrenheit';});
  var via=cs.filter(function(c){return c.obj&&c.obj.typeRef==='Temperature';});
  var rs=SM.rets(x,'Temperature.toFahrenheit'),n=rs.length;
  var printed=n>=2&&got.length>=n&&rs.every(function(v,i){return got[i]===v;});
  var reads=SM.nodes(x,main&&main.body,function(e){return e.k==='field'&&e.name==='conversions'&&e.fieldCls==='Temperature'&&e.staticRef;}).length>0;
  g.calls=!own&&via.length>=2&&via.length===cs.length&&printed?1:0;
  g.count=g.calls&&reads&&got.length===n+1&&got[n]===String(n)?1:0;
  if(own){return C('Main')+' now has its own '+C('toFahrenheit')+'. Remove it and call the one in '+C('Temperature')+' through its class name.';}
  if(!cs.length){return C('main')+' does not call '+C('toFahrenheit')+' yet. Call it through its class name, as '+C('Math.max(3, 7)')+' is called, and print the result.';}
  if(via.length<cs.length){return 'It works, but '+C('toFahrenheit')+' is '+C('static')+': call it through the class name '+C('Temperature')+', with no object.';}
  if(via.length<2){return 'One '+C('Temperature.toFahrenheit')+' call so far. Print the result of a second one.';}
  if(!printed){return 'Print each '+C('toFahrenheit')+' result: Output should show the converted values first, then the count.';}
  if(!g.count){
   if(got.length===n+1&&got[n]===String(n)&&!reads){return C('main')+' prints the count itself. Print '+C('Temperature.conversions')+', so it follows the calls.';}
   return 'The last line reads '+(got.length>n?C(got[got.length-1]):'nothing')+'. After '+n+' calls, '+C('Temperature.conversions')+' is '+n+': print it as the last line.';}
  return 'All match: each call goes through the class name, and the one shared '+C('conversions')+' counted every call.';}},
 3:{file:'Main.java',cls:'Main',goals:['obj','print'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var main=SM.mainOf(x),f=SM.cls(x,'Main').fields.filter(function(k){return k.name==='score';})[0];
  var made=SM.nodes(x,main&&main.body,function(e){return e.k==='new'&&e.type==='Main';}).length>0;
  var read=SM.nodes(x,main&&main.body,function(e){return e.k==='field'&&e.name==='score'&&e.obj&&e.obj.k!=='this';}).length>0;
  g.obj=f&&!f.stat&&made?1:0;g.print=g.obj&&read&&got.length===1&&got[0]==='10'?1:0;
  if(!f){return 'Keep the field '+C('int score = 10;')+' in '+C('Main')+'.';}
  if(f.stat){return C('score')+' is '+C('static')+' now, so it is one shared copy, not each object\'s own. The task keeps it an instance field: take '+C('static')+' off and read it through a '+C('Main')+' object.';}
  if(!made){return C('score')+' belongs to each '+C('Main')+' object, and '+C('main')+' has not made one yet.';}
  if(!read){return C('main')+' prints a number of its own. Print the object\'s '+C('score')+' instead.';}
  if(!g.print){return 'Output reads '+SM.show(x,got)+'. It should read 10.';}
  return 'It compiles and prints 10: '+C('score')+' stays an instance field, and '+C('main')+' reads it through an object.';}}}
};
