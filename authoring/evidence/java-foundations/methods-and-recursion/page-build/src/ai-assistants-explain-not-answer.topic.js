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
acts:['why','check','record'],
predict:{correct:'b',
 why:{
 b:'javac needs a <code>return</code> on every path through the method. When <code>stock</code> is 10, neither branch runs, so the method would end with nothing to return.',
 a:'Returning from inside an <code>if</code> is fine. The problem is the path that has no <code>return</code> at all.',
 c:'javac does not work out which values <code>stock</code> can take, so with <code>&gt;=</code> an <code>if</code> / <code>else if</code> with no <code>else</code> still has a path with no <code>return</code>.',
 d:'Returning and printing are separate: the method gives a value back, and the caller decides whether to print it.'}},
plain:function(msg){
 if(/^possible lossy conversion|lossy conversion from double to int/.test(msg))return 'An '+'<code>int</code>'+' holds only whole numbers, so it cannot hold a value with a fractional part.';
 return '';},
code:{
 2:{file:'Main.java',cls:'Main',goals:['run','answer'],
  render:(function(){var last=null;return function(x){if(x.g===last){return;}last=x.g;
   Array.prototype.forEach.call(document.querySelectorAll('input[name="a2"]'),function(i){i.checked=false;i.disabled=false;});TW.unlock('a2');var ap=document.getElementById('apply-2');if(ap){ap.disabled=false;}};})(),
  check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){g.run=0;return null;}
  var src=x.src.replace(/\/\/[^\n]*/g,''),args=[],m,re=/System\.out\.println\s*\(([^;]*)\)\s*;/g;
  while((m=re.exec(src))){args.push(m[1]);}
  var typed=args.some(function(a){return /^\s*"?-?[\d.]+[dDfF]?"?\s*$/.test(a);});
  var has3=got.some(function(l){return /(^|[^\d.])3$/.test(l);}),has35=got.some(function(l){return /3\.5$/.test(l);});
  g.run=has3&&has35&&!typed?1:0;
  if(typed){return 'Print the expressions themselves, such as '+C('7 / 2')+': the run is the evidence, not a number you type.';}
  if(!got.length||got.every(function(l){return l==='';})){return 'Nothing printed yet. Under the '+C('TODO')+', print '+C('7 / 2')+', then '+C('7 / 2.0')+', and run again.';}
  if(!has3){return 'Your run prints '+C(got.join(' / '))+'. Also print '+C('7 / 2')+', two '+C('int')+' values, on its own line.';}
  if(!has35){return 'Your run prints '+C(got.join(' / '))+'. Now also print '+C('7 / 2.0')+' and compare the two lines.';}
  return 'Your run prints both. Compare the two lines with the claim, then answer the question below.';},
  apply:function(x){var st=x.g._m||(x.g._m={mcq:null,tries:0});
   var m=TW.mcq(x,'a2','b',{
    a:'Not quite. Run the experiment again and read Output: the first line is 3, not 3.5.',
    b:'When both operands are <code>int</code>, <code>/</code> is integer division and discards the remainder; the Java Language Specification says integer division rounds toward zero. With a <code>double</code> operand the result is 3.5.',
    c:'Not quite. Integer division in Java rounds toward zero, so 3.5 becomes 3, never 4.',
    d:'Not quite. Running the smallest example is exactly how to check a claim about behavior, and the official specification confirms the result.'},st);
   x.g.answer=st.mcq?1:0;
   var more=x.g.run?'':'Then run an experiment that prints '+x.C('7 / 2')+' and '+x.C('7 / 2.0')+'.';
   return [m.html,more].filter(Boolean).join(' ');}},
 3:{file:'Main.java',cls:'Main',goals:['int','dbl','verdict'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){g.int=g.dbl=g.verdict=0;return null;}
  g.int=got[0]==='3'?1:0;g.dbl=got[1]==='3.5'?1:0;g.verdict=got[2]==='false'&&got.length===3?1:0;
  if(!g.int){if(got[0]==='0'){return C('intRun')+' still holds 0. Record what '+C('7 / 2')+' printed in your Activity 2 run.';}
   if(got[0]==='4'){return 'Integer division drops the remainder; it never rounds up. Your run printed 3 for '+C('7 / 2')+'.';}
   return 'The first line reads '+(got[0]?C(got[0]):'nothing')+'. It should be what '+C('7 / 2')+' printed in your run.';}
  if(!g.dbl){if(got[1]==='0.0'){return C('doubleRun')+' still holds 0. Record what '+C('7 / 2.0')+' printed.';}
   if(got[1]==='3.0'){return 'With a '+C('double')+' operand, '+C('/')+' keeps the fraction: '+C('7 / 2.0')+' printed 3.5, not 3.0.';}
   return 'The second line reads '+(got[1]?C(got[1]):'nothing')+'. It should be what '+C('7 / 2.0')+' printed in your run.';}
  if(!g.verdict){if(got[2]==='true'){return 'Your record shows that '+C('7 / 2')+' printed 3, not 3.5, so the run contradicts the claim. Record that in '+C('supported')+'.';}
   return 'The third line reads '+(got[2]?C(got[2]):'nothing')+'. It should be '+C('supported')+', and only those three lines should print.';}
  return 'Your record now shows what you asked, what the assistant claimed and what your run showed: the claim does not hold for two '+C('int')+' values.';}}}
};
