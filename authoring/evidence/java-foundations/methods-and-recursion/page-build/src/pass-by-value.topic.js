/* Traces and the practice debugger, ported from main's page runtime (setupTrace, dbgMove, traceStatus, drawTrace).
   Each widget is #cf-<n> over the program in #src-<n>; the engine keeps its state in E.st (init) and calls render. */
var TW=(function(){
var d=document,cache={},EDS={};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function box(n){return d.getElementById('cf-'+n);}
function qa(sel,root){return Array.prototype.slice.call((root||d).querySelectorAll(sel));}
function trace(n){if(cache[n]){return cache[n];}
  var b=box(n),res=PepJava.run(d.getElementById('src-'+n).textContent,{trace:true,maxTrace:4000}),debug=b.hasAttribute('data-debugger'),ev=[];
  (res.trace||[]).forEach(function(e){if(!debug||e.kind==='line'||e.kind==='loop'||e.kind==='exception'){ev.push(e);}});
  return (cache[n]={ev:ev,out:res.out||'',debug:debug});}
function init(n){var t=trace(n),bps={};qa('input[data-bp]',box(n)).forEach(function(i){if(i.defaultChecked){bps[i.getAttribute('data-bp')]=true;}});
  return {pos:t.debug?-1:0,bps:bps,debugBps:{},did:{},seen:t.debug?[]:[{k:0,via:'start',from:-1}],msg:'',mcq:null,tries:0};}
function land(st,k,via){st.seen.push({k:k,via:via,from:st.pos});st.pos=k;}
function dbgMove(n,st,ok,toBreakpoint,via){var ev=trace(n).ev;
  for(var k=st.pos+1;k<ev.length;k++){if(toBreakpoint?st.bps[ev[k].line]:ok(ev[k])){land(st,k,via);return;}}
  land(st,ev.length,via);}
var FIN='The program finished. Step back or restart to look again.';
function act(n,st,a){var ev=trace(n).ev,cur=ev[st.pos];st.msg='';
  if(a==='back'){if(st.pos>0){land(st,st.pos-1,'back');}return;}
  if(a==='next'){if(st.pos<ev.length-1){land(st,st.pos+1,'next');}else{st.msg='End of the program: there are no more steps.';}return;}
  if(a==='restart'){st.pos=trace(n).debug?-1:0;return;}
  if(a==='debug'){st.did.debug=true;Object.keys(st.bps).forEach(function(l){st.debugBps[l]=true;});st.pos=-1;dbgMove(n,st,null,true,'debug');return;}
  if(a==='stop'){st.pos=-1;st.msg='Debug session stopped.';return;}
  if(st.pos<0){st.msg='Start a debug session first: press Debug.';return;}
  if(a==='resume'){dbgMove(n,st,null,true,'resume');return;}
  if(a==='into'){st.did.into=true;dbgMove(n,st,function(){return true;},false,'into');return;}
  if(!cur){st.msg=FIN;return;}
  var dp=cur.depth;
  if(a==='over'){st.did.over=true;dbgMove(n,st,function(e){return e.depth<=dp||!!st.bps[e.line];},false,'over');return;}
  if(a==='out'){st.did.out=true;dbgMove(n,st,function(e){return e.depth<dp||!!st.bps[e.line];},false,'out');}}
function strip(name){return name.replace(/^Main\./,'');}
function draw(n,st){var t=trace(n),b=box(n),ev=t.ev[st.pos];
  qa('.pep-listing > li',b).forEach(function(li){var on=ev&&Number(li.getAttribute('data-line'))===ev.line;li.classList.toggle('is-current',!!on);
    var m=li.querySelector('.mark');if(m){m.textContent=on?'▶':'';}if(on){li.setAttribute('aria-current','step');}else{li.removeAttribute('aria-current');}});
  qa('input[data-bp]',b).forEach(function(i){i.checked=!!st.bps[i.getAttribute('data-bp')];});
  var frames=b.querySelector('.pep-frames'),vars=b.querySelector('.pep-vars'),out=b.querySelector('.pep-trace__out'),counter=b.querySelector('.pep-trace__count'),status=b.querySelector('.pep-trace__status'),text;
  if(!ev){var notYet=t.debug&&st.pos<0;
    frames.innerHTML='<li>(no frames)</li>';vars.innerHTML='<dt>—</dt><dd>'+(notYet?'Not debugging yet':'Program finished')+'</dd>';
    out.textContent=notYet?'':t.out;if(counter){counter.textContent=notYet?'Not started':'Finished';}
    text=notYet?'Not debugging. Set a breakpoint if you like, then press Debug.':FIN;}
  else{var fs=ev.frames.slice().reverse(),top=ev.frames[ev.frames.length-1],own=top.vars.filter(function(v){return v.name!=='args';});
    frames.innerHTML=fs.map(function(f,k){return '<li'+(k===0?' class="is-top"':'')+'>'+esc(strip(f.name))+(k===0?' (top)':'')+'</li>';}).join('');
    vars.innerHTML=own.length?own.map(function(v){return '<dt>'+esc(v.name)+'</dt><dd>'+esc(v.value)+'</dd>';}).join(''):'<dt>—</dt><dd>no local variables yet</dd>';
    out.textContent=ev.out;if(counter){counter.textContent='Step '+(st.pos+1)+' of '+t.ev.length;}
    var what=ev.kind==='call'?'Entered '+strip(top.name)+': a new frame was pushed.':ev.kind==='return'?strip(top.name)+(ev.ret?' returns '+ev.ret:' finishes')+': its frame is popped next.':
      ev.kind==='exception'?'An exception was thrown on line '+ev.line+'.':(t.debug?'Paused before line '+ev.line+' runs.':'About to run line '+ev.line+'.');
    text=what+' '+own.map(function(v){return v.name+' = '+v.value;}).join(', ');}
  status.textContent=st.msg||text;}
/* One retry, then the explanation and the lock (main's MCQ rule). Returns {done, html}; done once right or revealed. */
function opt(name,v){var i=d.querySelector('input[name="'+name+'"][value="'+v+'"]');return i?i.closest('label').querySelector('.ot').innerHTML:esc(v);}
function lock(name,key,v,why){qa('input[name="'+name+'"]').forEach(function(i){i.disabled=true;var l=i.closest('label');
  if(i.value===key){l.classList.add('right');}else if(i.value===v){l.classList.add('wrong');}
  if(i.value===key||i.value===v){var w=d.createElement('span');w.className='why';w.innerHTML=why[i.value];l.appendChild(w);}});}
function unlock(name){qa('input[name="'+name+'"]').forEach(function(i){var l=i.closest('label');l.classList.remove('right','wrong');qa('.why',l).forEach(function(w){w.remove();});});}
function mcq(x,name,key,why,st){
  if(st.mcq){return {done:true,html:''};}
  var v=x.val(name);if(!v){return {done:false,html:'Choose an answer to the question, then press Check.'};}
  st.tries++;
  if(v===key){st.mcq='right';lock(name,key,v,why);return {done:true,html:'Correct. '+why[key]};}
  if(st.tries<2){return {done:false,html:'Not yet: one more try before the explanation appears.'};}
  st.mcq='revealed';lock(name,key,v,why);
  return {done:true,html:'Not quite. <strong>The answer is:</strong> '+opt(name,key)+'. '+why[key]};}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dbg],[data-step]');if(!b){return;}
  var f=b.closest('[id^="cf-"]'),n=f?+f.id.slice(3):0,E=EDS[n];if(!E){return;}
  act(n,E.st,b.getAttribute('data-dbg')||b.getAttribute('data-step'));draw(n,E.st);});
