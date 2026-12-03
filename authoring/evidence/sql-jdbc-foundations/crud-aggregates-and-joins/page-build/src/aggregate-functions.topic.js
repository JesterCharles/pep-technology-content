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
/* One result row read by output column name: AGG.val gives a column's shown value (undefined when the column is
   missing), AGG.num reads it as a number, and AGG.item finds the select-list expression behind that name. */
var AGG={
 val:function(o,name){var i=o.res.cols.indexOf(name);return i<0?undefined:SQLCHK.show(o.res.rows[0][i]);},
 num:function(o,name){var v=AGG.val(o,name);return v===undefined||v===null?NaN:Number(v);},
 is:function(o,name,want){return Math.abs(AGG.num(o,name)-want)<1e-9;},
 item:function(o,name){return (o.st.items||[]).filter(function(it){return it.alias===name;})[0]||null;},
 /* true when the named column is computed by the aggregate fn over col (anywhere inside it, so ROUND(AVG(fee), 2) counts) */
 uses:function(o,name,fn,col){var it=AGG.item(o,name);return !!it&&SQLCHK.calls(it.e,fn).some(function(c){return col==='*'?c.star:!c.star&&SQLCHK.nodes(c.args,function(x){return x.col===col;}).length>0;});},
 from:function(o,t){return (o.st.from||[]).some(function(f){return f.name===t;});},
 missing:function(o,names){return names.filter(function(n){return o.res.cols.indexOf(n)<0;});},
 /* a list of names as words: a, b or c */
 words:function(l){return l.length<2?l.join(''):l.slice(0,-1).join(', ')+' or '+l[l.length-1];}
};
var TOPIC={
predict:{correct:'b',
 why:{a:'<code>COUNT(instructor_id)</code> skips the row whose <code>instructor_id</code> is NULL, so it cannot reach 5.',
  b:'<code>COUNT(*)</code> counts all five rows, while <code>COUNT(instructor_id)</code> counts only the four rows whose <code>instructor_id</code> is not NULL. Teams use counts like these to check data quality, such as how many products have no supplier, and counting the wrong thing gives a number that looks fine and is wrong.',
  c:'<code>COUNT(*)</code> counts every row, even a row with a NULL in some column, so it returns 5.',
  d:'A count of one column can never be bigger than the row count, so these two numbers are the wrong way round.'}},
sql:{
2:{file:'student-counts.sql',goals:['all','known'],starter:'-- TODO: Count every student as student_count.\n\n-- TODO: Count only the known cities as known_city_count.\n\n',
  fallback:'Write one SELECT over students that returns student_count, counting every student, and known_city_count, counting only the students who have a city.',
  check:function(rep,H){var done={},notes=[],sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write it on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    if(o.res.rows.length!==1){notes.push('Output has '+o.res.rows.length+' rows, so the query lists students instead of counting them. Put COUNT around what you count, so the result is one row.');return {done:done,notes:notes};}
    var onS=AGG.from(o,'students'),sc=AGG.val(o,'student_count'),kc=AGG.val(o,'known_city_count');
    /* any COUNT that reaches 6 over students counts every row: COUNT(*), COUNT(1) or a NOT NULL column such as the key */
    var scItem=AGG.item(o,'student_count'),scCount=!!scItem&&H.calls(scItem.e,'count').length>0;
    if(onS&&sc==='6'&&scCount){done.all=true;}
    else if(sc===undefined){notes.push('Output has no column named student_count. Under the first TODO, name the count of every student with AS student_count.');}
    else if(sc==='4'){notes.push('student_count shows 4, so it skipped the students with no city. Under the first TODO, use the form of COUNT that counts every row, NULLs included.');}
    else if(sc==='6'){notes.push('student_count shows 6, the right number, but it is not counted from the rows of students. Under the first TODO, count the rows of students.');}
    else{notes.push('student_count shows '+sc+', but students has 6 rows. Under the first TODO, count every row of students.');}
    if(onS&&kc==='4'&&AGG.uses(o,'known_city_count','count','city')){done.known=true;}
    else if(kc===undefined){notes.push('Output has no column named known_city_count. Under the second TODO, name the count of known cities with AS known_city_count.');}
    else if(kc==='6'){notes.push('known_city_count shows 6, the same as every student, so it also counted the students whose city is NULL. Under the second TODO, count the city column itself: that form skips NULLs.');}
    else{notes.push('known_city_count should be the number of students who have a city, 4. Under the second TODO, count the city column of students.');}
    return {done:done,notes:notes,near:!!(done.all||done.known)};}},
3:{file:'fee-summary.sql',goals:['sumavg','minmax'],starter:'-- TODO: Total and average the known fees as total_fee\n--       and average_fee.\n\n-- TODO: Find the lowest and highest known fee as\n--       lowest_fee and highest_fee.\n\n',
  fallback:'Write one SELECT over courses that returns total_fee, average_fee, lowest_fee and highest_fee: the total, average, lowest and highest of the known fees.',
  check:function(rep,H){var done={},notes=[],sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write it on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    if(o.res.rows.length!==1){notes.push('Output has '+o.res.rows.length+' rows, so the query lists courses instead of summarizing them. Put an aggregate around each fee, so the result is one row.');return {done:done,notes:notes};}
    var onC=AGG.from(o,'courses'),miss=AGG.missing(o,['total_fee','average_fee','lowest_fee','highest_fee']);
    var zeroed=AGG.is(o,'average_fee',88)||AGG.is(o,'lowest_fee',0);
    if(onC&&AGG.is(o,'total_fee',440)&&AGG.is(o,'average_fee',110)&&AGG.uses(o,'total_fee','sum','fee')&&AGG.uses(o,'average_fee','avg','fee')){done.sumavg=true;}
    if(onC&&AGG.is(o,'lowest_fee',80)&&AGG.is(o,'highest_fee',150)&&AGG.uses(o,'lowest_fee','min','fee')&&AGG.uses(o,'highest_fee','max','fee')){done.minmax=true;}
    if(miss.length){notes.push('Output has no column named '+AGG.words(miss)+'. Name each result with AS, using the four names in the checklist.');}
    else if(zeroed){notes.push((AGG.is(o,'average_fee',88)?'average_fee shows 88':'lowest_fee shows 0')+', so the missing fee of Data Modeling was counted as 0. Leave the NULL fee out: SUM, AVG, MIN and MAX already skip it.');}
    else{
      if(!done.sumavg){notes.push('Under the first TODO, total_fee should be the total and average_fee the average of the four known fees, 120.00, 150.00, 80.00 and 90.00, each computed from fee in courses.');}
      if(!done.minmax){notes.push('Under the second TODO, lowest_fee should be the smallest and highest_fee the largest of the four known fees, each computed from fee in courses.');}}
    return {done:done,notes:notes,near:!!(done.sumavg||done.minmax)};}},
4:{file:'grade-coverage.sql',goals:['counts','pct'],starter:'-- TODO: Count every enrollment as enrollment_count and\n--       the graded ones as graded_count.\n\n-- TODO: Add graded_pct, the graded share as a percentage\n--       that keeps its decimals.\n\n',
  fallback:'Write one SELECT over enrollments that returns enrollment_count, counting every row, graded_count, counting the rows with a grade, and graded_pct, the graded share as a percentage that keeps its decimals.',
  check:function(rep,H){var done={},notes=[],sels=H.selects(rep),o=sels[sels.length-1];
    if(!o){if(!H.errors(rep).length){notes.push('No SELECT returned rows yet. Write it on the empty lines under the two TODOs.');}return {done:done,notes:notes};}
    if(o.res.rows.length!==1){notes.push('Output has '+o.res.rows.length+' rows, so the query lists enrollments instead of counting them. Put COUNT around what you count, so the result is one row.');return {done:done,notes:notes};}
    var onE=AGG.from(o,'enrollments'),ec=AGG.val(o,'enrollment_count'),gc=AGG.val(o,'graded_count'),p=AGG.num(o,'graded_pct');
    var aggPct=['count','sum','avg'].some(function(f){var it=AGG.item(o,'graded_pct');return !!it&&H.calls(it.e,f).length>0;});
    if(onE&&ec==='9'&&gc==='6'){done.counts=true;}
    else if(ec===undefined||gc===undefined){notes.push('Output has no column named '+AGG.words(AGG.missing(o,['enrollment_count','graded_count']))+'. Under the first TODO, name the two counts with AS, as the checklist names them.');}
    else if(ec==='6'&&gc==='6'){notes.push('enrollment_count shows 6, so a WHERE removed the rows with no grade before counting. Remove that WHERE: counting the grade column already skips the missing grades.');}
    else if(gc==='9'){notes.push('graded_count shows 9, so it also counted the enrollments whose grade is NULL. Under the first TODO, count the grade column itself.');}
    else{notes.push('Under the first TODO, enrollment_count should count every enrollment row and graded_count only the rows with a grade.');}
    if(onE&&aggPct&&p>=66.6&&p<=66.7){done.pct=true;}
    else if(AGG.val(o,'graded_pct')===undefined){notes.push('Output has no column named graded_pct. Under the second TODO, name the percentage with AS graded_pct.');}
    else if(!done.counts&&p===100){/* a WHERE dropped the ungraded rows: the counts note already says so */}
    else if(p===66){notes.push('graded_pct shows 66: COUNT returns a whole number, so whole-number division dropped the fraction. Bring a decimal such as 100.0 into the calculation before the division.');}
    else if(p===0){notes.push('graded_pct shows 0: the division ran first, and 6 / 9 between whole numbers is already 0. Multiply by a decimal such as 100.0 before you divide.');}
    else if(p===67){notes.push('graded_pct shows 67, so the decimals were rounded away. Keep at least one decimal place.');}
    else if(p>100){notes.push('graded_pct is above 100, so the ratio is upside down. Put the graded count on top and the count of every row underneath.');}
    else if(p>0&&p<1){notes.push('graded_pct is a fraction below 1, not a percentage. Multiply by 100.0 as well.');}
    else if(!aggPct&&p>=66.6&&p<=66.7){notes.push('graded_pct has the right value, but it is typed in rather than computed. Under the second TODO, compute it from the two counts.');}
    else{notes.push('graded_pct should be the graded enrollments as a percentage of all enrollments, with its decimals. Under the second TODO, divide the graded count by the row count.');}
    return {done:done,notes:notes,near:!!(done.counts||done.pct)};}}}};
/* /sql-practice page data */
