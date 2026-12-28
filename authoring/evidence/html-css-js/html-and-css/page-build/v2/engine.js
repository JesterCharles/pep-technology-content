/* hc-engine@2: shared page behaviour for the context-first html-and-css pages (c2-learner-flow-decisions.md).
   It runs the page's TOPIC object (src/<topic>.topic.js) inside the DESIGN.md path anatomy. State lives only in
   this page: no storage, network, telemetry, form submission or dialogs other than the Quick reference.
   Navigation changes only the current activity; completion advances a monotonic unlocked frontier; Restart resets
   only the current activity. Activity 1 is a context step (data-pep-activity-kind="context") with an optional
   guess; there is no confidence step and no back link. Code workspaces ([data-pep-workspace="code"]) are driven by
   TOPIC.editor; an optional two-form multiple-choice final is driven by TOPIC.mcq. */
(function(){
'use strict';
var d=document,main=d.getElementById('lesson');
d.documentElement.classList.add('is-enhanced');
function $(id){return d.getElementById(id);}
function qa(sel,root){return Array.prototype.slice.call((root||d).querySelectorAll(sel));}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
var acts=qa('[data-pep-activity]'),links=qa('[data-pep-activity-link]'),N=acts.length,NAMES=TOPIC.acts;
var prevBtn=$('previous-activity'),nextBtn=$('next-activity'),resetBtn=$('reset'),model=$('live-model');
var MIN=main.getAttribute('data-pep-required-minutes');
var pathHome=d.querySelector('[data-pep-path-home]'),rows=qa('[data-pep-path-row]'),navGroup=d.querySelector('[data-pep-activity-nav]');
function kindOf(n){return acts[n-1].getAttribute('data-pep-activity-kind')||'task';}
function free(n){return kindOf(n)==='context';}
function blank(n){return {attempts:0,settled:false,completed:false,credit:0,grade:0,canContinue:free(n),missed:false};}
var A=acts.map(function(_,i){return blank(i+1);}),unlocked=1,pageDone=false;
var S={step:1,done:{},settled:{},t:TOPIC.init()};
/* Restart ownership: the TOPIC state each activity changed, restored to its value when that activity was first shown. */
var ENTRY={},OWN={};
var SNAP={};qa('[data-restore]').forEach(function(n){SNAP[n.getAttribute('data-restore')]=n.innerHTML;});
function section(n){return acts[n-1];}
function nameOf(n){return NAMES[n-1];}
function numOf(name){return NAMES.indexOf(name)+1;}
function fbFor(n){return section(n).querySelector('[data-pep-feedback]');}
function say(html,step){var f=fbFor(step||S.step);if(f){f.innerHTML=html;}}
/* The task checklist ticks from live state; a tick shows progress, never the verdict. */
function goals(n,g){qa('.goals li[data-goal]',section(n)).forEach(function(li){var on=!!g[li.getAttribute('data-goal')];li.classList.toggle('done',on);var st=li.querySelector('.st');var w=on?'Done':'To do';if(st.textContent!==w){st.textContent=w;}});}
var api={$:$,qa:qa,esc:esc,say:say,goals:goals,complete:function(name){complete(numOf(name),1,false);},get S(){return S;}};
function tracked(fn){var n=S.step,before={};Object.keys(S.t).forEach(function(k){before[k]=clone(S.t[k]);});
  fn();var o=OWN[n]||(OWN[n]={});
  Object.keys(S.t).concat(Object.keys(before)).forEach(function(k){if(!same(before[k],S.t[k])){o[k]=true;}});}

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
  var slot=section(S.step).querySelector('[data-model-slot]');if(model&&slot&&model.parentNode!==slot){slot.appendChild(model);}
  $('recap').classList.toggle('is-pending',!pageDone);
  if(!ENTRY[S.step]){ENTRY[S.step]=clone(S.t);}
  if(TOPIC.prep){TOPIC.prep(api);}
  if(TOPIC.render){tracked(function(){TOPIC.render(S,api);});}
  if(EDS[S.step]){EDS[S.step].show();}
  syncMcq();
  progress();reflect();}
/* Lesson path: earlier rows and the current row sit in the current activity's before-slot, later rows in its
   after-slot, each with a Done, Open or Locked status word. The bold current row is the activity's visible title. */
function placePath(){var sec=section(S.step),before=sec.querySelector('[data-pep-path-slot="before"]'),after=sec.querySelector('[data-pep-path-slot="after"]');
  function fill(list,want){if(!list){return;}var sm=list.children.length===want.length&&want.every(function(r,k){return list.children[k]===r;});
    if(!sm){want.forEach(function(r){list.appendChild(r);});}}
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
function complete(n,grade,missed){var s=A[n-1],wasDone=pageDone;
  if(!s.completed){s.completed=true;s.settled=true;s.canContinue=true;s.credit=1;s.grade=grade;s.missed=!!missed;}
  S.done[nameOf(n)]=true;
  unlocked=Math.max(unlocked,Math.min(n+1,N));
  if(A.every(function(x){return x.completed;})&&!pageDone){pageDone=true;$('complete-msg').textContent='All '+N+' activities finished.';}
  render();
  if(pageDone&&!wasDone&&S.step===N){var dh=$('done-h');if(dh){dh.focus();}}}
/* Hands-on attempt rule: after two failed checks Continue opens, but the activity stays open with no credit and
   is never settled; it completes only on a passing check. */
function openContinue(n){var s=A[n-1];if(s.canContinue){return false;}s.canContinue=true;unlocked=Math.max(unlocked,Math.min(n+1,N));return true;}
function attempt(){var s=A[S.step-1];if(!s.completed){s.attempts++;}}

/* Optional guess on the context step: Continue, Check once an option is picked, then Continue. */
function optLabel(inp){return inp.closest('label');}
function optHtml(inp){var sp=optLabel(inp).querySelector('.ot');return sp?sp.innerHTML:esc(inp.value);}
function checked(name){var r=qa('input[name="'+name+'"]:checked')[0];return r?r.value:null;}
function guessPending(){return free(S.step)&&!S.guessed&&!!TOPIC.predict&&!!checked('predict');}
function syncNext(){var check=guessPending(),want=check?'Check':'Continue';if(nextBtn.textContent!==want){nextBtn.textContent=want;}nextBtn.setAttribute('data-pep-next-mode',check?'check':'continue');}
/* Settled choices name the correct answer first, then why each other option is wrong, also after a correct pick. */
function explainAll(ins,set,ch){var right=ins.filter(function(i){return i.value===set.correct;})[0];
  var html='<p><strong>Correct answer:</strong> '+optHtml(right)+(ch===set.correct?' (your answer). ':'. ')+set.why[set.correct]+'</p><p><strong>Why each other option is wrong:</strong></p><ul>';
  ins.forEach(function(i){if(i===right){return;}html+='<li><span class="on">'+optHtml(i)+'</span>'+(i.value===ch?' (your answer)':'')+': '+set.why[i.value]+'</li>';});
  return html+'</ul>';}
function badge(inp,ch,correct){var l=optLabel(inp),w=d.createElement('span');w.className='why';
  w.innerHTML='<span class="badges">'+(inp.value===ch?'<span class="badge me">Your answer</span>':'')+(inp.value===correct?'<span class="badge ok">✓ Correct answer</span>':'<span class="badge no">✗ Not this one</span>')+'</span>';l.appendChild(w);}
function checkPredict(){
  var n=S.step,P=TOPIC.predict,ch=checked('predict');if(!ch||S.guessed){return;}
  S.guessed=true;A[n-1].attempts=1;
  var ins=qa('input[name="predict"]');
  ins.forEach(function(i){i.disabled=true;var l=optLabel(i);if(i.value===P.correct){l.classList.add('right');}else if(i.value===ch){l.classList.add('wrong');}
    if(i.value===P.correct||i.value===ch){badge(i,ch,P.correct);}});
  say('<p class="verdict">'+(ch===P.correct?'Right.':'Not quite, and that is fine.')+'</p>'+explainAll(ins,P,ch),n);complete(n,0,false);syncNext();}

/* ---------- Multiple-choice final (TOPIC.mcq): one retry in a second form, then reveal and lock ---------- */
var MQ=TOPIC.mcq||null,mq={tries:0};
function mcqIns(set){return qa('input[name="'+set.name+'"]');}
function syncMcq(){if(!MQ){return;}var n=numOf(MQ.act);if(A[n-1].completed){return;}
  var a=$(MQ.A.button),b=$(MQ.B.button);
  if(a&&mq.tries===0){a.disabled=!checked(MQ.A.name);}
  if(b&&mq.tries===1){b.disabled=!checked(MQ.B.name);}}
function mcqShow(retry){var sec=section(numOf(MQ.act));
  qa('[data-retry]',sec).forEach(function(x){x.hidden=!retry;});qa('[data-first]',sec).forEach(function(x){x.hidden=retry;});}
function focusVerdict(n){var v=fbFor(n).querySelector('.verdict');if(v){v.setAttribute('tabindex','-1');v.focus();}}
function checkMcq(which){
  var n=numOf(MQ.act),s=A[n-1];if(s.completed){return;}
  var set=which==='a'?MQ.A:MQ.B,ch=checked(set.name);if(!ch||mq.tries!==(which==='a'?0:1)){return;}
  var ins=mcqIns(set);ins.forEach(function(i){i.disabled=true;});$(set.button).disabled=true;
  s.attempts++;mq.tries++;
  var l=optLabel(ins.filter(function(i){return i.value===ch;})[0]);
  if(ch===set.correct){l.classList.add('right');ins.forEach(function(i){if(i.value===ch){badge(i,ch,set.correct);}});
    say('<p class="verdict ok">'+(which==='a'?'Correct.':'Correct on your second try.')+'</p>'+explainAll(ins,set,ch),n);complete(n,1,false);focusVerdict(n);return;}
  l.classList.add('wrong');badge(ins.filter(function(i){return i.value===ch;})[0],ch,null);
  if(which==='a'){
    say('<p class="verdict no">Not yet.</p><p>'+set.why[ch]+'</p>'+(set.hint?'<p>'+set.hint+'</p>':'')+'<p>Try once more: the same idea, asked a different way.</p>',n);
    mcqShow(true);render();var t=$(MQ.B.task);if(t){t.focus();}return;}
  ins.forEach(function(i){if(i.value===set.correct){optLabel(i).classList.add('right');badge(i,ch,set.correct);}});
  S.settled[MQ.act]=true;
  say('<p class="verdict set">Not this time.</p>'+(set.reveal?'<p>'+set.reveal+'</p>':'')+explainAll(ins,set,ch),n);complete(n,0,true);focusVerdict(n);}

/* ---------- Code workspaces (TOPIC.editor[<activity name>]) ---------- */
/* The learner's page renders in a shadow root: its CSS never touches this page, and this page's CSS never reaches
   it. The markup is parsed inert, then scripts, frames, external resources, inline styles and event attributes are
   dropped, @import and url() are disabled, links do not navigate and forms never submit, so the preview runs
   nothing and loads nothing. Grading reads the measured preview and the parsed, unsanitised source (src.doc), so
   tasks on elements the preview strips (img, meta, href, src) grade on the source. */
var EDS={};
function safeCss(css){return String(css).replace(/@import[^;]*;?/gi,'').replace(/url\s*\(/gi,'url-blocked(');}
function nodesFrom(html){var doc=new DOMParser().parseFromString(html,'text/html');
  qa('script,iframe,frame,object,embed,link,meta,base,img,video,audio,source,picture',doc).forEach(function(x){x.remove();});
  qa('*',doc.body).forEach(function(el){Array.prototype.slice.call(el.attributes).forEach(function(at){if(/^on/i.test(at.name)||/^(src|srcset|href|action|formaction|style)$/i.test(at.name)){el.removeAttribute(at.name);}});});
  qa('style',doc.body).forEach(function(s){s.textContent=safeCss(s.textContent);});
  return Array.prototype.slice.call(doc.body.childNodes).map(function(x){return d.importNode(x,true);});}
function langOf(name){return /\.css$/i.test(name)?'css':(/\.html?$/i.test(name)?'html':'');}
function Editor(n,ws,cfg){
  var tabs=qa('[data-pep-file-tab]',ws),codes=qa('.pep-editor__code',ws),areas=qa('textarea.pep-editor__input',ws),
    gutters=qa('.pep-editor__gutter',ws),frame=ws.querySelector('.pep-preview__frame'),out=ws.querySelector('.pep-preview__measure'),
    status=ws.querySelector('.pep-editor__status'),runBtn=ws.querySelector('[data-pep-run]'),resetCode=ws.querySelector('[data-pep-reset-code]'),
    starters=areas.map(function(x){return x.defaultValue;}),ready=status?status.textContent:'',startTab=Math.max(0,tabs.findIndex(function(t){return t.getAttribute('aria-pressed')==='true';})),
    timer=0,last=null,lastFailed=null,shown=false,root=null;
  if(frame){root=frame.attachShadow({mode:cfg.shadow==='closed'?'closed':'open'});
    root.addEventListener('submit',function(e){e.preventDefault();},true);
    root.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(a){e.preventDefault();}},true);}
  function src(){var files={},html=[],css=[];areas.forEach(function(a){var f=a.getAttribute('data-file');files[f]=a.value;
      if(langOf(f)==='html'){html.push(a.value);}else if(langOf(f)==='css'){css.push(a.value);}});
    var h=html.length?html.join('\n'):(cfg.html||''),c=css.length?css.join('\n'):(cfg.css||'');
    return {files:files,html:h,css:c,doc:new DOMParser().parseFromString(h,'text/html')};}
  function gutter(k){var c=areas[k].value.split('\n').length;gutters[k].textContent=Array.from({length:c},function(_,x){return x+1;}).join('\n');areas[k].rows=Math.max(c+1,6);}
  function showFile(k){tabs.forEach(function(t,x){t.setAttribute('aria-pressed',String(x===k));});codes.forEach(function(c,x){c.hidden=x!==k;});}
  function paint(cb){var s=src();
    if(root){var st=d.createElement('style');
      st.textContent=':host{all:initial;display:block;color-scheme:light;padding:12px;background:#FFFFFF;color:#171A20;font:16px/24px sans-serif;width:max-content;min-width:100%;box-sizing:border-box}\n.pep-preview-page{width:'+(cfg.width||480)+'px}\n'+safeCss(s.css);
      var page=d.createElement('div');page.className='pep-preview-page';nodesFrom(s.html).forEach(function(x){page.appendChild(x);});
      root.replaceChildren(st,page);}
    last=cfg.measure?cfg.measure(root,s):{};describe();if(cb){cb(s);}}
  function describe(){if(!out||!last){return;}out.textContent=last.err?last.err:(cfg.describe?cfg.describe(last):'');}
  function live(){clearTimeout(timer);timer=setTimeout(function(){paint();},cfg.debounce||90);}
  areas.forEach(function(a,k){a.addEventListener('input',function(){gutter(k);live();});gutter(k);});
  tabs.forEach(function(t,k){t.addEventListener('click',function(){showFile(k);});});
  function code(){return areas.map(function(a){return a.value;}).join('\u0000');}
  function check(){
    var s=A[n-1],now=code(),unchanged=areas.every(function(a,k){return a.value===starters[k];});
    clearTimeout(timer);if(status){status.textContent='Checking.';}
    paint(function(sr){
      if(last.err){say('<p class="verdict no">Not checked.</p><p>'+esc(last.err)+'</p>',n);if(status){status.textContent='Not checked.';}return;}
      var v=cfg.grade(last,sr);goals(n,v.goals||{});
      if(s.completed){say(v.ok?'<p class="verdict ok">Still correct.</p><p>'+v.msg+'</p>':'<p class="verdict no">Not met now.</p><p>'+v.msg+' This activity is already finished, so you can keep practising.</p>',n);if(status){status.textContent=v.ok?'Checks passed.':'Checks not met.';}return;}
      if(unchanged&&!v.ok){say('<p class="verdict">Starter.</p><p>That is the starter code as written, so it does not count as an attempt. '+v.msg+'</p>',n);if(status){status.textContent='Checked the unchanged starter.';}return;}
      if(now===lastFailed&&!v.ok){say('<p class="verdict no">Not yet.</p><p>'+v.msg+' Nothing changed since the last check, so this does not count as an attempt.</p>',n);if(status){status.textContent='Checks not met yet.';}return;}
      s.attempts++;
      if(v.ok){say('<p class="verdict ok">Correct.</p><p>'+v.msg+'</p>',n);if(status){status.textContent='Checks passed.';}complete(n,1,false);return;}
      lastFailed=now;var opened=s.attempts>=2&&openContinue(n);
      say('<p class="verdict no">Not yet.</p><p>'+v.msg+'</p>'+(s.canContinue?(n<N?'<p>Continue is open if you want to move on. This activity stays open, and it finishes when a check passes.</p>':'<p>Keep editing and check again: this activity finishes when a check passes.</p>'):''),n);
      if(status){status.textContent='Checks not met yet.';}
      if(opened){render();}else{reflect();}});}
  if(runBtn){runBtn.addEventListener('click',check);}
  function reset(){clearTimeout(timer);areas.forEach(function(a,k){a.value=starters[k];a.scrollLeft=0;gutter(k);});showFile(startTab);lastFailed=null;if(out){out.textContent='';}if(status){status.textContent=ready;}goals(n,{});paint();}
  if(resetCode){resetCode.addEventListener('click',reset);}
  return {show:function(){if(!shown){shown=true;paint();}},reset:reset,check:check};}
qa('[data-pep-workspace="code"]').forEach(function(ws){var sec=ws.closest('[data-pep-activity]'),n=acts.indexOf(sec)+1,cfg=TOPIC.editor&&TOPIC.editor[nameOf(n)];
  if(n>0&&cfg){EDS[n]=Editor(n,ws,cfg);}});

/* Restart: only the current activity returns to its authored start. A context step keeps its completion and
   Continue; Restart there clears only the optional guess. */
function restart(){var n=S.step,name=nameOf(n),sec=section(n);
  if(free(n)){qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
    S.guessed=false;A[n-1].attempts=0;say('',n);render();var hc=sec.querySelector('h2[tabindex]');if(hc){hc.focus();}return;}
  A[n-1]=blank(n);delete S.done[name];delete S.settled[name];pageDone=false;$('complete-msg').textContent='';
  qa('[data-restore]',sec).forEach(function(box){box.innerHTML=SNAP[box.getAttribute('data-restore')];});
  var e=ENTRY[n]||{};Object.keys(OWN[n]||{}).forEach(function(k){if(e[k]===undefined){delete S.t[k];}else{S.t[k]=clone(e[k]);}});
  if(EDS[n]){EDS[n].reset();}
  if(MQ&&name===MQ.act){mq.tries=0;mcqShow(false);}
  goals(n,{});say('',n);render();
  var h=sec.querySelector('h2[tabindex]');if(h){h.focus();}}

d.addEventListener('click',function(e){
  var link=e.target.closest('[data-pep-activity-link]');
  if(link){e.preventDefault();var n=+(/activity-(\d+)$/.exec(link.getAttribute('href'))||[])[1];
    if(link.getAttribute('aria-disabled')!=='true'){go(n,'push',true);}return;}
  var b=e.target.closest('button');if(!b||b.disabled){return;}
  if(b===resetBtn){restart();return;}
  if(b===prevBtn){go(S.step-1,'push',true);return;}
  if(b===nextBtn){if(guessPending()){checkPredict();nextBtn.focus();return;}if(free(S.step)&&!A[S.step-1].completed){complete(S.step,0,false);}go(S.step+1,'push',true);return;}
  if(MQ&&b.id===MQ.A.button){checkMcq('a');return;}
  if(MQ&&b.id===MQ.B.button){checkMcq('b');return;}
  /* Actions that only change what is shown (TOPIC.freeActs) use no attempt. */
  var a=b.getAttribute('data-act');if(a&&TOPIC.act){if(!(TOPIC.freeActs&&TOPIC.freeActs.test(a))){attempt();}tracked(function(){TOPIC.act(a,b,S,api);});reflect();}});
d.addEventListener('change',function(e){if(e.target.name==='predict'){syncNext();}syncMcq();if(TOPIC.change){tracked(function(){TOPIC.change(e.target,S,api);});reflect();}});
d.addEventListener('input',function(e){if(TOPIC.input){tracked(function(){TOPIC.input(e.target,S,api);});}});
d.addEventListener('keydown',function(e){var t=e.target;if(e.key==='Enter'&&!e.isComposing&&t.tagName==='INPUT'&&t.type!=='radio'&&t.type!=='checkbox'&&t.hasAttribute('data-enter')){e.preventDefault();var b=$(t.getAttribute('data-enter'));if(b&&!b.disabled){b.click();}}});

/* Bring a new reply into view, and Continue with it when both fit (same rule as the other courses). A control the
   learner may press again (an explorer button) must stay in view too, so the page does not move when it cannot. */
var lastControl=null;
['click','change','keydown'].forEach(function(type){d.addEventListener(type,function(e){if(type!=='keydown'||e.key==='Enter'){lastControl=e.target.closest?e.target.closest('button,input,select,label'):null;}},true);});
function showReply(f){if(f!==fbFor(S.step)||!f.textContent.trim()||!f.scrollIntoView||(d.activeElement&&d.activeElement.id==='done-h')){return;}
  var again=!!(lastControl&&lastControl.isConnected&&lastControl.offsetParent&&!lastControl.disabled&&lastControl!==nextBtn&&!lastControl.matches('.primary,[data-pep-run]')),
    room=window.innerHeight-24,first=again?lastControl:f;f.style.scrollMargin='12px';nextBtn.style.scrollMargin='12px';
  function top(){return first.getBoundingClientRect().top;}
  if(again&&f.getBoundingClientRect().bottom-top()>room){return;}
  f.scrollIntoView({block:f.offsetHeight>room?'start':'nearest',inline:'nearest'});
  if(!nextBtn.hidden&&!nextBtn.disabled&&nextBtn.getBoundingClientRect().bottom-top()<room){nextBtn.scrollIntoView({block:'nearest',inline:'nearest'});}}
var replies=new MutationObserver(function(list){showReply(list[list.length-1].target);});
acts.forEach(function(a){var f=a.querySelector('[data-pep-feedback]');if(f){replies.observe(f,{childList:true});}});

/* Objectives: a native disclosure; a fine pointer may also open it on hover. Escape and an outside click close it. */
var obj=d.querySelector('[data-pep-objectives]'),objSum=obj.querySelector('summary'),hoverOpened=false;
function fine(){return !!(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches);}
obj.addEventListener('mouseenter',function(){if(fine()&&!obj.open){obj.open=true;hoverOpened=true;}});
obj.addEventListener('mouseleave',function(){if(hoverOpened){obj.open=false;hoverOpened=false;}});
objSum.addEventListener('click',function(e){if(hoverOpened){e.preventDefault();hoverOpened=false;}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&obj.open){obj.open=false;hoverOpened=false;objSum.focus();}});
d.addEventListener('click',function(e){if(obj.open&&!obj.contains(e.target)){obj.open=false;hoverOpened=false;}});

/* Quick reference: a modal dialog; Esc, the backdrop and Close close it, and focus returns to the trigger. */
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

var start=fromHash();
go(start>=1&&start<=unlocked?start:1,'replace',false);
})();
