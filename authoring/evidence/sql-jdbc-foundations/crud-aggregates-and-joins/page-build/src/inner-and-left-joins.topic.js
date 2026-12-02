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
/* Each ORDER BY key as PostgreSQL reads it: a number is a position in the select list, and a bare name that matches
   an output column name is that output column; anything else is the key itself. col is the column a key sorts by. */
var SORTKEYS=function(o,rep){var outs=[],lab=function(e){return e.col?e.col:e.op==='call'?e.name:e.op==='case'?'case':e.op==='exists'?'exists':'?column?';};
  (o.st.items||[]).forEach(function(it){
    if(it.star){(o.st.from||[]).forEach(function(f){var t=rep.db&&rep.db[f.name];if(!t||f.fn||(it.qual&&(f.alias||f.name)!==it.qual)){return;}t.def.cols.forEach(function(c){outs.push({e:{col:c.name},name:c.name});});});return;}
    outs.push({e:it.e,name:it.alias||lab(it.e)});});
  return (o.st.order||[]).map(function(k){var e=k.e||{},x=e,hit;
    if('lit' in e&&e.type==='int'&&outs[e.lit-1]){x=outs[e.lit-1].e;}
    else if(e.col&&!e.qual){hit=outs.filter(function(u){return u.name===e.col;})[0];if(hit){x=hit.e;}}
    return {e:x,desc:k.desc,col:x.col?x.col:(e.col||null)};});};
