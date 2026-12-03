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
    GreetingService with it and passes; it fails when greet() is emptied and when GreetingService always says afternoon.
    Widened after review r1 (TDS-STUB-01, TE-TDF-02/03, TDS-NAME-01): the stub is judged by what it answers, so a named
    class (a literal, a constant field, a constructor value or a local), an anonymous class or a lambda all count when the
    test's GreetingService always reads the same morning hour (a GreetingService that checks this is run beside it); the
    service may be built in a helper, a field or a @BeforeEach method, and the test method may be renamed. */
 2:{file:'GreetingServiceTest.java',cls:'GreetingServiceTest',goals:['stub','test'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  var types=x.types(),impls=types.filter(function(t){return t.kind==='class'&&t.impl.some(function(i){return i.name==='Clock';});}),lits=[],seen=[],anon=false,lam=false;
  impls.forEach(function(t){var h=t.methods.filter(function(m){return m.name==='hour';})[0];
   if(!h||!h.body||h.body.body.length!==1){return;}var r=h.body.body[0];
   if(r.k==='return'&&r.e&&r.e.k==='lit'&&r.e.v&&r.e.v.k==='int'){lits.push({cls:t.name,v:r.e.v.v});}});
  (function walk(n){if(!n||typeof n!=='object'||seen.indexOf(n)>=0){return;}seen.push(n);if(Array.isArray(n)){n.forEach(walk);return;}
   if(n.k==='new'&&n.body&&n.ty&&n.ty.name==='Clock'){anon=true;}if(n.k==='lambda'){lam=true;}
   Object.keys(n).forEach(function(k){if(k!=='ran'&&n[k]&&typeof n[k]==='object'){walk(n[k]);}});})(types);
  var prod=x.prelude[0].code,
   fixed=x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace('    String greet() {\n','    String greet() {\n        int h = clock.hour();\n        if (h < 0 || h > 11 || clock.hour() != h) {\n            throw new IllegalStateException("not a fixed morning hour: " + h);\n        }\n')}]}),
   blank=x.rerun({blank:{'GreetingService.greet':1}}),
   late=x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace('clock.hour() < 12','clock.hour() < 0')}]}),
   st=function(r,n){var k=x.test('GreetingServiceTest',n,r);return (!r||r.compiled)&&k?k.status:'none';},
   tms=x.testMethods('GreetingServiceTest'),
   info=tms.map(function(k){var es=x.flow('GreetingServiceTest',k.name);
    return {k:k,svc:es.some(function(s){return s.calls.some(function(c){return c.k==='new'&&c.ty&&c.ty.name==='GreetingService'&&c.ran;});}),
     pass:st(null,k.name)==='pass',fixed:st(fixed,k.name)==='pass',red:st(blank,k.name)!=='pass'&&st(late,k.name)!=='pass'};}),
   good=info.filter(function(i){return i.svc&&i.pass&&i.fixed&&i.red;}),
   pick=good[0]||info.filter(function(i){return i.k.name==='greetsInTheMorning';})[0]||info.filter(function(i){return i.svc;})[0]||info[0],
   morning=lits.filter(function(l){return l.v>=0&&l.v<=11;});
  /* PepTest does not check that an argument is a Clock (javac would), so without a Clock of the learner nothing counts. */
  if(!impls.length&&!anon&&!lam){g.stub=0;g.test=0;return 'Write the stub first: a class of your own, above the test class, that '+C('implements Clock')+'.';}
  g.stub=good.length||(pick&&pick.svc&&pick.pass&&pick.fixed)||(!(pick&&pick.svc)&&morning.length)?1:0;g.test=good.length&&x.allPass()?1:0;
  var nm=pick?C(pick.k.name):C('greetsInTheMorning');
  if(g.test){var hv=morning[0];return 'Your stub answers '+(hv?'hour '+C(String(hv.v)):'the same morning hour')+' every time, so the test gives the same result at any time of day, and it fails if '+C('greet()')+' is broken.';}
  var late1=lits.filter(function(l){return l.v>11||l.v<0;})[0];
  if(!morning.length&&late1&&!(pick&&pick.pass)){return 'Your stub’s '+C('hour()')+' returns '+C(String(late1.v))+', which is not a morning hour: '+C('GreetingService')+' says '+C('"Good morning"')+' only below 12.';}
  if(!pick){return 'There is no '+C('@Test')+' method in '+C('GreetingServiceTest')+': keep '+C('greetsInTheMorning')+' with its '+C('@Test')+' line.';}
  if(!pick.svc){return nm+' does not use your stub yet: pass '+(impls[0]?'a new '+C(impls[0].name):'your stub')+' to the '+C('GreetingService')+' constructor.';}
  if(!pick.pass){return nm+' is red: Output shows why.';}
  if(!pick.fixed){return 'A stub has no real logic: its '+C('hour()')+' answers one fixed morning hour, from 0 to 11, every time it is asked.';}
  if(!pick.red){return 'The test passes, but it would also pass if '+C('greet()')+' were broken. Assert that '+C('greet()')+' returns '+C('"Good morning"')+'.';}
  return 'Another test in '+C('GreetingServiceTest')+' is red: Output shows which one and why.';}},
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
  /* save: its body adds to the names list, and that call ran during the checker's own test. Widened after review r1
     (TE-TDF-03): the add may sit in a helper method of the fake that save calls. Widened after review RC (TS-RC-TDF-01):
     the list is whichever field the fake declares (the starter's names, or names, seen or saved after a rename), read by
     its declared name; a save that never touches a field of the fake is the wrong answer, and a save that reaches a field
     in a way this check cannot follow (an alias, another method) is its limit, never a wrong answer. */
  var fake=x.types(o).filter(function(t){return t.name==='InMemoryUserStore';})[0],save=fake&&fake.methods.filter(function(k){return k.name==='save';})[0],adds=false,empty=!!save&&!!save.body&&!save.body.body.length,
   fields=fake?fake.fields.map(function(k){return k.name;}):[],
   lists=fake?fake.fields.filter(function(k){return k.type&&/List|Set|Collection/.test(k.type.name);}).map(function(k){return k.name;}):[],
   list=lists.length===1?lists[0]:fields.length===1?fields[0]:null,
   shadow={};
  function onField(r){return !!r&&((r.k==='name'&&fields.indexOf(r.name)>=0&&!shadow[r.name])||(r.k==='field'&&fields.indexOf(r.name)>=0&&r.recv&&r.recv.k==='this'));}
  var seen=[],written=false,touched=false;
  function walk(n,m){if(!n||typeof n!=='object'||seen.indexOf(n)>=0){return;}seen.push(n);if(Array.isArray(n)){n.forEach(function(v){walk(v,m);});return;}
   if(n.k==='call'&&/^add/.test(n.name)&&onField(n.recv)){written=true;if(n.ran){adds=true;}}
   if(onField(n)){touched=true;}
   if(n.k==='call'&&(!n.recv||n.recv.k==='this')){var hm=fake.methods.filter(function(k){return k.name===n.name&&k.body&&k.name!=='exists';})[0];if(hm){var keep=shadow;shadow=locals(hm);walk(hm.body,hm);shadow=keep;}}
   Object.keys(n).forEach(function(k){if(k!=='ran'&&k!=='ty'&&n[k]&&typeof n[k]==='object'){walk(n[k],m);}});}
  /* A parameter or local of the method with a field's name hides that field. */
  function locals(m){var o2={},sn=[];m.params.forEach(function(p){o2[p.name]=1;});(function w(v){if(!v||typeof v!=='object'||sn.indexOf(v)>=0){return;}sn.push(v);if(Array.isArray(v)){v.forEach(w);return;}
    if(v.k==='decl'){v.decls.forEach(function(d){o2[d.name]=1;});}Object.keys(v).forEach(function(k){if(k!=='ran'&&k!=='ty'&&v[k]&&typeof v[k]==='object'){w(v[k]);}});})(m.body);return o2;}
  if(save&&save.body){shadow=locals(save);walk(save.body,save);}
  var unread=!adds&&!written&&!empty&&touched,L=list?C(list)+' list':'list field of the fake';
  g.save=adds?1:0;g.exists=green&&p2?1:0;
  /* Review r1 TDS-MSG-01: save is written but never ran, because exists already says the name is taken. */
  if(!adds&&written){return C('save')+' keeps the name, but it never ran: '+C('exists')+' says every name is already taken, so '+C('signup')+' never calls '+C('save')+'. '+C('exists')+' must answer from the names saved so far.';}
  if(unread){return !green?'A test is red: Output shows which one and why.':!p2?'The provided test is green, but the checker’s own test is not: on a fresh store it signs up '+C('"ada"')+' and then '+C('"bo"')+' (welcome for each), then each again (taken for each).':'Every test passes, but this check cannot follow how '+C('save')+' keeps the name, so it cannot tell whether the name reaches the list. That is the checker’s limit, not your mistake: to have it checked, keep the name in the list field directly, in '+C('save')+' or in a helper method of the fake.';}
  if(!adds){return empty?C('save')+' does nothing yet: keep the name it is given in the '+L+'.':C('save')+' does not put the name into the '+L+'. Keep each name it is given there.';}
  if(!green){var t=x.test('SignupServiceTest','secondSignupWithSameNameIsTaken');
   return t&&/but was: <welcome>/.test(t.message||'')?C('save')+' keeps the names, but '+C('exists')+' does not answer from them yet, so the second signup of '+C('"ada"')+' is welcome again. Answer from the list.':'A test is red: Output shows which one and why.';}
  if(!p2){return 'The provided test is green, but the checker’s own test is not: on a fresh store it signs up '+C('"ada"')+' and then '+C('"bo"')+' (welcome for each), then each again (taken for each). '+C('exists')+' must answer for the name it is asked about.';}
  return 'Your fake remembers: every test passes, and the checker’s own test on a fresh store finds each name welcome once and taken after that.';}}}
};
