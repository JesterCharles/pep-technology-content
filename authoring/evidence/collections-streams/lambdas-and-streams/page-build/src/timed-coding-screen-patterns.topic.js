/* timed-coding-screen-patterns: the guess, two choice checks, and the time-boxed firstRepeat editor.
   The six value checks are main's (f74decd9, a2c), unchanged; main's three structure rules are kept (firstRepeat
   declared, a HashSet created, no nested loop or contains/indexOf on values in a loop). Main's form-field plan
   (contract and two edge-case rows) becomes a checklist item: main must call firstRepeat on an empty list and on a
   list where nothing repeats. */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
/* The lists main passes to firstRepeat: List.of(...) arguments with literal values. */
function testedLists(R){var out=[];(R.program.statements||[]).forEach(function(st){R.P.walk(st,function(n){
  if(n.k==='Call'&&n.name==='firstRepeat'&&n.args&&n.args[0]&&n.args[0].k==='Call'&&n.args[0].name==='of'){
    var vals=n.args[0].args.map(function(a){return a.k==='Lit'?String(a.v):(a.k==='Unary'&&a.e&&a.e.k==='Lit'?a.op+String(a.e.v):null);});
    if(vals.every(function(v){return v!==null;})){out.push(vals);}}});});return out;}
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
  map:'A count for each word is a map from the word to its count: add one under the word\'s key each time it appears.',
  set:'A set records only whether a word was seen, not how many times.',
  stack:'A stack keeps the most recent item on top; nothing here depends on the most recent word.',
  pointers:'Two pointers need a sorted array to walk inward; counting words needs no order.'},
  nudge:{set:'The answer needs a number for each word. Which structure stores a value under each key?',stack:'Does the problem care which word came last, or how many times each one came?',pointers:'Is the input sorted, and are you looking for a pair? What does each word need stored against it?'}},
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
   var hasSet=R.shape({kind:'usesNew',type:'HashSet'}),onePass=R.shape({kind:'noNestedLoop',listNames:['values']});
   var lists=testedLists(R),empty=lists.some(function(v){return v.length===0;}),noRep=lists.some(function(v){return v.length>0&&new Set(v).size===v.length;});
   g.works=w?0:1;g.pass=hasSet&&onePass?1:0;g.tests=empty&&noRep?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(w){return C(w.c.label)+': '+w.o.detail+'.'+(/empty/.test(w.c.label)||/3, 1, 4/.test(w.c.label)?' When nothing repeats, return '+C('Optional.empty()')+'.':' It should be the first value that appears a second time, reading left to right.');}
   if(!onePass){return 'The answers are right, but a loop inside a loop (or '+C('contains')+' on '+C('values')+' inside the loop) compares every pair. Keep what you have seen in a set instead.';}
   if(!hasSet){return 'The answers are right. Keep the values seen so far in a '+C('HashSet')+', so each check is expected constant time.';}
   if(!g.tests){return 'firstRepeat works. Now test the edge cases in '+C('main')+': call it on an empty list'+(empty?' (done)':'')+' and on a list where nothing repeats'+(noRep?' (done)':'')+'.';}
   return 'One pass with a set, and both edge cases tested.';}}}
};
})();
