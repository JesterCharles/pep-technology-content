/* sql-practice@1 page data */
var SENSOR_COLS=['sensor_id','read_at','value','unit','note','battery','firmware','site'];
var SQL_TABLES={tables:[
{name:'customers',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'name',type:'text',notnull:true},{name:'email',type:'text'}],
 keys:[{name:'customers_pkey',cols:['id']}],fks:[],
 rows:[[7,'Ana','ana@example.com'],[13,'Ben','ben@example.com'],[42,'Chen','chen@example.com']]},
{name:'users',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'email',type:'text'},{name:'name',type:'text'}],
 keys:[{name:'users_pkey',cols:['id']}],fks:[],
 rows:[[1,'ana@example.com','Ana'],[2,'ben@example.com','Ben'],[3,'chen@example.com','Chen']]},
{name:'orders',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'customer_id',type:'int'},{name:'created_at',type:'date'},{name:'status',type:'text'},{name:'total',type:'num',precision:8,scale:2}],
 keys:[{name:'orders_pkey',cols:['id']}],fks:[{name:'orders_customer_id_fkey',col:'customer_id',table:'customers',ref:'id'}],
 rows:[[1,42,'2025-11-20','shipped',{dec:'35.00'}],[2,7,'2026-01-04','paid',{dec:'120.00'}],[3,42,'2026-02-03','paid',{dec:'18.50'}],[4,13,'2026-02-03','new',{dec:'64.00'}],[5,42,'2026-02-03','new',{dec:'22.00'}],[6,7,'2026-03-15','paid',{dec:'48.00'}]]},
{name:'sensor_readings',cols:[{name:'reading_id',type:'int',notnull:true,pk:true},{name:'sensor_id',type:'int',notnull:true},{name:'read_at',type:'date'},{name:'value',type:'num',precision:8,scale:2},{name:'unit',type:'text'},{name:'note',type:'text'},{name:'battery',type:'int'},{name:'firmware',type:'text'},{name:'site',type:'text'}],
 keys:[{name:'sensor_readings_pkey',cols:['reading_id']}],fks:[],
 indexes:SENSOR_COLS.map(function(c){return {name:'sensor_readings_'+c+'_idx',cols:[c]};}),
 rows:[[1,7,'2026-11-30',{dec:'21.40'},'C',null,88,'2.1','north'],[2,9,'2026-11-30',{dec:'19.80'},'C',null,61,'2.1','south'],[3,7,'2026-12-01',{dec:'21.10'},'C','door open',87,'2.2','north']]}
]};
/* Activity 2: the query the index is for, and the column-by-column reading of an index against it. */
var QUERY={table:'orders',eq:['customer_id'],range:['created_at']};
var ANALYSE=function(table,cols){var lines=[],narrowed={},open=true,blockedBy=null;
  if(table!==QUERY.table){return {ok:false,lines:['This index is on <code>'+table+'</code>, but the query reads <code>orders</code>, so it cannot help.']};}
  cols.forEach(function(c,n){var pos='Column '+(n+1)+', <code>'+c+'</code>: ';
    if(open&&QUERY.eq.indexOf(c)>=0){narrowed[c]=true;lines.push(pos+'tested with <code>=</code> in the query, so it narrows the part of the index that is read.');}
    else if(open&&QUERY.range.indexOf(c)>=0){narrowed[c]=true;open=false;blockedBy='range';lines.push(pos+'tested with a range, so it narrows the read; columns after it are checked within that range.');}
    else if(QUERY.eq.indexOf(c)>=0||QUERY.range.indexOf(c)>=0){open=false;lines.push(pos+(blockedBy==='range'?'tested by the query, but an earlier range column has already bounded the scan; this condition is checked within that range rather than further narrowing its start and end.':'tested by the query after an untested leading column; it can be checked inside the index but does not necessarily narrow how much is read. PostgreSQL 18 may instead choose skip scan when its estimates make that worthwhile.'));}
    else{open=false;if(!blockedBy){blockedBy='untested';}lines.push(pos+'not tested by this query'+(n===0?', so there is no leading condition to narrow the index scan. PostgreSQL 18 may choose skip scan in some data distributions, but do not rely on that as the basic design rule.':', so it does not help narrow this query.'));}});
  QUERY.eq.concat(QUERY.range).forEach(function(c){if(cols.indexOf(c)<0){lines.push('<code>'+c+'</code> is not in the index, so that condition is checked on table rows.');}});
  return {ok:QUERY.eq.concat(QUERY.range).every(function(c){return narrowed[c];}),lines:lines};};
