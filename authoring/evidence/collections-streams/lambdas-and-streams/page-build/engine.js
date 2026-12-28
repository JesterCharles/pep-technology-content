/* Page engine for the collections-streams new-flow pages: lesson path, context step with its optional guess,
   editor tasks run by the PepJava practice compiler, choice checks, Restart, history, Quick reference and print.
   Nothing is stored or sent; learner text exists only in the open page. */
(function(){
'use strict';
var d=document,main=d.getElementById('lesson');
function $(id){return d.getElementById(id);}
function qa(sel,root){return Array.prototype.slice.call((root||d).querySelectorAll(sel));}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function C(s){return '<code>'+esc(s)+'</code>';}
var acts=qa('[data-pep-activity]'),links=qa('[data-pep-activity-link]'),N=acts.length;
var prevBtn=$('previous-activity'),nextBtn=$('next-activity'),resetBtn=$('reset');
var MIN=main.getAttribute('data-pep-required-minutes');
var pathHome=d.querySelector('[data-pep-path-home]'),rows=qa('[data-pep-path-row]'),navGroup=d.querySelector('[data-pep-activity-nav]');
function kindOf(n){return acts[n-1].getAttribute('data-pep-activity-kind')||'task';}
function free(n){return kindOf(n)==='context';}
function blank(n){return {attempts:0,settled:false,completed:false,credit:0,grade:0,canContinue:free(n),missed:false};}
var A=acts.map(function(_,i){return blank(i+1);}),unlocked=1,pageDone=false;
var S={step:1,guessed:false};
var SNAP={};qa('[data-restore]').forEach(function(n){SNAP[n.getAttribute('data-restore')]=n.innerHTML;});
function section(n){return acts[n-1];}
function fbFor(n){return section(n).querySelector('[data-pep-feedback]');}
function say(html,step){var f=fbFor(step||S.step);if(f){f.innerHTML=html;}}

function reflect(){
  main.setAttribute('data-pep-current-activity',String(S.step));
  main.setAttribute('data-pep-unlocked-through',String(unlocked));
  main.setAttribute('data-pep-complete',pageDone?'true':'false');
  acts.forEach(function(sec,i){var s=A[i];
    sec.setAttribute('data-pep-attempts',String(s.attempts));sec.setAttribute('data-pep-settled',String(s.settled));
    sec.setAttribute('data-pep-completed',String(s.completed));sec.setAttribute('data-pep-credit',String(s.credit));
    sec.setAttribute('data-pep-grade',String(s.grade));sec.setAttribute('data-pep-continue',String(s.canContinue));});}
function progress(){var done=0,segs=qa('#progress .seg');
  A.forEach(function(s,i){if(s.completed){done++;}
    segs[i].className='seg'+(s.completed?' is-done':(s.settled?' is-settled':(i+1===S.step?' is-current':'')));});
  $('prog-text').textContent=(pageDone?'Topic complete':'Activity '+S.step+' of '+N)+' · '+done+' of '+N+' done · about '+MIN+' min';
  var dp=$('done-panel');if(dp){dp.hidden=!(pageDone&&S.step===N);}
  nextBtn.hidden=pageDone&&S.step===N;}
function render(){
  acts.forEach(function(sec,i){sec.hidden=(i+1!==S.step);});
  links.forEach(function(a,i){var n=i+1;
    if(n===S.step){a.setAttribute('aria-current','step');}else{a.removeAttribute('aria-current');}
    if(n>unlocked){a.setAttribute('aria-disabled','true');}else{a.removeAttribute('aria-disabled');}});
  placePath();
  prevBtn.disabled=S.step===1;
  nextBtn.disabled=free(S.step)?false:(S.step>=N||S.step>=unlocked||!A[S.step-1].canContinue);
  syncNext();
  $('recap').classList.toggle('is-pending',!pageDone);
  ticks();progress();reflect();
  var E=ED[S.step];if(E){E.gutter();if(E.ta.pepCodeHighlight){E.ta.pepCodeHighlight.refresh();}}}
function placePath(){var sec=section(S.step),before=sec.querySelector('[data-pep-path-slot="before"]'),after=sec.querySelector('[data-pep-path-slot="after"]');
  function fill(list,want){if(!list){return;}var same=list.children.length===want.length&&want.every(function(r,k){return list.children[k]===r;});
    if(!same){want.forEach(function(r){list.appendChild(r);});}}
  fill(before,rows.slice(0,S.step));fill(after,rows.slice(S.step));
  rows.forEach(function(r,i){var n=i+1,s=A[i],w=s.completed?'Done':(n>unlocked?'Locked':'Open'),st=r.querySelector('[data-pep-path-status]');
    if(st.textContent!==w){st.textContent=w;}
    r.classList.toggle('is-current',n===S.step);r.classList.toggle('is-done',s.completed);r.classList.toggle('is-locked',n>unlocked);});
  if(pathHome&&before){pathHome.hidden=true;}
  var slot=sec.querySelector('[data-pep-actions-slot]');if(navGroup&&slot&&navGroup.parentNode!==slot){slot.appendChild(navGroup);}}
function go(n,mode,focus){
  if(!(n>=1&&n<=N&&n<=unlocked)){return false;}
  S.step=n;
  try{if(mode==='push'){history.pushState({activity:n},'','#activity-'+n);}else if(mode==='replace'){history.replaceState({activity:n},'','#activity-'+n);}}
  catch(e){if(mode&&location.hash!=='#activity-'+n){location.hash='activity-'+n;}}
  render();
  if(focus){var h=section(n).querySelector('h2[tabindex]');if(h){h.focus();}}
  return true;}
function fromHash(){var m=/^#activity-(\d+)$/.exec(location.hash);return m?+m[1]:0;}
function historyChanged(){var n=fromHash();if(n===S.step){return;}if(!go(n,null,false)){go(S.step,'replace',false);}}
addEventListener('popstate',historyChanged);
addEventListener('hashchange',historyChanged);
function complete(n,grade){var s=A[n-1];
  if(!s.completed){s.completed=true;s.settled=true;s.canContinue=true;s.credit=1;s.grade=grade;s.missed=false;}
  unlocked=Math.max(unlocked,Math.min(n+1,N));
  if(A.every(function(x){return x.completed;})&&!pageDone){pageDone=true;$('complete-msg').textContent='All '+N+' activities finished.';}
  render();}
/* A choice check settles after its retry: the answer shows and locks, and the next activity opens. */
function settle(n){var s=A[n-1];if(s.completed){return;}s.settled=true;s.canContinue=true;s.missed=true;unlocked=Math.max(unlocked,Math.min(n+1,N));render();}
/* An editor task never settles or locks: after two failed checks the next activity opens and the task stays open, with no credit, until a run passes. */
function openPast(n){var s=A[n-1];if(s.completed){return;}s.canContinue=true;s.missed=true;unlocked=Math.max(unlocked,Math.min(n+1,N));render();}

/* Option rows shared by the guess and by choice checks: once the answer settles, the correct answer and why each other option is wrong. */
function optLabel(inp){return inp.closest('label');}
function optHtml(inp){var l=optLabel(inp),nm=l.getAttribute('data-name');if(nm){return esc(nm);}var sp=l.querySelector('.ot');return sp?sp.innerHTML:esc(inp.value);}
function checked(name){var r=qa('input[name="'+name+'"]:checked')[0];return r?r.value:null;}
function badges(ok,mine){return '<span class="badges">'+(mine?'<span class="badge me">Your answer</span>':'')+(ok?'<span class="badge ok">✓ Correct answer</span>':(mine?'<span class="badge no">✗ Not this one</span>':''))+'</span>';}
/* M2-CC5: option text that already ends in a period gets no second one before '. ' or ':'. */
function noDot(h){return String(h).replace(/\.(\s*(<\/[a-z]+>\s*)*)$/,'$1');}
function explain(name,P,ch,verdict){
  var ins=qa('input[name="'+name+'"]'),right=ins.filter(function(i){return i.value===P.correct;})[0];
  ins.forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
    if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===P.correct,i.value===ch);l.appendChild(w);}});
  var html='<p class="verdict">'+verdict+'</p><p><strong>Correct answer:</strong> '+noDot(optHtml(right))+(ch===P.correct?' (your answer). ':'. ')+P.why[P.correct]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+noDot(optHtml(i))+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  return html+'</ul>';}

