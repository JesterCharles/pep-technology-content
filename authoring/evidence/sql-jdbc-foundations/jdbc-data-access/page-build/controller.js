/* jdbc-data-access page controller (context-first path pages, DESIGN.md path anatomy). crud-aggregates-and-joins'
   controller with its SQL editors swapped for Java editors on jdbc-practice@1 (jdbcchk.js). This copy
   (shared with sql-jdbc-course-review/jdbc-review) adds two kinds and changes nothing else: mcq (TOPIC.mcq[n], main's question and retry: one retry,
   then reveal; markup data-mcq-first / data-mcq-retry, radios mcq-<n>a / mcq-<n>b, button check-<n>) and live (a text field
   whose preview redraws as the learner types, settled by a separate Check). Task kinds:
     runner    buttons run fixed steps against the activity's own simulated state; st.run(state, section) may read the
               activity's own controls (a prediction); checklist goals tick live and the activity completes when every
               goal is met (it never settles);
     sorter, builder and terminal as in the crud and relational-design controllers (kept for later topics);
     code      a lesson-editor@3 Java practice editor (TOPIC.code[n]): every Run reads the method and simulates it from
               the page's starting data; an untouched starter uses no try; two runs that are Not run or still miss settle
               the activity without credit or revealing code (a Not run never gives credit), and a later passing run
               still completes it.
   Activity 1 is the context step: Continue, Check once a guess is picked, then Continue after the feedback.
   Restart returns only the current activity to its authored start: its markup, its simulated state and its counts. */
