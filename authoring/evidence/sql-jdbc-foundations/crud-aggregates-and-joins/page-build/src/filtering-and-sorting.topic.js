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

/* Activity 4 runs on its own eight-row copy of courses; every other table is the page's sample data. */
var CATALOG8={tables:SQL_TABLES.tables.map(function(t){return t.name!=='courses'?t:{name:t.name,cols:t.cols,keys:t.keys,fks:t.fks,
 rows:[[101,'SQL Basics',3,{dec:'120.00'},2],[102,'Java Foundations',4,{dec:'150.00'},3],[103,'Data Modeling',3,null,3],[104,'Web Basics',2,{dec:'80.00'},null],[105,'Intro to Testing',2,{dec:'90.00'},4],[106,'Linux Basics',3,{dec:'120.00'},1],[107,'Cloud Basics',4,{dec:'160.00'},2],[108,'Git Basics',2,null,4]]};})};
/* A3 and A4 sort checks: fee leads, the fee sequence matches the wanted one, and the last key is a column that differs
   on every course row (either direction). Rows are judged on the named columns picked in any order. */
var TIEKEYS=['course_id','title'];
var FEES=function(rs){return JSON.stringify(rs.map(function(r){return r[3];}));};
var TOPIC={
predict:{correct:'c',
 why:{a:'PostgreSQL may happen to return Ana first, but the order rows were added in is not a promise.',
  b:'A larger id does not put a row first unless <code>ORDER BY</code> says so.',
  c:'Without <code>ORDER BY</code>, matching rows come back in an order PostgreSQL does not promise. A report or test that relies on the order rows happen to arrive in can pass on your laptop and change on the server.',
  d:'<code>WHERE</code> works without <code>ORDER BY</code>: it filters rows but does not sort them.'}},
sql:{
2:{file:'student-report.sql',goals:['rows','order'],starter:'-- TODO: Show student_id, name and city for Leeds and York only.\n\n-- TODO: Sort by city, then student_id from high to low.\n\n',
  fallback:'Write a SELECT over students that shows student_id, name and city, keeps Leeds and York, and sorts by city, then student_id descending.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty line under the comment.');}return {done:done,notes:notes};}
    var want=[['4','Dina','Leeds'],['1','Ana','Leeds'],['2','Ben','York']],rows=H.rows(o.res),picked=H.pick(o.res,['student_id','name','city']),R=picked&&o.res.cols.length===3?picked:rows,ks=SORTKEYS(o,rep),oc=ks.map(function(k){return k.col;});
    var orderOk=oc[0]==='city'&&oc[1]==='student_id'&&ks[1].desc;
    if(H.sameSet(R,want)){done.rows=true;}
    if(H.sameList(R,want)&&orderOk){done.order=true;}
    else if(done.rows&&H.sameList(R,want)&&oc.indexOf(null)>=0){notes.push('Your rows are right. This practice check compares each sort key with a column, so sort by the columns themselves rather than by a calculation on them.');}
    else if(done.rows){near=true;notes.push(oc.length?'Your rows are right, but the order is not the one asked for. In your ORDER BY line, check which column comes first and which one needs DESC.':'Your rows are right, but without ORDER BY PostgreSQL does not promise any order. Add an ORDER BY line at the end with the two sort columns the task names.');}
    else if(picked&&H.sameSet(picked,want)&&o.res.cols.length>3){near=true;notes.push('Your rows are right, but the result has extra columns. In your SELECT line, list only student_id, name and city.');}
    else if(rows.some(function(r){return r.indexOf('Bristol')>=0||r.indexOf(null)>=0;})){notes.push('Only Leeds and York should appear. Check your WHERE line: <code>city IN (...)</code> with both city names in single quotes.');}
    else{notes.push('Compare Output with the task: Dina and Ana from Leeds, and Ben from York, with student_id, name and city.');}
    return {done:done,notes:notes,near:near};}},
3:{file:'course-report.sql',goals:['filter','sort'],starter:'-- TODO: Show course_id, title, credits and fee for courses\n--       with at least 3 credits.\n\n-- TODO: Sort fees from highest to lowest, the NULL fee last,\n--       with course_id as the tie-breaker.\n\n',
  fallback:'Write a SELECT over courses that keeps at least 3 credits, then sorts fee descending with the NULL fee last and a stable tie-breaker.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty line under the comment.');}return {done:done,notes:notes};}
    var rows=H.rows(o.res);var want=[['102','Java Foundations','4','150.00'],['101','SQL Basics','3','120.00'],['103','Data Modeling','3',null]];
    var picked=H.pick(o.res,['course_id','title','credits','fee']),R=picked&&o.res.cols.length===4?picked:rows,ids=(picked||rows).map(function(r){return r[0];});
    var byCredits=H.nodes(o.st.where,function(x){return x.col==='credits';}).length>0;
    if(byCredits&&H.sameSet(R,want)){done.filter=true;}
    else if(byCredits&&picked&&H.sameSet(picked,want)){near=true;notes.push('The right courses appear, but the result has extra columns. In your SELECT line, list only course_id, title, credits and fee.');}
    else if(ids.indexOf('104')>=0||ids.indexOf('105')>=0){notes.push('Courses with 2 credits are still in the result. In your WHERE line, keep only credits of 3 or more: <code>&gt;=</code> includes 3 itself.');}
    else{notes.push('Expect exactly the three courses with at least 3 credits, filtered on credits in WHERE, showing course_id, title, credits and fee.');}
    var ks=SORTKEYS(o,rep),oc=ks.map(function(k){return k.col;}),feeFirst=ks.length>0&&H.nodes(ks[0].e,function(x){return x.col==='fee';}).length>0,idLast=ks.length>=2&&TIEKEYS.indexOf(oc[oc.length-1])>=0,feesOk=FEES(R)===FEES(want);
    if(done.filter&&feeFirst&&idLast&&feesOk){done.sort=true;}
    else if(done.filter){near=true;
      if(!feeFirst){notes.push('The right courses appear. '+(ks.length?'In your ORDER BY line, sort by fee first, highest fee first.':'Add an ORDER BY line at the end that sorts by fee, highest fee first.'));}
      else if(R[R.length-1][3]!==null){notes.push('The right courses appear, but the NULL fee is not last: with DESC, NULL sorts first. In your ORDER BY line, the reading column shows the words that move it to the end.');}
      else if(!feesOk){notes.push('The NULL fee is last; now order the priced courses from the highest fee down: add DESC after fee.');}
      else if(!idLast&&ks.length>=2&&oc[oc.length-1]===null){notes.push('Your rows are in the right order. This practice check compares the last sort key with a column, so end your ORDER BY line with the tie-breaker column itself rather than a calculation on it.');}
      else if(!idLast){notes.push('Your rows are in the right order, but nothing breaks a tie between equal fees. In your ORDER BY line, add a last sort column that is different on every row.');}}
    return {done:done,notes:notes,near:near};}},
