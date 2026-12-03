var TOPIC={
acts:['context','linear','why','binary'],
predict:{correct:'a',
 why:{
 a:'Each look halves what is left (1,000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1), so about ten looks find the name or rule it out.',
 b:'Halving shrinks the range far faster than that: after 10 looks fewer than one name is left.',
 c:'About 500 is the typical cost of checking names one by one from the start, not of halving.',
 d:'1,000 is the worst case of checking every name one by one; halving never needs that many.'}},
/* Main's multiple-choice check (Activity 4 on main), without the confidence step: one retry as a second question, then reveal. */
mcq:{3:{A:{correct:'c',
  why:{a:'on unsorted input it can discard the half that holds the target and report a present value as missing.',b:'each check halves the range, so doubling the length adds about one check.',c:'the comparison with <code>a[mid]</code> decides which half to throw away, which is safe only for sorted input.',d:'a target at index 0 takes linear search one check, while binary search starts in the middle.'},
  miss:{a:'On unsorted input, binary search can throw away the half that holds the target and wrongly report it missing.',b:'Halving means doubling the array adds only about one extra check.',d:'Not always: if the target is the first element, linear search finds it with a single check.'},
  hint:'Ask what the comparison with the middle value relies on.'},
 B:{correct:'b',
  why:{a:'11 would fit only one doubling; a thousand times more data is about ten doublings.',b:'2 to the power 20 is about a million, so about 20 halvings reach one element.',c:'10,000 would mean the checks grew a thousand times, like linear search; halving grows far slower.',d:'1,000,000 is linear search checking every element.'}}}},
code:{
 /* Search.java holds the method only; the page's main (described on the page) calls it on six examples. */
 2:{file:'Search.java',cls:'Search',mode:'methods',
  main:'int[] a = {4, 8, 15, 16, 23, 42};\nSystem.out.println(indexOf(a, 15));\nSystem.out.println(indexOf(a, 4));\nSystem.out.println(indexOf(a, 42));\nSystem.out.println(indexOf(a, 7));\nint[] none = {};\nSystem.out.println(indexOf(none, 1));\nint[] twice = {5, 3, 5};\nSystem.out.println(indexOf(twice, 5));\n',
  goals:['found','missing'],check:function(x){var C=x.C,g=x.g;
  if(x.stage==='error'||x.stage==='limit'){return null;}
  var ms=(x.r1.compile.prog&&x.r1.compile.prog.methods)||[],m=ms.filter(function(k){return k.name==='indexOf';})[0];
  if(!m||x.J.tyName(m.ret)!=='int'||m.params.length!==2||x.J.tyName(m.params[0].type)!=='int[]'||x.J.tyName(m.params[1].type)!=='int'){g.found=0;g.missing=0;return 'Keep the first line from the starter: '+C('static int indexOf(int[] a, int target)')+'.';}
  /* ALS-SRC-01: after the six calls in the page's table the check also tries arrays and targets the page never shows,
     so a method that returns fixed answers per target or length does not pass. */
  var A=[4,8,15,16,23,42],cases=[[A,15,2,'found'],[A,4,0,'found'],[A,42,5,'found'],[[5,3,5],5,0,'found'],[A,7,-1,'missing'],[[],1,-1,'missing'],
   [[9,8,7],8,1,'found',1],[[2,2],2,0,'found',1],[[1],1,0,'found',1],[A,16,3,'found',1],[[1],2,-1,'missing',1],[[9,8,7],10,-1,'missing',1]],bad={found:0,missing:0},early=0,fb=[],nFound=cases.filter(function(k){return k[3]==='found';}).length,pageOk=true,extraBad=false;
  cases.forEach(function(k){var label=C('indexOf({'+k[0].join(', ')+'}, '+k[1]+')'),p=x.probe('indexOf',[k[0].slice(),k[1]]),v;
   function miss(){bad[k[3]]++;if(k[4]){extraBad=true;}else{pageOk=false;}}
   if(!p){miss();fb.push(label+' could not be run.');return;}
   if(p.status==='exception'){miss();if(fb.some(function(t){return t.indexOf(C(p.err.type))>=0;})){return;}fb.push(label+' threw '+C(p.err.type)+(p.err.type==='ArrayIndexOutOfBoundsException'?': the loop reached an index past the last one. Indexes run from 0 while less than '+C('a.length')+'.':'.'));return;}
   if(p.status!=='ok'){miss();fb.push('The run on '+label+' stopped: a loop may never end.');return;}
   v=+p.value;if(v===k[2]){return;}
   miss();if(k[2]!==-1&&v===-1){early++;}
   fb.push(label+' gave '+v+', not '+k[2]+'.'+(k[2]===-1?' Return '+C('-1')+' only after every index has been checked.':v===-1?' Is '+C('-1')+' returned before the loop reaches index '+k[2]+'?':k[0].length===3?' Return as soon as you find the first match.':''));});
  g.found=bad.found?0:1;g.missing=!bad.missing&&!early?1:0;
  if(early===nFound){return 'Every call gave '+C('-1')+', even for targets that are in the array: add a loop that checks each index in order and returns the index of a match.';}
  if(g.found&&g.missing){return 'Every call returns the first matching index, or '+C('-1')+' after checking every element.';}
  if(pageOk&&extraBad&&fb.length){return 'The six calls in the table are right, but the check also tries arrays and targets the page does not show: '+fb[0]+' Search whatever array and target come in, not answers for these examples.';}
  return fb.slice(0,2).join(' ');}},
 /* The binary search tracer, ported from main's runtime: every trace matches a real JDK run of the same search. */
 4:{goals:['present','missing'],
  A:[3,7,11,15,19,23,27,31,36,41,45,52,58,63,70,77],
  init:function(){return {t:null,low:0,high:15,checks:0,done:false,log:[]};},
  render:function(x){var s=x.st,A=TOPIC.code[4].A,el=document.getElementById('bs-cells');if(!s||!el){return;}
   var live=s.low<=s.high,m=live?Math.floor((s.low+s.high)/2):-1;
   var h=A.map(function(v,k){var cls=[],tags=[];
    if(s.t!==null&&(k<s.low||k>s.high)){cls.push('is-out');}
    if(s.t!==null&&k===m&&!s.done){cls.push('is-mid');}
    if(s.t!==null&&s.done==='found'&&k===m){cls.push('is-on');}
    if(s.t!==null){if(k===s.low){tags.push('low');}if(k===m&&live){tags.push('mid');}if(k===s.high){tags.push('high');}}
    return '<li'+(cls.length?' class="'+cls.join(' ')+'"':'')+'><span class="v">'+v+'</span><span class="i">['+k+']</span>'+(tags.length?'<span class="tag">'+tags.join(' ')+'</span>':'')+'</li>';}).join('');
   if(el.innerHTML!==h){el.innerHTML=h;}
   document.getElementById('bs-bounds').textContent=s.t===null?'Choose a target to start.':(s.done?('Target '+s.t+(s.done==='found'?' found at index '+m:' is missing')+' after '+s.checks+' check'+(s.checks===1?'':'s')+'.'):(live?'Target '+s.t+': low = '+s.low+', high = '+s.high+', mid = '+m+', and a[mid] is '+A[m]+'.':'Target '+s.t+': low = '+s.low+' is now greater than high = '+s.high+'.'));
   Array.prototype.forEach.call(document.querySelectorAll('#bs-targets button'),function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-pep-act').slice(1)===s.t));});
   var out=document.getElementById('out-bs'),txt=s.t===null?'':'target = '+s.t+'\n'+(s.log.length?s.log.join('\n'):'low = 0, high = 15');if(out.textContent!==txt){out.textContent=txt;}},
  act:function(x){var s=x.st,A=TOPIC.code[4].A,C=x.C,g=x.g;
   if(/^t\d+$/.test(x.act)){s.t=+x.act.slice(1);s.low=0;s.high=15;s.checks=0;s.done=false;s.log=[];return null;}
   if(s.t===null){x.ok=true;return 'Choose a target first.';}
   if(s.done){x.ok=true;return 'This trace is finished. Choose another target to trace again.';}
   var live=s.low<=s.high,m=live?Math.floor((s.low+s.high)/2):-1,v=live?A[m]:null,right=!live?'missing':(v===s.t?'found':(s.t>v?'higher':'lower'));
   if(x.act!==right){var why={higher:'the target '+s.t+' is larger than '+C('a[mid]')+' = '+v+', so everything up to '+C('mid')+' is too small.',lower:'the target '+s.t+' is smaller than '+C('a[mid]')+' = '+v+', so everything from '+C('mid')+' on is too big.',found:C('a[mid]')+' = '+v+' is the target.',missing:C('low')+' = '+s.low+' has passed '+C('high')+' = '+s.high+', so nothing is left to check.'};
    return 'Not that step: '+why[right]+' Nothing changed; try the step that matches.';}
   x.ok=true;if(live){s.checks++;}
   if(x.act==='higher'){s.low=m+1;s.log.push('mid '+m+' holds '+v+': '+s.t+' is larger, low = '+s.low);}
   else if(x.act==='lower'){s.high=m-1;s.log.push('mid '+m+' holds '+v+': '+s.t+' is smaller, high = '+s.high);}
   else if(x.act==='found'){s.done='found';s.log.push('mid '+m+' holds '+v+': found at index '+m);g.present=1;}
   else{s.done='missing';s.log.push('low '+s.low+' > high '+s.high+': '+s.t+' is missing, return -1');g.missing=1;}
   if(s.done){return 'Done in '+s.checks+' check'+(s.checks===1?'':'s')+'. Linear search would need '+(s.done==='found'?(A.indexOf(s.t)+1):16)+'.'+(g.present&&!g.missing?' Trace target 40 next.':'');}
   return 'Correct step. '+(s.low<=s.high?'Read the new '+C('a[mid]')+'.':'Now '+C('low')+' is greater than '+C('high')+'.');}}}
};