(function(){
'use strict';
var d=document,main=d.getElementById('lesson');
function $(id){return d.getElementById(id);}
function qa(sel,root){return Array.prototype.slice.call((root||d).querySelectorAll(sel));}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function clone(o){return JSON.parse(JSON.stringify(o));}
var acts=qa('[data-pep-activity]'),links=qa('[data-pep-activity-link]'),N=acts.length;
var prevBtn=$('previous-activity'),nextBtn=$('next-activity'),resetBtn=$('reset');
var MIN=main.getAttribute('data-pep-required-minutes');
var pathHome=d.querySelector('[data-pep-path-home]'),rows=qa('[data-pep-path-row]'),navGroup=d.querySelector('[data-pep-activity-nav]');
var TASKS=TOPIC.tasks||{};
function task(n){return TASKS[n]||null;}
function kindOf(n){return acts[n-1].getAttribute('data-pep-activity-kind')||'task';}
function blank(n){return {attempts:0,settled:false,completed:false,credit:0,grade:0,canContinue:kindOf(n)==='context',missed:false,g:{}};}
var A=acts.map(function(_,i){return blank(i+1);}),S={step:1,unlocked:1,done:false,guessed:false};
/* Authored markup of every restorable block, so Restart rebuilds it exactly. */
var SNAP={};qa('[data-restore]').forEach(function(n){SNAP[n.getAttribute('data-restore')]=n.innerHTML;});
/* Simulated tables per activity: each runner or terminal starts from its own authored rows. */
var DB={};
function freshDb(n){var t=task(n);DB[n]=t&&t.init?clone(t.init()):null;}
function section(n){return acts[n-1];}
function say(n,html){var f=section(n).querySelector('[data-pep-feedback]');if(f){f.innerHTML=html||'';}}
function checked(name,root){var r=qa('input[name="'+name+'"]:checked',root)[0];return r?r.value:null;}
function optLabel(inp){return inp.closest('label');}
function optHtml(inp){var sp=optLabel(inp).querySelector('.ot');return sp?sp.innerHTML:esc(inp.value);}

function reflect(){
  main.setAttribute('data-pep-current-activity',String(S.step));
  main.setAttribute('data-pep-unlocked-through',String(S.unlocked));
  main.setAttribute('data-pep-complete',S.done?'true':'false');
  acts.forEach(function(sec,i){var s=A[i];
    sec.setAttribute('data-pep-attempts',String(s.attempts));sec.setAttribute('data-pep-settled',String(s.settled));
    sec.setAttribute('data-pep-completed',String(s.completed));sec.setAttribute('data-pep-credit',String(s.credit));
    sec.setAttribute('data-pep-grade',String(s.grade));sec.setAttribute('data-pep-continue',String(s.canContinue));});}
function progress(){var done=0,segs=qa('#progress .seg');
  A.forEach(function(s,i){if(s.completed){done++;}
    segs[i].className='seg'+(s.completed?' is-done':(s.settled?' is-settled':(i+1===S.step?' is-current':'')));});
  $('prog-text').textContent=(S.done?'Topic complete':'Activity '+S.step+' of '+N)+' · '+done+' of '+N+' done · about '+MIN+' min';
  var dp=$('done-panel');if(dp){dp.hidden=!(S.done&&S.step===N);}
  nextBtn.hidden=S.done&&S.step===N;}
function ticks(n){var s=A[n-1];qa('.goals li[data-goal]',section(n)).forEach(function(li){var on=!!s.g[li.getAttribute('data-goal')];
  li.classList.toggle('done',on);var st=li.querySelector('.st');if(st){var w=on?'Done':'To do';if(st.textContent!==w){st.textContent=w;}}});}
/* Lesson path: earlier rows and the current row sit in the current activity's before-slot, later rows in its
   after-slot, each with a Done, Open or Locked word. Rows are moved, never cloned. */
function placePath(){var sec=section(S.step),before=sec.querySelector('[data-pep-path-slot="before"]'),after=sec.querySelector('[data-pep-path-slot="after"]');
  rows.forEach(function(r,i){var n=i+1,s=A[i];(n<=S.step?before:after).appendChild(r);
    var st=r.querySelector('[data-pep-path-status]'),w=s.completed?'Done':(n>S.unlocked?'Locked':'Open');if(st.textContent!==w){st.textContent=w;}
    r.classList.toggle('is-current',n===S.step);r.classList.toggle('is-done',s.completed);r.classList.toggle('is-locked',n>S.unlocked);});
  if(pathHome){pathHome.hidden=true;}
  var slot=sec.querySelector('[data-pep-actions-slot]');if(navGroup&&slot&&navGroup.parentNode!==slot){slot.appendChild(navGroup);}}
function guessPending(){return kindOf(S.step)==='context'&&!S.guessed&&!!checked('predict');}
function syncNext(){var check=guessPending(),want=check?'Check':'Continue';if(nextBtn.textContent!==want){nextBtn.textContent=want;}nextBtn.setAttribute('data-pep-next-mode',check?'check':'continue');}
function drawTables(n){var t=task(n);if(!t||!t.render||!DB[n]){return;}var box=section(n).querySelector('[data-tables]');if(box){box.innerHTML=t.render(DB[n],esc);}}
function render(){
  acts.forEach(function(sec,i){sec.hidden=(i+1!==S.step);});
  links.forEach(function(a,i){var n=i+1;
    if(n===S.step){a.setAttribute('aria-current','step');}else{a.removeAttribute('aria-current');}
    if(n>S.unlocked){a.setAttribute('aria-disabled','true');}else{a.removeAttribute('aria-disabled');}});
  placePath();
  prevBtn.disabled=S.step===1;
  nextBtn.disabled=kindOf(S.step)==='context'?false:(S.step>=N||S.step>=S.unlocked||!A[S.step-1].canContinue);
  syncNext();
  var rc=$('recap');if(rc){rc.classList.toggle('is-pending',!A[N-1].completed);}
  for(var n=1;n<=N;n++){ticks(n);}
  progress();reflect();}
function go(n,mode,focus){
  if(!(n>=1&&n<=N&&n<=S.unlocked)){return false;}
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
function summarize(){var was=S.done;S.done=A.every(function(x){return x.completed;});
  var cm=$('complete-msg');if(cm){cm.textContent=S.done?'All '+N+' activities finished.':'';}return S.done&&!was;}
function complete(n,grade){var s=A[n-1];
  if(!s.completed){s.completed=true;s.settled=true;s.canContinue=true;s.credit=1;s.grade=grade;s.missed=false;}
  S.unlocked=Math.max(S.unlocked,Math.min(n+1,N));var fresh=summarize();render();return fresh;}
function settle(n){var s=A[n-1];
  if(!s.completed){s.settled=true;s.canContinue=true;s.missed=true;s.credit=0;s.grade=0;}
  S.unlocked=Math.max(S.unlocked,Math.min(n+1,N));summarize();render();}
/* When a task finishes the topic, the Topic complete panel is the verdict: move focus to its heading. */
function finished(n,fresh){if(fresh&&n===N){var dh=$('done-h');if(dh){dh.focus();}return true;}return false;}

/* The guess: Continue while nothing is picked, Check once an option is picked, then Continue after feedback. */
function checkGuess(){var P=TOPIC.predict,ch=checked('predict');if(!ch||S.guessed){return;}
  S.guessed=true;A[0].attempts=1;complete(1,0);
  var ins=qa('input[name="predict"]');
  ins.forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
    if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML='<span class="badges">'+(i.value===ch?'<span class="badge me">Your answer</span>':'')+(i.value===P.correct?'<span class="badge ok">✓ Correct answer</span>':'<span class="badge no">✗ Not this one</span>')+'</span>';l.appendChild(w);}});
  var right=ins.filter(function(i){return i.value===P.correct;})[0];
  var html='<p class="verdict">'+(ch===P.correct?'Right.':'Not quite, and that is fine.')+'</p><p><strong>Correct answer:</strong> '+optHtml(right)+(ch===P.correct?' (your answer). ':'. ')+P.why[P.correct]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+optHtml(i)+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  say(1,html+'</ul>');render();}

