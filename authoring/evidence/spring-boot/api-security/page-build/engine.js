/* sb-engine@1: the context-first page engine, derived from java-basics' jb-engine@2 (d74b539e plus its loop-2 engine
   fixes). Editors run in one of two modes: "rules" (Run checks the code against the topic's rules and says so; nothing
   compiles or runs) or the minijava practice compiler when the page embeds it. Terminals are canned (cfg.canned:
   fixed answers per command pattern) or a topic simulator (cfg.sim). */
(function(){
'use strict';
var d=document,main=d.getElementById('lesson');
var JC=typeof MJ!=='undefined'?MJ:null;
/* Line number (1-based) of a character offset in a source text. */
function lineAt(src,pos){return src.slice(0,Math.max(0,pos||0)).split('\n').length;}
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
  /* The final step, once the topic is complete, ends with the Topic complete panel instead of Continue. */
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
  var E=ED[S.step];if(E&&E.gutter){E.gutter();if(E.ta.pepCodeHighlight){E.ta.pepCodeHighlight.refresh();}}
  Object.keys(ED).forEach(function(k){var X=ED[k];if(X.cfg.render){X.cfg.render(api(X,{}));}});}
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
/* Joins option text and its reason: one mark only, and a new sentence starts with a capital letter. */
function bare(html){return html.replace(/([^.\s])\.\s*$/,'$1');}
function cap(html){return html.replace(/^[a-z]/,function(c){return c.toUpperCase();});}
function guessPending(){return S.step===1&&!S.guessed&&!!checked('predict');}
function syncNext(){var check=guessPending(),want=check?'Check':'Continue';if(nextBtn.textContent!==want){nextBtn.textContent=want;}nextBtn.setAttribute('data-pep-next-mode',check?'check':'continue');}
function checkPredict(){var P=TOPIC.predict,ch=checked('predict');
  if(!ch||S.guessed){return;}
  S.guessed=true;A[0].attempts=1;complete(1,0);
  var ins=qa('input[name="predict"]'),right=ins.filter(function(i){return i.value===P.correct;})[0];
  ins.forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
    if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===P.correct,i.value===ch);l.appendChild(w);}});
  var html='<p class="verdict">'+(ch===P.correct?'Right.':'Not quite, and that is fine.')+'</p><p><strong>Correct answer:</strong> '+bare(optHtml(right))+(ch===P.correct?' (your answer). ':'. ')+cap(P.why[P.correct])+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+bare(optHtml(i))+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  say(html+'</ul>',1);reflect();syncNext();}

/* A graded multiple-choice activity (TOPIC.mcq[n]: correct value and a why for every option), the same option pattern as
   the guess. Check with nothing picked asks for a pick and uses no attempt. A wrong first pick is marked and explained,
   and one retry is left; the second Check, or a right first one, reveals every option with its why and locks the
   activity. It completes either way; grade 1 only for a right first pick, and two wrong picks mark it missed. */
