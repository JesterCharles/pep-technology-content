/* Main's single-question choice (its Activity 3), hosted by the engine's apply hook: a wrong first answer is marked
   and leaves one more try on the same options; a second miss shows the answer and locks, with no credit, until
   Restart activity (the sweep's rule for multiple-choice questions). Check stays disabled until an option is chosen. */
function pepChoice(n,cfg){var S=null,d=document,bound=false;
 function $(id){return d.getElementById(id);}
 function radios(){return Array.prototype.slice.call(d.querySelectorAll('input[name="a-'+n+'"]'));}
 function lab(i){return i.closest('label');}
 function text(i){var s=lab(i).querySelector('.ot');return s?s.innerHTML:i.value;}
 function badges(l,arr){var w=l.querySelector('.why');if(!w){w=d.createElement('span');w.className='why';w.innerHTML='<span class="badges"></span>';l.appendChild(w);}
  var b=w.querySelector('.badges');arr.forEach(function(a){var s=d.createElement('span');s.className='badge '+a[1];s.textContent=a[0];b.appendChild(s);});}
 function sync(){var b=$('apply-'+n);if(!b||!S){return;}b.disabled=S.locked||S.done||!radios().some(function(i){return i.checked&&!i.disabled;});}
 function list(){return '</p><ul>'+radios().map(function(i){return '<li><span class="on">'+text(i)+'</span>: '+cfg.expl[i.value]+'</li>';}).join('')+'</ul><p>';}
 function init(){S={att:0,locked:false,done:false,msg:''};
  radios().forEach(function(i){var l=lab(i);l.classList.remove('right','wrong');var w=l.querySelector('.why');if(w){w.remove();}});
  if(!bound){bound=true;d.addEventListener('change',function(e){if(e.target&&e.target.name==='a-'+n){sync();}});}
  return S;}
 function apply(x){var c=radios().filter(function(i){return i.checked&&!i.disabled;})[0];
  if(S.locked||S.done||!c){x.ok=true;return S.msg||'Choose an answer first.';}
  var ok=c.value===cfg.ok,l=lab(c);l.classList.add(ok?'right':'wrong');badges(l,[['Your answer','me'],ok?['✓ Correct','ok']:['✗ Not this one','no']]);
  if(ok){x.g.answer=1;S.done=true;S.msg='<strong>'+(S.att?'Correct on your second try.':'Correct.')+'</strong> '+cfg.expl[c.value]+list();}
  else if(!S.att){S.att=1;c.checked=false;c.disabled=true;S.msg='<strong>Not yet.</strong> '+cfg.expl[c.value]+' Choose again from the other options.';}
  else{S.locked=true;var r=radios().filter(function(i){return i.value===cfg.ok;})[0];radios().forEach(function(i){i.disabled=true;});
   if(r){lab(r).classList.add('right');badges(lab(r),[['✓ Correct answer','ok']]);}
   S.msg='<strong>Not this time.</strong> '+cfg.expl[c.value]+'</p><p><strong>The answer:</strong> '+(r?text(r):'')+'. '+cfg.expl[cfg.ok]+list()+'To try this question again, use Restart activity.';}
  sync();return S.msg;}
 /* The engine's generic "stays open until it passes" line does not fit a locked question; say only what is true. */
 function render(){sync();var fb=$('fb-'+n);if(fb&&S&&S.locked){var t='You can go on with Continue now and come back to this task later. It stays open until it passes.';if(fb.innerHTML.indexOf(t)>=0){fb.innerHTML=fb.innerHTML.replace(t,'You can go on with Continue now.');}}}
 return {goals:['answer'],init:init,render:render,apply:apply};}

