/* FINAL-CONTINUE (2026-12-02): Continue is hidden on the last activity; after 2 failed final checks finish() says how the topic completes.
   FINAL-CONTINUE-WORDING (2026-12-03), rules 1-4: when an earlier activity is still open, the last activity names it
   (openBefore()) both after 2 failed final checks and when the final passes or settles ("is done too" lines, tagged
   data-open-line); every render rewrites those lines from the activities open now (openLines()), so completing one
   of them updates or drops the names at once. The topic becomes complete in one place, nowDone() (a pass, a settled MCQ, or an earlier activity
   completed last); it clears those lines, and focus moves to the Topic complete heading as soon as that panel shows
   (at once on the last activity, else on arriving there).
   jt-engine change (testing-and-java-review, 2026-12-02). This module's runner is PepTest, main's practice JUnit runner,
   not javac/java, so an editor's Run button is "Run tests": it compiles the editor file with the activity's read-only
   production files (<pre data-pep-prelude="n" data-file="X.java">) and runs every @Test method. Output lists each test
   green (PASS) or red (FAIL, ERROR); Problems lists compile errors, JUnit-rule problems and practice-runner limits.
   Changed from the methods copy: runEditor(), problems() for PepTest problems, api() (x.probe/x.pj replaced by the
   JUnit helpers x.res, x.tests, x.test, x.allPass, x.rerun, x.own, x.types, x.testMethods, x.flow), the editor reset line.
   Terminals and the guess are unchanged.
   Multiple-choice questions (2026-12-02): one widget for the whole module. A topic declares code[n] = {mcq: {name, key,
   why}} with a Check button #apply-<n>. A wrong first pick is marked and leaves one more try on the other options; a
   second miss reveals the answer, locks the options and settles the activity with no credit (settled, completed,
   credit 0, grade 0, Continue open), as the methods module's x.mcq does. Settled feedback marks the correct answer and
   explains each other option, for a right first pick too. Restart reopens the question. */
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
var A=acts.map(function(_,i){return blank(i+1);}),unlocked=1,pageDone=false,doneFocus=false;
var S={step:1,guessed:false};
var SNAP={};qa('[data-restore="1"]').forEach(function(n){SNAP['1']=n.innerHTML;});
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
    segs[i].className='seg'+(s.completed?(s.missed?' is-settled':' is-done'):(i+1===S.step?' is-current':''));});
  $('prog-text').textContent=(pageDone?'Topic complete':'Activity '+S.step+' of '+N)+' · '+done+' of '+N+' done · about '+MIN+' min';
  /* The final step has nothing after it, so Continue is not shown there (Topic complete shows the done panel). */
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
  ticks();progress();reflect();openNote();openLines();
  var E=ED[S.step];if(E&&E.gutter){E.gutter();if(E.ta.pepCodeHighlight){E.ta.pepCodeHighlight.refresh();}}
  Object.keys(ED).forEach(function(k){var X=ED[k];if(X.cfg.render){X.cfg.render(api(X,{}));}});
  /* Rule 4: the first render that shows the Topic complete panel moves focus to its heading; true when it did. */
  if(doneFocus&&pageDone&&S.step===N){var dh=$('done-h');if(dh){doneFocus=false;dh.focus();return true;}}
  return false;}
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
  var moved=render();
  if(focus&&!moved){var h=section(n).querySelector('h2[tabindex]');if(h){h.focus();}}
  return true;}