/* ERROR notes for the index statements; anything else gets the page's plain-words reading. */
var IXNOTE=function(rep,H){var o=H.errors(rep)[0],m;if(!o){return '';}m=String(o.error);
  var at='In the statement that starts on line '+o.line+', ';
  if(/^could not create unique index/.test(m)){return at+'<code>UNIQUE</code> would also forbid two rows with the same values, and these rows already repeat a value, so PostgreSQL refuses to build it. This task needs a plain index.';}
  if(/^cannot drop index .* because constraint/.test(m)){return at+'one name is the primary key\'s own index. It enforces the key, so PostgreSQL refuses, and because one name failed, none of the indexes in that statement were dropped. Leave it out of the list.';}
  if(/^index "[^"]+" does not exist/.test(m)){return at+'one index name does not exist, so PostgreSQL refuses and drops none of the indexes in that statement. Copy each name exactly from the list in the reading column.';}
  var cx=/^column "([^"]+)" does not exist/.exec(m);
  if(cx&&o.type==='createindex'){return at+'the table <code>'+o.st.table+'</code> has no column <code>'+cx[1]+'</code>. Check its spelling against the columns listed in the comments.';}
  if(/^relation "[^"]+" already exists/.test(m)){return at+'an index or table with that name already exists. Choose another name, or leave the name out and PostgreSQL picks one.';}
  return H.explain(rep);};
