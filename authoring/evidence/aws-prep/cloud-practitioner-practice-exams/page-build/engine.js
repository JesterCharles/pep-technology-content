/* Page behaviour: the approved draft-10 path engine (one section per activity, lesson-path rows that move between the
   current activity's before- and after-slots, one navigation group in the current workspace foot, a context step with
   an optional guess, Quick reference dialog) plus the containers-and-compose editor runner (Run checks, Problems and
   Output, Reset code) and terminal. State lives only in this page: no storage, network, telemetry or form submission.
   Navigation changes only the current activity; completion advances a monotonic frontier; Restart resets only the
   current activity. Each activity has its own practice state from TOPIC.init(step). */
(function(){
'use strict';
var d=document,main=d.getElementById('lesson');
function $(id){return d.getElementById(id);}
function qa(sel,root){return Array.prototype.slice.call((root||d).querySelectorAll(sel));}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var acts=qa('[data-pep-activity]'),links=qa('[data-pep-activity-link]'),N=acts.length,NAMES=TOPIC.acts;
var prevBtn=$('previous-activity'),nextBtn=$('next-activity'),resetBtn=$('reset'),model=$('live-model');
var MIN=main.getAttribute('data-pep-required-minutes');
var pathHome=d.querySelector('[data-pep-path-home]'),rows=qa('[data-pep-path-row]'),navGroup=d.querySelector('[data-pep-activity-nav]');
var CHECK='<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function kindOf(n){return acts[n-1].getAttribute('data-pep-activity-kind')||'task';}
function free(n){var k=kindOf(n);return k==='context'||k==='guess';}
function blank(n){return {attempts:0,settled:false,completed:false,credit:0,grade:0,canContinue:free(n),missed:false,fails:0,best:0};}
var A=acts.map(function(_,i){return blank(i+1);}),unlocked=1,pageDone=false;
var T={},HIST={};
var S={step:1,done:{},settled:{}};
Object.defineProperty(S,'t',{get:function(){if(!T[S.step]){T[S.step]=TOPIC.init(S.step);T[S.step].g=T[S.step].g||{};}return T[S.step];}});
/* Snapshots are taken before the highlighter attaches (it attaches on DOMContentLoaded), so a restored editor is plain. */
var SNAP={};qa('[data-restore]').forEach(function(n){SNAP[n.getAttribute('data-restore')]=n.innerHTML;});
function section(n){return acts[n-1];}
function nameOf(n){return NAMES[n-1];}
function numOf(name){return NAMES.indexOf(name)+1;}
function fbFor(n){return section(n).querySelector('[data-pep-feedback]');}
function say(html,step){var f=fbFor(step||S.step);if(f){f.innerHTML=html;}}
function need(n){return (TOPIC.goals&&TOPIC.goals[n])||[];}
function gOf(n){var t=T[n];return (t&&t.g)||{};}
function left(n){var g=gOf(n);return need(n).filter(function(k){return !g[k];}).length;}
function goal(k){S.t.g[k]=1;}
function goalStatus(){var n=S.step;return need(n).length&&!left(n)?'<p><strong>All done.</strong></p>':'';}
var api={$:$,qa:qa,esc:esc,say:say,goal:goal,left:function(){return left(S.step);},goalStatus:goalStatus,get S(){return S;}};

function reflect(){
  main.setAttribute('data-pep-current-activity',String(S.step));
  main.setAttribute('data-pep-unlocked-through',String(unlocked));
  main.setAttribute('data-pep-complete',pageDone?'true':'false');
  acts.forEach(function(sec,i){var s=A[i];
    sec.setAttribute('data-pep-attempts',String(s.attempts));sec.setAttribute('data-pep-settled',String(s.settled));
    sec.setAttribute('data-pep-completed',String(s.completed));sec.setAttribute('data-pep-credit',String(s.credit));
    sec.setAttribute('data-pep-grade',String(s.grade));sec.setAttribute('data-pep-continue',String(s.canContinue));});}
function renderGoals(){acts.forEach(function(sec,i){var n=i+1,g=gOf(n),all=A[i].completed&&!!(TOPIC.editors&&TOPIC.editors[n]);
  qa('.goals li[data-goal]',sec).forEach(function(li){var on=all||!!g[li.getAttribute('data-goal')];li.classList.toggle('done',on);var st=li.querySelector('.st');if(st){st.textContent=on?'Done':'To do';}});});}
function progress(){var done=0,segs=qa('#progress .seg');
  A.forEach(function(s,i){if(s.completed){done++;}
    segs[i].className='seg'+(s.completed?(s.missed?' is-settled':' is-done'):(i+1===S.step?' is-current':''));});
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
  /* Restart never re-locks: Continue follows the frontier, so an activity unlocked once stays reachable. */
  nextBtn.disabled=free(S.step)?false:(S.step>=N||S.step>=unlocked);
  syncNext();
  var slot=section(S.step).querySelector('[data-model-slot]');if(model&&slot&&model.parentNode!==slot){slot.appendChild(model);}
  if(model){model.hidden=!slot;model.setAttribute('data-step',String(S.step));}
  $('recap').classList.toggle('is-pending',!pageDone);
  initEditors();
  if(TOPIC.render){TOPIC.render(S,api);}
  paint();syncPrompt();renderGoals();
  progress();reflect();}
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
function complete(n,grade,missed){var s=A[n-1];
  if(!s.completed){s.completed=true;s.settled=true;s.canContinue=true;s.credit=1;s.grade=grade;s.missed=!!missed;}
  S.done[nameOf(n)]=true;
  unlocked=Math.max(unlocked,Math.min(n+1,N));
  if(A.every(function(x){return x.completed;})&&!pageDone){pageDone=true;
    $('complete-msg').textContent='All '+N+' activities finished.';}
  render();}
function attempt(){var s=A[S.step-1];if(!s.completed){s.attempts++;}}
/* After a terminal command or a model action: the activity completes once every checklist goal is reached. */
function settleGoals(){var n=S.step,wasDone=pageDone;
  if(!(TOPIC.editors&&TOPIC.editors[n])&&need(n).length&&!left(n)&&!A[n-1].completed){complete(n,1,false);}else{render();}
  if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();return true;}}
  return false;}

