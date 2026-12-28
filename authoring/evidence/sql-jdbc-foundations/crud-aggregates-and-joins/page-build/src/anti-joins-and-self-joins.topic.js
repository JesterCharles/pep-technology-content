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
/* build.mjs reads this file without the practice engine; give the self-join wrapper below an inert stand-in there only. */
if(typeof LESSON_EDITOR_SQL==='undefined'){this.LESSON_EDITOR_SQL={check:function(){return {problems:[],program:[]};}};}
/* Self-join limit. The practice engine stops a statement that joins a table to itself with one copy left without an
   alias, for example FROM instructors LEFT JOIN instructors AS manager, with an ERROR as soon as a column is written as
   instructors.name, although that name still refers to the copy without an alias. Such a statement is reported as a
   limit of this practice editor instead, so the run does not use up a try. Statements without that ERROR are unchanged. */
(function(base){var orig=base.check;
  function froms(n,acc){if(n&&typeof n==='object'){if(Array.isArray(n)){n.forEach(function(y){froms(y,acc);});}
      else{if(n.type==='select'){(n.from||[]).forEach(function(f){if(!f.fn){acc.push(f);}});}Object.keys(n).forEach(function(k){if(k!=='lit'){froms(n[k],acc);}});}}return acc;}
  function twice(st){var fs=froms(st,[]);return fs.filter(function(f){return f.alias&&fs.some(function(g){return g!==f&&(g.alias||g.name)===f.name;});}).map(function(f){return f.name;});}
  base.check=function(src){var a=orig.call(this,src),ran=null;
    a.program.forEach(function(st,i){var names=twice(st);if(!names.length){return;}
      ran=ran||base.run(a.program,SQL_TABLES);
      var o=ran.outcomes[i],m=o&&o.error&&/^invalid reference to FROM-clause entry for table "([^"]+)"/.exec(o.error);
      if(m&&names.indexOf(m[1])>=0){a.problems.push({line:st.line,col:1,kind:'limit',msg:'This practice editor cannot run this statement: one copy of '+m[1]+' keeps the table name, another copy has an alias, and a column is written with the table name in front. Give each copy its own alias, as in the example, and write that alias in front of each column.'});}});
    return a;};})(LESSON_EDITOR_SQL);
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
/* How often a statement reads a table: in FROM and JOIN at any depth, subqueries included. */
var READS=function(st,name){var n=0,walk=function(x){if(x&&typeof x==='object'){if(Array.isArray(x)){x.forEach(walk);}
    else{if(x.type==='select'){(x.from||[]).forEach(function(f){if(!f.fn&&f.name===name){n++;}});}Object.keys(x).forEach(function(k){if(k!=='lit'){walk(x[k]);}});}}};
  walk(st);return n;};
