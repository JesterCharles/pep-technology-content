/* sql-practice@1 page data: the shop tables for activity 5 */
var SQL_TABLES={tables:[
{name:'customers',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'name',type:'text',notnull:true}],
 keys:[{name:'customers_pkey',cols:['id']}],fks:[],
 rows:[[1,'Ana'],[2,'Ben']]},
{name:'orders',cols:[{name:'id',type:'int',notnull:true,pk:true},{name:'customer_id',type:'int',notnull:true}],
 keys:[{name:'orders_pkey',cols:['id']}],fks:[{name:'orders_customer_id_fkey',col:'customer_id',table:'customers',ref:'id'}],
 rows:[[5,1],[7,2]]}]};
var TOPIC=(function(){
function has(rows,id){return rows.some(function(r){return r[0]===id;});}
/* True when a DELETE's WHERE picks Ben alone: id = 2 or name = 'Ben', in either order. */
function benOnly(w){if(!w||w.op!=='='){return false;}var a=w.a||{},b=w.b||{},col=a.col?a:b,lit=a.col?b:a;
  return (col.col==='id'||col.col==='customer_id')&&String(lit.lit)==='2'||col.col==='name'&&lit.lit==='Ben';}
function dup(tbl,id){return {ok:false,out:[['e','ERROR:  duplicate key value violates unique constraint "'+tbl+'_pkey"'],['e','DETAIL:  Key (id)=('+id+') already exists.']],note:'Id '+id+' is already used, and a primary key value must be unique.'};}
function insA(id,name){return function(t){
  if(id===null){t.seen.nul=1;return {ok:false,out:[['e','ERROR:  null value in column "id" of relation "authors" violates not-null constraint'],['e','DETAIL:  Failing row contains (null, '+name+').']],note:'A primary key value can never be null.'};}
  if(has(t.authors,id)){t.seen.dup=1;return dup('authors',id);}
  t.authors.push([id,name]);t.fresh={a:id};return {ok:true,out:[['o','INSERT 0 1']],note:'Id '+id+' was free, so the new author has an identity of her own.'};};}
function insB(id,title,aid){return function(t){
  if(has(t.books,id)){return dup('books',id);}
  if(!has(t.authors,aid)){return {ok:false,out:[['e','ERROR:  insert or update on table "books" violates foreign key constraint "books_author_id_fkey"'],['e','DETAIL:  Key (author_id)=('+aid+') is not present in table "authors".']],note:'No author has id '+aid+', so the new book would point at nothing.'};}
  t.books.push([id,title,aid]);t.fresh={b:id};return {ok:true,out:[['o','INSERT 0 1']],note:'Author '+aid+' exists, so the link is valid.'};};}
function tables(t,esc){
  function tbl(name,head,rows,freshId){return '<table class="dtab"><caption>'+name+'</caption><tr>'+head.map(function(h){return '<th scope="col"'+(h[1]?' class="key"':'')+'>'+esc(h[0])+'</th>';}).join('')+'</tr>'+
    (rows.length?rows.map(function(r){return '<tr'+(r[0]===freshId?' class="new"':'')+'>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join(''):'<tr><td colspan="'+head.length+'">(no rows)</td></tr>')+'</table>';}
  return tbl('authors',[['id (primary key)',1],['name']],t.authors,t.fresh.a)+tbl('books',[['id (primary key)',1],['title'],['author_id (foreign key)',1]],t.books,t.fresh.b);}
return {
predict:{correct:'a',why:{
  a:'The foreign key requires <code>books.author_id</code> to match an existing <code>authors.id</code>, so the insert fails and nothing is stored.',
  b:'PostgreSQL never blanks out a value to get round a foreign key; it refuses the row.',
  c:'A foreign key only checks; it never creates parent rows.',
  d:'Breaking a constraint is an error, not a warning, so the row is not inserted.'}},
tasks:{
 2:{prompt:'library=>',
  init:function(){return {authors:[[11,'Octavia Butler'],[12,'Ursula K. Le Guin']],books:[[31,'Kindred',11]],fresh:{},seen:{}};},
  render:tables,
  stmts:{dup:{sql:"INSERT INTO authors VALUES (12, 'Toni Morrison');",run:insA(12,'Toni Morrison')},
   nul:{sql:"INSERT INTO authors VALUES (NULL, 'Toni Morrison');",run:insA(null,'Toni Morrison')},
   add:{sql:"INSERT INTO authors VALUES (13, 'Toni Morrison');",run:insA(13,'Toni Morrison')}},
  goals:function(t){return {dup:!!t.seen.dup,nul:!!t.seen.nul,add:t.authors.some(function(r){return r[1]==='Toni Morrison';})};}},
 3:{prompt:'library=>',
  init:function(){return {authors:[[11,'Octavia Butler'],[12,'Ursula K. Le Guin'],[13,'Toni Morrison']],books:[[31,'Kindred',11]],fresh:{},seen:{}};},
  render:tables,
  stmts:{b4:{sql:"INSERT INTO books VALUES (32, 'Beloved', 14);",run:insB(32,'Beloved',14)},
   b3:{sql:"INSERT INTO books VALUES (32, 'Beloved', 13);",run:insB(32,'Beloved',13)},
   da1:{sql:'DELETE FROM authors WHERE id = 11;',run:function(t){
    if(!has(t.authors,11)){return {ok:true,out:[['o','DELETE 0']],note:'No author has id 11 any more, so nothing was deleted.'};}
    if(t.books.some(function(r){return r[2]===11;})){return {ok:false,out:[['e','ERROR:  update or delete on table "authors" violates foreign key constraint "books_author_id_fkey" on table "books"'],['e','DETAIL:  Key (id)=(11) is still referenced from table "books".']],note:'<em>Kindred</em> still points at author 11, so the parent cannot go yet.'};}
    t.authors=t.authors.filter(function(r){return r[0]!==11;});return {ok:true,out:[['o','DELETE 1']],note:'No book points at author 11 any more, so the delete is allowed.'};}},
   db10:{sql:'DELETE FROM books WHERE id = 31;',run:function(t){
    if(!has(t.books,31)){return {ok:true,out:[['o','DELETE 0']],note:'Book 31 is already gone.'};}
    t.books=t.books.filter(function(r){return r[0]!==31;});return {ok:true,out:[['o','DELETE 1']],note:'Deleting a child row is always allowed, because nothing points at a book.'};}}},
  goals:function(t){return {beloved:t.books.some(function(r){return r[1]==='Beloved'&&r[2]===13;}),gone:!has(t.authors,11)};}},
 4:{done:'One-to-many links go on the many side; many-to-many needs a junction table.',
  hint:'ask “can one X have many Y?”, then the reverse. If both answers are yes, it is many-to-many.',
  goals:{kinds:['ab','mb','co','sc'],links:['fk','jt']},
  items:{
   ab:{label:'Department and employee',ok:'one',why:{one:'a department has many employees, and each employee here works in exactly one department.',many:'each employee works in one department in this design, so the reverse direction is “one”, not “many”.'}},
   mb:{label:'Order and product',ok:'many',why:{one:'a product appears on many orders, so both directions are “many”.',many:'an order lists many products, and a product appears on many orders.'}},
   co:{label:'Customer and order',ok:'one',why:{one:'a customer places many orders, and each order belongs to one customer.',many:'each order belongs to exactly one customer, so it is one-to-many.'}},
   sc:{label:'Student and course',ok:'many',why:{one:'a course has many students and a student takes many courses, so both sides are many.',many:'a student takes many courses, and a course has many students.'}},
   fk:{label:'Department link',ok:'books',why:{books:'the foreign key sits on the many side, so each employee stores its one <code>department_id</code>.',authors:'one column in <code>departments</code> could hold only one employee id, but a department has many employees.',junction:'a junction table is for many-to-many; one-to-many needs only <code>employees.department_id</code>.'}},
   jt:{label:'Orders and products need',ok:'junction',why:{mcol:'one column in <code>orders</code> holds one product, but an order lists many.',bcol:'one column in <code>products</code> holds one order, but a product appears on many.',junction:'each <code>order_lines</code> row pairs one order with one product, with a foreign key to each.'}}}}},
sql:{5:{file:'account-changes.sql',goals:['kai','ben'],explain:false,
  starter:'-- TODO: Add customer 3, Kai, and his order 8.\n\n-- TODO: Remove customer 2, Ben, and his order 7.\n\n',
  fallback:'Add customer 3, Kai, and his order 8 (customer_id 3); then remove customer 2, Ben, and his order 7, in an order the keys accept.',
  check:function(rep,H){var done={},notes=[],near=false;
    var cu=H.table(rep,'customers'),or=H.table(rep,'orders'),errs=H.errors(rep);
    var row=function(rows,id){return rows.filter(function(r){return r[0]===String(id);})[0]||null;};
    var kai=cu.filter(function(r){return r[1]==='Kai';})[0],o8=row(or,8);
    if(kai&&kai[0]==='3'&&o8&&o8[1]==='3'){done.kai=true;}
    var benGone=!row(cu,2),o7Gone=!row(or,7),anaKept=!!row(cu,1)&&!!row(or,5);
    if(benGone&&o7Gone&&anaKept){done.ben=true;}
    var err=function(re){return errs.filter(function(o){return re.test(String(o.error));})[0];};
    var fkIns=err(/^insert or update on table "orders" violates foreign key/),fkDel=err(/^update or delete on table "customers" violates foreign key/),dupk=err(/^duplicate key value/),nul=err(/^null value in column/);
    var kaiCase=cu.filter(function(r){return String(r[1]).toLowerCase()==='kai';})[0],dq=err(/^column "[^"]+" does not exist/);
    if(!done.kai){
      var badInt=err(/^invalid input syntax for type integer/);
      if(!kai&&badInt){notes.push('Line '+badInt.line+' put text where a number goes. <code>VALUES</code> lists the values in the table\'s column order: the id first, then the name.');}
      else if(!kai&&dq){var w=/^column "([^"]+)"/.exec(String(dq.error))[1];notes.push('Line '+dq.line+' wrote <code>"'+w+'"</code> in double quotes, which PostgreSQL reads as a column name. Text values go in single quotes: <code>\''+w+'\'</code>.');}
      else if(!kai&&kaiCase){notes.push('The new customer is stored as <code>\''+kaiCase[1]+'\'</code>. Text is compared exactly, so write the name as <code>\'Kai\'</code>.');}
      else if(!kai&&dupk){notes.push('A row was refused on line '+dupk.line+' because its id is already used. Kai is a new customer, so he gets the new id 3.');}
      else if(!kai){notes.push('Kai is not in <code>customers</code> yet. Add one row for him under the first TODO.');}
      else if(kai[0]!=='3'){notes.push('Kai is stored with id '+kai[0]+'. The task gives him id 3, and order 8 points at that id.');}
      else if(!o8&&fkIns){notes.push('Order 8 was refused on line '+fkIns.line+': when it ran, the customer it points at did not exist yet. Store the customer first, then the order that points at them.');}
      else if(!o8&&nul){notes.push('Order 8 was refused on line '+nul.line+': <code>customer_id</code> is <code>NOT NULL</code>, so the order must name the customer it belongs to.');}
      else if(!o8){notes.push('Kai is stored, but order 8 is not. Add one row for it in <code>orders</code>.');}
      else if(o8[1]!=='3'){notes.push('Order 8 is stored, but it points at customer '+o8[1]+'. It belongs to Kai, customer 3.');}}
    if(!done.ben){
      if(!anaKept){notes.push('Ana or her order 5 is gone too. Only Ben and his order should be removed, so each <code>DELETE</code> needs a <code>WHERE</code> that picks just his rows.');}
      else if(fkDel&&!benGone){var bens=or.filter(function(r){return r[1]==='2';}).map(function(r){return r[0];});
        if(fkDel.st&&!fkDel.st.where){notes.push('The <code>DELETE</code> on line '+fkDel.line+' has no <code>WHERE</code>, so it reached every customer, and their orders still point at them. PostgreSQL refused the whole statement. Its <code>WHERE</code> must pick only Ben.');}
        else if(fkDel.st&&!benOnly(fkDel.st.where)){notes.push('The <code>DELETE</code> on line '+fkDel.line+' also reached other customers, and their orders still point at them, so PostgreSQL refused the whole statement. Its <code>WHERE</code> must pick only Ben.');}
        else if(bens.length){notes.push('Ben was refused on line '+fkDel.line+': order'+(bens.length>1?'s ':' ')+bens.join(' and ')+(bens.length>1?' still point':' still points')+' at him. Remove the child row'+(bens.length>1?'s':'')+' first, then the parent.');}
        else{notes.push('Ben was refused on line '+fkDel.line+': when it ran, his order 7 still pointed at him. Statements run in order, so remove the child row first, then the parent.');}}
      else if(!benGone&&o7Gone){notes.push('Order 7 is gone, but Ben is still in <code>customers</code>. Remove his row too.');}
      else if(!benGone){notes.push('Ben is still in <code>customers</code>, and his order 7 still points at him. Remove both under the second TODO.');}
      else if(!o7Gone){notes.push('Ben is gone, but order 7 is still in <code>orders</code>.');}}
    if(!done.kai&&!done.ben&&nul&&!notes.length){notes.push('A row was refused on line '+nul.line+' because a column that must have a value was left empty.');}
    if((done.kai?1:0)+(done.ben?1:0)===1){near=true;}
    return {done:done,notes:notes,near:near};}}}
};})();