var TOPIC={
acts:['context','mock-or-fake','stub-and-verify'],
predict:{correct:'b',
 why:{
 a:'A mock does not approve payments on its own; until you stub <code>charge</code>, it returns a default value.',
 b:'An unstubbed Mockito method returns a default value, and for a <code>boolean</code> that is <code>false</code>.',
 c:'The mock exists, so calling a method on it is fine; a <code>boolean</code> result cannot be <code>null</code>.',
 d:'Mockito supplies the object at run time; calling an interface method through it compiles normally.'}},
code:{
 /* Main's Activity 3 question, unchanged; explanations are main's without their Correct / Not quite lead. */
 2:pepChoice(2,{ok:'b',expl:{
  a:'It can work, but the test must script every intermediate cart by hand and breaks if the service changes how often it saves.',
  b:'The fake remembers each save, so every find returns the latest cart naturally, and the test only asserts on the final total.',
  c:'That checks how many times the code saved, not whether the total is right.',
  d:'That turns a fast unit test into an integration test with setup and shared state; use it for database behavior, not cart totals.'}}),
 /* Main's checker intent: each of the four steps is in the test and runs (a Mailer mock, a when(...charge...).thenReturn
    stub, an assertion on pay's result, verify(...).send(...)); the test passes; it fails when pay is emptied and when
    Checkout never sends the receipt. Widened from main: the Mailer mock may be a field (as the gateway is), and the
    assertion may be on a variable that holds pay's result, so it is judged by a Checkout that reports failure. */
 3:{file:'CheckoutTest.java',cls:'CheckoutTest',goals:['mock','stub','pay','verify'],check:function(x){var C=x.C,g=x.g;
  if(x.stage!=='ran'){return null;}
  var mine=function(k){return k.cls==='CheckoutTest'&&k.name==='paidOrderSendsReceipt';},
   m=x.testMethods().filter(mine)[0];
  function ran(fn){return !!m&&m.stmts.some(function(s){return s.calls.some(function(c){return c.node&&c.node.ran&&fn(c);});});}
  function call(n,name){return !!n&&n.k==='call'&&n.name===name;}
  var mk=false,seen=[];
  function walk(n){if(!n||typeof n!=='object'||seen.indexOf(n)>=0){return;}seen.push(n);if(Array.isArray(n)){n.forEach(walk);return;}
   if(n.k==='call'&&n.name==='mock'&&n.ran&&n.args&&n.args[0]&&n.args[0].k==='classlit'&&n.args[0].name==='Mailer'){mk=true;}
   Object.keys(n).forEach(function(k){if(k!=='ran'&&n[k]&&typeof n[k]==='object'){walk(n[k]);}});}
  x.types().filter(function(t){return t.name==='CheckoutTest';}).forEach(walk);
  var st=ran(function(c){return c.name==='thenReturn'&&call(c.node.recv,'when')&&call(c.node.recv.args[0],'charge');}),
   paid=ran(function(c){return c.name==='pay';}),
   asserted=ran(function(c){return /^assert/.test(c.name);}),
   vf=ran(function(c){return c.name==='send'&&call(c.node.recv,'verify');}),
   t=x.test('CheckoutTest','paidOrderSendsReceipt'),pass=!!t&&t.status==='pass',
   prod=x.prelude[0].code,
   fails=function(r){var k=x.test('CheckoutTest','paidOrderSendsReceipt',r);return r.compiled&&!!k&&k.status!=='pass';},
   catchesResult=false,red=false;
  if(pass&&paid&&asserted){catchesResult=fails(x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace('            return true;','            return false;')}]}));}
  if(pass&&vf){red=fails(x.rerun({blank:{'Checkout.pay':1}}))&&fails(x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace('            mailer.send(email,\n                        "Paid " + cents);\n','')}]}));}
  g.mock=mk?1:0;g.stub=st?1:0;g.pay=pass&&paid&&catchesResult?1:0;g.verify=pass&&vf&&red?1:0;
  if(!m){return 'Keep the test method '+C('paidOrderSendsReceipt')+' with its '+C('@Test')+' line: the check looks for it by name.';}
  if(!mk){return 'Start under the first TODO: create a mock '+C('Mailer')+' the same way the '+C('gateway')+' field creates its mock.';}
  if(!st){return 'The '+C('Mailer')+' mock is there. Next, stub the gateway: '+C('when(...)')+' with the '+C('charge')+' call that '+C('pay')+' will make, then '+C('.thenReturn(...)')+' with the answer that lets the payment go through.';}
  if(!paid){return 'The stub is in place. Now build a '+C('Checkout')+' from the two mocks, call '+C('pay')+', and assert that it reports success.';}
  if(t&&!pass){return C('paidOrderSendsReceipt')+' is red: Output shows which line failed and why. Compare the values in your stub, your '+C('pay')+' call and your '+C('verify')+' line with what '+C('pay')+' does.';}
  if(!catchesResult){return 'Your test calls '+C('pay')+', but it would still pass if '+C('pay')+' reported failure. Assert on what '+C('pay')+' returns.';}
  if(!vf){return 'Payment is checked. Last step: '+C('verify')+' that the mailer was asked to '+C('send')+' the receipt '+C('pay')+' builds, to your address.';}
  if(!red){return 'The test passes, but it would also pass if '+C('pay')+' did nothing or never sent the receipt. Verify the '+C('send')+' call itself, with the address and text '+C('pay')+' uses.';}
  return 'Stubbed, paid and verified: your test passes, and it fails if '+C('pay')+' does nothing, reports failure or never sends the receipt.';}}}
};