/* Multiple-choice checks (main's questions; ported from java-foundations' arrays-lists-and-maps page engine): one retry as a second question on
   the same idea, then the answer shows and locks. A right answer completes (grade 1 first time, 0 on the retry) and ticks
   the checklist; a second miss reveals the answer and settles with no credit (Continue open); Restart reopens it. */
var MQ={};
function mqState(n){if(!MQ[n]){MQ[n]={tries:0,done:false};}return MQ[n];}
function badges(ok,mine){return '<span class="badges">'+(mine?'<span class="badge me">Your answer</span>':'')+(ok?'<span class="badge ok">✓ Correct answer</span>':(mine?'<span class="badge no">✗ Not this one</span>':''))+'</span>';}
function mqLines(name,P,ch){var html='',ins=qa('input[name="'+name+'"]'),right=ins.filter(function(i){return i.value===P.correct;})[0];
  html+='<p><strong>Correct answer:</strong> <span class="on">'+optHtml(right)+'</span>'+(ch===P.correct?' (your answer)':'')+': '+P.why[P.correct]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+optHtml(i)+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  return html+'</ul>';}
function mqMark(name,P,ch){qa('input[name="'+name+'"]').forEach(function(i){i.disabled=true;var l=optLabel(i);
  if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
  if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===P.correct,i.value===ch);l.appendChild(w);}});}
function checkMcq(n){var Q=TOPIC.mcq[n],st=mqState(n),sec=section(n),s=A[n-1],q=st.tries?Q.B:Q.A,name='mcq-'+n+(st.tries?'b':'a'),ch=checked(name),b=$('check-'+n);
  if(st.done){return;}
  if(!ch){say(n,'<p>Pick an option first.</p>');return;}
  st.tries++;s.attempts++;
  if(st.tries===1){
    if(ch===Q.A.correct){st.done=true;mqMark(name,q,ch);b.disabled=true;s.g={answer:1};var f1=complete(n,1);if(finished(n,f1)){say(n,'');return;}say(n,'<p class="verdict ok">Right.</p>'+mqLines(name,q,ch));return;}
    qa('input[name="'+name+'"]').forEach(function(i){i.disabled=true;});
    var pick=optHtml(qa('input[name="'+name+'"][value="'+ch+'"]')[0]);
    say(n,'<p class="verdict">Not this one.</p><p>Your answer, <span class="on">'+pick+'</span>: '+Q.A.why[ch]+'</p><p>'+Q.A.hint+' Try once more: the same idea, asked a different way.</p>');
    qa('[data-mcq-first]',sec).forEach(function(x){x.hidden=true;});qa('[data-mcq-retry]',sec).forEach(function(x){x.hidden=false;});
    render();var lb=$('task-'+n+'-lead-b');if(lb){lb.focus();}return;}
  st.done=true;mqMark(name,q,ch);b.disabled=true;
  var first='<details><summary>First question: every option explained</summary>'+mqLines('mcq-'+n+'a',Q.A,null)+'</details>';
  if(ch===q.correct){s.g={answer:1};var f2=complete(n,0);if(finished(n,f2)){say(n,'');return;}say(n,'<p class="verdict ok">Right on the second try.</p>'+mqLines(name,q,ch)+first);return;}
  say(n,'<p class="verdict">Not this time.</p>'+mqLines(name,q,ch)+first+'<p>'+(n<N?'The next activity is open. ':'')+'Restart activity to try this one again.</p>');settle(n);}
