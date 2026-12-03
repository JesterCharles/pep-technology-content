var TOPIC={
acts:['context','mapping','sync','repair'],
predict:{correct:'null',
 why:{
 null:'Hibernate writes the foreign key from the owning side, the <code>Session.workshop</code> field. It was never set, so the row is saved with <code>NULL</code> and nothing fails.',
 one:'Adding to the collection changes the Java object only. The collection is the inverse side, so it does not drive the foreign key.',
 fail:'Collections can change. The problem is which side was changed.',
 both:'Hibernate does not repair your object graph. Keeping both sides in sync is your job.'}},
code:{
 /* Activity 2: the old checker's rules (regexes unchanged), with diag rules that name the true gap first. */
 2:{mode:'rules',file:'Entities.java',goals:['own','inv'],flags:'',
  success:'Done: one foreign key, mapped from both Java sides.',
  rules:[
   {goal:'own',re:R(/@Entity\b[^{]*?\bclass\s+Session\s*\{/),msg:'Keep the <code>@Entity</code> class <code>Session</code> from the starter.'},
   {goal:'own',re:R(/(((@Id|@GeneratedValue(\s*\([^)]*\))?)\s+){1,2}(private\s+)?Long\s+id\s*;[\s\S]*){2}/),msg:'Keep the generated id of both entities.'},
   {goal:'own',diag:true,re:R(/@ManyToOne\b/),msg:'<code>Session.workshop</code> is not marked as many sessions to one workshop yet.'},
   {goal:'own',diag:true,re:R(/@JoinColumn\s*\([^)]*\bname\s*=\s*"(?!workshop_id")/),no:true,msg:'The join column is not named <code>workshop_id</code>.'},
   {goal:'own',re:R(/class\s+Session\s*\{[^}]*(@ManyToOne(\s*\([^)]*\))?(\s+@JoinColumn\s*\([^)]*\bname\s*=\s*"workshop_id"[^)]*\))?|@JoinColumn\s*\([^)]*\bname\s*=\s*"workshop_id"[^)]*\)\s+@ManyToOne(\s*\([^)]*\))?)\s+(private\s+)?Workshop\s+workshop\s*;/),msg:'<code>Session.workshop</code> is not the owning side yet: check its annotations and the column name.'},
   {goal:'inv',re:R(/@Entity\b[^{]*?\bclass\s+Workshop\s*\{/),msg:'Keep the <code>@Entity</code> class <code>Workshop</code> from the starter.'},
   {goal:'inv',diag:true,re:R(/@OneToMany\b/),msg:'<code>Workshop.sessions</code> is not marked as one workshop to many sessions yet.'},
   {goal:'inv',diag:true,re:R(/@OneToMany\s*\([^)]*\bmappedBy\b/),msg:'The <code>@OneToMany</code> has no <code>mappedBy</code>, so Hibernate treats it as a second relationship with its own join table.'},
   {goal:'inv',diag:true,re:R(/@OneToMany\s*\([^)]*\bmappedBy\s*=\s*"workshop"/),msg:'<code>mappedBy</code> does not name the field on <code>Session</code> that owns the link. It takes a Java field name, not a column.'},
   {goal:'inv',re:R(/class\s+Workshop\s*\{[^}]*@OneToMany\s*\([^)]*\bmappedBy\s*=\s*"workshop"[^)]*\)(\s+@\w+(\s*\([^)]*\))?)*\s+(private\s+)?(final\s+)?List<Session>\s+sessions\s*=\s*new\s+ArrayList<\s*(Session)?\s*>\s*\(\s*\)\s*;/),msg:'<code>Workshop.sessions</code> is not the inverse side yet: check its annotation and that the field keeps its list.'}],
  example:{title:'In a real Hibernate app, the schema this mapping describes would be (an example, not run here):',
   lines:['sessions.workshop_id  references  workshops.id','no join table']}},
 /* Activity 3: the helper's rules, unchanged, with a diag for the common one-sided helper. */
 3:{mode:'rules',file:'Workshop.java',goals:['coll','back'],flags:'',
  success:'Done: the helper keeps both sides in sync.',
  rules:[
   {goal:'coll',re:R(/void\s+addSession\s*\(\s*(final\s+)?Session\s+\w+\s*\)\s*\{/),msg:'Keep the <code>addSession(Session s)</code> method from the starter.'},
   {goal:'coll',re:R(/(\bsessions|\bgetSessions\s*\(\s*\))\s*\.\s*add\s*\(\s*\w+\s*\)/),msg:'<code>addSession</code> does not add the session to the workshop\'s collection yet.'},
   {goal:'back',diag:true,re:R(/\bsetWorkshop\s*\(/),msg:'<code>addSession</code> does not set the session\'s workshop yet, so <code>workshop_id</code> would stay <code>NULL</code>.'},
   {goal:'back',re:R(/\b\w+\s*\.\s*setWorkshop\s*\(\s*this\s*\)/),msg:'The session is not pointed back at this workshop yet.'}],
  example:{title:'After w.addSession(s), in a real app (an example, not run here):',
   lines:['w.getSessions() contains s','s.getWorkshop() is w','workshop_id = 1']}},
 /* Activity 4, the final: the old A4 misconception (no mappedBy) as a repair, plus the sync helper. */
 4:{mode:'rules',file:'Entities.java',goals:['inv','sync'],flags:'',
  success:'Done: Team and Member are one relationship, kept in sync.',
  rules:[
   {goal:'inv',diag:true,re:R(/@OneToMany\b/),msg:'<code>Team.members</code> is not marked as one team to many members yet.'},
   {goal:'inv',diag:true,re:R(/@OneToMany\s*\([^)]*\bmappedBy\b/),msg:'The <code>@OneToMany</code> has no <code>mappedBy</code>, so it is a second relationship with its own join table, not the other end of <code>Member.team</code>.'},
   {goal:'inv',diag:true,re:R(/@OneToMany\s*\([^)]*\bmappedBy\s*=\s*"team"/),msg:'<code>mappedBy</code> does not name the field on <code>Member</code> that owns the link. It takes a Java field name, not a column or a type.'},
   {goal:'inv',re:R(/class\s+Team\s*\{[^}]*@OneToMany\s*\([^)]*\bmappedBy\s*=\s*"team"[^)]*\)(\s+@\w+(\s*\([^)]*\))?)*\s+(private\s+)?(final\s+)?List<Member>\s+members\s*=\s*new\s+ArrayList<\s*(Member)?\s*>\s*\(\s*\)\s*;/),msg:'<code>Team.members</code> is not the inverse side of <code>Member.team</code> yet: check its annotation and that the field keeps its list.'},
   {goal:'sync',diag:true,re:R(/\bvoid\s+addMember\b|\baddMember\s*\(/),msg:'There is no <code>addMember</code> method yet.'},
   {goal:'sync',re:R(/\bvoid\s+addMember\s*\(\s*(final\s+)?Member\s+\w+\s*\)\s*\{/),msg:'<code>addMember</code> does not take a single <code>Member</code> and return nothing yet.'},
   {goal:'sync',diag:true,re:R(/\bsetTeam\s*\(\s*this\s*\)/),msg:'<code>addMember</code> does not point the member back at this team yet, so <code>team_id</code> would stay <code>NULL</code>.'},
   {goal:'sync',re:R(/(\bmembers|\bgetMembers\s*\(\s*\))\s*\.\s*add\s*\(\s*\w+\s*\)/),msg:'<code>addMember</code> does not add the member to the team\'s collection yet.'},
   {goal:'sync',re:R(/\b\w+\s*\.\s*setTeam\s*\(\s*this\s*\)/),msg:'<code>addMember</code> does not point the member back at this team yet.'}]}
}
};
function R(re){return re.source;}
