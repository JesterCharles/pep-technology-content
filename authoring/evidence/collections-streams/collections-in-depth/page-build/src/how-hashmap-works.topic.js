/* how-hashmap-works: the guess, the Activity 2 and 3 choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   The add(Visit) checker below is carried over verbatim from the page before the re-author (main f74decd9).
   Port note, deliberate deviations (all in mapRun, the runner wrapper after the checker; the checker body is untouched):
   1. nf-edu-hm-04: before the checker reads the source, a local declared on its own line inside add from v.name()
      (String, var) or v.minutes() (int, Integer, var), never reassigned, redeclared or reused as a lambda parameter, is
      inlined into its later uses and its declaration line is blanked, so line numbers stay. Main called that form
      "not supported"; it now runs and is judged like the same code written on v.name() directly.
   2. nf-edu-hm-01 / CC1: a checker limit "expected ';'" that is a confirmed missing semicolon (the line before ends in
      ')' and the next line starts a statement) becomes an Error on the line that lacks it (still not assessed, no try;
      verdict wording in item 4); the engine shows "';' expected: add it at the end of line N".
      Every other "expected 'X'" limit fires on legal Java too (ArrayList::new, new ArrayList<Integer>(), 1 + ...,
      LinkedList), so it stays Not supported and is reworded to "it stopped reading here" so the engine does not show
      it as a compile error javac would not raise.
   3. Wording only: the "bounded Java subset" verdict line becomes a rewrite instruction, and the map names in the
      "Not yet" line are code-formatted (nf-sme-hash-04).
   4. L1-CC3 (nf-l1-edu-hm-01, nf-l1-sme-hash-01, nf-l1-edu-hm-02), wording and problem line only, verdicts unchanged:
      the confirmed missing ';' of item 2 reads "It would not compile: line N needs a ; at the end" with the status
      "Did not compile: nothing ran"; the "write each line on v.name() and v.minutes() directly" advice is kept only for
      the local-declaration limit, whose problem moves from line 1 to the first local declaration the checker's test
      matches; the "it stopped reading here" limit reads "Not run: the editor stopped reading line N. Check its
      brackets, ..."; every other limit reads "This editor can't run that form; rewrite it the way the examples on the
      left do."
   5. nf-l2-sme-hm-01 (loop 3): mapRun blanks comment text (keeping newlines, so line numbers hold) before mapCheck and
      localLine, as goalsFrom already does, so a commented-out local declaration no longer trips the local-declaration
      limit; a real local the wrapper does not inline still does, on its own declaration line.
   E7 before/after: notes/new-flow-sweep/collections-streams/e7-logs/how-hashmap-works.ported-l1*.txt, .ported-l2*.txt and .ported-l3*.txt. */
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

/* Runner wrapper (see the port note at the top). */
function inlineLocals(src){
  var ls=String(src).split('\n'),open=String(src).indexOf('{'),at=0,TAKEN={count:1,total:1,times:1,v:1,visits:1,add:1};
  for(var k=0;k<ls.length;k++){
    var start=at;at+=ls[k].length+1;
    var m=/^\s*(?:final\s+)?(String|int|Integer|var)\s+([A-Za-z_$][\w$]*)\s*=\s*v\s*\.\s*(name|minutes)\s*\(\s*\)\s*;\s*(?:\/\/.*)?$/.exec(ls[k]);
    if(!m||open<0||start<open||TAKEN[m[2]])continue;
    if(m[3]==='name'?!/^(String|var)$/.test(m[1]):!/^(int|Integer|var)$/.test(m[1]))continue;
    var id=m[2].replace(/\$/g,'\\$'),use='(^|[^\\w$.])'+id+'(?![\\w$])',
        rest=ls.slice(k+1).join('\n').replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'');
    /* reassigned, redeclared or reused as a lambda parameter: leave it to the checker, which calls it not supported */
    if(new RegExp(use+'\\s*(=(?!=)|\\+=|-=|\\+\\+|--|->)').test(rest)||new RegExp('(\\+\\+|--)\\s*'+id+'(?![\\w$])').test(rest)||
       new RegExp('\\([^()]*'+use+'[^()]*\\)\\s*->').test(rest)||new RegExp('[\\w$>\\]]\\s+'+id+'(?![\\w$])').test(rest))continue;
    ls[k]='';var re=new RegExp(use,'g'),call='v.'+m[3]+'()';
    for(var j=k+1;j<ls.length;j++)ls[j]=ls[j].replace(re,function(x,pre){return pre+call;});}
  return ls.join('\n');}
