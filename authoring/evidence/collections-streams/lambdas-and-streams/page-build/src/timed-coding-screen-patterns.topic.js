/* timed-coding-screen-patterns: the guess, two choice checks, and the time-boxed firstRepeat editor.
   The six value checks are main's (f74decd9, a2c), unchanged; main's three structure rules are kept (firstRepeat
   declared, a HashSet or LinkedHashSet created, no nested loop or contains/indexOf/lastIndexOf/frequency on values
   in a loop). Main's form-field plan (contract and two edge-case rows) becomes a checklist item: main must call
   firstRepeat on an empty list and on a list where nothing repeats. The page reads each argument after the run, so
   (m2 loop 2, nf2-edu-tcsp-01) it reads back only an argument whose value cannot have changed since the call: a list
   written in the call, or a name declared once in main and never changed (rules at analyse below). Any other
   argument is reported as not readable, never as a missing test. */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
/* Source text rebuilt from tokens (comments dropped): a space after a comma and between two words. */
function tokText(t){if(t.t==='str'){return JSON.stringify(t.v);}if(t.t==='chr'){return "'"+(t.v==="'"||t.v==='\\'?'\\'+t.v:t.v)+"'";}
 if(t.t==='num'){return String(t.v)+(t.kind==='long'?'L':t.kind==='double'&&/^-?\d+$/.test(String(t.v))?'.0':'');}return t.v;}
function text(k,s,e){var o='';for(var i=s;i<e;i++){if(i>s&&(k[i-1].v===','||k[i-1].t!=='op'&&k[i].t!=='op')){o+=' ';}o+=tokText(k[i]);}return o;}
/* The index of the bracket that closes the one at i. */
function close(k,i){var d=0;for(var m=i;m<k.length;m++){var v=k[m].t==='op'?k[m].v:'';if(v==='('||v==='['||v==='{'){d++;}else if(v===')'||v===']'||v==='}'){d--;if(!d){return m;}}}return k.length-1;}
var KW={'return':1,'new':1,'else':1,'do':1,'case':1,'throw':1,'yield':1,'assert':1};
/* Java's reserved words and literals: never a local name. */
var JKW={};('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if '+
 'implements import instanceof int interface long native new package private protected public return short static strictfp super switch '+
 'synchronized this throw throws transient try void volatile while true false null var yield record').split(' ').forEach(function(w){JKW[w]=1;});
var SETS={'=':1,'+=':1,'-=':1,'*=':1,'/=':1,'%=':1,'++':1,'--':1};
var MUT={add:1,addAll:1,addFirst:1,addLast:1,remove:1,removeIf:1,removeFirst:1,removeLast:1,removeAll:1,clear:1,set:1,sort:1,replaceAll:1,retainAll:1,iterator:1,listIterator:1,subList:1};
/* True when token q ends a type, as in int, var, int[] or List<Integer>: the token before a declared name. */
function typeEnd(k,q){var t=k[q];if(!t){return false;}if(t.t==='id'){return !KW[t.v];}if(t.v===']'){return !!k[q-1]&&k[q-1].v==='[';}
 if(t.v!=='>'){return false;}var d=0;for(var m=q;m>0;m--){var v=k[m].v;if(v==='>'){d++;}else if(v==='<'){d--;if(!d){return k[m-1].t==='id';}}
  else if(k[m].t!=='id'&&v!==','&&v!=='.'&&v!=='?'&&v!=='['&&v!==']'&&v!=='&'){return false;}}return false;}
/* The first token of a list built in place whose argument list opens at o: List.of(..), Arrays.asList(..),
   Collections.emptyList() or new ArrayList<>(..); -1 for any other call. */
