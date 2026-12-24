/* ja-engine@1 (arrays-lists-and-maps): the methods-and-recursion page engine (jm-engine@1), changed only where JMINI and
   this module's widgets need it: (1) Run passes the editor's shape to the shell (cfg.mode 'class' | 'statements' |
   'methods', and cfg.main, the page-supplied main body for 'methods'); (2) a compile problem shows its note, JMINI's
   explanation, after javac's message; (3) the check api's helpers run on JMINI: x.probe(name, args) calls one of the
   compiled file's methods, x.varOf(name) reads a main variable after a statements run, x.J is JMINI; (4) buttons with
   data-pep-act inside a widget activity call the topic's cfg.act(x) (x.act, x.btn, x.st), as main's explorers did;
   (5) main's multiple-choice checks (TOPIC.mcq[n] = {A, B}, main's question and its "same idea, new form" retry, no
   confidence step): a right answer completes (grade 1 first time, 0 on the retry); a second miss reveals the answer,
   locks the activity and settles it with no credit; Restart reopens it.
   (6) Review r1 (ALE-ARL-01 and its twins): a revealed answer counts as done, as in methods-and-recursion e1d8426c:
   settle(n) marks the activity settled, completed and missed (credit 0, grade 0, Continue open, its checklist line stays
   To do) and recomputes the page's completion, so the topic can still reach Topic complete.
   (7) Final-activity Continue (FINAL-CONTINUE, FINAL-CONTINUE-WORDING): the last activity shows no Continue; after 2 failed attempts there finish() says it is the last activity and how to go on ("change your code" for an editor, "change your answer" for the tracer), naming any earlier activity still open, and a final that passes while one is open says so. */
(function(){
'use strict';
var d=document,main=d.getElementById('lesson');
function $(id){return d.getElementById(id);}
function qa(sel,root){return Array.prototype.slice.call((root||d).querySelectorAll(sel));}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function C(s){return '<code>'+esc(s)+'</code>';}
var acts=qa('[data-pep-activity]'),links=qa('[data-pep-activity-link]'),N=acts.length,NAMES=TOPIC.acts;
var prevBtn=$('previous-activity'),nextBtn=$('next-activity'),resetBtn=$('reset');
var MIN=main.getAttribute('data-pep-required-minutes');
var pathHome=d.querySelector('[data-pep-path-home]'),rows=qa('[data-pep-path-row]'),navGroup=d.querySelector('[data-pep-activity-nav]');
var CHECK='<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function kindOf(n){return acts[n-1].getAttribute('data-pep-activity-kind')||'task';}
function free(n){var k=kindOf(n);return k==='context'||k==='guess';}
function blank(n){return {attempts:0,settled:false,completed:false,credit:0,grade:0,canContinue:free(n),missed:false};}
var A=acts.map(function(_,i){return blank(i+1);}),unlocked=1,pageDone=false;
var S={step:1,guessed:false};
var SNAP={};qa('[data-restore]').forEach(function(n){var k=n.getAttribute('data-restore');if(k==='1'||(TOPIC.mcq&&TOPIC.mcq[k])){SNAP[k]=n.innerHTML;}});
function section(n){return acts[n-1];}
function nameOf(n){return NAMES[n-1];}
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
    segs[i].className='seg'+(s.completed?(s.missed?' is-settled':' is-done'):s.settled?' is-settled':(i+1===S.step?' is-current':''));});
  $('prog-text').textContent=(pageDone?'Topic complete':'Activity '+S.step+' of '+N)+' · '+done+' of '+N+' done · about '+MIN+' min';
  /* Nothing follows the final step, so it has no Continue; once the topic is complete it shows the Topic complete panel. */
  var dp=$('done-panel');if(dp){dp.hidden=!(pageDone&&S.step===N);}
  nextBtn.hidden=S.step===N;}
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
  ticks();progress();reflect();openNote();
  var E=ED[S.step];if(E&&E.gutter){E.gutter();if(E.ta.pepCodeHighlight){E.ta.pepCodeHighlight.refresh();}}
  Object.keys(ED).forEach(function(k){var X=ED[k];if(X.cfg.render){X.cfg.render(api(X,{}));}});}
