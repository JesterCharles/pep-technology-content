/* sql-practice@1 page data */
var SQL_TABLES={tables:[
{name:'customers',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'name',type:'text',notnull:true}],
 keys:[{name:'customers_pkey',cols:['id']}],fks:[],
 rows:[[1,'ana'],[2,'ben'],[3,'cy'],[4,'dee']]},
{name:'orders',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'customer_id',type:'int',notnull:true},{name:'total',type:'int',notnull:true}],
 keys:[{name:'orders_pkey',cols:['id']}],fks:[{name:'orders_customer_id_fkey',col:'customer_id',table:'customers',ref:'id'}],
 rows:[[10,1,40],[11,1,90],[12,3,30],[13,2,60]]}
]};
/* notes for subquery ERRORs the shared explainer does not name */
function SUBNOTE(rep,H){var o=H.errors(rep)[0];if(!o){return '';}var m=String(o.error),say=function(t){return 'In the statement that starts on line '+o.line+', '+t;};
  if(/^more than one row returned by a subquery/.test(m)){return say('a subquery used as a single value returned more than one row. A subquery in the select list must give one value for each outer row: make its <code>WHERE</code> match the outer row, or wrap its column in an aggregate.');}
  if(/^subquery must return only one column/.test(m)){return say('a subquery used as a single value returns more than one column. Select exactly one column in it.');}
  return H.explain(rep);}
