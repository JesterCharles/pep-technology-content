/* collections-and-streams-review: the guess, the diagnose choice, and three editors.
   Activities 2 and 3 keep main's a2 checks (f74decd9): streamTotals equals {web=2, data=1} and equals totals, built
   from accounts.stream() with filter, groupingBy and counting; loopNames is [Ali, Di], added in a for-each over
   accounts, with no stream in its statements. They are split into two editors here. Activity 5 is new: it practises
   the repairs main's diagnose items named (reuse a list or make a new stream; orElse instead of get on empty). */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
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
  get:'An empty <code>Optional</code> read with <code>get()</code> throws <code>NoSuchElementException</code>; nothing here reads an <code>Optional</code>.'},
  nudge:{cme:'Did anything throw? The symptom is a set that keeps two equal members.',stream:'Is a stream involved at all? Look at what a HashSet asks of its elements.',get:'Is there an Optional anywhere? Look at what a HashSet asks of its elements.'}}},
code:{
 2:{file:'Teams.java',cls:'Teams',goals:['pipeline'],
  check:function(R,g){
   var v=all(R,[{label:'streamTotals',expr:'streamTotals',expect:'Map.of("web", 2L, "data", 1L)',needs:['streamTotals']},{label:'streamTotals.equals(totals)',expr:'streamTotals.equals(totals)',expect:'true',needs:['streamTotals','totals']}]);
   var shape=R.shape({kind:'decl',name:'streamTotals',calls:['stream','filter','groupingBy','counting'],refs:['accounts']});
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
   if(v){return C(v.c.label)+': '+v.o.detail+'. It should hold the inactive accounts\' names, sorted: '+C('[Ali, Di]')+'.';}
   if(!g.loop){return 'The names are right. Fill '+C('loopNames')+' with '+C('add')+' inside a for-each loop over '+C('accounts')+', and keep streams out of it.';}
   return 'The same names, from a loop.';}},
 5:{file:'Report.java',cls:'Report',goals:['count','none'],
  check:function(R,g){var L=R.out;
   var stale=R.threw&&R.threw.cls==='IllegalStateException';
   g.count=!stale&&L[1]==='3'?1:0;
   g.none=g.count&&L[2]==='none'&&!R.threw?1:0;
   if(stale){return 'It still throws '+C('IllegalStateException')+': '+C('longNames')+' was already used by '+C('toList')+'. Count from '+C('kept')+', or from a new stream.';}
   if(L[1]!=='3'){return 'The second line reads '+C(L[1]||'nothing')+'. It should be the number of long names: '+C('3')+'.';}
   if(R.threw&&R.threw.cls==='NoSuchElementException'){return 'The count is right. Now '+C('get()')+' throws '+C('NoSuchElementException')+' because no name starts with Z: give a default instead.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L[2]!=='none'){return 'The third line reads '+C(L[2]||'nothing')+'. It should be '+C('none')+', because no name starts with Z.';}
   return 'Both bugs are fixed: no stream is used twice, and an empty result prints a default.';}}}
};
})();