function makerStart(k,o){var a=k[o-1],b=k[o-2],c=k[o-3];if(!a||!b){return -1;}
 if(b.v==='.'&&c&&(a.v==='of'&&c.v==='List'||a.v==='asList'&&c.v==='Arrays'||a.v==='emptyList'&&c.v==='Collections')){return o-3;}
 if(a.v==='ArrayList'&&b.v==='new'){return o-2;}
 if(a.v==='>'&&b.v==='<'&&c&&c.v==='ArrayList'&&k[o-4]&&k[o-4].v==='new'){return o-4;}
 if(a.v==='>'&&c&&c.v==='<'&&k[o-4]&&k[o-4].v==='ArrayList'&&k[o-5]&&k[o-5].v==='new'){return o-5;}return -1;}
/* Which firstRepeat arguments the page can read back after the run. Readable: a list built in the call (List.of,
   Arrays.asList, new ArrayList<>(...), Collections.emptyList()) whose local names are all stable, or a stable name.
   A name is stable when main declares it once, at main's top level, with an initializer whose local names are
   stable; it is never assigned again; no mutating method (add, remove, clear, set, sort...) is called on it; and
   it is passed nowhere but into firstRepeat, println or a for-each, or copied into a list built in place (a list
   name only through new ArrayList<>(name): List.of(name) and Arrays.asList(name) keep the list itself). Every
   other argument is unread: loop and block names, reassigned, mutated or aliased lists, names main does not
   declare that are not the program's fields, classes or methods, and any firstRepeat call or method reference
   outside main (a helper's test cannot be read back). m2l3 (nf2-l2-sme-tcsp-01): every name of a multi-name
   declaration (int a = 0, x = 3;) is recorded, each with its own initializer. */