/* Activity 1: an optional plain guess. One button reads Continue, then Check once an option is picked, then Continue. */
function guessPending(){return S.step===1&&!S.guessed&&!!checked('predict');}
function syncNext(){var check=guessPending(),want=check?'Check':'Continue';if(nextBtn.textContent!==want){nextBtn.textContent=want;}nextBtn.setAttribute('data-pep-next-mode',check?'check':'continue');}
function checkGuess(){var P=TOPIC.guess,ch=checked('predict');
  if(!ch||S.guessed){return;}
  S.guessed=true;A[0].attempts=1;complete(1,0);
  say(explain('predict',P,ch,ch===P.correct?'Right.':'Not quite, and that is fine.'),1);reflect();syncNext();}

/* Choice checks: one retry, then the answer shows with why each other option is wrong. */
var CH={};
function choiceState(n){if(!CH[n]){CH[n]={tries:0,done:false};}return CH[n];}
function checkChoice(n){var P=TOPIC.choice[n],name='choice-'+n,ch=checked(name),st=choiceState(n),s=A[n-1];
  if(st.done){return;}
  if(!ch){say('<p>Pick an option first.</p>',n);return;}
  st.tries++;s.attempts++;
  if(ch===P.correct){st.done=true;st.ok=true;say(explain(name,P,ch,'Right.'),n);lockChoice(n);complete(n,st.tries===1?1:0);return;}
  if(st.tries<2){optLabel(qa('input[name="'+name+'"][value="'+ch+'"]')[0]).classList.add('tried');
    say('<p class="verdict">Not this one.</p><p>'+(P.nudge&&P.nudge[ch]?P.nudge[ch]:'Look at the table on the left again, then try once more.')+'</p>',n);render();return;}
  st.done=true;say(explain(name,P,ch,'Not this time.')+'<p>'+(n<N?'The next activity is open. ':'')+'Restart activity to try this one again.</p>',n);lockChoice(n);settle(n);}
