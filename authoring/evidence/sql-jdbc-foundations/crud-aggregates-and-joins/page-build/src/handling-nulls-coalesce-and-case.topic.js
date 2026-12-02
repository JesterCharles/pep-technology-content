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
/* The label column of a result: the named column when it is there; otherwise, when the result has exactly the two key
   columns plus one more, that unnamed third column (so a right value with a missing alias is still recognised). */
var LABELCOL=function(res,keys,name){if(res.cols.indexOf(name)>=0){return name;}
  var rest=res.cols.filter(function(c){return keys.indexOf(c)<0;});return res.cols.length===keys.length+1&&rest.length===1?rest[0]:null;};
/* Label per key value, read from the result: {key: label}, or null when either column is missing. */
var BYKEY=function(res,H,key,lab){var p=lab&&H.pick(res,[key,lab]);if(!p){return null;}var m={};p.forEach(function(r){m[r[0]]=r[1];});return m;};
var TOPIC={
predict:{correct:'c',
 why:{a:'<code>=</code> with NULL is never true, even when the stored value is NULL, so Chen\'s row is not kept either.',
  b:'Two unknown values are not equal under <code>=</code>: comparing them gives unknown, not true, so neither row is kept.',
  c:'<code>city = NULL</code> gives unknown for every row, and <code>WHERE</code> keeps only rows where its condition is true, so no rows come back. A filter like this is a classic reason a report quietly returns nothing; when you see <code>= NULL</code> in a query, the fix is <code>IS NULL</code>.',
  d:'The query is allowed and runs without an ERROR. Its condition is simply unknown for every row, so PostgreSQL returns an empty result instead of a message.'}},
sql:{
2:{file:'student-cities.sql',goals:['rows','coalesce'],
  starter:'-- TODO: Show student_id, name and a city_label column for every\n--       student.\n\n-- TODO: Make a missing city read Not recorded, in the result only.\n\n',
  fallback:'Write a SELECT that shows student_id, name and city_label for every student, using COALESCE so a missing city reads Not recorded.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1],ups=H.of(rep,'update','students');
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['1','Ana'],['2','Ben'],['3','Chen'],['4','Dina'],['5','Eli'],['6','Femi']],wantL={'1':'Leeds','2':'York','3':'Not recorded','4':'Leeds','5':'Bristol','6':'Not recorded'};
    var cols=o.res.cols,picked=H.pick(o.res,['student_id','name']),lab=LABELCOL(o.res,['student_id','name'],'city_label'),m=BYKEY(o.res,H,'student_id',lab);
    var allSix=!!(picked&&H.sameSet(picked,want));
    var hasCo=H.calls(o.st.items,'coalesce').some(function(c){return c.args.length>=2&&c.args[0].col==='city';});
    /* rows: every student, with the three named columns (TODO 1) */
    if(allSix&&H.sameSet(cols,['student_id','name','city_label'])){done.rows=true;}
    else if(picked&&picked.length<6){notes.push(picked.length?'Some students are missing. Every student should appear, so the query needs no WHERE; the fallback belongs in the SELECT line.':'No students came back. Every student should appear, so the query needs no WHERE.');}
    else if(!picked){notes.push('Your result needs the columns <code>student_id</code> and <code>name</code>. Under the first TODO, list them in the SELECT line.');}
    else if(cols.indexOf('city_label')<0){near=true;notes.push('In your SELECT line, name the fallback column with <code>AS city_label</code>.');}
    else if(allSix){near=true;notes.push('The result has extra columns. In your SELECT line, list only <code>student_id</code>, <code>name</code> and <code>city_label</code>.');}
    else{notes.push('Every student should appear once. Compare the rows in Output with the students table.');}
    /* coalesce: the right label for every student, from COALESCE, with the table unchanged (TODO 2) */
    var labelsOk=allSix&&m&&want.every(function(r){return m[r[0]]===wantL[r[0]];});
    if(ups.length){notes.push('Your UPDATE changed the stored cities, but the task changes the result only: the table keeps NULL, which records that the city is not known. Remove the UPDATE and build city_label in the SELECT line.');}
    else if(labelsOk&&hasCo){done.coalesce=true;}
    else if(labelsOk){near=true;notes.push('Your labels are right. This task practises <code>COALESCE</code>: under the second TODO, produce city_label with <code>COALESCE(city, ...)</code>.');}
    else if(allSix&&m){if(want.some(function(r){return m[r[0]]===null;})){notes.push('Chen and Femi still show NULL. Under the second TODO, wrap city in <code>COALESCE</code> with the text Not recorded as its second value.');}
      else{notes.push('Only Chen and Femi should read Not recorded; every other student keeps their city. Check the spelling and capitals of Not recorded inside the quotes, and that city comes first in <code>COALESCE</code>.');}}
    return {done:done,notes:notes,near:near};}},