/* Warm-up guess: optional and not scored. No confidence step; after a guess every option shows why. */
function optLabel(inp){return inp.closest('label');}
function optHtml(inp){var sp=optLabel(inp).querySelector('.ot');return sp?sp.innerHTML:esc(inp.value);}
function checked(name){var r=qa('input[name="'+name+'"]:checked')[0];return r?r.value:null;}
function badges(ok,mine,who){return '<span class="badges">'+(mine?'<span class="badge me">'+who+'</span>':'')+(ok?'<span class="badge ok">✓ Correct answer</span>':(mine?'<span class="badge no">✗ Not this one</span>':''))+'</span>';}
function annotate(fs,correct,chosen,who){qa('input',$(fs)).forEach(function(i){var l=optLabel(i);if(l.querySelector('.badges')||(i.value!==correct&&i.value!==chosen)){return;}
  var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===correct,i.value===chosen,who);l.appendChild(w);});}
/* Joins option text and its reason: one mark only, and a new sentence starts with a capital letter. */
function bare(html){return html.replace(/([^.\s])\.\s*$/,'$1');}
function cap(html){return html.replace(/^[a-z]/,function(c){return c.toUpperCase();});}
function settledList(fs,correct,why,chosen,mine){var ins=qa('input',$(fs)),right=ins.filter(function(i){return i.value===correct;})[0];
  var html='<p><strong>Correct answer:</strong> '+bare(optHtml(right))+(chosen===correct?' ('+mine+'). ':'. ')+cap(why[correct])+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===correct){return;}html+='<li><span class="on">'+bare(optHtml(i))+'</span>'+(i.value===chosen?' ('+mine+')':'')+': '+why[i.value]+'</li>';});
  return html+'</ul>';}
