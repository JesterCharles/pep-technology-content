/* sql-practice@1 page data */
var SQL_TABLES={tables:[
{name:'departments',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'name',type:'text',notnull:true}],
 keys:[{name:'departments_pkey',cols:['id']}],fks:[],
 rows:[[1,'sales'],[2,'support'],[3,'legal']]},
{name:'employees',cols:[{name:'name',type:'text',notnull:true},{name:'dept_id',type:'int'},{name:'salary',type:'int',notnull:true}],
 keys:[],fks:[{name:'employees_dept_id_fkey',col:'dept_id',table:'departments',ref:'id'}],
 rows:[['ana',1,50],['ben',1,40],['cy',2,45],['dee',null,30]]}
]};
var TOPIC={
predict:{correct:'a',
 why:{a:'A <code>LEFT JOIN</code> keeps every row of the left table, <code>departments</code>. Legal has no employee, so its row appears once with <code>NULL</code> in the employee column. dee has no department, so the join never reaches dee.',
  b:'Dropping legal is what an inner <code>JOIN</code> does.',
  c:'That is <code>employees LEFT JOIN departments</code>, which keeps every employee instead.',
  d:'Keeping unmatched rows from both tables needs a <code>FULL JOIN</code>.'}},
tasks:{
 2:{done:'One row per employee with a condition on that row: <code>WHERE</code>. One row per group with a condition on the group: <code>HAVING</code>. Every row kept with a group value beside it: a window function.',
  hint:'ask two questions: does the result have one row per employee or one row per department, and is the condition about one row or about a whole group?',
  goals:{rows:['gt40','sales'],groups:['sum80','two'],every:['avg','rank']},
  items:{
   gt40:{label:'Employees earning more than 40',ok:'where',why:{where:'The condition is about one employee row at a time: <code>WHERE salary &gt; 40</code>.',having:'No group is needed; each row is tested on its own.',window:'Nothing is computed across rows; rows are only removed.'}},
   sum80:{label:'Departments whose salaries add up to more than 80',ok:'having',why:{having:'The condition is on a group total: <code>GROUP BY</code> the department, then <code>HAVING SUM(salary) &gt; 80</code>.',where:'<code>WHERE</code> sees single rows and cannot test a sum.',window:'The report wants one row per department, so the rows must be folded.'}},
   avg:{label:'Every employee with their department\'s average salary beside them',ok:'window',why:{window:'Every employee row stays and gains a group value: <code>AVG(salary) OVER (PARTITION BY dept_id)</code>.',where:'No rows are removed; a value is added.',having:'<code>GROUP BY</code> would fold the employees into one row per department.'}},
   sales:{label:'Only the employees of the sales department',ok:'where',why:{where:'A condition on each row\'s department: <code>WHERE</code>.',having:'The condition is about each row, not a group total.',window:'Nothing is computed across rows.'}},
   two:{label:'Departments with at least two employees',ok:'having',why:{having:'Count per department, then keep the groups: <code>GROUP BY dept_id HAVING COUNT(*) &gt;= 2</code>.',where:'A count only exists after grouping.',window:'The report wants one row per department.'}},
   rank:{label:'Each employee\'s salary rank within their department',ok:'window',why:{window:'Every row stays and gains a rank: <code>RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)</code>.',where:'A rank compares rows, which <code>WHERE</code> cannot do.',having:'Grouping would remove the individual employees.'}}}}},
sql:{
3:{file:'staff-report.sql',goals:['staff','place'],explain:false,
  starter:'-- departments(id, name): 1 sales, 2 support, 3 legal\n-- employees(name, dept_id, salary): ana (1, 50), ben (1, 40), cy (2, 45), dee (NULL, 30)\nSELECT d.name AS department,\n       -- TODO: Make staff count employees, so that legal shows 0.\n       COUNT(*) AS staff,\n       -- TODO: Make place rank the departments by that same count.\n       RANK() OVER (ORDER BY COUNT(*) DESC) AS place\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.id\nGROUP BY d.name\nORDER BY place, department;\n',
  starterNote:'That is still the starting report: legal shows 1 employee and ties with support for place 2, although legal has no employees. Change the two lines the TODOs mark, then press <em>Run</em>.',
  fallback:'Fix the report so that staff counts each department\'s employees, with legal at 0, and place ranks the departments by that same count: sales 2 and place 1, support 1 and place 2, legal 0 and place 3.',
  check:function(rep,H){var done={},notes=[],near=false,all=H.selects(rep),o=all[all.length-1],err=H.errors(rep)[0],c;
    if(err){c=/^column "([^"]+)" does not exist/.exec(String(err.error));
      notes.push(c&&err.st&&(err.st.items||[]).some(function(i){return i.alias===c[1];})?'In the statement that starts on line '+err.line+', <code>'+c[1]+'</code> is the name of an output column of this same <code>SELECT</code>, and an expression inside <code>OVER (...)</code> cannot use it. Write the expression itself there instead of its name.':H.explain(rep));}
    if(!o){if(!err){notes.push('No result yet. Write the report, then press <em>Run</em>.');}return {done:done,notes:notes,near:false};}
    var rows=H.pick(o.res,['department','staff','place']);
    if(!rows){notes.push('The result needs three columns named <code>department</code>, <code>staff</code> and <code>place</code>. Keep the column names from the starter.');return {done:done,notes:notes,near:false};}
    var got={};rows.forEach(function(r){got[r[0]]={staff:r[1],place:r[2]};});
    var win=H.nodes(o.st.items,function(x){return !!x.over;}).length>0;
    if(!('legal' in got)){notes.push('legal is missing from the result. A <code>LEFT JOIN</code> from <code>departments</code> keeps a department that has no employees.');return {done:done,notes:notes,near:false};}
    if(rows.length!==3){notes.push('The result has '+rows.length+' rows. It should have one row for each of the three departments.');return {done:done,notes:notes,near:false};}
    var staffOk=got.sales&&got.sales.staff==='2'&&got.support&&got.support.staff==='1'&&got.legal.staff==='0';
    if(staffOk){done.staff=true;}
    else if(got.legal.staff==='1'){notes.push('legal shows 1 in <code>staff</code>. <code>COUNT(*)</code> counts legal\'s row from the <code>LEFT JOIN</code>, whose employee columns are all <code>NULL</code>. Count a column from <code>employees</code> instead: that count skips <code>NULL</code>.');}
    else{notes.push('<code>staff</code> should be 2 for sales, 1 for support and 0 for legal: the number of employees in each department.');}
    var placeOk=got.sales&&got.sales.place==='1'&&got.support&&got.support.place==='2'&&got.legal.place==='3';
    if(placeOk&&win){done.place=true;}
    else if(placeOk){notes.push('<code>place</code> has the right numbers, but it does not come from a window function. Rank the departments with <code>RANK() OVER (...)</code>.');}
    else if(got.legal.place==='2'&&got.support&&got.support.place==='2'){notes.push('legal and support still tie for place 2: <code>place</code> ranks by a count that includes legal\'s <code>NULL</code> row. Rank by the same count as <code>staff</code>.');}
    else{notes.push('<code>place</code> should rank the departments by staff, most first: sales 1, support 2 and legal 3.');}
    if(done.staff!==done.place){near=notes.length===1;}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