function lockChoice(n){var b=$('check-'+n);if(b){b.disabled=true;}}

/* Editor tasks: Run compiles the editor's class with the practice compiler and runs main; the checklist ticks from what actually ran. */
var ED={};
var PKG={ConcurrentModificationException:'java.util',NoSuchElementException:'java.util',UnsupportedOperationException:'java.lang',IllegalStateException:'java.lang',
  NullPointerException:'java.lang',IndexOutOfBoundsException:'java.lang',ArrayIndexOutOfBoundsException:'java.lang',ClassCastException:'java.lang',
  NumberFormatException:'java.lang',ArithmeticException:'java.lang',IllegalArgumentException:'java.lang',RuntimeException:'java.lang'};
function problems(E,list,ported){var box=$('prob-'+E.n);box.textContent='';
  if(!list||!list.length){var p=d.createElement('p');p.className='pep-editor__empty';p.textContent=list?'No problems: it compiles.':'Not run yet.';box.appendChild(p);return;}
  var ul=d.createElement('ul');list.forEach(function(x){var li=d.createElement('li'),bt=d.createElement('button');bt.type='button';bt.className='pep-editor__problem';
    bt.innerHTML=(x.kind==='limit'?'<span class="kind-limit">Not supported here</span>, '+(x.file?esc(x.file)+' ':'')+'line '+x.line+': '+esc(x.message)+'. This practice editor cannot run this form; rewrite it the way the examples on the left do.':'<span class="kind-error">Error</span>, '+(x.file?esc(x.file)+' ':'')+'line '+x.line+': '+C(x.message));
    bt.addEventListener('click',function(){if(!x.file||x.file===E.cfg.file){goLine(E,x.line);}else{E.ta.focus();}});li.appendChild(bt);ul.appendChild(li);});
  box.appendChild(ul);}
function goLine(E,l){var ls=E.ta.value.split('\n'),pos=0;for(var k=0;k<l-1&&k<ls.length;k++){pos+=ls[k].length+1;}E.ta.focus();E.ta.setSelectionRange(pos,pos+(ls[l-1]||'').length);}
function tab(E,which){[['prob','tabp-','prob-'],['out','tabo-','out-']].forEach(function(t){var on=t[0]===which,tb=$(t[1]+E.n),pn=$(t[2]+E.n);if(!tb){return;}tb.setAttribute('aria-selected',on?'true':'false');tb.tabIndex=on?0:-1;pn.hidden=!on;});}
function transcript(E,lines){var box=$('out-'+E.n);box.textContent='';var pre=d.createElement('pre');pre.className='tx';
  lines.forEach(function(x){var s=d.createElement('div');s.className=x[0];s.textContent=x[1];pre.appendChild(s);});box.appendChild(pre);}
