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
/* The ERROR notes for activities 3 and 4: HAVING that names an output column gets its own note; any other ERROR gets
   the page's plain-words reading. */
var ERRNOTE=function(rep,H){var o=H.errors(rep)[0],x;if(!o){return '';}
  if((x=/^column "([^"]+)" does not exist/.exec(String(o.error)))&&o.st&&(o.st.items||[]).some(function(it){return it.alias===x[1];})&&H.nodes(o.st.having,function(n){return n.col===x[1];}).length){
    return 'In the statement that starts on line '+o.line+', HAVING names the output column <code>'+x[1]+'</code>. PostgreSQL lets an output column\'s name be used in ORDER BY, but not in WHERE or HAVING. In HAVING, repeat the aggregate itself instead of its name.';}
  return H.explain(rep);};
var UNIQUE=function(rows){var seen={};return rows.every(function(r){if(seen[r[0]]){return false;}seen[r[0]]=1;return true;});};
var TOPIC={
predict:{correct:'c',
 why:{a:'PostgreSQL never picks a value at random for a column that is not grouped; it refuses to run the query.',
  b:'<code>COUNT</code> counts rows and does not join text together, and nothing else combines the names automatically.',
  d:'A column that is not allowed in the SELECT list does not cancel <code>GROUP BY</code>; PostgreSQL stops the whole query with an ERROR.',
  c:'<code>name</code> is neither in <code>GROUP BY</code> nor inside an aggregate, and the one Leeds row would have to show both Ana and Dina, so PostgreSQL stops with an ERROR. You will meet this ERROR whenever you write report queries, and it always means the same thing: add the column to <code>GROUP BY</code>, put it inside an aggregate, or remove it.'}},
sql:{
2:{file:'students-by-city.sql',goals:['groups','counts'],explain:false,
  starter:'-- TODO: Remove the column that is neither grouped nor aggregated.\n-- TODO: Name the count student_count and sort by city, NULL group last.\nSELECT city, name, COUNT(*) FROM students GROUP BY city;\n',
  starterNote:'That is still the starting query, which stops with an ERROR because <code>name</code> is neither grouped nor inside an aggregate. Edit its SELECT line as the two TODOs say, then press <em>Run</em>.',
  fallback:'Fix the starting query so it returns city and student_count for each city group, sorted by city with the NULL group last.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    var err=H.explain(rep);
    if(!o){notes.push(err||'No SELECT returned rows yet. Edit the SELECT line under the two TODOs.');return {done:done,notes:notes};}
    var cols=o.res.cols,ci=cols.length===2?cols.indexOf('city'):-1,other=ci>=0?cols[1-ci]:null;
    var rows=other&&other!=='city'?H.pick(o.res,['city',other]):H.rows(o.res),want=[['Bristol','1'],['Leeds','2'],['York','1'],[null,'2']],ks=SORTKEYS(o,rep);
    if(rows.length&&rows[0].length===2&&H.sameSet(rows,want)){done.groups=true;}
    else if(rows.length===6){notes.push('Output has one row per student, not per city. Group by city only, and remove the column that is neither grouped nor aggregated.');}
    else if(rows.length===4&&rows[0].length>2){notes.push('Your result has extra columns. In the SELECT line, keep only city and the count, as the first TODO says.');}
    else if(rows.length===4&&rows.some(function(r){return r[0]===null&&r[1]==='0';})){notes.push('The NULL city group shows 0: COUNT(city) skips NULLs. Count every row of each group with COUNT(*).');}
    else{notes.push('Expect one row each for Bristol, Leeds and York, and one for the NULL city group, with city and the count.');}
    if(done.groups){var named=H.sameSet(o.res.cols,['city','student_count']),sorted=H.sameList(rows,want)&&ks.length>0&&ks[0].col==='city';
      if(named&&sorted){done.counts=true;}
      else{near=true;
        if(!named){notes.push('Your groups are right. In the SELECT line, name the count column with AS student_count.');}
        if(!sorted){notes.push(ks.length?'Your groups are right, but the order is not. Sort by city only, low to high, so the NULL group comes last.':'Your groups are right, but without ORDER BY PostgreSQL does not promise any order. Before the semicolon, add an ORDER BY on city.');}}}
    if(err&&!(done.groups&&done.counts)){notes.unshift(err);near=false;}
    return {done:done,notes:notes,near:near};}},
3:{file:'busy-courses.sql',goals:['groups','having'],explain:false,
  starter:'-- TODO: Group enrollments by course with course_id and enrollment_count.\n\n-- TODO: Keep only the groups with at least 3 rows.\n\n',
  fallback:'Write a grouped SELECT over enrollments that returns course_id and enrollment_count and keeps only groups with at least three rows.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1],err=ERRNOTE(rep,H);
    if(!o){notes.push(err||'No SELECT returned rows yet. Write one SELECT on the empty lines under the TODOs.');return {done:done,notes:notes};}
    var truth={'101':'4','102':'3','103':'2'},rows=H.rows(o.res),picked=H.pick(o.res,['course_id','enrollment_count']),want=[['101','4'],['102','3']];
    var right=function(rs){return rs.length>0&&UNIQUE(rs)&&rs.every(function(r){return truth[r[0]]===r[1];});};
    if(picked&&o.res.cols.length===2&&right(picked)){done.groups=true;}
    else if(!picked&&rows.length&&rows[0].length===2&&right(rows)){near=true;notes.push('Your groups and counts are right. Name the columns course_id and enrollment_count: give the count its name with AS.');}
    else if(picked&&right(picked)){notes.push('Your result has extra columns. Show only course_id and enrollment_count.');}
    else{notes.push('Expect one row per course, with course_id and its number of enrollments in enrollment_count.');}
    var hasHaving=H.nodes(o.st.having,function(x){return x.op==='call'&&x.agg;}).length>0,ids=(picked||[]).map(function(r){return r[0];});
    if(done.groups&&H.sameSet(picked,want)&&hasHaving){done.having=true;if(!(o.st.order||[]).length){notes.push('Tip: add ORDER BY course_id at the end. These rows happen to come out in order here, but without ORDER BY PostgreSQL does not promise it.');}}
    else if(done.groups){near=true;
      if(ids.indexOf('103')>=0){notes.push('Course 103, with only 2 enrollments, is still in the result. Keep only the groups whose count is at least 3, with HAVING after GROUP BY.');}
      else if(H.sameSet(picked,want)){notes.push('Your rows match, but the count condition must sit in HAVING after GROUP BY.');}
      else{notes.push('Courses 101 and 102 both have at least 3 enrollments. “At least 3” includes 3 itself.');}}
    if(err&&!(done.groups&&done.having)){notes.unshift(err);near=false;}
    return {done:done,notes:notes,near:near};}},