var TOPIC={
predict:{correct:'c',
 why:{a:'Their comparisons with 2 and 3 are false, but the comparison with NULL is unknown, so <code>NOT IN</code> is not true for either of them.',
  b:'Mara is also compared with the NULL item, and that unknown comparison leaves her whole <code>NOT IN</code> unknown, so <code>WHERE</code> drops her too.',
  c:'When no item is equal and one item is NULL, <code>NOT IN</code> gives unknown, and <code>WHERE</code> keeps only rows where it is true. The query runs without any ERROR and simply returns nothing, so a follow-up list built this way can come back empty without anyone noticing.',
  d:'A NULL in the list is allowed. It turns the comparison into unknown instead of causing an ERROR.'}},
sql:{
2:{file:'unenrolled-students.sql',goals:['rows','anti'],starter:'-- TODO: Show student_id and name, sorted by student_id.\n\n-- TODO: Keep only students for whom no enrollment row matches.\n\n',
  fallback:'Write one SELECT over students that keeps only students with no enrollment, using LEFT JOIN ... IS NULL or NOT EXISTS, showing student_id and name, sorted by student_id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var rows=H.rows(o.res),ks=SORTKEYS(o,rep),colsOk=H.sameList(o.res.cols,['student_id','name']),sorted=ks.length>0&&ks[0].col==='student_id'&&!ks[0].desc;
    var byId=H.pick(o.res,['student_id']),byName=H.pick(o.res,['name']);
    var femi=byId?H.sameList(byId,[['6']]):byName?H.sameList(byName,[['Femi']]):false;
    /* The row must come from the data: the statement reads enrollments, in a join or in a subquery. */
    var fromData=READS(o.st,'enrollments')>0;
    if(femi&&fromData){done.anti=true;}
    else if(femi){notes.push('The row is right, but find it by checking <code>enrollments</code>, under the second TODO: a LEFT JOIN with an IS NULL test, or NOT EXISTS, as in the reading.');}
    else if(rows.length>6){notes.push('Output shows every enrollment, so nothing removes the matched rows yet. After the join, add a WHERE line with an IS NULL test on the enrollments key.');}
    else if(rows.length===6&&o.st.from.some(function(f){return f.on&&H.nodes(f.on,function(x){return x.op==='isnull';}).length;})){notes.push('Output shows every student: the IS NULL test sits in <code>ON</code>, which only decides what matches, and a LEFT JOIN keeps every student either way. Move that test to a <code>WHERE</code> line after the join.');}
    else if(rows.length===6){notes.push('Output shows every student, so nothing removes the students who have an enrollment yet. Under the second TODO, add a LEFT JOIN with an IS NULL test, or a NOT EXISTS test.');}
    else if(!rows.length){notes.push('No rows came back. With LEFT JOIN, check that students is on the left and that IS NULL tests a column from enrollments. With NOT EXISTS, check that the inner WHERE compares the enrollment\'s student_id with the outer student\'s.');}
    else if(H.nodes(o.st.where,function(x){return x.op==='isnull'&&x.a&&x.a.col==='grade';}).length){notes.push('A real enrollment can have a NULL grade, so a NULL there does not mean “no match”. In your WHERE line, test the enrollments key with IS NULL instead.');}
    else{notes.push('Only Femi has no enrollment in the sample rows.');}
    if(colsOk&&sorted){done.rows=true;}
    else if(!colsOk){if(done.anti){near=true;}notes.push('In your SELECT line, show exactly the columns student_id and name, in that order.');}
    else{if(done.anti){near=true;}notes.push(ks.length?'In your ORDER BY line, sort by student_id, lowest first.':'Without ORDER BY PostgreSQL does not promise any order. Add an ORDER BY line at the end that sorts by student_id.');}
    return {done:done,notes:notes,near:near};}},
3:{file:'reporting-lines.sql',goals:['rows','aliases'],starter:'-- TODO: Show each instructor\'s name as employee and their lead\'s\n--       name as manager, keeping Mara, in instructor_id order.\n\n-- TODO: Give each copy of instructors its own alias.\n\n',
  fallback:'Write a self LEFT JOIN of instructors with one alias per copy, showing columns named employee and manager, sorted by the employee\'s instructor_id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var picked=o.res.cols.length===2&&H.pick(o.res,['employee','manager']),rows=picked||H.rows(o.res),want=[['Mara',null],['Tomas','Mara'],['Priya','Mara'],['Ken','Tomas']];
    var rowsOk=H.sameList(rows,want);
    if(rowsOk&&picked){done.rows=true;}
    else if(rowsOk){near=true;notes.push('The rows are right. In your SELECT line, name the two columns with AS: employee and manager.');}
    else if(rows.length===3&&H.sameSet(rows,want.slice(1))){notes.push('Mara is missing, so this works like an inner join. Use LEFT JOIN for the manager copy so Mara stays with a NULL manager.');}
    else if(rows.length===4&&H.sameSet(rows,want)){near=true;notes.push('The rows are right but in a different order. In your ORDER BY line, sort by the employee alias\'s instructor_id.');}
    else{notes.push('Expect Mara with NULL, Tomas and Priya with Mara, and Ken with Tomas. If the names look swapped, check which alias\'s lead_id the ON line uses.');}
    var ins=(o.st.from||[]).filter(function(f){return f.name==='instructors';}),self=false;
    if(ins.length===2&&ins[0].alias&&ins[1].alias&&ins[0].alias!==ins[1].alias&&ins[1].on){var e=ins[0].alias,m=ins[1].alias;self=H.nodes(ins[1].on,function(x){return x.op==='='&&x.a&&x.b&&((x.a.qual===e&&x.a.col==='lead_id'&&x.b.qual===m&&x.b.col==='instructor_id')||(x.b.qual===e&&x.b.col==='lead_id'&&x.a.qual===m&&x.a.col==='instructor_id'));}).length>0;}
    if(rowsOk&&self){done.aliases=true;}
    else if(rowsOk){near=true;notes.push('The rows match; get them from instructors used twice, with an employee alias and a manager alias, joined the way the Ken example joins its two copies.');}
    return {done:done,notes:notes,near:near};}},