/* Once the final task passes, name any activity still open (JBE-RFP-R3-02); hidden when the topic completes. */
function openNote(){var fb=$('fb-'+N);if(!fb){return;}var el=$('open-note');
  if(!el){el=d.createElement('p');el.id='open-note';el.className='open-note';el.hidden=true;fb.parentNode.insertBefore(el,fb.nextSibling);}
  var open=[];A.forEach(function(s,i){if(!s.completed&&i<N-1){open.push(i+1);}});
  if(pageDone||!A[N-1].completed||!open.length){el.hidden=true;el.textContent='';return;}
  var names=open.length===1?String(open[0]):open.slice(0,-1).join(', ')+' and '+open[open.length-1];
  el.textContent=(open.length===1?'Activity '+names+' is still open: go back to it':'Activities '+names+' are still open: go back to them')+' to complete the topic.';el.hidden=false;}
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
  if(A.every(function(x){return x.completed;})&&!pageDone){pageDone=true;}
  render();}
function attempt(n){var s=A[n-1];if(!s.completed){s.attempts++;}}

/* Activity 1: an optional plain guess. One button reads Continue, then Check once an option is picked, then Continue. */
function optLabel(inp){return inp.closest('label');}
function optHtml(inp){var sp=optLabel(inp).querySelector('.ot');return sp?sp.innerHTML:esc(inp.value);}
function checked(name){var r=qa('input[name="'+name+'"]:checked')[0];return r?r.value:null;}
function badges(ok,mine){return '<span class="badges">'+(mine?'<span class="badge me">Your answer</span>':'')+(ok?'<span class="badge ok">✓ Correct answer</span>':(mine?'<span class="badge no">✗ Not this one</span>':''))+'</span>';}
function guessPending(){return S.step===1&&!S.guessed&&!!checked('predict');}
function syncNext(){var check=guessPending(),want=check?'Check':'Continue';if(nextBtn.textContent!==want){nextBtn.textContent=want;}nextBtn.setAttribute('data-pep-next-mode',check?'check':'continue');}
function checkPredict(){var P=TOPIC.predict,ch=checked('predict');
  if(!ch||S.guessed){return;}
  S.guessed=true;A[0].attempts=1;complete(1,0);
  var ins=qa('input[name="predict"]'),right=ins.filter(function(i){return i.value===P.correct;})[0];
  ins.forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
    if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===P.correct,i.value===ch);l.appendChild(w);}});
  var html='<p class="verdict">'+(ch===P.correct?'Right.':'Not quite, and that is fine.')+'</p><p><strong>Correct answer:</strong> '+optHtml(right)+(ch===P.correct?' (your answer). ':'. ')+P.why[P.correct]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+optHtml(i)+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  say(html+'</ul>',1);reflect();syncNext();}

/* Multiple-choice checks (main's): one retry as a second question on the same idea, then the answer shows and locks.
   A settled miss counts as done with no credit (completed, missed, Continue open); Restart and a right answer earn credit. */
var MQ={};
function mqState(n){if(!MQ[n]){MQ[n]={tries:0,done:false};}return MQ[n];}
function mqLines(name,P,ch){var html='',ins=qa('input[name="'+name+'"]'),right=ins.filter(function(i){return i.value===P.correct;})[0];
  html+='<p><strong>Correct answer:</strong> <span class="on">'+optHtml(right)+'</span>'+(ch===P.correct?' (your answer)':'')+': '+P.why[P.correct]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+optHtml(i)+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  return html+'</ul>';}
function mqMark(name,P,ch){qa('input[name="'+name+'"]').forEach(function(i){i.disabled=true;var l=optLabel(i);
  if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
  if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===P.correct,i.value===ch);l.appendChild(w);}});}
function settle(n){var s=A[n-1];if(s.completed){return;}s.completed=true;s.settled=true;s.canContinue=true;s.credit=0;s.grade=0;s.missed=true;unlocked=Math.max(unlocked,Math.min(n+1,N));
  if(A.every(function(x){return x.completed;})){pageDone=true;}ticks();render();}