3:{file:'course-fees.sql',goals:['labels','case'],
  starter:'-- TODO: Show course_id, title and a fee_band column, sorted by\n--       course_id.\n\n-- TODO: Fill fee_band with CASE: Not priced, Premium at 100 or more,\n--       otherwise Standard.\n\n',
  fallback:'Write a SELECT that shows course_id, title and fee_band, sorted by course_id, where a CASE makes fee_band Not priced, Premium at 100 or more, or Standard.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['101','SQL Basics'],['102','Java Foundations'],['103','Data Modeling'],['104','Web Basics'],['105','Intro to Testing']],wantB={'101':'Premium','102':'Premium','103':'Not priced','104':'Standard','105':'Standard'};
    var cols=o.res.cols,picked=H.pick(o.res,['course_id','title']),lab=LABELCOL(o.res,['course_id','title'],'fee_band'),m=BYKEY(o.res,H,'course_id',lab);
    var allFive=!!(picked&&H.sameSet(picked,want)),ks=SORTKEYS(o,rep),oc=ks.map(function(k){return k.col;}),sorted=oc[0]==='course_id'&&!ks[0].desc&&!!picked&&H.sameList(picked,want);
    var nullBranch=H.nodes(o.st.items,function(x){return x.op==='case'&&(x.whens||[]).some(function(w){return H.nodes(w.w,function(y){return y.op==='isnull'&&y.a&&y.a.col==='fee';}).length>0;});}).length>0;
    /* labels: every course, the three named columns, sorted by course_id (TODO 1) */
    var colsOk=H.sameSet(cols,['course_id','title','fee_band']);
    if(allFive&&colsOk&&sorted){done.labels=true;}
    else if(picked&&picked.length<5){notes.push(picked.length?'Some courses are missing. Every course should appear, so the query needs no WHERE.':'No courses came back. Every course should appear, so the query needs no WHERE.');}
    else if(!picked){notes.push('Your result needs the columns <code>course_id</code> and <code>title</code>. Under the first TODO, list them in the SELECT line.');}
    else if(!allFive){notes.push('Every course should appear once. Compare the rows in Output with the courses table.');}
    else if(cols.indexOf('fee_band')<0){near=true;notes.push('In your SELECT line, name the CASE column with <code>END AS fee_band</code>.');}
    else if(!colsOk){near=true;notes.push('The result has extra columns. In your SELECT line, list only <code>course_id</code>, <code>title</code> and <code>fee_band</code>.');}
    else if(!oc.length){near=true;notes.push('Your courses are right, but without ORDER BY PostgreSQL does not promise any order. Add an ORDER BY line at the end that sorts by course_id.');}
    else{near=true;notes.push('Your courses are right, but not in the order asked for. In your ORDER BY line, sort by course_id first, from low to high.');}
    /* case: the right band for every course, from a CASE whose own WHEN tests the NULL fee (TODO 2) */
    var bandsOk=allFive&&m&&want.every(function(r){return m[r[0]]===wantB[r[0]];});
    if(bandsOk&&nullBranch){done.case=true;}
    else if(bandsOk){near=true;notes.push('Your bands are right. This task practises a branch of its own for the missing fee: under the second TODO, give the NULL fee a WHEN that tests it with IS NULL.');}
    else if(allFive&&m){if(m['103']==='Standard'){notes.push('Data Modeling reads Standard: its NULL fee makes the test for at least 100 unknown, not true, so it fell through to ELSE. Under the second TODO, give the NULL fee a WHEN branch of its own.');}
      else{notes.push('Compare the five bands in Output with the three rules in the task, and check the spelling and capitals of each label inside its quotes.');}}
    return {done:done,notes:notes,near:near};}},
