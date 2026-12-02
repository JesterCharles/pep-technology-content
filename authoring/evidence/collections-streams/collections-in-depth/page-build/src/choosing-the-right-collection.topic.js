/* choosing-the-right-collection: the guess, and how each editor task's checklist reads a run. */
var TOPIC=(function(){
function news(R,type){var hit=false;R.P.walk(R.program,function(n){if(n.k==='New'&&n.type&&n.type.name===type){hit=true;}});return hit;}
function calls(R,name){var hit=false;R.P.walk(R.program,function(n){if(n.k==='Call'&&n.name===name){hit=true;}});return hit;}
return {
guess:{correct:'x4',
 why:{
 x4:'Each <code>get(i)</code> on a <code>LinkedList</code> starts at an end and steps toward position <code>i</code>, so each call costs more as the list grows. Twice the calls, each about twice as long, is about four times the work: the doubling rule for quadratic code from Big-O basics.',
 same:'The loop makes one <code>get(i)</code> call per code, so twice the codes already means twice the calls, and each call costs more too.',
 x2:'Twice the work would hold only if each <code>get(i)</code> cost the same at any size, as on an <code>ArrayList</code>. On a <code>LinkedList</code> each call steps from an end, so it costs more as the list grows.',
 x10k:'Doubling quadratic work multiplies it by about 4, not by thousands: the size doubled, it did not grow 10,000 times.'}},
code:{
 2:{file:'CheckIn.java',cls:'CheckIn',goals:['log','roster'],
  check:function(R,g){var C=R.C,L=R.out,wl='[kim, ola, kim, bo, ola, kim]',wr='[bo, kim, ola]';
   g.log=L[0]===wl?1:0;
   g.roster=L[1]===wr&&!news(R,'HashSet')?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!g.log){return 'The first line, '+C('log')+', reads '+C(L[0]||'nothing')+'. '+((L[0]||'').split(', ').length<6?'A repeat is missing: a set keeps each item once, but this need keeps every scan. ':'')+'The needs table names the collection that keeps every item by position, repeats included.';}
   if(L[1]===wr&&!g.roster){return 'The roster prints sorted, but a '+C('HashSet')+' promises no order, so that order is luck. The order table names the set that sorts.';}
   if(!g.roster){var n=(L[1]||'').split(', ').length;return 'The second line, '+C('roster')+', reads '+C(L[1]||'nothing')+'. '+(n>3?'A name repeats: this need keeps each person once.':'Each person is there once, but not in name order: '+(news(R,'LinkedHashSet')?'a '+C('LinkedHashSet')+' keeps insertion order. The order table names the set that sorts.':'the order table names the set that sorts.'));}
   return 'Every scan is logged in order, and the roster lists each person once, sorted.';}},
 3:{file:'Readings.java',cls:'Readings',goals:['pos','mid'],
  check:function(R,g){var C=R.C,L=R.out;
   g.pos=L[0]==='total 147'&&!news(R,'LinkedList')?1:0;
   g.mid=/(^|\D)22(\D|$)/.test(L[1]||'')&&L.length===2&&calls(R,'get')?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L[0]!=='total 147'){return 'The first line reads '+C(L[0]||'nothing')+'. It should still read '+C('total 147')+': change the list class, not its contents.';}
   if(!g.pos){return 'The total is right, but '+C('temps')+' is still a '+C('LinkedList')+', so each '+C('get(i)')+' walks from the nearer end. The table names the list whose '+C('get(i)')+' is constant time.';}
   if(L.length<2){return 'Reads by position are cheap now. Next, print the middle reading on a second line.';}
   if(!g.mid){return 'The second line reads '+C(L[1])+(L.length>2?', and more lines follow':'')+'. The middle reading of seven is at position 3: the size divided by 2.';}
   return 'Reads by position are constant time, and the middle reading prints.';}},
 4:{file:'Parts.java',cls:'Parts',goals:['sorted','missing','low'],
  check:function(R,g){var C=R.C,L=R.out,w0='{b-01=6, b-07=9, c-05=5, m-12=4, s-30=2}';
   g.sorted=L[0]===w0&&!news(R,'HashMap')?1:0;
   g.missing=L[1]==='0'?1:0;
   g.low=L[2]==='[m-12, s-30]'&&L.length===3?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L[0]===w0&&!g.sorted){return 'That printed sorted, but a '+C('HashMap')+' promises no order, so it is luck. The map table names the map that keeps keys sorted.';}
   if(!g.sorted){return 'The first line reads '+C(L[0]||'nothing')+'. It should list the parts sorted by code. '+(news(R,'LinkedHashMap')?'A '+C('LinkedHashMap')+' keeps insertion order, not sorted order.':'The map table names the map that keeps keys sorted.');}
   if(L.length<2){return 'Sorted. Next, print the count for '+C('x-99')+', which is not in the map.';}
   if(!g.missing){return 'The lookup prints '+C(L[1])+'. '+(L[1]==='null'?C('get')+' gives '+C('null')+' for a missing key; use the method that takes a default.':'A part that is not there should print '+C('0')+'.');}
   if(L.length<3){return 'Sorted, and the lookup is safe. Last, print the low-stock codes as a list.';}
   if(!g.low){return 'The third line reads '+C(L[2])+(L.length>3?', and more lines follow':'')+'. It should list only the codes with fewer than 5 in stock, in code order'+(/c-05/.test(L[2])?': '+C('c-05')+' has exactly 5, which is not fewer than 5.':'.');}
   return 'The index prints sorted, the missing part prints 0, and the low-stock list is in code order.';}}
}};
})();