function checkMcq(n){var Q=TOPIC.mcq[n],st=mqState(n),sec=section(n),q=st.tries?Q.B:Q.A,name='mcq-'+n+(st.tries?'b':'a'),ch=checked(name),b=$('check-'+n);
  if(st.done){return;}
  if(!ch){say('<p>Pick an option first.</p>',n);return;}
  st.tries++;A[n-1].attempts++;
  if(st.tries===1){
    if(ch===Q.A.correct){st.done=true;mqMark(name,q,ch);b.disabled=true;say('<p class="verdict ok">Right.</p>'+mqLines(name,q,ch),n);complete(n,1);return;}
    qa('input[name="'+name+'"]').forEach(function(i){i.disabled=true;});
    var pick=optHtml(qa('input[name="'+name+'"][value="'+ch+'"]')[0]);
    say('<p class="verdict">Not this one.</p><p>Your answer, <span class="on">'+pick+'</span>: '+Q.A.miss[ch]+'</p><p>'+Q.A.hint+' Try once more: the same idea, asked a different way.</p>',n);
    qa('[data-mcq-first]',sec).forEach(function(x){x.hidden=true;});qa('[data-mcq-retry]',sec).forEach(function(x){x.hidden=false;});
    render();var lb=$('task-'+n+'-lead-b');if(lb){lb.focus();}return;}
  st.done=true;mqMark(name,q,ch);b.disabled=true;
  var first='<details><summary>First question: every option explained</summary>'+mqLines('mcq-'+n+'a',Q.A,null)+'</details>';
  if(ch===q.correct){say('<p class="verdict ok">Right on the second try.</p>'+mqLines(name,q,ch)+first,n);complete(n,0);return;}
  say('<p class="verdict">Not this time.</p>'+mqLines(name,q,ch)+first+'<p>The answer is shown, so this activity is done without credit.'+(n<N?' Continue is open.':'')+' Restart activity to try this one again.</p>',n);settle(n);}

/* Code activities: an editor whose text the practice compiler reads, a checklist that ticks from what actually ran. */
var ED={};
/* A plain-language line for a javac message, as HTML: code tokens in C(), anything taken from the code escaped. */
function plain(msg){
  var own=TOPIC.plain&&TOPIC.plain(msg);if(own)return own;
  if(/^';' expected/.test(msg))return 'A statement is missing its '+C(';')+' at the end of this line.';
  if(/^unclosed string literal/.test(msg))return 'Text starts with '+C('"')+' here but has no closing '+C('"')+'.';
  if(/^unclosed character literal/.test(msg))return 'Text goes in double quotes; single quotes hold one character.';
  if(/^package (\S+) does not exist/.test(msg)){var p=/^package (\S+)/.exec(msg)[1];return /^system$/i.test(p)?C('System')+' needs a capital S.':'Java does not know the name '+C(p)+'. Check its spelling and capitals: '+C('System')+' starts with a capital S.';}
  if(/^cannot find symbol/.test(msg))return 'A name here is misspelled or has the wrong capitals.';
  if(/^reached end of file/.test(msg))return 'A '+C('{')+' has no matching '+C('}')+': add the missing '+C('}')+' where its block ends.';
  if(/is public, should be declared in a file named/.test(msg))return 'A '+C('public')+' class needs the same name as its file.';
  if(/<identifier> expected|illegal start of type/.test(msg))return 'A statement sits outside every method. Statements go inside the braces of '+C('main')+'.';
  if(/^not a statement/.test(msg))return 'This line does nothing on its own. A print statement looks like '+C('System.out.println(...);');
  return '';}
function problems(E,r){var box=$('prob-'+E.n);box.textContent='';
  var c=r&&r.compile,ds=c&&c.diags,lim=(r&&r.limit)||(c&&c.limit);
  if(lim){var b=d.createElement('button');b.type='button';b.className='pep-editor__problem';var ln=MJ.lineCol(E.ta.value,lim.pos||0).line;
    b.innerHTML='<span class="kind-limit">Not supported here</span>, line '+ln+': '+esc(lim.msg)+'. This is a limit of the practice compiler, not a mistake.';b.addEventListener('click',function(){goLine(E,ln);});box.appendChild(b);return 1;}
  if(!ds||!ds.length){var p=d.createElement('p');p.className='pep-editor__empty';p.textContent=r?'No problems: it compiles.':'Not run yet.';box.appendChild(p);return 0;}
  var ul=d.createElement('ul');ds.forEach(function(x){var ln=MJ.lineCol(E.ta.value,x.pos).line,li=d.createElement('li'),bt=d.createElement('button');bt.type='button';bt.className='pep-editor__problem';
    bt.innerHTML='<span class="kind-error">Error</span>, line '+ln+': '+C(x.msg)+(E.cfg.plain===false?'':' '+(x.note?esc(x.note):plain(x.msg)));bt.addEventListener('click',function(){goLine(E,ln);});li.appendChild(bt);ul.appendChild(li);});
  box.appendChild(ul);return ds.length;}