d.addEventListener('change',function(e){var i=e.target;if(!i.matches||!i.matches('input[data-bp]')){return;}
  var f=i.closest('[id^="cf-"]'),n=f?+f.id.slice(3):0,E=EDS[n];if(!E){return;}var ln=i.getAttribute('data-bp');
  if(i.checked){E.st.bps[ln]=true;}else{delete E.st.bps[ln];}
  E.st.msg=(i.checked?'Breakpoint set on line ':'Breakpoint removed from line ')+ln+'.';draw(n,E.st);});
return {init:init,trace:trace,mcq:mcq,unlock:unlock,
  render:function(name){return function(x){var n=x.E.n;EDS[n]=x.E;if(!x.E.st.mcq){unlock(name);}draw(n,x.E.st);};}};
})();
var TOPIC={
acts:['why','string','array'],
predict:{correct:'a',
 why:{
 a:'The call copies the value 5 into the parameter <code>n</code>. <code>n = n + 1</code> changes only that copy, so <code>count</code> in <code>main</code> is still 5.',
 b:'That would need <code>bump</code> to write into <code>count</code> itself, but it only receives a copy of the value 5.',
 d:'<code>n</code> starts with the value of the argument, 5, not with 0.'}},
code:{
 2:{goals:['traced','answer'],init:function(){return TW.init(2);},render:TW.render('a2'),apply:function(x){var st=x.E.st,g=x.g,C=x.C;
  /* Traced: the tracer showed rename's frame (step 4) and later main back on top (step 8 or after). */
  var into=-1;st.seen.forEach(function(s,i){if(s.k===3&&into<0){into=i;}});
  g.traced=into>=0&&st.seen.slice(into).some(function(s){return s.k>=7;})?1:0;
  var m=TW.mcq(x,'a2','b',{
   a:'Not quite. They referred to the same <code>String</code> only until the assignment; <code>name = "Dog"</code> points <code>name</code> elsewhere and leaves <code>pet</code> alone, so the program prints <code>after: Cat</code>.',
   b:'The assignment stores a reference to <code>"Dog"</code> in <code>rename</code>\'s frame. <code>pet</code> in <code>main</code>\'s frame still refers to <code>"Cat"</code>.',
   c:'Not quite. <code>String</code> objects are constant; no code can change the text of <code>"Cat"</code>.',
   d:'Not quite. It compiles and runs; the tracer shows <code>name</code> changing inside <code>rename</code>.'},st);
  g.answer=st.mcq?1:0;
  var more=g.traced?'':'Now press Step until '+C('rename')+' is on top of the call stack, and keep stepping until '+C('main')+' is back on top.';
  return [m.html,more].filter(Boolean).join(' ');}},
 3:{goals:['traced','answer'],init:function(){return TW.init(3);},render:TW.render('a3'),apply:function(x){var st=x.E.st,g=x.g,C=x.C;
  /* Traced: the tracer showed setFirst's frame (step 4) and later main back on top (step 7 or after). */
  var into=-1;st.seen.forEach(function(s,i){if(s.k===3&&into<0){into=i;}});
  g.traced=into>=0&&st.seen.slice(into).some(function(s){return s.k>=6;})?1:0;
  var m=TW.mcq(x,'a3','a',{
   a:C('values')+' first holds a copy of the reference to '+C('scores')+'\' array, then is pointed at a brand-new array. '+C('values[0] = 8')+' changes only that new array, so '+C('scores[0]')+' is still 1.',
   b:'Not quite. 8 is stored in the new array created inside <code>replace</code>; the caller\'s array was never touched.',
   c:'Not quite. The 7s fill the new array that only <code>values</code> refers to after the reassignment.',
   d:'Not quite. 42 comes from <code>setFirst</code> in the tracer; <code>replace</code> never writes through the caller\'s reference.'},st);
  g.answer=st.mcq?1:0;
  var more=g.traced?'':'Now step through the tracer: compare the '+C('ref #')+' of '+C('scores')+' in '+C('main')+' with '+C('values')+' in '+C('setFirst')+', until '+C('main')+' is back on top.';
  return [m.html,more].filter(Boolean).join(' ');}}}
};
