var TOPIC={
acts:['context','counts','verify','query'],
predict:{correct:'one',
 why:{
 one:'<code>join fetch</code> loads the workshops and their sessions in one statement, so each list is already filled and nothing needs a second select.',
 four:'The join already initialized each collection, so the mapping never has to load it lazily.',
 two:'It loads both in one statement, so no second query follows.',
 zero:'The first load still has to reach the database.'}},
/* Activity 3: a graded MCQ (one retry, then every option is explained and the activity locks). */
mcq:{
 3:{correct:'memory',why:{
  memory:'On a database without limits in subqueries, Hibernate cannot cut the join result in the database, so it reads every matching row and pages in memory. Use a separate query or batching for paged lists.',
  ignore:'With real data, this loads the whole result into memory.',
  sql:'The SQL runs. The issue is where paging happens.',
  off:'It only affects this query.'}}},
code:{
 /* Activity 2: main's three count rows plus the paging-fix row (Apply). A wrong row is named without giving its count. */
 2:{goals:['counts','paging'],
  apply:function(x){
   var a=x.val('e0'),b=x.val('e1'),c=x.val('e2'),d=x.val('e3');
   if(!a||!b||!c||!d){return 'Choose an answer for every row first, then Check.';}
   var bad=[];
   if(a!=='11'){bad.push('the row before any fix');}
   if(b!=='1'){bad.push('the row after the join fetch');}
   if(c!=='1'){bad.push('the row for 100 workshops');}
   x.g.counts=bad.length?0:1;
   x.g.paging=d==='batch'?1:0;
   if(d!=='batch'){bad.push('the row for the paged listing');}
   if(bad.length){return 'Not all the answers are right yet. Look again at: '+bad.join('; ')+'.';}
   return 'Before: 11, one select for the workshops plus one per workshop (N + 1 with N = 10). After: 1, because the join fetch loads parents and children together. 100 workshops after: still 1. The count no longer grows with the rows, which is what proves the fix. For a paged listing, default_batch_fetch_size=50 is the portable choice: the workshops are paged in the database on any database and the sessions load in a few batched selects, while a join fetch combined with paging may page in memory.';}},
 /* Activity 4, the final: the old editor (a JPQL query in @Query). The diag rules before the strict ones only name the gap. */
 4:{mode:'rules',file:'WorkshopRepository.java',goals:['load','keep'],flags:'i',
  success:'Done: one query loads the workshops with their sessions and keeps those with none.',
  limits:[
   {re:'"\\s*\\+\\s*"',msg:'a query split across several string literals.'},
   {re:'@EntityGraph\\b',msg:'<code>@EntityGraph</code> on this method; this ticket asks for the JPQL join, so write it in the <code>@Query</code>.'}],
  rules:[
   {goal:'load',diag:true,re:'interface\\s+WorkshopRepository\\b',msg:'Keep the <code>WorkshopRepository</code> interface from the starter.'},
   {goal:'load',diag:true,str:true,re:'@Query\\s*\\(\\s*(value\\s*=\\s*)?"[^"]*"[^)]*\\)\\s*(public\\s+)?List<Workshop>\\s+findAllWithSessions\\s*\\(\\s*\\)\\s*;',msg:'Keep the <code>@Query</code> on <code>List&lt;Workshop&gt; findAllWithSessions()</code> inside the interface.'},
   {goal:'load',diag:true,str:true,no:true,re:'___',msg:'The <code>___</code> placeholder is still in the query.'},
   {goal:'load',diag:true,str:true,re:'@Query\\s*\\(\\s*(value\\s*=\\s*)?"[^"]*\\bjoin\\s+(fetch\\s+)?\\w+\\s*\\.\\s*sessions\\b',msg:'The query does not join the workshops to their sessions yet.'},
   {goal:'load',str:true,re:'@Query\\s*\\(\\s*(value\\s*=\\s*)?"\\s*(select\\s+(distinct\\s+)?\\w+\\s+)?from\\s+Workshop\\s+(as\\s+)?\\w+\\s+((left|inner)\\s+(outer\\s+)?)?join\\s+fetch\\s+\\w+\\s*\\.\\s*sessions\\b',msg:'The sessions are joined but not loaded: a plain <code>join</code> only filters the workshops.'},
   {goal:'keep',diag:true,str:true,re:'@Query\\s*\\(\\s*(value\\s*=\\s*)?"[^"]*\\bjoin\\s+(fetch\\s+)?\\w+\\s*\\.\\s*sessions\\b',msg:'The query does not join the workshops to their sessions yet.'},
   {goal:'keep',str:true,re:'@Query\\s*\\(\\s*(value\\s*=\\s*)?"[^"]*\\bleft\\s+(outer\\s+)?join\\s+(fetch\\s+)?\\w+\\s*\\.\\s*sessions\\b',msg:'The join is not a left join yet, so workshops with no sessions are dropped.'}],
  example:{title:'Once this runs against the workshops table, the log would show (an example, not run here):',
   lines:['select w1_0.*, s1_0.* from workshops w1_0 left join sessions s1_0 on w1_0.id=s1_0.workshop_id','JDBC statements: 1']}}}
};
