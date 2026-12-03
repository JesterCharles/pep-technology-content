/* sql-practice@1 page data */
var SQL_TABLES={tables:[
{name:'sessions',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'user_id',type:'int',notnull:true},{name:'expired',type:'bool',notnull:true}],
 keys:[{name:'sessions_pkey',cols:['id']}],fks:[],
 rows:[[1,11,true],[2,12,false],[3,11,true],[4,13,true],[5,14,false],[6,12,true]]}
]};
var EXPIRED=4;
var TOPIC={
predict:{correct:'a',
 why:{a:'Plain <code>EXPLAIN</code> only plans the statement: PostgreSQL prints how it would delete the rows, and the 500 rows stay.',
  b:'That is <code>EXPLAIN ANALYZE</code>, which really runs the statement.',
  c:'<code>EXPLAIN</code> always prints a plan, and plain <code>EXPLAIN</code> changes nothing.',
  d:'<code>EXPLAIN</code> accepts <code>DELETE</code>, <code>UPDATE</code>, <code>INSERT</code> and other statements as well as <code>SELECT</code>.'}},
tasks:{
 2:{done:'The node name says it: <code>Seq Scan</code> reads the table row by row; a node that names an index looks rows up through it.',
  hint:'read the words before <code>on</code> in each plan line. <code>Seq Scan</code> reads every table row; a node that names an index uses it.',
  goals:{seq:['s1','s4'],idx:['i2','i3','i5']},
  items:{
   s1:{label:'Seq Scan on tenk1',ok:'seq',why:{seq:'A sequential scan reads all rows of <code>tenk1</code>.',idx:'No index is named; <code>Seq</code> means sequential, row by row.'}},
   i2:{label:'Index Scan using tenk1_unique1 on tenk1',ok:'idx',why:{idx:'It looks up matching entries in <code>tenk1_unique1</code>, then fetches those rows.',seq:'<code>using tenk1_unique1</code> names the index it reads.'}},
   i3:{label:'Bitmap Index Scan on tenk1_unique1',ok:'idx',why:{idx:'It reads the index to collect matching row locations for the bitmap heap scan above it.',seq:'The <code>Bitmap Index Scan</code> collects row locations from the index; the <code>Bitmap Heap Scan</code> fetches the matching table pages.'}},
   s4:{label:'Seq Scan on tenk1 above Filter: (unique1 < 7000)',ok:'seq',why:{seq:'A filter is tested on every row the sequential scan reads; it does not avoid reading them.',idx:'A <code>Filter</code> line is not an index condition; an index would show <code>Index Cond</code>.'}},
   i5:{label:'Index Only Scan using onek_unique1 on onek',ok:'idx',why:{idx:'It answers from the index <code>onek_unique1</code>, often without visiting the table rows.',seq:'<code>using onek_unique1</code> names the index it reads.'}}}}},
sql:{
3:{file:'measure-cleanup.sql',goals:['measure','kept'],explain:false,
  starter:'-- sessions(id PRIMARY KEY, user_id, expired): 6 rows, 4 of them expired.\n-- The clean-up job runs: DELETE FROM sessions WHERE expired;\n-- TODO: Measure that DELETE so its plan shows actual row counts.\n\n-- TODO: Make sure every expired row is still in sessions afterwards.\n\nSELECT count(*) AS expired_left FROM sessions WHERE expired;\n',
  starterNote:'That is still the starting file: it only counts the expired rows. Write your statements on the empty lines under the two TODOs, then press <em>Run</em>.',
  fallback:'Measure DELETE FROM sessions WHERE expired with EXPLAIN ANALYZE, so its plan shows actual row counts, and make sure the expired rows are still there afterwards.',
  check:function(rep,H){var done={},notes=[],near=false,outs=rep.outcomes||[],err=H.errors(rep)[0];
    var left=(rep.db.sessions.rows||[]).length,ex=outs.filter(function(o){return o.type==='explain'&&!o.error&&!o.limit&&o.inner==='delete'&&o.st.stmt.table==='sessions';}),o=ex[ex.length-1];
    var mine=function(x){return x.count===EXPIRED&&(x.old||[]).every(function(r){return r[2]===true;});};
    if(err){notes.push('In the statement that starts on line '+err.line+', PostgreSQL stopped with the ERROR shown in Output. '+(/current transaction is aborted/.test(err.error)?'An earlier statement in the transaction failed, so PostgreSQL ignores everything until ROLLBACK. Fix the first ERROR.':'Read its first line, then compare that statement with the example in the reading column.'));}
    if(!o){var plain=outs.filter(function(x){return x.type==='delete'&&!x.error;}).length;
      notes.push(plain?'A plain <code>DELETE</code> ran: it removed the rows but printed no plan. Put <code>EXPLAIN ANALYZE</code> in front of it to measure it.':'No plan for the clean-up <code>DELETE</code> yet. Under the first TODO, measure <code>DELETE FROM sessions WHERE expired</code>.');}
    else if(!o.analyze){notes.push('Plain <code>EXPLAIN</code> only plans: the plan has no actual row counts, and nothing was deleted. Add <code>ANALYZE</code> so the <code>DELETE</code> really runs and is measured.');}
    else if(!mine(o)){notes.push('The measured <code>DELETE</code> removed '+o.count+' row'+(o.count===1?'':'s')+'. Measure the clean-up job\'s own statement, which removes exactly the '+EXPIRED+' expired rows: <code>WHERE expired</code>.');}
    else{done.measure=true;}
    var rb=o?outs.filter(function(x){return x.type==='rollback'&&x.rolledBack&&x.line>o.line;}).length>0:false;
    if(o&&o.analyze){
      if(rb&&left===6){done.kept=true;}
      else if(rep.openTx){notes.push('The file ends with the transaction still open. psql would undo it when it disconnects, but in a session that carries on, the deleted rows stay deleted inside it. End the transaction yourself, at the second TODO, with the statement that undoes it.');}
      else if(outs.some(function(x){return x.type==='rollback'&&!x.rolledBack;})){notes.push('<code>ROLLBACK</code> printed a WARNING: no transaction was open, so it had nothing to undo, and the '+EXPIRED+' expired rows are gone. Start a transaction with <code>BEGIN</code> before the measured <code>DELETE</code>.');}
      else if(outs.some(function(x){return x.type==='commit'&&x.tag==='COMMIT';})){notes.push('<code>COMMIT</code> keeps the measured <code>DELETE</code>, so the expired rows are gone. End the transaction with the statement that undoes it instead.');}
      else if(left<6){notes.push('<code>EXPLAIN ANALYZE</code> really ran the <code>DELETE</code>, and with auto-commit it was kept: the expired rows are gone. Run it inside a transaction, and undo that transaction afterwards.');}}
    if(done.measure!==done.kept){near=notes.length===1;}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