function fromHash(){var m=/^#activity-(\d+)$/.exec(location.hash);return m?+m[1]:0;}
function historyChanged(){var n=fromHash();if(n===S.step){return;}if(!go(n,null,false)){go(S.step,'replace',false);}}
addEventListener('popstate',historyChanged);
addEventListener('hashchange',historyChanged);
function complete(n,grade){var s=A[n-1];
  if(!s.completed){s.completed=true;s.settled=true;s.canContinue=true;s.credit=1;s.grade=grade;s.missed=false;}
  unlocked=Math.max(unlocked,Math.min(n+1,N));
  if(A.every(function(x){return x.completed;})&&!pageDone){nowDone();}
  return render();}
function attempt(n){var s=A[n-1];if(!s.completed){s.attempts++;}}
/* A revealed multiple-choice answer settles its activity without credit; Continue opens. */
function settle(n){var s=A[n-1];if(s.completed){return;}s.completed=true;s.settled=true;s.canContinue=true;s.credit=0;s.grade=0;s.missed=true;
  unlocked=Math.max(unlocked,Math.min(n+1,N));if(A.every(function(y){return y.completed;})&&!pageDone){nowDone();}}
/* Rule 4: the one place the topic becomes complete. The final's "is done too" lines are no longer true, so they go. */
function nowDone(){pageDone=true;doneFocus=true;var f=fbFor(N);if(f){qa('[data-open-line]',f).forEach(function(p){p.parentNode.removeChild(p);});}}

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
    bt.innerHTML='<span class="kind-error">Error</span>, line '+ln+': '+C(x.msg)+(E.cfg.plain===false?'':' '+plain(x.msg));bt.addEventListener('click',function(){goLine(E,ln);});li.appendChild(bt);ul.appendChild(li);});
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
    if($('prob-'+n)){problems(E,null);$('out-'+n).textContent='';var p=d.createElement('p');p.className='pep-editor__empty';p.textContent='Press Run tests to run the tests in '+cfg.file+'.';$('out-'+n).appendChild(p);tab(E,'out');$('st-'+n).textContent='';}};
  ta.addEventListener('input',E.gutter);
  ED[n]=E;E.reset();return E;}
/* A simulator terminal (cfg.sim) or a settings choice with Apply (cfg.apply): no editor; the topic keeps its own state in E.st. */
function makeOther(n,cfg){var E={n:n,cfg:cfg,g:{},st:null,hist:{l:[],i:0},ta:{value:''}};
  if(cfg.mcq){var M=cfg.mcq;cfg.goals=['answer'];cfg.apply=function(x){var r=x.mcq(M.name,M.key,M.why);if(r.state==='right'){x.g.answer=1;}return r.html;};}
  E.reset=function(){E.g={};E.q={};qa('#activity-'+n+' .opts input[type=radio]').forEach(function(i){var l=optLabel(i);l.classList.remove('right','wrong');qa('.why',l).forEach(function(w){w.remove();});});E.st=cfg.init?cfg.init():{};E.hist={l:[],i:0};var lg=$('log-'+n);if(lg){lg.textContent='';}var ci=$('cmd-'+n);if(ci){ci.value=ci.defaultValue;}
    qa('#activity-'+n+' input[type=radio]').forEach(function(i){i.checked=i.defaultChecked;i.disabled=false;});var ap=$('apply-'+n);if(ap){ap.disabled=false;}};
  ED[n]=E;E.reset();return E;}
Object.keys(TOPIC.code).forEach(function(k){makeEditor(+k);});

function ticks(){Object.keys(ED).forEach(function(k){var E=ED[k];qa('#activity-'+k+' .goals li').forEach(function(li){var g=li.getAttribute('data-goal'),on=!!E.g[g];li.classList.toggle('done',on);li.querySelector('.st').textContent=on?'Done':'To do';});});}
function left(E){return E.cfg.goals.filter(function(g){return !E.g[g];});}
/* Earlier activities still open, named for the last activity's lines: "Activity 2", "Activities 2 and 3". */
function openBefore(){var o=[];for(var i=0;i<N-1;i++){if(!A[i].completed){o.push(i+1);}}
  return o.length?(o.length===1?'Activity '+o[0]:'Activities '+o.slice(0,-1).join(', ')+' and '+o[o.length-1]):'';}
