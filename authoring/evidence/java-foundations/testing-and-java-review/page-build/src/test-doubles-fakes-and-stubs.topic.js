var TOPIC={
acts:['context','stub','testable','fake'],
predict:{correct:'b',
 why:{
 a:'JUnit does not change the clock; <code>LocalTime.now()</code> reads the real time.',
 b:'The hour is 15, so the <code>if</code> is false. The same test passes in the morning and fails in the afternoon.',
 c:'It compiles and runs; the result just depends on when it runs.',
 d:'The condition is evaluated on every call, with the current hour.'}},
plain:function(msg){
 if(/cannot implement/.test(msg))return 'A method that implements an interface method must be <code>public</code>.';
 if(/is not abstract and does not override abstract method/.test(msg))return 'A class that implements an interface must have every method the interface declares, with the same name and parameters.';
 return '';},
code:{
 /* Main's checker intent: a class implementing Clock whose hour() is a single return of 0..11; the test builds a
    GreetingService with it and passes; it fails when greet() is emptied and when GreetingService always says afternoon. */
 2:{file:'GreetingServiceTest.java',cls:'GreetingServiceTest',goals:['stub','test'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  var impls=x.types().filter(function(t){return t.kind==='class'&&t.impl.some(function(i){return i.name==='Clock';});}),stubs=[],lits=[];
  impls.forEach(function(t){var h=t.methods.filter(function(m){return m.name==='hour';})[0];
   if(!h||!h.body||h.body.body.length!==1){return;}var r=h.body.body[0];
   if(r.k==='return'&&r.e&&r.e.k==='lit'&&r.e.v&&r.e.v.k==='int'){lits.push(r.e.v.v);if(r.e.v.v>=0&&r.e.v.v<=11){stubs.push(t.name);}}});
  var mine=function(k){return k.cls==='GreetingServiceTest'&&k.name==='greetsInTheMorning';},
   m=x.testMethods().filter(mine)[0],
   usesStub=!!m&&m.stmts.some(function(s){return s.calls.some(function(c){return c.isNew&&stubs.indexOf(c.cls)>=0&&c.node&&c.node.ran;});}),
   t=x.test('GreetingServiceTest','greetsInTheMorning'),ok=usesStub&&!!t&&t.status==='pass',red=false;
  if(ok){var fails=function(r){var k=x.test('GreetingServiceTest','greetsInTheMorning',r);return r.compiled&&!!k&&k.status!=='pass';},
   blank=x.rerun({blank:{'GreetingService.greet':1}}),
   late=x.rerun({prelude:[{file:x.prelude[0].file,code:x.prelude[0].code.replace('clock.hour() < 12','clock.hour() < 0')}]});
   red=fails(blank)&&fails(late);}
  g.stub=stubs.length?1:0;g.test=ok&&red?1:0;
  if(!impls.length){return 'Write the stub first: a class of your own, above the test class, that '+C('implements Clock')+'.';}
  if(!stubs.length){var hour=lits.filter(function(v){return v>11||v<0;})[0];
   return hour!==undefined?'Your stub’s '+C('hour()')+' returns '+C(String(hour))+', which is not a morning hour: '+C('GreetingService')+' says '+C('"Good morning"')+' only below 12.':'A stub has no real logic: its '+C('hour()')+' is a single '+C('return')+' of a fixed whole number from 0 to 11.';}
  if(!m){return 'Keep the test method '+C('greetsInTheMorning')+' with its '+C('@Test')+' line: the check looks for it by name.';}
  if(!usesStub){return C('greetsInTheMorning')+' does not use your stub yet: pass a new '+C(stubs[0])+' to the '+C('GreetingService')+' constructor.';}
  if(!ok){return C('greetsInTheMorning')+' is red: Output shows why.';}
  if(!red){return 'The test passes, but it would also pass if '+C('greet()')+' were broken. Assert that '+C('greet()')+' returns '+C('"Good morning"')+'.';}
  return 'Your stub answers hour '+C(String(lits.filter(function(v){return v>=0&&v<=11;})[0]))+' every time, so the test gives the same result at any time of day, and it fails if '+C('greet()')+' is broken.';}},
 /* Main's Activity 4 question, restored before the final editor in the engine's one multiple-choice widget; explanations
    are main's without their Correct / Not quite lead. */
 3:{mcq:{name:'a-3',key:'a',why:{
  a:'The service only calls the interface, so any implementation works, including an in-memory fake.',
  b:'JUnit does not swap dependencies; the test passed in the fake itself.',
  c:'Private fields still run. What matters is that the field’s type is an interface supplied from outside.',
  d:'The test used no database; a real one needs setup and can make tests slow or flaky.'}}},
 /* Main's checker intent: every test passes, and a checker-owned test on a fresh store signs up two names, then each again. */
 4:{file:'SignupServiceTest.java',cls:'SignupServiceTest',goals:['save','exists'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  var green=x.allPass(),o=x.own('class FakeRemembersCheck {\n    @Test\n    void namesAreRemembered() {\n        SignupService service = new SignupService(new InMemoryUserStore());\n        assertEquals("welcome", service.signup("ada"));\n        assertEquals("welcome", service.signup("bo"));\n        assertEquals("taken", service.signup("ada"));\n        assertEquals("taken", service.signup("bo"));\n    }\n}'),
   t2=x.test('FakeRemembersCheck','namesAreRemembered',o),p2=!!t2&&t2.status==='pass';
  /* save: its body adds to the names list, and that call ran during the checker's own test. */
  var fake=x.types(o).filter(function(t){return t.name==='InMemoryUserStore';})[0],save=fake&&fake.methods.filter(function(k){return k.name==='save';})[0],adds=false,empty=!!save&&!!save.body&&!save.body.body.length;
  function onNames(r){return !!r&&((r.k==='name'&&r.name==='names')||(r.k==='field'&&r.name==='names'&&r.recv&&r.recv.k==='this'));}
  var seen=[];
  function walk(n){if(!n||typeof n!=='object'||seen.indexOf(n)>=0){return;}seen.push(n);if(Array.isArray(n)){n.forEach(walk);return;}
   if(n.k==='call'&&/^add/.test(n.name)&&onNames(n.recv)&&n.ran){adds=true;}
   Object.keys(n).forEach(function(k){if(k!=='ran'&&n[k]&&typeof n[k]==='object'){walk(n[k]);}});}
  if(save&&save.body){walk(save.body);}
  g.save=adds?1:0;g.exists=green&&p2?1:0;
  if(!adds){return empty?C('save')+' does nothing yet: keep the name it is given in the '+C('names')+' list.':C('save')+' does not put the name into the '+C('names')+' list. Keep each name it is given there.';}
  if(!green){var t=x.test('SignupServiceTest','secondSignupWithSameNameIsTaken');
   return t&&/but was: <welcome>/.test(t.message||'')?C('save')+' keeps the names, but '+C('exists')+' does not answer from them yet, so the second signup of '+C('"ada"')+' is welcome again. Answer from the list.':'A test is red: Output shows which one and why.';}
  if(!p2){return 'The provided test is green, but the checker’s own test is not: on a fresh store it signs up '+C('"ada"')+' and then '+C('"bo"')+' (welcome for each), then each again (taken for each). '+C('exists')+' must answer for the name it is asked about.';}
  return 'Your fake remembers: every test passes, and the checker’s own test on a fresh store finds each name welcome once and taken after that.';}}}
};