4:{file:'city-report.sql',goals:['rows','group'],
  starter:'-- TODO: Show student_id, name and a city_group column for the\n--       students with a recorded city, sorted by student_id.\n\n-- TODO: Fill city_group: Yorkshire for Leeds and York, otherwise\n--       Elsewhere.\n\n',
  fallback:'Write a SELECT over students that shows student_id, name and city_group for the students with a recorded city, sorted by student_id, where city_group reads Yorkshire for Leeds and York and Elsewhere for the rest.',
  check:function(rep,H){var done={},notes=[],near=false,sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write one SELECT on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    var want=[['1','Ana'],['2','Ben'],['4','Dina'],['5','Eli']],wantG={'1':'Yorkshire','2':'Yorkshire','4':'Yorkshire','5':'Elsewhere'};
    var cols=o.res.cols,rows=H.rows(o.res),picked=H.pick(o.res,['student_id','name']),lab=LABELCOL(o.res,['student_id','name'],'city_group'),m=BYKEY(o.res,H,'student_id',lab);
    var ids=(picked||[]).map(function(r){return r[0];}),has=function(id){return ids.indexOf(id)>=0;};
    var nullCmp=H.nodes(o.st.where,function(x){return (x.op==='='||x.op==='<>'||x.op==='!=')&&[x.a,x.b].some(function(s){return s&&('lit' in s)&&s.lit===null;});}).length>0;
    var four=!!(picked&&H.sameSet(picked,want)),ks=SORTKEYS(o,rep),oc=ks.map(function(k){return k.col;}),sorted=oc[0]==='student_id'&&!ks[0].desc&&four&&H.sameList(picked,want);
    var colsOk=H.sameSet(cols,['student_id','name','city_group']);
    /* rows: only the students with a recorded city, the three named columns, sorted by student_id (TODO 1) */
    if(four&&colsOk&&sorted){done.rows=true;}
    else if(!rows.length&&nullCmp){notes.push('No rows came back: your WHERE compares city with NULL using = or &lt;&gt;. Such a comparison is unknown for every row, never true, so WHERE keeps nobody. Use the test for a present value from the reading column.');}
    else if(!rows.length){notes.push('No rows came back. Compare your WHERE line with the students table: four students have a recorded city.');}
    else if(!picked){notes.push('Your result needs the columns <code>student_id</code> and <code>name</code>. Under the first TODO, list them in the SELECT line.');}
    else if(has('3')||has('6')){notes.push('Chen and Femi have no city recorded, so they do not belong in this report. Add a WHERE line that keeps only the students whose city is present.');}
    else if(!four){notes.push('Expect exactly the four students with a recorded city: Ana, Ben, Dina and Eli. Compare your WHERE line with the students table.');}
    else if(cols.indexOf('city_group')<0){near=true;notes.push('In your SELECT line, name the grouping column with <code>AS city_group</code>.');}
    else if(!colsOk){near=true;notes.push('The result has extra columns. In your SELECT line, list only <code>student_id</code>, <code>name</code> and <code>city_group</code>.');}
    else if(!oc.length){near=true;notes.push('Your rows are right, but without ORDER BY PostgreSQL does not promise any order. Add an ORDER BY line at the end that sorts by student_id.');}
    else{near=true;notes.push('Your rows are right, but not in the order asked for. In your ORDER BY line, sort by student_id first, from low to high.');}
    /* group: Yorkshire for Leeds and York, Elsewhere for the other recorded city (TODO 2) */
    var groupOk=!!m&&want.every(function(r){return m[r[0]]===wantG[r[0]];});
    if(groupOk){done.group=true;}
    else if(m&&want.every(function(r){return has(r[0]);})){notes.push('Compare city_group in Output with the task: Yorkshire for Leeds and York, Elsewhere for every other recorded city. Check the spelling and capitals inside the quotes.');}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
