var TOPIC={
acts:['context','explore','choose','scores'],
predict:{correct:'a',
 why:{
 a:'With an <code>int</code> argument, <code>remove(1)</code> removes the element at index 1, which is 20; 30 shifts left into its place.',
 b:'<code>remove(1)</code> does not look for the value 1; with an <code>int</code> argument it removes by index.',
 c:'Index 1 is the second element; removing index 0 would have taken out 10.',
 d:'It compiles: <code>List</code> has both <code>remove(int index)</code> and <code>remove(Object o)</code>, and an <code>int</code> argument picks remove by index.'}},
plain:function(msg){
 if(/^unexpected type/.test(msg))return 'A type argument must be a reference type: use <code>Integer</code>, not the primitive <code>int</code>.';
 return '';},
/* Main's multiple-choice check (Activity 4 on main), without the confidence step: one retry as a second question, then reveal. */
mcq:{3:{A:{correct:'b',
  why:{a:'there are always exactly 7 day names, so a fixed-size array fits.',b:'the number of guests changes as replies arrive, which is what an <code>ArrayList</code> is for.',c:'a year always has 12 monthly totals, so a fixed-size array of <code>int</code> fits.',d:'a tic-tac-toe board always has 9 squares, so a fixed-size array fits.'},
  miss:{a:'A week always has 7 days, so the count never changes; an array fits.',c:'There are always 12 months, so an array of 12 totals fits.',d:'The board always has 9 squares, so an array fits.'},
  hint:'Look for the collection whose number of items you cannot know when the program starts.'},
 B:{correct:'c',
  why:{a:'a playlist grows and shrinks as songs are added and removed: an <code>ArrayList</code>.',b:'results that grow as pages load change size: an <code>ArrayList</code>.',c:'there are always exactly 4 seasons, so a fixed-size array fits.',d:'a cart gains and loses items: an <code>ArrayList</code>.'}}}},
code:{
 /* The list explorer, ported from main's runtime: every printed result is the real JDK result. */
 2:{goals:['grow','shift','set','oob'],
  init:function(){return {a:['Ada','Ben','Cy'],i:0,log:''};},
  render:function(x){var s=x.st,el=document.getElementById('list-cells');if(!s||!el){return;}
   var h=s.a.map(function(v,k){return '<li'+(k===s.i?' class="is-on"':'')+'><span class="v">'+x.esc(v)+'</span><span class="i">['+k+']</span>'+(k===s.i?'<span class="tag">i</span>':'')+'</li>';}).join('');
   if(el.innerHTML!==h){el.innerHTML=h;}
   document.getElementById('list-size').textContent='size() is '+s.a.length+(s.a.length?', so valid indexes are 0 to '+(s.a.length-1)+'.':', so there is no valid index.');
   document.getElementById('ls-i').textContent='i = '+s.i;
   var o=document.getElementById('out-ls');if(o.textContent!==s.log){o.textContent=s.log;}},
  act:function(x){var s=x.st,a=s.a,n=a.length,g=x.g,call,res,msg;
   if(x.act==='dec'){s.i=Math.max(-1,s.i-1);return null;}
   if(x.act==='inc'){s.i=Math.min(9,s.i+1);return null;}
   function oob(i){return 'Exception in thread "main" java.lang.IndexOutOfBoundsException: Index '+i+' out of bounds for length '+n;}
   if(x.act==='add'){call='names.add("Dee")';if(n>=8){res='(not run)';msg='This explorer keeps the list to 8 names; remove one first.';}
    else{a.push('Dee');res='true';msg='Appended at index '+n+'; size() is now '+a.length+'.';g.grow=1;}}
   else if(x.act==='insert'){call='names.add(0, "Zed")';if(n>=8){res='(not run)';msg='This explorer keeps the list to 8 names; remove one first.';}
    else{a.unshift('Zed');res='(no return value)';msg='Inserted at index 0: every other element moved up one index.';g.grow=1;g.shift=1;}}
   else if(x.act==='remove'){call='names.remove(0)';if(!n){res=oob(0);msg='The list is empty, so index 0 does not exist.';}
    else{res='"'+a.shift()+'"';msg='Removed index 0: every other element moved down one index.';g.shift=1;}}
   else if(x.act==='set'){call='names.set(1, "Bo")';if(n<2){res=oob(1);msg='Index 1 does not exist in a list of size '+n+'.';}
    else{res='"'+a[1]+'"';a[1]='Bo';msg=x.C('set')+' replaced index 1 and returned the old element; the size did not change.';g.set=1;}}
   else if(x.act==='size'){call='names.size()';res=String(n);msg='The list holds '+n+' element'+(n===1?'':'s')+'.';x.ok=true;}
   else if(x.act==='get'){call='names.get('+s.i+')';if(s.i>=0&&s.i<n){res='"'+a[s.i]+'"';msg='Index '+s.i+' holds '+x.esc(a[s.i])+'.';}
    else{res=oob(s.i);msg=n?'Index '+s.i+' is outside 0 to '+(n-1)+', so '+x.C('get')+' throws.':'The list is empty, so it has no index '+s.i+' and '+x.C('get')+' throws.';g.oob=1;}}
   s.log=call+'\n'+res+(/^(add|insert|remove|set)$/.test(x.act)?'\nnames is now ['+a.join(', ')+']':'');
   if(s.i>=a.length+2){s.i=a.length;}
   return msg;}},
 4:{file:'Scores.java',cls:'Scores',mode:'statements',goals:['type','add','ops','output'],check:function(x){var C=x.C,g=x.g;
  if(x.stage==='error'){if(/^unexpected type/.test(x.first.msg)){g.type=0;return 'It did not compile: '+C('List<int>')+' uses the primitive '+C('int')+' as a type argument, and javac rejects it with “unexpected type”. A list of whole numbers is a '+C('List<Integer>')+'.';}return null;}
  if(x.stage==='limit'){return null;}
  var L=x.varOf('scores');
  if(x.stage==='norun'){if(x.r2&&x.r2.thrown){var t=x.r2.thrown;return 'The run threw '+C(t.cls.replace(/^java\.\w+\./,''))+(t.line?' at line '+t.line:'')+(/IndexOutOfBounds/.test(t.cls)?'. Check which indexes exist at that moment: removing or inserting shifts them.':'.');}return null;}
  if(!L||L.k!=='list'){g.type=0;g.add=0;g.ops=0;g.output=0;return 'Keep the variable named '+C('scores')+' from the starter, as a list.';}
  g.type=/\b(?:Array)?List\s*<\s*Integer\s*>\s*scores\b/.test(x.src.replace(/\/\/[^\n]*/g,''))?1:0;
  var shown='['+L.a.join(', ')+']',tr=x.r2.trace||[];
  var usedSet=tr.some(function(o){return o.kind==='list'&&o.method==='set'&&o.receiver===L;}),usedRemove=tr.some(function(o){return o.kind==='list'&&o.method==='remove'&&o.receiver===L;});
  g.add=['[70, 85, 90]','[70, 88, 90]','[85, 90]'].indexOf(shown)>=0||shown==='[88, 90]'&&usedSet&&usedRemove?1:0;
  g.ops=usedSet&&usedRemove&&shown==='[88, 90]'?1:0;
  g.output=x.got.join('\n')==='2\n88'?1:0;
  if(!g.type){return 'Declare '+C('scores')+' as a '+C('List<Integer>')+', the type the task asks for.';}
  if(!g.ops){if(shown==='[88, 90]'){return 'Use the requested '+C('set')+' and '+C('remove')+' operations on '+C('scores')+'; matching only the final values and output does not complete those steps.';}
   return C('scores')+' ends as '+C(shown)+', not '+C('[88, 90]')+'.'+(shown==='[85, 90]'?' Was 85 replaced with '+C('set')+' before the first score was removed?':'')+(shown==='[70, 88]'||shown==='[70, 90]'?' Which element does '+C('remove(0)')+' take out?':'');}
  if(!g.output){return 'The code printed '+(x.got.length?C(x.got.join(' then ')):'nothing')+'; the task asks for '+C('2')+', then '+C('88')+', each with '+C('println')+'.';}
  return 'The declaration compiles, the requested '+C('set')+' and '+C('remove')+' operations run, '+C('scores')+' ends as '+C('[88, 90]')+', and the code prints 2 and then 88.';}}}
};