function analyse(R){var res={args:[],unread:[]},k;try{k=R.P.lex(R.src);}catch(e){return res;}
 var M=null,F=null,i,j;
 for(i=1;i<k.length;i++){if(k[i].t!=='id'||!k[i+1]||k[i+1].v!=='('){continue;}
  if(!M&&k[i].v==='main'){for(j=i;j<k.length&&k[j].v!=='{';j++){}if(j<k.length){M=[j,close(k,j)];}}
  else if(!F&&k[i].v==='firstRepeat'&&typeEnd(k,i-1)){for(j=close(k,i+1);j<k.length&&k[j].v!=='{';j++){}if(j<k.length){F=[j,close(k,j)];}}}
 if(!M){return res;}
 for(i=1;i<k.length;i++){if(k[i].t!=='id'||k[i].v!=='firstRepeat'||F&&i>F[0]&&i<F[1]){continue;}var inMain=i>M[0]&&i<M[1];
  if(k[i-1].v==='::'){res.unread.push(text(k,i-2,i+1));continue;}
  if(!k[i+1]||k[i+1].v!=='('||!inMain&&typeEnd(k,i-1)){continue;}
  var e=close(k,i+1);if(!inMain){res.unread.push(text(k,i,e+1));continue;}
  res.args.push({s:i+2,e:e});}
 /* Main's local declarations: name -> [{p, top, init:[s, e] or null}]. */
 var decls={},depth=0,par=0;
 /* The end of an initializer that starts at s: the "," or ";" at its own bracket depth. */
 function initEnd(s){var m=s,dd=0;for(;m<M[1];m++){var w=k[m].t==='op'?k[m].v:'';if(w==='('||w==='['||w==='{'){dd++;}else if(w===')'||w===']'||w==='}'){dd--;}
   if(dd<0||!dd&&(w===';'||w===',')){break;}}return m;}
 function record(p,top,n){var d={p:p,top:top,init:null},m=p+1;if(n.v==='='){m=initEnd(p+2);d.init=[p+2,m];}
  (decls[k[p].v]=decls[k[p].v]||[]).push(d);return m;}
 for(i=M[0]+1;i<M[1];i++){var v=k[i].t==='op'?k[i].v:'',n=k[i+1];
  if(v==='{'){depth++;}else if(v==='}'){depth--;}else if(v==='('){par++;}else if(v===')'){par--;}
  if(k[i].t!=='id'||KW[k[i].v]||!n||n.t!=='op'||!/^(=|;|,|:|\))$/.test(n.v)||!typeEnd(k,i-1)){continue;}
  var top=!depth&&!par,m=record(i,top,n);
  /* Later names of the same declaration: each follows a "," at the declaration's depth. */
  if(/^(=|;|,)$/.test(n.v)){while(k[m]&&k[m].v===','&&k[m+1]&&k[m+1].t==='id'&&!JKW[k[m+1].v]&&k[m+2]&&/^(=|;|,)$/.test(k[m+2].v)){m=record(m+1,top,k[m+2]);}}}
 /* Names main may use without declaring them: Java words, lambda parameters, type names, and the program's
    fields, classes and methods (declared outside main's body, at class level). */
 var LP={},PROG={},bd=0;
 for(i=M[0]+1;i<M[1];i++){if(k[i].v!=='->'){continue;}if(k[i-1].t==='id'){LP[k[i-1].v]=1;}
  else if(k[i-1].v===')'){for(j=i-2;j>M[0]&&k[j].v!=='(';j--){if(k[j].t==='id'){LP[k[j].v]=1;}}}}
 for(i=1;i<k.length;i++){var u=k[i].t==='op'?k[i].v:'';if(u==='{'){bd++;continue;}if(u==='}'){bd--;continue;}
  if(k[i].t!=='id'||i>M[0]&&i<M[1]){continue;}
  if(/^(class|interface|enum|record)$/.test(k[i-1].v)||bd===1&&typeEnd(k,i-1)&&k[i+1]&&/^(=|;|,|\()$/.test(k[i+1].v)){PROG[k[i].v]=1;}}
 function known(nm){return !!(JKW[nm]||LP[nm]||PROG[nm]||/^[A-Z]/.test(nm));}
 /* True when name nm is declared with a List type (or var of a list), so List.of(nm) keeps the list itself. */
 function isList(nm,seen){var ds=decls[nm];if(!ds||!ds.length||seen[nm]){return false;}seen[nm]=1;var d=ds[0],t=k[d.p-1],base=t.v;
  if(t.v==='>'){var dd=0;for(var m=d.p-1;m>0;m--){if(k[m].v==='>'){dd++;}else if(k[m].v==='<'){dd--;if(!dd){base=k[m-1].v;break;}}}}
  if(base==='var'&&d.init){var s=d.init[0];if(k[s].v==='new'){base=k[s+1].v;}
   else if(d.init[1]-s===1&&k[s].t==='id'){return isList(k[s].v,seen);}
   else{for(var o=s;o<d.init[1]&&k[o].v!=='(';o++){}return o<d.init[1]&&makerStart(k,o)===s;}}
  return /^(List|ArrayList|LinkedList|Collection|Iterable|Vector|Stack|CopyOnWriteArrayList)$/.test(base);}
 /* A value use of a name at p: through lists built in place, into firstRepeat, println or a for-each, or an initializer. */
 function valueUseOk(p){var q=p,made=false;
  for(;;){var dd=0,o=-1;for(var m=q-1;m>M[0];m--){var w=k[m].t==='op'?k[m].v:'';
    if(w===')'||w===']'||w==='}'){dd++;}else if(w==='('||w==='['||w==='{'){if(!dd){o=m;break;}dd--;}else if(!dd&&w===';'){break;}}
   if(o<0||k[o].v!=='('){return o<0&&made&&k[q-1].v==='=';}
   var f=k[o-1]?k[o-1].v:'';
   if(f==='firstRepeat'||f==='println'||f==='print'){return true;}
   if(f==='for'&&!made){return k[p-1].v===':';}
   var st=makerStart(k,o);if(st<0){return false;}
   /* List.of(xs) and Arrays.asList(xs) hold the list xs itself, which can then change through them: not a copy. */
   if(!made&&st===o-3&&isList(k[p].v,{})){return false;}
   made=true;q=st;}}
 function useOk(p){var b=k[p-1].v,a=k[p+1]?k[p+1].v:'';
  if(b==='.'||b==='::'||a==='('){return true;}
  if(SETS[a]||b==='++'||b==='--'){return false;}
  if(a==='['){var z=k[close(k,p+1)+1];return !(z&&SETS[z.v]);}
  if(a==='.'||a==='::'){return !(k[p+2]&&MUT[k[p+2].v]);}
  return valueUseOk(p);}
 var memo={};
 function stable(nm,seen){if(nm in memo){return memo[nm];}if(seen[nm]){return false;}seen[nm]=1;
  var ds=decls[nm]||[],ok=ds.length===1&&ds[0].top&&!!ds[0].init;
  for(var x=M[0]+1;ok&&x<M[1];x++){if(x!==ds[0].p&&k[x].t==='id'&&k[x].v===nm&&!useOk(x)){ok=false;}}
  ok=ok&&localsStable(ds[0].init[0],ds[0].init[1],seen);memo[nm]=ok;return ok;}
 function localsStable(s,e,seen){for(var x=s;x<e;x++){var t=k[x];
   if(t.t!=='id'||k[x-1].v==='.'||k[x-1].v==='::'||k[x+1]&&k[x+1].v==='('){continue;}
   if(decls[t.v]?!stable(t.v,seen):!known(t.v)){return false;}}return true;}
 function readable(s,e){if(e-s===1&&k[s].t==='id'){return !!decls[k[s].v]&&stable(k[s].v,{});}
  for(var o=s;o<e&&k[o].v!=='(';o++){}return o<e&&close(k,o)===e-1&&makerStart(k,o)===s&&localsStable(o+1,e-1,{});}
 res.args=res.args.map(function(x){return {text:text(k,x.s,x.e),ok:readable(x.s,x.e)};});
 return res;}
