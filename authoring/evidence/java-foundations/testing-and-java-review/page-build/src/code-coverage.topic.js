/* Main's coverage view (PepJunit.statementLines + renderCoverage), ported: PepTest records the Shipping lines and
   if-branches each run executed; every statement line is marked fully, partly or not covered, with the branch
   count on if lines. Like main, it marks statement lines and if-branches only, not bytecode instructions. */
var COV={
 lines:function(code){var lines={},branches={};
  try{var u=PepTest.parse(code,'x');
   var walk=function(s){if(!s){return;}if(s.k==='block'){s.body.forEach(walk);return;}lines[s.line]=true;
    if(s.k==='if'){branches[s.line]=true;walk(s.th);walk(s.el);}if(s.k==='foreach'){walk(s.body);}};
   u.types.forEach(function(t){t.methods.forEach(function(m){if(m.body){walk(m.body);}});t.ctors.forEach(function(k){walk(k.body);});});}catch(e){}
  return {lines:lines,branches:branches};},
 esc:function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});},
 /* res: a PepTest result run with cover {Shipping:1}, or null for "not run yet". Returns the counts it drew. */
 view:function(res){var box=document.getElementById('cov-3'),pre=document.querySelector('[data-pep-prelude="3"]');if(!box||!pre){return null;}
  var code=pre.textContent,sl=COV.lines(code),data=res&&res.coverage&&res.coverage.Shipping||{lines:{},branches:{}},
   ran=!!(res&&res.compiled&&res.tests.length),counts={full:0,part:0,none:0},bTotal=0,bHit=0;
  var html=code.replace(/\n$/,'').split('\n').map(function(text,k){var ln=k+1,state='',label='',bnote='';
   if(sl.lines[ln]&&ran){var hit=data.lines[ln];
    if(sl.branches[ln]){var b=data.branches[ln]||{t:0,f:0},n=(b.t?1:0)+(b.f?1:0);bTotal+=2;bHit+=n;
     if(n===0){state='none';label='not covered';bnote='branches: 0 of 2 taken';}
     else if(n===1){state='part';label='partly covered';bnote='branches: 1 of 2 taken (only the '+(b.t?'true':'false')+' side ran)';}
     else{state='full';label='fully covered';bnote='branches: 2 of 2 taken';}}
    else if(hit){state='full';label='fully covered';}else{state='none';label='not covered';}
    counts[state]++;}
   return '<li class="pep-cov__line'+(state?' is-'+state:'')+'"><span class="ln">'+ln+'</span><span class="code">'+(COV.esc(text)||' ')+'</span>'+(state?'<span class="pep-cov__state">'+label+(bnote?'; '+bnote:'')+'</span>':'')+'</li>';}).join('');
  var total=counts.full+counts.part+counts.none;box.querySelector('ol').innerHTML=html;
  box.querySelector('[data-cov-summary]').textContent=ran?'Lines: '+(counts.full+counts.part)+' of '+total+' executed ('+counts.part+' partly). Branches: '+bHit+' of '+bTotal+' taken.':'Not run yet: press Run tests to see which lines and branches your tests execute.';
  return {ran:ran,lines:counts.full+counts.part,total:total,bHit:bHit,bTotal:bTotal};}
};

