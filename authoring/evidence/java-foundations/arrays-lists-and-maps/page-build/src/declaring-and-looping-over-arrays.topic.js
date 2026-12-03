var TOPIC={
acts:['context','explore','loop','reverse'],
predict:{correct:'a',
 why:{
 a:'<code>new int[3]</code> gives every element the <code>int</code> default 0, and index 1 is the second element, which was set to 7.',
 b:'<code>null</code> is the default only for object elements such as <code>String</code>; <code>int</code> elements start at 0.',
 c:'Index 1 is the second element, not the first, because indexes start at 0.',
 d:'Every element gets a default value when the array is created, so reading <code>scores[0]</code> compiles and runs.'}},
/* Main's multiple-choice check (Activity 4 on main), without the confidence step: one retry as a second question, then reveal. */
mcq:{3:{A:{correct:'b',
  why:{a:'<code>s</code> is a copy of each value; adding to it leaves the array unchanged.',b:'it writes through every index from 0 to <code>length - 1</code>, so each element changes.',c:'the last pass uses index <code>scores.length</code>, which throws <code>ArrayIndexOutOfBoundsException</code>.',d:'it starts at index 1, so the first element never changes.'},
  miss:{a:'The enhanced for loop gives you a copy of each value, so the array never changes.',c:'With <code>&lt;=</code>, the last pass uses index <code>scores.length</code>, one past the end, and throws <code>ArrayIndexOutOfBoundsException</code>.',d:'Starting at 1 skips the first element, index 0.'},
  hint:'Look for the loop that writes through an index and visits exactly 0 to <code>length - 1</code>.'},
 B:{correct:'b',
  why:{a:'it starts at index <code>names.length</code>, one past the end, so the first pass throws <code>ArrayIndexOutOfBoundsException</code>.',b:'it reads every name once, in order, with no index to get wrong.',c:'a step of 2 prints only every second name.',d:'<code>i</code> never changes, so the loop prints the first name forever.'}}}},
code:{
 /* The index explorer, ported from main's runtime: every printed result is the real JDK result. */
 2:{goals:['first','last','write','oob'],
  init:function(){return {arr:[12,15,9,20,18],i:0,log:''};},
  render:function(x){var s=x.st,el=document.getElementById('temps-cells');if(!s||!el){return;}
   var h=s.arr.map(function(v,k){return '<li'+(k===s.i?' class="is-on"':'')+'><span class="v">'+v+'</span><span class="i">['+k+']</span>'+(k===s.i?'<span class="tag">i</span>':'')+'</li>';}).join('');
   if(el.innerHTML!==h){el.innerHTML=h;}
   document.getElementById('ix-val').textContent='i = '+s.i;
   var o=document.getElementById('out-ix');if(o.textContent!==s.log){o.textContent=s.log;}},
  act:function(x){var s=x.st,g=x.g,len=s.arr.length,msg;
   if(x.act==='dec'){s.i=Math.max(-1,s.i-1);return null;}
   if(x.act==='inc'){s.i=Math.min(len+1,s.i+1);return null;}
   var ok=s.i>=0&&s.i<len,oob='Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index '+s.i+' out of bounds for length '+len;
   if(x.act==='read'){s.log='temps['+s.i+']\n'+(ok?String(s.arr[s.i]):oob);
    if(ok&&s.i===0){g.first=1;}if(ok&&s.i===len-1){g.last=1;}
    msg=ok?x.C('temps['+s.i+']')+' is '+s.arr[s.i]+'.'+(s.i===len-1?' Index '+s.i+' is the last one: length minus one.':''):'Index '+s.i+' is outside 0 to '+(len-1)+', so the line compiles but throws when it runs.';}
   else{if(ok){s.arr[s.i]=30;}s.log='temps['+s.i+'] = 30;\n'+(ok?'temps is now {'+s.arr.join(', ')+'}':oob);
    if(ok){g.write=1;}msg=ok?'Element '+s.i+' now holds 30; the length is still '+len+'.':'Writing to index '+s.i+' throws too: the array cannot grow.';}
   if(!ok){g.oob=1;}
   return msg;}},
 /* Reverse.java holds the method only; the page's main (below, shown on the page in words) calls it on four examples. */
 4:{file:'Reverse.java',cls:'Reverse',mode:'methods',
  main:'int[] a = {1, 2, 3, 4, 5};\nreverse(a);\nSystem.out.println(Arrays.toString(a));\nint[] b = {7, 8};\nreverse(b);\nSystem.out.println(Arrays.toString(b));\nint[] c = {9};\nreverse(c);\nSystem.out.println(Arrays.toString(c));\nint[] d = {};\nreverse(d);\nSystem.out.println(Arrays.toString(d));\n',
  goals:['odd','even','edge'],check:function(x){var C=x.C,g=x.g;
  if(x.stage==='error'||x.stage==='limit'){return null;}
  var ms=(x.r1.compile.prog&&x.r1.compile.prog.methods)||[],m=ms.filter(function(k){return k.name==='reverse';})[0];
  if(!m||m.ret.base!=='void'||m.params.length!==1||x.J.tyName(m.params[0].type)!=='int[]'){g.odd=0;g.even=0;g.edge=0;return 'Keep the first line from the starter: '+C('static void reverse(int[] a)')+'.';}
  /* ALS-ARR-02: after the page's four examples the check also reverses arrays the page never shows (same lengths with
     other values, and other lengths), so a method that writes fixed answers per length does not pass. */
  var cases=[['odd',[1,2,3,4,5]],['even',[7,8]],['one',[9]],['empty',[]],['odd',[6,1,9,4,2],1],['odd',[3,1,2],1],['even',[4,9],1],['even',[2,4,6,8,10,12],1]],fb=[],edge=0,res={odd:1,even:1},pageOk=true,extraBad=false;
  cases.forEach(function(k){var label='{'+k[1].join(', ')+'}',want='{'+k[1].slice().reverse().join(', ')+'}',p=x.probe('reverse',[k[1]]),ok=false;
   if(!p){fb.push(label+' could not be run.');}
   else if(p.status==='exception'){fb.push(label+' threw '+C(p.err.type)+(p.err.type==='ArrayIndexOutOfBoundsException'?': an index reached past the last element. Check where '+C('right')+' starts.':'.'));}
   else if(p.status==='stopped'){fb.push('The run on '+label+' stopped: a loop never ends. Move both indexes on every pass.');}
   else{var got='{'+p.arrays[0].join(', ')+'}';ok=got===want;if(!ok){fb.push(label+' became '+got+', not '+want+'.');}}
   if(!ok){if(k[2]){extraBad=true;}else{pageOk=false;}}
   if(k[0]==='odd'||k[0]==='even'){if(!ok){res[k[0]]=0;}}else if(ok){edge++;}});
  g.odd=res.odd;g.even=res.even;g.edge=edge===2?1:0;
  if(g.odd&&g.even&&g.edge){return 'Every example is reversed in place, and the one-element and empty arrays pass without an exception.';}
  var same=fb.length>1&&fb[0].replace(/\{[\d, ]*\}/,'')===fb[1].replace(/\{[\d, ]*\}/,'');
  if(pageOk&&extraBad){return 'The four examples on the page are reversed, but the check also tries arrays the page does not show: '+fb[0]+' Reverse whatever array comes in, using its length, not answers for these examples.';}
  return fb.slice(0,same?1:2).join(' ');}}}
};