var TOPIC={
predict:{correct:'a',
 why:{a:'The subquery computes the average total, 55, and 90 and 60 are greater.',
  b:'That would compare with the largest total, not the average.',
  c:'The <code>WHERE</code> condition still filters each row.',
  d:'A subquery that returns one row and one column can stand where a single value goes.'}},
tasks:{
 2:{done:'<code>IN</code> and a per-customer <code>EXISTS</code> answer the question; an <code>EXISTS</code> that never mentions the customer is true for everyone, and a subquery in the wrong shape is an ERROR.',
  hint:'name the form first: compared with <code>=</code>, used with <code>IN</code>, or wrapped in <code>EXISTS</code>. Then check whether an <code>EXISTS</code> subquery mentions <code>c</code>.',
  goals:{intended:['in','ex'],others:['al','eq','tc']},
  items:{
   in:{label:'id IN (SELECT customer_id FROM orders)',ok:'want',why:{want:'The subquery returns the customer ids 1, 1, 3 and 2, and <code>IN</code> keeps ana, ben and cy.',all:'dee\'s id, 4, is not among the customer ids in <code>orders</code>, so dee is left out.',err:'The subquery returns exactly one column, which is what <code>IN</code> needs.'}},
   ex:{label:'EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)',ok:'want',why:{want:'The subquery refers to <code>c</code>, so it is checked for each customer, and only dee finds no row.',all:'The subquery refers to the outer customer, so for dee it finds no row and dee is left out.',err:'<code>EXISTS</code> only asks whether any row comes back; the selected value does not matter.'}},
   al:{label:'EXISTS (SELECT 1 FROM orders)',ok:'all',why:{all:'The subquery never refers to the customer, so it gives the same answer for every customer: <code>orders</code> is not empty, so all four come back.',want:'Without a reference to <code>c</code>, the answer is the same for dee as for everyone else.',err:'This is valid SQL; it just asks the wrong question.'}},
   eq:{label:'id = (SELECT customer_id FROM orders)',ok:'err',why:{err:'<code>=</code> needs a single value, and the subquery returns four rows: <code>ERROR: more than one row returned by a subquery used as an expression</code>.',want:'Comparing with <code>=</code> needs one value, but the subquery returns four rows.',all:'PostgreSQL stops before returning any customer, because the subquery returns four rows where one value is needed.'}},
   tc:{label:'id IN (SELECT customer_id, total FROM orders)',ok:'err',why:{err:'<code>IN</code> compares one value with a one-column result: <code>ERROR: subquery has too many columns</code>.',want:'The subquery returns two columns, so <code>IN</code> cannot compare <code>id</code> with it.',all:'PostgreSQL stops with an ERROR, because the subquery returns two columns.'}}}}},
mcq:{
 3:{A:{correct:'b',
   why:{a:'<code>WITH</code> must come before the main query; PostgreSQL reports <code>syntax error at or near "WITH"</code>.',
    b:'The named step outputs <code>customer_id</code> and <code>spent</code>, and the main query joins and filters on them.',
    c:'The step outputs only <code>customer_id</code> and <code>spent</code>: <code>ERROR: column s.total does not exist</code>.',
    d:'Each step needs a name and <code>AS</code> before its parentheses, so this is a syntax error.'},
   hint:'Check that the named step comes before the main query, and that the main query only uses columns the named step actually outputs.'},
  B:{correct:'b',
   why:{a:'<code>MIN</code> takes each customer\'s smallest order, so ana (smallest 40) drops out; the biggest single order needs <code>MAX</code>.',
    b:'<code>MAX(total)</code> per customer, named <code>top</code>, then filtered in the main query. It returns ana (90) and ben (60).',
    c:'The step outputs <code>customer_id</code> and <code>top</code>, so <code>b.total</code> does not exist.',
    d:'The <code>WITH</code> clause must come before the main <code>SELECT</code>.'}}}},
sql:{
4:{file:'orders-placed.sql',goals:['sub','zero'],explain:false,
  starter:'-- customers(id, name): 1 ana, 2 ben, 3 cy, 4 dee\n-- orders(id, customer_id, total): 10 (1, 40), 11 (1, 90), 12 (3, 30), 13 (2, 60)\n-- TODO: Add a column, placed, where a subquery in the select list counts each customer\'s orders.\n-- TODO: Make sure dee, who has no orders, shows 0 rather than NULL.\nSELECT c.name\nFROM customers c\nORDER BY c.id;\n',
  starterNote:'That is still the starting query: it lists the names only. Add the <code>placed</code> column as the TODOs ask, then press <em>Run</em>.',
  fallback:'List every customer with a column placed, where a subquery in the select list counts that customer\'s orders, and dee shows 0.',
  check:function(rep,H){var done={},notes=[],near=false,all=H.selects(rep),o=all[all.length-1],err=H.errors(rep)[0];
    var want={ana:'2',ben:'1',cy:'1',dee:'0'};
    if(err){notes.push(SUBNOTE(rep,H));}
    if(!o){if(!err){notes.push('No result yet. Write the query, then press <em>Run</em>.');}return {done:done,notes:notes,near:false};}
    var rows=H.pick(o.res,['name','placed']);
    if(!rows){notes.push('The result needs a <code>name</code> column and a column named <code>placed</code>. Name the new column with <code>AS placed</code>.');return {done:done,notes:notes,near:false};}
    var got={};rows.forEach(function(r){got[r[0]]=r[1];});
    var scalar=H.nodes(o.st.items,function(x){return x.op==='scalar';}).length>0,grouped=(o.st.group||[]).length>0;
    var three=['ana','ben','cy'].every(function(n){return got[n]===want[n];});
    if(!scalar){notes.push(grouped?'This counts with a join and <code>GROUP BY</code>, which also works, but this task practises a subquery in the select list. Compute <code>placed</code> with a subquery instead.':'The <code>placed</code> column does not come from a subquery in the select list. Write a <code>SELECT</code> in parentheses there that counts the orders.');}
    else if(rows.length!==4||!('dee' in got)){notes.push('The result has '+rows.length+' row'+(rows.length===1?'':'s')+'. Every customer should appear once, dee included; the subquery only supplies a column value, so the outer query should not filter anyone out.');}
    else if(!three){var same=rows.every(function(r){return r[1]===rows[0][1];});
      notes.push(same?'Every customer shows '+(rows[0][1]===null?'NULL':rows[0][1])+': the subquery gives the same answer for every row because it never refers to the outer customer. In its <code>WHERE</code>, match the order\'s <code>customer_id</code> to the outer row\'s <code>id</code>.':'Some counts are wrong: ana placed 2 orders, ben 1 and cy 1. Check that the subquery counts that customer\'s orders, matched through <code>customer_id</code>.');}
    else{done.sub=true;}
    if('dee' in got){if(got.dee==='0'){done.zero=true;}else if(done.sub||three){notes.push('dee shows '+(got.dee===null?'NULL':got.dee)+'. Most aggregates over no matching rows give NULL; use the one that counts rows, which gives 0 over no rows.');}}
    if(done.sub!==done.zero){near=notes.length===1;}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
