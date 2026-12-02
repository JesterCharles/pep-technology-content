/* lambdas-and-functional-interfaces-in-depth: the guess, the functional-interface choice, and each editor's checklist.
   The value checks start from main's (f74decd9, activities 2 and 4) and differ as recorded in tools/cases (main's log/audit
   Consumer is remember/seen here, probed with "bo" and seen.contains; isBlocked adds "rooted"; clean adds an inner space;
   main's shape rules are replaced by the checks below). */
var TOPIC=(function(){
function decl(R,name){var d=null;R.P.walk(R.program,function(n){if(!d&&n.k==='Local'){n.decls.forEach(function(x){if(x.name===name){d={type:n.type&&n.type.name,init:x.init};}});}});return d;}
function calls(node,R){var out=[];R.P.walk(node,function(n){if(n.k==='Call'){out.push(n.name);}});return out;}
function names(node,R){var out=[];R.P.walk(node,function(n){if(n.k==='Name'){out.push(n.name);}});return out;}
function lambdaIn(node,R){var hit=false;R.P.walk(node,function(n){if(n.k==='Lambda'){hit=true;}});return hit;}
function kinds(node,R,k){var out=[];R.P.walk(node,function(n){if(n.k===k){out.push(n);}});return out;}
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
 bare:'Java reads a bare <code>isBlank</code> as a variable name, and there is no such variable. To name a method you write a method reference, <code>String::isBlank</code>, which the next topic covers.'}},
choice:{
 4:{correct:'score',
  why:{
  score:'<code>Score</code> has one abstract method, <code>of(String)</code>. <code>toString()</code> matches a public method of <code>Object</code>, so it does not count.',
  fee:'<code>Fee</code> declares <code>fee</code> twice with different parameters. Each overload is its own abstract method, so <code>Fee</code> has two and the annotation makes the compiler reject it.',
  same:'<code>Same</code> declares only <code>equals(Object)</code>, which matches a public <code>Object</code> method and does not count. That leaves no abstract method, so the annotation makes this a compile error.'},
  nudge:{fee:'Count the abstract methods in <code>Fee</code>: a second <code>fee</code> with other parameters is a separate method.',same:'Does <code>equals(Object)</code> count? Check the last row of the table in the reading.'}}},