function guessPending(){return nameOf(S.step)==='warmup'&&!S.guessed&&!!checked('predict');}
function syncNext(){var check=guessPending(),want=check?'Check':'Continue';if(nextBtn.textContent!==want){nextBtn.textContent=want;}nextBtn.setAttribute('data-pep-next-mode',check?'check':'continue');}
function checkPredict(){
  var n=numOf('warmup'),P=TOPIC.predict,ch=checked('predict');
  if(!ch||S.guessed){return;}
  S.guessed=true;A[n-1].attempts=1;complete(n,0,false);
  qa('input[name="predict"]').forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}});
  annotate('predict-fs',P.correct,ch,'Your answer');
  say('<p class="verdict">'+(ch===P.correct?'Right.':'Not quite, and that is fine.')+'</p>'+settledList('predict-fs',P.correct,P.why,ch,'your answer'),n);
  reflect();syncNext();}

/* File editors: the page's own checks read the file and list problems by line. The textarea grows with its
   content, so the gutter and the code scroll together inside the bounded code area. */
function gutter(st){var i=$('ed-'+st+'-input'),g=$('ed-'+st+'-gutter');if(!i||!g){return;}var n=Math.max(1,i.value.split('\n').length),s=[];for(var k=1;k<=n;k++){s.push(k);}g.textContent=s.join('\n');
  i.style.height='auto';i.style.height=(i.scrollHeight+2)+'px';}
function initEditors(){qa('.pep-editor[data-ed]').forEach(function(box){var st=box.getAttribute('data-ed');var i=$('ed-'+st+'-input');if(i&&!i.getAttribute('data-wired')){i.setAttribute('data-wired','1');i.addEventListener('input',function(){gutter(st);});}if(i&&i.getClientRects().length){gutter(st);}});}
function edTab(st,which){['problems','output'].forEach(function(w){var t=$('ed-'+st+'-tab-'+w),p=$('ed-'+st+'-'+w);if(t&&p){t.setAttribute('aria-selected',w===which?'true':'false');t.tabIndex=w===which?0:-1;p.hidden=w!==which;}});}
function edRun(st){var E=TOPIC.editors[st];if(!E){return;}var text=$('ed-'+st+'-input').value,r=E.check(text)||{};
  var pp=$('ed-'+st+'-problems'),op=$('ed-'+st+'-output'),probs=r.problems||[];
  var limits=probs.filter(function(p){return p.kind==='limit';}).length,errs=probs.length-limits;
  pp.innerHTML='';if(!probs.length){pp.textContent='No problems found.';}
  probs.forEach(function(p){var b=d.createElement('button');b.type='button';b.className='pep-editor__problem';b.setAttribute('data-line',String(p.line||1));
    b.innerHTML='<span class="kind-'+(p.kind==='limit'?'limit':'error')+'">'+(p.kind==='limit'?'Not supported here':'Problem')+'</span> line '+(p.line||1)+': '+esc(p.msg);pp.appendChild(b);});
  op.textContent=(r.output||[]).join('\n')||'(no output)';
  var stt=$('ed-'+st+'-status');stt.textContent=r.ok?'✓ All checks pass. '+(r.summary||''):(errs?'✗ '+errs+' problem'+(errs>1?'s':'')+' to fix. Open each one to jump to its line.':(limits?'This file uses something this practice editor cannot read. See Problems.':(r.summary||'Checked.')));
  edTab(st,r.ok?'output':'problems');
  /* Checklist ticks follow the latest run; they never decide the grade, which is the page's own check passing. */
  var ticks=E.ticks?E.ticks(text,r):{};S.t.g={};Object.keys(ticks).forEach(function(k){if(ticks[k]){S.t.g[k]=1;}});
  if(r.ok){need(+st).forEach(function(k){S.t.g[k]=1;});}
  say(r.ok?'<p class="verdict ok">✓ Your file passes every check.</p>'+(r.note?'<p>'+r.note+'</p>':'')
    :(!errs&&limits?'<p class="verdict">This practice editor cannot read part of your file, so it cannot say whether it is right. Read the Problems tab, rewrite that part in the form the reading shows, and run the checks again.</p>'
    :'<p class="verdict no">✗ Not yet: read the Problems tab, fix one thing, and run the checks again.</p>'));
  var wasDone=pageDone;
  if(r.ok&&!A[st-1].completed){complete(+st,1,false);openLeft(+st);}else{if(!r.ok){failed(+st);}render();}
  if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();}}}