function goLine(E,l){var ls=E.ta.value.split('\n'),pos=0;for(var k=0;k<l-1&&k<ls.length;k++){pos+=ls[k].length+1;}E.ta.focus();E.ta.setSelectionRange(pos,pos+(ls[l-1]||'').length);}
function tab(E,which){[['prob','tabp-','prob-'],['out','tabo-','out-']].forEach(function(t){var on=t[0]===which,tb=$(t[1]+E.n),pn=$(t[2]+E.n);if(!tb){return;}tb.setAttribute('aria-selected',on?'true':'false');tb.tabIndex=on?0:-1;pn.hidden=!on;});}
function transcript(E,lines){var box=$('out-'+E.n);box.textContent='';var pre=d.createElement('pre');pre.className='tx';
  lines.forEach(function(x){var s=d.createElement('div');s.className=x[0];s.textContent=x[1];pre.appendChild(s);});box.appendChild(pre);}
function outLines(out){var t=(out||'').replace(/\n$/,'');return t===''?[]:t.split('\n');}
function makeEditor(n){var cfg=TOPIC.code[n],ta=$('ed-'+n);if(!ta){return makeOther(n,cfg);}
  var E={n:n,cfg:cfg,ta:ta,starter:ta.defaultValue,g:{},fs:{files:{},classes:{}},hist:{l:[],i:0}};
  E.gutter=function(){var c=ta.value.split('\n').length,g=[];for(var k=1;k<=c;k++){g.push(k);}$('gut-'+n).textContent=g.join('\n');ta.rows=Math.max(6,c);};
  E.reset=function(){ta.value=E.starter;E.g={};E.fs={files:{},classes:{}};E.hist={l:[],i:0};E.gutter();
    if($('log-'+n)){$('log-'+n).textContent='';}var ci=$('cmd-'+n);if(ci){ci.value=ci.defaultValue;}
    if($('prob-'+n)){problems(E,null);$('out-'+n).textContent='';var p=d.createElement('p');p.className='pep-editor__empty';p.textContent='Press Run to compile and run '+cfg.file+'.';$('out-'+n).appendChild(p);tab(E,'out');$('st-'+n).textContent='';}};
  ta.addEventListener('input',E.gutter);
  ED[n]=E;E.reset();return E;}
/* A simulator terminal (cfg.sim) or a settings choice with Apply (cfg.apply): no editor; the topic keeps its own state in E.st. */
function makeOther(n,cfg){var E={n:n,cfg:cfg,g:{},st:null,hist:{l:[],i:0},ta:{value:''}};
  E.reset=function(){E.g={};E.st=cfg.init?cfg.init():{};E.hist={l:[],i:0};var lg=$('log-'+n);if(lg){lg.textContent='';}var ci=$('cmd-'+n);if(ci){ci.value=ci.defaultValue;}
    qa('#activity-'+n+' input[type=radio]').forEach(function(i){i.checked=i.defaultChecked;i.disabled=false;});var ap=$('apply-'+n);if(ap){ap.disabled=false;}};
  ED[n]=E;E.reset();return E;}
Object.keys(TOPIC.code).forEach(function(k){makeEditor(+k);});

function ticks(){Object.keys(TOPIC.mcq||{}).forEach(function(k){qa('#activity-'+k+' .goals li').forEach(function(li){var on=A[k-1].completed&&!A[k-1].missed;li.classList.toggle('done',on);li.querySelector('.st').textContent=on?'Done':'To do';});});
  Object.keys(ED).forEach(function(k){var E=ED[k];qa('#activity-'+k+' .goals li').forEach(function(li){var g=li.getAttribute('data-goal'),on=!!E.g[g];li.classList.toggle('done',on);li.querySelector('.st').textContent=on?'Done':'To do';});});}