function mcqReset(n){if(!TOPIC.mcq||!TOPIC.mcq[n]){return;}delete MQ[n];var sec=section(n);
  qa('[data-mcq-first]',sec).forEach(function(x){x.hidden=false;});qa('[data-mcq-retry]',sec).forEach(function(x){x.hidden=true;});}

/* Live preview (tasks[n].live): the preview redraws as the learner types (debounced) and never submits; the separate
   Check button settles the typed value with t.check(value) -> {g:{goal:bool}, note}; the activity completes when every
   goal is met (it never settles). */
var LIVE={};
function liveBox(n){return section(n).querySelector('[data-live]');}
function liveDraw(n){var t=task(n),box=liveBox(n);if(!t||!t.live||!box){return;}var inp=box.querySelector('input[type="text"]'),out=box.querySelector('[data-live-out]');
  if(inp&&out){var h=t.preview(inp.value,esc);if(out.innerHTML!==h){out.innerHTML=h;}}}
function liveCheck(n){var t=task(n),s=A[n-1],box=liveBox(n);if(!t||!box||s.completed){return;}var inp=box.querySelector('input[type="text"]');
  liveDraw(n);s.attempts++;var r=t.check(inp.value),left=Object.keys(r.g).filter(function(k){return !r.g[k];}).length;s.g=r.g;
  var fresh=false;if(!left){fresh=complete(n,1);}else{render();}
  if(finished(n,fresh)){say(n,'');return;}
  say(n,'<p>'+(left?'':'<span class="verdict ok">Every item on the checklist is done.</span> ')+r.note+'</p>');}
d.addEventListener('input',function(e){var box=e.target.closest&&e.target.closest('[data-live]');if(!box){return;}var n=acts.indexOf(box.closest('[data-pep-activity]'))+1;
  clearTimeout(LIVE[n]);LIVE[n]=setTimeout(function(){liveDraw(n);},200);});
d.addEventListener('keydown',function(e){if(e.key!=='Enter'){return;}var box=e.target.closest&&e.target.closest('[data-live]');if(!box||e.target.tagName!=='INPUT'){return;}
  e.preventDefault();liveCheck(acts.indexOf(box.closest('[data-pep-activity]'))+1);});