function edReset(st){var E=TOPIC.editors[st];var i=$('ed-'+st+'-input');if(!E||!i){return;}i.value=E.starter;gutter(st);$('ed-'+st+'-problems').textContent='Not run yet.';$('ed-'+st+'-output').textContent='(no output)';$('ed-'+st+'-status').textContent='Starter restored. Not run yet.';edTab(st,'problems');i.focus();}
d.addEventListener('click',function(e){var p=e.target.closest&&e.target.closest('.pep-editor__problem');if(!p){return;}var box=p.closest('.pep-editor');var i=box.querySelector('textarea');var ln=+p.getAttribute('data-line');var lines=i.value.split('\n'),pos=0;for(var k=0;k<ln-1&&k<lines.length;k++){pos+=lines[k].length+1;}i.focus();i.setSelectionRange(pos,pos+((lines[ln-1]||'').length));});
d.addEventListener('keydown',function(e){var t=e.target;if(!t.getAttribute||t.getAttribute('role')!=='tab'||!t.hasAttribute('data-ed')){return;}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var st=t.getAttribute('data-ed');var nx=t.getAttribute('data-tab')==='problems'?'output':'problems';e.preventDefault();edTab(+st,nx);$('ed-'+st+'-tab-'+nx).focus();}});
/* Indentation keys, only on editors marked data-pep-indent (YAML): Tab indents by the file's unit, Shift+Tab outdents.
   Escape releases the editor, so the next Tab moves focus on as usual. */
var released=null;
function edit(ta,start,end,text){ta.focus();ta.setSelectionRange(start,end);if(!(d.execCommand&&d.execCommand('insertText',false,text))){ta.setRangeText(text,start,end,'end');ta.dispatchEvent(new Event('input',{bubbles:true}));}}
d.addEventListener('keydown',function(e){var ta=e.target;if(!ta||ta.tagName!=='TEXTAREA'||!ta.hasAttribute('data-pep-indent')||e.isComposing){return;}
  var unit=ta.getAttribute('data-pep-indent')||'  ';
  if(e.key==='Escape'){released=ta;return;}
  if(e.key!=='Tab'&&e.key!=='Shift'){released=null;}
  if(e.key==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){if(released===ta){released=null;return;}
    e.preventDefault();var v=ta.value,s=ta.selectionStart,en=ta.selectionEnd,ls=v.lastIndexOf('\n',s-1)+1;
    if(!e.shiftKey&&s===en){edit(ta,s,s,unit);return;}
    var le=v.indexOf('\n',en>s&&v.charAt(en-1)==='\n'?en-1:en);if(le<0){le=v.length;}
    var block=v.slice(ls,le),lines=block.split('\n'),out=lines.map(function(l){if(e.shiftKey){return l.indexOf(unit)===0?l.slice(unit.length):l.replace(/^ +/,'');}return l?unit+l:l;}).join('\n');
    if(out!==block){edit(ta,ls,le,out);if(s===en){var c=Math.max(ls,s-(block.length-out.length));ta.setSelectionRange(c,c);}else{ta.setSelectionRange(ls,ls+out.length);}}return;}
  /* Enter keep-indent is opt-in (data-pep-keep-indent) and off in this render: the gate's keyboard route types whole
     files key by key, and a kept indent doubles every typed indent. */
  if(e.key==='Enter'&&ta.hasAttribute('data-pep-keep-indent')&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey){var v2=ta.value,p=ta.selectionStart,l0=v2.lastIndexOf('\n',p-1)+1,ind=/^ */.exec(v2.slice(l0,p))[0];
    if(ind){e.preventDefault();edit(ta,p,ta.selectionEnd,'\n'+ind);}}});

/* Attempt rule (user decision 2026-12-02; wave-1 kit/attempt-rule.cjs). A hands-on task never settles, locks or shows a
   solution, and completes only on a passing run. A failed check is a Run checks (or Check) press that does not pass or, in
   a terminal task, a command line that ticks no checklist item beyond the best so far and does not complete the task
   (TOPIC.run may return {progress:true}). After 2 failed checks Continue unlocks; the task stays open with no credit. */