var TOPIC={
predict:{correct:'c',
 why:{a:'A NULL title for an unmatched row is what a <code>LEFT JOIN</code> does, which you meet in Activity 3. An inner join leaves the row out instead.',
  b:'<code>ON</code> pairs rows only where the two <code>instructor_id</code> values are equal, so Mara is never paired with other instructors’ courses.',
  c:'An inner join returns only the pairs of rows for which <code>ON</code> is true, and no course row has <code>instructor_id</code> 1, so Mara is left out. This is how a person quietly goes missing from a report: if the request was for every instructor, the inner join gave no warning that Mara was dropped.',
  d:'Having no match is normal for a join, not an ERROR. The row is simply left out of the result.'}},
sql:{
2:{file:'enrolled-students.sql',goals:['rows','join'],starter:'-- TODO: Join students to enrollments on student_id,\n--       showing name and course_id.\n\n-- TODO: Sort by name, then course_id.\n\n',
  fallback:'Write one SELECT that inner-joins students to enrollments on student_id, shows name and course_id, and sorts by name, then course_id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['Ana','101'],['Ana','102'],['Ben','101'],['Ben','103'],['Chen','101'],['Chen','102'],['Dina','102'],['Dina','103'],['Eli','101']];
    var picked=H.pick(o.res,['name','course_id']),two=o.res.cols.length===2&&picked,rows=two||H.rows(o.res),cols=!!two,keys=(o.st.order||[]).length;
    if(cols&&H.sameSet(rows,want)){done.rows=true;}
    if(done.rows&&H.sameList(rows,want)&&keys>=2){done.join=true;}
    else if(done.rows&&keys===0){near=true;notes.push('Your rows are right, and here they happen to come out in order, but without ORDER BY PostgreSQL does not promise any order. Under the second TODO, add an ORDER BY line: name first, then course_id.');}
    else if(done.rows&&H.sameList(rows,want)){near=true;notes.push('Your rows are right, but a student with two courses can get them in either order on a real server. In your ORDER BY line, add course_id after name.');}
    else if(done.rows){near=true;notes.push('You have the right 9 rows in a different order. In your ORDER BY line, sort by name first, then course_id.');}
    else if(H.sameSet(rows,want)){near=true;notes.push('Your rows are right. In your SELECT line, keep the column names <code>name</code> and <code>course_id</code>: remove any AS that renames them.');}
    else if(picked&&o.res.cols.length>2&&H.sameSet(picked,want)){near=true;notes.push('Your rows are right, but the result has extra columns. In your SELECT line, list only <code>name</code> and <code>course_id</code>.');}
    else if(picked&&picked.some(function(r){return r[0]==='Femi';})){notes.push('Femi appears with no course_id: that is what a LEFT JOIN does. The class list needs only students who are enrolled, so use INNER JOIN.');}
    else{notes.push('Output should show 9 rows, one per enrollment, each with its student’s name. Check that FROM names students, INNER JOIN names enrollments, and ON compares their two student_id columns.');}
    return {done:done,notes:notes,near:near};}},
3:{file:'instructor-courses.sql',goals:['rows','nulls'],starter:'-- TODO: Keep every instructor with LEFT JOIN, in columns\n--       named instructor and course (the course\'s title).\n\n-- TODO: Sort by the instructor\'s id, then the course\'s id.\n\n',
  fallback:'Write one SELECT with instructors on the left of LEFT JOIN courses, joined on instructor_id, with result columns named instructor and course, where course is the course\'s title, sorted by the instructor\'s id, then the course\'s id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['Mara',null],['Tomas','SQL Basics'],['Priya','Java Foundations'],['Priya','Data Modeling'],['Ken','Intro to Testing']];
    var ids=[['Mara',null],['Tomas','101'],['Priya','102'],['Priya','103'],['Ken','105']];
    var picked=o.res.cols.length===2&&H.pick(o.res,['instructor','course']),rows=picked||H.rows(o.res),cols=!!picked,keys=(o.st.order||[]).length;
    var names=rows.map(function(r){return r[0];}),titles=rows.map(function(r){return r[1];});
    if(cols&&H.sameSet(rows,want)){done.rows=true;}
    if(done.rows&&H.sameList(rows,want)&&keys>=2){done.nulls=true;}
    else if(done.rows&&keys===0){near=true;notes.push('Your rows are right, and here they happen to come out in order, but without ORDER BY PostgreSQL does not promise any order. Under the second TODO, add an ORDER BY line: the instructor’s id first, then the course’s id.');}
    else if(done.rows&&H.sameList(rows,want)){near=true;notes.push('Your rows are right, but Priya’s two courses can come out in either order on a real server. In your ORDER BY line, add the course’s id as a second sort column.');}
    else if(done.rows){near=true;notes.push('You have the right 5 rows in a different order. In your ORDER BY line, sort by the instructor’s id first, then the course’s id.');}
    else if(H.sameSet(rows,want)){near=true;notes.push('Your rows are right. In your SELECT line, name the two columns with AS: <code>instructor</code> and <code>course</code>.');}
    else if(o.res.cols.length>2&&H.sameSet(H.pick(o.res,['instructor','course'])||[],want)){near=true;notes.push('Your rows are right, but the result has extra columns. In your SELECT line, list only <code>instructor</code> and <code>course</code>.');}
    else if(H.sameSet(rows,ids)){notes.push('Every instructor is there, but the course column shows each course’s id. The staffing report needs each course’s title in that column, from the <code>title</code> column of <code>courses</code>.');}
    else if(titles.indexOf('104')>=0){notes.push('Course 104 appears with no instructor, so courses is acting as your left table. Swap them: instructors before LEFT JOIN, courses after it.');}
    else if(titles.indexOf('Web Basics')>=0||names.indexOf('Web Basics')>=0){notes.push('Web Basics appears, so courses is acting as your left table. Swap them: instructors before LEFT JOIN, courses after it.');}
    else if(names.indexOf('Mara')<0&&(titles.indexOf('SQL Basics')>=0||titles.indexOf('101')>=0)){notes.push('Mara is missing: your join left out the instructor with no course, as an inner join does. Use LEFT JOIN, with instructors before it and courses after it.');}
    else{notes.push('Expect 5 rows: Mara once with a NULL course, Tomas once, Priya twice and Ken once.');}
    return {done:done,notes:notes,near:near};}},