/* Statement runner: a button runs one fixed statement against this activity's simulated tables. */
function runStmt(n,b){var t=task(n),st=t&&t.stmts[b.getAttribute('data-stmt')],s=A[n-1];if(!st||!DB[n]){return;}
  var res=st.run(DB[n],section(n)),log=section(n).querySelector('[data-log]'),c=d.createElement('div');
  c.className='c';c.textContent=(t.prompt||'=>')+' '+st.sql;log.appendChild(c);
  res.out.forEach(function(x){var dv=d.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
  s.attempts++;var g=t.goals(DB[n]);if(!s.completed){s.g=g;} /* ticks freeze once the activity is complete */
  var keys=Object.keys(g),left=keys.filter(function(k){return !g[k];}).length;
  drawTables(n);
  var fresh=false;if(!left&&!s.completed){fresh=complete(n,1);}else{render();}
  if(finished(n,fresh)){say(n,'');return;}
  say(n,'<p>'+(t.plain?'':res.ok?'<span class="verdict ok">Accepted.</span> ':'<span class="verdict no">Rejected.</span> ')+(res.note||'')+'</p>'+(left?'':'<p>Every item on the checklist is done.</p>'));}

/* Sorter: one radio group per item; Check marks each item and explains the chosen option. */
function sortCheck(n){var t=task(n),s=A[n-1],box=section(n).querySelector('[data-sorter]');if(!t||!box||s.completed){return;}
  s.attempts++;var items=Object.keys(t.items),right=0,missing=0,lines=[],ok={};
  items.forEach(function(k){var it=t.items[k],row=box.querySelector('[data-item="'+k+'"]'),ci=box.querySelector('input[name="'+n+'-'+k+'"]:checked'),v=ci?ci.value:'',mk=row.querySelector('.mark');
    row.classList.remove('right','wrong');
    if(!v){missing++;mk.textContent='Not answered yet';row.classList.add('wrong');return;}
    var good=v===it.ok;if(good){right++;ok[k]=1;}row.classList.add(good?'right':'wrong');mk.textContent=good?'Correct':'Not yet';
    lines.push('<li><span class="on">'+(good?'Correct: ':'Not yet: ')+esc(it.label)+' → '+optHtml(ci)+'</span>: '+it.why[v]+'</li>');});
  var g={};Object.keys(t.goals).forEach(function(k){g[k]=t.goals[k].every(function(i){return ok[i];});});s.g=g;
  var all=right===items.length,fresh=false;
  if(all){qa('input',box).forEach(function(x){x.disabled=true;});qa('[data-sort-check]',box).forEach(function(x){x.disabled=true;});fresh=complete(n,1);}
  else{render();}
  if(finished(n,fresh)){say(n,'');return;}
  if(all){say(n,'<p class="verdict ok">All '+items.length+' are right.</p><p>'+t.done+'</p><ul>'+lines.join('')+'</ul>');}
  else{say(n,'<p class="verdict no">'+right+' of '+items.length+' are right'+(missing?', and '+missing+' '+(missing===1?'is':'are')+' not answered yet':'')+'. Change the items marked Not yet, then check again.</p><ul>'+lines.join('')+'</ul>'+(s.attempts>=2&&t.hint?'<p><strong>Hint:</strong> '+t.hint+'</p>':''));}}
function sortChanged(target){var row=target.closest&&target.closest('.sitem');if(row){row.classList.remove('right','wrong');var mk=row.querySelector('.mark');if(mk){mk.textContent='';}}}

/* Builder: each item has a select that places it; the design preview redraws on every change and never submits.
   Check marks the items, ticks the goal groups that are right, completes when every item is right, and settles after
   two checks that still miss (a later all-right check still completes it). */
function placed(n){var box=section(n).querySelector('[data-builder]'),out={};if(!box){return out;}
  qa('select[data-place]',box).forEach(function(sel){out[sel.getAttribute('data-place')]=sel.value;});return out;}
function drawDesign(n){var t=task(n),box=section(n).querySelector('[data-builder] [data-tables]');if(t&&t.preview&&box){box.innerHTML=t.preview(placed(n),esc);}}
function buildCheck(n){var t=task(n),s=A[n-1],box=section(n).querySelector('[data-builder]');if(!t||!box){return;}
  var at=placed(n),items=Object.keys(t.items),right=0,missing=0,lines=[],ok={};
  items.forEach(function(k){var it=t.items[k],v=at[k]||'',row=box.querySelector('[data-item="'+k+'"]'),mk=row.querySelector('.mark');
    row.classList.remove('right','wrong');
    if(!v){missing++;mk.textContent='Not placed yet';row.classList.add('wrong');return;}
    var good=v===it.ok;if(good){right++;ok[k]=1;}row.classList.add(good?'right':'wrong');mk.textContent=good?'Right place':'Not yet';
    if(!good||s.completed){lines.push('<li><span class="on">'+esc(it.label)+' → '+esc(t.tableLabel[v]||v)+'</span>: '+it.why[v]+'</li>');}});
  var g={};Object.keys(t.goals).forEach(function(k){g[k]=t.goals[k].every(function(i){return ok[i];});});
  var all=right===items.length,fresh=false;
  if(!s.completed){s.g=g;s.attempts++;
    if(all){fresh=complete(n,1);}
    else if(s.attempts>=2){settle(n);}
    else{render();}}
  else{render();}
  if(finished(n,fresh)){say(n,'');return;}
  if(all){say(n,'<p class="verdict ok">Every fact is in the right place.</p><p>'+t.done+'</p>');return;}
  var tail=s.completed?'':(s.attempts>=2?(n===N?'You can keep working here: a check that puts everything in place still completes the topic.':'Continue is open now if you want to move on. You can also keep working here: a check that puts everything in place still completes this activity.'):'Move the items marked Not yet, then check again. The hint gives the next step.');
  say(n,'<p class="verdict no">'+right+' of '+items.length+' are in the right place'+(missing?', and '+missing+' '+(missing===1?'is':'are')+' not placed yet':'')+'.</p>'+(lines.length?'<ul>'+lines.join('')+'</ul>':'')+'<p>'+tail+'</p>');}
function buildChanged(target){if(!target.matches||!target.matches('select[data-place]')){return;}
  var sec=target.closest('[data-pep-activity]'),n=acts.indexOf(sec)+1,row=target.closest('[data-item]');
  if(row){row.classList.remove('right','wrong');var mk=row.querySelector('.mark');if(mk){mk.textContent='';}}
  drawDesign(n);}

/* Practice terminal: each typed line runs against this activity's simulated state; goals tick live (they freeze once
   the activity is complete) and the activity completes when every goal is met. A terminal never settles. */
var HIST={};
function termPrompt(n){var t=task(n);return t&&t.prompt&&DB[n]?t.prompt(DB[n]):'$';}
function syncPrompt(n){qa('.cmdline .pr',section(n)).forEach(function(x){var p=termPrompt(n);if(x.textContent!==p){x.textContent=p;}});}
function runTerminal(n,box){var t=task(n),s=A[n-1];if(!t||!box||!DB[n]){return;}
  var inp=box.querySelector('input[type="text"]');if(!inp||inp.disabled){return;}
  var line=inp.value,H=HIST[inp.id]||(HIST[inp.id]={l:[],i:0});if(line.trim()){H.l.push(line);s.attempts++;}H.i=H.l.length;
  var p=termPrompt(n);inp.value='';
  var r=t.run(line,DB[n])||{},log=section(n).querySelector('.log');
  var c=d.createElement('div');c.className='c';c.setAttribute('data-p',p);c.textContent=line;log.appendChild(c);
  (r.out||[]).forEach(function(x){var dv=d.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
  var g=t.goals(DB[n]);if(!s.completed){s.g=g;}
  var keys=Object.keys(g),left=keys.filter(function(k){return !g[k];}).length,fresh=false;
  if(!left&&!s.completed){fresh=complete(n,1);}else{render();}
  syncPrompt(n);
  if(finished(n,fresh)){say(n,'');return;}
  say(n,(r.msg?'<p>'+r.msg+'</p>':'')+(left||s.completed&&!fresh?'':'<p>Every item on the checklist is done.</p>'));
  inp.focus();}
d.addEventListener('keydown',function(e){var t=e.target;if(!t.closest||!t.closest('.cmdline')||t.tagName!=='INPUT'){return;}
  var H=HIST[t.id]||(HIST[t.id]={l:[],i:0}),sec=t.closest('[data-pep-activity]'),n=acts.indexOf(sec)+1;
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();runTerminal(n,t.closest('.cmdline'));}
  else if(e.key==='ArrowUp'){if(!H.l.length){return;}e.preventDefault();H.i=Math.max(0,H.i-1);t.value=H.l[H.i];}
  else if(e.key==='ArrowDown'){if(!H.l.length){return;}e.preventDefault();H.i=Math.min(H.l.length,H.i+1);t.value=H.l[H.i]||'';}
  else if(e.key==='Escape'){var tk=$('task-'+n);if(tk){e.preventDefault();tk.setAttribute('tabindex','-1');tk.focus();}}});

/* Java editor tasks */
var editors={};
function normal(code){return String(code).replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'').trim();}
function onCodeRun(n,report,code){var cfg=TOPIC.code[n],s=A[n-1],m=[];
  if(normal(code)===normal(cfg.starter)){say(n,'<p>'+(cfg.starterNote||'That is still the starting code. Make the changes the TODO comments ask for, then run it.')+'</p>');return;}
  /* A Not run never ticks a goal or gives credit, but it counts toward the attempt rule, so code this editor cannot
     read never strands the learner: two runs that are Not run or still miss open Continue with no credit and no reveal. */
  if(report.status==='limit'){var nr='<p>Not run: this practice editor cannot read what <em>Problems</em> names. That is a limit of the editor, not necessarily a mistake in your code; write that part closer to the shape in the reading column, then run again.</p>';
    if(!s.completed){s.attempts++;
      if(s.attempts>=2){nr+='<p>'+(n===N?'You can keep working here: a run that meets every check still completes the topic.':'Continue is open now if you want to move on. You can also keep working here: a run that meets every check still completes this activity.')+'</p>';settle(n);}
      else{render();}}
    say(n,nr);return;}
  var done=report.done||{},all=true,lead='',fresh=false;
  if(!s.completed){s.g={};} /* ticks show the current run until the activity is completed */
  cfg.goals.forEach(function(g){if(done[g]){s.g[g]=1;}if(!done[g]){all=false;}});
  (report.notes||[]).forEach(function(t){m.push(t);});
  if(!all&&report.near&&(report.notes||[]).length===1){lead='<p class="verdict near pep-verdict--near">Almost.</p>';}
  if(!s.completed){s.attempts++;
    if(all){lead='<p class="verdict ok">Every check is met.</p>';fresh=complete(n,1);}
    else if(s.attempts>=2){m.push(n===N?'You can keep working here: a run that meets every check still completes the topic.':'Continue is open now if you want to move on. You can also keep working here: a run that meets every check still completes this activity.');settle(n);}
    else{m.push('The hint gives the next step.');render();}}
  else{if(all){lead='<p class="verdict ok">Every check is met again.</p>';}render();}
  if(finished(n,fresh)){say(n,'');return;}
  say(n,lead+(m.length?'<p>'+m.join(' ')+'</p>':''));}
function mountEditor(n){var cfg=TOPIC.code[n],root=$('ed'+n);if(!root){return;}
  try{editors[n]=LESSON_EDITOR.mount(root,{adapter:JDBCHK.adapter(cfg),file:cfg.file,starter:cfg.starter,fallbackText:cfg.fallback,onRun:function(rep,code){onCodeRun(n,rep,code);}});}
  catch(e){say(n,'<p>The editor could not start; the static exercise text still describes the task.</p>');}}

/* Restart: only the current activity returns to its authored start; the frontier and every other activity stay. */
function restart(){var n=S.step,sec=section(n);
  if(kindOf(n)==='context'){qa('[data-restore]',sec).forEach(function(b){b.innerHTML=SNAP[b.getAttribute('data-restore')];});
    S.guessed=false;A[n-1].attempts=0;say(n,'');render();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);summarize();
  qa('[data-restore]',sec).forEach(function(b){b.innerHTML=SNAP[b.getAttribute('data-restore')];});
  freshDb(n);drawTables(n);drawDesign(n);
  qa('input[type="text"]',sec).forEach(function(i){delete HIST[i.id];});syncPrompt(n);
  if(editors[n]){editors[n].set(TOPIC.code[n].starter);}
  mcqReset(n);clearTimeout(LIVE[n]);liveDraw(n);
  say(n,'');render();
  var h=sec.querySelector('h2[tabindex]');if(h){h.focus();}}

d.addEventListener('click',function(e){
  var link=e.target.closest('[data-pep-activity-link]');
  if(link){e.preventDefault();var n=+(/activity-(\d+)$/.exec(link.getAttribute('href'))||[])[1];
    if(link.getAttribute('aria-disabled')!=='true'){go(n,'push',true);}return;}
  var b=e.target.closest('button');if(!b||b.disabled){return;}
  if(b===resetBtn){restart();return;}
  if(b===prevBtn){go(S.step-1,'push',true);return;}
  if(b===nextBtn){if(guessPending()){checkGuess();nextBtn.focus();return;}
    if(kindOf(S.step)==='context'&&!A[S.step-1].completed){complete(S.step,0);}go(S.step+1,'push',true);return;}
  var sec=b.closest('[data-pep-activity]');if(!sec){return;}var n=acts.indexOf(sec)+1;
  if(b.hasAttribute('data-stmt')){runStmt(n,b);return;}
  if(b.hasAttribute('data-sort-check')){sortCheck(n);return;}
  if(b.hasAttribute('data-live-check')){liveCheck(n);return;}
  var mc=/^check-(\d+)$/.exec(b.id||'');if(mc&&TOPIC.mcq&&TOPIC.mcq[mc[1]]&&+mc[1]===n){checkMcq(n);return;}
  if(b.hasAttribute('data-builder-check')){buildCheck(n);return;}
  if(b.classList.contains('runbtn')){runTerminal(n,b.closest('.cmdline'));return;}});
d.addEventListener('change',function(e){sortChanged(e.target);buildChanged(e.target);syncNext();});

/* Objectives: a native disclosure; a fine pointer may also open it on hover. Escape and an outside click close it. */
var obj=d.querySelector('[data-pep-objectives]'),objSum=obj.querySelector('summary'),hoverOpened=false;
function fine(){return !!(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches);}
obj.addEventListener('mouseenter',function(){if(fine()&&!obj.open){obj.open=true;hoverOpened=true;}});
obj.addEventListener('mouseleave',function(){if(hoverOpened){obj.open=false;hoverOpened=false;}});
objSum.addEventListener('click',function(e){if(hoverOpened){e.preventDefault();hoverOpened=false;}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&obj.open){obj.open=false;hoverOpened=false;objSum.focus();}});
d.addEventListener('click',function(e){if(obj.open&&!obj.contains(e.target)){obj.open=false;hoverOpened=false;}});

/* Quick reference: a modal dialog; Escape, Close and a backdrop click close it; focus returns to the trigger. */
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

for(var k=1;k<=N;k++){freshDb(k);drawTables(k);drawDesign(k);syncPrompt(k);liveDraw(k);}
if(TOPIC.code&&typeof LESSON_EDITOR!=='undefined'&&typeof JDBCHK!=='undefined'){Object.keys(TOPIC.code).forEach(function(k2){mountEditor(+k2);});}
/* After a press, bring new feedback and an unlocked Continue into view, scrolling as little as possible. A control that is
   pressed again and again (a terminal line, a statement button) stays in view with its result. */
var PRESS='.le-run,.runbtn,[data-stmt],[data-live-check],[data-sort-check],[data-builder-check],button[id^="check-"],#next-activity',seenReply='';
function replyBox(){var f=section(S.step).querySelector('[data-pep-feedback]');return f&&f.textContent.trim()?f:null;}
function showReply(from,again){var f=replyBox(),o={block:'nearest',inline:'nearest'},h=window.innerHeight,a=d.activeElement;
  if(!f||!f.scrollIntoView||(a&&/^H[1-6]$/.test(a.tagName))){return;}
  if(again&&!from.offsetParent){again=false;}
  var first=again?from:f;f.style.scrollMargin=nextBtn.style.scrollMargin='12px 12px 40px';
  function top(){return first.getBoundingClientRect().top;}
  if(again&&f.getBoundingClientRect().bottom-top()>h-24){return;}
  f.scrollIntoView(f.offsetHeight>h-24?{block:'start',inline:'nearest'}:o);
  if(!nextBtn.hidden&&!nextBtn.disabled&&nextBtn.getBoundingClientRect().bottom-top()<h-24){nextBtn.scrollIntoView(o);}}
d.addEventListener('click',function(){var f=replyBox();seenReply=S.step+(f?f.innerHTML:'');},true);
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(PRESS);if(!b){return;}
  var f=replyBox(),again=b.hasAttribute('data-stmt')||b.hasAttribute('data-live-check')||b.classList.contains('runbtn');
  if(b===nextBtn&&!(f&&seenReply.charAt(0)===String(S.step)&&seenReply.slice(1)!==f.innerHTML)){return;}
  if(again&&f&&seenReply===S.step+f.innerHTML){return;}
  showReply(b,again);});
d.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||!e.target.closest){return;}
  if(e.target.closest('.cmdline')){showReply(e.target,true);}
  else if((e.ctrlKey||e.metaKey)&&e.target.closest('.le')){showReply(e.target,false);}
  else if(e.target.closest('[data-live]')){showReply(e.target,true);}});

var start=fromHash();
go(start>=1&&start<=S.unlocked?start:1,'replace',false);
})();