var MQ=TOPIC.mcq||{};
Object.keys(MQ).forEach(function(k){var box=d.querySelector('#activity-'+k+' [data-restore]');if(box){SNAP[k]=box.innerHTML;}});
function checkMcq(n){var P=MQ[n],s=A[n-1],name='choice-'+n,ch=checked(name),btn=$('check-'+n);
  if(s.completed){return;}
  if(!ch){say('<p>Pick an option first, then Check.</p>',n);return;}
  attempt(n);
  var ins=qa('input[name="'+name+'"]'),mine=ins.filter(function(i){return i.value===ch;})[0],right=ins.filter(function(i){return i.value===P.correct;})[0];
  if(ch!==P.correct&&s.attempts<2){optLabel(mine).classList.add('wrong');mine.disabled=true;mine.checked=false;
    say('<p class="verdict">Not this one.</p><p>'+bare(optHtml(mine))+': '+P.why[ch]+'</p><p>One more try: pick another option, then Check.</p>',n);render();return;}
  ins.forEach(function(i){i.disabled=true;var l=optLabel(i);l.classList.remove('wrong');if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
    if(i.value===P.correct||i.value===ch){var w=d.createElement('span');w.className='why';w.innerHTML=badges(i.value===P.correct,i.value===ch);l.appendChild(w);}});
  if(btn){btn.disabled=true;}
  var ok=ch===P.correct,html='<p class="verdict">'+(ok?(s.attempts===1?'Right.':'Right on the second try.'):'Not this one either.')+'</p><p><strong>Correct answer:</strong> '+bare(optHtml(right))+(ok?' (your answer). ':'. ')+cap(P.why[P.correct])+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i.value===P.correct){return;}html+='<li><span class="on">'+bare(optHtml(i))+'</span>'+(i.value===ch?' (your answer)':'')+': '+P.why[i.value]+'</li>';});
  if(ok){s.right=true;}complete(n,ok&&s.attempts===1?1:0);if(!ok){s.missed=true;render();}
  say(html+'</ul>',n);}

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
  if(lim){var b=d.createElement('button');b.type='button';b.className='pep-editor__problem';var ln=lineAt(E.ta.value,lim.pos||0);
    b.innerHTML='<span class="kind-limit">Not supported here</span>, line '+ln+': '+esc(lim.msg)+'. This is a limit of the practice compiler, not a mistake.';b.addEventListener('click',function(){goLine(E,ln);});box.appendChild(b);return 1;}
  if(!ds||!ds.length){var p=d.createElement('p');p.className='pep-editor__empty';p.textContent=r?'No problems: it compiles.':'Not run yet.';box.appendChild(p);return 0;}
  var ul=d.createElement('ul');ds.forEach(function(x){var ln=lineAt(E.ta.value,x.pos),li=d.createElement('li'),bt=d.createElement('button');bt.type='button';bt.className='pep-editor__problem';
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
    if($('prob-'+n)){problems(E,null);$('out-'+n).textContent='';var p=d.createElement('p');p.className='pep-editor__empty';p.textContent=(cfg.mode==='rules'||!JC)?'Press Run to check '+cfg.file+' against the checklist.':'Press Run to compile and run '+cfg.file+'.';$('out-'+n).appendChild(p);tab(E,'out');$('st-'+n).textContent='';}};
  ta.addEventListener('input',E.gutter);
  ED[n]=E;E.reset();return E;}
/* A simulator terminal (cfg.sim) or a settings choice with Apply (cfg.apply): no editor; the topic keeps its own state in E.st. */
function makeOther(n,cfg){if(cfg.canned&&!cfg.sim){cfg.sim=cannedSim(cfg.canned);}var E={n:n,cfg:cfg,g:{},st:null,hist:{l:[],i:0},ta:{value:''}};
  E.reset=function(){E.g={};E.miss=0;E.st=cfg.init?cfg.init():{};E.hist={l:[],i:0};var lg=$('log-'+n);if(lg){lg.textContent='';}var ci=$('cmd-'+n);if(ci){ci.value=ci.defaultValue;}
    qa('#activity-'+n+' input[type=radio]').forEach(function(i){i.checked=i.defaultChecked;i.disabled=false;});var ap=$('apply-'+n);if(ap){ap.disabled=false;}};
  ED[n]=E;E.reset();return E;}
Object.keys(TOPIC.code).forEach(function(k){makeEditor(+k);});

/* An MCQ activity's checklist has one goal (data-goal="answer"); it ticks only when a pick is right. */
function ticks(){function tick(k,on){qa('#activity-'+k+' .goals li').forEach(function(li){var o=on(li.getAttribute('data-goal'));li.classList.toggle('done',o);li.querySelector('.st').textContent=o?'Done':'To do';});}
  Object.keys(ED).forEach(function(k){var E=ED[k];tick(k,function(g){return !!E.g[g];});});
  Object.keys(MQ).forEach(function(k){var s=A[k-1];tick(k,function(g){return g==='answer'&&!!s.right;});});}