/* The last activity's lines, built from the activities open now. failLine: after 2 failed final checks (code or answer
   wording); with nothing open it is the plain line. passLine: the final passed (or settled) while ob is still open. */
function failLine(ob){var how=ED[N]&&ED[N].cfg.file?'Read the feedback, change your code and run the tests again, or use Restart activity to start from the starter code.':'Read the feedback, change your answer and check again, or use Restart activity to start from the beginning.';
  return ob?'This is the last activity. '+how+' The topic is complete when this task passes and '+ob+(/^Activities/.test(ob)?' are':' is')+' done too.':'This is the last activity, so the topic is complete when this task passes. '+how;}
function passLine(ob,passed){return (passed?'This task passes. ':'')+'The topic is complete when '+ob+(/^Activities/.test(ob)?' are':' is')+' done too: go back to '+(/^Activities/.test(ob)?'them':'it')+' with the progress list.';}
/* Every render rewrites the final's tagged lines from the activities open now, so completing one of them updates the
   names at once: the fail line drops its "is done too" part when nothing is open, a pass/settle line goes. */
function openLines(){var f=fbFor(N);if(!f){return;}var ob=openBefore();
  qa('[data-open-line]',f).forEach(function(p){var k=p.getAttribute('data-open-line'),t=k==='fail'?failLine(ob):ob?passLine(ob,k==='pass'):null;
    if(t===null){p.parentNode.removeChild(p);}else if(p.textContent!==t){p.textContent=t;}});}