var NOTE='You can go on with Continue now and come back to this task later. It stays open until a run passes.';
function goalsDone(n){var g=gOf(n);return need(n).filter(function(k){return g[k];}).length;}
function failed(n){var s=A[n-1];if(s.completed){return;}s.fails++;
  if(s.fails>=2&&n<N){if(!s.canContinue){s.canContinue=true;unlocked=Math.max(unlocked,n+1);}
    var f=fbFor(n);if(f&&!f.querySelector('[data-pep-unlocked]')){f.insertAdjacentHTML('beforeend','<p data-pep-unlocked>'+NOTE+'</p>');}}}
/* A terminal line is a miss only when TOPIC.run flags a misconception or wrong-target action ({miss:true}), or when
   the terminal refuses it ({error:true}) and it is not one of the activity's declared look-ups (TOPIC.neutral[n]).
   A line that ticks a new item never counts; look-ups and successful runs are neutral. */
function neutral(n,line){var c=line.trim().replace(/\s+/g,' ');return ((TOPIC.neutral||{})[n]||[]).some(function(p){return new RegExp(p).test(c);});}
function termMiss(n,r,line){var s=A[n-1];if(s.completed||section(n).querySelector('[data-pep-check]')){return;}
  var gd=goalsDone(n);if(gd>s.best){s.best=gd;return;}
  if(r.miss||(r.error&&!neutral(n,line))){failed(n);render();}}
/* The final activity passed while an earlier one is still open: name it, because the topic is not complete yet. */
function openLeft(n){if(pageDone||n!==N){return;}var open=[];A.forEach(function(x,i){if(!x.completed){open.push(i+1);}});
  if(!open.length){return;}var f=fbFor(n);
  if(f){f.insertAdjacentHTML('beforeend','<p data-pep-open-left>'+(open.length===1?'Activity '+open[0]+' is':'Activities '+open.join(' and ')+' are')+' still open. Go back to '+(open.length===1?'it':'them')+' to finish the topic.</p>');}}

/* Choice checks (option rows, toggle sets): one retry, then every item is shown with its reason and the activity locks.
   TOPIC.choice[n] = {toggles:[{id,want,why}]} or {groups:[{name,label,want,why:{value:text}}]}, plus a retry nudge. */
function choiceRows(n){var C=TOPIC.choice[n],sec=section(n);
  if(C.toggles){return C.toggles.map(function(t){var b=$(t.id);return {label:b.innerHTML,on:b.getAttribute('aria-pressed')==='true',want:!!t.want,t:t,el:[b]};});}
  return C.groups.map(function(g){var ins=qa('input[name="'+g.name+'"]',sec),c=ins.filter(function(i){return i.checked;})[0];return {label:g.label,on:c?c.value:null,want:g.want,g:g,el:ins};});}
function choiceWhy(rows){return '<ul class="why-list">'+rows.map(function(r){
  if(r.t){return '<li><strong>'+r.label+'</strong>: '+(r.want?'in the image':'left behind')+(r.on===r.want?'':' (you marked it '+(r.on?'in':'out')+')')+'. '+r.t.why+'</li>';}
  var ins=r.el,right=ins.filter(function(i){return i.value===r.want;})[0],txt=function(i){var sp=optLabel(i).querySelector('.ot');return sp?sp.innerHTML:esc(i.value);};
  return '<li><strong>'+bare(r.label)+'</strong>: '+bare(txt(right))+'. '+cap(r.g.why[r.want])+'<ul>'+ins.filter(function(i){return i!==right;}).map(function(i){return '<li>'+bare(txt(i))+(i.value===r.on?' (your pick)':'')+': '+r.g.why[i.value]+'</li>';}).join('')+'</ul></li>';}).join('')+'</ul>';}
