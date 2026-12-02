/* lambdas-and-functional-interfaces-in-depth: the guess, the functional-interface choice, and each editor's checklist.
   The value checks start from main's (f74decd9, activities 2 and 4) and differ as recorded in tools/cases (log uses "bo";
   isBlocked adds "rooted"; clean adds an inner space; main's shape rules are replaced by the checks below). */
var TOPIC=(function(){
function decl(R,name){var d=null;R.P.walk(R.program,function(n){if(!d&&n.k==='Local'){n.decls.forEach(function(x){if(x.name===name){d={type:n.type&&n.type.name,init:x.init};}});}});return d;}
function calls(node,R){var out=[];R.P.walk(node,function(n){if(n.k==='Call'){out.push(n.name);}});return out;}
function names(node,R){var out=[];R.P.walk(node,function(n){if(n.k==='Name'){out.push(n.name);}});return out;}
function lambdaIn(node,R){var hit=false;R.P.walk(node,function(n){if(n.k==='Lambda'){hit=true;}});return hit;}
function eqOp(node,R){var hit=false;R.P.walk(node,function(n){if(n.k==='Bin'&&(n.op==='=='||n.op==='!=')){hit=true;}});return hit;}
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
function say(bad,R){return C(bad.c.label)+': '+bad.o.detail+'.';}
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
return {
guess:{correct:'lambda',
 why:{
 lambda:'<code>name -&gt; name.isBlank()</code> is a lambda: a parameter, an arrow, then the expression to return. <code>removeIf</code> calls it once for each element and removes those it returns <code>true</code> for.',
 call:'<code>name.isBlank()</code> calls the method right away, on a variable that does not exist here. <code>removeIf</code> needs the rule itself, to call later for each element.',
 method:'A method declaration cannot be written as an argument. A lambda is the short form that can: <code>name -&gt; name.isBlank()</code>.',
 bare:'A method name on its own is not an expression. The short form that names a method is a method reference, <code>String::isBlank</code>, which the next topic covers.'}},
choice:{
 4:{correct:'area',
  why:{
  area:'<code>Area</code> has one abstract method, <code>area()</code>. <code>equals(Object)</code> matches a public method of <code>Object</code>, so it does not count, and <code>isEmpty</code> is a default method with a body.',
  pair:'<code>Pair</code> has two abstract methods, <code>first</code> and <code>second</code>, so the annotation makes the compiler reject it.',
  empty:'<code>Marker</code> has no abstract method at all: <code>hello</code> is a default method. A functional interface needs exactly one, so the annotation makes this a compile error.'},
  nudge:{pair:'Count the abstract methods in Pair: methods with no body that are not default or static.',empty:'Does Marker have any abstract method? A default method has a body.'}}},
code:{
 2:{file:'Rules.java',cls:'Rules',goals:['blocked','clean','log','guest'],
  check:function(R,g){
   var b=all(R,[{label:'isBlocked.test("root")',expr:'isBlocked.test("root")',expect:'true',needs:['isBlocked']},{label:'isBlocked.test("ana")',expr:'isBlocked.test("ana")',expect:'false',needs:['isBlocked']},{label:'isBlocked.test("rooted")',expr:'isBlocked.test("rooted")',expect:'false',needs:['isBlocked']}]);
   var c=all(R,[{label:'clean.apply("  ana ")',expr:'clean.apply("  ana ")',expect:'"ana"',needs:['clean']},{label:'clean.apply(" ana lee ")',expr:'clean.apply(" ana lee ")',expect:'"ana lee"',needs:['clean']}]);
   var l=all(R,[{label:'log.accept("bo") then the last entry in audit',do:'log.accept("bo");',expr:'audit.get(audit.size() - 1)',expect:'"bo"',needs:['log','audit']}]);
   var s=all(R,[{label:'guest.get()',expr:'guest.get()',expect:'"guest"',needs:['guest']}]);
   g.blocked=b?0:1;g.clean=c?0:1;g.log=l?0:1;g.guest=s?0:1;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(b){return say(b,R)+' It should be true only for '+C('root')+'.';}
   if(c){return say(c,R)+' It should remove only the spaces at the ends, keeping any inside the name.';}
   if(l){return say(l,R)+' Calling '+C('log')+' should add the name to '+C('audit')+'.';}
   if(s){return say(s,R)+' It should supply '+C('guest')+'.';}
   return 'All four lambdas do their job: a test, a reshaping, a use and a supply.';}},
 3:{file:'Access.java',cls:'Access',goals:['allowed','length'],
  check:function(R,g){
   var a=all(R,[{label:'allowed.test("ana")',expr:'allowed.test("ana")',expect:'true',needs:['allowed']},{label:'allowed.test("  ")',expr:'allowed.test("  ")',expect:'false',needs:['allowed']},{label:'allowed.test("root")',expr:'allowed.test("root")',expect:'false',needs:['allowed']}]);
   var d=decl(R,'allowed'),ac=d&&d.init?calls(d.init,R):[],an=d&&d.init?names(d.init,R):[];
   var built=!!d&&ac.indexOf('and')>=0&&(ac.indexOf('negate')>=0||ac.indexOf('not')>=0)&&an.indexOf('hasText')>=0&&an.indexOf('isBlocked')>=0&&!lambdaIn(d.init,R);
   var n=all(R,[{label:'cleanLength.apply("  ana ")',expr:'cleanLength.apply("  ana ")',expect:'3',needs:['cleanLength']}]);
   var e=decl(R,'cleanLength'),ec=e&&e.init?calls(e.init,R):[],en=e&&e.init?names(e.init,R):[];
   var chained=!!e&&ec.indexOf('andThen')>=0&&en.indexOf('clean')>=0;
   g.allowed=!a&&built?1:0;g.length=!n&&chained?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(a){return say(a,R)+' It should be true for a name with text that is not blocked.';}
   if(!built){return C('allowed')+' gives the right answers, but write it by combining '+C('hasText')+' and '+C('isBlocked')+' with Predicate\'s methods, not as a new lambda: that way a change to either rule reaches it.';}
   if(n){return say(n,R)+' It should be the length after cleaning: 3.';}
   if(!chained){return C('cleanLength')+' gives 3, but build it from '+C('clean')+' with '+C('andThen')+', so the cleaning rule lives in one place.';}
   return 'Both are built from the existing rules: one combined test and one chained function.';}},
 5:{file:'Over.java',cls:'Over',goals:['once','print'],
  check:function(R,g){var C2=R.C,L=R.out;
   var o=all(R,[{label:'over.test(11)',expr:'over.test(11)',expect:'true',needs:['over']},{label:'over.test(10)',expr:'over.test(10)',expect:'false',needs:['over']}]);
   /* over must read the threshold from a variable: limit itself, set once, or a copy of it that never changes. */
   var d=decl(R,'over'),uses=false;if(d&&d.init){names(d.init,R).forEach(function(nm){if(nm==='limit'){uses=true;return;}var x=decl(R,nm);if(x&&x.init&&names(x.init,R).indexOf('limit')>=0){uses=true;}});}
   g.once=!o&&uses?1:0;
   g.print=g.once&&L.join('\n')==='12\n30'?1:0;
   if(R.threw){return 'It stopped with '+C2(R.threw.cls)+'.';}
   if(o){return say(o,R)+' With the threshold 10, '+C2('over')+' should accept 11 and reject 10.';}
   if(!uses){return C2('over')+' gives the right answers, but it should still read the threshold from '+C2('limit')+', not from a number written into the lambda.';}
   if(!g.print){return L.length?'It prints '+C2(L.join(' / '))+'. It should print each total over the limit, one per line: '+C2('12')+', then '+C2('30')+'.':'It compiles now. Next, print each total that '+C2('over')+' accepts.';}
   return 'It compiles, and the totals over the limit print.';}}
}};
})();
