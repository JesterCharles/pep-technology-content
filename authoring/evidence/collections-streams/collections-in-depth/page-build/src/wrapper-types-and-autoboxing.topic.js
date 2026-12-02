/* wrapper-types-and-autoboxing: the guess, and how each editor task's checklist reads a run. */
var TOPIC=(function(){
/* Locals declared with a wrapper type, or with var from a wrapper-valued initializer. */
function wrapperNames(R){var names={};R.P.walk(R.program,function(n){
  if(n.k!=='Local'){return;}n.decls.forEach(function(dc){
    if(n.type&&(n.type.name==='Integer'||n.type.name==='Double'||n.type.name==='Long')&&!n.type.dims){names[dc.name]=1;}
    else if(n.type&&n.type.name==='var'&&dc.init&&wrapperExpr(dc.init,{})){names[dc.name]=1;}});});return names;}
/* An expression whose static type is a wrapper object: a collection read, valueOf, or a wrapper-typed local. */
function wrapperExpr(e,names){
  if(!e){return false;}
  if(e.k==='Paren'){return wrapperExpr(e.e||e.expr||e.inner,names);}
  if(e.k==='Call'){return (e.name==='get'||e.name==='getOrDefault'||e.name==='getFirst'||e.name==='getLast')&&!!e.obj||e.name==='valueOf'&&e.obj&&e.obj.k==='Name'&&e.obj.name==='Integer';}
  if(e.k==='Name'){return !!names[e.name];}
  return false;}
/* Activity 2: a + whose two operands are Integer values (map reads or Integer locals), so the sum unboxes both. */
function sumOfReads(R){var names=wrapperNames(R),hit=false;R.P.walk(R.program,function(n){
  if(n.k==='Bin'&&n.op==='+'&&wrapperExpr(n.l,names)&&wrapperExpr(n.r,names)){hit=true;}});return hit;}
/* Activities 3 and 4: the practice compiler records each == or != it ran between two wrapper objects (patch 17). */
function boxedEqLine(R){var b=R.run&&R.run.boxedEq;return b&&b.length?b[0]:0;}
/* Activity 4: the local declared on the line that threw, when its type is primitive and it reads a map. */
function primitiveRead(R){var hit=null;R.P.walk(R.program,function(n){
  if(hit||n.k!=='Local'||n.line!==R.threw.line||!n.type||!n.type.prim){return;}
  n.decls.forEach(function(dc){var i=dc.init;if(!hit&&i&&i.k==='Call'&&i.obj&&i.obj.k==='Name'&&i.name==='get'){hit=i.obj.name;}});});return hit;}
var BOXED='<code>==</code> on two <code>Integer</code> objects compares the objects, not the numbers in them. Compare the values with <code>equals</code> or <code>Objects.equals</code>.';
return {
guess:{correct:'f',
 why:{
 f:'<code>==</code> on two <code>Integer</code> objects asks whether they are the same object. Java promises the same object only for boxed values from -128 to 127, and promises neither result for 1000. The two boxes are usually different objects, and OpenJDK 25 prints <code>false</code>.',
 t:'Both hold 1000, but <code>==</code> compares the two <code>Integer</code> objects, not the numbers in them. <code>equals</code> compares the numbers.',
 ce:'<code>==</code> between two <code>Integer</code> references compiles: it compares the references.',
 npe:'Both elements exist, so nothing is <code>null</code> and nothing fails to unbox.'}},
code:{
 2:{file:'StockReport.java',cls:'StockReport',goals:['zero','total'],
  check:function(R,g){var C=R.C,L=R.out;
   var sum=sumOfReads(R);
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
   return C('tape')+' reads 0 with no exception, and the total unboxes the two '+C('Integer')+' reads and adds them as '+C('int')+' values.';}},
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