var NAMES=function(rep,table){var t=rep.db&&rep.db[table];if(!t){return [];}return (t.def.keys||[]).map(function(k){return k.name;}).concat(t.indexes.map(function(x){return x.name;}));};
var TOPIC={
predict:{correct:'a',
 why:{a:'With no index on <code>email</code>, the only way to find every matching row is a sequential scan: read each of the million rows and test its email.',
  b:'Table rows are not kept in a searchable order. That is what an index adds.',
  c:'Nothing makes <code>email</code> unique, so a later row could match too.',
  d:'An index only speeds a query up; no query requires one.'}},
tasks:{
 3:{done:'Only the constraints that must check uniqueness, <code>PRIMARY KEY</code> and <code>UNIQUE</code>, come with an index.',
  hint:'ask whether checking the declaration means looking across other rows for the same value. Only those constraints get an index.',
  goals:{unique:['pk','uq'],others:['fk','nn','ck']},
  items:{
   pk:{label:'id integer PRIMARY KEY',ok:'auto',why:{auto:'A primary key creates a unique B-tree index on <code>id</code>.',none:'Enforcing uniqueness needs a fast lookup, so PostgreSQL creates a unique B-tree index.'}},
   uq:{label:'email text UNIQUE',ok:'auto',why:{auto:'A unique constraint creates a unique B-tree index on <code>email</code>.',none:'A unique constraint is enforced through a unique B-tree index created with it.'}},
   fk:{label:'customer_id integer REFERENCES customers (id)',ok:'none',why:{none:'A foreign key does not index the referencing column; create one yourself when needed.',auto:'The referenced <code>customers.id</code> is indexed by its key, but the referencing <code>customer_id</code> is not.'}},
   nn:{label:'name text NOT NULL',ok:'none',why:{none:'<code>NOT NULL</code> is checked on each row and needs no index.',auto:'Checking for a missing value needs no lookup across rows.'}},
   ck:{label:'total numeric CHECK (total >= 0)',ok:'none',why:{none:'A <code>CHECK</code> constraint tests each row on its own and needs no index.',auto:'A check looks at one row at a time, so no index is created.'}}}}},
sql:{
2:{file:'indexes.sql',goals:['both','lead'],explain:false,
  starter:'-- orders(id PRIMARY KEY, customer_id, created_at, status, total)\n-- The query to speed up:\n--   SELECT * FROM orders\n--   WHERE customer_id = 42 AND created_at >= \'2026-01-01\';\n-- TODO: Create one index on orders on the columns this query tests.\n-- TODO: Order its columns so both conditions narrow the part of the index read.\n\n',
  starterNote:'That is still the starting file, with only comments. Write one <code>CREATE INDEX</code> statement on the empty line under the TODOs, then press <em>Run</em>.',
  fallback:'Write one CREATE INDEX statement on orders that suits WHERE customer_id = 42 AND created_at >= \'2026-01-01\'.',
  check:function(rep,H){var done={},notes=[],near=false,err=IXNOTE(rep,H);
    var made=(rep.outcomes||[]).filter(function(o){return o.type==='createindex'&&!o.error&&!o.limit&&!o.skipped;}),o=made[made.length-1];
    if(!o){notes.push(err||'Run reports no <code>CREATE INDEX</code> yet. Write one <code>CREATE INDEX</code> statement on <code>orders</code> under the TODOs.');return {done:done,notes:notes};}
    var cols=o.st.cols.map(function(c){return c.name;}),r=ANALYSE(o.st.table,cols);
    if(o.st.unique){notes.push('<code>UNIQUE</code> would also forbid two orders with the same values, which the <code>orders</code> table allows. This task needs a plain index: remove <code>UNIQUE</code>.');}
    else if(o.st.table==='orders'&&cols.indexOf('customer_id')>=0&&cols.indexOf('created_at')>=0){done.both=true;if(r.ok){done.lead=true;}}
    if(!done.lead){near=!!done.both;notes.push('PostgreSQL would create <code>'+o.index+'</code> on '+o.st.table+' ('+cols.join(', ')+'). '+r.lines.join(' '));}
    if(made.length>1&&!done.lead){var good=made.filter(function(x){return x.st.table==='orders'&&!x.st.unique&&x.st.cols.some(function(c){return c.name==='customer_id';})&&x.st.cols.some(function(c){return c.name==='created_at';})&&ANALYSE('orders',x.st.cols.map(function(c){return c.name;})).ok;})[0];
      notes.push(good?'This run created '+made.length+' indexes, and <code>'+good.index+'</code> already does the job: keep that one and remove the rest.':'This run created '+made.length+' indexes, and the task asks for one that holds both columns.');}
    if(made.length>1&&done.lead){notes.push('Tip: this run created '+made.length+' indexes. Each one costs work on every write, so keep only the one the query needs.');}
    if(err&&!done.lead){notes.unshift(err);near=false;}
    return {done:done,notes:notes,near:near};}},
4:{file:'trim-indexes.sql',goals:['trim','list'],explain:false,
  starter:'-- sensor_readings has eight added indexes, listed in the reading column.\n-- The only query on it, the nightly report, filters by sensor_id:\n--   SELECT * FROM sensor_readings WHERE sensor_id = 7;\n-- TODO: Drop every added index that no query uses.\n\n-- TODO: List the indexes left on sensor_readings from pg_indexes.\n\n',
  starterNote:'That is still the starting file, with only comments. Write your statements on the empty lines under the two TODOs, then press <em>Run</em>.',
  fallback:'Drop every added index on sensor_readings that no query uses, keep the one the nightly report needs, then list what is left from pg_indexes.',
  check:function(rep,H){var done={},notes=[],near=false,err=IXNOTE(rep,H),t=rep.db.sensor_readings;
    var added=t.indexes,keepers=added.filter(function(x){return x.cols[0]==='sensor_id';}),extra=added.filter(function(x){return x.cols[0]!=='sensor_id';});
    var drops=(rep.outcomes||[]).filter(function(o){return o.type==='dropindex'&&!o.error&&!o.limit;});
    if(!drops.length&&!err){notes.push('No index was dropped yet. Under the first TODO, write <code>DROP INDEX</code> and the names of the indexes no query uses.');}
    else if(keepers.length&&!extra.length){done.trim=true;}
    else if(!keepers.length){notes.push('The nightly report filters by <code>sensor_id</code>, and its index is gone too, so every nightly run now reads the whole table. Keep the index on <code>sensor_id</code> and drop only the others.');}
    else{notes.push(extra.length+' added index'+(extra.length===1?' that no query uses is':'es that no query uses are')+' still there: '+extra.map(function(x){return '<code>'+x.name+'</code>';}).join(', ')+'. Each one still costs work on every insert.');}
    var lastDrop=drops.length?drops[drops.length-1]:null,want=NAMES(rep,'sensor_readings').slice().sort();
    var lists=H.selects(rep).filter(function(o){return (o.st.from||[]).some(function(f){return f.name==='pg_indexes';})&&(!lastDrop||rep.outcomes.indexOf(o)>rep.outcomes.indexOf(lastDrop));}),L=lists[lists.length-1];
    if(L){var ci=L.res.cols.indexOf('indexname'),ti=L.res.cols.indexOf('tablename'),rows=H.rows(L.res);
      if(ci<0){notes.push('Your pg_indexes query has no <code>indexname</code> column. Select <code>indexname</code> so each index shows by name.');}
      else{var got=rows.map(function(r){return r[ci];}).slice().sort(),others=ti>=0&&rows.some(function(r){return r[ti]!=='sensor_readings';});
        if(H.sameList(got,want)){done.list=true;}
        else if(others||got.length>want.length){notes.push('Your pg_indexes query lists indexes of other tables too. Keep only the rows whose <code>tablename</code> is <code>sensor_readings</code>.');}
        else{notes.push('Your pg_indexes query does not show every index left on <code>sensor_readings</code>. Filter by its table name only.');}}}
    else if(done.trim||drops.length){notes.push('Under the second TODO, after the drops, list the indexes left on <code>sensor_readings</code>: select <code>indexname</code> from <code>pg_indexes</code> for that table.');}
    if(done.list&&!done.trim){near=true;}
    if(done.trim&&!done.list){near=true;}
    if(err&&!(done.trim&&done.list)){notes.unshift(err);near=false;}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