function left(E){return E.cfg.goals.filter(function(g){return !E.g[g];});}
/* Earlier activities that are still open (a settled multiple-choice check counts as completed), and their names. */
function openBefore(n){var o=[];for(var i=1;i<n;i++){if(!A[i-1].completed){o.push(i);}}return o;}
function actList(o){return o.length>1?'Activities '+o.slice(0,-1).join(', ')+' and '+o[o.length-1]+' are':'Activity '+o[0]+' is';}
/* The final activity ends with the Topic complete panel, so it gets no "All done." line of its own. */
function finish(E,msg){var done=!left(E).length,wasDone=pageDone,s=A[E.n-1],freed='';ticks();
  /* After 2 failed checks Continue unlocks; the task stays open and can still be completed later. */
  if(!done&&!s.completed&&!s.canContinue&&s.attempts>=2&&E.n<N){s.canContinue=true;unlocked=Math.max(unlocked,E.n+1);
    freed='<p>You can go on with Continue now and come back to this task later. It stays open until it passes.</p>';}
  /* The last activity has no Continue: after 2 failed attempts it says so, and how to go on (on a widget, only after a
     failed step, not after a correct one). It names any earlier activity still open (FINAL-CONTINUE-WORDING). */
  var open=E.n===N?openBefore(N):[];
  if(!done&&!s.completed&&s.attempts>=2&&E.n===N&&(E.cfg.file||E.failed)){var how='Read the feedback, '+(E.cfg.file?'change your code and run it again':'change your answer and try again')+', or use Restart activity to start from the '+(E.cfg.file?'starter code':'beginning')+'.';
    freed=open.length?'<p>This is the last activity. '+how+' The topic is complete when this task passes and '+actList(open)+' done too.</p>':'<p>This is the last activity, so the topic is complete when this task passes. '+how+'</p>';}
  /* The final passes while an earlier activity is still open: say what is left and how to get there. */
  if(done&&!s.completed&&E.n===N&&open.length){freed='<p>This task passes. The topic is complete when '+actList(open)+' done too: go back to '+(open.length>1?'them':'it')+' with the progress list.</p>';}
  say('<p>'+msg+'</p>'+freed+(done&&E.n!==N?'<p><strong>All done.</strong></p>':''),E.n);
  if(done&&!A[E.n-1].completed){complete(E.n,1);}else{render();}
  /* The topic just finished: focus moves to the completion panel, whose heading announces it once. */
  if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();return true;}}
  return false;}

