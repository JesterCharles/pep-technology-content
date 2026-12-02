/* sorting-with-comparator: the guess, the Activity 2 choice check, the Activity 3 PepJava editor, and the Activity 4 editor.
   The players.sort checker inside SORTCHECK is carried over verbatim from the page before the re-author (main f74decd9);
   the runner below it repeats that page's run decisions without its page plumbing, so its E7 verdicts are unchanged. */
var SORTCHECK=(function(){
/* Java practice editor: a bounded parser for one players.sort statement, applied to two visible lists */
var LISTS=[{label:'List 1',start:[['ben',80],['dee',95],['ana',80],['cy',70]],goal:[['dee',95],['ana',80],['ben',80],['cy',70]]},
           {label:'List 2',start:[['zed',90],['al',60],['bo',90],['cy',60]],goal:[['bo',90],['zed',90],['al',60],['cy',60]]}];
var STARTER='// record Player(String name, int score) { }\n// List 1: ben 80, dee 95, ana 80, cy 70\n// List 2: zed 90, al 60, bo 90, cy 60\n// Target: highest score first, ties by name A to Z\nplayers.sort(Comparator.comparing(Player::score));';
var KNOWN_STATIC=['comparing','comparingInt','comparingLong','comparingDouble','naturalOrder','reverseOrder','nullsFirst','nullsLast'];
var KNOWN_CHAIN=['reversed','thenComparing','thenComparingInt','thenComparingLong','thenComparingDouble','compare','equals'];
function Problem(kind,msg,pos){this.kind=kind;this.msg=msg;this.pos=pos;}
/* comparator combinators: each returns a new function, so chained calls never share a mutable variable */
function flip(f){return function(a,b){return -f(a,b);};}
function then(f,g){return function(a,b){var r=f(a,b);return r!==0?r:g(a,b);};}
function lex(src){var t=[],re=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|.)/g,m;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],p:m.index});}return t;}
function parse(src){var Tk=lex(src),i=0,info={k1:null,k2:null,r:'none',k2rev:false};
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function at(){return Tk[i]?Tk[i].p:src.length;}
  function eat(v,kind){if(pk()===v){i++;return;}throw new Problem(kind||'error',"error: '"+v+"' expected",at());}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw new Problem('error','error: <identifier> expected',at());i++;return v;}
  function cmpStr(a,b){return a<b?-1:a>b?1:0;}
  function key(){var p0=at(),name,implicit=false,form='method reference';
    if(pk()==='Player'&&pk(1)==='::'){i+=2;name=ident();}
    else if(pk()==='('&&pk(1)==='Player'){form='lambda expression';i+=2;var tv=ident();eat(')');eat('->');if(pk()!==tv)throw new Problem('limit','not supported in this practice editor: the typed lambda body must call a Player accessor on '+tv,at());i++;eat('.');name=ident();eat('(');eat(')');}
    else if(/^[a-z_$][\w$]*$/.test(pk())&&pk(1)==='->'){form='lambda expression';implicit=true;var v=ident();i++;if(pk()!==v)throw new Problem('limit','not supported in this practice editor: a lambda here must be '+v+' -> '+v+'.score() or '+v+' -> '+v+'.name()',at());i++;eat('.');name=ident();eat('(');eat(')');}
    else throw new Problem('limit','not supported in this practice editor: use Player::score, (Player p) -> p.score(), or p -> p.score()',p0);
    if(name!=='score'&&name!=='name')throw new Problem('error','error: cannot find symbol: method '+name+'() in record Player',p0);
    return {name:name,implicit:implicit,form:form};}
  function order(){var p0=at();if(pk()!=='Comparator')throw new Problem('limit','not supported in this practice editor: the second argument must be Comparator.reverseOrder() or Comparator.naturalOrder()',p0);
    i++;eat('.');var m=ident();eat('(');eat(')');if(m==='reverseOrder')return -1;if(m==='naturalOrder')return 1;
    throw new Problem('limit','not supported in this practice editor: Comparator.'+m+'() as a key order',p0);}
  function byKey(k){return k==='score'?function(a,b){return a[1]-b[1];}:function(a,b){return cmpStr(a[0],b[0]);};}
  function comparator(top){var p0=at();if(pk()!=='Comparator')throw new Problem('limit','not supported in this practice editor: build the comparator with Comparator.comparing(...)',p0);
    i++;eat('.');if(pk()==='<')throw new Problem('limit','not supported in this practice editor: explicit Comparator type witnesses are legal Java but outside this bounded editor',at());var m=ident(),c,leadingImplicit=false;
    if(m==='comparing'||m==='comparingInt'){eat('(');var ko=key(),k=ko.name,s=1;if(pk()===','){if(m==='comparingInt')throw new Problem('error','error: method comparingInt cannot be applied to a key-order argument',at());i++;s=order();}eat(')');leadingImplicit=ko.implicit;
      if(m==='comparingInt'&&k!=='score')throw new Problem('error','error: incompatible types: bad return type in '+ko.form+': String cannot be converted to int',p0);
      c=s<0?flip(byKey(k)):byKey(k);if(top){info.k1=k;if(s<0)info.r='first';}}
    else if(m==='naturalOrder'||m==='reverseOrder'){eat('(');eat(')');throw new Problem('error','error: no suitable method found for sort: Player does not implement Comparable, so Comparator.'+m+'() cannot order players',p0);}
    else if(KNOWN_STATIC.indexOf(m)>=0)throw new Problem('limit','not supported in this practice editor: Comparator.'+m+'(...)',p0);
    else throw new Problem('error','error: cannot find symbol: method '+m+' in interface Comparator',p0);
    while(pk()==='.'){i++;var pm=at();if(leadingImplicit)throw new Problem('error','error: cannot find symbol: the implicitly typed lambda parameter is Object in this chained receiver; use a method reference or an explicitly typed lambda',pm);var n=ident();eat('(');
      if(n==='reversed'){eat(')');c=flip(c);if(top){if(info.k2)info.r=(info.r==='first'?'first+end':'end');else info.r=(info.r==='first'?'none2':'first');}}
      else if(n==='thenComparing'||n==='thenComparingInt'){var t,k2=null,s2=1;
        if(pk()==='Comparator'){if(n==='thenComparingInt')throw new Problem('error','error: method thenComparingInt requires an integer key function, not a Comparator',at());t=comparator(false);}
        else{var ko2=key();k2=ko2.name;if(pk()===','){if(n==='thenComparingInt')throw new Problem('error','error: method thenComparingInt cannot be applied to a key-order argument',at());i++;s2=order();}if(n==='thenComparingInt'&&k2!=='score')throw new Problem('error','error: incompatible types: bad return type in '+ko2.form+': String cannot be converted to int',pm);t=s2<0?flip(byKey(k2)):byKey(k2);}
        eat(')');c=then(c,t);if(top&&!info.k2){info.k2=k2||'other';info.k2rev=s2<0;}}
      else if(KNOWN_CHAIN.indexOf(n)>=0)throw new Problem('limit','not supported in this practice editor: .'+n+'(...) in a sort call',pm);
      else throw new Problem('error','error: cannot find symbol: method '+n+' in interface Comparator',pm);}
    return c;}
  var cmp,p0=at();
  if(!Tk.length)throw new Problem('error','error: the editor is empty; write one players.sort(...) statement',0);
  if(pk()==='players'&&pk(1)==='.'&&pk(2)==='sort'){i+=3;eat('(');if(pk()==='null'){i++;cmp=null;}else cmp=comparator(true);eat(')');}
  else if(pk()==='Collections'&&pk(1)==='.'&&pk(2)==='sort'){i+=3;eat('(');if(pk()!=='players')throw new Problem('limit','not supported in this practice editor: sort the list named players',at());i++;
    if(pk()===')'){cmp=null;}else{eat(',');cmp=comparator(true);}eat(')');}
  else throw new Problem('limit','not supported in this practice editor: write one statement that starts players.sort( or Collections.sort(players,',p0);
  eat(';');
  if(i<Tk.length)throw new Problem('limit','not supported in this practice editor: write only one statement',at());
  return {cmp:cmp,info:info};}
