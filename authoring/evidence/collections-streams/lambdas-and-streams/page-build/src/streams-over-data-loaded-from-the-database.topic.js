/* streams-over-data-loaded-from-the-database: the laziness guess, the SQL-or-stream choice, and each editor's checklist.
   Main (f74decd9) had one editor (a2: a while (rs.next()) loop over a simulated ResultSet plus an OPEN-codes pipeline).
   The rows are now a List of records the starter builds (no JDBC in the editor); a2's openCodes value check becomes the
   queue value checks below, its rows.size()/rows.get(0) checks and loop/pipeline shape rules are dropped (see tools/cases).
   Main's two lifecycle choice questions become the Badge.java editor; its three SQL-or-stream scenarios become one choice. */
var TOPIC=(function(){
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
return {
guess:{correct:'none',
 why:{
 none:'<code>filter</code> is an intermediate operation: it only adds a step to the pipeline. With no terminal operation such as <code>toList()</code> or <code>count()</code>, no ticket is read, so the lambda never runs.',
 three:'That is what happens once a terminal operation runs the pipeline. This statement has none, so <code>filter</code> has not looked at any ticket yet.',
 one:'Even when the pipeline runs, the lambda prints before it decides, so every ticket prints <code>check</code>, not only the match. Here it does not run at all.'}},
choice:{
 3:{correct:'page',
  why:{
  page:'The badge is right for the stream: the page already loaded every ticket to draw its table, so counting the urgent ones in Java avoids a second query.',
  export:'The export needs only some rows and nothing else reads them, so a <code>WHERE</code> clause in its query should drop the rest before they travel.',
  chart:'The chart needs one number per team, not single tickets, so <code>GROUP BY</code> with <code>AVG(priority)</code> in its query returns just those numbers.'},
  nudge:{export:'Does anything else need the rows the export would load, or could the query return only the ones it keeps?',chart:'Does the chart need any single ticket, or only one number per team?'}}},
code:{
 2:{file:'Triage.java',cls:'Triage',goals:['billing','order','ids'],
  limitTip:'Rewrite it the way the examples in the reading and the Quick reference do.',
  check:function(R,g){
   var q=R.check({label:'queue',expr:'queue',expect:'List.of("T8", "T4", "T7")',needs:['queue']});
   var ids=R.check({label:'queue',expr:'!queue.isEmpty() && List.of("T4", "T5", "T7", "T8", "T9").containsAll(queue)',expect:'true',needs:['queue']}).ok;
   var three=R.check({label:'queue.size()',expr:'queue.size()',expect:'3',needs:['queue']}).ok;
   var billing=three&&(!ids||R.check({label:'queue',expr:'queue.containsAll(List.of("T4", "T7", "T8"))',expect:'true',needs:['queue']}).ok);
   g.billing=billing?1:0;g.order=q.ok?1:0;g.ids=ids?1:0;
   if(R.threw){return R.threw.cls==='ClassCastException'?'It stopped with '+C('ClassCastException')+': '+C('sorted()')+' with no comparator needs elements that have their own order, and a '+C('Ticket')+' record has none. Give '+C('sorted')+' a comparator.':'It stopped with '+C(R.threw.cls)+'.';}
   if(q.ok){return 'The billing queue is in priority order, as ids.';}
   if(/not declared/.test(q.detail)){return q.detail.charAt(0).toUpperCase()+q.detail.slice(1)+'.';}
   var shown=q.detail.replace(/^it gives /,'');
   if(!billing){return C('queue')+' is '+shown+'. It should keep only the three '+C('billing')+' tickets.';}
   if(!ids){return C('queue')+' is '+shown+'. Each element should be the ticket\'s '+C('id')+'.';}
   if(R.check({label:'queue',expr:'queue',expect:'List.of("T4", "T7", "T8")'}).ok){return C('queue')+' is '+shown+': sorted by id. Order the tickets by '+C('priority')+', with '+C('1')+' first.';}
   return C('queue')+' is '+shown+'. In '+C('priority')+' order, '+C('1')+' first, the priority-1 ticket comes first and the priority-3 one last.';}},
 4:{file:'Badge.java',cls:'Badge',goals:['ids','count'],
  check:function(R,g){var L=R.out,i=L.indexOf('[T5, T8]'),k=L.lastIndexOf('2');
   g.ids=i>=0?1:0;
   g.count=!R.threw&&k>=0&&(i<0||k>i)?1:0;
   /* m2l2 (nf2-l1-sme-sdb-01): string literals are blanked first, and urgent is named only when the line calls a method on it. */
   if(R.threw&&R.threw.cls==='IllegalStateException'){var ln=(R.src.split('\n')[R.threw.line-1]||'').replace(/"(?:[^"\\]|\\.)*"/g,'""');return 'It stopped with '+C('IllegalStateException')+' at line '+R.threw.line+': '+(/\burgent\s*\.\s*\w+\s*\(/.test(ln)?C('urgent'):'the stream used there')+' was already used by an earlier call ('+C('map')+', '+C('filter')+' or a terminal step), and a stream object takes only one operation.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!g.ids){
    if(L.some(function(s){return s.indexOf('Ticket[')>=0;})){return 'It prints whole '+C('Ticket')+' records. Turn each urgent ticket into its '+C('id')+' before collecting the list.';}
    if(L.indexOf('T5')>=0){return 'It prints the ids one per line. Print them as one list, like '+C('[T5, T8]')+'.';}
    return L.length?'It prints '+C(L.join(' / '))+'. The first line should be the urgent tickets\' ids as a list: '+C('[T5, T8]')+'.':'It prints nothing yet. Start with the urgent tickets\' ids, as one list.';}
   if(!g.count){return 'The ids print. Next, print how many tickets are urgent, '+C('2')+', on the line under them.';}
   return 'Both badge lines print, and each stream ran once.';}}
}};
})();
