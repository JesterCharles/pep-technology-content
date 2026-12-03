var TOPIC=(function(){
/* FUS-MP-04: PepJava's checker throws a TypeError on toString() called on a String (its String-method table is a plain
   object, so the name finds Object.prototype.toString), which ended the check in a page error. For a String, s.toString()
   is s, and so is s.repeat(1). When a compile or run throws, each .toString() outside strings and comments is read as
   .repeat(1), padded to the same length so lines and columns stay put. If that still throws, the code gets an honest
   limit instead of a page error. Only this page's PepJava calls are guarded; pepjava.js itself is unchanged. */
(function(P){var oc=P.compile,orun=P.run,TS=/\.[ \t]*toString[ \t]*\([ \t]*\)/g;
 function alt(src){src=String(src);var code=src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g,function(s){return s.replace(/[^\n]/g,' ');}),out='',at=0,m;
  TS.lastIndex=0;while((m=TS.exec(code))){var r='.repeat(1)';while(r.length<m[0].length){r+=' ';}out+=src.slice(at,m.index)+r;at=m.index+m[0].length;}
  return at?out+src.slice(at):null;}
 function limit(src){var k=String(src).search(TS),line=k<0?1:String(src).slice(0,k).split('\n').length;
  return new P.CompileError(line,k<0?'part of this code is not supported in this practice editor':'String.toString() is not supported in this practice editor','limit');}
 P.compile=function(src,opts){try{return oc(src,opts);}catch(e){if(e instanceof P.CompileError){throw e;}
  var a=alt(src);if(a!==null){try{return oc(a,opts);}catch(e2){}}return {errors:[limit(src)]};}};
 P.run=function(src,opts){try{return orun(src,opts);}catch(e){if(e instanceof P.CompileError){throw e;}
  var a=alt(src);if(a!==null){try{return orun(a,opts);}catch(e2){}}return {compiled:false,errors:[limit(src)]};}};
})(PepJava);
/* The shape of one Main method (return type, parameters, body), line numbers dropped, to see that it is unchanged. */
function shape(pj,src,name){var c=pj.compile(src,{}),m=null;if(!c.unit){return null;}
 c.unit.classes.forEach(function(k){k.methods.forEach(function(x){if(k.name==='Main'&&x.name===name){m=x;}});});
 return m?JSON.stringify([m.type,m.params,m.body],function(k,v){return k==='line'||k==='endLine'?undefined:v;}):null;}
var NUM=/^(int|long|short|byte|double|float)$/,BOUND=[0,79,80,89,90,100];
function kind(s){return s<0||s>100?'invalid':BOUND.indexOf(s)>=0?'boundary':'ordinary';}
/* SME-007 (Activity 3): which Output lines each call of the learner's method m reaches. Null when the method cannot be
   singled out (no single declaration found, or the wrapped program does not run); else {ok, one}: ok when the two 10s
   come from two different calls that returned 10, one when at least one call reaches a line. */
function fedBy(x,m){var blankOut=function(s){return s.replace(/[^\n]/g,' ');},
  code=x.src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g,blankOut),
  re=new RegExp('\\b'+m.type+'\\s+'+m.name+'\\s*\\(','g'),hits=[],h;
  while((h=re.exec(code))){hits.push(h.index);}
  if(hits.length!==1||!/^(int|long|double)$/.test(m.type)||!m.params.every(function(p){return /^(int|long|double)$/.test(p);})){return null;}
  var at=hits[0]+code.slice(hits[0]).indexOf(m.name),raw=x.src.slice(0,at)+'pepRaw_'+x.src.slice(at);
  var r=x.pj.run(x.src,{trace:true,maxTrace:4000,maxDepth:1000}),rets=[],open=[];
  (r.trace||[]).forEach(function(ev){var f=ev.frames[ev.frames.length-1];if(!f||f.name!=='Main.'+m.name){return;}
   if(ev.kind==='call'){var c={ret:null};rets.push(c);open.push(c);}else if(ev.kind==='return'&&open.length){open.pop().ret=Number(ev.ret);}});
  var orig=x.got,cover=[[],[]],args=m.params.map(function(p,i){return p+' pepA'+i;}).join(', '),pass=m.params.map(function(p,i){return 'pepA'+i;}).join(', ');
  for(var k=0;k<rets.length&&k<300;k++){
   var mut=raw.replace(/(\bclass\s+Main\b[^{]*\{)/,'$1 static int pepCallK = 0; static '+m.type+' '+m.name+'('+args+') { int pepId = pepCallK++; '+m.type+' pepR = pepRaw_'+m.name+'('+pass+'); if (pepId == '+k+') { return pepR + 1000000; } return pepR; }'),
    mr=x.pj.run(mut,{maxDepth:1000});
   if(!mr||!mr.compiled||mr.exception||mr.stopped){return null;}
   var lines=String(mr.out||'').replace(/\n$/,'').split('\n');
   if(rets[k].ret===10){[0,1].forEach(function(j){if(lines[j]!==orig[j]){cover[j].push(k);}});}}
  var ok=cover[0].some(function(p){return cover[1].some(function(q){return p!==q;});});
  return {ok:ok,one:cover[0].length+cover[1].length>0};}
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
   if(ev.kind==='call'){var c={s:f.vars&&f.vars[0]?+f.vars[0].value:NaN,ret:null};calls.push(c);open.push(c);}
   else if(ev.kind==='return'&&open.length){var c2=open.pop();try{c2.ret=JSON.parse(ev.ret);}catch(e){c2.ret=String(ev.ret);}}});
  if(!calls.length){return C('main')+' does not call '+C('letterGrade')+' yet: call it with a score and print the result.';}
  if(!got.length){return 'The calls run, but nothing is printed: print each result so you can compare it with what you expected.';}
  /* SME-007: a result counts as shown only when the returned value itself reaches Output, not a hand-typed literal next to a
     discarded call. A tagged copy (each of letterGrade's returned strings prefixed with a marker) shows which lines carry it. */
  /* MRS-MP-01, MRE-MP-02: the tag now marks one call at a time (the K-th call's returned string only), so a call counts as
     shown only when its own exact value reaches Output, never through another call's equal value or a typed label. A call
     counts as checked (a self-checking test, such as printing letterGrade(85).equals("B") or ok/FAIL from a helper) when
     tagging its value changes Output and the program compares Strings. A run that cannot be tagged shows nothing. */
  /* FUS-MP-01: no cap on the number of calls. Each call gets its id when it starts (pepId, in call order, as the trace
     numbers it). One run tags every returned string with its own id ("§7§B"), so a call is shown when an Output line
     holds its id with its value. A call that run does not show, and every call of a program that compares Strings
     (whose control flow a tag may change), is then tried alone (only its value tagged), up to SOLO calls; a call
     counts as checked when tagging it alone changes Output and the program compares Strings. Calls cut off by the
     trace limit (no return seen) are left out. FUS-MP-02: a kind is tested only when every call of that kind is shown
     or checked, so a call that no Output line shows always leaves its goal open, never next to "All done.". */
  var TAG='§',SOLO=300,plainSrc=x.src.replace(/\/\/[^\n]*/g,''),compares=/\.(equals|equalsIgnoreCase|compareTo)\s*\(/.test(plainSrc);
  calls=calls.filter(function(c){return c.ret!==null;});
  var tagRun=function(ret){var mut=x.src.replace(/(\bString\s+letterGrade\s*\([^)]*\)\s*\{)/,'$1 int pepId = pepCallK++;').replace(/return(\s*)"(invalid|A|B|C or below)"/g,'return$1'+ret+' + "$2"').replace(/(\bclass\s+Main\b[^{]*\{)/,'$1 static int pepCallK = 0;'),
   mr=x.pj.run(mut,{maxDepth:1000});return mr&&mr.compiled&&!mr.exception&&!mr.stopped?String(mr.out||''):null;};
  var orig=x.r2&&x.r2.res?String(x.r2.res.out||''):got.join('\n');
  var all=tagRun('"'+TAG+'" + pepId + "'+TAG+'"'),allLines=all===null?[]:all.split('\n');
  calls.forEach(function(c,k){c.shown=allLines.some(function(l){return l.indexOf(TAG+k+TAG+c.ret)>=0;});c.checked=false;
   if(k>=SOLO||(c.shown&&!compares)){return;}var o=tagRun('(pepId == '+k+' ? "'+TAG+'" : "")');
   c.shown=o!==null&&o.split('\n').some(function(l){return l.indexOf(TAG+c.ret)>=0;});c.checked=!c.shown&&o!==null&&compares&&o!==orig;});
  ['ordinary','boundary','invalid'].forEach(function(kd){var mine=calls.filter(function(c){return kind(c.s)===kd;});
   g[kd]=mine.length&&mine.every(function(c){return c.shown||c.checked;})?1:0;});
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
  var mn=mainNode(res),cond=false,mul=false;x.pj.walk(mn&&mn.body,function(n){if(n.k==='if'||n.k==='cond'){cond=true;}if(n.k==='bin'&&n.op==='*'){mul=true;}});
  /* A labelled line ("Total: " + lineTotal(5, 2)) shows 10 too: each line needs 10 as a whole number of its own. */
  var ten=function(l){return /(^|[^\d.\-])10(?!\d|\.\d)/.test(l);};
  /* FUE-MP-03, FUS-MP-03: count the calls of the method that ran (from the trace), not the call sites in main, so one
     printed call inside a loop, or a helper such as print(q, p) called twice, counts as two calls. */
  var ran=0;(x.pj.run(x.src,{trace:true,maxTrace:4000,maxDepth:1000}).trace||[]).forEach(function(ev){var f=ev.frames[ev.frames.length-1];if(ev.kind==='call'&&f&&f.name==='Main.'+m.name){ran++;}});
  var shown=g.method&&ran>=2&&!cond&&got.length===2&&ten(got[0])&&ten(got[1]);
  /* SME-007: each printed 10 must come from a call of the method, printed directly or through a local, not a typed 10
     next to a discarded call. As in Activity 2, one call at a time gets its value changed (a wrapper adds 1000000 to
     the K-th call's result only); a call shows on a line when that change reaches the line and the call returned 10.
     The two lines need two different calls. A method the wrapper cannot single out keeps the plain check. */
  var fed=shown?fedBy(x,m):null;
  /* An if or ?: in main repeats the price rule. A * in main is main working out a total itself, unless both 10s are
     shown to come from two different calls, when it only builds the arguments (a loop's int q = 3 + 2 * i). */
  var dup=cond||(mul&&!(fed&&fed.ok));
  g.calls=shown&&!dup&&!(fed&&!fed.ok)?1:0;
  if(!g.method){if(!p||!p.ran){return C(m.name)+' did not run for other quantities and prices (see Output if it stopped). Keep its two number parameters and return the price.';}
   if(vals[1]===8){return 'With quantity 5 and price 2 your method returns 8, but the old code printed 10: a total of exactly 10 is not over 10, so it keeps its full price. A refactor keeps the rule exactly as it was.';}
   if(vals[0]===12){return 'Your method returns 12 for 3 and 4, but the old code printed 10: the 2 off a total over 10 is missing.';}
   if(vals[0]===10&&vals[1]===10){return 'It returns 10 for both pairs here, but for 4 and 4 it returns '+C(String(p.got[3]))+' where the rule gives 14: compute the total from the two parameters, not from the old answers.';}
   return 'Your method returns '+C(String(p.got[0]))+' for 3 and 4 and '+C(String(p.got[1]))+' for 5 and 2; the old code printed 10 and 10.';}
  if(dup){return C('main')+' still works out a total itself: replace each duplicated block with a printed call of '+C(m.name)+'.';}
  if(!ran){return C('main')+' does not call '+C(m.name)+' yet: replace each duplicated block with a printed call of it.';}
  /* FUE-MP-04: one call printed twice gets its own reason. */
  if(ran<2&&got.length===2&&ten(got[0])&&ten(got[1])){return 'Output reads 10 and then 10, but only one call of '+C(m.name)+' ran: call it once for each order, 3 and 4, then 5 and 2, and print each result.';}
  if(fed&&!fed.ok){return 'Output reads 10 and then 10, but '+(fed.one?'only one call of '+C(m.name)+' reaches it':'no call of '+C(m.name)+' reaches it')+': print what each call returns, directly or from a variable that holds it, not a typed number.';}
  if(!g.calls){return 'Output reads '+(got.length?C(got.join(' / ')):'nothing')+'; it should still read 10 and then 10.';}
  return 'Same two results, 10 and 10, and the price rule now lives in one method.';}}}
};})();
