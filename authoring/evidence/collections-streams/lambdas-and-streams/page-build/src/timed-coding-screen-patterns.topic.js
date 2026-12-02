/* timed-coding-screen-patterns: the guess, two choice checks, and the time-boxed firstRepeat editor.
   The six value checks are main's (f74decd9, a2c), unchanged; main's three structure rules are kept (firstRepeat
   declared, a HashSet or LinkedHashSet created, no nested loop or contains/indexOf/lastIndexOf/frequency on values
   in a loop). Main's form-field plan (contract and two edge-case rows) becomes a checklist item: main must call
   firstRepeat on an empty list and on a list where nothing repeats. Each argument is judged by its value after the
   run, so locals, new ArrayList<>(), Arrays.asList, Collections.emptyList and List.of all count. */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
/* Source text of each argument main passes to firstRepeat, rebuilt from main's tokens (comments dropped). */
function tokText(t){if(t.t==='str'){return JSON.stringify(t.v);}if(t.t==='chr'){return "'"+(t.v==="'"||t.v==='\\'?'\\'+t.v:t.v)+"'";}
 if(t.t==='num'){return String(t.v)+(t.kind==='long'?'L':t.kind==='double'&&/^-?\d+$/.test(String(t.v))?'.0':'');}return t.v;}
function testArgs(R){var k;try{k=R.P.lex(R.src);}catch(e){return [];}
 var i=0,out=[];while(i<k.length&&!(k[i].t==='id'&&k[i].v==='main'&&k[i+1]&&k[i+1].v==='(')){i++;}
 while(i<k.length&&k[i].v!=='{'){i++;}
 var depth=0,end=i;for(;end<k.length;end++){if(k[end].v==='{'){depth++;}else if(k[end].v==='}'){depth--;if(!depth){break;}}}
 for(var j=i;j<end;j++){if(k[j].t==='id'&&k[j].v==='firstRepeat'&&k[j+1]&&k[j+1].v==='('){
  var d=0,parts=[];for(var m=j+1;m<end;m++){var v=k[m].v;if(k[m].t==='op'&&(v==='('||v==='['||v==='{')){d++;}if(k[m].t==='op'&&(v===')'||v===']'||v==='}')){d--;}
   if(d===0){break;}if(m>j+1){parts.push(tokText(k[m]));}}
  if(parts.length){out.push(parts.join(' '));}}}
 return out;}
/* Evaluates a Java expression against main's variables after the run: its printed value, or null if it cannot run. */
function val(R,text){var r=R.run;try{var o=r.settle(function(){return r.evaluate(text);});return o.ok?r.jStr(o.value):null;}catch(e){return null;}}
/* What main tested: an empty list, a non-empty list with no repeat, and any argument this page cannot read back. */
function tested(R){var res={empty:false,noRep:false,unread:[]};if(R.threw||R.stopped){return res;}
 testArgs(R).forEach(function(a){var x='('+a+')';
  if(val(R,x+'.size()')===null){res.unread.push(a);return;}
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
   if(!g.tests){var miss=[];if(!t.empty){miss.push('an empty list');}if(!t.noRep){miss.push('a list where nothing repeats');}
    return C('firstRepeat')+' works. Still to test in '+C('main')+': '+miss.join(' and ')+'.'+(t.unread.length?' This page cannot read back '+C('firstRepeat('+t.unread[0]+')')+' after the run, so it is not counted: pass a list written in the call or declared directly in '+C('main')+'.':'');}
   return 'One pass with a set, and both edge cases tested.';}}}
};
})();
