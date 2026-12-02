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
/* == or != between two wrapper objects: an identity comparison. */
function identityCompare(R){var names=wrapperNames(R),hit=false;R.P.walk(R.program,function(n){
  if(n.k==='Bin'&&(n.op==='=='||n.op==='!=')&&wrapperExpr(n.l,names)&&wrapperExpr(n.r,names)){hit=true;}});return hit;}
return {
guess:{correct:'f',
 why:{
 f:'<code>==</code> on two <code>Integer</code> objects asks whether they are the same object. Java promises the same object only for boxed values from -128 to 127. 1000 is outside that range, so the two boxes are usually different objects, and OpenJDK 25 prints <code>false</code>.',
 t:'Both hold 1000, but <code>==</code> compares the two <code>Integer</code> objects, not the numbers in them. <code>equals</code> compares the numbers.',
 ce:'<code>==</code> between two <code>Integer</code> references compiles: it compares the references.',
 npe:'Both elements exist, so nothing is <code>null</code> and nothing fails to unbox.'}},
code:{
 2:{file:'StockReport.java',cls:'StockReport',goals:['zero','total'],
  check:function(R,g){var C=R.C,L=R.out;
   g.zero=L[0]==='tape=0'?1:0;
   g.total=g.zero&&L[1]==='total=40'&&L.length===2&&!R.threw?1:0;
   if(R.threw&&R.threw.cls==='NullPointerException'){return 'It throws '+C('NullPointerException')+' on line '+R.threw.line+': '+C('get')+' returned '+C('null')+' for '+C('tape')+', and using it as an '+C('int')+' unboxes '+C('null')+'. Read it with a default of '+C('0')+'.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L[0]==='tape=null'){return C('tape')+' prints as '+C('null')+': the variable holds no number. Read it with a default of '+C('0')+' so it prints '+C('tape=0')+'.';}
   if(!g.zero){return 'The first line reads '+C(L[0]||'nothing')+'. It should read '+C('tape=0')+'.';}
   if(L.length<2){return C('tape')+' reads 0 now. Add the last line: '+C('ink')+' and '+C('tape')+' added up, as '+C('total=40')+'.';}
   if(!g.total){return 'The last line reads '+C(L[L.length-1])+'. It should be '+C('total=40')+', with nothing after it.';}
   return C('tape')+' reads 0 with no exception, and the total adds both counts.';}},
 3:{file:'OrderCheck.java',cls:'OrderCheck',goals:['value','count'],
  check:function(R,g){var C=R.C,L=R.out,want=['0: true','1: true','2: false'];
   var lines=want.every(function(w,i){return L[i]===w;});
   var ident=identityCompare(R);
   g.value=lines&&!ident&&!R.threw?1:0;
   g.count=lines&&L[3]==='matches=2'&&L.length===4?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!lines){return 'The pairs print as '+C(L.slice(0,3).join(' / ')||'nothing')+'. They should print '+C(want.join(' / '))+', one per line.';}
   if(ident){return 'The output matches, but only because these quantities are small: Java reuses the boxes for -128 to 127. '+C('==')+' still compares two '+C('Integer')+' objects, so with a quantity of 1000 it would usually say '+C('false')+'. Compare the values.'+(L[3]==='matches=2'?'':' Then count the matches.');}
   if(!g.count){return 'Each pair is compared by value. The last line reads '+C(L[3]||'nothing')+(L.length>4?' and more follows':'')+'; it should be '+C('matches=2')+': add one only when the pair is the same.';}
   return 'Every pair is compared by value, and two of the three match.';}},
 4:{file:'Audit.java',cls:'Audit',goals:['zero','value','lines'],
  check:function(R,g){var C=R.C,L=R.out,want=['ink: 40 of 40, ok','pen: 9 of 12, recount','tape: 0 of 5, recount'];
   var tape=L.filter(function(x){return /^tape/.test(x);})[0];
   var ident=identityCompare(R);
   g.zero=!R.threw&&!!tape&&/^tape: 0 of 5/.test(tape)?1:0;
   g.lines=g.zero&&L.join('\n')===want.join('\n')?1:0;
   g.value=g.lines&&!ident?1:0;
   if(R.threw&&R.threw.cls==='NullPointerException'){return 'It throws '+C('NullPointerException')+' on line '+R.threw.line+': '+C('tape')+' was not counted, so '+C('got')+' is '+C('null')+'. Read it with a default of '+C('0')+'.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!L.length){return 'Nothing printed yet. Print one line per item, as shown in the task.';}
   if(tape&&/null/.test(tape)){return C('tape')+' prints '+C('null')+' for its count. An item that was not counted should read as '+C('0')+'.';}
   if(!g.lines){var i=0;while(i<want.length&&L[i]===want[i]){i++;}
     return 'Line '+(i+1)+' reads '+C(L[i]||'nothing')+'. It should read '+C(want[i]||'nothing more')+'.';}
   if(ident){return 'The output matches, but the verdict uses '+C('==')+' on two '+C('Integer')+' objects. It works here only because 40 is small enough for Java to reuse its box; with real counts above 127 it would say '+C('recount')+' for matching counts. Compare the values.';}
   return 'Every item reads a number, the verdicts compare values, and the audit prints as shown.';}}
}};
})();
