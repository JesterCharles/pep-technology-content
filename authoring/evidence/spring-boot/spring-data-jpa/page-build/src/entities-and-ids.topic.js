var TOPIC={
acts:['context','mapping','save','equals'],
predict:{correct:'nullgen',
 why:{
 nullgen:'A new entity has no id until the insert runs and returns one, and <code>save</code> returns the saved entity with its id set.',
 zero:'The type is <code>Long</code>, a reference, so unset is <code>null</code>. A primitive <code>long</code> would be 0.',
 both:'<code>new</code> runs your constructor. Nothing assigns an id there.',
 nulls:'<code>save</code> returns the saved entity, with its id set.'}},
mcq:{
 3:{correct:'update',why:{
  update:'An existing id means the entity is not new, so <code>save</code> calls <code>merge</code>, and an update follows because a field changed.',
  insert:'An entity with an id is not new, so <code>save</code> does not insert a second row.',
  none:'A changed field is written back; only an unchanged entity ends with a select and no write.',
  fail:'An existing id is exactly what an update needs, so <code>save</code> does not throw.'}}},
code:{
 /* Activity 2: the map rules. Diag rules explain the gap first; only the strict rules decide the tick. */
 2:{mode:'rules',file:'Booking.java',goals:['ent','id','col','ctor'],flags:'',
  success:'Done: Booking is mapped to the bookings table.',
  rules:[
   {goal:'ent',diag:true,re:R(/javax\.persistence/),no:true,msg:'The import comes from <code>javax.persistence</code>. Spring Boot 3 and later use <code>jakarta.persistence</code>.'},
   {goal:'ent',diag:true,re:R(/@Entity\b/),msg:'The class is not marked as an entity yet.'},
   {goal:'ent',diag:true,re:R(/@Table\b/),msg:'The class does not say which table it maps to yet.'},
   {goal:'ent',diag:true,re:R(/@Table\s*\([^)]*\bname\s*=\s*"bookings"/),msg:'The table name is not <code>bookings</code>.'},
   {goal:'ent',re:R(/@Entity\b[^{]*\bclass\s+Booking\b/),msg:'The class is not marked as an entity yet.'},
   {goal:'ent',re:R(/@Table\s*\([^)]*\bname\s*=\s*"bookings"[^)]*\)[^{]*\bclass\s+Booking\b/),msg:'The entity is not mapped to the table <code>bookings</code> yet.'},
   {goal:'id',diag:true,re:R(/@Id\b/),msg:'Nothing marks the primary key yet.'},
   {goal:'id',diag:true,re:R(/@Id\b[^;{}]*\bLong\s+id\s*;/),msg:'The primary key field is not a <code>Long id</code> marked <code>@Id</code> yet.'},
   {goal:'id',re:R(/@Id\b[^;{}]*\bLong\s+id\s*;/),msg:'The primary key field is not a <code>Long id</code> marked <code>@Id</code> yet.'},
   {goal:'id',re:R(/@GeneratedValue\b[^;{}]*\bLong\s+id\s*;/),msg:'The id is not generated yet: nothing tells JPA the database or provider assigns it.'},
   {goal:'col',diag:true,re:R(/@Column\b[^;{}]*\bString\s+email\s*;/),msg:'<code>email</code> has no column mapping yet.'},
   {goal:'col',diag:true,re:R(/nullable\s*=\s*true/),no:true,msg:'<code>nullable = true</code> allows nulls; the column must be required.'},
   {goal:'col',re:R(/(@Column\s*\([^)]*\bnullable\s*=\s*false\b[^)]*\)|@Basic\s*\([^)]*\boptional\s*=\s*false\b[^)]*\))[^;{}]*\bString\s+email\s*;/),msg:'<code>email</code> is not a required column yet.'},
   {goal:'ctor',diag:true,re:R(/\bprivate\s+Booking\s*\(\s*\)/),no:true,msg:'A <code>private</code> no-argument constructor is not enough for JPA; it must be <code>public</code> or <code>protected</code>.'},
   {goal:'ctor',diag:true,re:R(/(^|[^\w])Booking\s*\(\s*\)/),msg:'There is no constructor without parameters yet.'},
   {goal:'ctor',re:R(/\b(public|protected)\s+Booking\s*\(\s*\)\s*\{/),msg:'The no-argument constructor is not <code>public</code> or <code>protected</code> yet.'}]},
 /* Activity 4, the final: equals and hashCode must not depend on the generated id. */
 4:{mode:'rules',file:'Booking.java',goals:['eq','hash'],flags:'',
  success:'Done: Booking stays findable in a HashSet after it is saved.',
  rules:[
   {goal:'eq',diag:true,re:R(/\bboolean\s+equals\s*\(/),msg:'There is no <code>equals</code> method yet.'},
   {goal:'eq',re:R(/\bboolean\s+equals\s*\(\s*(final\s+)?Object\s+\w+\s*\)/),msg:'<code>equals</code> does not take a single <code>Object</code> yet.'},
   {goal:'hash',diag:true,re:R(/\bint\s+hashCode\s*\(/),msg:'There is no <code>hashCode</code> method yet.'},
   {goal:'hash',re:R(/\bint\s+hashCode\s*\(\s*\)/),msg:'<code>hashCode</code> does not return an <code>int</code> yet.'}],
 check:function(x){
  var eq=body(x.clean,/\bboolean\s+equals\s*\(\s*(?:final\s+)?Object\s+\w+\s*\)\s*\{/),hc=body(x.clean,/\bint\s+hashCode\s*\(\s*\)\s*\{/),usesId=function(b){return /\bid\b|\bgetId\s*\(/.test(b);};
  if(eq!==null){
   if(usesId(eq)){x.fail('eq','<code>equals</code> still compares the generated <code>id</code>, which is <code>null</code> until <code>save</code> sets it.');}
   else if(!/\bemail\b/.test(eq)){x.fail('eq','<code>equals</code> compares no field yet, so every booking would count as equal.');}
   else if(!/\b(equals\w*|compare\w*)\s*\(/.test(eq)){x.fail('eq',/==/.test(eq)?'<code>==</code> on two texts asks whether they are the same object in memory, so two loads of one booking would not match.':'<code>equals</code> names the email but never compares the two bookings.');}}
  if(hc!==null&&usesId(hc)){x.fail('hash','<code>hashCode</code> still uses the generated <code>id</code>, so its value changes when <code>save</code> sets it.');}}}
}
};
/* The text between a method's opening brace and its matching brace, or null when the method is missing. */
function body(s,re){var m=re.exec(s);if(!m){return null;}var i=m.index+m[0].length,depth=1,j=i;while(j<s.length&&depth>0){if(s[j]==='{'){depth++;}else if(s[j]==='}'){depth--;}j++;}return s.slice(i,j-1);}
function R(re){return re.source;}
