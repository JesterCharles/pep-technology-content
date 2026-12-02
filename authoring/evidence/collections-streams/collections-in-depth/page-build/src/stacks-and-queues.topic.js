/* stacks-and-queues: the guess, and how each editor task's checklist reads a run. */
var TOPIC=(function(){
function calls(R,on,names){var hit=false;R.P.walk(R.program,function(n){if(n.k==='Call'&&names.indexOf(n.name)>=0&&n.obj&&n.obj.k==='Name'&&n.obj.name===on){hit=true;}});return hit;}
function threw(R,cls){return R.threw&&R.threw.cls===cls;}
/* name gets a new type: in its declaration, or assigned on a later line (Deque<String> history; history = new ArrayDeque<>();). */
function declNew(R,name,type){var ok=false;function isNew(x){return x&&x.k==='New'&&x.type&&x.type.name===type;}
  R.P.walk(R.program,function(n){if(n.k==='Local'){n.decls.forEach(function(d){if(d.name===name&&isNew(d.init)){ok=true;}});}
    else if(n.k==='Assign'&&n.op==='='&&n.target&&n.target.k==='Name'&&n.target.name===name&&isNew(n.value)){ok=true;}});return ok;}
/* A method reference on name, such as history::push passed to forEach. */
function refs(R,on,names){var hit=false;R.P.walk(R.program,function(n){if(n.k==='MRef'&&names.indexOf(n.name)>=0&&n.qual&&n.qual.k==='Name'&&n.qual.name===on){hit=true;}});return hit;}
/* Comments and string literals removed, so a TODO or a printed word never counts as code. */
function codeOnly(src){return String(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,' ').replace(/"(?:[^"\\\n]|\\.)*"/g,'""');}
var HEAD=['push','addFirst','offerFirst'],TAIL=['offer','add','addLast','offerLast'];
return {
guess:{correct:'cb',
 why:{
 cb:'<code>c</code> was pushed last, so it is at the head: <code>pop()</code> removes it first. <code>peek()</code> then reads the new head, <code>b</code>, without removing it.',
 ab:'That is first-in-first-out order, a queue. <code>push</code> adds at the head, so the newest element comes out first.',
 cc:'<code>pop()</code> already removed <code>c</code>, so <code>peek()</code> sees the element under it, <code>b</code>.',
 ba:'<code>pop()</code> returns the newest element, <code>c</code>, not the oldest.'}},
code:{
 2:{file:'PrintQueue.java',cls:'PrintQueue',goals:['order','next'],
  check:function(R,g){var C=R.C,L=R.out,jobs=L.filter(function(x){return !/^Next:/.test(x);}),want='inv1,inv2,inv3';
   var head=calls(R,'printer',HEAD);
   g.order=jobs.join()===want&&!head?1:0;
   g.next=L[0]==='Next: inv1'&&g.order?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(jobs.join()==='inv3,inv2,inv1'){return 'The jobs print newest first: '+C('inv3')+', '+C('inv2')+', '+C('inv1')+'. '+C('push')+' adds at the head, so this is a stack. The table on the left names the method that adds at the tail.';}
   if(jobs.join()===want&&head){return 'The order is right, but the jobs still go in with a head method. This task asks you to add at the tail and take from the head, the usual queue shape.';}
   if(L[0]==='Next: inv1'&&jobs.join()==='inv2,inv3'){return 'The first line is right, but '+C('inv1')+' never prints as a job: the Next line took it off the queue. Use the method that only looks at the head.';}
   if(!g.order){return 'The jobs print as '+C(jobs.join(', ')||'nothing')+'. They should print '+C('inv1')+', '+C('inv2')+', then '+C('inv3')+'.';}
   if(!L.length||!/^Next:/.test(L[0])){return 'The jobs print in arrival order. Now add a first line, '+C('Next: inv1')+', before printing starts.';}
   if(L[0]!=='Next: inv1'){return 'The first line reads '+C(L[0])+'. It should read '+C('Next: inv1')+'.';}
   return 'Jobs print in arrival order, and the next job shows first.';}},
 3:{file:'HelpDesk.java',cls:'HelpDesk',goals:['safe','lines'],
  check:function(R,g){var C=R.C,L=R.out,want=['No tickets','Serving t7','No tickets'];
   g.safe=R.threw?0:1;
   g.lines=g.safe&&L.join('|')===want.join('|')?1:0;
   if(threw(R,'NoSuchElementException')){var used=['pop','remove','element'].filter(function(m){return calls(R,'desk',[m]);});
     return 'It throws '+C('NoSuchElementException')+': '+(used.length===1?C(used[0]+'()')+' throws':C('pop')+', '+C('remove')+' and '+C('element')+' throw')+' on an empty deque. The table on the left has a method that removes the head and gives '+C('null')+' instead.';}
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(L.indexOf('Serving null')>=0){return 'No exception now, but it prints '+C('Serving null')+': the method returned '+C('null')+' for the empty desk. Return '+C('No tickets')+' when '+C('next')+' is '+C('null')+'.';}
   if(L.join('|')==='No tickets|Serving t7|Serving t7'){return C('t7')+' is served twice: '+C('peek()')+' reads the head without removing it. Use the method that removes it.';}
   if(!g.lines){return 'It prints '+C(L.join(' / ')||'nothing')+'. It should print '+C('No tickets')+', '+C('Serving t7')+', then '+C('No tickets')+'.';}
   return 'An empty desk is reported, and each ticket is served once.';}},
 4:{file:'Undo.java',cls:'Undo',goals:['decl','push','undo','top'],
  /* The practice compiler cannot run java.util.Stack, and Stack is the class this activity replaces: say so before running.
     A real compile error comes first: return '' so the engine's compile-error path reports it with no try (L1-CC1).
     PepJava reports only the Stack limit for a Stack program, so a copy with Stack replaced by ArrayDeque is run too: a
     type error or an unknown name there also returns '' (nf-l2-sme-snq-01); the engine then reports a Problems line and
     uses no try. Stack's own empty() becomes isEmpty() in the copy, so a Stack loop on empty() keeps the Stack message. */
  precheck:function(src,P,C){if(/\bStack\b/.test(codeOnly(src))){var bad=function(s){return P.run(s,{}).problems.some(function(p){return p.kind!=='limit';});};if(bad(src)||bad(src.replace(/\bStack\b/g,'ArrayDeque').replace(/\.\s*empty\s*\(\s*\)/g,'.isEmpty()'))){return '';}return 'Not run: '+C('Stack')+' is the legacy class this activity replaces: declare '+C('history')+' as a '+C('Deque')+' backed by '+C('new ArrayDeque<>()')+'.';}return '';},
  check:function(R,g){var C=R.C,L=R.out;
   g.decl=declNew(R,'history','ArrayDeque')?1:0;
   g.push=(calls(R,'history',HEAD)||refs(R,'history',HEAD))&&!calls(R,'history',TAIL)&&!refs(R,'history',TAIL)?1:0;
   g.undo=L[0]==='Undo link'&&L[1]==='Undo italic'?1:0;
   g.top=g.undo&&L[2]==='Top: bold'&&L[3]==='Left: 1'&&L.length===4?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+(R.threw.cls==='NoSuchElementException'?': it took from an empty '+C('history')+'. Are the edits going onto it?':'.');}
   if(!g.decl){return 'Declare '+C('history')+' as a new '+C('ArrayDeque')+', as in the paragraph on the left, before the loop.';}
   if(!L.length){return 'Nothing printed yet. Put each edit onto '+C('history')+', then undo twice and print the top.';}
   if(L[0]==='Undo bold'){return 'The first undo takes back '+C('bold')+', the oldest edit: '+C('history')+' is working as a queue. Undo needs the newest edit first, so add and take at the head.';}
   if(!g.push){return 'Add each edit at the head of '+C('history')+', the stack end.';}
   if(!g.undo){return 'The first two lines read '+C((L[0]||'')+' / '+(L[1]||''))+'. They should read '+C('Undo link')+', then '+C('Undo italic')+'.';}
   if(L[2]==='Top: bold'&&L[3]==='Left: 0'){return C('Top: bold')+' is right, but '+C('Left: 0')+' shows it was removed. Use the method that reads the head without taking it.';}
   if(!g.top){return 'The undos are right. Then print '+C('Top: bold')+' and '+C('Left: 1')+', with nothing after.';}
   return 'Edits go on the stack, the newest come off first, and the top stays put.';}}
}};
})();
