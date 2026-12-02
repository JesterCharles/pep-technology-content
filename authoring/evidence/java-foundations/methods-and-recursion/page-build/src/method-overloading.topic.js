/* Helpers over PepJava's AST and behaviour probes; every check reads what actually compiled and ran. */
var MO=(function(){
 function cls(x){var u=x.r1&&x.r1.compile&&x.r1.compile.unit;if(!u){return null;}return u.classes.filter(function(c){return c.name==='Main';})[0]||null;}
 function named(x,n){var c=cls(x);return c?c.methods.filter(function(m){return m.name===n;}):[];}
 function others(x,not){var c=cls(x);return c?c.methods.filter(function(m){return m.name!=='main'&&not.indexOf(m.name)<0;}):[];}
 function mainOf(x){return named(x,'main')[0]||null;}
 function num(v,w){return /^-?\d+(\.0+)?$/.test(String(v).trim())&&Number(v)===w;}
 function same(a,b){return !!a&&a.length===b.length&&b.every(function(w,i){return num(a[i],w);});}
 function callsTo(x,node,name){var out=[];if(node){x.pj.walk(node,function(e){if(e.k==='call'&&e.name===name){out.push(e);}});}return out;}
 function probe(x,stmts){var p=x.probe('class PepProbe { public static void main(String[] a) { '+stmts.join(' ')+' } }');return p&&p.ran?p.got:null;}
 function show(x,got){return got&&got.length?got.map(function(l){return x.C(l);}).join(', '):'nothing';}
 return {named:named,others:others,mainOf:mainOf,num:num,same:same,callsTo:callsTo,probe:probe,show:show};
})();
var TOPIC={
acts:['predict','signature','overload'],
predict:{correct:'id',
 why:{
 id:'<code>5</code> is an <code>int</code>, an exact match. <code>5L</code> is a <code>long</code>; no method takes <code>long</code>, but a <code>long</code> widens to <code>double</code>, and a <code>double</code> prints with a decimal point.',
 ii:'Converting a <code>long</code> to <code>int</code> could lose information, so javac never does it automatically when choosing a method.',
 err:'A call does not need an exact match: an argument may be widened, here from <code>long</code> to <code>double</code>.',
 il:'Neither method prints the word <code>long</code>; the text comes from the method that runs, and the <code>double</code> one prints <code>double 5.0</code>.'}},
plain:function(msg){
 var m=/^method (\w+)\(([^)]*)\) is already defined in class/.exec(msg);
 if(m)return 'Both <code>'+m[1]+'</code> methods take ('+m[2]+'). Parameter names and the return type are not part of the signature, so javac sees the same method twice: change the parameter list.';
 if(/^reference to \w+ is ambiguous/.test(msg))return 'More than one overload fits these arguments, and neither is more specific.';
 if(/^no suitable method found|cannot be applied to given types/.test(msg))return 'No overload with this name takes these arguments: check their number and types.';
 if(/possible lossy conversion/.test(msg))return 'javac never narrows a value on its own, for example a <code>double</code> into an <code>int</code>.';
 if(/^cannot find symbol/.test(msg))return 'Java does not know a name on this line: check its spelling, and use the parameter names the method declares.';
 return '';},
code:{
 2:{goals:['answer'],apply:function(x){
  var m=x.mcq('a2','b',{
   a:'Not quite. Declaration order never chooses an overload, and this class does not compile at all.',
   b:'Both methods have the signature <code>size(String)</code>. The return type is not part of the signature, so the second declaration duplicates the first.',
   c:'Not quite. javac does not use the variable a result is assigned to when choosing a method; the duplicate declaration is already an error.',
   d:'Not quite. The problem is found by javac at compile time, so the program never runs.'});
  x.g.answer=m.state==='right'?1:0;
  return m.html;}},
 3:{file:'Main.java',cls:'Main',goals:['over','call'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var ds=MO.named(x,'describe'),main=MO.mainOf(x),targets=[];
  MO.callsTo(x,main&&main.body,'describe').forEach(function(c){if(c.target&&targets.indexOf(c.target)<0){targets.push(c.target);}});
  g.over=ds.length>=2?1:0;g.call=g.over&&targets.length>=2&&got.length>=2?1:0;
  if(!g.over){var o=MO.others(x,['describe'])[0];
   if(o){return C(o.name)+' has its own name, so it is a separate method, not an overload. Keep the name '+C('describe')+' and change only the parameters.';}
   return 'There is still one '+C('describe')+'. Add a second one with a different parameter list.';}
  if(targets.length<2){return C('main')+' calls only one '+C('describe')+' overload. Call your new one too, with arguments that match its parameters, and print the result.';}
  if(!g.call){return 'Only one line printed. Print what your new '+C('describe')+' returns, too.';}
  return 'Both work: two '+C('describe')+' methods, told apart by their parameter lists, and '+C('main')+' calls each one.';}}}
};
