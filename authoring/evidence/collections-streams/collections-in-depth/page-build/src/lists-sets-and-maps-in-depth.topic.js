/* lists-sets-and-maps-in-depth: the guess, and how each editor task's checklist reads a run. */
var TOPIC=(function(){
function lines(R){return R.out;}
function news(R,type){var hit=false;R.P.walk(R.program,function(n){if(n.k==='New'&&n.type&&n.type.name===type){hit=true;}});return hit;}
function threw(R,cls){return R.threw&&R.threw.cls===cls;}
function listOf(s){var m=/^\[(.*)\](?: (\d+))?$/.exec(s||'');if(!m){return null;}return {items:m[1]===''?[]:m[1].split(', '),size:m[2]};}
/* A remove call on the scanned collection inside a for-each over that same collection. */
function removesInForEach(R){var bad=false;R.P.walk(R.program,function(n){
  if(n.k!=='ForEach'||!n.iterable||n.iterable.k!=='Name'){return;}var name=n.iterable.name;
  R.P.walk(n.body,function(c){if(c.k==='Call'&&c.name==='remove'&&c.obj&&c.obj.k==='Name'&&c.obj.name===name){bad=true;}});});return bad;}
/* Calls of on.remove(...): those inside the body of a for, for-each, while or do loop, and remove("tbd") calls outside any loop. */
function isRemove(c,on){return c.k==='Call'&&c.name==='remove'&&c.obj&&c.obj.k==='Name'&&c.obj.name===on;}
function removeCalls(R,on){var inLoop=[],tbdOut=false;R.P.walk(R.program,function(n){
  if(['For','ForEach','While','DoWhile'].indexOf(n.k)>=0&&n.body){R.P.walk(n.body,function(c){if(isRemove(c,on)){inLoop.push(c);}});}});
  R.P.walk(R.program,function(c){if(isRemove(c,on)&&inLoop.indexOf(c)<0&&c.args&&c.args[0]&&c.args[0].k==='Lit'&&c.args[0].kind==='String'&&c.args[0].v==='tbd'){tbdOut=true;}});
  return {loop:inLoop.length>0,tbdOut:tbdOut};}
function pairs(text){var out=[],re=/([a-z]+)=(-?\d+)/g,m;while((m=re.exec(text))){out.push([m[1],+m[2]]);}return out;}
return {
guess:{correct:'r23',
 why:{
 r23:'The second <code>put</code> on the key <code>ana</code> replaces its value. The map still holds two keys, <code>ana</code> and <code>ben</code>, and <code>ana</code> now maps to <code>3</code>.',
 r21:'<code>put</code> does not keep the first value. Putting an existing key replaces the value stored under it.',
 r33:'A map holds one entry per key. The third <code>put</code> reuses the key <code>ana</code>, so no new entry is added.',
 ex:'Putting a key the map already holds is allowed: it replaces the value and returns the old one.'}},
code:{
 2:{file:'SignUps.java',cls:'SignUps',goals:['order','sorted'],
  check:function(R,g){var C=R.C,L=lines(R),a=listOf(L[0]),b=listOf(L[1]);
   var want=['ravi','lena','ade'];
   var once=a&&a.items.length===3&&want.every(function(x){return a.items.indexOf(x)>=0;})&&(!a.size||a.size==='3')?1:0;
   g.order=once&&a.items.join()===want.join()?1:0;
   g.sorted=b&&b.items.join()==='ade,lena,ravi'?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+' before it printed both lines.';}
   if(!a){return 'The first line should print the collection, as the starter does.';}
   if(!once){return 'The first line reads '+C(L[0])+'. '+(a.items.length>3?'A name prints twice: a '+C('List')+' keeps every add. The first table on the left says which interface keeps each element once.':(a.items.length===3&&a.size&&a.size!=='3'?'The size after the names should be 3.':'It should hold each of the three names once.'));}
   if(!g.order){return 'Each name prints once, but in the order '+C(a.items.join(', '))+'. '+(news(R,'HashSet')?'A '+C('HashSet')+' promises no order, so this order is luck. ':(news(R,'TreeSet')?'That is sorted order. ':''))+'The second table on the left says which implementation keeps insertion order.';}
   if(!g.sorted){return L.length<2?'The first line is right. Now add a second line with the same names, sorted.':'The second line reads '+C(L[1])+'. It should list the same three names in sorted order.';}
   return 'Each name prints once, in sign-up order, and the second line is sorted.';}},
 3:{file:'Tags.java',cls:'Tags',goals:['clean','copy'],
  check:function(R,g){var C=R.C,L=lines(R),want='[java, sql, git]';
   g.clean=L[0]===want&&!removesInForEach(R)?1:0;
   g.copy=g.clean&&L[1]===want&&!R.threw?1:0;
   if(threw(R,'ConcurrentModificationException')){return 'It throws '+C('ConcurrentModificationException')+': the loop calls '+C('tags.remove')+' while for-each is scanning '+C('tags')+'. Use one of the two safe ways from the table.';}
   if(L[0]!==want){var rc=removeCalls(R,'tags'),left=L[0]&&/\btbd\b/.test(L[0]);
     return 'The first line reads '+C(L[0]||'nothing')+'. It should read '+C(want)+': every '+C('tbd')+' tag gone, the rest in order.'+(left&&rc.loop?' A '+C('tbd')+' tag is left: after a removal the next element moves into the removed one\'s place, so a loop that steps forward skips it.':(left&&rc.tbdOut?' A '+C('tbd')+' tag is left: '+C('remove("tbd")')+' removes only the first match. Use one of the two safe ways from the table.':''));}
   if(!g.clean){return 'The output is right, but the code still removes through '+C('tags')+' inside the for-each loop, which can throw or skip elements. Use one of the two safe ways from the table.';}
   if(threw(R,'UnsupportedOperationException')){return 'The '+C('tbd')+' tags are gone. Now '+C('UnsupportedOperationException')+': a list from '+C('List.of')+' (or '+C('List.copyOf')+') cannot change. Add to a new '+C('ArrayList')+' made from '+C('defaults')+'.';}
   if(R.threw){return 'The '+C('tbd')+' tags are gone, then it stopped with '+C(R.threw.cls)+'.';}
   if(L[1]!==want){return 'The '+C('tbd')+' tags are gone. The second line reads '+C(L[1]||'nothing')+'; it should print the copy, '+C(want)+'.';}
   return 'The '+C('tbd')+' tags are removed safely, and the copy of the defaults takes the new tag.';}},
 4:{file:'TagTally.java',cls:'TagTally',goals:['order','count','lines'],
  check:function(R,g){var C=R.C,L=lines(R),text=L.join('\n'),ps=pairs(text),seen=[];
   ps.forEach(function(p){if(seen.indexOf(p[0])<0){seen.push(p[0]);}});
   var want=[['sql',3],['java',2],['git',1]],byKey={};ps.forEach(function(p){byKey[p[0]]=p[1];});
   g.order=seen.join()==='sql,java,git'?1:0;
   g.count=want.every(function(w){return byKey[w[0]]===w[1];})&&seen.length===3?1:0;
   g.lines=g.order&&g.count&&L.join('\n')==='sql=3\njava=2\ngit=1'?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(!ps.length){return L.length?'It printed '+C(L[0])+(L.length>1?' and more':'')+', with no '+C('tag=count')+' pairs. Print each pair from '+C('tally')+'.':'Nothing printed yet. Count the tags, then print each pair.';}
   if(!g.count){var w=want.filter(function(x){return byKey[x[0]]!==x[1];})[0];
     return C(w[0])+' shows '+(byKey[w[0]]===undefined?'no count':C(String(byKey[w[0]])))+' but is used '+w[1]+' time'+(w[1]>1?'s':'')+'. '+(byKey[w[0]]===1&&w[1]>1?C('put')+' replaces the value, so read the current count first and put back one more.':'Each use should add exactly one.');}
   if(!g.order){return 'The counts are right, but they print in the order '+C(seen.join(', '))+'. '+(news(R,'HashMap')?'A '+C('HashMap')+' promises no order. ':(news(R,'TreeMap')?'That is sorted order. ':''))+'Use the map that keeps the order each tag first appears.';}
   if(!g.lines){return 'Counts and order are right. Print each tag on its own line, exactly as '+C('tag=count')+', with nothing else.';}
   return 'Every tag is counted, in first-seen order, one per line.';}}
}};
})();
