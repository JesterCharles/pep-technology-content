/* Helpers over PepJava's AST, behaviour probes and traced runs; every check reads what actually compiled and ran. */
var WM=(function(){
 function cls(x){var u=x.r1&&x.r1.compile&&x.r1.compile.unit;if(!u){return null;}return u.classes.filter(function(c){return c.name==='Main';})[0]||null;}
 function meths(x){var c=cls(x);return c?c.methods.filter(function(m){return m.name!=='main';}):[];}
 function mainOf(x){var c=cls(x);return c?c.methods.filter(function(m){return m.name==='main';})[0]||null:null;}
 function num(v,w,loose){return (loose?/^-?\d+(\.0+)?$/:/^-?\d+$/).test(String(v).trim())&&Number(v)===w;}
 function same(a,b,loose){return !!a&&a.length===b.length&&b.every(function(w,i){return num(a[i],w,loose);});}
 function callsTo(x,node,name){var out=[];if(node){x.pj.walk(node,function(e){if(e.k==='call'&&e.name===name){out.push(e);}});}return out;}
 function probe(x,stmts){var p=x.probe('class PepProbe { public static void main(String[] a) { '+stmts.join(' ')+' } }');return p&&p.ran?p.got:null;}
 function show(x,got){return got&&got.length?got.map(function(l){return x.C(l);}).join(', '):'nothing';}
 /* main's own lines, comments removed: does it still work a price out itself? */
 function arith(x,m){if(!m){return false;}var ls=x.src.split('\n').slice(m.line-1,m.endLine).join('\n').replace(/\/\/[^\n]*/g,'');return /\b\d+\s*\*\s*3\s*\+\s*5\b/.test(ls);}
 function rets(x,name){var r=x.pj.run(x.src,{trace:true,maxTrace:4000,maxDepth:1000}),v=[];
  (r.trace||[]).forEach(function(ev){var f=ev.frames[ev.frames.length-1];if(ev.kind==='return'&&f&&f.name==='Main.'+name){v.push(ev.ret);}});return v;}
 /* Arguments of each call of Main.<name> made directly from main, in run order. */
 function called(x,name){var r=x.pj.run(x.src,{trace:true,maxTrace:4000,maxDepth:1000}),a=[];
  (r.trace||[]).forEach(function(ev){var fs=ev.frames,f=fs[fs.length-1],c=fs[fs.length-2];if(ev.kind==='call'&&f&&f.name==='Main.'+name&&c&&c.name==='Main.main'){a.push(f.vars[0]?Number(f.vars[0].value):NaN);}});return a;}
 function inOrder(vals,want){var k=0;vals.forEach(function(v){if(k<want.length&&num(v,want[k])){k++;}});return k===want.length;}
 return {meths:meths,mainOf:mainOf,num:num,same:same,callsTo:callsTo,probe:probe,show:show,arith:arith,rets:rets,inOrder:inOrder,called:called};
})();
var TOPIC={
acts:['predict','candidate','extract'],
predict:{correct:'sum',
 why:{
 sum:'<code>computeArea(3, 4)</code> returns 12, so <code>a</code> is 12; <code>computeArea(2, 5)</code> returns 10; 12 + 10 is 22.',
 join:'That would need text joining, but <code>a</code> and <code>computeArea(2, 5)</code> are both <code>int</code> values, so <code>+</code> adds them.',
 first:'12 is only the value stored in <code>a</code>; the second call <code>computeArea(2, 5)</code> is evaluated and added too.',
 none:'<code>computeArea</code> does not print; it returns its result to the caller, and <code>main</code> prints the sum.'}},
plain:function(msg){
 if(/<identifier> expected/.test(msg))return 'Java expected a name here. Each parameter needs a type before its name, as in <code>computeArea</code>\'s header; a statement outside every method also causes this.';
 if(/^'void' type not allowed here/.test(msg))return 'This prints what a method returns, but the method is <code>void</code> and returns nothing.';
 if(/cannot be applied to given types/.test(msg))return 'The call passes a different number or type of values than the method\'s parameters: one argument per parameter, in order.';
 if(/^incompatible types: unexpected return value/.test(msg))return 'A <code>void</code> method hands nothing back, so its <code>return</code> cannot carry a value.';
 if(/^incompatible types: missing return value/.test(msg))return 'This method promises a value, so its <code>return</code> needs one.';
 if(/^incompatible types: .* cannot be converted to/.test(msg))return 'A value here has a different type from the parameter or variable it goes into.';
 if(/^missing return statement/.test(msg))return 'A path through this method reaches its closing <code>}</code> without a <code>return</code>.';
 if(/^non-static method .* cannot be referenced from a static context/.test(msg))return '<code>main</code> is <code>static</code>, so the method it calls needs <code>static</code> too.';
 return '';},
code:{
 2:{goals:['answer'],apply:function(x){
  var m=x.mcq('a2','c',{
   a:'Not quite. A <code>void</code> method cannot return a value: javac reports <code>incompatible types: unexpected return value</code>, and <code>println(computeTotal(2))</code> would have nothing to print.',
   b:'Not quite. When <code>qty &gt; 0</code> is false, no <code>return</code> runs, so javac reports <code>missing return statement</code> even though the three calls use positive quantities.',
   c:'One <code>int</code> parameter carries the part that changes, the body keeps the calculation, and its only path returns the value, so the program still prints 11, 17 and 26.',
   d:'Not quite. This method needs two arguments, so the one-argument call <code>computeTotal(2)</code> does not compile: javac reports that the method cannot be applied to the given types.'});
  x.g.answer=m.state==='right'?1:0;
  return m.html;}},
 3:{file:'Main.java',cls:'Main',goals:['value','printer','calls'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var ms=WM.meths(x),main=WM.mainOf(x),hit=null,bad=null,ph=null,pbad=null;
  var vals=ms.filter(function(m){return m.type!=='void'&&m.params.length===1;});
  var prs=ms.filter(function(m){return m.type==='void'&&m.params.length===1&&/^(int|long)$/.test(m.params[0].type);});
  vals.forEach(function(m){if(hit){return;}var p=WM.probe(x,['System.out.println(Main.'+m.name+'(2));','System.out.println(Main.'+m.name+'(4));','System.out.println(Main.'+m.name+'(7));']);
   if(WM.same(p,[11,17,26])){hit=m;}else if(!bad){var q=WM.probe(x,['Main.'+m.name+'(2);']);bad={m:m,got:p,prints:!!q&&q.some(function(l){return l!=='';})};}});
  prs.forEach(function(m){if(ph){return;}var p=WM.probe(x,['Main.'+m.name+'(4);']),uses=hit&&WM.callsTo(x,m.body,hit.name).length>0;
   if(WM.same(p,[17])&&uses){ph=m;}else if(!pbad){pbad={m:m,got:p,uses:uses};}});
  /* MRS-WM-03: the calls are read from the run (a loop over 2, 4 and 7 counts), not from call sites in the source. */
  var args=ph?WM.called(x,ph.name):[];
  var noArith=!WM.arith(x,main),three=args.length===3&&args[0]===2&&args[1]===4&&args[2]===7;
  g.value=hit?1:0;g.printer=ph?1:0;g.calls=ph&&three&&noArith&&WM.same(got,[11,17,26])?1:0;
  if(!ms.length){return 'There are no methods besides '+C('main')+' yet. Declare both methods above '+C('main')+'.';}
  if(!hit){
   if(bad&&WM.same(bad.got,[11,17,26],true)){return C(bad.m.name+'(2)')+' gives '+C(bad.got[0])+', a '+C('double')+'. The output must still read 11, 17 and 26, so the price method returns an '+C('int')+'.';}
   /* MRS-WM-02: a value method that prints its own result. */
   if(bad&&bad.prints){return C(bad.m.name)+' prints inside itself. Let it only return the price; the '+C('void')+' method does the printing.';}
   if(bad){return C(bad.m.name+'(2)')+' gives '+(bad.got&&bad.got.length?C(bad.got[0]):'no value')+'; 2 items cost 11: 3 per item plus a fee of 5.';}
   var other=ms.filter(function(m){return m.type!=='void';})[0];
   if(other){return C(other.name)+' takes '+other.params.length+' value'+(other.params.length===1?'':'s')+'. Only the quantity changes from line to line, so it is the one parameter.';}
   return C(ms[0].name)+' is '+C('void')+', so it hands nothing back. The first method needs a return type such as '+C('int')+' and a '+C('return')+' with the calculation.';}
  if(!ph){
   if(!prs.length){return C(hit.name)+' returns the price. Now add a '+C('static void')+' method with one '+C('int')+' parameter that prints what '+C(hit.name)+' returns.';}
   if(pbad&&WM.same(pbad.got,[17])&&!pbad.uses){return C(pbad.m.name)+' works the price out itself. Print what '+C(hit.name)+' returns instead, so the calculation lives in one place.';}
   return C(pbad.m.name+'(4)')+' printed '+WM.show(x,pbad.got)+'; it should print 17, the result of '+C(hit.name+'(4)')+'.';}
  if(!noArith){return C('main')+' still works out a price itself. Replace each of those lines with a call of '+C(ph.name)+'.';}
  if(!three){return C('main')+' should call '+C(ph.name)+' exactly three times, with 2, 4 and 7 in that order.';}
  if(!g.calls){return 'Output reads '+WM.show(x,got)+'. It must still read 11, 17 and 26.';}
  return 'All three match: '+C(hit.name)+' returns the price, '+C(ph.name)+' prints it, and '+C('main')+' calls '+C(ph.name)+' for 2, 4 and 7.';}}}
};
