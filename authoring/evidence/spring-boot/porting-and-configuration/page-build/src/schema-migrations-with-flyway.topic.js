var TOPIC={
acts:['context','add','check','fix'],
predict:{correct:'fail',
 why:{
 fail:'A version identifies one migration, so Flyway refuses to start when two files share version 2. Its message starts <code>Found more than one migration with version 2</code>.',
 both:'Order comes from the version, not the name, and a version can be used only once.',
 renumber:'Flyway never renames or renumbers your files. One teammate moves to the next free version before merging.',
 replace:'Nothing is replaced: Flyway keeps every file and applies each by its version.'}},
mcq:{
 3:{correct:'a',why:{
  a:'Right. Flyway owns the schema; <code>validate</code> only checks it against the entities, and <code>none</code> leaves it alone.',
  b:'Hibernate can add what entities imply, which then exists in no migration.',
  c:'Flyway still runs, and <code>create</code> would rebuild the schema on every start, which is worse.',
  d:'<code>update</code> does not delete data. It alters the schema, and that bypasses the migrations Flyway records.'}}},
code:{
 /* Activity 2: V2 changes workshop. SQL comments do not count. A default set after the column exists does not fill old rows. */
 2:{mode:'rules',file:'V2__add_capacity_to_workshop.sql',goals:['add','req'],flags:'i',
  success:'Done: the migration adds a required capacity.',
  limits:[{re:'\\bcapacity\\s+(SMALLINT|BIGINT|TINYINT|DECIMAL|NUMERIC|DOUBLE|REAL|FLOAT|VARCHAR|CHAR|TEXT)\\b',msg:'a column type other than <code>INT</code> or <code>INTEGER</code>, which this checker does not read.'}],
  rules:[
   {goal:'add',diag:true,no:true,re:'\\bCREATE\\s+TABLE\\s+workshop\\b',msg:'<code>workshop</code> already exists from V1; this migration changes it instead of creating it again.'},
   {goal:'add',diag:true,re:'\\bALTER\\s+TABLE\\s+workshop\\b',msg:'No statement changes the <code>workshop</code> table yet.'},
   {goal:'add',re:'\\bALTER\\s+TABLE\\s+workshop\\s+ADD\\s+(COLUMN\\s+)?capacity\\s+(INT|INTEGER)\\b',msg:'The migration does not add an integer <code>capacity</code> column to <code>workshop</code> yet.'},
   {goal:'req',no:true,re:'\\bcapacity\\s+(INT|INTEGER)\\b[^;]*\\bALTER\\s+TABLE\\b',msg:'The two statements need a <code>;</code> between them; Flyway runs them one by one.'},
   {goal:'req',diag:true,no:true,re:'\\bADD\\s+(COLUMN\\s+)?capacity\\s+(INT|INTEGER)\\b(?![^;]*\\bDEFAULT\\s+20\\b)[\\s\\S]*\\bSET\\s+DEFAULT\\b',msg:'A default set after the column exists applies only to rows added later; the existing workshops keep an empty capacity.'},
   {goal:'req',diag:true,no:true,re:'\\bADD\\s+(COLUMN\\s+)?capacity\\s+(INT|INTEGER)\\b(?![^;]*\\bDEFAULT\\s+20\\b)',msg:'Existing rows have no capacity yet, so a required column needs a default of 20 for them.'},
   {goal:'req',diag:true,no:true,re:'\\bADD\\s+(COLUMN\\s+)?capacity\\s+(INT|INTEGER)\\b(?=[^;]*\\bDEFAULT\\s+20\\b)(?![^;]*\\bNOT\\s+NULL\\b)(?![\\s\\S]*\\bSET\\s+NOT\\s+NULL\\b)',msg:'Capacity can still be left empty; the ticket says it is required.'},
   {goal:'req',re:'\\bADD\\s+(COLUMN\\s+)?capacity\\s+(INT|INTEGER)\\b(?=[^;]*\\bDEFAULT\\s+20\\b)(?:(?=[^;]*\\bNOT\\s+NULL\\b)|(?=[\\s\\S]*\\bALTER\\s+TABLE\\s+workshop\\s+ALTER\\s+(COLUMN\\s+)?capacity\\s+SET\\s+NOT\\s+NULL\\b))',msg:'Capacity is not yet required with 20 for the existing rows: check the column\'s default and its not-null rule.'}],
  example:{title:'Once this runs in a Spring Boot app, Flyway would log (an example, not run here):',
   lines:['Successfully validated 2 migrations (execution time 00:00.012s)','Current version of schema "PUBLIC": 1','Migrating schema "PUBLIC" to version "2 - add capacity to workshop"','Successfully applied 1 migration to schema "PUBLIC", now at version v2 (execution time 00:00.008s)']}},
 /* Activity 4 (the final): V4 fills the empty rows, then makes the column required. */
 4:{mode:'rules',file:'V4__require_workshop_level.sql',goals:['fill','req'],flags:'i',
  success:'Done: the follow-up fills the old rows, then requires level.',
  limits:[{re:'\\bMODIFY\\b',msg:'the <code>MODIFY</code> form, which this checker does not read; use another way to change the column.'}],
  rules:[
   {goal:'fill',diag:true,no:true,re:'\\bDELETE\\s+FROM\\s+workshop\\b',msg:'Deleting those workshops loses data; give them a level instead.'},
   {goal:'fill',diag:true,no:true,re:'\\bWHERE\\s+level\\s*=\\s*NULL\\b',msg:'<code>= NULL</code> is never true in SQL, so no row is updated; the test for a missing value is written differently.'},
   {goal:'fill',diag:true,no:true,re:'\\bUPDATE\\s+workshop\\s+SET\\s+level\\s*=\\s*\'[^\']*\'\\s*(;|$|\\bALTER\\b)',msg:'The update also overwrites workshops that already have a level.'},
   {goal:'fill',diag:true,no:true,re:'^(?![\\s\\S]*\\bUPDATE\\b)[\\s\\S]*\\bSET\\s+DEFAULT\\b',msg:'A default applies only to rows added later; the older workshops still have no level.'},
   {goal:'fill',diag:true,re:'\\bUPDATE\\s+workshop\\b',msg:'Nothing sets a level on the workshops that have none yet.'},
   {goal:'fill',re:'\\bUPDATE\\s+workshop\\s+SET\\s+level\\s*=\\s*(\'beginner\'\\s+WHERE\\s+level\\s+IS\\s+NULL\\b|COALESCE\\s*\\(\\s*level\\s*,\\s*\'beginner\'\\s*\\))',msg:'The update does not give only the workshops with no level <code>\'beginner\'</code> yet.'},
   {goal:'req',diag:true,no:true,re:'\\bADD\\s+(COLUMN\\s+)?level\\b',msg:'<code>level</code> already exists from V3; this migration changes it instead of adding it again.'},
   {goal:'req',diag:true,no:true,re:'\\bSET\\s+NOT\\s+NULL\\b[\\s\\S]*\\bUPDATE\\b',msg:'The constraint comes before the empty rows are filled, so it fails on them.'},
   {goal:'req',no:true,re:'\\bUPDATE\\b[^;]*\\bALTER\\s+TABLE\\b',msg:'The two statements need a <code>;</code> between them; Flyway runs them one by one.'},
   {goal:'req',diag:true,re:'\\bALTER\\s+TABLE\\s+workshop\\s+ALTER\\s+(COLUMN\\s+)?level\\s+(SET\\s+NOT\\s+NULL|VARCHAR\\s*\\(\\s*\\d+\\s*\\)\\s+NOT\\s+NULL)\\b',msg:'<code>level</code> is not required yet: nothing makes it reject empty values.'},
   {goal:'req',diag:true,re:'\\bUPDATE\\s+workshop\\b',msg:'Some workshops have no level, so the constraint would fail on them; fill those in first.'},
   {goal:'req',re:'\\bUPDATE\\s+workshop\\b[\\s\\S]*\\bALTER\\s+TABLE\\s+workshop\\s+ALTER\\s+(COLUMN\\s+)?level\\s+(SET\\s+NOT\\s+NULL|VARCHAR\\s*\\(\\s*\\d+\\s*\\)\\s+NOT\\s+NULL)\\b',msg:'<code>level</code> does not become required after the empty rows are filled yet.'}],
  example:{title:'Once this runs in a Spring Boot app, Flyway would log (an example, not run here):',
   lines:['Successfully validated 4 migrations (execution time 00:00.012s)','Current version of schema "PUBLIC": 3','Migrating schema "PUBLIC" to version "4 - require workshop level"','Successfully applied 1 migration to schema "PUBLIC", now at version v4 (execution time 00:00.008s)']}}
}};