function makeEditor(n){var cfg=TOPIC.code[n],ta=$('ed-'+n);if(!ta){return null;}
  var E={n:n,cfg:cfg,ta:ta,starter:ta.defaultValue,g:{},tok:cfg.runner?null:PepJava.tokensOf(ta.defaultValue)};
  E.gutter=function(){var c=ta.value.split('\n').length,g=[];for(var k=1;k<=c;k++){g.push(k);}$('gut-'+n).textContent=g.join('\n');ta.rows=Math.max(6,Math.min(18,c));};
  E.reset=function(){ta.value=E.starter;E.g={};E.gutter();problems(E,null);$('out-'+n).textContent='';
    var p=d.createElement('p'),cf=d.createElement('code');p.className='pep-editor__empty';cf.textContent=cfg.file;p.appendChild(d.createTextNode('Press Run to compile and run '));p.appendChild(cf);p.appendChild(d.createTextNode('.'));$('out-'+n).appendChild(p);tab(E,'out');$('st-'+n).textContent='';
    if(ta.pepCodeHighlight){ta.pepCodeHighlight.refresh();}};
  ta.addEventListener('input',E.gutter);
  ta.addEventListener('scroll',function(){$('gut-'+n).scrollTop=ta.scrollTop;});
  ED[n]=E;E.reset();return E;}
Object.keys(TOPIC.code||{}).forEach(function(k){makeEditor(+k);});
/* Optional time box beside an editor: practice under time, never a gate. A passing run while it runs stops it. */
var TB={};
function tbFmt(s){return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}
function tbStop(n,why){var t=TB[n];if(!t||!t.running){return '';}clearInterval(t.iv);t.running=false;var b=$('tb-start-'+n);if(b){b.disabled=false;b.textContent='Start again';}
  if(why==='passed'){return ' You finished inside the time box, with '+tbFmt(t.left)+' left.';}return '';}
function tbStart(n){var box=d.querySelector('[data-pep-timebox="'+n+'"]');if(!box){return;}var mins=+box.getAttribute('data-minutes');
  if(TB[n]&&TB[n].running){clearInterval(TB[n].iv);}var t=TB[n]={left:mins*60,running:true,iv:0},clock=$('tb-clock-'+n),b=$('tb-start-'+n);
  clock.textContent=tbFmt(t.left);b.disabled=true;b.textContent='Time box running';
  t.iv=setInterval(function(){t.left--;clock.textContent=tbFmt(Math.max(0,t.left));if(t.left<=0){clearInterval(t.iv);t.running=false;b.disabled=false;b.textContent='Start again';clock.textContent='Time is up';say('<p>Time is up. Keep going and finish the task; the time box was practice only.</p>',n);}},1000);}
function tbReset(n){var box=d.querySelector('[data-pep-timebox="'+n+'"]');if(!box){return;}if(TB[n]){clearInterval(TB[n].iv);delete TB[n];}var b=$('tb-start-'+n);b.disabled=false;b.textContent='Start a '+box.getAttribute('data-minutes')+'-minute time box';$('tb-clock-'+n).textContent=tbFmt(+box.getAttribute('data-minutes')*60);}
function ticks(){Object.keys(CH).forEach(function(k){qa('#activity-'+k+' .goals li').forEach(function(li){var on=!!CH[k].ok;li.classList.toggle('done',on);li.querySelector('.st').textContent=on?'Done':'To do';});});
  Object.keys(TOPIC.choice||{}).forEach(function(k){if(!CH[k]){qa('#activity-'+k+' .goals li').forEach(function(li){li.classList.remove('done');li.querySelector('.st').textContent='To do';});}});
  Object.keys(ED).forEach(function(k){var E=ED[k];qa('#activity-'+k+' .goals li').forEach(function(li){var g=li.getAttribute('data-goal'),on=!!E.g[g];li.classList.toggle('done',on);li.querySelector('.st').textContent=on?'Done':'To do';});});}
function left(E){return E.cfg.goals.filter(function(g){return !E.g[g];});}
function doneLine(n){var groups={},order=[];
  A.forEach(function(x,i){var k=i+1;if(k===n||x.completed||!(k<n||x.missed||x.settled)){return;}
    var how=ED[k]?'edit':(x.settled?'restart':'answer');if(!groups[how]){groups[how]=[];order.push(how);}groups[how].push(k);});
  if(!order.length){return pageDone&&n<N?'<p><strong>All done.</strong> Every activity is finished: open Activity '+N+' from the lesson path for the Topic complete panel.</p>':'<p><strong>All done.</strong></p>';}
  var WHAT={edit:', edit the code and run it again',restart:' and press Restart activity to answer again',answer:' and answer it'};
  return '<p>This task is done. '+order.map(function(h){var g=groups[h],many=g.length>1;return (many?'Activities ':'Activity ')+g.join(' and ')+' '+(many?'are':'is')+' still to do: open '+(many?'them':'it')+' from the lesson path'+WHAT[h]+'.';}).join(' ')+'</p>';}
