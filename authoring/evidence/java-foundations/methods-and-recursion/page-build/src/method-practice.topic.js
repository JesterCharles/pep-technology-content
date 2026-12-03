var TOPIC=(function(){
/* The shape of one Main method (return type, parameters, body), line numbers dropped, to see that it is unchanged. */
function shape(pj,src,name){var c=pj.compile(src,{}),m=null;if(!c.unit){return null;}
 c.unit.classes.forEach(function(k){k.methods.forEach(function(x){if(k.name==='Main'&&x.name===name){m=x;}});});
 return m?JSON.stringify([m.type,m.params,m.body],function(k,v){return k==='line'||k==='endLine'?undefined:v;}):null;}
var NUM=/^(int|long|short|byte|double|float)$/,BOUND=[0,79,80,89,90,100];
function kind(s){return s<0||s>100?'invalid':BOUND.indexOf(s)>=0?'boundary':'ordinary';}
function mainNode(res){var m=null;res.analysis.methods.forEach(function(x){if(x.cls==='Main'&&x.name==='main'){m=x.node;}});return m;}
return {
acts:['context','test','refactor'],
predict:{correct:'b',
 why:{
 a:'<code>(a + b) / 2</code> divides two <code>int</code> values, which discards the remainder before anything becomes a <code>double</code>.',
 b:'90 + 85 is 175; <code>175 / 2</code> is integer division, giving 87, which the <code>double</code> return type widens to 87.0. One ordinary test already finds this bug.',
 c:'The value is 87, but the method returns a <code>double</code>, and a <code>double</code> prints with a decimal point.',
 d:'An <code>int</code> widens to <code>double</code> automatically; the value is wrong, but it compiles.'}},
code:{
 2:{file:'Main.java',cls:'Main',goals:['ordinary','boundary','invalid'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  g.ordinary=g.boundary=g.invalid=0;
  if(shape(x.pj,x.src,'letterGrade')!==shape(x.pj,x.E.starter,'letterGrade')){return 'Leave '+C('letterGrade')+' as it is: your tests check it, so change only '+C('main')+'.';}
  /* The scores come from the calls that actually ran, so literals, variables and helper methods all count. */
  var r=x.pj.run(x.src,{trace:true,maxTrace:4000,maxDepth:1000}),calls=[],open=[];
  (r.trace||[]).forEach(function(ev){var f=ev.frames[ev.frames.length-1];if(!f||f.name!=='Main.letterGrade'){return;}
   if(ev.kind==='call'){var c={s:+f.vars[0].value,ret:null};calls.push(c);open.push(c);}
   else if(ev.kind==='return'&&open.length){var c2=open.pop();try{c2.ret=JSON.parse(ev.ret);}catch(e){c2.ret=String(ev.ret);}}});
  if(!calls.length){return C('main')+' does not call '+C('letterGrade')+' yet: call it with a score and print the result.';}
  if(!got.length){return 'The calls run, but nothing is printed: print each result so you can compare it with what you expected.';}
  /* SME-007: a result counts as shown only when the returned value itself reaches Output, not a hand-typed literal next to a
     discarded call. A tagged copy (each of letterGrade's returned strings prefixed with a marker) shows which lines carry it. */
  /* MRS-MP-01, MRE-MP-02: the tag now marks one call at a time (the K-th call's returned string only), so a call counts as
     shown only when its own exact value reaches Output, never through another call's equal value or a typed label. A call
     counts as checked (a self-checking test, such as printing letterGrade(85).equals("B") or ok/FAIL from a helper) when
     tagging its value changes Output and the program compares Strings. A run that cannot be tagged shows nothing. */
  var TAG='§',plainSrc=x.src.replace(/\/\/[^\n]*/g,''),compares=/\.(equals|equalsIgnoreCase|compareTo)\s*\(/.test(plainSrc);
  var tagged=function(k){var mut=x.src.replace(/return(\s*)"(invalid|A|B|C or below)"/g,'return$1(pepCallK++ == '+k+' ? "'+TAG+'" : "") + "$2"').replace(/(\bclass\s+Main\b[^{]*\{)/,'$1 static int pepCallK = 0;'),
   mr=x.pj.run(mut,{maxDepth:1000});return mr&&mr.compiled&&!mr.exception&&!mr.stopped?String(mr.out||''):null;};
  var orig=x.r2&&x.r2.res?String(x.r2.res.out||''):got.join('\n');
  calls.forEach(function(c,k){if(c.ret===null||k>=12){c.shown=c.checked=false;return;}var o=tagged(k);
   c.shown=o!==null&&o.split('\n').some(function(l){return l.indexOf(TAG+c.ret)>=0;});c.checked=!c.shown&&o!==null&&compares&&o!==orig;});
  calls.forEach(function(c){if(c.shown||c.checked){g[kind(c.s)]=1;}});
  var hidden=calls.filter(function(c){return !c.shown&&!c.checked;})[0];
  if(hidden){return C('letterGrade('+hidden.s+')')+' returns '+C(hidden.ret)+', but no Output line shows it: print each call\'s result, or compare it with the grade you expect and print that check.';}
  if(!g.ordinary){return 'No test uses an ordinary score yet: try one well between the limits in the method\'s conditions.';}
  if(!g.boundary){return 'No test uses a boundary score yet: try a number from one of the conditions, where the grade changes.';}
  if(!g.invalid){return 'No test uses an invalid score yet: try one below 0 or above 100.';}
  return 'All three kinds of input are tested and printed. Check each line against the grade you expected from the method\'s rule.';}},
 3:{file:'Main.java',cls:'Main',goals:['method','calls'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  g.method=g.calls=0;
  var res=x.r2.res,an=res.analysis,calledFromMain=function(n){return an.calls.filter(function(c){return c.fromCls==='Main'&&c.from==='main'&&c.to===n;}).length;};
  var two=an.methods.filter(function(m){return m.cls==='Main'&&m.name!=='main'&&m.stat&&m.params.length===2&&m.params.every(function(p){return NUM.test(p);});});
  var cands=two.filter(function(m){return NUM.test(m.type);}).sort(function(a,b){return calledFromMain(b.name)-calledFromMain(a.name);});
  if(!cands.length){if(two.some(function(m){return m.type==='void';})){return 'Your method prints the total instead of returning it. Return the total, so '+C('main')+' gets a value it can print or test.';}
   return 'Add a method above '+C('main')+' that takes the quantity and the unit price and returns the price after the rule.';}
  var m=cands[0],pairs=[[3,4],[5,2],[2,3],[4,4],[1,11],[0,7]],want=[10,10,6,14,9,0];
  var p=x.probe('class PepProbe { public static void main(String[] a) { '+pairs.map(function(q){return 'System.out.println(Main.'+m.name+'('+q[0]+', '+q[1]+'));';}).join(' ')+' } }');
  var vals=p?p.got.map(Number):[];
  g.method=p&&p.ran&&vals.length===6&&want.every(function(w,k){return vals[k]===w;})?1:0;
  var mn=mainNode(res),dup=false;x.pj.walk(mn&&mn.body,function(n){if(n.k==='if'||n.k==='cond'||(n.k==='bin'&&n.op==='*')){dup=true;}});
  g.calls=g.method&&calledFromMain(m.name)>=2&&!dup&&got.length===2&&got[0]==='10'&&got[1]==='10'?1:0;
  if(!g.method){if(!p||!p.ran){return C(m.name)+' did not run for other quantities and prices (see Output if it stopped). Keep its two number parameters and return the price.';}
   if(vals[1]===8){return 'With quantity 5 and price 2 your method returns 8, but the old code printed 10: a total of exactly 10 is not over 10, so it keeps its full price. A refactor keeps the rule exactly as it was.';}
   if(vals[0]===12){return 'Your method returns 12 for 3 and 4, but the old code printed 10: the 2 off a total over 10 is missing.';}
   if(vals[0]===10&&vals[1]===10){return 'It returns 10 for both pairs here, but for 4 and 4 it returns '+C(String(p.got[3]))+' where the rule gives 14: compute the total from the two parameters, not from the old answers.';}
   return 'Your method returns '+C(String(p.got[0]))+' for 3 and 4 and '+C(String(p.got[1]))+' for 5 and 2; the old code printed 10 and 10.';}
  if(dup||calledFromMain(m.name)<2){return C('main')+' still works out a total itself: replace each duplicated block with a printed call of '+C(m.name)+'.';}
  if(!g.calls){return 'Output reads '+(got.length?C(got.join(' / ')):'nothing')+'; it should still read 10 and then 10.';}
  return 'Same two results, 10 and 10, and the price rule now lives in one method.';}}}
};})();