function left(E){return E.cfg.goals.filter(function(g){return !E.g[g];});}
/* The final activity ends with the Topic complete panel, so it gets no "All done." line of its own. */
function finish(E,msg){var done=!left(E).length,wasDone=pageDone,s=A[E.n-1],freed='';ticks();
  /* After 2 failed checks Continue unlocks; the task stays open and can still be completed later. In a simulated terminal
     a command that ticks an item starts the count again, and one that worked but ticks nothing counts half. */
  if(!done&&!s.completed&&!s.canContinue&&(E.cfg.sim&&$('cmd-'+E.n)?(E.miss||0):s.attempts+(s.tries||0))>=2&&E.n<N){s.canContinue=true;unlocked=Math.max(unlocked,E.n+1);
    freed='<p>You can go on with Continue now and come back to this task later. It stays open until it passes.</p>';}
  say('<p>'+msg+'</p>'+freed+(done&&E.n!==N?'<p><strong>All done.</strong></p>':''),E.n);
  if(done&&!A[E.n-1].completed){complete(E.n,1);}else{render();}
  /* The topic just finished: focus moves to the completion panel, whose heading announces it once. */
  if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();return true;}}
  return false;}

/* A practice terminal runs commands on the editor's current text; the topic's term() turns the result into feedback. */
function runTerminal(box){var n=+box.getAttribute('data-term'),E=ED[n],inp=box.querySelector('input'),line=inp.value,H=E.hist;
  if(line.trim()){H.l.push(line);attempt(n);}H.i=H.l.length;inp.value='';
  var log=$('log-'+n);
  if(E.cfg.sim){if(line.trim()){var c0=d.createElement('div');c0.className='c';c0.setAttribute('data-p','$');c0.textContent=line.trim();log.appendChild(c0);}
    var open0=left(E).length,res=E.cfg.sim(api(E,{line:line,cmd:line.trim().split(/\s+/)}));
    if(line.trim()){E.miss=left(E).length<open0?0:(E.miss||0)+((res.lines||[]).some(function(x){return x[0]==='w'||x[0]==='e';})?1:0.25);}
    (res.lines||[]).forEach(function(x){var dv=d.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
    if(!finish(E,res.msg)){inp.focus();}return;}
  E.fs.files[E.cfg.file]=E.ta.value;
  var r=JC.shell(line,E.fs);
  if(line.trim()){var cl=d.createElement('div');cl.className='c';cl.setAttribute('data-p','$');cl.textContent=line.trim();log.appendChild(cl);}
  r.lines.forEach(function(x){var dv=d.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
  var msg=E.cfg.term(api(E,{r:r,line:line,cmd:line.trim().split(/\s+/)}));
  if(!finish(E,msg)){inp.focus();}}

/* Shared helpers a topic's checks receive. */
var PROBE_FAIL={probe:true};
function api(E,x){x.E=E;x.g=E.g;x.cfg=E.cfg;x.src=E.ta.value;x.C=C;x.esc=esc;x.plain=plain;x.MJ=JC;x.left=function(){return left(E);};x.lineOf=function(pos){return lineAt(E.ta.value,pos);};
  /* A behaviour probe: compile the same source again and run it with other starting values for named variables in main. */
  if(JC){x.probe=function(ov){var f2={files:{},classes:{}};f2.files[E.cfg.file]=E.ta.value;var a=JC.shell('javac '+E.cfg.file,f2);if(!a.compiled){return null;}var b;try{b=JC.shell('java '+E.cfg.cls,f2,{overrides:ov});}catch(err){throw PROBE_FAIL;}return {ran:!!b.ran,thrown:!!b.thrown,stopped:!!b.stopped,out:b.out||'',got:outLines(b.out)};};}return x;}

/* Editor Run: compiles with javac, then runs the class with java, shows the transcript in Output, then the topic's check() reads what ran. */
function runEditor(n){var E=ED[n],cfg=E.cfg,src=E.ta.value;if(cfg.mode==='rules'||!JC){runRules(n);return;}attempt(n);
  E.fs={files:{},classes:{}};E.fs.files[cfg.file]=src;
  var L=[['c','javac '+cfg.file]],r1=JC.shell('javac '+cfg.file,E.fs),r2=null;L=L.concat(r1.lines);
  if(r1.compiled){L.push(['c','java '+cfg.cls]);r2=JC.shell('java '+cfg.cls,E.fs);L=L.concat(r2.lines);}
  transcript(E,L);problems(E,r2&&r2.limit?r2:r1);tab(E,'out');
  var st=$('st-'+n),msg='',x=api(E,{r1:r1,r2:r2,stage:'',got:[],out:''});
  if(r1.limit||(r2&&r2.limit)){x.stage='limit';st.textContent='Not run: outside what this practice compiler reads';
    msg=cfg.limitMsg||'The practice compiler cannot read part of this code (see Problems). That is its limit, not your mistake: write it the way the examples do.';}
  else if(!r1.compiled){var ds=r1.compile.diags,first=ds[0];x.stage='error';x.diags=ds;x.first=first;x.parse=!!r1.compile.parse;
    /* When the practice compiler stopped before the end of the file it does not know javac's full count, so it gives none. */
    st.textContent=(r1.compile.partial?'':ds.length+' error'+(ds.length>1?'s':'')+': ')+'javac wrote no class file, so nothing ran';
    msg=/is public, should be declared/.test(first.msg)?'It did not compile: a '+C('public')+' class needs the same name as its file, '+C(cfg.file)+'.':
      'It did not compile. Line '+x.lineOf(first.pos)+': '+C(first.msg)+'. '+plain(first.msg)+(ds.length>1?' Fix that, then run again.':'');}
  else if(!r2.ran){x.stage='norun';st.textContent=r2.thrown?'Compiled, then stopped with a run-time error':r2.stopped?'Compiled, then stopped: it ran too long':'Compiled, but did not run';
    msg=!r1.compile.unit.classes.length?C(cfg.file)+' has no class yet, so there is nothing to run. Start with the class line, named after the file.':r2.launch&&r2.launch.nomain?'It compiled, but '+C('java')+' found no '+C('main')+' method to start from. Add '+C('main')+' inside the class.':r2.thrown?'It compiled, but stopped with an error while running (see Output).':r2.stopped?'It compiled, but it ran too long and was stopped: a loop may never end. Check that each loop\'s condition can become false.':'It compiled, but there is no class named '+C(cfg.cls)+' to run. Name the class after the file.';}
  else{x.stage='ran';st.textContent='Compiled and ran';x.out=r2.out;x.got=outLines(r2.out);}
  var own=null;
  try{own=cfg.check?cfg.check(x):null;}
  catch(err){if(err!==PROBE_FAIL){throw err;}E.g={};
    own='It ran, but the check could not try it with other values: it reruns your program with new starting values for the variables the starter declares. Keep their names and types as they are in the starter.';}
  finish(E,own||msg);}

/* Rules mode. Run reads the code, it does not compile or run it: comments are dropped and whitespace collapsed, and
   text inside double quotes is blanked for any rule that has no quote of its own. Each rule names the checklist goal it
   belongs to; a goal ticks when all of its rules hold on the latest run, except rules marked diag, which only explain.
   An unticked goal shows one Problem: the message of its first failing rule in authored order, so a topic lists the
   specific diagnoses (diag rules) before its strict rules and the learner sees the true gap, never the code.
   A run on the unchanged starter, or on code the checker cannot read (unbalanced braces, a text block, a topic limit),
   checks nothing and uses no attempt; an unreadable run still counts towards unlocking Continue (tries), so nobody is stuck. */
/* Comments by file type, so "comments do not count" holds in every editor: SQL -- and block comments; .properties
   full-line # and ! comments; YAML # comments; anything else Java block and // comments (and full-line #). */
function normalizeSrc(code,file){var ext=((/\.([A-Za-z0-9]+)$/.exec(file||'')||[])[1]||'').toLowerCase(),s=code;
  if(ext==='sql'){s=s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/--[^\n]*/g,' ');}
  else if(ext==='properties'){s=s.replace(/^\s*[#!][^\n]*$/gm,' ');}
  else if(ext==='yml'||ext==='yaml'){s=s.replace(/(^|\s)#[^\n]*/g,'$1 ');}
  else{s=s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:"])\/\/[^\n]*/g,'$1 ').replace(/^\s*#[^\n]*$/gm,' ');}
  return s.replace(/\s+/g,' ').trim();}
function balancedSrc(code){var stack=[],pairs={')':'(','}':'{'};for(var i=0;i<code.length;i++){var c=code[i];
  if(c==='('||c==='{'){stack.push(c);}else if(c===')'||c==='}'){if(stack.pop()!==pairs[c]){return false;}}}return stack.length===0;}
function goalText(n,g){var li=d.querySelector('#activity-'+n+' .goals li[data-goal="'+g+'"] span');return li?li.textContent.replace(/\s+/g,' ').trim():g;}
function ruleProblems(E,list){var box=$('prob-'+E.n);box.textContent='';
  if(!list.length){var p=d.createElement('p');p.className='pep-editor__empty';p.textContent='No problems: every checklist item passes.';box.appendChild(p);return;}
  var ul=d.createElement('ul');list.forEach(function(x){var li=d.createElement('li');li.className='pep-editor__req';
    li.innerHTML='<span class="kind-'+x.kind+'">'+(x.kind==='limit'?'Not supported here':x.kind==='note'?'Not checked':'To do')+':</span> '+x.msg;ul.appendChild(li);});box.appendChild(ul);}
/* Helpers for norm(). inlineVar: String m = e.getMessage(); use(m) reads as use(e.getMessage()); re matches the value. */
function inlineVar(s,re){return [0,1,2,3].reduce(function(t){
  var m=new RegExp('(?:\\bfinal )?(?:\\bvar|\\b[A-Za-z][\\w.]*(?:<[^;=]*>)?) (\\w+) ?= ?('+re+') ?; ?').exec(t);if(!m){return t;}
  var rest=t.slice(m.index+m[0].length),end=0,deep=0;for(;end<rest.length;end++){if(rest[end]==='{'){deep++;}else if(rest[end]==='}'&&--deep<0){break;}}
  var tail=rest.slice(end);rest=rest.slice(0,end);/* only the block that declares it */
  var use=new RegExp('(^|[^\\w.\"])'+m[1]+'\\b(?! ?=[^=])','g');
  return use.test(rest)?t.slice(0,m.index)+rest.replace(use,function(a,b){return b+m[2];})+tail:t;},s);}
/* foldIf: writes a reversed if, an if with else and a ? : return as if (want) { return A; } return B; */
function foldIf(s,same,other,want){function out(a,b){return 'if ('+want+') { return '+a.trim()+'; } return '+b.trim()+';';}
  function tern(c,f){s=s.replace(new RegExp('return (?:\\( ?)?(?:'+c+')(?: ?\\))? ?\\? ?([^?;]+?) ?: ?([^?;]+);','g'),f);}
  function full(c,f){s=s.replace(new RegExp('if ?\\( ?(?:'+c+') ?\\) ?(?:\\{ ?return ([^;{}]+); ?\\}|return ([^;{}]+);) ?(?:else ?\\{ ?return ([^;{}]+); ?\\}|(?:else )?return ([^;{}]+);)','g'),function(m,a,b,c2,d2){return f(m,a||b,c2||d2);});}
  tern(same,function(m,a,b){return out(a,b);});tern(other,function(m,a,b){return out(b,a);});
  full(same,function(m,a,b){return out(a,b);});full(other,function(m,a,b){return out(b,a);});return s;}
function runRules(n){var E=ED[n],cfg=E.cfg,src=E.ta.value,clean=normalizeSrc(src,cfg.file),code=clean.replace(/"(?:[^"\\\n]|\\.)*"/g,'""'),st=$('st-'+n);
  var x=api(E,{stage:'',clean:clean,code:code,results:[],fail:function(){}}),L=[['h','Practice check of '+cfg.file]],probs=[],msg='';
  var lim=(cfg.limits||[]).filter(function(r){return new RegExp(r.re,cfg.flags||'').test(clean);}).map(function(r){return r.msg;});
  if(/"""/.test(clean)){lim.push('text blocks ('+C('"""')+'), which this checker does not read.');}
  if(!balancedSrc(code)){lim.push('code whose braces or parentheses do not balance. Check that each '+C('{')+' and '+C('(')+' has its partner.');}
  if(clean===normalizeSrc(E.starter,cfg.file)){E.g={};x.stage='unchanged';probs=[{kind:'note',msg:'The code is the same as the starter. Comments do not count.'}];
    L.push(['w','Not checked: no change from the starter yet.']);st.textContent='Not checked: no change from the starter yet';msg='Edit the code first: comments do not count.';}
  else if(lim.length){E.g={};x.stage='limit';if(!A[n-1].completed){A[n-1].tries=(A[n-1].tries||0)+1;}probs=lim.map(function(m){return {kind:'limit',msg:m};});
    L.push(['w','Not checked: part of the code is outside what this practice checker reads (see Problems).']);st.textContent='Not checked: outside what this practice checker reads';
    msg=cfg.limitMsg||'The practice checker cannot read part of this code (see Problems). Fix that part, then run again.';}
  else{attempt(n);x.stage='checked';
    /* A topic's norm() rewrites other correct forms (a helper variable, a reversed if) into the one form its rules read. */
    if(cfg.norm){x.clean=clean=cfg.norm(clean,{inlineVar:inlineVar,foldIf:foldIf});x.code=code=clean.replace(/"(?:[^"\\\n]|\\.)*"/g,'""');}
    var res=cfg.rules.map(function(r){var hit=new RegExp(r.re,cfg.flags||'').test(r.no||r.str||r.re.indexOf('"')>=0?clean:code);return {rule:r,ok:r.no?!hit:hit};});
    x.results=res;E.g={};x.g=E.g;
    var seen={},has={};function addProb(g,m){if(has[g]){return;}has[g]=1;if(!seen[m]){seen[m]=1;probs.push({kind:'error',msg:m,goal:g});}}
    cfg.goals.forEach(function(g){var mine=res.filter(function(q){return q.rule.goal===g;}),strict=mine.filter(function(q){return !q.rule.diag;});
      E.g[g]=strict.length&&strict.every(function(q){return q.ok;})?1:0;if(E.g[g]){return;}
      var first=mine.filter(function(q){return !q.ok;})[0];if(first){addProb(g,first.rule.msg);}});
    /* A topic's own check runs before anything is shown: x.fail(goal, html) unticks that checklist item and gives it a
       Problem (when it has none yet), for checks a rule cannot express, such as one on the raw source x.src. */
    x.fail=function(g,m){if(cfg.goals.indexOf(g)<0){return;}E.g[g]=0;addProb(g,m);};
  }
  var own=cfg.check?cfg.check(x):null;
  if(x.stage==='checked'){var gi=function(p){return cfg.goals.indexOf(p.goal);};probs.sort(function(a,b){return gi(a)-gi(b);});
    var done=cfg.goals.filter(function(g){return E.g[g];}).length,M=cfg.goals.length;
    /* The result is said once: the checklist ticks, one total in the status line, and Problems for what is left. */
    if(done===M&&cfg.example){L.push(['h',cfg.example.title]);cfg.example.lines.forEach(function(t){L.push(['o',t]);});}
    else if(done<M){L.push(['w','Not yet: Problems lists what each unticked checklist item needs.']);}
    st.textContent='Practice check: '+done+' of '+M+' item'+(M>1?'s':'')+' pass';
    msg=done===M?(cfg.success||'Done: the task is complete.'):(probs.length===1?'One thing is left: '+probs[0].msg:'Problems lists what each unticked checklist item needs.');}
  transcript(E,L);ruleProblems(E,probs);tab(E,probs.length?'prob':'out');
  finish(E,own||msg);}

/* A canned terminal: each command line is matched against the topic's patterns in order; the first match prints its
   fixed output (out may be a function of the line) and ticks its goal. Anything else is not supported here. */
function cannedSim(K){return function(x){var line=x.line.trim();
  if(!line){return {lines:[],msg:'Nothing to run: type a command, then press <kbd>Enter</kbd>.'};}
  var hit=null;for(var i=0;i<K.commands.length;i++){if(new RegExp(K.commands[i].re).test(line)){hit=K.commands[i];break;}}
  var nudge=function(){var l=x.left();return l.length&&K.next&&K.next[l[0]]?' '+K.next[l[0]]:'';};
  if(!hit){return {lines:[['w','Not supported here. '+K.supported]],msg:'That command is not supported in this practice terminal.'+nudge()};}
  /* out is text, or {text, goal, cls, msg} when the answer depends on the line; a goal of false ticks nothing. */
  var r=typeof hit.out==='function'?hit.out(line):hit.out;if(r===null||typeof r!=='object'){r={text:r};}
  var goal=r.goal===undefined?hit.goal:r.goal;if(goal){x.g[goal]=1;}
  return {lines:String(r.text).split('\n').map(function(t){return [r.cls||hit.cls||'',t];}),msg:(r.msg!==undefined?r.msg:(hit.msg||''))+nudge()};};}

/* Restart: only the current activity returns to its authored start. */
function restart(){var n=S.step,sec=section(n);
  /* A context step asks for nothing: Restart clears only its optional guess; the step stays complete and Continue stays available. */
  if(kindOf(n)==='context'){qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    S.guessed=false;A[n-1].attempts=0;say('',n);render();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);pageDone=false;
  if(ED[n]){ED[n].reset();}
  if(MQ[n]&&SNAP[n]){var mb=sec.querySelector('[data-restore]');if(mb){mb.innerHTML=SNAP[n];}}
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
  var mc=/^check-(\d+)$/.exec(b.id||'');if(mc&&MQ[+mc[1]]){checkMcq(+mc[1]);return;}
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

/* After Run, Check or a terminal command: bring the reply into view, and Continue with it when both fit. A terminal or an
   Apply button is used again and again, so it stays in view next to the reply until the activity is complete. */
var PRESS='.runbtn,button[id^="run-"],button[id^="apply-"],button[id^="check-"],#next-activity',seenReply='',wasOpen=false;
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
function noteReply(){var f=replyBox();seenReply=S.step+(f?f.innerHTML:'');wasOpen=!A[S.step-1].completed;}
function replied(b){var f=replyBox(),same=!!f&&seenReply===S.step+f.innerHTML,again=!/^(run|check)-/.test(b.id||'')&&b!==nextBtn;
  if(b===nextBtn&&(!f||same||seenReply.charAt(0)!==String(S.step))){return;}
  if(again&&same&&!b.classList.contains('cmdline')){return;}
  showReply(b,again&&!(wasOpen&&A[S.step-1].completed));}
d.addEventListener('click',noteReply,true);
d.addEventListener('keydown',function(e){if(e.key==='Enter'){noteReply();}},true);
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(PRESS);if(b){replied(b.classList.contains('runbtn')?b.closest('.cmdline'):b);}});
d.addEventListener('keydown',function(e){var c=e.key==='Enter'&&!e.isComposing&&e.target.closest&&e.target.closest('.cmdline');if(c&&e.target.tagName==='INPUT'){replied(c);}});

var first=fromHash();
go(first>=1&&first<=unlocked?first:1,'replace',false);
})();
