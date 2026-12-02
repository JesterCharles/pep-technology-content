var TOPIC=(function(){
var BASE={students:[['id','primary key'],['name','']],assignments:[['id','primary key'],['title','']],grades:[['student_id','foreign key to students.id'],['assignment_id','foreign key to assignments.id']]};
var COLS={cid:['id','primary key'],cname:['name',''],link:['course_id',''],due:['due_on',''],mark:['mark','']};
function preview(at,esc){
  var order=['students','assignments','grades','courses'],cols={};
  order.forEach(function(t){cols[t]=(BASE[t]||[]).map(function(c){return {c:c,fresh:false};});});
  Object.keys(COLS).forEach(function(k){var t=at[k];if(t&&cols[t]){var c=COLS[k].slice();
    if(k==='link'){c[1]=t==='courses'?'':'foreign key to courses.id';}cols[t].push({c:c,fresh:true});}});
  return order.filter(function(t){return t!=='courses'||cols.courses.length;}).map(function(t){
    return '<table class="dtab"><caption>'+t+(t==='courses'?' (new)':'')+'</caption><tr><th scope="col">column</th><th scope="col">key</th></tr>'+
      cols[t].map(function(x){return '<tr'+(x.fresh?' class="new"':'')+'><td'+(x.c[1]?' class="key"':'')+'>'+esc(x.c[0])+'</td><td>'+esc(x.c[1])+'</td></tr>';}).join('')+
      (t==='grades'?'<tr><td class="key">(student_id, assignment_id)</td><td>primary key</td></tr>':'')+'</table>';}).join('');}
return {
predict:{correct:'c',why:{
  a:'One table would repeat each member\'s details on every sign-up, and each event\'s details too.',
  b:'Two tables hold members and events, but there is nowhere to record which member signed up for which event.',
  c:'Members and events are the two kinds of thing, and because both sides of signing up are “many”, the sign-ups need a table of their own that links them.',
  d:'No criterion asks to store organisers; the organiser is the person using the system.'}},
tasks:{
 2:{done:'Two entities become tables, three facts become columns, and one verb becomes a link.',
  hint:'ask “does the story keep many of these?” (entity), “is it one fact about one thing?” (attribute), or “does it connect two things?” (relationship).',
  goals:{things:['member','event'],facts:['email','date','when'],link:['signs']},
  items:{
   member:{label:'member',ok:'entity',why:{entity:'the club keeps many members, each with its own facts, so it is a table.',attr:'a member has facts of its own (name, email), so it is more than one column.',rel:'a member is a thing, not a link; “signs up for” is the link.'}},
   event:{label:'event',ok:'entity',why:{entity:'the club keeps many events, each with a title, date and capacity, so it is a table.',attr:'an event has facts of its own, so it needs its own table.',rel:'an event is a thing that members link to.'}},
   email:{label:'email address',ok:'attr',why:{entity:'an email is one fact about one member, not a kind of thing with facts of its own.',attr:'it is a fact about one member, so it is a column in members.',rel:'it does not connect two things; it describes a member.'}},
   date:{label:'date of an event',ok:'attr',why:{entity:'a date is one fact about one event.',attr:'it describes one event, so it is a column in events.',rel:'it describes an event rather than linking two things.'}},
   signs:{label:'signs up for',ok:'rel',why:{entity:'it is a verb linking members and events, not a thing by itself.',attr:'it is not a fact about one member or one event; it connects them.',rel:'it links members and events, so it becomes keys.'}},
   when:{label:'when each sign-up was made',ok:'attr',why:{entity:'it is a single fact, not a kind of thing.',attr:'it is a fact about the sign-up link itself, not about a member or an event; the next activity places it.',rel:'it does not link anything new; it describes a link that already exists.'}}}},
 3:{done:'members and events each get an <code>id</code> primary key; <code>registrations</code> links them with two foreign keys and holds <code>registered_at</code>.',
  hint:'many members and many events means neither table can hold a single link column.',
  goals:{keys:['mpk','epk'],link:['link','fk','time']},
  items:{
   mpk:{label:'Primary key of members',ok:'id',why:{id:'<code>id</code> is unique and always present, so it identifies each member.',name:'two members can share a name, so <code>name</code> cannot be a primary key.',none:'every table needs a primary key so each row can be identified.'}},
   epk:{label:'Primary key of events',ok:'id',why:{id:'<code>id</code> identifies each event, even when two events share a title.',title:'titles can repeat, for example a weekly “Book night”.',none:'every table needs a primary key.'}},
   link:{label:'The link',ok:'junction',why:{mcol:'one <code>event_id</code> column holds one event, but a member signs up for many.',ecol:'one <code>member_id</code> column holds one member, but an event has many.',junction:'many-to-many becomes a junction table, one row per sign-up.'}},
   fk:{label:'registrations.member_id',ok:'fk',why:{fk:'it must match an existing <code>members.id</code>, so it is a foreign key.',copy:'copying names repeats data and goes wrong when a name changes; store the key instead.',pk:'the primary key of members is <code>members.id</code>; <code>registrations.member_id</code> only points at it.'}},
   time:{label:'registered_at',ok:'registrations',why:{members:'a member signs up many times, so one column in members cannot hold every time.',events:'an event has many sign-ups, so one column in events cannot hold them all.',registrations:'each registrations row is one sign-up, so its time belongs there.'}}}},
 4:{done:'Three columns and one key are missing; the junction table already meets criterion 3.',
  hint:'for each criterion, point to the exact table and column that would store it.',
  goals:{crit:['c1','c2','c3','c4'],rule:['pk']},
  items:{
   c1:{label:'Criterion 1',ok:'col',why:{met:'there is no email column in members.',col:'members has <code>name</code> but no email, so an email column is missing.',tbl:'the members table exists; it only lacks a column.',key:'the keys are fine here; a fact is missing.'}},
   c2:{label:'Criterion 2',ok:'col',why:{met:'there is no capacity column in events.',col:'events has <code>title</code> and <code>event_date</code> but no capacity, so a capacity column is missing.',tbl:'the events table exists; it only lacks a column.',key:'the keys are fine here; a fact is missing.'}},
   c3:{label:'Criterion 3',ok:'met',why:{met:'registrations pairs <code>member_id</code> with <code>event_id</code>, so many-to-many is covered.',col:'no column is missing for this criterion; the junction table covers it.',tbl:'the junction table registrations is already there.',key:'both foreign keys are there.'}},
   c4:{label:'Criterion 4',ok:'col',why:{met:'nothing stores when a sign-up happened.',col:'registrations needs a <code>registered_at</code> column, one value per sign-up.',tbl:'registrations is the right table; it only lacks the column.',key:'this is a fact to store, not a key.'}},
   pk:{label:'Primary key rule',ok:'key',why:{met:'registrations has no primary key in the draft.',col:'no ordinary column is missing; the table lacks a key.',tbl:'all three tables exist.',key:'registrations needs a primary key, and its pair of foreign keys can serve, which also stops the same pairing being stored twice.'}}}},
 5:{done:'A course is an entity, so it gets <code>courses (id, name)</code>; the many side, assignments, holds <code>course_id</code>; and each other fact stays with what it describes.',
  preview:preview,
  tableLabel:{students:'students',assignments:'assignments',grades:'grades',courses:'a new table, courses'},
  goals:{courses:['cid','cname'],link:['link'],rest:['due','mark']},
  items:{
   cid:{label:'id, which identifies each course',ok:'courses',why:{students:'students already has its own <code>id</code>; a course needs an identity of its own.',assignments:'assignments already has its own <code>id</code>; a course needs a table that it identifies.',grades:'a grade is not a course, so a course\'s key cannot live there.',courses:'a course has facts of its own, so it is an entity with its own table and key.'}},
   cname:{label:'name, a course\'s name',ok:'courses',why:{students:'that name would describe a student, not a course.',assignments:'storing the course name on every assignment repeats it, and a typo makes one course look like two.',grades:'a course name has nothing to do with one student\'s mark.',courses:'the name is one fact about one course, so it is a column in courses.'}},
   link:{label:'course_id, the link to a course',ok:'assignments',why:{students:'the story links assignments to courses, not students.',assignments:'each assignment has exactly one course and a course has many assignments, so the foreign key sits on the many side.',grades:'a grade belongs to an assignment; the course link belongs to the assignment itself, once.',courses:'one column in courses could hold only one assignment, but a course has many.'}},
   due:{label:'due_on, an assignment\'s due date',ok:'assignments',why:{students:'a due date describes an assignment, not a student.',assignments:'it is one fact about one assignment.',grades:'every grade for the assignment would repeat the same date.',courses:'a course has many assignments, each with its own due date.'}},
   mark:{label:'mark, one student\'s mark on one assignment',ok:'grades',why:{students:'a student has many marks, one per assignment.',assignments:'an assignment has many marks, one per student.',grades:'each grades row is one student on one assignment, so the mark belongs there.',courses:'a mark belongs to one student and one assignment, not to a course.'}}}}}
};})();
