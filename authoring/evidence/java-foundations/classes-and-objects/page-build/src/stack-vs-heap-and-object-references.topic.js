/* main's Box/size is Crate/load here: the frozen GIFT bank asks about class Box { int size; } (o2 rebind, o3 lost object). */
var TOPIC={
acts:['guess','diagram','reach','pass'],
predict:{correct:'b',
 why:{
 a:'That would need <code>b</code> to be a separate copy of the object.',
 b:'<code>Crate b = a;</code> copies the reference, not the object. Both variables refer to the same <code>Crate</code>, so a change made through <code>b</code> is seen through <code>a</code>: its <code>load</code> is now 5.',
 c:'<code>b.load = 5</code> replaces the value; it does not add to it.',
 d:'Assigning one <code>Crate</code> variable to another is legal.'}},
code:{
 /* main's lane sort (memory diagram), Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'frame',label:'Frame of main (stack)'},{id:'box1',label:'Crate 1 (heap)'},{id:'box2',label:'Crate 2 (heap)'}],
  items:[
   {n:'the local `n` and its value 7',lane:'frame',ok:'`n` is a local `int` of `main`, so its value sits in the frame.',w:{box1:'Only fields belong to an object; `n` is a local variable of `main`.',box2:'Only fields belong to an object; `n` is a local variable of `main`.'}},
   {n:'the reference variable `b`',lane:'frame',ok:'`b` is a local variable: it lives in the frame and holds an arrow to an object.',w:{box1:'`b` points to Crate 1, but the variable itself is a local in the frame.',box2:'The variable `b` is a local in the frame; objects hold only their fields.'}},
   {n:'the field `load` holding 4',lane:'box1',ok:'`a.load = 4` sets the field of the object `a` refers to: Crate 1.',w:{frame:'A field belongs to its object on the heap, not to the call\'s frame.',box2:'`a` refers to Crate 1; Crate 2 is made later, by `c = new Crate()`.'}},
   {n:'the field `load` holding 9',lane:'box2',ok:'`c.load = 9` sets the field of the object `c` refers to: Crate 2.',w:{frame:'A field belongs to its object on the heap, not to the call\'s frame.',box1:'`c` was given the second object, so this field is in Crate 2.'}},
   {n:'where the arrow from `b` ends',lane:'box1',ok:'`Crate b = a;` copies `a`\'s reference, so `b` points to Crate 1 too.',w:{frame:'A reference points to an object on the heap, never into the frame.',box2:'Assignment copies the reference; it does not pick or make another object.'}},
   {n:'where the arrow from `c` ends',lane:'box2',ok:'`c` holds the reference from the second `new Crate()`: Crate 2.',w:{frame:'A reference points to an object on the heap, never into the frame.',box1:'`c` got its own new object; only `a` and `b` share Crate 1.'}}],
  done:'Your diagram matches the program: `n` and the references `a`, `b` and `c` live in `main`\'s frame, each `load` field lives in its own object, the arrows from `a` and `b` end at Crate 1, and the arrow from `c` ends at Crate 2.'}),
 /* main's multi-select (H.mselect), ported as a topic widget: tick a set, Check; a wrong first set brings one retry with
    counts of extra and missing choices; a second miss explains every choice and locks, with no credit, until Restart. */
 3:(function(n,cfg){
  var d=document,S=null;
  function boxes(){return Array.prototype.slice.call(d.querySelectorAll('input[name="m-'+n+'"]'));}
  function badges(l,arr){var w=l.querySelector('.why');if(!w){w=d.createElement('span');w.className='why';w.innerHTML='<span class="badges"></span>';l.appendChild(w);}var b=w.querySelector('.badges');arr.forEach(function(a){var s=d.createElement('span');s.className='badge '+a[1];s.textContent=a[0];b.appendChild(s);});}
  function init(){S={att:0,locked:false};boxes().forEach(function(i){i.checked=false;i.disabled=false;var l=i.closest('label');l.classList.remove('right','wrong');var w=l.querySelector('.why');if(w){w.remove();}});return S;}
  function render(){var b=d.getElementById('apply-'+n);if(b&&S){b.disabled=S.locked;}}
  function explainAll(md){var items=boxes().map(function(i){var l=i.closest('label'),inSet=cfg.ok.indexOf(i.value)>=0;i.disabled=true;
    if(inSet){l.classList.add('right');}else if(i.checked){l.classList.add('wrong');}
    badges(l,(i.checked?[['Your choice','me']]:[]).concat([[inSet?'✓ Belongs in the set':'✗ Not in the set',inSet?'ok':'no']]));
    return '<li><span class="on">'+l.querySelector('.ot').innerHTML+'</span>'+(i.checked?' (your choice)':'')+': '+md(cfg.expl[i.value])+'</li>';});
    return '</p><ul>'+items.join('')+'</ul><p>';}
  function apply(x){
    if(S.locked){x.ok=true;return S.msg;}
    var picked=boxes().filter(function(i){return i.checked;}).map(function(i){return i.value;});
    if(!picked.length){x.ok=true;return 'Tick at least one crate first.';}
    var ok=picked.slice().sort().join(',')===cfg.ok.slice().sort().join(','),msg;
    if(ok){x.g.answer=1;x.ok=true;msg='<strong>'+(S.att===0?'Correct: you chose exactly the right set.':'Correct on your second try.')+'</strong> '+x.md(cfg.lead)+explainAll(x.md);}
    else if(S.att===0){S.att=1;x.ok=false;
      var extra=picked.filter(function(v){return cfg.ok.indexOf(v)<0;}).length,missing=cfg.ok.filter(function(v){return picked.indexOf(v)<0;}).length;
      msg='<strong>Not yet.</strong> '+(extra?extra+(extra>1?' of your choices do':' of your choices does')+' not belong. ':'')+(missing?missing+(missing>1?' choices that belong are':' choice that belongs is')+' missing. ':'')+x.md(cfg.mis)+' Change your choices and check again.';}
    else{S.locked=true;x.ok=false;msg='<strong>Not this time.</strong> Each choice now shows whether it belongs and why. '+x.md(cfg.lead)+explainAll(x.md)+'To try this check again, use Restart activity.';}
    S.msg=msg;render();return msg;}
  return {goals:['answer'],freed:'You can go on with Continue now. This check stays open, with no credit, until you restart it and choose the right set.',init:init,render:render,apply:apply};
 })(3,{ok:['b1','b4'],mis:'Trace each variable to the crate it refers to after the last line.',
  lead:'At the marked line, `a` and `c` refer to Crate 3 and `d` refers to Crate 2. Crate 1 lost its only reference when `a = c` ran, and Crate 4 was never stored.',
  expl:{b1:'Unreachable: its only reference was `a`, and `a = c` moved it to Crate 3.',b2:'Reachable: `b` is `null` now, but `d` still refers to Crate 2.',b3:'Reachable: both `c` and `a` refer to it.',b4:'Unreachable: it was created but never stored in any variable.'}}),
 /* main's interview MCQ, Activity 4 there too (purely conceptual page: the final stays this MCQ) */
 4:MJ.mcq(4,{
  r1:{ok:'two',expl:{one:'The first line of `grow` changes the caller\'s object through the copied reference.',two:'The increment reaches the shared object; after `x = new Crate()`, the method works on a different object.',hundred:'`x = new Crate()` moves only the method\'s copy of the reference; `a` still refers to the first crate.',hundred1:'The value 100 goes into the new crate, which `a` never refers to.'},mis:{one:'`x.load = x.load + 1` runs on the caller\'s object.',hundred:'Reassigning the parameter does not change `a`.',hundred1:'The new crate is not the one `a` refers to.'}},
  r2:{ok:'same',expl:{swapped:'Only the parameters were exchanged; the caller\'s variables did not move.',same:'Nothing changed any object\'s field, and `a` and `b` were never reassigned.',ones:'No field was assigned inside `swap`.',twos:'No field was assigned inside `swap`.'},mis:{swapped:'Reassigning parameters never moves the caller\'s variables.',ones:'No field is changed in `swap`.',twos:'No field is changed in `swap`.'},answer:'`1 2`: `swap` exchanges only its own copies `x` and `y`; `a` and `b` still refer to their original crates.'}})}
};
