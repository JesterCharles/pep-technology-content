/* how-hashmap-works: the guess, the Activity 2 and 3 choice checks, and the Activity 4 editor.
   The add(Visit) checker below is carried over verbatim from the page before the re-author (main f74decd9), so its E7 verdicts are unchanged. */
/* tokenizer shared by the bounded checkers: identifiers, numbers, strings, two-char operators, single symbols; line numbers kept */
function edLex(src){var t=[],re=/[ \t\r]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|==|!=|<=|>=|&&|\|\||\+\+|\+=|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}

/* HashMap practice editor: a bounded checker for the method add(Visit v), run on six visible visits. It accepts put,
   getOrDefault, merge (Integer::sum or a two-argument lambda), computeIfAbsent with new ArrayList<>(), and get(...).add,
   then prints the three maps in the order a real HashMap of String keys iterates them. */
var MAP_STARTER='static void add(Visit v) {\n    // 1. count: one more visit for v.name(), using getOrDefault\n    // 2. total: add v.minutes() for v.name(), using merge\n    // 3. times: append v.minutes() to v.name()\'s list, using computeIfAbsent\n}';
var MAP_VISITS=[['ana',30],['ben',15],['ana',45],['cy',20],['ben',25],['ana',10]];
var MAP_NEED={count:'getOrDefault',total:'merge',times:'computeIfAbsent'};
function mapCheck(src){
  var Tk=edLex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?Tk[i].line:(Tk.length?Tk[Tk.length-1].line:1);}
  function Lim(m){var e=new Error(m);e.limit=true;e.line=ln();return e;}
  function Err(m){var e=new Error(m);e.line=ln();return e;}
  function eat(v){if(pk()===v){i++;return;}throw Lim("expected '"+v+"'");}
  function eatAll(ws){ws.forEach(function(w){eat(w);});}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw Lim('expected an identifier');i++;return v;}
  var JAVA_WORD={true:1,false:1,null:1,class:1,interface:1,record:1,enum:1,extends:1,super:1,new:1,this:1,return:1,if:1,else:1,for:1,while:1,do:1,switch:1,case:1,default:1,break:1,continue:1,try:1,catch:1,finally:1,throw:1,throws:1,public:1,private:1,protected:1,static:1,final:1,abstract:1,void:1,boolean:1,byte:1,short:1,int:1,long:1,float:1,double:1,char:1,var:1,instanceof:1,package:1,import:1,assert:1,goto:1,const:1,synchronized:1,native:1,transient:1,volatile:1,strictfp:1,_:1};
  var MAPS=['count','total','times'];
  function unknownVar(v,next,known){if(!known&&/^[A-Za-z_$][\w$]*$/.test(v)&&!JAVA_WORD[v]&&next!=='.'&&next!=='(')throw Err('cannot find symbol: variable '+v);throw Lim('this Java form is not supported in this practice editor');}
  function mapName(){var m=pk(),next=pk(1);if(MAPS.indexOf(m)<0){if(next==='.'&&['put','merge','getOrDefault','computeIfAbsent','get'].indexOf(pk(2))<0)throw Lim('this practice editor runs put, getOrDefault, merge, computeIfAbsent and get(...).add on the three maps');unknownVar(m,next,m==='v'||m==='visits'||next!=='=');}i++;return m;}
  function key(){eatAll(['v','.','name','(',')']);}
  function val(){if(/^\d+$/.test(pk())){var n=Number(pk());i++;return {k:'int',v:n};}eatAll(['v','.','minutes','(',')']);return {k:'min'};}
  function comb(){if(pk()==='Integer'){eatAll(['Integer','::']);var f=ident();if(f!=='sum'&&f!=='max'&&f!=='min')throw Lim('use Integer::sum or a lambda (a, b) -> a + b');return f;}
    eat('(');var a=ident();eat(',');var b=ident();eat(')');eat('->');var x=ident();
    if(pk()==='+'){i++;var y=ident();if(x!==a&&x!==b)unknownVar(x,'+',x==='v'||x==='visits'||MAPS.indexOf(x)>=0);if(y!==a&&y!==b)unknownVar(y,pk(),y==='v'||y==='visits'||MAPS.indexOf(y)>=0);if([x,y].sort().join()!==[a,b].sort().join())throw Lim('use the two lambda parameters in the combiner');return 'sum';}
    if(x===b)return 'second';if(x===a)return 'first';unknownVar(x,pk(),x==='v'||x==='visits'||MAPS.indexOf(x)>=0);}
  function stmt(){var line=ln(),m=mapName();eat('.');var op=ident(),s={m:m,line:line};
    if(op==='put'){eat('(');key();eat(',');
      if(pk()===m&&pk(1)==='.'&&pk(2)==='getOrDefault'){i+=3;eat('(');key();eat(',');var d=val();eat(')');var plus=null;if(pk()==='+'){i++;plus=val();}eat(')');eat(';');s.k='gd';s.def=d;s.plus=plus;return s;}
      if(pk()===m&&pk(1)==='.'&&pk(2)==='get'){i+=3;eat('(');key();eat(')');var p2=null;if(pk()==='+'){i++;p2=val();}eat(')');eat(';');s.k='getput';s.plus=p2;return s;}
      s.k='put';s.v=val();eat(')');eat(';');return s;}
    if(op==='merge'){eat('(');key();eat(',');s.v=val();eat(',');s.f=comb();eat(')');eat(';');s.k='merge';return s;}
    if(op==='computeIfAbsent'){eat('(');key();eat(',');ident();eat('->');eatAll(['new','ArrayList','<','>','(',')',')','.','add','(']);s.v=val();eat(')');eat(';');s.k='cia';return s;}
    if(op==='get'){eat('(');key();eat(')');eat('.');if(pk()!=='add')throw Lim('this practice editor runs put, getOrDefault, merge, computeIfAbsent and get(...).add');eatAll(['add','(']);s.v=val();eat(')');eat(';');s.k='getadd';return s;}
    throw Lim('this practice editor runs put, getOrDefault, merge, computeIfAbsent and get(...).add');}
  var body=[];
  try{
    if(/\b(?:String|Integer|Visit|Object|List(?:\s*<[^>]+>)?|Map(?:\s*<[^>]+>)?|var)\s+[A-Za-z_$][\w$]*\s*=/.test(src))throw Lim('local declarations are legal Java but are not supported in this practice editor');
    while(pk()==='public'||pk()==='private')i++;
    eatAll(['static','void']);if(ident()!=='add')throw Lim('write the method add');eatAll(['(','Visit','v',')','{']);
    while(pk()!=='}'){if(i>=Tk.length)throw Err("'}' expected");body.push(stmt());}
    eat('}');if(i<Tk.length)throw Lim('only the method add belongs here');
  }catch(e){if(!(e instanceof Error))throw e;
    if(!e.limit)return {problems:[{kind:'error',file:'Visits.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};
    return {problems:[{kind:'limit',file:'Visits.java',line:e.line,msg:'not supported in this practice editor: '+e.message}],status:'1 problem: outside what this practice editor runs',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded Java subset. Read the Not supported problem under the editor.'}]};}
  /* type checks the compiler would make: times holds lists, count and total hold integers */
  var probs=[];
  body.forEach(function(s){
    if(s.m==='times'&&(s.k==='gd'||s.k==='put'||s.k==='merge'||s.k==='getput'))probs.push({kind:'error',file:'Visits.java',line:s.line,msg:'error: incompatible types: int cannot be converted to List<Integer>'});
    if(s.m!=='times'&&(s.k==='cia'||s.k==='getadd'))probs.push({kind:'error',file:'Visits.java',line:s.line,msg:'error: cannot find symbol: method add(int) in Integer'});});
  if(probs.length)return {problems:probs,status:'Compiler diagnostic: not assessed',output:null,unassessed:true,msg:[{c:'verdict info',s:'Not assessed: fix the compiler diagnostic shown under the editor, then run again.'},{s:'`count` and `total` map a name to an `Integer`; `times` maps a name to a `List<Integer>`.'}]};
  /* run */
  function shash(x){var h=0;for(var k=0;k<x.length;k++)h=(Math.imul(31,h)+x.charCodeAt(k))|0;return h;}
  function order(keys){return keys.map(function(k,ix){var h=shash(k);h=h^(h>>>16);return {k:k,b:h&15,ix:ix};}).sort(function(a,b){return a.b-b.b||a.ix-b.ix;}).map(function(x){return x.k;});}
  var M={count:{keys:[],v:{}},total:{keys:[],v:{}},times:{keys:[],v:{}}},err=null;
  function has(m,k){return Object.prototype.hasOwnProperty.call(M[m].v,k);}
  function set(m,k,x){if(!has(m,k))M[m].keys.push(k);M[m].v[k]=x;}
  function num(v,mins){return v.k==='int'?v.v:mins;}
  try{MAP_VISITS.forEach(function(vis){var name=vis[0],mins=vis[1];
    body.forEach(function(s){var m=s.m;
      if(s.k==='put')set(m,name,num(s.v,mins));
      else if(s.k==='gd'){var base=has(m,name)?M[m].v[name]:num(s.def,mins);set(m,name,base+(s.plus?num(s.plus,mins):0));}
      else if(s.k==='getput'){if(!has(m,name)){var e=new Error('NullPointerException');e.npe=true;throw e;}set(m,name,M[m].v[name]+(s.plus?num(s.plus,mins):0));}
      else if(s.k==='merge'){var x=num(s.v,mins);if(!has(m,name))set(m,name,x);else{var o=M[m].v[name];set(m,name,s.f==='sum'?o+x:s.f==='max'?Math.max(o,x):s.f==='min'?Math.min(o,x):s.f==='second'?x:o);}}
      else if(s.k==='cia'){if(!has(m,name))set(m,name,[]);M[m].v[name].push(num(s.v,mins));}
      else if(s.k==='getadd'){if(!has(m,name)){var e2=new Error('NullPointerException');e2.npe=true;throw e2;}M[m].v[name].push(num(s.v,mins));}});});
  }catch(e){if(!e.npe)throw e;err=e;}
  function show(m){return '{'+order(M[m].keys).map(function(k){var x=M[m].v[k];return k+'='+(Array.isArray(x)?'['+x.join(', ')+']':x);}).join(', ')+'}';}
  function target(vals){return '{'+order(['ana','ben','cy']).map(function(k){return k+'='+vals[k];}).join(', ')+'}';}
  var want={count:target({ana:3,ben:2,cy:1}),total:target({ana:85,ben:40,cy:20}),times:target({ana:'[30, 45, 10]',ben:'[15, 25]',cy:'[20]'})};
  if(err)return {problems:[],status:'Ran: stopped with NullPointerException',output:'Exception in thread "main" java.lang.NullPointerException',
    msg:[{c:'verdict no',s:'It throws `NullPointerException` on the first visit.'},{s:'`get` returns `null` for a name that is not in the map yet; `getOrDefault`, `merge` and `computeIfAbsent` each handle that first time.'}]};
  var got={count:show('count'),total:show('total'),times:show('times')},lines=[],bad=[];
  MAPS.forEach(function(m){var ok=got[m]===want[m];lines.push(m+' = '+got[m]+(ok?'':'   target '+want[m]));if(!ok)bad.push(m);});
  var used={};body.forEach(function(s){var op={gd:'getOrDefault',merge:'merge',cia:'computeIfAbsent'}[s.k];if(op)(used[s.m]=used[s.m]||{})[op]=true;});
  var wrongTool=MAPS.filter(function(m){return bad.indexOf(m)<0&&!(used[m]&&used[m][MAP_NEED[m]]);});
  var out=lines.join('\n');
  if(bad.length)return {problems:[],status:'Ran: '+bad.length+' of 3 maps differ from the target',output:out,
    msg:[{c:'verdict no',s:'Not yet: '+bad.join(', ')+(bad.length>1?' differ':' differs')+' from the target.'},{s:bad.indexOf('count')>=0?'`count` needs one more for each visit: start from 0 the first time.':bad.indexOf('total')>=0?'`total` must add each visit\'s minutes to what is already stored.':'Each name\'s list must collect every visit\'s minutes, in order.'}]};
  if(wrongTool.length)return {problems:[],status:'Ran: every map matches, but not with the named methods',output:out,
    msg:[{c:'verdict no',s:'Every map matches, but '+wrongTool.map(function(m){return '`'+m+'` must use `'+MAP_NEED[m]+'`';}).join(' and ')+'.'},{s:'This activity practises each of the three methods once.'}]};
  return {problems:[],status:'Ran: all three maps match their targets',output:out,ok:true,msg:[{c:'verdict info',s:'All three maps match their targets.'}],done:'getOrDefault counted, merge totalled and computeIfAbsent grouped, each in one line.'};}

var TOPIC=(function(){
function line(src,name){var re=new RegExp('^'+name+' = (\{[^\n]*\})$','m'),m=re.exec(src||'');return m?m[1]:null;}
return {
guess:{correct:'r21',
 why:{
 r21:'Both keys land in the same bucket, because their hash codes are equal. Inside it, <code>equals</code> finds <code>"Aa"</code> and <code>"BB"</code> different, so both entries stay: size <code>2</code>, and <code>"Aa"</code> still maps to <code>1</code>.',
 r12:'Equal hash codes do not make keys equal. <code>"BB"</code> does not replace <code>"Aa"</code>; it is added beside it in the same bucket.',
 r22:'<code>get("Aa")</code> finds the key equal to <code>"Aa"</code> inside the bucket, and its value is <code>1</code>.',
 ex:'Collisions are normal. A <code>HashMap</code> keeps colliding keys in the same bucket and tells them apart with <code>equals</code>.'}},
choice:{
 2:{correct:'lena',
  why:{
  lena:'A record gets <code>equals</code> and <code>hashCode</code> from its components. The new <code>Seat("B", 4)</code> has the same hash code, so it reaches the same bucket, and <code>equals</code> matches the stored key.',
  nul:'That is what a class without its own <code>equals</code> and <code>hashCode</code> would give: two separate objects would not be equal. A record defines both from its components.',
  ex:'A lookup never throws for a missing key; it returns <code>null</code>. And here the key is found.',
  key:'<code>get</code> returns the value stored under the key, not the key itself.'},
  nudge:{nul:'Look at the Room example on the left: what does a record get from its components?',ex:'What does get do when a key is missing, and is this key missing?',key:'Does get return the key or the value stored under it?'}},
 3:{correct:'e25',
  why:{
  e25:'Capacity 32 × load factor 0.75 = 24. The map rehashes when the number of entries exceeds 24, so on the 25th entry, assuming the hash codes spread well.',
  e24:'At 24 entries the map is exactly at capacity × load factor. It rehashes only once the count exceeds that, on the next entry.',
  e32:'The map does not wait until it holds one entry per bucket. The load factor of 0.75 makes it rehash earlier, past 24 entries.',
  e33:'That would be past a full table. The load factor 0.75 sets the threshold at 32 × 0.75 = 24 entries.'},
  nudge:{e24:'The rule says the count must exceed capacity × load factor. Is 24 more than 24?',e32:'Multiply the capacity by the load factor first.',e33:'Multiply the capacity by the load factor first.'}}},
code:{
 4:{file:'Visits.java',cls:'Visits',goals:['count','total','times'],limit:3,
  runner:function(src){return mapCheck(src);},
  goalsFrom:function(r,g,src){var out=r.output||'',code=String(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'');
   function ok(m){var v=line(out,m);return !!v&&out.indexOf(m+' = '+v+'   target')<0&&!r.unassessed&&!r.unsupported;}
   g.count=ok('count')&&/\bcount\s*\.\s*put\s*\([^;]*getOrDefault/.test(code)?1:0;
   g.total=ok('total')&&/\btotal\s*\.\s*merge\s*\(/.test(code)?1:0;
   g.times=ok('times')&&/\btimes\s*\.\s*computeIfAbsent\s*\(/.test(code)?1:0;}}}
};
})();