4:{file:'graded-courses.sql',goals:['counts','keep'],explain:false,
  starter:'-- TODO: Show course_id and graded_count, counting only enrollments\n--       that have a grade.\n\n-- TODO: Keep only courses with at least 2 graded enrollments,\n--       sorted by course_id.\n\n',
  fallback:'Write a grouped SELECT over enrollments that shows course_id and graded_count, counting only enrollments with a grade, keeps only courses with at least 2 graded enrollments and sorts by course_id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1],err=ERRNOTE(rep,H);
    if(!o){notes.push(err||'No SELECT returned rows yet. Write one SELECT on the empty lines under the TODOs.');return {done:done,notes:notes};}
    var graded={'101':'3','102':'2','103':'1'},all={'101':'4','102':'3','103':'2'},rows=H.rows(o.res),picked=H.pick(o.res,['course_id','graded_count']),want=[['101','3'],['102','2']];
    var match=function(rs,t){return rs.length>0&&UNIQUE(rs)&&rs.every(function(r){return t[r[0]]===r[1];});};
    if(!picked){
      if(rows.length&&rows[0].length===2&&match(rows,graded)){near=true;notes.push('Your counts are right. Name the columns course_id and graded_count: give the count its name with AS.');}
      else{notes.push('Show course_id and the count, named graded_count with AS.');}
      if(err){notes.unshift(err);near=false;}return {done:done,notes:notes,near:near};}
    if(o.res.cols.length===2&&match(picked,graded)){done.counts=true;}
    else if(match(picked,graded)){notes.push('Your result has extra columns. Show only course_id and graded_count.');}
    else if(match(picked,all)){notes.push('Your counts include the enrollments with no grade: course 101 shows '+all['101']+', not 3. Leave those rows out in WHERE before grouping, or count the grade column, which skips NULLs.');}
    else if(!picked.length){notes.push('Your query returned no rows. Courses 101 and 102 each have at least 2 graded enrollments.');}
    else{notes.push('Each course\'s graded_count should count only its enrollments that have a grade: 101 has 3, 102 has 2 and 103 has 1.');}
    var hasHaving=H.nodes(o.st.having,function(x){return x.op==='call'&&x.agg;}).length>0,ids=picked.map(function(r){return r[0];}),ks=SORTKEYS(o,rep);
    /* HAVING tests the graded count when WHERE has already dropped the ungraded rows or HAVING counts the grade column. */
    var gradedTest=H.nodes(o.st.where,function(x){return x.col==='grade';}).length>0||H.nodes(o.st.having,function(x){return x.col==='grade';}).length>0;
    if(done.counts&&H.sameSet(picked,want)&&hasHaving&&gradedTest){
      if(H.sameList(picked,want)&&ks.length>0&&ks[0].col==='course_id'){done.keep=true;}
      else{near=true;notes.push(ks.length?'The right courses appear, but sort by course_id first, low to high.':'The right courses appear, but without ORDER BY PostgreSQL does not promise any order. Add an ORDER BY line at the end that sorts by course_id.');}}
    else if(done.counts){near=true;
      if(ids.indexOf('103')>=0){notes.push(hasHaving?'Course 103 has only 1 graded enrollment, yet it is in the result. Keep groups whose graded count is at least 2: test the same count in HAVING.':'Course 103 has only 1 graded enrollment, yet it is in the result. Keep only the groups whose graded count is at least 2, with HAVING after GROUP BY.');}
      else if(H.sameSet(picked,want)&&hasHaving){notes.push('Your rows match only by chance: HAVING tests a count that includes the enrollments with no grade. Keep groups whose graded count is at least 2: test the same count in HAVING.');}
      else if(H.sameSet(picked,want)){notes.push('Your rows match, but the count condition must sit in HAVING after GROUP BY.');}
      else{notes.push('Courses 101 and 102 both have at least 2 graded enrollments. “At least 2” includes 2 itself.');}}
    if(err&&!(done.counts&&done.keep)){notes.unshift(err);near=false;}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