/* The final activity ends with the Topic complete panel, so it gets no "All done." line of its own. */
function finish(E,msg,settled){var done=!left(E).length,s=A[E.n-1],freed='';if(settled){settle(E.n);}ticks();
  /* After 2 failed checks Continue unlocks; the task stays open and can still be completed later. */
  if(!done&&!s.completed&&!s.canContinue&&s.attempts>=2&&E.n<N){s.canContinue=true;unlocked=Math.max(unlocked,E.n+1);
    freed='<p>You can go on with Continue now and come back to this task later. It stays open until it passes.</p>';}
  /* The last activity has no Continue: after 2 failed checks it says so, and how to go on (rule 1). */
  if(!done&&!s.completed&&s.attempts>=2&&E.n===N){freed='<p data-open-line="fail">'+failLine(openBefore())+'</p>';}
  /* The last activity is done (passed or settled) while an earlier one is still open: say so, and how to go back (rule 2). */
  if(E.n===N&&(done||s.completed)){var ob2=openBefore();if(ob2){freed+='<p data-open-line="'+(done?'pass':'settle')+'">'+passLine(ob2,done)+'</p>';}}
  say((/^<(p|ul|div)[ >]/.test(msg)?msg:'<p>'+msg+'</p>')+freed+(done&&E.n!==N?'<p><strong>All done.</strong></p>':''),E.n);
  /* The topic just finished: render moves focus to the completion panel, whose heading announces it once (rule 4). */
  return done&&!A[E.n-1].completed?complete(E.n,1):render();}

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
var OWN_FAIL={own:true};
function preludes(n){return qa('[data-pep-prelude="'+n+'"]').map(function(p){return {file:p.getAttribute('data-file'),code:p.textContent};});}
function api(E,x){x.E=E;x.g=E.g;x.cfg=E.cfg;x.src=E.ta.value;x.C=C;x.esc=esc;x.plain=plain;x.MJ=MJ;x.left=function(){return left(E);};x.lineOf=function(pos){return MJ.lineCol(E.ta.value,pos).line;};
  x.prelude=preludes(E.n);
  /* The module's one multiple-choice rule. Returns {state: null|'right'|'revealed', html}; a reveal sets x.settled. */
  x.mcq=function(name,key,why){var q=E.q||(E.q={}),st=q[name]||(q[name]={state:null,tries:0});
    if(st.state){return {state:st.state,html:''};}
    var ins=qa('#activity-'+E.n+' input[name="'+name+'"]'),v=x.val(name);
    if(!v){return {state:null,html:'<p>Choose an answer to the question, then press Check.</p>'};}
    st.tries++;
    if(v!==key&&st.tries<2){ins.forEach(function(i){if(i.value===v){i.checked=false;i.disabled=true;optLabel(i).classList.add('wrong');}});
      return {state:null,html:'<p><strong>Not yet.</strong> Choose again from the other options: one more try before the answer and the explanation appear.</p>'};}
    st.state=v===key?'right':'revealed';if(st.state==='revealed'){x.settled=true;}
    var right=ins.filter(function(i){return i.value===key;})[0];
    ins.forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===key){l.classList.remove('wrong');l.classList.add('right');}else if(i.value===v){l.classList.add('wrong');}
      if(i.value===key||i.value===v){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===key,i.value===v);l.appendChild(w);}});
    var html='<p class="verdict">'+(v===key?(st.tries>1?'Correct on your second try.':'Correct.'):'Not quite. Here is the answer.')+'</p><p><strong>Correct answer:</strong> '+optHtml(right)+(v===key?' (your answer). ':/pep-optcode/.test(optHtml(right))?' ':'. ')+why[key]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
    ins.forEach(function(i){if(i.value===key){return;}html+='<li><span class="on">'+optHtml(i)+'</span>'+(i.value===v?' (your answer)':'')+(i.value!==v&&/pep-optcode/.test(optHtml(i))?' ':': ')+why[i.value]+'</li>';});
    return {state:st.state,html:html+'</ul>'};};
  /* Rerun the learner's file: opts.blank {'Cls.method':1} empties production methods (the red check), opts.prelude swaps
     the read-only files (a deliberately broken version), opts.extra appends a checker-owned test class. */
  x.rerun=function(opts){opts=opts||{};return MJ.test(E.cfg.file,E.ta.value,{prelude:opts.prelude||x.prelude,blank:opts.blank,extra:opts.extra});};
  /* A checker-owned test class run beside the learner's file. If it cannot compile or run there, the check stops with
     a "not checked" message (main's rule), so a legal narrowing of the learner's imports is never called wrong. */
  x.own=function(extra){var r=x.rerun({extra:extra});
    if(!r.compiled){OWN_FAIL.why='the checker\u2019s own test class could not compile beside your file ('+esc(r.problems[0].msg.split('\n')[0])+'). Often an import it needs, such as '+C('import static org.junit.jupiter.api.Assertions.*;')+' or '+C('import org.junit.jupiter.api.Test;')+', was narrowed or removed. Restore it, then run again.';throw OWN_FAIL;}
    if(r.stopped&&!/^more than/.test(r.stopped)){OWN_FAIL.why='the checker\u2019s own test used something this practice runner cannot run ('+esc(r.stopped)+').';throw OWN_FAIL;}
    return r;};
  var res=x.res;
  x.tests=res&&res.compiled?res.tests:[];
  x.test=function(cls,name,r){var ts=r?r.tests:x.tests;return ts.filter(function(t){return t.cls===cls&&t.name===name;})[0]||null;};
  x.allPass=function(r){var ts=r?r.tests:x.tests;return ts.length>0&&ts.every(function(t){return t.status==='pass';});};
  /* The editor file's classes and interfaces (PepTest AST: kind, name, impl, fields, ctors, methods with body). */
  x.types=function(r){var p=(r?r.res:res)&&(r?r.res:res).program;if(!p){return [];}var out=[];p.units.forEach(function(u){if(u.editable){u.types.forEach(function(t){out.push(t);});}});return out;};
  /* PepTest's summary of each @Test method: {cls, name, stmts:[{calls:[{name, isNew, cls, node}]}]}. */
  x.testMethods=function(cls){return res&&res.analysis?res.analysis.methods.filter(function(m){return !cls||m.cls===cls;}):[];};
  /* jt-engine (review r1, 2026-12-02): a test method's steps in the order JUnit runs them, so a check accepts arranging in
     a field, a @BeforeEach method or a helper. x.flow(cls, name) gives [{node, calls, names, decl}]: one step per field
     initialiser, then each @BeforeEach statement, then each statement of the test; calls are the call and new nodes in
     the step (node.ran marks executed ones), names the simple names it reads, decl the locals it declares. A call to a
     method of the same class (no receiver, or this.) is expanded into the step that makes it. */
  x.flow=function(cls,name,r){var t=x.types(r).filter(function(k){return k.name===cls;})[0];if(!t){return [];}
    function own(v){if(v.k!=='call'||(v.recv&&v.recv.k!=='this')){return null;}return t.methods.filter(function(m){return m.name===v.name&&m.body&&m.params.length===v.args.length;})[0]||null;}
    function step(n,inM,decl){var st={node:n,calls:[],names:[],decl:decl||[]},seen=[],ms=inM.slice();
      (function walk(v){if(!v||typeof v!=='object'||seen.indexOf(v)>=0){return;}seen.push(v);if(Array.isArray(v)){v.forEach(walk);return;}
        if(v.k==='call'||v.k==='new'){st.calls.push(v);}if(v.k==='name'){st.names.push(v.name);}
        var h=own(v);if(h&&ms.indexOf(h)<0){ms.push(h);walk(h.body);}
        Object.keys(v).forEach(function(k){if(k!=='ran'&&k!=='ty'&&v[k]&&typeof v[k]==='object'){walk(v[k]);}});})(n);
      if(n&&n.k==='decl'&&n.decls){st.decl=n.decls.map(function(d){return d.name;});}return st;}
    var out=[];
    t.fields.forEach(function(f){if(f.init){out.push(step(f.init,[],[f.name]));}});
    t.methods.filter(function(m){return m.body&&m.annos.some(function(a){return a.name==='BeforeEach';});}).forEach(function(m){m.body.body.forEach(function(s){out.push(step(s,[m]));});});
    var tm=t.methods.filter(function(m){return m.name===name&&m.body;})[0];if(tm){tm.body.body.forEach(function(s){out.push(step(s,[tm]));});}
    return out;};
  return x;}