/* A practice terminal runs commands on the editor's current text; the topic's term() turns the result into feedback. */
function runTerminal(box){var n=+box.getAttribute('data-term'),E=ED[n],inp=box.querySelector('input'),line=inp.value,H=E.hist,before=left(E).length;
  /* A command counts as a failed attempt only when it ticks nothing new and the topic did not mark it a correct step (x.ok). */
  function tried(x){if(line.trim()&&left(E).length>=before&&!x.ok){attempt(n);}}
  if(line.trim()){H.l.push(line);}H.i=H.l.length;inp.value='';
  var log=$('log-'+n);
  if(E.cfg.sim){if(line.trim()){var c0=d.createElement('div');c0.className='c';c0.setAttribute('data-p','$');c0.textContent=line.trim();log.appendChild(c0);}
    var xs=api(E,{line:line,cmd:line.trim().split(/\s+/)}),res=E.cfg.sim(xs);(res.lines||[]).forEach(function(x){var dv=d.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
    tried(xs);if(!finish(E,res.msg)){inp.focus();}return;}
  E.fs.files[E.cfg.file]=E.ta.value;
  var r=MJ.shell(line,E.fs);
  if(line.trim()){var cl=d.createElement('div');cl.className='c';cl.setAttribute('data-p','$');cl.textContent=line.trim();log.appendChild(cl);}
  r.lines.forEach(function(x){var dv=d.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
  var xt=api(E,{r:r,line:line,cmd:line.trim().split(/\s+/)}),msg=E.cfg.term(xt);
  tried(xt);if(!finish(E,msg)){inp.focus();}}

/* Shared helpers a topic's checks receive. */
var PROBE_FAIL={probe:true};
function api(E,x){x.E=E;x.st=E.st;x.g=E.g;x.cfg=E.cfg;x.src=E.ta.value;x.C=C;x.esc=esc;x.plain=plain;x.MJ=MJ;x.left=function(){return left(E);};x.lineOf=function(pos){return MJ.lineCol(E.ta.value,pos).line;};
  /* A behaviour probe: call one of the compiled file's methods with JS values (numbers, strings, arrays of either), so a
     check sees what a method does for inputs the page's main never uses. Null when the file has not compiled. */
  x.probe=function(name,args){return MJ.call(E.fs,E.cfg.cls,name,args);};
  /* A main variable's JMINI value after a statements-shape run ({k:'list',a:[...]} for a list), or null. */
  x.varOf=function(name){var sc=x.r2&&x.r2.scope,slot=sc&&sc.find(name);return slot?slot.val:null;};
  x.J=JMINI;return x;}

/* Editor Run: compiles with javac, then runs the class with java, shows the transcript in Output, then the topic's check() reads what ran. */
function runEditor(n){var E=ED[n],cfg=E.cfg,src=E.ta.value;attempt(n);
  E.fs={files:{},classes:{},mode:cfg.mode,main:cfg.main};E.fs.files[cfg.file]=src;
  var L=[['c','javac '+cfg.file]],r1=MJ.shell('javac '+cfg.file,E.fs),r2=null;L=L.concat(r1.lines);
  if(r1.compiled){L.push(['c','java '+cfg.cls]);r2=MJ.shell('java '+cfg.cls,E.fs);L=L.concat(r2.lines);}
  transcript(E,L);problems(E,r2&&r2.limit?r2:r1);tab(E,'out');
  var st=$('st-'+n),msg='',x=api(E,{r1:r1,r2:r2,stage:'',got:[],out:''});
  if(r1.limit||(r2&&r2.limit)){x.stage='limit';st.textContent='Not run: outside what this practice compiler reads';
    msg=cfg.limitMsg||'The practice compiler cannot read part of this code (see Problems). That is its limit, not your mistake: write it the way the examples do.';}
  else if(!r1.compiled){var ds=r1.compile.diags,first=ds[0];x.stage='error';x.diags=ds;x.first=first;x.parse=!!r1.compile.parse;
    /* When the practice compiler stopped before the end of the file it does not know javac's full count, so it gives none. */
    st.textContent=(r1.compile.partial?'':ds.length+' error'+(ds.length>1?'s':'')+': ')+'javac wrote no class file, so nothing ran';
    msg=/is public, should be declared/.test(first.msg)?'It did not compile: a '+C('public')+' class needs the same name as its file, '+C(cfg.file)+'.':
      'It did not compile. Line '+x.lineOf(first.pos)+': '+C(first.msg)+'. '+(first.note?esc(first.note):plain(first.msg))+(ds.length>1?' Fix that, then run again.':'');}
  else if(!r2.ran){x.stage='norun';st.textContent=r2.thrown?'Compiled, then stopped with a run-time error':r2.stopped?'Compiled, then stopped: it ran too long':'Compiled, but did not run';
    msg=!r1.compile.unit.classes.length?C(cfg.file)+' has no class yet, so there is nothing to run. Start with the class line, named after the file.':r2.launch&&r2.launch.nomain?'It compiled, but '+C('java')+' found no '+C('main')+' method to start from. Add '+C('main')+' inside the class.':r2.thrown?'It compiled, but stopped with an error while running (see Output).':r2.stopped?'It compiled, but it ran too long and was stopped: a loop may never end. Check that each loop\'s condition can become false.':'It compiled, but there is no class named '+C(cfg.cls)+' to run. Name the class after the file.';}
  else{x.stage='ran';st.textContent='Compiled and ran';x.out=r2.out;x.got=outLines(r2.out);}
  var own=null;
  try{own=cfg.check?cfg.check(x):null;}
  catch(err){if(err!==PROBE_FAIL){throw err;}E.g={};
    own='It ran, but the check could not try it with other values: it reruns your program with new starting values for the variables the starter declares. Keep their names and types as they are in the starter.';}
  finish(E,own||msg);}

/* Restart: only the current activity returns to its authored start. */
function restart(){var n=S.step,sec=section(n);
  /* A context step asks for nothing: Restart clears only its optional guess; the step stays complete and Continue stays available. */
  if(kindOf(n)==='context'){qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    S.guessed=false;A[n-1].attempts=0;say('',n);render();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);pageDone=false;
  if(ED[n]){ED[n].reset();}
  if(TOPIC.mcq&&TOPIC.mcq[n]){delete MQ[n];qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    qa('[data-mcq-first]',sec).forEach(function(x){x.hidden=false;});qa('[data-mcq-retry]',sec).forEach(function(x){x.hidden=true;});}
  say('',n);render();
  var h=sec.querySelector('h2[tabindex]');if(h){h.focus();}}

d.addEventListener('click',function(e){
  var link=e.target.closest('[data-pep-activity-link]');
  if(link){e.preventDefault();var n=+(/activity-(\d+)$/.exec(link.getAttribute('href'))||[])[1];
    if(link.getAttribute('aria-disabled')!=='true'){go(n,'push',true);}return;}
  var b=e.target.closest('button');if(!b||b.disabled){return;}
  if(b===resetBtn){restart();return;}
  if(b===prevBtn){go(S.step-1,'push',true);return;}
  if(b===nextBtn){if(guessPending()){checkPredict();nextBtn.focus();return;}if(free(S.step)&&!A[S.step-1].completed){complete(S.step,0);}go(S.step+1,'push',true);return;}
  if(b.classList.contains('runbtn')){runTerminal(b.closest('.cmdline'));return;}
  /* A widget button (data-pep-act): the topic's act() returns feedback, or null for a move that is not an attempt (an index
     stepper). An action that ticks no new goal and is not marked x.ok counts as a failed attempt. */
  var act=b.getAttribute('data-pep-act'),actSec=b.closest('[data-pep-activity]');
  if(act&&actSec){var EW=ED[acts.indexOf(actSec)+1];if(EW&&EW.cfg.act){var before=left(EW).length,xw=api(EW,{act:act,btn:b,st:EW.st}),msgW=EW.cfg.act(xw);
    if(msgW===null||msgW===undefined){render();return;}EW.failed=left(EW).length>=before&&!xw.ok;if(EW.failed){attempt(EW.n);}finish(EW,msgW);return;}}
  var mc=/^check-(\d+)$/.exec(b.id||'');if(mc&&TOPIC.mcq&&TOPIC.mcq[mc[1]]){checkMcq(+mc[1]);return;}
  var ap=/^apply-(\d+)$/.exec(b.id||'');if(ap){var EA=ED[+ap[1]];attempt(EA.n);var msgA=EA.cfg.apply(api(EA,{val:function(nm){var r=qa('#activity-'+EA.n+' input[name="'+nm+'"]:checked')[0];return r?r.value:'';}}));
    if(!left(EA).length){qa('#activity-'+EA.n+' input[type=radio]').forEach(function(i){i.disabled=true;});b.disabled=true;}finish(EA,msgA);return;}
  var m=/^(run|edreset|tabp|tabo)-(\d+)$/.exec(b.id||'');if(!m){return;}var E=ED[+m[2]];
  if(m[1]==='run'){runEditor(+m[2]);return;}
  if(m[1]==='edreset'){E.ta.value=E.starter;E.gutter();E.ta.focus();return;}
  if(m[1]==='tabp'){tab(E,'prob');return;}
  if(m[1]==='tabo'){tab(E,'out');return;}});
d.addEventListener('change',function(){syncNext();});
d.addEventListener('keydown',function(e){var t=e.target;
  if(t.getAttribute&&t.getAttribute('role')==='tab'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){var n=+t.id.split('-')[1],E=ED[n],o=/^tabp/.test(t.id)?'out':'prob';tab(E,o);$((o==='out'?'tabo-':'tabp-')+n).focus();e.preventDefault();return;}
  if(!t.closest||!t.closest('.cmdline')||t.tagName!=='INPUT'){return;}
  var E=ED[+t.closest('.cmdline').getAttribute('data-term')],H=E.hist;
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();runTerminal(t.closest('.cmdline'));}
  else if(e.key==='ArrowUp'){if(!H.l.length){return;}e.preventDefault();H.i=Math.max(0,H.i-1);t.value=H.l[H.i];}
  else if(e.key==='ArrowDown'){if(!H.l.length){return;}e.preventDefault();H.i=Math.min(H.l.length,H.i+1);t.value=H.l[H.i]||'';}});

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
d.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&e.target.closest&&e.target.closest('.cmdline')){showReply(e.target,true);}});

var first=fromHash();
go(first>=1&&first<=unlocked?first:1,'replace',false);
})();