function finish(E,msg,counted){var n=E.n,s=A[n-1],done=!left(E).length,wasDone=pageDone;
  if(counted&&!s.completed){s.attempts++;}
  ticks();
  if(done){msg+=tbStop(n,'passed');if(!s.completed){complete(n,s.attempts<=1?1:0);}else{render();}say('<p>'+msg+'</p>'+doneLine(n),n);}
  else if(counted&&!s.completed&&s.attempts>=2&&!s.missed){say('<p>'+msg+'</p><p>'+(n<N?'The next activity is open now. This':'This')+' task stays open until a run meets every item: keep editing and run again.</p>',n);openPast(n);}
  else{say('<p>'+msg+'</p>',n);render();}
  if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();return true;}}
  return false;}
/* A ported editor keeps the checker it had before the re-author: cfg.runner(src) returns
   {problems:[{kind,line,msg}], output, status, msg:[{s}], ok, unsupported, unassessed}; cfg.limit runs that miss settle it. */
function md(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');}
function shape(s){return String(s).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,'');}
/* CC1: a ported checker reports "expected 'X'" both for real slips and for legal Java it cannot read (ArrayList::new,
   new ArrayList<Integer>(), 1 + ...). Only a confirmed missing ';' is shown as an Error, on the line that lacks it (javac's
   line): the line before ends a statement-like token and line N starts a new statement. Every other "expected 'X'" stays
   Not supported. Either way the run uses no try. */
function semiLine(src,n){var ls=String(src).split('\n'),strip=function(x){return x.replace(/\/\/.*$/,'').trim();},cur=strip(ls[n-1]||''),k=n-2;
  while(k>=0&&!strip(ls[k]))k--;if(k<0)return 0;var prev=strip(ls[k]);
  if(!/[\w)\]"']$/.test(prev)||/^(\}\s*)?(if|for|while|else|do|switch|try|catch|finally)\b/.test(prev)||/^(public|private|protected|static|class|interface|record|import|package)\b/.test(prev))return 0;
  return /^[A-Za-z_$}]/.test(cur)?k+1:0;}
/* The advice "at the end of line N" is only true where that line does not already end in ; { or }. */
function semiAtEnd(src,n){var x=String(src).split('\n')[n-1]||'';return !/[;{}]$/.test(x.replace(/\/\/.*$|\/\*.*?\*\//g,'').trim());}
function portedProblem(src,p){var m=String(p.msg).replace(/^(error|not supported in this practice editor): /,''),ex=/^expected '([^']+)'$/.exec(m),L;
  if(ex&&ex[1]===';'&&(p.kind==='error'||(L=semiLine(src,p.line))))return {kind:'error',line:L||p.line,message:"';' expected"+(semiAtEnd(src,L||p.line)?': add it at the end of line '+(L||p.line):''),file:p.file};
  if(ex)return {kind:'limit',line:p.line,message:'it stopped reading here',file:p.file};
  return {kind:p.kind==='error'?'error':'limit',line:p.line,message:m,file:p.file};}
function runPorted(n){var E=ED[n],cfg=E.cfg,src=E.ta.value,st=$('st-'+n),s=A[n-1],wasDone=pageDone;
  if(shape(src)===shape(E.starter)){problems(E,[]);transcript(E,[['w','Not run: the starter is unchanged.']]);tab(E,'out');st.textContent='Not assessed: edit the starter first';
    say('<p>That is the starter code: edit it, then run again. This run does not count as an attempt.</p>',n);render();return;}
  var r=cfg.runner(src);
  var P=(r.problems||[]).map(function(p){return portedProblem(src,p);});problems(E,P,true);
  if(r.unsupported&&P.some(function(p){return p.kind==='error'&&/^';' expected/.test(p.message);})){r.status='1 compiler diagnostic: not assessed';r.msg=[{s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}];}
  if(r.output!=null){transcript(E,String(r.output).replace(/\n$/,'').split('\n').map(function(x){return ['o',x];}));if(!(r.problems||[]).length){tab(E,'out');}else{tab(E,'prob');}}
  else{transcript(E,[['w','No output: it did not run.']]);tab(E,'prob');}
  st.textContent=r.status||'';
  if(cfg.goalsFrom){cfg.goalsFrom(r,E.g,src);}
  var html=(r.msg||[]).map(function(m){return '<p>'+md(m.s)+'</p>';}).join('');
  if(r.unsupported||r.unassessed){ticks();say(html+'<p>This run does not count as an attempt.</p>',n);render();return;}
  if(!s.completed){s.attempts++;}
  if(r.ok){cfg.goals.forEach(function(g){E.g[g]=1;});ticks();if(!s.completed){complete(n,s.attempts<=1?1:0);}else{render();}say(html+doneLine(n),n);
    if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();}}return;}
  ticks();
  if(!s.completed&&!s.missed&&s.attempts>=cfg.limit){say(html+'<p>'+(n<N?'The next activity is open now. This':'This')+' task stays open until a run meets every item: keep editing and run again.</p>',n);openPast(n);return;}
  if(!s.completed&&!s.missed&&s.attempts===cfg.limit-1&&n<N){html+='<p>One more try that misses opens the next activity, with this task still to do.</p>';}
  say(html,n);render();}
