var TOPIC={
acts:['context','explore','missing','count'],
predict:{correct:'a',
 why:{
 a:'The second <code>put</code> replaces the value for <code>"apple"</code>, and <code>get</code> returns <code>null</code> for <code>"pear"</code>, which was never stored.',
 b:'A map keeps one value per key, so the second <code>put</code> replaced 3 with 5.',
 c:'<code>put</code> does not add to the old value; it replaces it.',
 d:'<code>get</code> returns <code>null</code>, not 0, for a missing key; there is no default unless you ask for one with <code>getOrDefault</code>.'}},
/* Main's multiple-choice check (Activity 4 on main), without the confidence step: one retry as a second question, then reveal. */
mcq:{3:{A:{correct:'b',
  why:{a:'<code>get</code> returns <code>null</code>, and assigning <code>null</code> to an <code>int</code> unboxes it: <code>NullPointerException</code>.',b:'the key is missing, so the fallback 0 is returned and stored in <code>n</code>.',c:'<code>get</code> returns <code>null</code>, and the addition unboxes it: <code>NullPointerException</code>.',d:'no exception, but <code>n</code> holds <code>null</code>, not 0, and the surprise moves to wherever <code>n</code> is used next.'},
  miss:{a:'Assigning the <code>null</code> from <code>get</code> to an <code>int</code> unboxes it and throws <code>NullPointerException</code>.',c:'The <code>+ 0</code> still unboxes the <code>null</code> from <code>get</code> first, so it throws <code>NullPointerException</code>.',d:'This avoids the exception, but <code>n</code> is <code>null</code>, not 0.'},
  hint:'Look for the lookup that lets you say what a missing key should mean.'},
 B:{correct:'b',
  why:{a:'it prints <code>null</code> when kiwi is missing, not the words <code>no kiwi</code>.',b:'<code>containsKey</code> picks the branch, so <code>get</code> runs only when the key is stored.',c:'comparing the <code>null</code> from <code>get</code> with 0 unboxes it and throws <code>NullPointerException</code>.',d:'it prints 0 for a missing kiwi, which is safe but not the words the task asks for.'}}}},
code:{
 /* The map explorer, ported from main's runtime: every printed result, map order and exception matches a real JDK run. */
 2:{goals:['put','replace','missing','safe'],
  init:function(){return {e:[{k:'apple',v:3}],v:5,log:''};},
  render:function(x){var s=x.st,dl=document.getElementById('map-pairs');if(!s||!dl||!s.e){return;}
   var m={k:'map',e:s.e},h=x.J.hashOrder(m).map(function(p){return '<dt>"'+x.esc(p.k)+'"</dt><dd>'+p.v+'</dd>';}).join('');
   if(dl.innerHTML!==h){dl.innerHTML=h;}
   document.getElementById('map-size').textContent='size() is '+s.e.length+'. Printed: '+x.J.show(m);
   document.getElementById('map-v').textContent=String(s.v);
   var o=document.getElementById('out-mp');if(o.textContent!==s.log){o.textContent=s.log;}},
  act:function(x){var s=x.st,g=x.g,C=x.C,r=document.querySelector('input[name="map-key"]:checked'),key=r?r.value:'apple',hit=null,call,res,msg;
   if(x.act==='dec'){s.v=Math.max(0,s.v-1);return null;}
   if(x.act==='inc'){s.v=Math.min(9,s.v+1);return null;}
   s.e.forEach(function(p){if(p.k===key){hit=p;}});
   var K=C('"'+key+'"');
   if(x.act==='put'){call='stock.put("'+key+'", '+s.v+')';
    if(hit){res=String(hit.v);msg=K+' was already a key, so '+C('put')+' replaced '+hit.v+' with '+s.v+' and returned the old value.';hit.v=s.v;g.replace=1;}
    else{s.e.push({k:key,v:s.v});res='null';msg=K+' is a new key, so '+C('put')+' stored the pair and returned '+C('null')+'.';g.put=1;}}
   else if(x.act==='get'){call='stock.get("'+key+'")';res=hit?String(hit.v):'null';
    msg=hit?K+' maps to '+hit.v+'.':K+' is not a key, so '+C('get')+' returns '+C('null')+'. Storing that '+C('null')+' in an '+C('int')+' would throw '+C('NullPointerException')+'.';if(!hit){g.missing=1;}}
   else if(x.act==='contains'){call='stock.containsKey("'+key+'")';res=hit?'true':'false';
    msg=hit?K+' is a key.':K+' is not a key: a safe yes-or-no answer, with no '+C('null')+' involved.';if(!hit){g.safe=1;}}
   else{call='stock.getOrDefault("'+key+'", 0)';res=hit?String(hit.v):'0';
    msg=hit?K+' is a key, so its value '+hit.v+' comes back.':K+' is not a key, so the fallback 0 comes back instead of '+C('null')+'.';if(!hit){g.safe=1;}}
   s.log=call+'\n'+res;
   return msg;}},
 /* WordCount.java holds the method only; the page's main (described on the page) calls it on the three examples. */
 4:{file:'WordCount.java',cls:'WordCount',mode:'methods',
  main:'String[] a = {"red", "blue", "red"};\nSystem.out.println(countWords(a));\nString[] b = {"to", "be", "or", "not", "to", "be"};\nSystem.out.println(countWords(b));\nString[] c = {};\nSystem.out.println(countWords(c));\n',
  goals:['repeat','many','empty'],check:function(x){var C=x.C,g=x.g;
  if(x.stage==='error'||x.stage==='limit'){return null;}
  var ms=(x.r1.compile.prog&&x.r1.compile.prog.methods)||[],m=ms.filter(function(k){return k.name==='countWords';})[0];
  if(!m||x.J.tyName(m.ret)!=='Map<String, Integer>'||m.params.length!==1||x.J.tyName(m.params[0].type)!=='String[]'){g.repeat=0;g.many=0;g.empty=0;return 'Keep the first line from the starter: '+C('static Map<String, Integer> countWords(String[] words)')+'.';}
  /* ALS-HMP-02: after the page's three examples the check also counts word arrays the page never shows (expected maps
     printed by a JDK 25.0.5 HashMap), so a method that stores fixed answers per array length does not pass. */
  var cases=[['repeat',['red','blue','red'],'{red=2, blue=1}'],['many',['to','be','or','not','to','be'],'{not=1, be=2, or=1, to=2}'],['empty',[],'{}'],
   ['repeat',['cat','dog','cat'],'{cat=2, dog=1}',1],['repeat',['a','a','a'],'{a=3}',1],['many',['a','b','a','c','b','a'],'{a=3, b=2, c=1}',1],['many',['x','y'],'{x=1, y=1}',1]],fb=[],npe=false,res={repeat:1,many:1,empty:1},pageOk=true,extraBad=false;
  cases.forEach(function(k){var label=C('countWords({'+k[1].map(function(w){return '"'+w+'"';}).join(', ')+'})'),arr=x.J.newArray({base:'String'},0),p,ok=false;
   arr.a=k[1].slice();p=x.probe('countWords',[arr]);
   if(!p){fb.push(label+' could not be run.');}
   else if(p.status==='exception'){if(p.err.type==='NullPointerException'){npe=true;}else{fb.push(label+' threw '+C(p.err.type)+'.');}}
   else if(p.status==='stopped'||p.status==='problem'){fb.push('The run on '+label+' stopped: '+x.esc(p.err&&p.err.msg||'a loop may never end')+'.');}
   else{ok=p.value===k[2];if(!ok){fb.push(label+' returned '+C(String(p.value))+', not '+C(k[2])+'.'+(/^\{\w+=1(, \w+=1)*\}$/.test(p.value)?' Every word got 1: add one to the count already stored instead.':''));}}
   if(!ok){res[k[0]]=0;if(k[3]){extraBad=true;}else{pageOk=false;}}});
  g.repeat=res.repeat;g.many=res.many;g.empty=res.empty;
  if(npe){return 'The run threw '+C('NullPointerException')+': the first time a word appears, '+C('get')+' returns '+C('null')+', and adding 1 to it unboxes that '+C('null')+'. Treat a word that is not stored yet as a count of 0.';}
  if(g.repeat&&g.many&&g.empty){return 'Every word is counted, including the first time it appears, and the empty array gives an empty map.';}
  if(pageOk&&extraBad&&fb.length){return 'The three examples on the page are counted, but the check also counts word arrays the page does not show: '+fb[0]+' Count whatever words come in, not answers for these examples.';}
  return fb.slice(0,2).join(' ');}}}
};
