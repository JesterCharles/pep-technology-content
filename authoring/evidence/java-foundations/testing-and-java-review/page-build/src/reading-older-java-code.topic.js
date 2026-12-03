var TOPIC={
acts:['context','compile','lambda'],
predict:{correct:'c',
 why:{
 a:'Java 8 brought lambdas, but it had neither <code>var</code> nor a <code>switch</code> that yields a value.',
 b:'Java 10 added <code>var</code> for local variables, but arrow <code>case</code> labels in a <code>switch</code> expression were not standard yet.',
 c:'<code>var</code> arrived in Java 10, and switch expressions with arrow labels became standard in Java 14, so Java 14 is the oldest release with both.',
 d:'Java 17 accepts it, but so did Java 14 and 15, so 17 is not the oldest.'}},
code:{
 /* Main's Activity 3 question, now before the final editor, in the engine's one multiple-choice widget. */
 2:{mcq:{name:'a2',key:'b',why:{
  a:'Most old source compiles, but some APIs and modules have been removed; this import is one of them.',
  b:'JAXB left the JDK in JDK 11. The fix is to add a JAXB library as a dependency, or to use an API that is still in the JDK.',
  c:'Array initializers are still ordinary Java; the problem is the import.',
  d:'The JDK never fetches libraries; a build tool such as Maven does that once you declare a dependency.'}}},
 /* Main's checker intent: byLength() is a single return of a lambda; the provided test passes; NamesTest is unchanged
    apart from comments and spacing; the checker's own comparisons of other names hold. Widened after review r1
    (TE-ROJ-01, TS-ROJC-01): byLength() may also keep the lambda in a local and return that local. */
 3:{file:'NamesTest.java',cls:'NamesTest',goals:['lambda','same'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  var names=x.types().filter(function(t){return t.name==='Names';})[0],
   f=names&&names.methods.filter(function(m){return m.name==='byLength';})[0],
   body=f&&f.body?f.body.body:[],last=body.length?body[body.length-1]:null,
   r=body.length===1?body[0]:null,
   isNull=!!r&&r.k==='return'&&!!r.e&&r.e.k==='lit'&&r.e.v===null,
   held=function(n){var d=null;body.forEach(function(s){if(s.k==='decl'){s.decls.forEach(function(k){if(k.name===n){d=k;}});}});
    var again=body.some(function(s){return s.k==='expr'&&s.e&&s.e.k==='assign'&&s.e.target&&s.e.target.k==='name'&&s.e.target.name===n;});
    return !!d&&!!d.init&&d.init.k==='lambda'&&!again;},
   isLambda=!!last&&last.k==='return'&&!!last.e&&(last.e.k==='lambda'||(last.e.k==='name'&&held(last.e.name)));
  function tail(src){var k=PepTest.lex(src);for(var i=0;i+1<k.length;i++){if(k[i].t==='kw'&&k[i].v==='class'&&k[i+1].t==='id'&&k[i+1].v==='NamesTest'){return k.slice(i).map(function(y){return y.t+' '+y.v;}).join('\n');}}return null;}
  var kept=false;try{var mine=tail(x.src);kept=mine!==null&&mine===tail(x.E.starter);}catch(e){kept=false;}
  var t=x.test('NamesTest','shorterNameComesFirst'),pass=!!t&&t.status==='pass',own=false;
  if(f&&pass){var o=x.own('class NamesOrderCheck {\n    @Test\n    void checkerComparisons() {\n        assertTrue(Names.byLength().compare("Al", "Eve") < 0);\n        assertTrue(Names.byLength().compare("Grace", "Bo") > 0);\n        assertEquals(0, Names.byLength().compare("Ann", "Bob"));\n    }\n}'),
   ot=o.tests.filter(function(k){return k.cls==='NamesOrderCheck';})[0];own=!!ot&&ot.status==='pass';}
  g.lambda=isLambda?1:0;g.same=pass&&kept&&own?1:0;
  if(!f){return 'Keep the class '+C('Names')+' and its method '+C('byLength()')+': the check looks for them by name.';}
  if(!kept){return C('NamesTest')+' has changed. Refactoring keeps the tests as they were, so they show the behavior did not change: put it back (Reset code starts over) and change only '+C('byLength()')+'.';}
  if(isNull){return 'Red, as expected: '+C('byLength()')+' still returns '+C('null')+', so the test has no comparator to call. Now replace '+C('null')+' with a lambda that compares the way '+C('byLengthOld()')+' does.';}
  if(!pass){return 'The provided test is red, so your '+C('byLength()')+' does not compare the way '+C('byLengthOld()')+' does. Output shows which assertion failed.';}
  if(!own){return 'The provided test passes, but the checker’s own comparisons do not: '+C('"Al"')+' before '+C('"Eve"')+', '+C('"Grace"')+' after '+C('"Bo"')+', and '+C('"Ann"')+' equal to '+C('"Bob"')+'. Compare the two lengths, as '+C('byLengthOld()')+' does.';}
  if(!isLambda){return 'The tests pass, but '+C('byLength()')+' does not return a lambda yet. Write its '+C('return')+' line as a lambda: the two parameters of '+C('compare')+', an arrow, then the comparison.';}
  return 'Green: '+C('byLength()')+' is now a lambda that compares the same way, and the unchanged test and the checker’s own comparisons all pass.';}}}
};