function runEditor(n){if(ED[n].cfg.runner){runPorted(n);return;}var E=ED[n],cfg=E.cfg,src=E.ta.value,st=$('st-'+n);
  var pre=cfg.precheck&&cfg.precheck(src,PepJava,C);if(pre){E.g={};problems(E,[]);transcript(E,[['w','Not run.']]);tab(E,'out');st.textContent='Not run';finish(E,pre,true);return;}
  var r=PepJava.run(src,{prelude:cfg.prelude,maxSteps:cfg.maxSteps});
  var L=[['c','javac '+cfg.file]],probs=r.problems.slice();
  if(!probs.length&&r.classFile&&r.classFile.name!==cfg.cls){probs.push({kind:'error',line:1,message:'class '+r.classFile.name+' is public, should be declared in a file named '+r.classFile.name+'.java'});}
  if(!probs.length&&!r.classFile){probs.push({kind:'limit',line:1,message:'code outside a class'});}
  problems(E,probs);
  var errs=probs.filter(function(p){return p.kind!=='limit';}),lims=probs.filter(function(p){return p.kind==='limit';});
  if(errs.length||lims.length){E.g={};}
  if(errs.length){errs.forEach(function(p){L.push(['e',cfg.file+':'+p.line+': error: '+p.message]);});L.push(['e',errs.length+' error'+(errs.length>1?'s':'')]);transcript(E,L);tab(E,'prob');
    st.textContent=errs.length+' error'+(errs.length>1?'s':'')+': it did not compile, so nothing ran';
    var tip=cfg.errorTip?cfg.errorTip(errs[0],src):'';finish(E,'It did not compile. Line '+errs[0].line+': '+C(errs[0].message)+'. '+(tip?tip+' ':errs[0].hint?md(errs[0].hint)+' ':'')+(!tip&&errs[0].hint?'Then run again. ':'Fix that line, then run again. ')+'This run does not count as an attempt.',false);return;}
  if(lims.length&&cfg.boxedEqFails&&/^(==|!=) on two wrapper objects/.test(lims[0].message)){E.g={};problems(E,[]);L.push(['c','java '+cfg.cls]);r.output.forEach(function(x){L.push(['o',x]);});transcript(E,L);tab(E,'out');st.textContent='Compiled and ran';
    finish(E,cfg.boxedEqFails,true);return;}
  if(lims.length){L.push(['w','Not run: the practice compiler cannot read line '+lims[0].line+'.']);transcript(E,L);tab(E,'prob');st.textContent='Not run: outside what this practice compiler reads';
    finish(E,'Not run: the practice editor cannot run line '+lims[0].line+' (see Problems). '+(cfg.limitTip||'Rewrite it the way the examples on the left do.'),false);return;}
  if(!r.classFile.hasMain){L.push(['c','java '+cfg.cls]);L.push(['e','error: no main method found in class '+cfg.cls]);transcript(E,L);tab(E,'out');st.textContent='Compiled, but did not run';
    finish(E,'It compiled, but there is no '+C('main')+' method to start from.',false);return;}
  L.push(['c','java '+cfg.cls]);
  r.output.forEach(function(x){L.push(['o',x]);});
  if(r.threw){L.push(['e','Exception in thread "main" '+(PKG[r.threw.cls]?PKG[r.threw.cls]+'.':'')+r.threw.cls+(r.threw.message&&r.threw.exact?': '+r.threw.message:'')]);
    L.push(['w','Thrown at line '+r.threw.line+' of '+cfg.file+'. Java also prints a stack trace here.']);}
  if(r.stopped){L.push(['w',r.stopped]);}
  transcript(E,L);tab(E,'out');
  var same=PepJava.tokensOf(src)===E.tok;
  st.textContent=r.threw?'Compiled and ran, then stopped with an exception':(r.stopped?'Stopped':'Compiled and ran');
  var R={src:src,out:r.output.slice(),threw:r.threw,stopped:r.stopped,run:r,program:r.program,same:same,P:PepJava,C:C};
  /* R.check({expr, expect, do, stdout, needs}): evaluates an expression against main's variables after the run, as the
     lambdas pages' checkers did before the re-author. Returns {ok, detail}. */
  R.check=function(c){var miss=(c.needs||[]).filter(function(x){return !r.declared(x);})[0];
    if(miss){return {ok:false,detail:C(miss)+' is not declared in main yet'};}
    if(r.threw&&!c.afterThrow){return {ok:false,detail:'the program stopped before this could be checked'};}
    var o=r.settle(function(){var before=r.output.length;if(c.do){r.exec(c.do);}var v=c.expr?r.evaluate(c.expr):undefined;var pl=r.output.splice(before);return {value:v,printed:pl,expected:c.expect!==undefined?r.evaluate(c.expect):undefined};});
    if(!o.ok){return {ok:false,detail:o.threw?'it threw '+C(o.threw.cls):(o.stopped||(o.problem&&o.problem.message)||'it could not run')};}
    if(c.stdout!==undefined){var ok=o.value.printed.length===1&&o.value.printed[0]===c.stdout;return {ok:ok,detail:ok?'':'it printed '+C(o.value.printed.join(' / ')||'nothing')};}
    var eq=r.jEquals(o.value.value,o.value.expected);return {ok:eq,detail:eq?'':'it gives '+C(r.jStr(o.value.value))};};
  R.shape=function(rule){return PepJava.structure(rule,r.program,r.context);};
  var res=cfg.check(R,E.g)||'';
  if(same&&left(E).length){finish(E,res+(res?' ':'')+'That is the starter code: edit it, then run again. This run does not count as an attempt.',false);return;}
  finish(E,res,true);}

