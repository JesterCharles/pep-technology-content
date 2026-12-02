/* the-box-model TOPIC for hc-engine@2: activity names, the live practice boxes (activities 2-4) and the final
   activity's code workspace (TOPIC.editor.sidebar). */
var TOPIC=(function(){
var RINGS=[{r:4,k:'content',n:'ring 4, the centre holding the text'},{r:3,k:'padding',n:'ring 3, just inside the line, where the background shows'},{r:2,k:'border',n:'ring 2, the line'},{r:1,k:'margin',n:'ring 1, the outermost transparent space'}];
var RW={content:'content is the centre that holds the text or image.',padding:'padding sits between the content and the border, and the background shows through it.',border:'border is the line drawn around the padding.',margin:'margin is the transparent space outside the border; it pushes other boxes away and is not part of the box\'s size.'};
var SETUPS=[{a:30,b:20,flex:false,gap:30,why:'the two positive sibling margins meet in a normal block container with nothing between them, so they collapse into the larger one: 30px.'},{a:30,b:20,flex:true,gap:50,why:'in a flex container the items keep both margins, so they add up: 30 + 20 = 50px.'},{a:40,b:10,flex:false,gap:40,why:'normal block layout again, so the margins collapse to the larger one: 40px.'}];
/* Readouts: the visible line updates at once, so nothing under the learner's finger moves after typing; its
   visually hidden polite twin (<id>-sr) updates once typing pauses (80 ms), so a screen reader hears the settled
   value, not every key. */
var QT={};function quiet(api,id,text){var el=api.$(id);if(el&&el.textContent!==text){el.textContent=text;}
 clearTimeout(QT[id]);QT[id]=setTimeout(function(){var sr=api.$(id+'-sr');if(sr&&sr.textContent!==text){sr.textContent=text;}},80);}
function measureBox(api,sizing,w){var b=api.$('mbox');b.style.boxSizing=sizing;b.style.width=w+'px';return Math.round(b.getBoundingClientRect().width*100)/100;}
function setupGap(api,s){var wr=api.$('mcwrap'),A=api.$('blk-a'),B=api.$('blk-b');wr.style.display=s.flex?'flex':'block';wr.style.flexDirection='column';A.style.margin='0 0 '+s.a+'px';B.style.margin=s.b+'px 0 0';
 return Math.round(B.getBoundingClientRect().top-A.getBoundingClientRect().bottom);}
return {
acts:['context','rings','width','collapse','sidebar'],
init:function(){return {ri:0,named:[],sizing:'content-box',gc:false,gb:false,si:0,s:{}};},
predict:{correct:'a',why:{
 a:'With the default <code>content-box</code>, width is only the content: 200 + 20 + 20 + 5 + 5 = 250px.',
 b:'200px would be true only with <code>box-sizing: border-box</code>, which this card does not set.',
 c:'Padding and border apply on both sides, so each is counted twice, not once.',
 d:'This adds the padding on both sides but forgets the two 5px borders.'}},
render:function(S,api){var t=S.t,st=S.step;
 var m=api.$('live-model');m.hidden=!(st>=2&&st<=4);
 api.$('bm-svg').style.display=(st===2)?'':'none';api.$('bm-legend').hidden=(st!==2);
 api.qa('#bm-svg rect').forEach(function(r){r.classList.remove('hl');});
 if(st===2&&t.ri<RINGS.length){var rc=api.qa('#bm-svg .r'+RINGS[t.ri].r)[0];if(rc){rc.classList.add('hl');}}
 var rn=api.$('ring-name');if(rn){rn.textContent=t.ri<RINGS.length?RINGS[t.ri].n:'all four named';}
 api.goals(2,{content:t.named.indexOf('content')>=0,padding:t.named.indexOf('padding')>=0,border:t.named.indexOf('border')>=0,margin:t.named.indexOf('margin')>=0});
 api.$('meas').hidden=(st!==3);api.$('mout').hidden=(st!==3);api.$('mc').hidden=(st!==4);
 api.goals(3,{gc:t.gc,gb:t.gb});api.goals(4,{s1:t.si>=1,s2:t.si>=2,s3:t.si>=3});
 if(st===3){var bc=api.$('bs-content'),bb=api.$('bs-border');if(bc){bc.setAttribute('aria-pressed',t.sizing==='content-box'?'true':'false');bb.setAttribute('aria-pressed',t.sizing==='border-box'?'true':'false');}
  /* Live preview: the box takes the typed width at once; the polite readout settles after a short pause. */
  var wi=api.$('w-in');var w=wi?+wi.value||0:200;var mm=measureBox(api,t.sizing,w);quiet(api,'mout','box-sizing: '+t.sizing+'; width: '+w+'px; padding 24px; border 6px. Rendered width now: '+mm+'px.');}
 if(st===4){var s=SETUPS[Math.min(t.si,2)];var g=setupGap(api,s);var lg=api.$('mc-setup');if(lg){lg.textContent=t.si>=3?'All three setups done':'Setup '+(t.si+1)+' of 3: Block A margin-bottom '+s.a+'px, Block B margin-top '+s.b+'px, container '+(s.flex?'display: flex, column':'normal block layout');}
  /* Live preview: the real blocks are always drawn, and the typed prediction is drawn beside them as a dashed
     marker. Typing never checks; Check measures the real gap and settles the setup. */
  var gi=api.$('gap-in'),pv=gi&&gi.value!==''&&+gi.value>=0?Math.round(+gi.value):null,mk=api.$('gap-mark'),A=api.$('blk-a');
  if(mk){if(pv===null||t.si>=3){mk.hidden=true;}else{mk.hidden=false;mk.style.top=(A.offsetTop+A.offsetHeight)+'px';mk.style.height=Math.min(pv,200)+'px';}}
  quiet(api,'mcout',t.si>=3?'All three setups done.':t.reveal?'Measured gap: '+g+'px; your prediction'+(pv===null?' is empty.':': '+pv+'px (dashed marker).'):pv===null?'Type a gap: a dashed marker shows it beside the real blocks.':'Your prediction: '+pv+'px (dashed marker). Press Check to measure the real gap.');}
},
act:function(a,b,S,api){var t=S.t,p=a.split(':');
 if(p[0]==='ring'){if(t.ri>=RINGS.length){return;}var R=RINGS[t.ri];
  if(p[1]===R.k){t.named.push(R.k);t.ri++;var msg='<p class="verdict ok">'+R.k.charAt(0).toUpperCase()+R.k.slice(1)+'.</p><p>Yes: '+RW[R.k]+'</p>';
   if(t.ri>=RINGS.length){msg+='<p>All four named: content, padding, border, margin, from the inside out.</p>';api.qa('#ring-btns button').forEach(function(x){x.disabled=true;});if(!S.done.rings){api.complete('rings');}}
   api.say(msg);}
  else{api.say('<p class="verdict no">Not '+p[1]+'.</p><p>'+RW[p[1]].charAt(0).toUpperCase()+RW[p[1]].slice(1)+' The outlined ring is '+R.n+'. Choose another.</p>');}
  this.render(S,api);}
 if(p[0]==='bs'){t.sizing=p[1];this.render(S,api);}
 if(p[0]==='measure'){var w=+api.$('w-in').value;if(!(w>=0)){api.say('<p class="verdict no">Type a width in pixels first.</p>');return;}
  var m=measureBox(api,t.sizing,w);this.render(S,api);var ok=Math.abs(m-300)<0.5;var msg2;
  if(ok&&t.sizing==='content-box'){t.gc=true;msg2='<p class="verdict ok">300px under content-box.</p><p>'+w+' + 24 + 24 + 6 + 6 = 300.'+(t.gb?'':' Now switch to border-box and do it again.')+'</p>';}
  else if(ok){t.gb=true;msg2='<p class="verdict ok">300px under border-box.</p><p>The width is the whole box, so padding and border fit inside: the content shrinks to 240px.'+(t.gc?'':' Now switch to content-box and do it again.')+'</p>';}
  else{msg2='<p class="verdict no">Measured '+m+'px, not 300px.</p><p>'+(t.sizing==='content-box'?'Under content-box, the browser adds 24 + 24 padding and 6 + 6 border to your width.':'Under border-box, the width is already the whole box.')+'</p>';}
  if(t.gc&&t.gb&&!S.done.width){api.complete('width');msg2+='<p>Both done: the same 300px box needs width 240px under content-box and 300px under border-box.</p>';}
  api.say(msg2);this.render(S,api);}
 if(p[0]==='gap'){if(t.si>=3){return;}var v=api.$('gap-in').value;if(v===''){api.say('<p class="verdict no">Type your predicted gap first.</p>');return;}
  var s=SETUPS[t.si];var g=setupGap(api,s);t.reveal=true;var msg3;
  if(+v===g){msg3='<p class="verdict ok">Measured '+g+'px: your prediction matches.</p><p>'+s.why.charAt(0).toUpperCase()+s.why.slice(1)+'</p>';t.si++;t.reveal=false;api.$('gap-in').value='';
   if(t.si>=3){msg3+='<p>All three setups done.</p>';api.$('gap-measure').disabled=true;api.$('gap-in').disabled=true;if(!S.done.collapse){api.complete('collapse');}}}
  else{msg3='<p class="verdict no">Measured '+g+'px, not '+api.esc(v)+'px.</p><p>'+s.why.charAt(0).toUpperCase()+s.why.slice(1)+' Type the measured gap to confirm it and move on.</p>';}
  api.say(msg3);this.render(S,api);if(t.si<3){api.$('gap-in').focus();}}
},
input:function(el,S,api){if(el.id==='w-in'||el.id==='gap-in'){this.render(S,api);}},
/* box-sizing toggles only change the practice box, so they use no attempt. */
freeActs:/^bs:/,
/* Final activity: grade by measuring the learner's own page in the preview. */
editor:{sidebar:{
 width:480,
 measure:function(root){var bar=root.querySelector('.sidebar'),cards=root.querySelectorAll('.card'),win=window;
  if(!bar){return {err:'No element with class="sidebar" in index.html. Keep the markup as it is and edit styles.css.'};}
  var cs=win.getComputedStyle(bar),r={width:Math.round(bar.getBoundingClientRect().width*100)/100,pad:cs.paddingLeft+'/'+cs.paddingRight,border:cs.borderLeftWidth+'/'+cs.borderRightWidth,sizing:cs.boxSizing};
  if(cards.length<2){r.gap=null;}else{r.gap=Math.round(cards[1].getBoundingClientRect().top-cards[0].getBoundingClientRect().bottom);}
  return r;},
 describe:function(m){return 'Measured: sidebar '+m.width+'px wide ('+m.sizing+'), padding '+m.pad.split('/')[0]+', border '+m.border.split('/')[0]+'; cards '+(m.gap===null?'not found':m.gap+'px apart')+'.';},
 grade:function(m){var g={width:Math.abs(m.width-320)<0.5,keep:m.pad==='20px/20px'&&m.border==='2px/2px',gap:m.gap===16};g.width=g.width&&g.keep;
  if(!g.keep){return {ok:false,goals:g,msg:'The design fixes the sidebar\'s padding at 20px and its border at 2px; the preview measures padding '+m.pad.split('/')[0]+' and border '+m.border.split('/')[0]+'. Put them back and size the box with <code>width</code> or <code>box-sizing</code> instead.'};}
  if(!g.width&&m.width>320){return {ok:false,goals:g,msg:'The sidebar measures '+m.width+'px, not 320px. With <code>'+m.sizing+'</code>, '+(m.sizing==='content-box'?'padding and border are added on top of <code>width</code>: 320 + 40 + 4 = 364.':'the width is the whole box.')+(g.gap?'':' The cards are also '+m.gap+'px apart.')};}
  if(!g.width){return {ok:false,goals:g,msg:'The sidebar measures '+m.width+'px, not 320px. Check which <code>box-sizing</code> is in force before you subtract padding and border.'};}
  if(m.gap===null){return {ok:false,goals:g,msg:'The sidebar is 320px wide, but the preview cannot find two <code>.card</code> boxes in <code>index.html</code>. Keep the markup as it is.'};}
  if(!g.gap){return {ok:false,goals:g,msg:'The sidebar is 320px wide. The cards are '+m.gap+'px apart, not 16px: '+(m.gap===32?'inside a flex container their 16px margins do not collapse, so both count.':'check which margins meet between the two cards.')};}
  return {ok:true,goals:g,msg:'The sidebar measures 320px with its 20px padding and 2px border, and the cards sit 16px apart.'};}
}}
};})();