/* The checker's "expected 'X'" limit also fires on legal Java it cannot read (ArrayList::new, 1 + count..., LinkedList),
   so only a confirmed missing semicolon becomes an Error: the statement before line N ends in ')' and line N starts a
   new statement. javac reports it at the end of that earlier line, so the problem moves there. Every other
   "expected 'X'" stays Not supported, reworded so it is not shown as a compile error the real compiler might not raise. */
function semicolonLine(src,n){var T=edLex(src),k=0;while(k<T.length&&T[k].line<n)k++;
  if(k<1||k>=T.length||T[k].line!==n||T[k-1].v!==')'||!/^([A-Za-z_$][\w$]*|\})$/.test(T[k].v))return 0;return T[k-1].line;}
/* The checker raises its local-declaration limit before it reads a token, so at line 1: the first line, after the
   method's opening brace, that its own test matches (L1-CC3). Inlined locals are blank lines by now, so they never match. */
function localLine(code){var re=/\b(?:String|Integer|Visit|Object|List(?:\s*<[^>]+>)?|Map(?:\s*<[^>]+>)?|var)\s+[A-Za-z_$][\w$]*\s*=/g,open=code.indexOf('{'),m,first=null;
  while((m=re.exec(code))){if(first===null)first=m.index;if(m.index>open){first=m.index;break;}}
  return first===null?0:code.slice(0,first).split('\n').length;}
/* port deviation 5 (nf-l2-sme-hm-01): comment text is blanked, newlines kept, before mapCheck and localLine */
function mapRun(src){var code=inlineLocals(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,function(c){return c.replace(/[^\n]/g,' ');}),r=mapCheck(code),p=(r.problems||[])[0],L,form='';
  /* string edit (L1-CC3 4): a confirmed missing ';' in plain words */
  if(r.unsupported&&p&&/^not supported in this practice editor: expected ';'$/.test(p.msg)&&(L=semicolonLine(code,p.line)))
    r={problems:[{kind:'error',file:p.file,line:L,msg:"error: expected ';'"}],status:'Did not compile: nothing ran',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'It would not compile: line '+L+' needs a `;` at the end. Fix that line, then run again.'}]};
  else if(r.unsupported&&p&&/^not supported in this practice editor: expected '/.test(p.msg)){
    r.problems=[{kind:'limit',file:p.file,line:p.line,msg:'not supported in this practice editor: it stopped reading here'}];form='stop';}
  else if(r.unsupported&&p&&/^not supported in this practice editor: local declarations /.test(p.msg)){
    form='local';if((L=localLine(code)))r.problems=[{kind:p.kind,file:p.file,line:L,msg:p.msg}];}
  /* string edits (L1-CC3 1-3): the v.name()/v.minutes() advice only for the local-declaration limit */
  if(r.unsupported)
    r.msg=[{c:'verdict info',s:form==='local'?'Not assessed. This editor can’t run that form: write each line on `v.name()` and `v.minutes()` directly. Read the Not supported problem under the editor.':
      form==='stop'?'Not run: the editor stopped reading line '+p.line+'. Check its brackets, or write it the way the examples on the left do, for example `new ArrayList<>()` with nothing inside `<>`.':
      'Not assessed. This editor can’t run that form; rewrite it the way the examples on the left do. Read the Not supported problem under the editor.'}];
  if(r.msg&&r.msg[0]&&/^Not yet: /.test(r.msg[0].s))
    r.msg[0].s=r.msg[0].s.replace(/^Not yet: (.*?) (differs?) from/,function(x,names,verb){return 'Not yet: '+names.split(', ').map(function(n){return '`'+n+'`';}).join(', ')+' '+verb+' from';});
  return r;}

