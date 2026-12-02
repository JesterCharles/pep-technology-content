/* big-o-basics: the guess, two choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   PORT NOTE. The hasRepeat checker below is carried over from the page before the re-author (main f74decd9). Deviations, each
   marked PORT DEVIATION where it sits, with E7 before/after in notes e7-logs/big-o-basics.ported-l1.txt:
   1. nf-edu-bigo-01 / nf-sme-bigo-05: main's blanket rejection of any collection constructor with an argument is removed, so
      new HashSet<>(nums) reaches the parser and sizeOf() costs the copy (O(n) for a hash set). Both copy forms now pass; a
      size argument such as new HashSet<>(nums.size()) stays unsupported with its own message, not "copy constructor".
   2. nf-edu-bigo-05: if ... else ... is parsed and run; an if/else whose branches both end in return counts as the final return.
   3. nf-edu-bigo-05 (wrapper): final on a local or loop variable is removed before parsing (same line numbers).
   4. nf-sme-bigo-06 / nf-edu-bigo-06 (wrapper, wording only): identifiers in the learner messages are in code font, and the
      O(n log n) miss says "one pass, but each tree lookup costs log n" instead of "not one pass".
   5. nf-sme-bigo-01: main's "Rewritten version complexity" input is removed, because on this algorithm it repeats GIFT
      "o3 - finding a repeated value"; the runner always passes 'O(n)', so bigCheck's unassessed (nothing stated) and
      stated-class-mismatch branches are intentionally unreachable. Code verdicts are unchanged by this.
   6. nf-l1-edu-bigo-01 (wrapper, wording only): the O(n²) miss ends "that is O(n²)." instead of "that is O(n²), not one
      pass.", because a list-based one-pass rewrite is one pass; the next sentence names the loop inside a loop. Verdicts are
      unchanged (E7 before/after in notes e7-logs/big-o-basics.ported-l2-before.txt and .ported-l2.txt). */
/* tokenizer shared by the bounded checkers: identifiers, numbers, strings, two-char operators, single symbols; line numbers kept */
function edLex(src){var t=[],re=/[ \t\r]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|==|!=|<=|>=|&&|\|\||\+\+|\+=|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}

/* Big-O practice editor: a bounded interpreter for one method hasRepeat(List<Integer> nums), run on visible lists.
   It accepts a small statement subset (loops over nums, if/return, set or list declarations, add and contains calls,
   one size comparison) and counts work: a hash lookup costs 1, a tree lookup log n, list.contains the list's size. */
