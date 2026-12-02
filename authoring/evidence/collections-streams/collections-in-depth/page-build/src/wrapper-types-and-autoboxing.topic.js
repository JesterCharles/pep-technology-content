/* wrapper-types-and-autoboxing: the guess, and how each editor task's checklist reads a run. */
var TOPIC=(function(){
var WRAP={Integer:1,Long:1,Short:1,Byte:1,Character:1,Double:1,Float:1,Boolean:1};
function isWrap(t){return !!t&&!t.prim&&!t.dims&&WRAP[t.name]===1;}
/* What the program declares: user methods and record components by name (true only when every declaration of that
   name has a wrapper type), names holding a collection of wrappers, and locals declared with a wrapper type or with
   var from a wrapper-valued initializer. */
function wrapCtx(R){var d={ret:{},comp:{},coll:{},names:{},cls:R.program&&R.program.classFile?R.program.classFile.name:''};
  function mark(m,k,ok){m[k]=(m[k]===undefined||m[k])&&ok;}
  function coll(t,name){if(t&&t.args&&t.args.length===1&&isWrap(t.args[0])){d.coll[name]=1;}}
  R.P.walk(R.program,function(n){
    if(n.k==='Method'){mark(d.ret,n.name,isWrap(n.ret));(n.params||[]).forEach(function(p){coll(p.type,p.name);});}
    else if(n.k==='Record'){(n.fields||[]).forEach(function(f){mark(d.comp,f.name,isWrap(f.type));});}
    else if(n.k==='Local'){n.decls.forEach(function(dc){coll(n.type,dc.name);});}});
  R.P.walk(R.program,function(n){
    if(n.k!=='Local'){return;}n.decls.forEach(function(dc){
    if(n.type&&(n.type.name==='Integer'||n.type.name==='Double'||n.type.name==='Long')&&!n.type.dims){d.names[dc.name]=1;}
    else if(n.type&&n.type.name==='var'&&dc.init&&wrapperExpr(dc.init,d)){d.names[dc.name]=1;}});});
  return d;}
/* An expression whose static type is a wrapper object: a collection read, valueOf, a wrapper-typed local, a call to a
   user method that returns a wrapper, a record accessor for a wrapper component, or Collections.max/min of wrappers. */
function wrapperExpr(e,d){
  if(!e){return false;}
  if(e.k==='Paren'){return wrapperExpr(e.e,d);}
  if(e.k==='Call'){
    if((e.name==='get'||e.name==='getOrDefault'||e.name==='getFirst'||e.name==='getLast')&&!!e.obj||e.name==='valueOf'&&e.obj&&e.obj.k==='Name'&&e.obj.name==='Integer'){return true;}
    /* PepJava reads the class name in OrderCheck.q(...) as Practice. */
    if(d.ret[e.name]===true&&(!e.obj||e.obj.k==='Name'&&(e.obj.name===d.cls||e.obj.name==='Practice'))){return true;}
    if(e.obj&&!(e.args||[]).length&&d.comp[e.name]===true&&d.ret[e.name]!==false){return true;}
    return (e.name==='max'||e.name==='min')&&!!e.obj&&e.obj.k==='Name'&&e.obj.name==='Collections'&&!!e.args&&e.args.length===1&&e.args[0].k==='Name'&&!!d.coll[e.args[0].name];}
  if(e.k==='Name'){return !!d.names[e.name];}
  return false;}
/* Every line with an == or != whose two operands are wrapper objects. The practice compiler's own record (patch 17)
   misses helper returns, record accessors and Collections.max/min, so the topic reads the source as well. */
function wrapperEqLines(R){var d=wrapCtx(R),lines={};R.P.walk(R.program,function(n){
  if(n.k==='Bin'&&(n.op==='=='||n.op==='!=')&&wrapperExpr(n.l,d)&&wrapperExpr(n.r,d)){lines[n.line]=1;}});
  return Object.keys(lines).map(Number).sort(function(a,b){return a-b;});}
/* Activity 2: a get or getOrDefault call on the map. */
function mapRead(e,maps){while(e&&e.k==='Paren'){e=e.e;}
  return !!e&&e.k==='Call'&&(e.name==='get'||e.name==='getOrDefault')&&!!e.obj&&e.obj.k==='Name'&&!!maps[e.obj.name];}
/* Activity 2: a + whose two operands are map-derived: a map read, or a local (int, Integer or var) initialised
   directly from one. */
function sumOfCounts(R){var maps={},locals={},hit=false;
  function each(f){R.P.walk(R.program,function(n){if(n.k==='Local'&&n.type&&!n.type.dims){n.decls.forEach(function(dc){f(n.type.name,dc);});}});}
  each(function(t,dc){var i=dc.init;if(/Map$/.test(t)||t==='var'&&i&&i.k==='New'&&i.type&&/Map$/.test(i.type.name)){maps[dc.name]=1;}});
  each(function(t,dc){if((t==='int'||t==='Integer'||t==='var')&&mapRead(dc.init,maps)){locals[dc.name]=1;}});
  function derived(e){while(e&&e.k==='Paren'){e=e.e;}return mapRead(e,maps)||!!e&&e.k==='Name'&&!!locals[e.name];}
  R.P.walk(R.program,function(n){if(n.k==='Bin'&&n.op==='+'&&derived(n.l)&&derived(n.r)){hit=true;}});return hit;}
/* Activities 3 and 4: the first == or != between two wrapper objects, as the practice compiler recorded it when it
   ran (patch 17), or else as the topic finds it in the source. */
function boxedEqLine(R){var b=R.run&&R.run.boxedEq;if(b&&b.length){return b[0];}var w=wrapperEqLines(R);return w.length?w[0]:0;}
/* Activity 2: a wrapper == that the practice compiler ran as a value comparison because it is not in its record. */
function unrecordedEqLine(R){var b=(R.run&&R.run.boxedEq)||[];var w=wrapperEqLines(R).filter(function(l){return b.indexOf(l)<0;});return w.length?w[0]:0;}
/* Activity 4: the local declared on the line that threw, when its type is primitive and it reads a map. */
function primitiveRead(R){var hit=null;R.P.walk(R.program,function(n){
  if(hit||n.k!=='Local'||n.line!==R.threw.line||!n.type||!n.type.prim){return;}
  n.decls.forEach(function(dc){var i=dc.init;if(!hit&&i&&i.k==='Call'&&i.obj&&i.obj.k==='Name'&&i.name==='get'){hit=i.obj.name;}});});return hit;}
var BOXED='<code>==</code> on two <code>Integer</code> objects compares the objects, not the numbers in them. Compare the values with <code>equals</code> or <code>Objects.equals</code>.';
/* Activity 2: the verdict on the stock report run. */
function stockVerdict(R,g){var C=R.C,L=R.out;
   var sum=sumOfCounts(R);
   g.zero=L[0]==='tape=0'?1:0;
   g.total=g.zero&&L[1]==='total=40'&&L.length===2&&!R.threw&&sum?1:0;
   if(R.threw&&R.threw.cls==='NullPointerException'){return 'It throws '+C('NullPointerException')+' on line '+R.threw.line+': '+C('get')+' returned '+C('null')+' for '+C('tape')+', and using it as an '+C('int')+' unboxes '+C('null')+'. Read it with a default of '+C('0')+'.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L[0]==='tape=null'){return C('tape')+' prints as '+C('null')+': the variable holds no number. Read it with a default of '+C('0')+' so it prints '+C('tape=0')+'.';}
   if(!g.zero){return 'The first line reads '+C(L[0]||'nothing')+'. It should read '+C('tape=0')+'.';}
   if(L.length<2){return C('tape')+' reads 0 now. Add the last line: '+C('total=')+' and the sum of the two map reads, for '+C('ink')+' and for '+C('tape')+'.';}
   if(L[1]==='total=400'&&L.length===2){return 'The last line reads '+C('total=400')+': Java joined the numbers as text. Put the sum in parentheses so it adds first.';}
   if(L[1]!=='total=40'||L.length!==2){return 'The last line reads '+C(L[L.length-1])+'. It should be '+C('total=40')+', with nothing after it. Change the line that prints it so it prints exactly that.';}
   if(!sum){return 'The total prints 40, but it adds a value that is already an '+C('int')+'. Add the two map reads themselves, so both '+C('Integer')+' values unbox for the sum.';}
   return C('tape')+' reads 0 with no exception, and the total unboxes the two '+C('Integer')+' reads and adds them as '+C('int')+' values.';}
return {
guess:{correct:'f',
 why:{
 f:'<code>==</code> on two <code>Integer</code> objects asks whether they are the same object. Java promises the same object only for boxed values from -128 to 127, and promises neither result for 1000. The two boxes are usually different objects, and OpenJDK 25 prints <code>false</code>.',
 t:'Both hold 1000, but <code>==</code> compares the two <code>Integer</code> objects, not the numbers in them. <code>equals</code> compares the numbers.',
 ce:'<code>==</code> between two <code>Integer</code> references compiles: it compares the references.',
 npe:'Both elements exist, so nothing is <code>null</code> and nothing fails to unbox.'}},
code:{
 2:{file:'StockReport.java',cls:'StockReport',goals:['zero','total'],
  check:function(R,g){var eq=unrecordedEqLine(R),m=stockVerdict(R,g);
   return eq?m+' Line '+eq+' compares two <code>Integer</code> objects with <code>==</code>: real Java compares the objects and usually prints <code>false</code> outside -128 to 127, so that line of the output can differ here.':m;}},
 3:{file:'OrderCheck.java',cls:'OrderCheck',goals:['value','count'],boxedEqFails:BOXED+' Real Java usually gives <code>false</code> here even when the two quantities are equal.',
  check:function(R,g){var C=R.C,L=R.out,want=['0: true','1: true','2: false'];
   var lines=want.every(function(w,i){return L[i]===w;});
   var bx=boxedEqLine(R);
   g.value=lines&&!bx&&!R.threw?1:0;
   g.count=lines&&L[3]==='matches=2'&&L.length===4?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!lines){return 'The pairs print as '+C(L.slice(0,3).join(' / ')||'nothing')+'. They should print '+C(want.join(' / '))+', one per line.';}
   if(bx){return 'Line '+bx+': '+BOXED+' The output matches only because these quantities are small, and Java reuses the boxes for -128 to 127.'+(L[3]==='matches=2'?'':' Then count the matches.');}
   if(!g.count){return 'Each pair is compared by value. The last line reads '+C(L[3]||'nothing')+(L.length>4?' and more follows':'')+'; it should be '+C('matches=2')+': add one only when the pair is the same.';}
   return 'Every pair is compared by value, and two of the three match.';}},
 4:{file:'Audit.java',cls:'Audit',goals:['zero','value','lines'],boxedEqFails:BOXED+' With counts above 127, real Java usually says <code>recount</code> for matching counts.',
  check:function(R,g){var C=R.C,L=R.out,want=['ink: 40 of 40, ok','pen: 9 of 12, recount','tape: 0 of 5, recount'];
   var tape=L.filter(function(x){return /^tape/.test(x);})[0];
   var bx=boxedEqLine(R);
   g.zero=!R.threw&&!!tape&&/^tape: 0 of 5/.test(tape)?1:0;
   g.lines=g.zero&&L.join('\n')===want.join('\n')?1:0;
   g.value=g.lines&&!bx?1:0;
   if(R.threw&&R.threw.cls==='NullPointerException'){var pm=primitiveRead(R);
     if(pm){return 'It throws '+C('NullPointerException')+' on line '+R.threw.line+': '+C(pm+'.get')+' returned '+C('null')+' for '+C('tape')+', and unboxing it threw. Read it with a default of '+C('0')+'.';}
     return 'It throws '+C('NullPointerException')+' on line '+R.threw.line+': '+C('tape')+' was not counted, so '+C('got')+' is '+C('null')+'. Read it with a default of '+C('0')+'.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!L.length){return 'Nothing printed yet. Print one line per item, as shown in the task.';}
   if(tape&&/null/.test(tape)){return C('tape')+' prints '+C('null')+' for its count. An item that was not counted should read as '+C('0')+'.';}
   if(!g.lines){var i=0;while(i<want.length&&L[i]===want[i]){i++;}
     return 'Line '+(i+1)+' reads '+C(L[i]||'nothing')+'. It should read '+C(want[i]||'nothing more')+'.';}
   if(bx){return 'The output matches, but line '+bx+' decides the verdict with '+C('==')+'. '+BOXED+' It works here only because 40 is small enough for Java to reuse its box.';}
   return 'Every item reads a number, the verdicts compare values, and the audit prints as shown.';}}
}};
})();