/* Restart: only the current activity returns to its authored start. */
function restart(){var n=S.step,sec=section(n);
  if(kindOf(n)==='context'){qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    S.guessed=false;A[n-1].attempts=0;say('',n);render();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);pageDone=false;$('complete-msg').textContent='';
  if(CH[n]){delete CH[n];}
  if(!ED[n]){qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});}
  if(ED[n]){ED[n].reset();}
  tbReset(n);
  say('',n);render();
  var h=sec.querySelector('h2[tabindex]');if(h){h.focus();}}

d.addEventListener('click',function(e){
  var link=e.target.closest('[data-pep-activity-link]');
  if(link){e.preventDefault();var n=+(/activity-(\d+)$/.exec(link.getAttribute('href'))||[])[1];
    if(link.getAttribute('aria-disabled')!=='true'){go(n,'push',true);}return;}
  var b=e.target.closest('button');if(!b||b.disabled){return;}
  if(b===resetBtn){restart();return;}
  if(b===prevBtn){go(S.step-1,'push',true);return;}
  if(b===nextBtn){if(guessPending()){checkGuess();nextBtn.focus();return;}if(free(S.step)&&!A[S.step-1].completed){complete(S.step,0);}go(S.step+1,'push',true);return;}
  var tm=/^tb-start-(\d+)$/.exec(b.id||'');if(tm){tbStart(+tm[1]);return;}
  var m=/^(run|edreset|tabp|tabo|check)-(\d+)$/.exec(b.id||'');if(!m){return;}
  if(m[1]==='check'){checkChoice(+m[2]);return;}
  var E=ED[+m[2]];
  if(m[1]==='run'){runEditor(+m[2]);return;}
  if(m[1]==='edreset'){E.ta.value=E.starter;E.gutter();if(E.ta.pepCodeHighlight){E.ta.pepCodeHighlight.refresh();}E.ta.focus();return;}
  if(m[1]==='tabp'){tab(E,'prob');return;}
  if(m[1]==='tabo'){tab(E,'out');return;}});