code:{
 2:{file:'Rules.java',cls:'Rules',goals:['blocked','clean','remember','guest'],
  check:function(R,g){
   var b=all(R,[{label:'isBlocked.test("root")',expr:'isBlocked.test("root")',expect:'true',needs:['isBlocked']},{label:'isBlocked.test("ana")',expr:'isBlocked.test("ana")',expect:'false',needs:['isBlocked']},{label:'isBlocked.test("rooted")',expr:'isBlocked.test("rooted")',expect:'false',needs:['isBlocked']}]);
   var c=all(R,[{label:'clean.apply("  ana ")',expr:'clean.apply("  ana ")',expect:'"ana"',needs:['clean']},{label:'clean.apply(" ana lee ")',expr:'clean.apply(" ana lee ")',expect:'"ana lee"',needs:['clean']}]);
   var l=all(R,[{label:'remember.accept("bo")',do:'remember.accept("bo");',expr:'seen.contains("bo")',expect:'true',needs:['remember','seen']}]);
   var s=all(R,[{label:'guest.get()',expr:'guest.get()',expect:'"guest"',needs:['guest']}]);
   g.blocked=b?0:1;g.clean=c?0:1;g.remember=l?0:1;g.guest=s?0:1;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(b){return say(b,R)+' It should be true only for '+C('root')+'.';}
   if(c){return say(c,R)+' It should remove only the spaces at the ends, keeping any inside the name.';}
   if(l){var rd=decl(R,'remember'),prints=!!(rd&&rd.init)&&calls(rd.init,R).some(function(m){return m==='println'||m==='print';});
    if(/^it gives/.test(l.o.detail)){return 'After '+C('remember.accept("bo")')+', '+C('seen')+' does not contain '+C('bo')+': '+C('remember')+' should add the name to '+C('seen')+(prints?', not print it.':'.');}
    return say(l,R)+' Calling '+C('remember')+' should add the name to '+C('seen')+'.';}
   if(s){return say(s,R)+' It should supply '+C('guest')+'.';}
   return 'All four lambdas do their job: a test, a reshaping, a use and a supply.';}},
 3:{file:'Access.java',cls:'Access',goals:['allowed','length'],
  check:function(R,g){
   var a=all(R,[{label:'allowed.test("ana")',expr:'allowed.test("ana")',expect:'true',needs:['allowed']},{label:'allowed.test("  ")',expr:'allowed.test("  ")',expect:'false',needs:['allowed']},{label:'allowed.test("root")',expr:'allowed.test("root")',expect:'false',needs:['allowed']}]);
   /* allowed: no lambda in its initializer, both rules named, and at least one of Predicate's and/or/negate/not. */
   var d=decl(R,'allowed'),ai=d&&d.init,ac=ai?calls(ai,R):[],an=ai?names(ai,R):[];
   var both=an.indexOf('hasText')>=0&&an.indexOf('isBlocked')>=0,lam=!!ai&&lambdaIn(ai,R);
   var built=both&&!lam&&['and','or','negate','not'].some(function(m){return ac.indexOf(m)>=0;});
   var n=all(R,[{label:'cleanLength.apply("  ana ")',expr:'cleanLength.apply("  ana ")',expect:'3',needs:['cleanLength']}]);
   var e=decl(R,'cleanLength'),ec=e&&e.init?calls(e.init,R):[],en=e&&e.init?names(e.init,R):[];
   var chained=!!e&&ec.indexOf('andThen')>=0&&en.indexOf('clean')>=0;
   g.allowed=!a&&built?1:0;g.length=!n&&chained?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(a){return say(a,R)+' It should be true for a name with text that is not blocked.';}
   if(!built&&lam&&both&&ai.k!=='Lambda'){return 'This works and reuses both rules. Predicate already has a method that reverses a rule: use '+C('isBlocked.negate()')+' (or '+C('Predicate.not(isBlocked)')+') instead of a lambda that adds '+C('!')+'.';}
   if(!built&&lam&&both){return C('allowed')+' gives the right answers and calls both rules, but it is a new lambda. Build it from the rules themselves with Predicate\'s methods, such as '+C('and')+' and '+C('negate')+'.';}
   if(!built){return C('allowed')+' gives the right answers, but write it by combining '+C('hasText')+' and '+C('isBlocked')+' with Predicate\'s methods, not as a new lambda: that way a change to either rule reaches it.';}
   if(n){return say(n,R)+' It should be the length after cleaning: 3.';}
   if(!chained){return C('cleanLength')+' gives 3, but build it from '+C('clean')+' with '+C('andThen')+', so the cleaning rule lives in one place.';}
   return 'Both are built from the existing rules: one combined test and one chained function.';}},
 5:{file:'Over.java',cls:'Over',goals:['once','print'],
  check:function(R,g){var C2=R.C,L=R.out;
   var o=all(R,[{label:'over.test(11)',expr:'over.test(11)',expect:'true',needs:['over']},{label:'over.test(10)',expr:'over.test(10)',expect:'false',needs:['over']}]);
   /* over must read the threshold from a variable: limit itself, set once, or a copy of it that never changes. */
   var d=decl(R,'over'),uses=false;if(d&&d.init){names(d.init,R).forEach(function(nm){if(nm==='limit'){uses=true;return;}var x=decl(R,nm);if(x&&x.init&&names(x.init,R).indexOf('limit')>=0){uses=true;}});}
   /* A holder (an array element, or a get() on a local) still changes after capture: the once goal refuses it. */
   var held=d&&d.init?kinds(d.init,R,'Index').length>0:false,got=false;
   if(d&&d.init&&!held){kinds(d.init,R,'Call').forEach(function(c){if(c.name==='get'&&c.obj&&c.obj.k==='Name'&&decl(R,c.obj.name)){got=true;}});}
   g.once=!o&&uses&&!held&&!got?1:0;
   g.print=g.once&&L.join('\n')==='12\n30'?1:0;
   if(R.threw){return 'It stopped with '+C2(R.threw.cls)+'.';}
   if(o){return say(o,R)+' With the threshold 10, '+C2('over')+' should accept 11 and reject 10.';}
   if(held||got){var later=kinds(R.program,R,'Assign').some(function(a){return a.target&&a.target.k==='Index';})||kinds(R.program,R,'Call').some(function(c){return c.name==='set'&&c.obj&&c.obj.k==='Name';});
    return later?'The '+(held?'array':'holder')+' never changes, but the value inside it does, so '+C2('over')+' still reads a threshold that changes later. Set the threshold once.':C2('over')+' reads its threshold from inside '+(held?'an array':'a holder')+', which other code can still change after the lambda is made. Set the threshold once, in a plain local variable.';}
   if(!uses){return C2('over')+' gives the right answers, but it should still read the threshold from '+C2('limit')+', not from a number written into the lambda.';}
   if(!g.print){return L.length?'It prints '+C2(L.join(' / '))+'. It should print each total over the limit, one per line: '+C2('12')+', then '+C2('30')+'.':'It compiles now. Next, print each total that '+C2('over')+' accepts.';}
   return 'It compiles, and the totals over the limit print.';}}
}};
})();