4:{file:'no-reports.sql',goals:['rows','order'],starter:'-- TODO: Show instructor_id and name for the instructors that\n--       no instructor names as their lead.\n\n-- TODO: Sort by instructor_id.\n\n',
  fallback:'Write one SELECT over instructors that shows instructor_id and name for the instructors that no instructor names as their lead, sorted by instructor_id.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['3','Priya'],['4','Ken']],rows=H.rows(o.res),picked=H.pick(o.res,['instructor_id','name']),nm=H.pick(o.res,['name']),id=H.pick(o.res,['instructor_id']);
    var has=function(i,n){return (id||[]).some(function(r){return r[0]===i;})||(nm||[]).some(function(r){return r[0]===n;});};
    var notIn=H.nodes(o.st.where,function(x){return x.op==='insub'&&x.neg;}).length>0;
    /* The rows must come from the data: the statement reads instructors a second time, in a join or in a subquery. */
    var fromData=READS(o.st,'instructors')>=2;
    if(picked&&H.sameSet(picked,want)&&rows[0].length===2&&fromData){done.rows=true;}
    else if(picked&&H.sameSet(picked,want)&&fromData){near=true;notes.push('The right instructors appear, but the result has extra columns. In your SELECT line, list only instructor_id and name.');}
    else if(picked&&H.sameSet(picked,want)){notes.push('The rows are right, but find them from the data: look for rows in a second copy of instructors, as in the reading, rather than naming the instructors.');}
    else if(!rows.length&&notIn){notes.push('No rows came back. Mara\'s lead_id is NULL, so the list your NOT IN subquery returns holds a NULL, and NOT IN keeps nobody, as in Activity 1. Use NOT EXISTS, or keep the NULLs out of the subquery\'s list.');}
    else if(!fromData){notes.push('Nothing in this statement looks yet for a row that names an instructor as its lead. Under the first TODO, check a second copy of instructors, with its own alias, for such a row.');}
    else if(rows.length>4){notes.push('Some instructors appear more than once, so the matched rows are not filtered out yet. After the LEFT JOIN, keep only the rows where the other copy found no match, with an IS NULL test on its key.');}
    else if(rows.length===4){notes.push('All four instructors came back, so the test never finds a match: it compares the wrong columns. Look for a row of the other copy whose lead_id is this instructor\'s instructor_id.');}
    else if(has('1','Mara')||has('2','Tomas')){notes.push('Mara and Tomas lead someone, so they should not appear. Check the direction: compare the other copy\'s lead_id with this instructor\'s instructor_id, not the other way round.');}
    else{notes.push('Expect exactly the instructors that no row names as its lead, showing instructor_id and name. Compare Output with the instructors table in the reading.');}
    var ks=SORTKEYS(o,rep),idFirst=ks.length>0&&ks[0].col==='instructor_id'&&!ks[0].desc;
    if(done.rows&&idFirst&&H.sameList(picked,want)){done.order=true;}
    else if(done.rows){near=true;notes.push(ks.length?'Your rows are right, but the order is not the one asked for. In your ORDER BY line, sort by instructor_id, lowest first.':'Your rows are right, but without ORDER BY PostgreSQL does not promise any order. Add an ORDER BY line at the end that sorts by instructor_id.');}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