/* Evaluates a Java expression against main's variables after the run: its printed value, or null if it cannot run. */
function val(R,text){var r=R.run;try{var o=r.settle(function(){return r.evaluate(text);});return o.ok?r.jStr(o.value):null;}catch(e){return null;}}
/* What main tested: an empty list, a non-empty list with no repeat, and any argument this page cannot read back. */
function tested(R){var res={empty:false,noRep:false,unread:[]};if(R.threw||R.stopped){return res;}
 var an=analyse(R);res.unread=an.unread.slice();res.outside=an.unread.length>0;
 an.args.forEach(function(a){var x='('+a.text+')';
  if(!a.ok||val(R,x+'.size()')===null){res.unread.push('firstRepeat('+a.text+')');return;}
  if(val(R,x+'.isEmpty()')==='true'){res.empty=true;}
  else if(val(R,'new HashSet<>'+x+'.size() == '+x+'.size()')==='true'){res.noRep=true;}});
 return res;}
/* A scan of values inside a loop: frequency or lastIndexOf, beside the contains/indexOf the structure rule finds. */
function scanInLoop(R){var bad=false,L={For:1,ForEach:1,While:1,DoWhile:1};R.P.walk(R.program,function(n,parents){
  if(n.k!=='Call'||!parents.some(function(p){return L[p.k];})){return;}
  if(n.name==='lastIndexOf'&&n.obj&&n.obj.name==='values'){bad=true;}
  if(n.name==='frequency'&&n.args&&n.args.some(function(a){return a.k==='Name'&&a.name==='values';})){bad=true;}});return bad;}