function choiceCheck(n){var C=TOPIC.choice&&TOPIC.choice[n],s=A[n-1];if(!C||s.completed){return;}
  var rows=choiceRows(n);if(rows.some(function(r){return r.on===null;})){say('<p>Pick one option'+(rows.length>1?' in each row':'')+', then check.</p>',n);return;}
  if(C.model&&!S.t.moved){say('<p>Make a change first: pick another option in a row and read the box, then check.</p>',n);return;}
  var whole=typeof C.goal==='function';
  attempt();var right=rows.filter(function(r){return r.on===r.want;}).length,wasDone=pageDone,set=C.settled?'<p>'+C.settled+'</p>':'';
  function lock(){rows.forEach(function(r){r.el.forEach(function(x){x.disabled=true;});});qa('[data-pep-check]',section(n)).forEach(function(x){x.disabled=true;});
    /* The Check button just pressed is now disabled: move focus to the feedback so keyboard users keep their place
       (unless this settle finished the topic, when focus goes to Topic complete). */
    var f=fbFor(n);if(f){f.setAttribute('tabindex','-1');setTimeout(function(){if(!(pageDone&&n===N)){f.focus();}},0);}}
  if(whole?!!C.goal(stateOf(n)):right===rows.length){lock();(whole?need(n):C.goal||[]).forEach(function(k){goal(k);});say('<p class="verdict ok">✓ Correct.</p>'+set+choiceWhy(rows),n);complete(n,1,false);openLeft(n);}
  else if(++s.fails<2){say('<p class="verdict no">✗ Not yet: '+(C.nudge||(rows.length>1?right+' of '+rows.length+' are right. ':'')+(C.retry||'Look again, then check.'))+'</p>',n);render();}
  else{lock();if(whole){rows.forEach(function(r){r.el.forEach(function(i){i.checked=i.value===r.want;});});paint();}
    say('<p class="verdict">Not quite.'+(set?'</p>'+set:' Here is where each one belongs:</p>')+choiceWhy(rows),n);complete(n,0,true);openLeft(n);}
  if(pageDone&&!wasDone&&n===N){var dh=$('done-h');if(dh){dh.focus();}}}
/* M2-E1 state finder: TOPIC.choice[n].model(s) repaints the section's [data-pep-model] box on every pick (debounced; it
   never submits). s holds every checked radio in the section, keyed by its name after the last hyphen, so a radio row
   left out of groups (M2-E4) previews but never counts. A goal(s) function judges the whole state, nudge replaces
   "k of m", settled leads the settled feedback, and ticks(s,t) may tick checklist items
   once the learner has changed a control. */
function stateOf(n){var s={};qa('input[type="radio"]:checked',section(n)).forEach(function(i){s[i.name.replace(/^.*-/,'')]=i.value;});return s;}
function paint(){var n=S.step,C=TOPIC.choice&&TOPIC.choice[n],box=section(n).querySelector('[data-pep-model]');if(!C||!(C.model||C.ticks)){return;}
  var s=stateOf(n),h=C.model&&box?C.model(s):null;if(h!==null&&box.innerHTML!==h){box.innerHTML=h;}
  if(C.ticks&&!A[n-1].completed){var k=C.ticks(s,S.t);if(S.t.moved){Object.keys(k).forEach(function(x){if(k[x]){goal(x);}});}}}
var paintT=0;

/* Practice terminal */
function prompt(){return TOPIC.prompt?TOPIC.prompt(S):'$';}
function syncPrompt(){qa('#activity-'+S.step+' .cmdline .pr').forEach(function(x){x.textContent=prompt();});}
function runTerminal(box){
  if(!box){return;}var inp=box.querySelector('input[type="text"]');if(!inp||inp.disabled){return;}
  var line=inp.value,H=HIST[inp.id]||(HIST[inp.id]={l:[],i:0});if(line.trim()){H.l.push(line);attempt();}H.i=H.l.length;
  var p=prompt();inp.value='';var n0=S.step,was=A[n0-1].completed,r=TOPIC.run(line,box.getAttribute('data-term'),S,api)||{};
  qa('.log .c:not([data-p])').forEach(function(x){x.setAttribute('data-p',p);});
  if(settleGoals()){showReply(box,false);return;}
  var shut=!was&&A[n0-1].completed;
  if(A[n0-1].completed){if(!was){openLeft(n0);}}else if(line.trim()){termMiss(n0,r,line);}
  inp.focus();showReply(box,!shut);}

