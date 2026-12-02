/* collections-and-streams-review: the guess, two choice checks, and three editors.
   Activities 2 and 3 keep main's a2 checks (f74decd9): streamTotals equals {web=2, data=1} and equals totals, built
   from accounts.stream() with filter, groupingBy and counting (in its declaration or its last assignment); loopNames
   is [Ali, Di], added in a for-each over accounts, with no stream in its statements. They are split into two editors
   here; the inactive accounts are listed Di before Ali, so a loop without the sort fails. Activity 5 restores main's
   graded collection-and-cost item for o1 in a new scenario. Activity 6 is new: it practises the repairs main's
   diagnose items named (reuse a list or make a new stream; orElse instead of get on empty). */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
/* The value of the last plain assignment to a variable (after its declaration), or null if there is none. */
function lastAssign(R,name){var last=null;R.P.walk(R.program,function(n){if(n.k==='Assign'&&n.op==='='&&n.target&&n.target.k==='Name'&&n.target.name===name){last=n.value;}});return last;}
/* The same test the decl rule makes: one pipeline from accounts with stream, filter, groupingBy and counting. */
function pipelineOk(R,e){var calls={},names={};R.P.walk(e,function(n){if(n.k==='Call'){calls[n.name]=1;}if(n.k==='Name'){names[n.name]=1;}});
 return !!(calls.stream&&calls.filter&&calls.groupingBy&&calls.counting&&names.accounts);}
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
return {
guess:{correct:'set',
 why:{
 set:'A <code>HashSet</code> keeps each member once and checks membership by hash code, in expected constant time. Order does not matter here, so nothing better is needed.',
 list:'A list keeps duplicates, and <code>contains</code> on an <code>ArrayList</code> scans every element.',
 deque:'An <code>ArrayDeque</code> works at its ends, as a stack or queue; it does not keep elements unique, and <code>contains</code> scans.',
 tree:'A <code>TreeMap</code> stores values under sorted keys. You could use its keys, but sorting costs a log n lookup that this need does not ask for, and there is no value to store.'}},
choice:{
 4:{correct:'hash',
  why:{
  hash:'Equal objects must have equal hash codes. Without <code>hashCode</code>, two equal members usually land in different buckets, so the set keeps both and <code>contains</code> looks in the wrong bucket. Repair: override <code>hashCode</code> from the same fields as <code>equals</code>.',
  cme:'Changing a collection during a for-each loop shows up as <code>ConcurrentModificationException</code>, not as a duplicate. Repair: <code>removeIf</code> or the iterator\'s <code>remove</code>.',
  stream:'Reusing a stream throws <code>IllegalStateException</code> on the second use; it does not affect a set\'s contents.',
  get:'An empty <code>Optional</code> read with <code>get()</code> throws <code>NoSuchElementException</code>; nothing here reads an <code>Optional</code>.',
  capacity:'A <code>HashSet</code> grows as it fills: it rehashes into more buckets. Capacity affects speed, never which elements count as equal.'},
  nudge:{capacity:'What does a <code>HashSet</code> do when it fills up? Look at what it asks of its elements instead.',cme:'Did anything throw? The symptom is a set that keeps two equal members.',stream:'Is a stream involved at all? Look at what a <code>HashSet</code> asks of its elements.',get:'Is there an <code>Optional</code> anywhere? Look at what a <code>HashSet</code> asks of its elements.'}},
 5:{correct:'tree',
  why:{
  tree:'A <code>TreeMap</code> keeps its keys sorted, so the cities print in alphabetical order, and each <code>get</code> or <code>put</code> costs O(log n).',
  hash:'The cost is right, but a <code>HashMap</code> makes no promise about the order of its keys, so the cities would not print alphabetically without an extra sort.',
  list:'Finding one city in an <code>ArrayList</code> means scanning it, which is O(n). Only reading by index is constant time.',
  set:'A set holds only the cities, not a count for each one, so it cannot produce the report.'},
  nudge:{hash:'Check the second half: what does a <code>HashMap</code> promise about the order of its keys?',list:'How does an <code>ArrayList</code> find the entry for one city?',set:'Where would the count for each city be stored?'}}},
code:{
 2:{file:'Teams.java',cls:'Teams',goals:['pipeline'],
  /* m2 loop 2 (nf2-l1-sme-csr-01): the grouping page's Collectors tip (identifiers in code font), so an unqualified
     collector gets a next step. */
  errorTip:function(p){var m=/cannot find symbol: method (groupingBy|counting|mapping|toMap|toList|summingInt|averagingInt)\b/.exec(String(p.message));return m?'It lives in '+C('Collectors')+': write '+C('Collectors.'+m[1]+'(...)')+', or add '+C('import static java.util.stream.Collectors.*;')+' at the top.':'';},
  check:function(R,g){
   var v=all(R,[{label:'streamTotals',expr:'streamTotals',expect:'Map.of("web", 2L, "data", 1L)',needs:['streamTotals']},{label:'streamTotals.equals(totals)',expr:'streamTotals.equals(totals)',expect:'true',needs:['streamTotals','totals']}]);
   var shape=lastAssign(R,'streamTotals');shape=shape?pipelineOk(R,shape):R.shape({kind:'decl',name:'streamTotals',calls:['stream','filter','groupingBy','counting'],refs:['accounts']});
   g.pipeline=!v&&shape?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(v){return C(v.c.label)+': '+v.o.detail+'. It should count the active accounts per team: '+C('{web=2, data=1}')+', in any order.';}
   if(!shape){return 'The counts match, but build '+C('streamTotals')+' as one pipeline from '+C('accounts.stream()')+': '+C('filter')+' for the if, then '+C('groupingBy')+' with '+C('counting')+' for the merge.';}
   return 'Same counts, from one pipeline.';}},
 3:{file:'Idle.java',cls:'Idle',goals:['loop'],
  check:function(R,g){
   var v=all(R,[{label:'loopNames',expr:'loopNames',expect:'List.of("Ali", "Di")',needs:['loopNames']}]);
   var loop=R.shape({kind:'forEachAdds',over:'accounts',on:'loopNames'}),noStream=R.shape({kind:'noCallWith',name:'loopNames',call:'stream'});
   g.loop=!v&&loop&&noStream?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(v){var same=R.check({expr:'loopNames.size() == 2 && new HashSet<>(loopNames).equals(Set.of("Ali", "Di"))',expect:'true',needs:['loopNames']});
    if(same.ok){return 'The right names, but not in alphabetical order: '+C('loopNames')+' is '+v.o.detail.replace(/^it gives /,'')+'. Sort it after the loop, as '+C('sorted()')+' does in the pipeline.';}
    return C(v.c.label)+': '+v.o.detail+'. It should hold the inactive accounts\' names, sorted: '+C('[Ali, Di]')+'.';}
   if(!loop){return 'The names are right. Use a for-each loop ('+C('for (Account a : accounts)')+'), as the task asks, and '+C('add')+' to '+C('loopNames')+' inside it.';}
   if(!noStream){return 'The names are right, from a loop. Keep streams out of it: fill '+C('loopNames')+' with '+C('add')+' only.';}
   return 'The same names, from a loop.';}},
 6:{file:'Report.java',cls:'Report',goals:['count','none'],
  check:function(R,g){var L=R.out;
   var stale=R.threw&&R.threw.cls==='IllegalStateException',first=L[0]==='[Rae, Ali, Cyan]',literal=false;
   R.P.walk(R.program,function(n){if(n.k==='Local'&&n.decls){n.decls.forEach(function(d){if(d.name==='count'&&d.init&&d.init.k==='Lit'){literal=true;}});}});
   g.count=first&&!stale&&!literal&&L[1]==='3'?1:0;
   g.none=g.count&&L[2]==='none'&&L.length===3&&!R.threw?1:0;
   if(!first){return 'The first line reads '+C(L[0]||'nothing')+'. Keep it as the starter prints it: '+C('[Rae, Ali, Cyan]')+'.';}
   if(stale){return 'It still throws '+C('IllegalStateException')+': '+C('longNames')+' was already used by '+C('toList')+'. Count from '+C('kept')+', or from a new stream.';}
   if(L[1]!=='3'){return 'The second line reads '+C(L[1]||'nothing')+'. It should be the number of long names: '+C('3')+'.';}
   if(literal){return 'The second line is right, but '+C('count')+' is typed in as a number. Work it out from '+C('kept')+', or from a new stream.';}
   if(R.threw&&R.threw.cls==='NoSuchElementException'){return 'The count is right. Reading the empty result still throws '+C('NoSuchElementException')+': give a default instead.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L[2]!=='none'){return 'The third line reads '+C(L[2]||'nothing')+'. It should be '+C('none')+', because no name starts with Z.';}
   if(L.length!==3){return 'The three lines are right, but it prints '+L.length+' lines. Print only the list, the count and the name.';}
   return 'Both bugs are fixed: no stream is used twice, and an empty result prints a default.';}}}
};
})();