/* PepTest problems: compile errors (javac's wording), JUnit-rule problems and practice-runner limits, each a button that
   selects its line when it is in the editor file. */
function problems(E,r){var box=$('prob-'+E.n);box.textContent='';
  if(!r||r.compiled){var p=d.createElement('p');p.className='pep-editor__empty';p.textContent=r?'No problems: it compiles.':'Not run yet.';box.appendChild(p);return 0;}
  var ul=d.createElement('ul');r.problems.forEach(function(x){var li=d.createElement('li'),bt=d.createElement('button');bt.type='button';bt.className='pep-editor__problem';
    var where=(x.own?'':esc(x.file)+' ')+'line '+x.line+': ',msg=x.msg.split('\n')[0];
    bt.innerHTML=x.kind==='limit'?'<span class="kind-limit">Not supported here</span>, '+where+esc(x.msg)+(/\.$/.test(x.msg)?'':'.')+' This is a limit of the practice runner, not a mistake.':
      x.kind==='junit'?'<span class="kind-limit">JUnit would not run this</span>, '+where+esc(x.msg):
      '<span class="kind-error">Error</span>, '+where+C(x.msg)+(E.cfg.plain===false?'':' '+plain(msg));
    if(x.own){bt.addEventListener('click',function(){goLine(E,x.line);});}li.appendChild(bt);ul.appendChild(li);});
  box.appendChild(ul);return r.problems.length;}

/* Editor Run tests: PepTest compiles the file with its read-only production files and runs every @Test method; Output
   shows each test green or red, then the topic's check() reads what ran. */
