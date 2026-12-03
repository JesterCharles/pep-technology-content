var TOPIC={
acts:['context','mock-or-fake','stub-and-verify'],
predict:{correct:'b',
 why:{
 a:'A mock does not approve payments on its own; until you stub <code>charge</code>, it returns a default value.',
 b:'An unstubbed Mockito method returns a default value, and for a <code>boolean</code> that is <code>false</code>.',
 c:'The mock exists, so calling a method on it is fine; a <code>boolean</code> result cannot be <code>null</code>.',
 d:'Mockito supplies the object at run time; calling an interface method through it compiles normally.'}},
code:{
 /* Main's Activity 3 question, unchanged; explanations are main's without their Correct / Not quite lead. The engine's
    one multiple-choice widget hosts it (engine.js header). */
 2:{mcq:{name:'a-2',key:'b',why:{
  a:'It can work, but the test must script every intermediate cart by hand and breaks if the service changes how often it saves.',
  b:'The fake remembers each save, so every find returns the latest cart naturally, and the test only asserts on the final total.',
  c:'That checks how many times the code saved, not whether the total is right.',
  d:'That turns a fast unit test into an integration test with setup and shared state; use it for database behavior, not cart totals.'}}},
 /* Main's checker intent: each of the four steps is in the test and runs (a Mailer mock, a when(...charge...).thenReturn
    stub, an assertion on pay's result, verify(...).send(...)); the test passes; it fails when pay is emptied and when
    Checkout never sends the receipt. Widened from main: the Mailer mock may be a field (as the gateway is), and the
    assertion may be on a variable that holds pay's result, so it is judged by a Checkout that reports failure. Widened
    after review r1 (TE-MCK-02, MCK-NAME-01): a step may sit in a helper method or a @BeforeEach method, and the test
    method may be renamed; every @Test method of CheckoutTest counts. */
 3:{file:'CheckoutTest.java',cls:'CheckoutTest',goals:['mock','stub','pay','verify'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  var tms=x.testMethods('CheckoutTest'),m=tms[0],
   es=[].concat.apply([],tms.map(function(k){return x.flow('CheckoutTest',k.name);})),
   mineT=function(r){return (r?r.tests:x.tests).filter(function(k){return k.cls==='CheckoutTest';});};
  function ran(fn){return es.some(function(s){return s.calls.some(function(c){return c.k==='call'&&c.ran&&fn(c);});});}
  function call(n,name){return !!n&&n.k==='call'&&n.name===name;}
  var mk=false,seen=[];
  function walk(n){if(!n||typeof n!=='object'||seen.indexOf(n)>=0){return;}seen.push(n);if(Array.isArray(n)){n.forEach(walk);return;}
   if(n.k==='call'&&n.name==='mock'&&n.ran&&n.args&&n.args[0]&&n.args[0].k==='classlit'&&n.args[0].name==='Mailer'){mk=true;}
   Object.keys(n).forEach(function(k){if(k!=='ran'&&n[k]&&typeof n[k]==='object'){walk(n[k]);}});}
  x.types().filter(function(t){return t.name==='CheckoutTest';}).forEach(walk);
  var st=ran(function(c){return c.name==='thenReturn'&&call(c.recv,'when')&&call(c.recv.args[0],'charge');}),
   paid=ran(function(c){return c.name==='pay';}),
   asserted=ran(function(c){return /^assert/.test(c.name);}),
   vf=ran(function(c){return c.name==='send'&&call(c.recv,'verify');}),
   mt=mineT(),pass=mt.length>0&&mt.every(function(k){return k.status==='pass';}),t=mt.filter(function(k){return k.status!=='pass';})[0]||mt[0],
   prod=x.prelude[0].code,
   fails=function(r){return r.compiled&&mineT(r).some(function(k){return k.status!=='pass';});},
   catchesResult=false,red=false;
  if(pass&&paid&&asserted){catchesResult=fails(x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace('            return true;','            return false;')}]}));}
  if(pass&&vf){red=fails(x.rerun({blank:{'Checkout.pay':1}}))&&fails(x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace('            mailer.send(email,\n                        "Paid " + cents);\n','')}]}));}
  g.mock=mk?1:0;g.stub=st?1:0;g.pay=pass&&paid&&catchesResult?1:0;g.verify=pass&&vf&&red?1:0;
  if(!m){return 'There is no '+C('@Test')+' method in '+C('CheckoutTest')+': keep '+C('paidOrderSendsReceipt')+' with its '+C('@Test')+' line.';}
  if(!mk){return 'Start under the first TODO: create a mock '+C('Mailer')+' the same way the '+C('gateway')+' field creates its mock.';}
  if(!st){return 'The '+C('Mailer')+' mock is there. Next, stub the gateway: '+C('when(...)')+' with the '+C('charge')+' call that '+C('pay')+' will make, then '+C('.thenReturn(...)')+' with the answer that lets the payment go through.';}
  if(!paid){return 'The stub is in place. Now build a '+C('Checkout')+' from the two mocks, call '+C('pay')+', and assert that it reports success.';}
  if(t&&!pass){return C(t.name)+' is red: Output shows which line failed and why. Compare the values in your stub, your '+C('pay')+' call and your '+C('verify')+' line with what '+C('pay')+' does.';}
  if(!catchesResult){return 'Your test calls '+C('pay')+', but it would still pass if '+C('pay')+' reported failure. Assert on what '+C('pay')+' returns.';}
  if(!vf){return 'Payment is checked. Last step: '+C('verify')+' that the mailer was asked to '+C('send')+' the receipt '+C('pay')+' builds, to your address.';}
  if(!red){return 'The test passes, but it would also pass if '+C('pay')+' did nothing or never sent the receipt. Verify the '+C('send')+' call itself, with the address and text '+C('pay')+' uses.';}
  return 'Stubbed, paid and verified: your test passes, and it fails if '+C('pay')+' does nothing, reports failure or never sends the receipt.';}}}
};