4:{file:'student-load.sql',goals:['zero','rows'],starter:'-- TODO: Show student_id, name and course_count, the number\n--       of courses each student takes.\n\n-- TODO: Keep every student, even one with no enrollment,\n--       one row per student, sorted by student_id.\n\n',
  fallback:'Write one SELECT that lists every student with student_id, name and course_count, the number of courses they take (0 for a student with none), sorted by student_id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    var grp=H.errors(rep).some(function(e){return /must appear in the GROUP BY clause/.test(e.error);});
    if(!o){if(grp){notes.push('One row per student means one group per student: under the second TODO, list the student’s <code>student_id</code> and <code>name</code> in GROUP BY.');}
      else if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['1','Ana','2'],['2','Ben','2'],['3','Chen','2'],['4','Dina','2'],['5','Eli','1'],['6','Femi','0']],six=want.map(function(r){return [r[0],r[1]];});
    var cols=o.res.cols,idn=H.pick(o.res,['student_id','name']),cnt=H.pick(o.res,['student_id','name','course_count']);
    var other=!cnt&&idn&&cols.length===3?cols.filter(function(c){return c!=='student_id'&&c!=='name';})[0]:null;
    var vals=cnt||(other?H.pick(o.res,['student_id','name',other]):null),extra=cols.length>3;
    var femi=vals?vals.filter(function(r){return r[0]==='6';})[0]:null,low=vals?vals.some(function(r){var w=want.filter(function(x){return x[0]===r[0];})[0];return w&&+r[2]<+w[2];}):false;
    var ks=SORTKEYS(o,rep),firstId=ks.length>0&&ks[0].col==='student_id';
    if(cnt&&H.sameSet(cnt,want)){done.zero=true;}
    if(idn&&!extra&&H.sameList(idn,six)&&firstId){done.rows=true;}
    if(!idn){notes.push('Your result needs columns named <code>student_id</code> and <code>name</code>. In your SELECT line, under the first TODO, list them before the count.');}
    else if(vals&&!femi&&idn.length===5){notes.push('Femi (student 6) is missing: she has no enrollment, and your join keeps only students with a match. Use LEFT JOIN with <code>students</code> on the left, so every student stays.');}
    else if(femi&&femi[2]==='1'){notes.push('Femi shows 1, but she takes no course. The LEFT JOIN gives her one row whose <code>enrollments</code> columns are NULL, and your <code>COUNT</code> counts that row. Count a column from <code>enrollments</code> that is never NULL in a real match, such as the join key.');}
    else if(femi&&femi[2]==='0'&&low){notes.push('Femi shows 0, but some counts are too low: Ana takes 2 courses. The column you count is NULL in some real enrollments, such as a grade not given yet, and <code>COUNT</code> skips those. Count a column that is never NULL in a real match, such as the join key.');}
    else if(other&&H.sameSet(vals,want)){near=true;notes.push('Your counts are right, but their column is named <code>'+other+'</code>. In your SELECT line, name it <code>course_count</code> with AS.');}
    else if(!cnt&&!extra){notes.push('Add a third column named <code>course_count</code> to your SELECT line: the number of courses each student takes.');}
    else if(extra&&!done.zero){notes.push('The result has extra columns. In your SELECT line, list only <code>student_id</code>, <code>name</code> and <code>course_count</code>.');}
    else if(!done.zero){notes.push('Compare Output with the enrollments table: Ana, Ben, Chen and Dina take 2 courses each, Eli takes 1 and Femi none. Check that you group by the student, one row each.');}
    if(done.zero&&!done.rows){near=true;
      if(extra){notes.push('Your counts are right, but the result has extra columns. In your SELECT line, list only <code>student_id</code>, <code>name</code> and <code>course_count</code>.');}
      else if(!ks.length){notes.push('Your rows are right, but without ORDER BY PostgreSQL does not promise any order. Under the second TODO, end the query with an ORDER BY line that sorts by student_id.');}
      else if(!firstId&&ks[0].col===null){notes.push('Your rows are right. This practice check compares the first sort key with a column, so sort by the column itself rather than by a calculation on it.');}
      else if(!firstId){notes.push('Your rows are right, but the list must be sorted by student_id, and your first sort key is another column. In your ORDER BY line, put student_id first.');}
      else{notes.push('Your rows are right, but not from the lowest student_id up. In your ORDER BY line, sort student_id from low to high.');}}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
