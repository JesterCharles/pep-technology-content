/* grouping-with-streams-and-optional: the guess and each editor's checklist.
   The value checks start from main's (f74decd9, activity 2's pep-config) and differ as recorded in tools/cases: groupingBy
   results are checked by key with get() and size(), never by print order; the empty case runs inside the same program
   (db has no tickets) instead of a second prelude run; main's spelling rules (calls stream/groupingBy/counting/mapping,
   no get() on the Optional) are replaced by behaviour probes, so loops, var, method references and a checked get() pass. */
var TOPIC=(function(){
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
function say(bad){return C(bad.c.label)+': '+bad.o.detail+'.';}
function treeMap(R){var hit=false;R.P.walk(R.program,function(n){if(n.k==='New'&&n.type&&n.type.name==='TreeMap'){hit=true;}if(n.k==='MRef'&&n.name==='new'&&n.qual&&n.qual.name==='TreeMap'){hit=true;}});return hit;}
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
return {
guess:{correct:'list',
 why:{
 list:'With no second argument, <code>groupingBy</code> collects each group into a list, so <code>web</code> maps to a list holding both <code>web</code> tickets, in stream order.',
 last:'A plain <code>put</code> would replace the first ticket, but <code>groupingBy</code> adds each element to its key\'s group instead of replacing it.',
 count:'A count needs a second argument, a downstream collector such as <code>counting()</code>. With none, each group is a list.',
 throws:'Repeated keys are how groups form, so nothing fails. You will meet a collector that does refuse repeats in activity 4.'}},
choice:{},
code:{
 2:{file:'Teams.java',cls:'Teams',
  errorTip:function(p){if(/incompatible equality constraints Integer,Long/.test(String(p.message))){return C('counting()')+' counts as a '+C('Long')+': declare the map as '+C('Map<String, Long>')+', or use '+C('var')+'.';}var m=/cannot find symbol: method (groupingBy|counting|mapping|toMap|toList|summingInt|averagingInt)\b/.exec(String(p.message));return m?'It lives in '+C('Collectors')+': write '+C('Collectors.'+m[1]+'(...)')+', or add '+C('import static java.util.stream.Collectors.*;')+' at the top.':'';},goals:['count','ids'],
  check:function(R,g){
   var c=all(R,[{label:'countByTeam.get("web")',expr:'countByTeam.get("web")',expect:'3L',needs:['countByTeam']},{label:'countByTeam.get("db")',expr:'countByTeam.get("db")',expect:'1L',needs:['countByTeam']},{label:'countByTeam.size()',expr:'countByTeam.size()',expect:'3',needs:['countByTeam']}]);
   var i=all(R,[{label:'idsByTeam.get("web")',expr:'idsByTeam.get("web")',expect:'List.of("T1", "T3", "T5")',needs:['idsByTeam']},{label:'idsByTeam.get("api")',expr:'idsByTeam.get("api")',expect:'List.of("T2")',needs:['idsByTeam']},{label:'idsByTeam.size()',expr:'idsByTeam.size()',expect:'3',needs:['idsByTeam']}]);
   g.count=c?0:1;g.ids=i?0:1;
   if(R.threw){return R.threw.cls==='IllegalStateException'?'It stopped with '+C('IllegalStateException')+': a collector refused a team that repeats. Group the tickets by team instead.':'It stopped with '+C(R.threw.cls)+'.';}
   if(c){var lists=R.check({expr:'countByTeam.get("web").size()',expect:'3',needs:['countByTeam']}).ok;
    return say(c)+(lists?' Each team holds a list of its tickets. Add a downstream collector that counts each group.':' Each team should map to how many tickets it has: group by team, then count each group.');}
   if(i){var three=R.check({expr:'idsByTeam.get("web").size()',expect:'3',needs:['idsByTeam']}).ok,
     hasIds=three&&R.check({expr:'idsByTeam.get("web").contains("T1")',expect:'true',needs:['idsByTeam']}).ok;
    return say(i)+(hasIds?' Each team should map to a list of its ids, in stream order: collect them with '+C('toList()')+'.':three?' Each team holds whole tickets. Turn each ticket into its id before it is collected.':' Each team should map to a list of its ticket ids, in stream order.');}
   return 'Both maps are right: a count and a list of ids for every team.';}},
 3:{file:'Waits.java',cls:'Waits',
  errorTip:function(p){var m=/cannot find symbol: method (groupingBy|counting|mapping|toMap|toList|summingInt|averagingInt)\b/.exec(String(p.message));return m?'It lives in '+C('Collectors')+': write '+C('Collectors.'+m[1]+'(...)')+', or add '+C('import static java.util.stream.Collectors.*;')+' at the top.':'';},goals:['empty'],
  check:function(R,g){var L=R.out;
   g.empty=!R.threw&&L.join('\n')==='api 9\nweb 5\ndb 0'?1:0;
   if(R.threw&&R.threw.cls==='NoSuchElementException'){return 'It printed '+C(L.join(' / ')||'nothing')+', then stopped with '+C('NoSuchElementException')+' at '+C('db')+', which has no tickets: asking an empty '+C('Optional')+' for its value throws. Give the line a value to use when there is none.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L.some(function(x){return /Optional/.test(x);})){return 'It prints the '+C('Optional')+' itself, such as '+C(L[0])+'. Print the value inside, or '+C('0')+' when there is none.';}
   if(!g.empty){return 'It prints '+C(L.join(' / ')||'nothing')+'. It should print '+C('api 9')+', '+C('web 5')+', then '+C('db 0')+', one per line.';}
   return 'Every team gets a line now, and the empty one prints '+C('0')+' instead of crashing.';}},
 4:{file:'Hours.java',cls:'Hours',
  errorTip:function(p){var m=/cannot find symbol: method (groupingBy|counting|mapping|toMap|toList|summingInt|averagingInt)\b/.exec(String(p.message));return m?'It lives in '+C('Collectors')+': write '+C('Collectors.'+m[1]+'(...)')+', or add '+C('import static java.util.stream.Collectors.*;')+' at the top.':'';},goals:['merge','sorted'],
  check:function(R,g){var L=R.out;
   var m=all(R,[{label:'hoursByTeam.get("api")',expr:'hoursByTeam.get("api")',expect:'13',needs:['hoursByTeam']},{label:'hoursByTeam.get("web")',expr:'hoursByTeam.get("web")',expect:'7',needs:['hoursByTeam']},{label:'hoursByTeam.get("db")',expr:'hoursByTeam.get("db")',expect:'3',needs:['hoursByTeam']},{label:'hoursByTeam.size()',expr:'hoursByTeam.size()',expect:'3',needs:['hoursByTeam']}]);
   /* Sorted means printed through a TreeMap: a HashMap's order is not promised, so the printed order alone is not enough. */
   var tree=treeMap(R),order=L.length===1&&/^\{api=[^,]*, db=[^,]*, web=[^,]*\}$/.test(L[0]);
   g.merge=m?0:1;g.sorted=!R.threw&&tree&&order?1:0;
   if(R.threw){return R.threw.cls==='IllegalStateException'?'It stopped with '+C('IllegalStateException')+': two tickets share a team, and '+C('toMap')+' has no rule for combining them. Give it a merge function as its third argument.':'It stopped with '+C(R.threw.cls)+'.';}
   if(m){return say(m)+' Each team should map to the sum of its tickets\' hours: '+C('api')+' has 9 and 4.';}
   if(!tree){return 'The totals are right. Now print them through a '+C('TreeMap')+', so the teams come out sorted on every run: the map '+C('toMap')+' returns promises no order.';}
   if(!g.sorted){return 'It prints '+C(L.join(' / ')||'nothing')+'. It should print '+C('{api=13, db=3, web=7}')+'.';}
   return 'The totals add up, and they print sorted by team.';}}
}};
})();