return {
guess:{correct:'stack',
 why:{
 stack:'The bracket opened last must close first: last in, first out. Push each opening bracket and pop when a closing one arrives; a mismatch or a leftover bracket means it is not balanced.',
 map:'A map of counts tells you how many of each bracket there are, but not their order: <code>)(</code> has equal counts and is still wrong.',
 set:'A set only records which brackets appeared. Order and nesting are lost.',
 pointers:'Two pointers fit a sorted array scanned from both ends. Nested brackets are not mirrored around the middle, as in <code>()[]</code>.'}},
choice:{
 2:{correct:'map',
  why:{
  map:'To name the most visited page you must remember a running count for every page as you read the log: a map from page to count. At the end, the page with the largest count wins.',
  set:'A set remembers only whether a page was visited, not how many times, so it cannot tell which page was visited most.',
  stack:'A stack keeps the most recent visit on top. Which page came last says nothing about which page came most often.',
  pointers:'Two pointers walk a sorted array looking for a pair. The log is in time order, and there is no pair to find.'},
  nudge:{set:'At the end you must compare the pages. What do you need to know about each one?',stack:'Does the answer depend on the order of the visits, or on how many visits each page had?',pointers:'Is there a sorted array or a pair here? What must you remember about each page?'}},
 3:{correct:'nn',
  why:{
  nn:'One pass over n values is O(n) time, because each <code>HashSet.add</code> is expected constant time when hash codes spread well. When nothing repeats, the set ends up holding all n values, so the extra space is O(n).',
  n1:'The time is right, but the set is extra memory that grows with the input: with no repeat it holds every value.',
  n2:'That is the cost of comparing every pair with two loops. A hash set lookup replaces the inner loop.',
  nlog:'n log n is the cost of sorting first. A hash set needs no sort.'},
  nudge:{n1:'How many values can the set hold when nothing repeats?',n2:'How many times does the loop body run, and what does each add cost?',nlog:'Does this solution sort anything?'}}},
code:{
 4:{file:'Screen.java',cls:'Screen',goals:['works','pass','tests'],
  check:function(R,g){
   var w=all(R,[
    {label:'firstRepeat(List.of(5, 2, 5, 2))',expr:'firstRepeat(List.of(5, 2, 5, 2))',expect:'Optional.of(5)'},
    {label:'firstRepeat(List.of(1, 2, 2, 1))',expr:'firstRepeat(List.of(1, 2, 2, 1))',expect:'Optional.of(2)'},
    {label:'firstRepeat(List.of(7, 7))',expr:'firstRepeat(List.of(7, 7))',expect:'Optional.of(7)'},
    {label:'firstRepeat(List.of())',expr:'firstRepeat(List.of())',expect:'Optional.empty()'},
    {label:'firstRepeat(List.of(3, 1, 4))',expr:'firstRepeat(List.of(3, 1, 4))',expect:'Optional.empty()'},
    {label:'firstRepeat(List.of(-1, 0, -1))',expr:'firstRepeat(List.of(-1, 0, -1))',expect:'Optional.of(-1)'}]);
   var hasSet=R.shape({kind:'usesNew',type:'HashSet'})||R.shape({kind:'usesNew',type:'LinkedHashSet'}),onePass=R.shape({kind:'noNestedLoop',listNames:['values']})&&!scanInLoop(R);
   var t=tested(R);
   g.works=w?0:1;g.pass=hasSet&&onePass?1:0;g.tests=t.empty&&t.noRep?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(w){return C(w.c.label)+': '+w.o.detail+'.'+(w.c.expect==='Optional.empty()'?' When nothing repeats, return '+C('Optional.empty()')+'.':' It should be the first value that appears a second time, reading left to right.');}
   if(!onePass){return 'The answers are right, but a loop inside a loop (or a scan of '+C('values')+' such as '+C('contains')+' or '+C('Collections.frequency')+' inside the loop) compares every pair. Keep what you have seen in a set instead.';}
   if(!hasSet){return 'The answers are right. Keep the values seen so far in a '+C('HashSet')+', so each check is expected constant time.';}
   /* m2l3 (nf2-l2-sme-tcsp-03): a call outside main, or a ::firstRepeat reference, is unread because of where it is. */
   if(!g.tests&&t.outside){return C('firstRepeat')+' works. This page reads only the '+C('firstRepeat')+' calls written in '+C('main')+': call '+C('firstRepeat')+' from '+C('main')+' with each test list.';}
   if(!g.tests&&t.unread.length){return C('firstRepeat')+' works. This page cannot read back '+C(t.unread[0])+' after the run, so it cannot tell which cases it tested: pass each test list written in the call, or in a variable declared once in '+C('main')+' and not changed.';}
   if(!g.tests){var miss=[];if(!t.empty){miss.push('an empty list');}if(!t.noRep){miss.push('a list where nothing repeats');}
    return C('firstRepeat')+' works. Still to test in '+C('main')+': '+miss.join(' and ')+'.';}
   return 'One pass with a set, and both edge cases tested.';}}}
};
})();