/* Restart: only the current activity returns to its authored start. */
function restart(){var n=S.step,name=nameOf(n),sec=section(n);
  /* A context step keeps its completion and Continue; Restart clears only its optional guess. */
  if(free(n)){var s=A[n-1];s.attempts=0;s.grade=0;s.canContinue=true;s.missed=false;if(nameOf(n)==='warmup'){S.guessed=false;}
    qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    say('',n);render();syncNext();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);delete S.done[name];delete S.settled[name];pageDone=false;$('complete-msg').textContent='';
  qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
  qa('input[type="text"]',sec).forEach(function(i){delete HIST[i.id];});
  delete T[n];
  if(window.pepCodeHighlight&&window.pepCodeHighlight.scan){window.pepCodeHighlight.scan(sec);}
  say('',n);render();
  var h=sec.querySelector('h2[tabindex]');if(h){h.focus();}}

d.addEventListener('click',function(e){
  var link=e.target.closest('[data-pep-activity-link]');
  if(link){e.preventDefault();var n=+(/activity-(\d+)$/.exec(link.getAttribute('href'))||[])[1];
    if(link.getAttribute('aria-disabled')!=='true'){go(n,'push',true);}return;}
  var b=e.target.closest('button');if(!b||b.disabled){return;}
  if(b.getAttribute('data-pep-check')==='choice'){choiceCheck(S.step);return;}
  if(b===resetBtn){restart();return;}
  if(b===prevBtn){go(S.step-1,'push',true);return;}
  if(b===nextBtn){if(guessPending()){checkPredict();nextBtn.focus();return;}if(free(S.step)&&!A[S.step-1].completed){complete(S.step,0,false);}go(S.step+1,'push',true);return;}
  if(b.classList.contains('runbtn')){runTerminal(b.closest('.cmdline'));return;}
  var a=b.getAttribute('data-act');if(!a){return;}
  if(a==='edrun'){attempt();edRun(+b.getAttribute('data-ed'));return;}
  if(a==='edreset'){edReset(+b.getAttribute('data-ed'));return;}
  if(a==='edtab'){edTab(+b.getAttribute('data-ed'),b.getAttribute('data-tab'));return;}
  if(TOPIC.act){var n1=S.step;attempt();TOPIC.act(a,b,S,api);settleGoals();
    if(b.hasAttribute('data-pep-check')&&!A[n1-1].completed){failed(n1);render();}}});
d.addEventListener('change',function(e){syncNext();var C=TOPIC.choice&&TOPIC.choice[S.step];
  if(C&&(C.model||C.ticks)&&section(S.step).contains(e.target)){S.t.moved=1;clearTimeout(paintT);paintT=setTimeout(function(){paint();renderGoals();},120);}});
d.addEventListener('keydown',function(e){var t=e.target;if(!t.closest||!t.closest('.cmdline')||t.tagName!=='INPUT'){return;}
  var H=HIST[t.id]||(HIST[t.id]={l:[],i:0});
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();runTerminal(t.closest('.cmdline'));}
  else if(e.key==='ArrowUp'){if(!H.l.length){return;}e.preventDefault();H.i=Math.max(0,H.i-1);t.value=H.l[H.i];}
  else if(e.key==='ArrowDown'){if(!H.l.length){return;}e.preventDefault();H.i=Math.min(H.l.length,H.i+1);t.value=H.l[H.i]||'';}
  else if(e.key==='Tab'&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    /* capture Tab only when a completion actually changes the line, so Tab never traps focus */
    var v=t.value.trim()&&TOPIC.complete?TOPIC.complete(t.value,S):null;if(v&&v!==t.value){e.preventDefault();t.value=v;}}
  else if(e.key==='Escape'){var tk=$('task-'+S.step);if(tk){e.preventDefault();tk.setAttribute('tabindex','-1');tk.focus();}}});

/* Objectives: a native disclosure; a fine pointer may also open it on hover. Escape and an outside click close it. */
var obj=d.querySelector('[data-pep-objectives]'),objSum=obj.querySelector('summary'),hoverOpened=false;
function fine(){return !!(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches);}
obj.addEventListener('mouseenter',function(){if(fine()&&!obj.open){obj.open=true;hoverOpened=true;}});
obj.addEventListener('mouseleave',function(){if(hoverOpened){obj.open=false;hoverOpened=false;}});
objSum.addEventListener('click',function(e){if(hoverOpened){e.preventDefault();hoverOpened=false;}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&obj.open){obj.open=false;hoverOpened=false;objSum.focus();}});
d.addEventListener('click',function(e){if(obj.open&&!obj.contains(e.target)){obj.open=false;hoverOpened=false;}});

