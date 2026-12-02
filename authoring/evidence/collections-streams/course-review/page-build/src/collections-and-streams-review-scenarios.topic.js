/* collections-and-streams-review-scenarios: the guess, two choice checks and one editor.
   Activities 2 and 3 keep main's (f74decd9) Activity 1 and 2 questions, with a fifth row (Ben low 25) added to the data
   so that the final editor tells keep-first, keep-last, sum and min apart from the longest ticket, and Cy moved to row 2
   so customers first appear as Ana, Cy, Ben: an insertion-order map does not pass as name order. Activity 4 turns
   main's Activity 3 choice (toMap with Integer::max) into a hands-on fix: value check on `longest`, and the printed map's
   keys in name order. */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
var WANT={Ana:30,Ben:25,Cy:45};
function keysOf(line){var m=/^\{(.*)\}$/.exec(line||'');if(!m){return null;}return m[1]?m[1].split(', ').map(function(p){return p.split('=')[0];}):[];}
return {
guess:{correct:'throws',
 why:{
 throws:'<code>toMap</code> with only a key and a value function has no rule for a repeated key, so it throws <code>IllegalStateException</code> and names the key and both values. Activity 4 fixes exactly this.',
 first:'Nothing tells <code>toMap</code> to keep the first value. Without a merge function it stops at the repeated key instead.',
 last:'A plain <code>put</code> loop would keep the last value, but <code>toMap</code> without a merge function does not overwrite: it throws.',
 sum:'Adding happens only if you pass a merge function that adds. Without one, <code>toMap</code> throws on the repeated key.'}},
choice:{
 2:{correct:'c',
  why:{
  c:'<code>push</code> and <code>pop</code> work on the same end, so the newest edit is undone first. <code>offer</code> adds at the tail and <code>poll</code> removes from the head, so the oldest ticket is served first, and the <code>HashSet</code> answers the frequent id check in constant expected time as long as each id is added and removed together with its ticket. A <code>TreeMap</code> keeps its keys sorted, so the report prints alphabetically.',
  a:'The waiting tickets are handled well, but the API documentation recommends a <code>Deque</code> over the legacy <code>Stack</code> class, and a <code>HashMap</code> promises no iteration order, so the report would not be alphabetical.',
  b:'The order rules are all kept, but the <code>ArrayDeque</code> documentation lists <code>contains</code> among its linear-time operations. Each check may scan the whole line, so its cost grows with the number of waiting tickets, and the screen checks many times a second.',
  d:'<code>push</code> and <code>pop</code> make a last-in-first-out stack, so the newest ticket would be served first and the oldest could wait forever. Waiting tickets need first in, first out.'},
  nudge:{a:'Check the report: which map promises an order?',b:'Check the waiting tickets: what does one id check cost on the structure this option uses for it?',d:'Check the waiting tickets: which ticket does pop hand back first?'}},
 3:{correct:'b',
  why:{
  b:'<code>TreeMap::new</code> makes the groups a <code>TreeMap</code>, which sorts its keys, so <code>high</code> prints first. <code>mapping</code> with <code>toList</code> keeps the rows\' order inside each list. Ana\'s high ticket (20 minutes) beats Ben\'s (10), so <code>max</code> holds Ana. No ticket is over 60 minutes, so <code>findFirst</code> is empty, <code>map</code> stays empty and <code>orElse</code> prints <code>none</code>.',
  a:'The lists are right, but <code>TreeMap::new</code> makes the result a <code>TreeMap</code>, which sorts its keys: <code>high</code> comes before <code>low</code>.',
  c:'Only the keys are sorted. <code>toList</code> adds the names in the order the rows arrive, and Ben\'s high ticket comes before Ana\'s.',
  d:'The first two lines are right, but nothing calls <code>get</code> on the empty <code>Optional</code>. <code>map</code> skips an empty value and <code>orElse</code> supplies <code>none</code>, so nothing is thrown.'},
  nudge:{a:'Look at the middle argument of groupingBy: which map does it supply, and what order does that map keep?',c:'Does a list collector reorder what it receives?',d:'Which call would throw on an empty Optional, and does this code make it?'}}},
code:{
 4:{file:'Longest.java',cls:'Longest',goals:['merge','sorted'],
  limitTip:'Rewrite that line with forms from the Quick reference: a merge is a lambda or a method reference that takes two values and returns one, and a sorted copy of a map is made in one step.',
  check:function(R,g){var L=R.out;
   var dup=R.threw&&R.threw.cls==='IllegalStateException';
   if(dup){g.merge=0;g.sorted=0;return 'It still stops with '+C('IllegalStateException')+': '+C('toMap')+' meets a repeated customer and has no rule for which value to keep. Give it a third argument that returns the value to keep.';}
   if(R.threw){g.merge=0;g.sorted=0;return 'It stopped with '+C(R.threw.cls)+'.';}
   var v=R.check({label:'longest',expr:'longest',expect:'Map.of("Ana", 30, "Ben", 25, "Cy", 45)',needs:['longest']});
   var keys=keysOf(L[L.length-1]);
   g.merge=v.ok?1:0;
   g.sorted=keys&&keys.length===3&&keys.join()==='Ana,Ben,Cy'?1:0;
   if(!v.ok){
    var is=function(k,n){return R.check({expr:'longest.get("'+k+'")',expect:String(n),needs:['longest']}).ok;};
    if(is('Ana',50)&&is('Ben',35)){return C('longest')+' gives Ana '+C('50')+' and Ben '+C('35')+': the merge adds the two tickets. Keep only the longer one.';}
    if(is('Ana',20)&&is('Ben',25)){return C('longest')+' gives Ana '+C('20')+': the merge keeps the later value, not the longer one.';}
    if(is('Ana',30)&&is('Ben',10)){return C('longest')+' gives Ben '+C('10')+': the merge keeps the earlier value, not the longer one. Ben\'s longer ticket comes second.';}
    if(is('Ana',20)&&is('Ben',10)){return C('longest')+' keeps the shorter ticket for Ana and Ben. Keep the longer one.';}
    return C('longest')+': '+v.detail+'. It should hold Ana 30, Ben 25 and Cy 45.';}
   if(!g.sorted){return 'The longest tickets are right. The print shows '+C(L[L.length-1]||'nothing')+': print a map whose keys stay sorted, so the customers come out in name order.';}
   return 'Each customer keeps the longer ticket, and the sorted map prints the customers in name order.';}}}
};
})();
