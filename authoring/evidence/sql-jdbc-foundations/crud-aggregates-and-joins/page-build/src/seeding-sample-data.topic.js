/* sql-practice@1 page data */
var SQL_TABLES={tables:[
{name:'instructors',cols:[{name:'instructor_id',type:'int',notnull:true,pk:true},{name:'name',type:'text',notnull:true},{name:'lead_id',type:'int'}],
 keys:[{name:'instructors_pkey',cols:['instructor_id']}],fks:[{name:'instructors_lead_id_fkey',col:'lead_id',table:'instructors',ref:'instructor_id'}],
 rows:[[1,'Mara',null],[2,'Tomas',1],[3,'Priya',1],[4,'Ken',2]]},
{name:'courses',cols:[{name:'course_id',type:'int',notnull:true,pk:true},{name:'title',type:'text',notnull:true},{name:'credits',type:'int',notnull:true},{name:'fee',type:'num',precision:6,scale:2},{name:'instructor_id',type:'int'}],
 keys:[{name:'courses_pkey',cols:['course_id']}],fks:[{name:'courses_instructor_id_fkey',col:'instructor_id',table:'instructors',ref:'instructor_id'}],
 rows:[[101,'SQL Basics',3,{dec:'120.00'},2],[102,'Java Foundations',4,{dec:'150.00'},3],[103,'Data Modeling',3,null,3],[104,'Web Basics',2,{dec:'80.00'},null],[105,'Intro to Testing',2,{dec:'90.00'},4]]},
{name:'students',cols:[{name:'student_id',type:'int',notnull:true,pk:true},{name:'name',type:'text',notnull:true},{name:'email',type:'text',notnull:true},{name:'city',type:'text'}],
 keys:[{name:'students_pkey',cols:['student_id']},{name:'students_email_key',cols:['email']}],fks:[],
 rows:[[1,'Ana','ana@example.com','Leeds'],[2,'Ben','ben@example.com','York'],[3,'Chen','chen@example.com',null],[4,'Dina','dina@example.com','Leeds'],[5,'Eli','eli@example.com','Bristol'],[6,'Femi','femi@example.com',null]]},
{name:'enrollments',cols:[{name:'student_id',type:'int',notnull:true},{name:'course_id',type:'int',notnull:true},{name:'grade',type:'int'}],
 keys:[{name:'enrollments_pkey',cols:['student_id','course_id']}],fks:[{name:'enrollments_student_id_fkey',col:'student_id',table:'students',ref:'student_id'},{name:'enrollments_course_id_fkey',col:'course_id',table:'courses',ref:'course_id'}],
 rows:[[1,101,82],[1,102,null],[2,101,67],[2,103,74],[3,101,null],[3,102,58],[4,102,91],[4,103,null],[5,101,45]]}
]};
var EMPTY_TABLES={tables:SQL_TABLES.tables.map(function(t){return {name:t.name,cols:t.cols,keys:t.keys,fks:t.fks,rows:[]};})};
var SEED_START="-- TODO: Order these INSERTs so each foreign key points at a row added above it.\n-- TODO: Keep every value as it is.\nINSERT INTO enrollments (student_id, course_id, grade) VALUES (1, 101, 82), (2, 101, 67);\nINSERT INTO courses (course_id, title, credits, fee, instructor_id) VALUES (101, 'SQL Basics', 3, 120.00, 2);\nINSERT INTO students (student_id, name, email, city) VALUES (1, 'Ana', 'ana@example.com', 'Leeds'), (2, 'Ben', 'ben@example.com', 'York');\nINSERT INTO instructors (instructor_id, name, lead_id) VALUES (1, 'Mara', NULL), (2, 'Tomas', 1);\n";
var ENROLL0=[['1','101','82'],['1','102',null],['2','101','67'],['2','103','74'],['3','101',null],['3','102','58'],['4','102','91'],['4','103',null],['5','101','45']];
var TOPIC={
predict:{correct:'b',
 why:{
 a:'An ordinary foreign key is checked as soon as the statement finishes, so PostgreSQL does not keep the row while it waits for the student.',
 b:'The enrollment points at student 1, who does not exist yet, so PostgreSQL rejects the statement with a foreign key ERROR and adds nothing. This exact ERROR is what a teammate sees when a seed script runs its statements in the wrong order, and its DETAIL line names the missing parent row to insert first.',
 c:'PostgreSQL never quietly changes your value. Rejecting the row is the whole point of the constraint.',
 d:'Nothing waits: the statement fails at once with an ERROR.'}},
sql:{
 2:{file:'seed.sql',goals:['clean','all'],tables:EMPTY_TABLES,starter:SEED_START,
  starterNote:'That is still the starting order, so the first statement fails. Move whole lines so a table that others point at comes first, then press <em>Run</em>.',
  fallback:'Reorder the four INSERT statements, without changing values, so each foreign key points at a row that already exists.',
  check:function(rep,H){var done={},notes=[],errs=H.errors(rep);
   var want={instructors:[['1','Mara',null],['2','Tomas','1']],courses:[['101','SQL Basics','3','120.00','2']],students:[['1','Ana','ana@example.com','Leeds'],['2','Ben','ben@example.com','York']],enrollments:[['1','101','82'],['2','101','67']]};
   if(!errs.length&&H.selects(rep).length+H.of(rep,'insert').length>0){done.clean=true;}
   else if(errs.length>1){notes.push(errs.length+' statements failed. Fix the first one first: the statements after it may be waiting on the same missing rows.');}
   var ok=Object.keys(want).every(function(t){return H.sameSet(H.table(rep,t),want[t]);});
   if(ok){done.all=true;}else if(!errs.length){notes.push('Some seed rows are missing or changed. Keep all four statements and their values exactly; only their order should change.');}
   return {done:done,notes:notes};}},
 3:{file:'bulk.sql',goals:['one','thirty'],tables:EMPTY_TABLES,
  starter:"-- TODO: Add students 1 to 30 in one INSERT ... SELECT over generate_series.\n\n-- TODO: Build each name and email from the series number.\n\n-- This query shows students 1 and 30 after your INSERT runs.\nSELECT student_id, name, email FROM students WHERE student_id IN (1, 30) ORDER BY student_id;\n",
  fallback:'Write one INSERT ... SELECT over generate_series that adds students 1 to 30, named Student 1 to Student 30, with emails student1@example.com to student30@example.com.',
  check:function(rep,H){var done={},notes=[],near=false,rows=H.table(rep,'students'),want=[];
   for(var i=1;i<=30;i++){want.push([String(i),'Student '+i,'student'+i+'@example.com',null]);}
   var ins=H.of(rep,'insert','students');
   if(!ins.length&&!H.errors(rep).length){notes.push('No INSERT into students ran yet. Write your INSERT ... SELECT on the empty lines under the two TODOs.');}
   if(H.sameSet(rows,want)){done.thirty=true;}
   else if(rows.length){var bad=rows.filter(function(r){var n=+r[0];return !(n>=1&&n<=30&&r[1]==='Student '+n&&r[2]==='student'+n+'@example.com'&&r[3]===null);})[0];
     if(bad){var n=+bad[0];notes.push('Compare this row with the pattern in the task: '+bad.map(function(v){return v===null?'NULL':v;}).join(', ')+(bad[1]!=='Student '+n?'. Its name should read Student '+n+', with a space.':(bad[2]!=='student'+n+'@example.com'?'. Its email should read student'+n+'@example.com.':'.')));}
     else{notes.push('The table holds '+rows.length+' rows, all in the right pattern. Check that the series runs from 1 to 30.');}}
   if(ins.length===1&&ins[0].st.query&&ins[0].count===30){done.one=true;}
   else if(ins.some(function(o){return o.st.rows;})){if(done.thirty){near=true;}notes.push('Your rows are right'+(done.thirty?'':' so far')+', but listing them after VALUES does not scale. Use INSERT ... SELECT over generate_series, as in the Tutor example.');}
   return {done:done,notes:notes,near:near};}},
 4:{file:'seed-rest.sql',goals:['order','gen'],
  starter:"-- A teammate already loaded students 1 to 6 with:\n-- \\copy students (student_id, name, email, city) FROM 'students.csv' WITH (FORMAT csv, HEADER)\n\n-- TODO: Add instructor 5 and course 106, in an order the foreign keys accept.\n\n-- TODO: Enroll students 1 to 6 in course 106 with one INSERT ... SELECT.\n\n",
  fallback:'Add instructor 5 (Rosa, lead 1) and course 106 (Linux Basics, 3 credits, fee 110.00, taught by instructor 5) in an order the foreign keys accept, then enroll students 1 to 6 in course 106 with one INSERT ... SELECT.',
  check:function(rep,H){var done={},notes=[],near=false,errs=H.errors(rep);
   var fi=H.table(rep,'instructors'),fc=H.table(rep,'courses'),fe=H.table(rep,'enrollments');
   var rosa=fi.filter(function(r){return r[0]==='5';})[0],c106=fc.filter(function(r){return r[0]==='106';})[0];
   var parentErr=errs.filter(function(o){return o.st&&(o.st.table==='instructors'||o.st.table==='courses');});
   var rosaOk=rosa&&H.sameList(rosa,['5','Rosa','1']),cOk=c106&&H.sameList(c106,['106','Linux Basics','3','110.00','5']);
   if(rosaOk&&cOk&&!parentErr.length){done.order=true;}
   else if(!rosa&&!c106&&!errs.length){notes.push('Neither Rosa nor course 106 was added yet. Write their INSERTs on the empty lines under the first TODO.');}
   else if(!parentErr.length){
     if(!rosa){notes.push('Rosa is missing: add instructor 5, Rosa, with lead_id 1, before course 106.');}
     else if(!rosaOk){notes.push('Compare instructor 5 with the task: name Rosa, lead_id 1.');}
     if(!c106){notes.push('Course 106 is missing: add it after Rosa.');}
     else if(!cOk){notes.push('Compare course 106 with the task: Linux Basics, 3 credits, fee 110.00, instructor_id 5.');}}
   var want6=[1,2,3,4,5,6].map(function(i){return [String(i),'106',null];});
   var wantE=ENROLL0.concat(want6);
   var gens=H.of(rep,'insert','enrollments').filter(function(o){return o.st.query;});
   var vals=H.of(rep,'insert','enrollments').filter(function(o){return o.st.rows;});
   var g=gens.filter(function(o){return H.sameSet(o.changed.map(function(r){return r.map(H.show);}),want6);})[0];
   if(g&&gens.length===1&&!vals.length&&H.sameSet(fe,wantE)){done.gen=true;}
   else if(vals.length){if(H.sameSet(fe,wantE)){near=true;}notes.push('Your enrollments came from rows listed after VALUES. Write one INSERT ... SELECT instead, like Activity 3\'s: its query gives each student_id, and course 106 is the same on every row.');}
   else if(gens.length===1&&!g){var n=gens[0].count;notes.push('Your INSERT ... SELECT added '+n+' enrollment'+(n===1?'':'s')+'; students 1 to 6 should each get one row for course 106, with no grade. Check the range or the query it reads from.');}
   else if(gens.length>1){notes.push('Use one INSERT ... SELECT for the six enrollments, not several.');}
   else if(!errs.length&&done.order){notes.push('No enrollments were added yet. Write the INSERT ... SELECT on the empty lines under the second TODO.');}
   return {done:done,notes:notes,near:near&&(done.order||done.gen)};}}}
};
/* /sql-practice page data */
