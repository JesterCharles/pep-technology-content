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
var STUDENTS0=[['1','Ana','ana@example.com','Leeds'],['2','Ben','ben@example.com','York'],['3','Chen','chen@example.com',null],['4','Dina','dina@example.com','Leeds'],['5','Eli','eli@example.com','Bristol'],['6','Femi','femi@example.com',null]];
var ENROLL0=[['1','101','82'],['1','102',null],['2','101','67'],['2','103','74'],['3','101',null],['3','102','58'],['4','102','91'],['4','103',null],['5','101','45']];
var TOPIC={
predict:{correct:'b',
 why:{a:'<code>UPDATE</code> has no idea of a first row. Without a <code>WHERE</code> clause it targets every row.',
  b:'With no <code>WHERE</code> clause, <code>UPDATE</code> changes every row in the table, so all 5 fees become 0. A missing <code>WHERE</code> is a well-known way to damage a shared table in one keystroke; the preview habit in Activity 3 exists to prevent it.',
  c:'<code>WHERE</code> is optional. Leaving it out is allowed, which is exactly what makes this mistake easy to make.',
  d:'<code>fee</code> is a numeric column with no rule against 0, so 0 is a valid value and no ERROR is raised.'}},
sql:{
 2:{file:'students.sql',goals:['cols','rows'],
  starter:"-- TODO: Name the four columns of students.\n\n-- TODO: Give students 7 and 8 as two rows after one VALUES.\n\n-- This query shows the table after your INSERT runs.\nSELECT student_id, name, email, city FROM students ORDER BY student_id;\n",
  fallback:'Write one INSERT that names its columns and adds student 7 (Gus, gus@example.com, Hull) and student 8 (Hana, hana@example.com, no city).',
  check:function(rep,H){var done={},notes=[],near=false,want7=['7','Gus','gus@example.com','Hull'],want8=['8','Hana','hana@example.com',null];
   var ins=H.of(rep,'insert','students'),final=H.table(rep,'students');
   var both=ins.filter(function(o){var rows=o.changed.map(function(r){return r.map(H.show);});return rows.some(function(r){return r[0]==='7';})&&rows.some(function(r){return r[0]==='8';});})[0];
   var has7=final.filter(function(r){return r[0]==='7';})[0],has8=final.filter(function(r){return r[0]==='8';})[0];
   var exact=has7&&has8&&H.sameList(has7,want7)&&H.sameList(has8,want8)&&final.length===8;
   if(!ins.length&&!H.errors(rep).length){notes.push('No INSERT into students ran yet. Write it on the empty lines under the two TODOs.');}
   var ragged=ins.some(function(o){var rs=o.st.rows||[];return rs.some(function(r){return r.length!==rs[0].length||(o.st.cols&&r.length!==o.st.cols.length);});});
   if(ragged){notes.push('One of your rows has a different number of values from the others. PostgreSQL requires every row after VALUES to have the same number of values, one for each named column; this practice editor did not stop it, so count the values in each row.');}
   else if(exact&&both){done.rows=true;}
   else if(exact){near=true;notes.push('Both rows are right, but they came from two INSERT statements. Put both bracketed rows after one VALUES, separated by a comma, and delete the second INSERT.');}
   else if(has7||has8){notes.push('Compare students 7 and 8 in Output with the task, letter by letter: the spelling, the single quotes around text, and Hana\'s city, which should be NULL without quotes.');}
   if(both&&both.st.cols){done.cols=true;}else if(ins.length&&ins.some(function(o){return !o.st.cols;})){if(exact){near=true;}notes.push('In your INSERT line, name the four columns in brackets after <code>students</code>, before VALUES.');}
   return {done:done,notes:notes,near:near};}},
 3:{file:'move.sql',goals:['preview','one','ret'],
  starter:"-- TODO: Preview the row your WHERE will change.\n\n-- TODO: Set that row's city to Hull, with the same WHERE.\n\n-- TODO: Before the semicolon, return student_id, name and city.\n\n",
  fallback:'Write a SELECT that lists only Ben\'s row (student 2), then an UPDATE with the same WHERE that sets his city to Hull and returns student_id, name and city.',
  check:function(rep,H){var done={},notes=[],near=false,ups=H.of(rep,'update','students'),outs=rep.outcomes||[];
   if(!ups.length){if(!H.errors(rep).length){notes.push('No UPDATE of students ran yet. Write it under the second TODO.');}return {done:done,notes:notes};}
   var u=ups[0],ids=u.changed.map(function(r){return H.show(r[0]);}),final=H.table(rep,'students');
   var want=STUDENTS0.map(function(r){return r[0]==='2'?['2','Ben','ben@example.com','Hull']:r;});
   var noWhere=!u.st.where;
   if(noWhere){notes.push('Your UPDATE has no WHERE, so it changed every row of students, all '+u.count+' of them. Add the WHERE you previewed to the UPDATE, so it changes only Ben\'s row.');}
   else if(ups.length===1&&H.sameSet(final,want)){done.one=true;}
   else if(u.count>1){notes.push('Your UPDATE changed '+u.count+' rows: its WHERE matched more than Ben. Put that same WHERE in your preview SELECT to see everything it matches, then narrow it.');}
   else if(u.count===0){notes.push('Your UPDATE changed 0 rows: its WHERE matched nothing. Check the value it compares with against Ben\'s row in the table.');}
   else{notes.push('Compare the students table with the task: only Ben\'s city should change, to Hull.');}
   var before=outs.slice(0,outs.indexOf(u)).filter(function(o){return o.res&&o.st.from&&o.st.from.some(function(f){return f.name==='students';});});
   if(before.some(function(o){var k=H.pick(o.res,['student_id'])||H.pick(o.res,['name']);if(!k){return false;}var key=H.pick(o.res,['student_id'])?ids:u.changed.map(function(r){return H.show(r[1]);});return H.sameSet(k,key.map(function(x){return [x];}));})){done.preview=true;}
   else if(!before.length){if(done.one){near=true;}notes.push('Under the first TODO, before the UPDATE, add a SELECT on students with the same WHERE, so you see the row before you change it.');}
   else if(!noWhere){notes.push('Your preview SELECT lists different rows from the one the UPDATE changed. In the SELECT line, include student_id and use exactly the UPDATE\'s WHERE.');}
   var rr=u.ret?H.pick(u.ret,['student_id','name','city']):null;
   if(rr&&done.one&&H.sameList(rr,[['2','Ben','Hull']])){done.ret=true;}
   else if(!u.ret){if(done.one){near=true;}notes.push('At the end of your UPDATE, before the semicolon, add RETURNING with student_id, name and city.');}
   else if(!rr){if(done.one){near=true;}notes.push('Your RETURNING should list student_id, name and city.');}
   return {done:done,notes:notes,near:near&&done.one};}},
 4:{file:'fix-records.sql',goals:['del','upd'],explain:false,
  starter:"-- TODO: Remove only student 4's enrollment in course 102.\n\n-- TODO: Change only Femi's email to femi.o@example.com.\n\n",
  fallback:'Write a DELETE that removes only student 4\'s enrollment in course 102, and an UPDATE that changes only Femi\'s email (student 6) to femi.o@example.com.',
  check:function(rep,H){var done={},notes=[],near=false,dels=H.of(rep,'delete','enrollments'),ups=H.of(rep,'update','students');
   var fe=H.table(rep,'enrollments'),fs=H.table(rep,'students'),errs=H.errors(rep);
   var wantE=ENROLL0.filter(function(r){return !(r[0]==='4'&&r[1]==='102');});
   var wantS=STUDENTS0.map(function(r){return r[0]==='6'?['6','Femi','femi.o@example.com',null]:r;});
   if(H.sameSet(fe,wantE)){done.del=true;}
   else if(!dels.length){if(!errs.length){notes.push('No DELETE from enrollments ran yet. Write it on the empty line under the first TODO.');}}
   else if(fe.length<ENROLL0.length-1){notes.push('Your DELETE removed '+(ENROLL0.length-fe.length)+' enrollments: its WHERE matched more than student 4\'s course 102. Name both key columns, student_id and course_id, joined so that both must hold.');}
   else if(fe.length===ENROLL0.length){notes.push('Your DELETE removed 0 rows: its WHERE matched nothing. Check the values it compares with against the enrollments table.');}
   else{notes.push('Your DELETE removed a different enrollment. Compare the values in its WHERE with student 4\'s row for course 102.');}
   var upErr=errs.filter(function(o){return o.type==='update';})[0];
   if(H.sameSet(fs,wantS)){done.upd=true;}
   else if(upErr&&/duplicate key/.test(upErr.error)){notes.push('PostgreSQL refused your UPDATE: its WHERE matched more than Femi\'s row, or it has no WHERE, and two students cannot share one email. Aim the WHERE at Femi\'s row alone.');}
   else if(!ups.length){if(!errs.length){notes.push('No UPDATE of students ran yet. Write it on the empty line under the second TODO.');}}
   else if(ups[0].count===0){notes.push('Your UPDATE changed 0 rows: its WHERE matched nothing. Check the value it compares with against Femi\'s row.');}
   else{notes.push('Compare the students table with the task: only Femi\'s email should change, to femi.o@example.com, spelled exactly.');}
   near=!!(done.del||done.upd);
   return {done:done,notes:notes,near:near};}}}
};
/* /sql-practice page data */