4:{file:'basics-shelf.sql',goals:['rows','sort'],tables:CATALOG8,starter:'-- TODO: Show course_id, title, credits and fee for the 2- and\n--       3-credit courses with Basics in the title.\n\n-- TODO: Sort priciest first, unpriced last, and equal fees\n--       in a repeatable order.\n\n',
  fallback:'Write a SELECT over courses that shows course_id, title, credits and fee for the 2- and 3-credit courses with Basics in the title, sorted by fee from high to low with the NULL fees last and a stable tie-breaker.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty line under the comment.');}return {done:done,notes:notes};}
    var rows=H.rows(o.res),want=[['101','SQL Basics','3','120.00'],['106','Linux Basics','3','120.00'],['104','Web Basics','2','80.00'],['108','Git Basics','2',null]];
    var picked=H.pick(o.res,['course_id','title','credits','fee']),R=picked&&o.res.cols.length===4?picked:rows,ids=(picked||rows).map(function(r){return r[0];}),has=function(id){return ids.indexOf(id)>=0;};
    var onCredits=H.nodes(o.st.where,function(x){return x.col==='credits';}).length>0,onTitle=H.nodes(o.st.where,function(x){return x.col==='title';}).length>0;
    if(onCredits&&onTitle&&H.sameSet(R,want)){done.rows=true;}
    else if(onCredits&&onTitle&&picked&&H.sameSet(picked,want)){near=true;notes.push('The right courses appear, but the result has extra columns. In your SELECT line, list only course_id, title, credits and fee.');}
    else if(has('105')&&!has('103')&&!has('107')){notes.push('Intro to Testing has no Basics in its title, yet it is in the result. <code>AND</code> is applied before <code>OR</code>, so <code>credits = 2 OR credits = 3 AND …</code> keeps every 2-credit course. Put the two credit choices in brackets, or use <code>IN</code> or <code>BETWEEN</code>.');}
    else if(has('107')){notes.push('Cloud Basics has 4 credits, so it should not appear. Both conditions must hold: join a condition on <code>credits</code> and the condition on <code>title</code> with <code>AND</code>.');}
    else if(has('103')||has('105')||has('102')){notes.push('Only courses with Basics in the title should appear. Both conditions must hold: join a <code>LIKE</code> condition on <code>title</code> to the credits condition with <code>AND</code>.');}
    else{notes.push('Expect exactly the four 2- and 3-credit courses with Basics in the title, filtered in WHERE, showing course_id, title, credits and fee.');}
    var ks=SORTKEYS(o,rep),oc=ks.map(function(k){return k.col;}),feeFirst=ks.length>0&&H.nodes(ks[0].e,function(x){return x.col==='fee';}).length>0,idLast=ks.length>=2&&TIEKEYS.indexOf(oc[oc.length-1])>=0,feesOk=FEES(R)===FEES(want);
    if(done.rows&&feeFirst&&idLast&&feesOk){done.sort=true;}
    else if(done.rows){near=true;
      if(!feeFirst){notes.push('The right courses appear. '+(ks.length?'In your ORDER BY line, sort by fee first; a tie-breaker only orders equal fees, so it goes last.':'Add an ORDER BY line at the end that sorts by fee, highest fee first.'));}
      else if(R[R.length-1][3]!==null){notes.push('The right courses appear, but an unpriced course is not last: with DESC, NULL sorts first. Add the words that move NULL to the end right after DESC.');}
      else if(!feesOk){notes.push('The unpriced courses are last; now put the priciest course first: add DESC after fee.');}
      else if(!idLast&&ks.length>=2&&oc[oc.length-1]===null){notes.push('Your rows are in the right order. This practice check compares the last sort key with a column, so end your ORDER BY line with the tie-breaker column itself rather than a calculation on it.');}
      else if(!idLast){notes.push('Your rows are in the right order, but SQL Basics and Linux Basics cost the same, so nothing promises which comes first. Add a last sort column that is different on every row.');}}
    return {done:done,notes:notes,near:near};}}}};
