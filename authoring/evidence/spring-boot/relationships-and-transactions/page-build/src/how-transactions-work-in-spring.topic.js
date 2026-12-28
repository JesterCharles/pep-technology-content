var TOPIC={
acts:['context','rollback','this','annotate'],
predict:{correct:'rolled',
 why:{
 rolled:'The method runs in one transaction, and an unchecked exception leaves it, so the proxy rolls back every write made inside, the <code>decrease</code> included.',
 ran:'It ran inside a transaction that has not committed yet, so it is undone with the rest.',
 own:'Inside the method\'s transaction, the repository calls share it instead of committing on their own.',
 ignored:'An unchecked exception triggers a rollback by default.'}},
/* Activities 2 and 3: graded MCQs (one retry, then every option is explained and the activity locks). */
mcq:{
 2:{correct:'rollbackfor',why:{
  readonly:'The attribute states that a method only reads. It does not change which exceptions roll back.',
  rollbackfor:'<code>rollbackFor = Exception.class</code> adds checked exceptions to the rollback rule, and the call still goes through the proxy.',
  nothing:'By default only unchecked exceptions and errors roll back; a checked exception commits what was written.',
  self:'A call through <code>this</code> skips the proxy, so no transaction starts at all.'}},
 3:{correct:'no',why:{
  yes:'The annotation only works through the proxy, and <code>this.b()</code> never reaches it.',
  yesrf:'<code>rollbackFor</code> changes which exceptions roll back, not whether the proxy is involved.',
  compile:'It compiles normally, which is why this is easy to miss.',
  no:'With no transaction around <code>b()</code>, the repository\'s save runs in its own transaction and has already committed. Move <code>b()</code> to another bean so the call goes through the proxy.'}}},
code:{
 /* Activity 4, the final: the old SeatService editor. Missing or misplaced annotations are named first, then what each method needs. */
 4:{mode:'rules',file:'SeatService.java',goals:['move','read'],flags:'',
  success:'Done: both methods state their transaction intent.',
  rules:[
   {goal:'move',re:'\\bvoid\\s+move\\s*\\(\\s*(final\\s+)?long\\s+from\\s*,\\s*(final\\s+)?long\\s+to\\s*\\)\\s*\\{\\s*(this\\s*\\.\\s*)?repository\\s*\\.\\s*decrease\\s*\\(\\s*from\\s*\\)\\s*;\\s*(this\\s*\\.\\s*)?repository\\s*\\.\\s*increase\\s*\\(\\s*to\\s*\\)\\s*;\\s*\\}',msg:'Keep <code>move(long from, long to)</code> and its two repository writes.'},
   {goal:'move',diag:true,re:'@Transactional',msg:'No method has a transaction annotation yet.'},
   {goal:'move',diag:true,no:true,re:'@Transactional\\s*\\([^)]*\\breadOnly\\s*=\\s*true[^)]*\\)\\s+(public\\s+)?void\\s+move\\b',msg:'<code>move</code> is marked read-only, but it writes; a read-only transaction is for a method that only reads.'},
   {goal:'move',re:'@Transactional(\\s*\\((?![^)]*\\breadOnly\\s*=\\s*true)[^)]*\\))?\\s+(public\\s+)?void\\s+move\\b|@Transactional(\\s*\\((?![^)]*\\breadOnly\\s*=\\s*true)[^)]*\\))?\\s+(@Service\\s+)?(public\\s+)?class\\s+SeatService\\b|@Service\\s+@Transactional(\\s*\\((?![^)]*\\breadOnly\\s*=\\s*true)[^)]*\\))?\\s+(public\\s+)?class\\s+SeatService\\b',msg:'<code>move</code> does not run both writes in one read-write transaction yet.'},
   {goal:'read',re:'\\blong\\s+countOpen\\s*\\(\\s*\\)\\s*\\{\\s*return\\s+(this\\s*\\.\\s*)?repository\\s*\\.\\s*countByOpenTrue\\s*\\(\\s*\\)\\s*;\\s*\\}',msg:'Keep <code>countOpen()</code> and its repository read.'},
   {goal:'read',diag:true,re:'readOnly\\s*=\\s*true',msg:'Nothing states that a method only reads yet; the transaction annotation has an attribute for that.'},
   {goal:'read',re:'@Transactional\\s*\\([^)]*\\breadOnly\\s*=\\s*true\\b[^)]*\\)\\s+(public\\s+)?long\\s+countOpen\\b|@Transactional\\s*\\([^)]*\\breadOnly\\s*=\\s*true\\b[^)]*\\)\\s+(@Service\\s+)?(public\\s+)?class\\s+SeatService\\b|@Service\\s+@Transactional\\s*\\([^)]*\\breadOnly\\s*=\\s*true\\b[^)]*\\)\\s+(public\\s+)?class\\s+SeatService\\b',msg:'<code>countOpen</code> is not the method marked read-only yet.'}],
  example:{title:'Once this runs in a Spring Boot app with transaction logging at DEBUG, the log would show (an example, not run here):',
   lines:['Creating new transaction with name [com.example.SeatService.move]: PROPAGATION_REQUIRED,ISOLATION_DEFAULT','Committing JPA transaction on EntityManager [SessionImpl(...)]']}}}
};
