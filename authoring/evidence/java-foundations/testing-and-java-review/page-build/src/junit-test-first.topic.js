var TOPIC={
acts:['context','red-green','assert-throws'],
predict:{correct:'b',
 why:{
 a:'<code>assertEquals</code> compares the two values; 2 and 3 differ, so the assertion fails.',
 b:'The first argument is the expected value (2) and the second is the actual value the code produced (3), so JUnit reports that order.',
 c:'That swaps the roles. In JUnit the expected value comes first, so 2 is expected and 3 is what the code returned.',
 d:'A wrong value is a failed test, not a compile error: the code compiles and runs, then the assertion fails.'}},
code:{
 /* Main's checker intent: arrange, act, assert in order; red with an empty deposit; green; deposit adds any amount. */
 2:{file:'WalletTest.java',cls:'WalletTest',goals:['test','deposit'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  /* Widened after review r1 (JTF-LOCAL-01, JTF-ARR-01): the Wallet may be made in a field, a @BeforeEach method or a
     helper; the assertion may read balance() through a local (int, var or boolean) or a helper. */
  function order(m){var es=x.flow('WalletTest',m.name),iNew=-1,iAct=-1,iAs=-1,bal={};
   es.forEach(function(s,i){var has=function(f){return s.calls.some(f);},
    onBal=has(function(c){return c.k==='call'&&c.name==='balance';})||s.names.some(function(n){return bal[n];});
    if(onBal){s.decl.forEach(function(n){bal[n]=1;});}
    if(iNew<0&&has(function(c){return c.k==='new'&&c.ty&&c.ty.name==='Wallet';})){iNew=i;}
    if(iAct<0&&has(function(c){return c.k==='call'&&c.name==='deposit';})){iAct=i;}
    if(iAs<0&&iAct>=0&&i>=iAct&&onBal&&has(function(c){return c.k==='call'&&/^assert(Equals|True|False)$/.test(c.name);})){iAs=i;}});
   return iNew>=0&&iAct>=iNew&&iAs>=iAct;}
  var tests=x.testMethods('WalletTest'),aaa=tests.filter(order),red=false;
  if(aaa.length){var b=x.rerun({blank:{'Wallet.deposit':1}});red=b.compiled&&aaa.some(function(m){var t=x.test('WalletTest',m.name,b);return !!t&&t.status==='fail';});}
  var green=x.allPass(),amounts=false;
  if(green){var o=x.own('class WalletAmountsCheck {\n    @Test\n    void depositsAddUp() {\n        Wallet w = new Wallet();\n        w.deposit(7);\n        assertEquals(7, w.balance());\n        w.deposit(5);\n        assertEquals(12, w.balance());\n    }\n\n    @Test\n    void anotherAmount() {\n        Wallet w = new Wallet();\n        w.deposit(30);\n        assertEquals(30, w.balance());\n    }\n}'),
   ot=o.tests.filter(function(t){return t.cls==='WalletAmountsCheck';});amounts=ot.length===2&&ot.every(function(t){return t.status==='pass';});}
  g.test=aaa.length&&red?1:0;g.deposit=green&&amounts?1:0;
  if(!tests.length){return 'There is no '+C('@Test')+' method in '+C('WalletTest')+' yet. Write one under the TODO, with '+C('@Test')+' on the line above its header.';}
  if(!aaa.length){return 'Your test needs the three parts in order: create a '+C('Wallet')+' (arrange), call '+C('deposit')+' (act), then '+C('assertEquals')+' or '+C('assertTrue')+' on '+C('balance()')+' (assert).';}
  if(!red){return 'Your test still passes while '+C('deposit')+' is empty, so it cannot catch the missing code. Assert the balance you expect after the deposit.';}
  if(!green){g.sawRed=1;return 'Red, as it should be: your test fails while '+C('deposit')+' does nothing, so it can catch the missing code. Now make '+C('deposit')+' add '+C('amount')+' to '+C('balance')+', and run the tests again.';}
  if(!amounts){return 'Your test is green, but the checker’s own tests are not: they deposit 7 and then 5 into one wallet and expect 12, and 30 into a fresh one. '+C('deposit')+' must add each amount to the balance.';}
  if(!g.sawRed){return 'Green, but no run showed this test red before '+C('deposit')+' was filled in. The checker emptied '+C('deposit')+' for you, and your test failed there, so it does catch the missing code. At work, run the new test once before you write the code.';}
  return 'Red, then green: your test caught the empty '+C('deposit')+', and '+C('deposit')+' now passes it and the checker’s own tests.';}},
 /* Main's checker intent: assertThrows with IllegalStateException.class and a lambda calling withdraw; green; red if withdraw did nothing. */
 3:{file:'AccountTest.java',cls:'AccountTest',goals:['arrange','refuse'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  /* Widened after review r1 (JTF-ARR-01, TE-JUT-03, JTF-NAME-01): the Account may be made in a field, a @BeforeEach method
     or a helper, the lambda may call withdraw through a helper, and the test method may be renamed. */
  var isAt=function(c){return c.k==='call'&&c.name==='assertThrows';},
   fits=function(c){return isAt(c)&&c.args.length>=2&&c.args[0].k==='classlit'&&c.args[0].name==='IllegalStateException'&&c.args[1].k==='lambda';},
   info=function(k){var es=x.flow('AccountTest',k.name),ats=es.filter(function(s){return s.calls.some(isAt);});
    return {k:k,made:es.some(function(s){return s.calls.some(function(c){return c.k==='new'&&c.ty&&c.ty.name==='Account';});}),ats:ats,
     uses:ats.some(function(s){return s.calls.some(fits)&&s.calls.some(function(c){return c.k==='call'&&c.name==='withdraw';});})};},
   all=x.testMethods('AccountTest').map(info),
   pick=all.filter(function(i){return i.uses;})[0]||all.filter(function(i){return i.k.name==='withdrawingTooMuchIsRefused';})[0]||all[0],
   m=pick&&pick.k,made=!!pick&&pick.made,ats=pick?pick.ats:[],uses=!!pick&&pick.uses,
   t=m?x.test('AccountTest',m.name):null,green=x.allPass(),catches=false;
  if(uses){var b=x.rerun({blank:{'Account.withdraw':1}}),bt=x.test('AccountTest',m.name,b);catches=!!bt&&bt.status==='fail';}
  g.arrange=made?1:0;g.refuse=uses&&green&&catches?1:0;
  if(!m){return 'There is no '+C('@Test')+' method in '+C('AccountTest')+': keep '+C('withdrawingTooMuchIsRefused')+' with its '+C('@Test')+' line.';}
  if(t&&t.status==='error'&&t.exception==='IllegalStateException'){return 'The test stopped with an error: '+C('withdraw')+' threw before '+C('assertThrows')+' could catch it. Make the call inside the lambda passed to '+C('assertThrows')+', not on a line of its own.';}
  if(!made){return 'Arrange first: the test creates no '+C('Account')+'. Give it an opening balance you choose.';}
  if(!ats.length){return 'The '+C('Account')+' is arranged. Now check the refusal with '+C('assertThrows')+': the exception class, then a lambda that withdraws too much.';}
  if(!uses){var cls=ats.map(function(s){return s.calls.filter(isAt)[0];})[0],a0=cls&&cls.args[0];
   if(a0&&a0.k==='classlit'&&a0.name!=='IllegalStateException'){return C(a0.name+'.class')+' is not the type '+C('withdraw')+' names in its '+C('throw')+' line. JUnit also accepts a supertype, but this task asks for the exact type: read '+C('Account.java')+'.';}
   return C('assertThrows')+' needs two arguments here: '+C('IllegalStateException.class')+', then a lambda '+C('() ->')+' that calls '+C('withdraw')+'.';}
  if(!green){return t&&/nothing was thrown/i.test(t.message||'')?'Nothing was thrown: '+C('withdraw')+' refuses only an amount larger than the balance. Withdraw more than the opening balance.':'The test is red: Output shows why.';}
  if(!catches){return 'The test passes, but it would still pass if '+C('withdraw')+' did nothing. Check the refusal itself with '+C('assertThrows')+'.';}
  return 'Refused, as it should be: your test passes, and it would fail if '+C('withdraw')+' let the withdrawal through.';}}}
};