var TOPIC=(function(){
/* a map's printed line counts only when it has no "   target" tail (nf-sme-hash-01: the old greedy match swallowed the tail) */
function line(src,name){var re=new RegExp('^'+name+' = (\\{[^\\n]*?\\})(   target .*)?$','m'),m=re.exec(src||'');return m&&!m[2]?m[1]:null;}
return {
guess:{correct:'r12',
 why:{
 r12:'The two <code>new String("ana")</code> calls make separate objects, but <code>equals</code> says they are equal, and equal strings have equal hash codes. So the second <code>put</code> finds the first key in its bucket and replaces its value: one entry, and <code>get("ana")</code> returns <code>2</code>.',
 r21:'A <code>HashMap</code> compares keys with <code>equals</code>, not by asking whether they are the same object. The second key equals the first, so no second entry is added.',
 r22:'The second <code>put</code> replaces the value under the equal key instead of adding an entry, so the size stays <code>1</code>.',
 r11:'<code>put</code> on a key that is already there replaces the old value; it does not keep the first one.'}},
choice:{
 2:{correct:'nul',
  why:{
  nul:'The new <code>Seat</code> has the same hash code, so <code>get</code> looks in the right bucket. But <code>Seat</code> keeps <code>Object</code>’s <code>equals</code>, which is true only for the very same object, so no stored key matches and <code>get</code> returns <code>null</code>.',
  lena:'An equal hash code only picks the bucket. Inside it, <code>equals</code> must match the stored key, and <code>Object</code>’s <code>equals</code> compares identity: two <code>new</code> seats are different objects.',
  ex:'A lookup that finds no equal key returns <code>null</code>; it never throws.',
  key:'<code>get</code> returns the value stored under a key, never the key itself.'},
  nudge:{lena:'The hash code picks the bucket. Which method must then match the stored key, and does <code>Seat</code> override it?',ex:'Does <code>get</code> ever throw just because no stored key matches?',key:'Does <code>get</code> return the key, or the value stored under it?'}},
 3:{correct:'b64',
  why:{
  b64:'Capacity 32 × load factor 0.75 is 24, and 25 entries exceed it, so adding the 25th rehashed the map into about twice as many buckets: 64.',
  b32:'The map does not wait for one entry per bucket. 25 entries already exceed 32 × 0.75 = 24, so it has grown.',
  b48:'A rehash does not add half again: it moves the entries into about twice as many buckets.',
  b128:'Each rehash about doubles the buckets, and 25 entries passed the threshold only once, so the map grew once, from 32.'},
  nudge:{b32:'Use the Threshold row: do 25 entries go past it for a capacity of 32?',b48:'How much bigger does the sentence under the table say a rehash makes the map?',b128:'How many times have 25 entries passed a threshold, and how much does each rehash grow the map?'}}},
code:{
 4:{file:'Visits.java',cls:'Visits',goals:['count','total','times'],limit:2,
  runner:function(src){return mapRun(src);},
  goalsFrom:function(r,g,src){var out=r.output||'',code=inlineLocals(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'');
   function ok(m){var v=line(out,m);return !!v&&!r.unassessed&&!r.unsupported;}
   g.count=ok('count')&&/\bcount\s*\.\s*put\s*\([^;]*getOrDefault/.test(code)?1:0;
   g.total=ok('total')&&/\btotal\s*\.\s*merge\s*\(/.test(code)?1:0;
   g.times=ok('times')&&/\btimes\s*\.\s*computeIfAbsent\s*\(/.test(code)?1:0;}}}
};
})();