/* Quick reference: a centred modal dialog on desktop, a full-height sheet on phones; Esc or Close returns focus. */
var qrBtn=$('quickref-btn'),qr=$('quickref'),dlg=$('quickref-dialog'),qrHome=qr?qr.parentNode:null,qrNext=qr?qr.nextSibling:null;
function qrOpen(){if(!dlg||typeof dlg.showModal!=='function'){qr.classList.add('is-open');$('quickref-h').focus();return;}
  dlg.appendChild(qr);qr.classList.add('is-open');dlg.showModal();$('quickref-h').focus();}
function qrClosed(){qr.classList.remove('is-open');if(qrHome){qrHome.insertBefore(qr,qrNext);}qrBtn.focus();}
if(qrBtn&&qr){qrBtn.addEventListener('click',qrOpen);
  $('quickref-close').addEventListener('click',function(){if(dlg&&dlg.open){dlg.close();}else{qrClosed();}});
  if(dlg){dlg.addEventListener('close',qrClosed);
    dlg.addEventListener('click',function(e){if(e.target===dlg){dlg.close();}});}}

/* Print shows every activity and opens closed disclosures, then restores their exact prior state. */
var printOpened=[];
addEventListener('beforeprint',function(){printOpened=qa('details:not([open])',main);printOpened.forEach(function(x){x.open=true;});});
addEventListener('afterprint',function(){printOpened.forEach(function(x){x.open=false;});printOpened=[];});

/* After Run, Check or a terminal command: bring the reply into view, and Continue with it when both fit. A terminal or a
   widget button is used again and again, so it stays in view next to the reply until the activity is complete. */
var PRESS='[data-act="edrun"],[data-pep-check],[data-act]:not([data-act="edtab"]):not([data-act="edreset"]),#next-activity',seenReply='',wasOpen=false;
function replyBox(){var f=fbFor(S.step);return f&&f.textContent.trim()?f:null;}
function showReply(from,again){var f=replyBox(),o={block:'nearest',inline:'nearest'},h=window.innerHeight;
  if(!f||!f.scrollIntoView){return;}
  /* The topic is complete and focus is on that heading: if a long reply starts above the window, begin at its top. */
  if(d.activeElement&&d.activeElement.id==='done-h'){if(f.getBoundingClientRect().top<0){f.style.scrollMargin='12px';f.scrollIntoView({block:'start',inline:'nearest'});}return;}
  if(again&&!from.offsetParent){again=false;}
  var first=again?from:f;f.style.scrollMargin='12px';nextBtn.style.scrollMargin='12px';from.style.scrollMargin='12px';
  function top(){return first.getBoundingClientRect().top;}
  if(again&&f.getBoundingClientRect().bottom-top()>h-24){from.scrollIntoView(o);return;}
  f.scrollIntoView(f.offsetHeight>h-24?{block:'start',inline:'nearest'}:o);
  if(!nextBtn.hidden&&!nextBtn.disabled&&nextBtn.getBoundingClientRect().bottom-top()<h-24){nextBtn.scrollIntoView(o);}}
d.addEventListener('click',function(){var f=replyBox();seenReply=S.step+(f?f.innerHTML:'');wasOpen=!A[S.step-1].completed;},true);
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(PRESS);if(!b){return;}
  var f=replyBox(),same=!!f&&seenReply===S.step+f.innerHTML,again=b!==nextBtn&&!b.hasAttribute('data-pep-check')&&b.getAttribute('data-act')!=='edrun';
  if(b===nextBtn&&(!f||same||seenReply.charAt(0)!==String(S.step))){return;}
  if(again&&same){return;}
  showReply(b,again&&!(wasOpen&&A[S.step-1].completed));});

var start=fromHash();
go(start>=1&&start<=unlocked?start:1,'replace',false);
})();