function runEditor(n){var E=ED[n],cfg=E.cfg,src=E.ta.value;attempt(n);
  var pre=preludes(n),r=MJ.test(cfg.file,src,{prelude:pre});
  transcript(E,r.lines);problems(E,r);tab(E,r.compiled?'out':'prob');
  var st=$('st-'+n),msg='',x=api(E,{r:r,res:r.res,stage:'',got:[],out:''});
  if(!r.compiled){var first=r.problems[0];x.problems=r.problems;x.first=first;
    if(r.kind==='limit'){x.stage='limit';st.textContent='Not run: outside what this practice runner reads';
      msg=cfg.limitMsg||'The practice runner cannot read part of this code (see Problems). That is its limit, not your mistake: write it the way the examples do.';}
    else if(r.kind==='junit'){x.stage='junit';st.textContent='Not run: JUnit would not run a test method as written';
      msg='This Java compiles, but JUnit would not run a test method as written (see Problems): a '+C('@Test')+' method returns '+C('void')+' and is not '+C('private')+' or '+C('static')+'.';}
    else{var errs=r.problems.filter(function(p){return p.kind==='error';});first=errs[0];x.stage='error';x.diags=errs;x.first=first;
      st.textContent=errs.length+' error'+(errs.length>1?'s':'')+': javac would stop here, so no test ran';
      var m1=first.msg.split('\n')[0];
      msg='It did not compile. '+(first.own?'Line '+first.line:esc(first.file)+' line '+first.line)+': '+C(m1)+'. '+plain(m1)+(errs.length>1?' Fix that, then run again.':'');}}
  else if(r.stopped&&!/^more than/.test(r.stopped)){x.stage='limit';st.textContent='Stopped: a test reached something this practice runner does not model';
    msg='A test used something this practice runner cannot run ('+esc(r.stopped)+'). That is its limit, not your mistake: write it the way the examples do.';}
  else{x.stage='ran';x.got=r.lines.map(function(l){return l[1];});x.out=x.got.join('\n');
    st.textContent=!r.tests.length?'Compiled, but no @Test method was found':'Ran '+r.tests.length+' test'+(r.tests.length===1?'':'s')+': '+r.passed+' passed (green), '+r.failed+' not passed (red)';
    msg=!r.tests.length?'It compiles, but there is no test yet: a test is a method marked '+C('@Test')+' inside a class.':r.failed?'Some tests are red: Output shows each failing test and its message.':'Every test is green.';}
  var own=null;
  try{own=cfg.check?cfg.check(x):null;}
  catch(err){if(err!==OWN_FAIL){throw err;}E.g={};own='<strong>Not checked yet:</strong> '+OWN_FAIL.why;}
  finish(E,own||msg);}

/* Restart: only the current activity returns to its authored start. */
function restart(){var n=S.step,sec=section(n);
  /* A context step asks for nothing: Restart clears only its optional guess; the step stays complete and Continue stays available. */
  if(kindOf(n)==='context'){qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    S.guessed=false;A[n-1].attempts=0;say('',n);render();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);pageDone=false;
  if(ED[n]){ED[n].reset();}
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
  var ap=/^apply-(\d+)$/.exec(b.id||'');if(ap){var EA=ED[+ap[1]];attempt(EA.n);var xa=api(EA,{val:function(nm){var r=qa('#activity-'+EA.n+' input[name="'+nm+'"]:checked')[0];return r?r.value:'';}}),msgA=EA.cfg.apply(xa);
    /* A revealed answer settles the activity without credit. */
    if(xa.settled){msgA+='<p>The answer is shown, so this activity is done without credit.'+(EA.n<N?' Continue is open.':'')+' To try it again, use Restart activity.</p>';}
    if(!left(EA).length||xa.settled){qa('#activity-'+EA.n+' input[type=radio]').forEach(function(i){i.disabled=true;});b.disabled=true;}finish(EA,msgA,xa.settled);return;}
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
