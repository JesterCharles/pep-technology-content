var TOPIC={
acts:['context','cascade','json','tostring'],
predict:{correct:'deleted',
 why:{
 deleted:'Removing the session from the list makes it an orphan, and <code>orphanRemoval = true</code> deletes an orphan row.',
 nothing:'Orphan removal is exactly the setting that deletes it without a delete call.',
 nulled:'Not with this mapping: <code>mappedBy</code> makes <code>Session.workshop</code> the owner, so removing from the list never sets <code>workshop_id</code> to NULL. With <code>orphanRemoval</code>, the row is deleted.',
 workshop:'Removing one child does not delete the parent.'}},
/* Activities 2 and 3: graded MCQs (one retry, then every option is explained and the activity locks). */
mcq:{
 2:{correct:'both',why:{
  persist:'A new session is saved with its workshop, but a session removed from the list stays in the table: only <code>orphanRemoval</code> deletes it.',
  orphan:'A removed session is deleted, but a new session is not saved with its workshop: that needs a cascade of <code>PERSIST</code> or <code>ALL</code>.',
  both:'<code>PERSIST</code> saves a new child with its parent, and <code>orphanRemoval = true</code> deletes a child removed from the list.',
  neither:'By default you save and delete the children yourself: nothing passes from the parent to the child.'}},
 3:{correct:'dto',why:{
  limit:'A cycle exceeds any limit.',
  dto:'A DTO has no field that points back, so the writer has nothing to follow. It also stops leaks and hidden lazy loads.',
  eager:'The cycle remains, and now more data loads.',
  id:'An entity needs an id, and this does not touch the cycle.'}}},
code:{
 /* Activity 4, the final: the old toString editor. The sessions read is named first, then what the text must keep. */
 4:{mode:'rules',file:'Workshop.java',goals:['safe','keep'],flags:'',
  success:'Done: toString no longer traverses an association.',
  rules:[
   {goal:'safe',diag:true,re:'@Override\\s+public\\s+String\\s+toString\\s*\\(\\s*\\)\\s*\\{[\\s\\S]*\\breturn\\b[\\s\\S]*\\}',msg:'Keep the <code>@Override public String toString()</code> method, returning one expression.'},
   {goal:'safe',no:true,re:'(\\bsessions\\b|\\bgetSessions\\b)(?=(?:[^"]*"[^"]*")*[^"]*$)',msg:'<code>toString</code> still reads the <code>sessions</code> association.'},
   {goal:'keep',re:'toString\\s*\\(\\s*\\)\\s*\\{(?=[\\s\\S]*(\\bid\\b|\\bgetId\\b))(?=[\\s\\S]*(\\btitle\\b|\\bgetTitle\\b))',msg:'<code>toString</code> should still include the <code>id</code> and the <code>title</code>.'}],
  example:{title:'Once this runs against a workshop, logging it would show (an example, not run here):',
   lines:['Workshop[id=1, title=Intro]  (no extra SQL)']}}}
};