d.addEventListener('change',function(){syncNext();});
d.addEventListener('keydown',function(e){var t=e.target;
  if(t.getAttribute&&t.getAttribute('role')==='tab'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){var n=+t.id.split('-')[1],E=ED[n],o=/^tabp/.test(t.id)?'out':'prob';tab(E,o);$((o==='out'?'tabo-':'tabp-')+n).focus();e.preventDefault();}});

/* Objectives: a native disclosure; a fine pointer may also open it on hover. Escape and an outside click close it. */
var obj=d.querySelector('[data-pep-objectives]'),objSum=obj.querySelector('summary'),hoverOpened=false;
function fine(){return !!(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches);}
obj.addEventListener('mouseenter',function(){if(fine()&&!obj.open){obj.open=true;hoverOpened=true;}});
obj.addEventListener('mouseleave',function(){if(hoverOpened){obj.open=false;hoverOpened=false;}});
objSum.addEventListener('click',function(e){if(hoverOpened){e.preventDefault();hoverOpened=false;}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&obj.open){obj.open=false;hoverOpened=false;objSum.focus();}});
d.addEventListener('click',function(e){if(obj.open&&!obj.contains(e.target)){obj.open=false;hoverOpened=false;}});

/* Quick reference: a native modal dialog; Escape, the backdrop and Close close it, and focus returns to the trigger. */
var qrOpen=d.querySelector('[data-pep-quickref-open]'),qr=$('pep-quickref');
if(qrOpen&&qr&&typeof qr.showModal==='function'){var qrClose=qr.querySelector('[data-pep-quickref-close]');
  qrOpen.addEventListener('click',function(e){e.preventDefault();qr.showModal();qrClose.focus();});
  qrClose.addEventListener('click',function(){qr.close();});
  qr.addEventListener('click',function(e){var b=qr.getBoundingClientRect();if(e.target===qr&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)){qr.close();}});
  qr.addEventListener('close',function(){qrOpen.focus();});}

/* Print shows every activity and opens closed disclosures, then restores their exact prior state. */
var printOpened=[];
addEventListener('beforeprint',function(){printOpened=qa('details:not([open])',main);printOpened.forEach(function(x){x.open=true;});});
addEventListener('afterprint',function(){printOpened.forEach(function(x){x.open=false;});printOpened=[];});

/* After Run, Check or a widget button: bring the reply into view, and Continue with it when both fit (e2e C1). A button
   the learner may press again (a sort, an explorer) must stay in view too, so the page does not move when it cannot. */
var PRESS='.runbtn,button[id^="run-"],button[id^="apply-"],button[id^="check-"],[data-pep-act],#next-activity',seenReply='';
function replyBox(){var f=fbFor(S.step);return f&&f.textContent.trim()?f:null;}
function showReply(from,again){var f=replyBox(),o={block:'nearest',inline:'nearest'},h=window.innerHeight;
  if(!f||!f.scrollIntoView||(d.activeElement&&d.activeElement.id==='done-h')){return;}
  if(again&&!from.offsetParent){again=false;}/* the sort is finished and its buttons are gone */
  var first=again?from:f;f.style.scrollMargin='12px';nextBtn.style.scrollMargin='12px';
  function top(){return first.getBoundingClientRect().top;}
  if(again&&f.getBoundingClientRect().bottom-top()>h-24){return;}
  f.scrollIntoView(f.offsetHeight>h-24?{block:'start',inline:'nearest'}:o);
  if(!nextBtn.hidden&&!nextBtn.disabled&&nextBtn.getBoundingClientRect().bottom-top()<h-24){nextBtn.scrollIntoView(o);}}
d.addEventListener('click',function(e){var f=replyBox();seenReply=S.step+(f?f.innerHTML:'');},true);
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(PRESS);if(!b){return;}
  var f=replyBox(),again=b.hasAttribute('data-pep-act')||/^apply-\d+-/.test(b.id);
  if(b===nextBtn&&!(f&&seenReply.slice(1)!==f.innerHTML&&seenReply.charAt(0)===String(S.step))){return;}
  if(again&&f&&seenReply===S.step+f.innerHTML){return;}
  showReply(b,again);});

var first=fromHash();
go(first>=1&&first<=unlocked?first:1,'replace',false);
})();