var TOPIC={
acts:['context','what-coverage-proves','cover-the-branches'],
predict:{correct:'b',
 why:{
 a:'The line ran, but an <code>if</code> has two outcomes and only one of them happened.',
 b:'With 20 the condition is false every time, so the true branch, <code>cost = 0;</code>, never runs. A line whose decision went only one way is partly covered.',
 c:'Every call to <code>cost</code> evaluates this condition, so the line is reached.',
 d:'Decision lines are exactly where branch coverage is measured.'}},
code:{
 /* Main's Activity 3 question, unchanged; explanations are main's without their Correct / Not quite lead. The engine's
    one multiple-choice widget hosts it (engine.js header). */
 2:{mcq:{name:'a-2',key:'b',why:{
  a:'Coverage only shows that the lines ran; nothing compares a result with an expected value.',
  b:'With no assertion, the test passes whatever the method returns, so full coverage proves nothing about correctness.',
  c:'JUnit passes a test that finishes without an exception, with or without assertions.',
  d:'Coverage counts executed code, and both branches of both <code>if</code>s run here.'}}},
 /* Main's checker intent: largeOrderShipsFree and expressOrderAddsTen each pass and each fails when its branch is broken
    on purpose (free shipping dropped; express adding nothing); every branch is taken and every statement line runs;
    every test passes and runs at least one assertion. Grouped by the starter's two TODOs. */
 3:{file:'ShippingTest.java',cls:'ShippingTest',goals:['free','express'],
  render:function(x){var o=document.getElementById('out-3');if(o&&o.querySelector('.pep-editor__empty')){COV.view(null);}},
  check:function(x){var C=x.C,g=x.g;
  var r=x.MJ.test(x.cfg.file,x.src,{prelude:x.prelude,cover:{Shipping:1}}),cv=COV.view(r.compiled?r.res:null);
  if(x.stage!=='ran'){return null;}
  var passes=function(rr,n){var t=x.test('ShippingTest',n,rr);return !!t&&t.status==='pass';},
   prod=x.prelude[0].code,
   brk=function(a,b){return x.rerun({prelude:[{file:x.prelude[0].file,code:prod.replace(a,b)}]});},
   green=x.allPass(),asserted=x.tests.length>0&&x.tests.every(function(t){return t.assertions>0;}),
   free=passes(null,'largeOrderShipsFree'),exp=passes(null,'expressOrderAddsTen'),freeRed=false,expRed=false;
  if(free){var nf=brk('cost = 0;','cost = 5;');freeRed=nf.compiled&&!passes(nf,'largeOrderShipsFree');}
  if(exp){var ne=brk('cost = cost + 10;','cost = cost + 0;');expRed=ne.compiled&&!passes(ne,'expressOrderAddsTen');}
  var full=!!cv&&cv.ran&&cv.lines===cv.total&&cv.bHit===cv.bTotal,ok=green&&asserted;
  g.free=free&&freeRed?1:0;g.express=exp&&expRed&&ok&&full?1:0;
  var none=function(n){var t=x.test('ShippingTest',n);return !!t&&!t.assertions;};
  var named=['largeOrderShipsFree','expressOrderAddsTen'].filter(function(n){return !x.test('ShippingTest',n);});
  if(named.length){return 'Keep the test method '+C(named[0])+' with its '+C('@Test')+' line: the check looks for it by name.';}
  if(!green){return 'A test is red: Output shows which one, the value it expected and the value '+C('cost')+' returned. Work the cost out by hand from the rules: start at 5, 0 for orders of 50 or more, then add 10 for express.';}
  if(!freeRed){return none('largeOrderShipsFree')?C('largeOrderShipsFree')+' runs no assertion, so it passes whatever '+C('cost')+' returns, even if free shipping were dropped. Choose a total that takes the true side of the first '+C('if')+', and assert the cost you expect.':C('largeOrderShipsFree')+' would still pass if free shipping were dropped. Choose a total that takes the true side of the first '+C('if')+', and assert the cost you expect.';}
  if(!expRed){return none('expressOrderAddsTen')?C('largeOrderShipsFree')+' is done. '+C('expressOrderAddsTen')+' runs no assertion yet, so it would pass even if express added nothing. Pass '+C('true')+' for '+C('express')+', and assert the cost you expect.':C('expressOrderAddsTen')+' would still pass if express added nothing. Pass '+C('true')+' for '+C('express')+', and assert the cost you expect.';}
  if(!asserted){return 'Both new tests catch a broken branch, but another test runs no assertion, so it could not catch a wrong cost. Give every test an '+C('assertEquals')+' of the cost you expect.';}
  if(!full){return 'Both new tests catch a broken branch, but the coverage view still shows a line or branch that no test reaches. Read it and send that decision the other way.';}
  return 'Every line runs and both '+C('if')+' lines show 2 of 2 branches, and each new test fails when the branch it covers is broken on purpose.';}}}
};