var BIG_STARTER='// One pass over nums with a hash lookup: compare hasRepeatSlow above.\nstatic boolean hasRepeat(List<Integer> nums) {\n    return false; // replace this line\n}';
var BIG_TESTS=[[[3,1,4,1],true],[[2,7,1,8],false],[[],false],[[5,5],true],[[9],false],[[6,2,9,4,2],true]];
function bigCheck(src,stated){
  var Tk=edLex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?Tk[i].line:(Tk.length?Tk[Tk.length-1].line:1);}
  function Lim(m){var e=new Error(m);e.limit=true;e.line=ln();return e;}
  function Err(m){var e=new Error(m);e.line=ln();return e;}
  function eat(v){if(pk()===v){i++;return;}throw Lim("expected '"+v+"'");}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw Lim('expected an identifier');i++;return v;}
  var JAVA_WORD={true:1,false:1,null:1,class:1,interface:1,record:1,enum:1,extends:1,super:1,new:1,this:1,return:1,if:1,else:1,for:1,while:1,do:1,switch:1,case:1,default:1,break:1,continue:1,try:1,catch:1,finally:1,throw:1,throws:1,public:1,private:1,protected:1,static:1,final:1,abstract:1,void:1,boolean:1,byte:1,short:1,int:1,long:1,float:1,double:1,char:1,var:1,instanceof:1,package:1,import:1,assert:1,goto:1,const:1,synchronized:1,native:1,transient:1,volatile:1,strictfp:1,_:1};
  var usedHashCopy=false,vars={},blockDepth=0,KINDS={HashSet:'hash',LinkedHashSet:'hash',TreeSet:'tree',ArrayList:'list'};
  function unknownVar(v){if(!JAVA_WORD[v]&&v!=='nums'&&!(v in vars)&&pk()!=='.'&&pk()!=='(')throw Err('cannot find symbol: variable '+v);throw Lim('this Java form is not supported in this practice editor');}
  function requireScalar(v,m){if(!(v in vars))unknownVar(v);if(vars[v].coll)throw Lim(m);}
  function bindLoop(v,k){if(v==='nums'||v in vars)throw Lim('redeclared loop variables are not supported in this practice editor');vars[v]={k:k};}
  function expr(){ /* an element: a loop variable, or nums.get(index) */
    if(pk()==='nums'&&pk(1)==='.'&&pk(2)==='get'){i+=3;eat('(');var ix=ident();requireScalar(ix,'nums.get requires an in-scope integer expression');eat(')');return {k:'get',ix:ix};}
    var v=ident();if(!(v in vars)||vars[v].k!=='elem'&&vars[v].k!=='index')unknownVar(v);
    return {k:'var',n:v};}
  function sizeOf(){ /* nums.size(), name.size() or new HashSet<>(nums).size() */
    if(pk()==='new'){i++;var t=ident();if(!KINDS[t])throw Lim('only HashSet, LinkedHashSet, TreeSet or ArrayList belong here');eat('<');if(pk()==='Integer')i++;eat('>');eat('(');copyArg();eat('nums');eat(')');eat('.');eat('size');eat('(');eat(')');if(KINDS[t]==='hash')usedHashCopy=true;return {k:'copySize',kind:KINDS[t]};}
    var n=ident();eat('.');if(pk()!=='size')throw Lim('this practice editor runs add, contains and size calls only');eat('size');eat('(');eat(')');if(n==='nums')return {k:'numsSize'};if(!vars[n]||!vars[n].coll)throw Lim('this Java form is not supported in this practice editor');return {k:'collSize',n:n};}
  /* PORT DEVIATION nf-sme-bigo-05: a constructor argument other than nums gets its own not-supported message. */
  function copyArg(){if(pk()===')'||pk()==='nums'&&pk(1)===')')return;
    if(/^\d/.test(pk())||pk()==='nums'&&pk(1)==='.')throw Lim('set constructors with a size argument are not supported here');
    throw Lim('only nums can be copied into a new collection in this practice editor');}
  function cond(){var neg=false;if(pk()==='!'){i++;neg=true;}
    if(/^[A-Za-z_$]/.test(pk())&&pk(1)==='.'&&(pk(2)==='add'||pk(2)==='contains')){var n=ident();if(!vars[n]||!vars[n].coll)throw Lim('this Java form is not supported in this practice editor');i++;var op=ident();eat('(');var e=expr();eat(')');return {k:'call',n:n,op:op,e:e,neg:neg};}
    if(neg)throw Lim('negate only an add or contains call here');
    if(pk()==='nums'&&pk(1)==='.'&&pk(2)==='get'||(/^[A-Za-z_$]/.test(pk())&&(pk(1)==='.'&&pk(2)==='equals'||pk(1)==='=='))){
      var a=expr();if(pk()==='=='){i++;return {k:'eq',a:a,b:expr()};}eat('.');eat('equals');eat('(');var b=expr();eat(')');return {k:'eq',a:a,b:b};}
    var s1=sizeOf(),op2=pk();if(op2!=='!='&&op2!=='<'&&op2!=='==')throw Lim('compare the sizes with != or <');i++;var s2=sizeOf();return {k:'sizes',a:s1,op:op2,b:s2};}
  function block(){blockDepth++;try{if(pk()==='{'){i++;var out=[];while(pk()!=='}'){if(i>=Tk.length)throw Lim("expected '}'");var s=stmt();out.push(s);if(s.k==='ret'&&pk()!=='}')throw Err('unreachable statement');}i++;return out;}return [stmt()];}finally{blockDepth--;}}
  function stmt(){var line=ln(),w=pk();
    if(w==='for'){i++;eat('(');
      if(pk()==='int'&&pk(2)==='='){i++;var iv=ident();if(iv==='nums'||iv in vars)throw Lim('redeclared loop variables are not supported in this practice editor');eat('=');var start;if(pk()==='0'){i++;start={k:'zero'};}else{var from=ident();if(from===iv)throw Lim('a loop index that starts from itself is not supported in this practice editor');requireScalar(from,'a nested loop must start from an in-scope integer expression');eat('+');eat('1');start={k:'after',v:from};}
        eat(';');if(ident()!==iv)throw Lim('loop over nums with one index');eat('<');eat('nums');eat('.');eat('size');eat('(');eat(')');eat(';');if(ident()!==iv)throw Lim('loop over nums with one index');eat('++');eat(')');
        bindLoop(iv,'index');var ib=block();delete vars[iv];return {k:'fori',v:iv,start:start,body:ib,line:line};}
      if(pk()==='int'||pk()==='Integer'||pk()==='var')i++;else throw Lim('loop over the elements of nums');var ev=ident();eat(':');eat('nums');eat(')');bindLoop(ev,'elem');var eb=block();delete vars[ev];return {k:'each',v:ev,body:eb,line:line};}
    if(w==='if'){i++;eat('(');var c=cond();eat(')');var ib2=block();
      /* PORT DEVIATION nf-edu-bigo-05: an else branch. */
      var els=null;if(pk()==='else'){i++;els=block();}
      return {k:'if',c:c,body:ib2,els:els,line:line};}
    if(w==='return'){i++;var r;if(pk()==='true'||pk()==='false'){r={k:'lit',v:pk()==='true'};i++;}else r={k:'cond',c:cond()};eat(';');return {k:'ret',r:r,line:line};}
    if(['Set','HashSet','LinkedHashSet','TreeSet','List','ArrayList','var'].indexOf(w)>=0){i++;if(pk()==='<'){i++;eat('Integer');eat('>');}var n=ident();if(blockDepth>1)throw Lim('collection declarations inside a loop or if are not supported in this practice editor');if(n==='nums'||n in vars)throw Lim('redeclared variables are not supported in this practice editor');eat('=');eat('new');var t=ident();if(!KINDS[t])throw Lim('create a HashSet, LinkedHashSet, TreeSet or ArrayList');
      eat('<');if(pk()==='Integer')i++;eat('>');eat('(');var copy=false;copyArg();if(pk()==='nums'){i++;copy=true;}eat(')');eat(';');vars[n]={k:'coll',coll:true,kind:KINDS[t]};return {k:'decl',n:n,kind:KINDS[t],copy:copy,line:line};}
    if(/^[A-Za-z_$]/.test(w)&&pk(1)==='.'&&pk(2)==='add'){var cn=ident();if(!vars[cn]||!vars[cn].coll)throw Lim('this Java form is not supported in this practice editor');i+=2;eat('(');var e=expr();eat(')');eat(';');return {k:'add',n:cn,e:e,line:line};}
    throw Lim('this practice editor runs loops over nums, if, return, one set or list, and add or contains calls');}
  var prog;
  try{
    /* PORT DEVIATION nf-edu-bigo-01: main's blanket copy-constructor rejection was here. */
    while(pk()==='public'||pk()==='private')i++;
    eat('static');eat('boolean');if(ident()!=='hasRepeat')throw Lim('write the method hasRepeat');eat('(');eat('List');eat('<');eat('Integer');eat('>');if(ident()!=='nums')throw Lim('keep the parameter name nums');eat(')');
    prog=block();if(i<Tk.length)throw Lim('only the method hasRepeat belongs here');
    /* PORT DEVIATION nf-edu-bigo-05: an if/else whose branches both end in return also ends the method. */
    var ends=function(b){var z=b&&b[b.length-1];return !!z&&(z.k==='ret'||z.k==='if'&&!!z.els&&ends(z.body)&&ends(z.els));};
    if(!prog.length||!ends(prog))throw Err('missing return statement');
  }catch(e){if(!(e instanceof Error))throw e;
    if(!e.limit)return {problems:[{kind:'error',file:'Repeats.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};
    return {problems:[{kind:'limit',file:'Repeats.java',line:e.line,msg:'not supported in this practice editor: '+e.message}],status:'1 problem: outside what this practice editor runs',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded Java subset. Read the Not supported problem under the editor.'}]};}
  /* interpreter with a work counter */
  function run(nums){var env={},cost=0,RET={};
    function val(e){return e.k==='get'?nums[env[e.ix]]:env[e.n];}
    function lookup(c,x){var C=env[c];if(C.kind==='list'){cost+=C.items.length;return C.items.indexOf(x)>=0;}cost+=C.kind==='tree'?Math.max(1,Math.ceil(Math.log2(C.items.length+1))):1;return C.has[x]===true;}
    function insert(c,x){var C=env[c];if(C.kind==='list'){cost+=1;C.items.push(x);return true;}var had=lookup(c,x);if(!had){C.has[x]=true;C.items.push(x);}return !had;}
    function size(s){if(s.k==='numsSize')return nums.length;if(s.k==='collSize')return env[s.n].items.length;var seen={},k=0;nums.forEach(function(x){cost+=s.kind==='list'?1:(s.kind==='tree'?Math.max(1,Math.ceil(Math.log2(k+1))):1);if(s.kind==='list'||!seen[x]){seen[x]=true;k++;}});return s.kind==='list'?nums.length:k;}
    function test(c){if(c.k==='call'){var r=c.op==='add'?insert(c.n,val(c.e)):lookup(c.n,val(c.e));return c.neg?!r:r;}
      if(c.k==='eq'){cost+=1;return val(c.a)===val(c.b);}
      var a=size(c.a),b=size(c.b);return c.op==='!='?a!==b:(c.op==='<'?a<b:a===b);}
    function exec(list){for(var k=0;k<list.length;k++){var s=list[k];
      if(s.k==='decl'){env[s.n]={kind:s.kind,items:[],has:{}};if(s.copy)nums.forEach(function(x){insert(s.n,x);});}
      else if(s.k==='add')insert(s.n,val(s.e));
      else if(s.k==='if'){if(test(s.c))exec(s.body);else if(s.els)exec(s.els);}
      else if(s.k==='ret')throw {ret:s.r.k==='lit'?s.r.v:test(s.r.c),tag:RET};
      else if(s.k==='each'){for(var j=0;j<nums.length;j++){env[s.v]=nums[j];exec(s.body);}}
      else if(s.k==='fori'){for(var j2=s.start.k==='zero'?0:env[s.start.v]+1;j2<nums.length;j2++){env[s.v]=j2;exec(s.body);}}}}
    try{exec(prog);}catch(x){if(x&&x.tag===RET)return {ret:x.ret,cost:cost};throw x;}
    return {missing:true,cost:cost};}
  var fails=[],lines=[];
  for(var t=0;t<BIG_TESTS.length;t++){var r=run(BIG_TESTS[t][0].slice());
    if(r.missing)return {problems:[{kind:'error',file:'Repeats.java',line:Tk.length?Tk[Tk.length-1].line:1,msg:'error: missing return statement'}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,msg:[{c:'verdict info',s:'Not assessed: a path through hasRepeat ends without a return.'}]};
    lines.push('hasRepeat(['+BIG_TESTS[t][0].join(', ')+']) = '+r.ret+(r.ret===BIG_TESTS[t][1]?'':'   expected '+BIG_TESTS[t][1]));
    if(r.ret!==BIG_TESTS[t][1])fails.push(BIG_TESTS[t]);}
  var big=function(n){var a=[];for(var k=0;k<n;k++)a.push(k*7+3);return a;};
  var c1=run(big(1000)).cost,c2=run(big(2000)).cost,ratio=c1?c2/c1:0;
  var cls=ratio<=2.1?'O(n)':(ratio<=2.6?'O(n log n)':'O(n²)');
  var usesHash=Object.keys(vars).some(function(n){return vars[n].kind==='hash';})||usedHashCopy;
  lines.push('Work for 1,000 distinct values: '+c1+' steps; for 2,000: '+c2+' steps ('+ratio.toFixed(1)+' times).');
  var norm=function(x){return String(x||'').toLowerCase().replace(/\s+/g,'').replace(/expected$/,'').replace(/\^2|²/g,'2');};
  var said=norm(stated),out=lines.join('\n');
  if(!said)return {problems:[],status:'Not assessed: state the rewritten complexity',output:out,unassessed:true,msg:[{c:'verdict info',s:'Not assessed: state the rewritten version’s complexity before running. The nested version’s class was recorded in Activity 3.'}]};
  var claimN=said==='o(n)';
  if(fails.length)return {problems:[],status:'Ran: '+fails.length+' of '+BIG_TESTS.length+' lists give the wrong answer',output:out,
    msg:[{c:'verdict no',s:'Wrong answer for '+fails.map(function(f){return '['+f[0].join(', ')+']';}).join(' and ')+'.'},{s:'hasRepeat must return true exactly when some value appears twice. Read the Output tab for each list.'}]};
  if(cls!=='O(n)'||!usesHash)return {problems:[],status:'Ran: right answers, but the work grows as '+cls,output:out,
    msg:[{c:'verdict no',s:'Right answers, but doubling n multiplied the work by '+ratio.toFixed(1)+': that is '+cls+', not one pass.'},{s:cls==='O(n²)'?'A loop inside a loop, or contains on a list inside a loop, compares every pair. Keep the values you have seen in a set with constant-time lookups.':'A tree lookup costs log n each time. A hash set answers each lookup in constant time, if hash codes spread well.'}]};
  if(!claimN)return {problems:[],status:'Ran: behavior is right; revisit the stated growth class',output:out,
    msg:[{c:'verdict no',s:'The behavior and measured work are ready, but the rewritten complexity statement does not match the observed growth.'},{s:'Doubling n doubled the rewritten work. Which growth class has that pattern?'}]};
  return {problems:[],status:'Ran: right answers, linear work, both complexities stated',output:out,ok:true,msg:[{c:'verdict info',s:'Every list gives the right answer, and doubling n doubled the rewritten work.'}],done:'You stated the nested and rewritten growth classes and replaced repeated scans with one expected-constant-time hash lookup per value.'};}

/* PORT DEVIATION nf-sme-bigo-06 / nf-edu-bigo-06 / nf-l1-edu-bigo-01: string edits to bigCheck's learner messages (code font,
   tree wording, the O(n²) wording). */
function portWording(s){
  var t=/^Right answers, but doubling n multiplied the work by ([\d.]+): that is O\(n log n\), not one pass\.$/.exec(s);
  if(t){return 'Right answers, but doubling n multiplied the work by '+t[1]+': that is O(n log n): one pass, but each tree lookup costs log n.';}
  /* PORT DEVIATION nf-l1-edu-bigo-01: wording only, drop ", not one pass" from the O(n²) miss. */
  var q=/^Right answers, but doubling n multiplied the work by ([\d.]+): that is O\(n²\), not one pass\.$/.exec(s);
  if(q){return 'Right answers, but doubling n multiplied the work by '+q[1]+': that is O(n²).';}
  return s.replace(/^Wrong answer for (.*)\.$/,function(_,l){return 'Wrong answer for '+l.replace(/\[[^\]]*\]/g,function(x){return '`'+x+'`';})+'.';})
    .replace('hasRepeat must return true exactly','`hasRepeat` must return `true` exactly')
    .replace('a path through hasRepeat ends','a path through `hasRepeat` ends')
    .replace('or contains on a list inside a loop','or `contains` on a list inside a loop');}
var TOPIC={
guess:{correct:'4',
 why:{
 '4':'Comparing every ID with every other ID is about n × n comparisons. Double n and the work is (2n) × (2n) = 4n², so it takes about four times as long.',
 '1':'The loops run over the IDs, so more IDs mean more work, not the same time.',
 '2':'Doubling the time is what one loop over the IDs would do. Two nested loops grow faster than that.',
 '20':'Doubling n multiplies quadratic work by 4, not by 20.'}},
choice:{
 2:{correct:'idx',
  why:{
  idx:'To find <code>code</code>, <code>indexOf</code> compares it with the elements of <code>names</code> one by one, like <code>contains</code>: linear, O(n), so each pass grows with the list.',
  hm:'The key&#39;s hash code tells <code>stock</code> where to look, so <code>get</code> on a <code>HashMap</code> is constant time, O(1), however many entries <code>stock</code> holds.',
  alget:'An index points straight at one slot, so <code>names.get(0)</code> on an <code>ArrayList</code> is constant time, O(1).',
  none:'One of the three has to search: <code>names.indexOf(code)</code> checks the elements one by one, which is linear, O(n).'},
  nudge:{hm:'Does <code>stock.get(code)</code> look through the map, or does the key&#39;s hash code tell it where to look?',alget:'Does <code>names.get(0)</code> look at more slots when <code>names</code> grows, or always the same one?',none:'Take each call in turn: does it go to one place, or does it have to look through elements until it finds a match?'}},
 3:{correct:'nlog',
  why:{
  nlog:'A little more than doubling at every step (10, 22, 48 ms, about 2.2 times each) is the pattern of O(n log n), such as sorting.',
  n:'Exact doubling (10, 20, 40 ms) is O(n); here every step is a little more than double.',
  n2:'Multiplying by 4 (10, 40, 160 ms) is O(n²); here each step is only about 2.2 times.',
  c:'A flat time is O(1); here the time grows with n.'},
  nudge:{n:'Divide 22 by 10, then 48 by 22. Is each exactly 2?',n2:'Divide 22 by 10. Is that 4?',c:'Does the time stay the same as n grows?'}}},
code:{
 4:{file:'Repeats.java',cls:'Repeats',goals:['linear','right'],limit:2,
  runner:function(src){
   /* PORT DEVIATION nf-edu-bigo-05: drop final on locals and loop variables; spaces only, so line numbers stay. */
   src=src.replace(/\bfinal[ \t]+(?=(?:Set|HashSet|LinkedHashSet|TreeSet|List|ArrayList|var|int|Integer)\b)/g,'');
   var r=bigCheck(src,'O(n)');if(r.status){r.status=r.status.replace(', both complexities stated','');}
   if(r.msg){r.msg.forEach(function(m){m.s=portWording(m.s);});}
   return r;},
  goalsFrom:function(r,g){var ran=r.output!=null&&!r.unassessed&&!r.unsupported;
   g.right=ran&&!/give the wrong answer/.test(r.status||'')?1:0;
   g.linear=r.ok||/behavior is right/.test(r.status||'')?1:0;}}}
};