function lineOf(src,pos){return src.slice(0,pos).split('\n').length;}
function names(list){return list.map(function(p){return p[0]+' '+p[1];}).join(', ');}
return {LISTS:LISTS,Problem:Problem,parse:parse,lineOf:lineOf,names:names};
})();
var TOPIC=(function(){
var SC=SORTCHECK;
function walkNew(R,type){var hit=false;R.P.walk(R.program,function(n){if(n.k==='New'&&n.type&&n.type.name===type){hit=true;}});return hit;}
function calls(R,name){var hit=false;R.P.walk(R.program,function(n){if(n.k==='Call'&&n.name===name){hit=true;}});return hit;}
/* The run decisions of main's runSort, without its page plumbing: parse, then sort both lists and compare with their targets. */
function runSort(src){var res;
  try{res=SC.parse(src);}catch(pr){if(!(pr instanceof SC.Problem)){throw pr;}var ln=SC.lineOf(src,pr.pos);
    return {problems:[{kind:pr.kind,line:ln,msg:pr.msg}],output:null,
      status:(pr.kind==='error'?'1 error: the code would not compile as written':'1 problem: outside what this practice editor runs')+'. Select the problem to jump to line '+ln+'.',
      msg:[{s:pr.kind==='error'?'Not run: the compiler would reject this line. Read the problem under the editor, fix it and run again.':'Not run: this practice editor cannot run that form. Read the problem under the editor.'}],
      unassessed:pr.kind==='error',unsupported:pr.kind!=='error'};}
  if(res.cmp===null){return {problems:[],output:'Exception in thread "main" java.lang.ClassCastException: class Player cannot be cast to class java.lang.Comparable',
    status:'Ran: stopped with ClassCastException',outs:null,
    msg:[{s:'It compiles, but with no comparator the sort uses natural ordering, and `Player` does not implement `Comparable`, so it throws. Supply a comparator.'}]};}
  var outs=SC.LISTS.map(function(L){return L.start.slice().sort(res.cmp);});
  var output=outs.map(function(o,i){return SC.LISTS[i].label+': ['+o.map(function(p){return 'Player[name='+p[0]+', score='+p[1]+']';}).join(', ')+']';}).join('\n');
  var oks=outs.map(function(o,i){return SC.names(o)===SC.names(SC.LISTS[i].goal);}),ok=oks[0]&&oks[1],C=res.info;
  var msg=[{s:outs.map(function(o,i){return SC.LISTS[i].label+': '+SC.names(o)+(oks[i]?' (matches).':' (differs).');}).join(' ')}];
  var status=ok?'Ran: both lists match their targets':'Ran: '+(oks[0]||oks[1]?'one list differs':'both lists differ')+' from the target';
  if(ok){msg.push({s:'Both lists match: score decides, highest first, and only tied scores are ordered by name A to Z.'});}
  else{var hint;
    if(C.k1!=='score')hint='The first key decides the main order; here that must be the score.';
    else if(C.r==='none'||C.r==='none2')hint='`comparing` sorts lowest first; something must flip the score order, such as `.reversed()` right after it.';
    else if(C.r==='end'||C.r==='first+end')hint='`reversed()` at the end flips the whole comparator, so tied names now run Z to A. Flip only the score: put `.reversed()` before `thenComparing`.';
    else if(!C.k2)hint='High scores are first, but tied players keep their starting order, because the sort is stable: `ben` stays before `ana`. Add a tie-breaker with `.thenComparing(...)`.';
    else if(C.k2!=='name')hint='The tie-breaker must compare the names.';
    else if(C.k2rev)hint='The tie-breaker runs Z to A; the targets want names A to Z.';
    else hint='Compare each list with its target, one position at a time.';
    msg.push({s:hint});}
  return {problems:[],output:output,status:status,msg:msg,ok:ok,outs:outs};}
/* Scores in order, highest first, in both lists (names may still be out of order). */
function highFirst(outs){return outs.every(function(o){for(var k=1;k<o.length;k++){if(o[k-1][1]<o[k][1]){return false;}}return true;});}
return {
guess:{correct:'cap',
 why:{
 cap:'A <code>null</code> comparator means natural ordering. For strings that compares character codes, and every uppercase letter comes before every lowercase one, so <code>"Fig"</code> sorts first.',
 abc:'That ignores case. Natural ordering for <code>String</code> compares character codes, so uppercase <code>"Fig"</code> comes before every lowercase word.',
 same:'<code>sort(null)</code> does sort: <code>null</code> means "use the elements\' own ordering".',
 npe:'A <code>null</code> comparator is allowed and means natural ordering. Only a <code>null</code> element in the list would make natural ordering throw.'}},
choice:{
 2:{correct:'cce',
  why:{
  cce:'<code>sort(null)</code> asks for natural ordering, and <code>Team</code> does not implement <code>Comparable</code>, so the sort throws <code>ClassCastException</code> when it tries to compare two teams.',
  name:'Java never guesses a field to sort by. Without a comparator it needs the class\'s own <code>compareTo</code>, and <code>Team</code> has none.',
  same:'<code>sort(null)</code> does try to sort. It fails as soon as it has to compare two teams.',
  npe:'<code>NullPointerException</code> comes from a <code>null</code> element under natural ordering. No element is <code>null</code> here; the problem is that <code>Team</code> is not <code>Comparable</code>.'},
  nudge:{name:'Look at the first table on the left: where does <code>sort(null)</code> get its order from?',same:'Does <code>sort(null)</code> skip sorting, or ask the elements to compare themselves?',npe:'Is any element <code>null</code> here? Check what <code>Team</code> is missing instead.'}}},
code:{
 3:{file:'Charts.java',cls:'Charts',goals:['top','title'],
  check:function(R,g){var C=R.C,L=R.out,want1=['Dusk 340','Kite 120','Bloom 120','Arc 95','--'],want2=['Arc 95','Bloom 120','Dusk 340','Kite 120','--'];
   var b1=L.slice(0,5),b2=L.slice(5,10);
   g.top=b1.join('|')===want1.join('|')?1:0;
   g.title=g.top&&b2.join('|')===want2.join('|')&&L.length===10?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!g.top){var plays=b1.slice(0,4).map(function(x){return +String(x).split(' ')[1];});
     var desc=plays.length===4&&plays.every(function(p,k){return k===0||plays[k-1]>=p;});
     if(desc&&b1[1]==='Bloom 120'){return 'Most-played is first now, but '+C('Bloom')+' comes before '+C('Kite')+'. Reversing the whole list flips the tie too; '+C('reversed()')+' on the comparator keeps tied songs in their order.';}
     if(!desc){return 'The first listing reads '+C(b1.slice(0,4).join(', '))+'. '+C('comparing')+' sorts its key lowest first: flip it so the most-played song comes first.';}
     return 'The first listing should read '+C(want1.slice(0,4).join(', '))+'.';}
   if(L.length<=5){return 'The chart is right. Now sort by title A to Z and show the list again.';}
   if(!g.title){return 'The second listing reads '+C(b2.slice(0,4).join(', '))+'. It should list the titles A to Z: '+C(want2.slice(0,4).join(', '))+'.';}
   return 'Most-played first, with tied songs in their order, then titles A to Z.';}},
 4:{file:'Players.java',cls:'Players',goals:['high','ties'],limit:3,
  runner:runSort,
  goalsFrom:function(r,g){g.high=r.outs&&highFirst(r.outs)?1:0;g.ties=r.ok?1:0;}}}
};
})();
