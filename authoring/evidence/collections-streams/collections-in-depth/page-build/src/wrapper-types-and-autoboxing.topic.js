/* wrapper-types-and-autoboxing: the guess, and how each editor task's checklist reads a run. */
var TOPIC=(function(){
var WRAP={Integer:1,Long:1,Short:1,Byte:1,Character:1,Double:1,Float:1,Boolean:1};
function isWrap(t){return !!t&&!t.prim&&!t.dims&&WRAP[t.name]===1;}
/* What the program declares: user methods and record components by name (true only when every declaration of that
   name has a wrapper type), names holding a collection of wrappers, and locals declared with a wrapper type or with
   var from a wrapper-valued initializer. */
function wrapCtx(R){var d={ret:{},comp:{},coll:{},names:{},cls:R.program&&R.program.classFile?R.program.classFile.name:'',T:{ret:{},comp:{},coll:{},names:{}}};
  function mark(m,k,ok){m[k]=(m[k]===undefined||m[k])&&ok;}
  /* d.T keeps the wrapper type name of each, for the editor-2 note (L2-CC2); it does not change what counts as a wrapper. */
  function typ(m,k,t){if(isWrap(t)){m[k]=m[k]===undefined||m[k]===t.name?t.name:'';}}
  function coll(t,name){if(t&&t.args&&t.args.length===1&&isWrap(t.args[0])){d.coll[name]=1;}if(t&&t.args&&t.args.length){typ(d.T.coll,name,t.args[t.args.length-1]);}}
  R.P.walk(R.program,function(n){
    if(n.k==='Method'){mark(d.ret,n.name,isWrap(n.ret));typ(d.T.ret,n.name,n.ret);(n.params||[]).forEach(function(p){coll(p.type,p.name);});}
    else if(n.k==='Record'){(n.fields||[]).forEach(function(f){mark(d.comp,f.name,isWrap(f.type));typ(d.T.comp,f.name,f.type);});}
    else if(n.k==='Local'){n.decls.forEach(function(dc){coll(n.type,dc.name);});}});
  R.P.walk(R.program,function(n){
    if(n.k!=='Local'){return;}n.decls.forEach(function(dc){
    if(n.type&&(n.type.name==='Integer'||n.type.name==='Double'||n.type.name==='Long')&&!n.type.dims){d.names[dc.name]=1;d.T.names[dc.name]=n.type.name;}
    else if(n.type&&n.type.name==='var'&&dc.init&&wrapperExpr(dc.init,d)){d.names[dc.name]=1;d.T.names[dc.name]=wrapperType(dc.init,d);}});});
  return d;}
/* The wrapper type name of an expression wrapperExpr accepts, or '' when the source does not say. */
function wrapperType(e,d){
  if(!e){return '';}
  if(e.k==='Paren'){return wrapperType(e.e,d);}
  if(e.k==='Name'){return d.T.names[e.name]||'';}
  if(e.k==='Call'){
    if(e.name==='valueOf'&&e.obj&&e.obj.k==='Name'&&e.obj.name==='Integer'){return 'Integer';}
    if(e.name==='max'||e.name==='min'){return e.args&&e.args[0]&&e.args[0].k==='Name'?d.T.coll[e.args[0].name]||'':'';}
    if(e.obj&&e.obj.k==='Name'&&d.T.coll[e.obj.name]&&/^get/.test(e.name)){return d.T.coll[e.obj.name];}
    if(d.ret[e.name]===true){return d.T.ret[e.name]||'';}
    if(d.comp[e.name]===true){return d.T.comp[e.name]||'';}}
  return '';}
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
/* Activity 2 (L2-CC1): the total adds two counts read from the map. A local (int, Integer or var) is map-derived when its
   initializer contains a get or getOrDefault call on the map, or a map-derived local, anywhere (found to a fixed point),
   and it carries the keys it reads. The total counts when a + adds two map-derived operands (a map read, a map-derived
   local, or a ternary between them and 0), or when a printed local starts at 0 or at a map-derived value, then gets only
   += of map-derived values, and together they read two different keys. A typed number on either side never counts. */
function sumOfCounts(R){var maps={},locals={},decls=[],all=[],hit=false;
  function each(f){R.P.walk(R.program,function(n){if(n.k==='Local'&&n.type&&!n.type.dims){n.decls.forEach(function(dc){f(n.type.name,dc);});}});}
  each(function(t,dc){var i=dc.init;if(/Map$/.test(t)||t==='var'&&i&&i.k==='New'&&i.type&&/Map$/.test(i.type.name)){maps[dc.name]=1;}});
  each(function(t,dc){if(t==='int'||t==='Integer'||t==='var'){all.push(dc);if(dc.init){decls.push(dc);}}});
  function keysOf(e){var ks={},any=false;R.P.walk(e,function(n){
    if(mapRead(n,maps)){var a=n.args&&n.args[0];any=true;ks[a&&a.k==='Lit'?'"'+a.v:'@'+n.line]=1;}
    else if(n.k==='Name'&&locals[n.name]){any=true;Object.keys(locals[n.name]).forEach(function(k){ks[k]=1;});}});return any?ks:null;}
  function zero(e){while(e&&e.k==='Paren'){e=e.e;}return !!e&&e.k==='Lit'&&e.kind!=='String'&&Number(e.v)===0;}
  /* e2e A4: a local that starts empty or at 0 and is then only assigned map reads or 0 (a null check) is map-derived too. */
  function assignedKeys(dc){if(dc.init&&!zero(dc.init)){return null;}var ks=null,only=true;
    R.P.walk(R.program,function(n){if(n.k!=='Assign'||!n.target||n.target.k!=='Name'||n.target.name!==dc.name){return;}
      var k=n.op==='='?keysOf(n.value):null;if(k){ks=ks||{};Object.keys(k).forEach(function(x){ks[x]=1;});}else if(n.op!=='='||!zero(n.value)){only=false;}});
    return only?ks:null;}
  for(var grew=true;grew;){grew=false;all.forEach(function(dc){if(!locals[dc.name]){var ks=dc.init&&keysOf(dc.init)||assignedKeys(dc);if(ks){locals[dc.name]=ks;grew=true;}}});}
  function derived(e){while(e&&e.k==='Paren'){e=e.e;}if(!e){return false;}
    if(e.k==='Cond'){return (derived(e.a)||zero(e.a))&&(derived(e.b)||zero(e.b))&&(derived(e.a)||derived(e.b));}
    return mapRead(e,maps)||e.k==='Name'&&!!locals[e.name];}
  R.P.walk(R.program,function(n){if(n.k==='Bin'&&n.op==='+'&&derived(n.l)&&derived(n.r)||n.k==='Call'&&n.name==='sum'&&n.obj&&n.obj.k==='Name'&&n.obj.name==='Integer'&&n.args.length===2&&derived(n.args[0])&&derived(n.args[1])){hit=true;}});
  if(hit){return true;}
  var printed={};R.P.walk(R.program,function(n){if(n.k==='Call'&&n.name==='println'){R.P.walk(n.args,function(x){if(x.k==='Name'){printed[x.name]=1;}});}});
  decls.forEach(function(dc){if(hit||!printed[dc.name]||!(zero(dc.init)||derived(dc.init))){return;}
    var parts=derived(dc.init)?[dc.init]:[],only=true;
    R.P.walk(R.program,function(n){if(n.k==='Assign'&&n.target&&n.target.k==='Name'&&n.target.name===dc.name){if(n.op==='+='&&derived(n.value)){parts.push(n.value);}else{only=false;}}});
    var ks={};parts.forEach(function(p){Object.keys(keysOf(p)||{}).forEach(function(k){ks[k]=1;});});
    if(only&&parts.length>=2&&Object.keys(ks).length>=2){hit=true;}});
  return hit;}
/* Activity 2: a + or += with a typed number on one side (the literal near-miss). */
function typedOperand(R){var hit=false;R.P.walk(R.program,function(n){
  if(n.k==='Bin'&&n.op==='+'){[n.l,n.r].forEach(function(e){while(e&&e.k==='Paren'){e=e.e;}if(e&&e.k==='Lit'&&e.kind!=='String'){hit=true;}});}
  if(n.k==='Assign'&&n.op==='+='&&n.value&&n.value.k==='Lit'&&n.value.kind!=='String'){hit=true;}});return hit;}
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
   if(!sum&&typedOperand(R)){return 'The total prints 40, but one side of the '+C('+')+' is a number you typed, not a count read from '+C('stock')+'. Add the two counts read from the map, for '+C('ink')+' and for '+C('tape')+'.';}
   if(!sum){return 'The total prints 40, but it is not a sum of the two counts read from '+C('stock')+'. Add the count for '+C('ink')+' and the count for '+C('tape')+'.';}
   return C('tape')+' reads 0 with no exception, and the two '+C('Integer')+' counts from the map unbox to '+C('int')+' for the sum: '+C('total=40')+'.';}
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
   if(!eq){return m;}
   /* L2-CC2: name the wrapper type compared; the -128 to 127 range only for the types Java caches over that range. */
   var d=wrapCtx(R),t='';R.P.walk(R.program,function(n){if(!t&&n.line===eq&&n.k==='Bin'&&(n.op==='=='||n.op==='!=')&&wrapperExpr(n.l,d)&&wrapperExpr(n.r,d)){var a=wrapperType(n.l,d),b=wrapperType(n.r,d);t=a&&b&&a!==b?'?':a||b||'?';}});
   var what=t&&t!=='?'?'two <code>'+t+'</code> objects':'two wrapper objects';
   var why=/^(Integer|Long|Short|Byte)$/.test(t)?'real Java compares the objects and usually prints <code>false</code> outside -128 to 127, so':'real Java compares the objects, so it can print <code>false</code> even when the values are equal, and';
   return m+' Line '+eq+' compares '+what+' with <code>==</code>: '+why+' that line of the output can differ here.';}},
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
