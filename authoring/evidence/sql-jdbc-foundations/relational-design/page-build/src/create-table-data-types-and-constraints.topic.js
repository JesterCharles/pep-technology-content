/* Page data for the DDL practice editor: tables as LESSON_EDITOR_DDL keeps them. */
function DDL_T(name,cols,pk,rows){return {name:name,cols:cols.map(function(c){return {name:c[0],type:c[1],notnull:!!c[2]};}),pk:pk?{name:name+'_pkey',cols:pk}:null,uniques:[],checks:[],fks:[],rows:rows||[],seq:{}};}
var DDL_INT={base:'int4',label:'integer'},DDL_TEXT={base:'text',label:'text'},DDL_DATE={base:'date',label:'date'};
var SQL_TABLES={tables:[]};
var MEMBERS_TABLES={tables:[(function(){var t=DDL_T('members',[['id',DDL_INT,1],['email',DDL_TEXT,1],['name',{base:'varchar',label:'character varying(80)',len:80},1],['card_no',{base:'varchar',label:'character varying(10)',len:10},1],['joined_on',DDL_DATE,1]],['id'],[[1,'ana@example.com','Ana','C-1001','2026-09-01']]);t.uniques=[{name:'members_card_no_key',cols:['card_no']}];return t;})()]};
var DEPOTS_TABLES={tables:[DDL_T('depots',[['id',DDL_INT,1],['city',DDL_TEXT,1]],['id'],[[1,'Leeds'],[2,'York']])]};
var TOPIC=(function(){
var INTS=['int2','int4','int8'];
function today(){var d=new Date(),p=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function created(rep,name){return (rep.outcomes||[]).some(function(o){return o.type==='create'&&o.table===name&&!o.error;});}
function createErr(rep,name){return (rep.outcomes||[]).filter(function(o){return o.type==='create'&&o.table===name&&o.error;})[0];}
/* A refused CREATE TABLE, said in plain words for the common beginner mistakes. */
/* The line of the column that caused the refusal, when the error points at one (else the statement's first line). */
function errLine(ce){var st=ce.st||{},cs=st.cols||[],m,e=String(ce.error),hit=null;
  if((m=/^type "([^"]+)" does not exist/.exec(e))){hit=cs.filter(function(c){return c.type&&c.type.label===m[1];})[0];}
  else if(/^cannot use column reference in DEFAULT expression/.test(e)){hit=cs.filter(function(c){return c.def&&c.def.op==='col';})[0];}
  else if((m=/^relation "([^"]+)" does not exist/.exec(e))){var fk=(st.cons||[]).filter(function(k){return k.kind==='fk'&&k.col&&k.ref&&k.ref.table===m[1];})[0];if(fk){hit=cs.filter(function(c){return c.name===fk.cols[0];})[0];}}
  return hit&&hit.line?hit.line:ce.line;}
function refused(ce,parent){var m,e=String(ce.error),n=errLine(ce),at=n!==ce.line?'The <code>CREATE TABLE</code> on line '+ce.line+' was refused because of line '+n:'The <code>CREATE TABLE</code> on line '+ce.line+' was refused';
  if((m=/^type "([^"]+)" does not exist/.exec(e))){return at+': PostgreSQL has no type <code>'+m[1]+'</code>. Strings are <code>text</code> or <code>varchar(n)</code> (Java\'s <code>String</code>), whole numbers are <code>integer</code>, a day is <code>date</code> and a moment is <code>timestamp</code>.';}
  if(/^cannot use column reference in DEFAULT expression/.test(e)){return at+': a bare word after <code>DEFAULT</code> is read as a column name. A yes-or-no default is written <code>false</code> or <code>true</code>.';}
  if((m=/^relation "([^"]+)" does not exist/.exec(e))){return at+': it names a table, <code>'+m[1]+'</code>, that does not exist. The table to point at is <code>'+parent+'</code>.';}
  if(/cannot be implemented/.test(e)){return at+': a foreign key column must have the same kind of type as the key it points at, here <code>integer</code>.';}
  if(/^operator does not exist/.test(e)){return at+': a <code>CHECK</code> compares values of different types. To limit the length of text, compare <code>length(</code>…<code>)</code> with a number.';}
  if(/^multiple primary keys/.test(e)){return at+': a table has only one <code>PRIMARY KEY</code>.';}
  return at+', so there is no table yet. Output shows the <code>ERROR</code>; fix what it names, then run again.';}
function col(d,n){return d?d.cols.filter(function(c){return c.name===n;})[0]:null;}
function uniqueNotNull(d,n){var c=col(d,n);return !!c&&c.notnull&&d.uniques.some(function(u){return u.length===1&&u[0]===n;});}
var D=function(){return LESSON_EDITOR_DDL;};
function base(row,over){var r={};Object.keys(row).forEach(function(k){r[k]=row[k];});Object.keys(over||{}).forEach(function(k){if(over[k]===undefined){delete r[k];}else{r[k]=over[k];}});return r;}
function repeat(ch,n){return new Array(n+1).join(ch);}
/* Activity 4: the error lines quoted in the feedback follow messages recorded from a real PostgreSQL 18 server. */
var KIND={stored:'stored',pk:'the primary key',uq:'the <code>UNIQUE</code> rule',nn:'the <code>NOT NULL</code> rule',ck:'a <code>CHECK</code> rule',fk:'a foreign key',ty:'the type'};
function sorterItem(label,ok,right,wrong){var w={};Object.keys(KIND).forEach(function(k){w[k]=k===ok?right:(wrong[k]||('Not '+KIND[k]+': '+wrong._));});return {label:label,ok:ok,why:w};}
return {
ddl:true,
predict:{correct:'a',why:{
  a:'The rule is false for -2.50, so PostgreSQL refuses the whole row and stores nothing.',
  b:'PostgreSQL never changes your value to make a rule pass; it refuses the row.',
  c:'Breaking a constraint is an error, not a warning, so nothing is stored.',
  d:'PostgreSQL does not drop the minus sign; the value is checked exactly as given.'}},
tasks:{
 4:{done:'Every refusal names its rule: <code>_pkey</code>, <code>_key</code>, <code>_check</code> and <code>_fkey</code> name constraints, <code>NOT NULL</code> names the column, and a bad value is refused by its type.',
  hint:'compare each insert with the rules: an identity or card repeated, a required column left out, a value outside a condition, a link to a missing row, or a value its type cannot hold.',
  goals:{members:['pk','uq','nn'],loans:['ck','fk','ty','ok']},
  items:{
   pk:sorterItem('Member 1 again (Kai)','pk','<code>ERROR:  duplicate key value violates unique constraint "members_pkey"</code>, <code>DETAIL:  Key (id)=(1) already exists.</code> Ana already has id 1.',{_:'the clash is on <code>id</code>, which identifies each member.'}),
   uq:sorterItem('Ben with card C-1001','uq','<code>ERROR:  duplicate key value violates unique constraint "members_card_no_key"</code>, <code>DETAIL:  Key (card_no)=(C-1001) already exists.</code> Ana already has that card.',{pk:'Ben\'s id, 2, is new; the repeated value is his card number.',_:'Ana already has card C-1001, and no two members may share a card.'}),
   nn:sorterItem('Chen with no email','nn','<code>ERROR:  null value in column "email" of relation "members" violates not-null constraint</code>, <code>DETAIL:  Failing row contains (3, null, Chen, C-1003, '+today()+').</code> The email was left out, and it has no default.',{_:'email is left out, has no default, and is always required.'}),
   ck:sorterItem('A loan with a fine of -2.50','ck','<code>ERROR:  new row for relation "loans" violates check constraint "loans_fine_check"</code>, <code>DETAIL:  Failing row contains (101, 1, 2026-11-01, f, -2.50).</code> The fine rule from activity 3 is false for -2.50.',{_:'the fine is below zero, which the condition on fine forbids.'}),
   fk:sorterItem('A loan for member 7','fk','<code>ERROR:  insert or update on table "loans" violates foreign key constraint "loans_member_id_fkey"</code>, <code>DETAIL:  Key (member_id)=(7) is not present in table "members".</code> There is no member 7.',{_:'the loan points at member 7, who does not exist.'}),
   ty:sorterItem('A loan due “soon”','ty','<code>ERROR:  invalid input syntax for type date: "soon"</code>. No constraint was needed: the <code>date</code> type itself cannot hold “soon”.',{_:'“soon” is not a date, so the column\'s type refuses it before any rule runs.'}),
   ok:sorterItem('Loan 100 for member 1','stored','<code>INSERT 0 1</code>. Member 1 exists, and <code>returned</code> and <code>fine</code> take their defaults: false and 0.00.',{_:'member 1 exists, the date is valid, and the left-out columns have defaults, so nothing breaks a rule.'})}}},
sql:{
 2:{file:'members.sql',goals:['id','email','name','joined'],explain:false,tables:SQL_TABLES,
  starter:'CREATE TABLE members (\n    -- TODO: a type for a whole-number id\n    id,\n    -- TODO: a type for an email of any length\n    email,\n    -- TODO: a type for a name of at most 80 characters\n    name,\n    -- TODO: a type for the day the member joined\n    joined_on\n);\n',
  fallback:'Give each column of members a type: a whole-number id, an email of any length, a name of at most 80 characters and the day the member joined.',
  check:function(rep){var done={},notes=[],ce=createErr(rep,'members');
    if(!created(rep,'members')){notes.push(ce?refused(ce,'members'):'Keep the <code>CREATE TABLE members</code> statement and give each column a type.');return {done:done,notes:notes};}
    var d=D().describe(rep.db,'members'),c;
    c=col(d,'id');if(c&&INTS.indexOf(c.base)>=0){done.id=true;}else if(c){notes.push('<code>id</code> is '+c.label+'. Ids are whole numbers, so use <code>integer</code>.');}
    c=col(d,'email');if(c&&(c.base==='text'||(c.base==='varchar'&&!c.len))){done.email=true;}else if(c&&c.len){notes.push('<code>email</code> is '+c.label+', which caps it at '+c.len+' characters. For a string of any length, use <code>text</code>.');}else if(c){notes.push('<code>email</code> is '+c.label+'. An email is a string, so use <code>text</code>.');}
    c=col(d,'name');
    if(c&&c.base==='varchar'&&c.len===80){done.name=true;}
    else if(c&&(c.base==='text'||c.base==='varchar'&&!c.len)){
      /* a length CHECK caps text as well: try an 80- and an 81-character name */
      var row={id:'1',email:"'a@example.com'",joined_on:"'2026-09-01'"},n=D().probe(rep.db,'members',[base(row,{name:"'"+repeat('a',80)+"'"}),base(row,{name:"'"+repeat('a',81)+"'"})]);
      if(n[0].ok&&!n[1].ok){done.name=true;}else{notes.push('A test member with an 81-character name was stored. To cap a name at 80 characters, use <code>varchar(80)</code>.');}}
    else if(c&&c.base==='varchar'){notes.push('<code>name</code> is '+c.label+'. “At most 80 characters” is <code>varchar(80)</code>.');}
    else if(c){notes.push('<code>name</code> is '+c.label+'. A name is a string of at most 80 characters: <code>varchar(80)</code>.');}
    c=col(d,'joined_on');if(c&&c.base==='date'){done.joined=true;}else if(c&&c.base==='timestamp'){notes.push('<code>joined_on</code> is a timestamp, which also stores a time of day. The day alone is a <code>date</code>.');}else if(c){notes.push('<code>joined_on</code> is '+c.label+'. A calendar day is a <code>date</code>.');}
    return {done:done,notes:notes,near:Object.keys(done).length===3};}},
 3:{file:'loans.sql',goals:['pk','member','returned','fine'],explain:false,tables:MEMBERS_TABLES,
  starter:'CREATE TABLE loans (\n    -- TODO: make id identify each loan\n    id        integer,\n    -- TODO: require a member who exists\n    member_id integer,\n    due_on    date NOT NULL,\n    -- TODO: count a loan as not returned,\n    --       unless the insert says otherwise\n    returned  boolean NOT NULL,\n    -- TODO: never let the fine go below zero\n    fine      numeric(6,2) NOT NULL DEFAULT 0\n);\n',
  fallback:'Add the rules to loans: id identifies each loan, member_id must name a member who exists, returned is false unless stated, and fine is never below zero.',
  check:function(rep){var done={},notes=[],ce=createErr(rep,'loans');
    if(!created(rep,'loans')){notes.push(ce?refused(ce,'members'):'Keep the <code>CREATE TABLE loans</code> statement and add the rules to its columns.');return {done:done,notes:notes};}
    var d=D().describe(rep.db,'loans'),row={id:'500',member_id:'1',due_on:"'2026-11-01'",returned:'false',fine:'1.00'},P=function(rows,before){return D().probe(rep.db,'loans',rows,before);};
    if(d.pk&&d.pk.length===1&&d.pk[0]==='id'){done.pk=true;}else if(d.pk){notes.push('The primary key is ('+d.pk.join(', ')+'). Only <code>id</code> identifies a loan.');}
    else if(uniqueNotNull(d,'id')){notes.push('<code>id</code> is <code>UNIQUE</code> and <code>NOT NULL</code>, which keeps out the same rows, but a table names its identity with <code>PRIMARY KEY</code>: there is one per table, and <code>REFERENCES</code> points at it by default.');}
    else if(d.uniques.some(function(u){return u.length===1&&u[0]==='id';})){notes.push('<code>id</code> is <code>UNIQUE</code>, which still allows an empty id. A row\'s identity is its <code>PRIMARY KEY</code>: unique and never null.');}
    else{notes.push('Nothing makes <code>id</code> identify a loan yet: two loans could share an id, or have none.');}
    var m=P([base(row,{member_id:'7'}),base(row,{member_id:'NULL'}),base(row,{})]);
    if(!m[0].ok&&!m[1].ok&&m[2].ok){done.member=true;}
    else if(m[0].ok){notes.push('A test loan for member 7 was stored, but there is no member 7. <code>REFERENCES members (id)</code> makes each <code>member_id</code> name a real member.');}
    else if(m[1].ok){notes.push('A test loan with no member was stored. A foreign key does not check an empty value, so the column also needs <code>NOT NULL</code>.');}
    else if(!m[2].ok){notes.push('A test loan for member 1, who exists, was refused: '+m[2].error+'.');}
    var r=P([base(row,{returned:undefined})]);if(r[0].ok&&r[0].stored.returned==='f'){done.returned=true;}
    else if(r[0].ok){notes.push('A test loan that left <code>returned</code> out was stored with '+(r[0].stored.returned===null?'nothing':r[0].stored.returned)+'. A <code>DEFAULT false</code> fills it in.');}
    else if(/returned/.test(r[0].error)){notes.push('A test loan that left <code>returned</code> out was refused, because nothing fills it in: '+r[0].error+'. A <code>DEFAULT</code> supplies the value when the insert says nothing.');}
    var f=P([base(row,{fine:'-2.50'}),base(row,{fine:'0'}),base(row,{fine:'2.50'})]);
    if(!f[0].ok&&f[1].ok&&f[2].ok){done.fine=true;}
    else if(f[0].ok){notes.push('A test loan with a fine of -2.50 was stored. A <code>CHECK</code> on <code>fine</code> can refuse values below zero.');}
    else if(!f[1].ok){notes.push('A test loan with a fine of exactly 0 was refused. “Never below zero” still allows 0: use <code>&gt;=</code>, not <code>&gt;</code>.');}
    return {done:done,notes:notes,near:Object.keys(done).length===3};}},
 5:{file:'parcels.sql',goals:['id','depot','tracking','weight','delivered'],explain:false,tables:DEPOTS_TABLES,
  starter:'CREATE TABLE parcels (\n    -- TODO: an id that identifies each parcel\n\n    -- TODO: the depot it is at, which must exist\n\n    -- TODO: a tracking code of at most 12 characters,\n    --       always given, never shared by two parcels\n\n    -- TODO: an exact weight in kilograms, more than zero\n\n    -- TODO: whether it was delivered, false unless stated\n\n);\n',
  fallback:'Create parcels with an identifying id, a depot_id that must name a depot, a tracking code of at most 12 characters that is always given and unique, an exact weight_kg above zero, and delivered, false unless stated.',
  check:function(rep){var done={},notes=[],ce=createErr(rep,'parcels');
    if(!created(rep,'parcels')){notes.push(ce?refused(ce,'depots'):'Create the table <code>parcels</code>, with one column under each TODO.');return {done:done,notes:notes};}
    var d=D().describe(rep.db,'parcels'),need=['id','depot_id','tracking','weight_kg','delivered'],miss=need.filter(function(n){return !col(d,n);});
    var c=col(d,'id'),idOk=c&&INTS.indexOf(c.base)>=0&&d.pk&&d.pk.length===1&&d.pk[0]==='id';
    if(miss.length){if(idOk){done.id=true;}notes.push('The table has no column named '+miss.map(function(n){return '<code>'+n+'</code>';}).join(', ')+'. Use the column names from the reading column, then run again.');return {done:done,notes:notes};}
    var row={id:'7',depot_id:'1',tracking:"'TRK000000007'",weight_kg:'2.5',delivered:'false'},P=function(rows,before){return D().probe(rep.db,'parcels',rows,before);};
    if(idOk){done.id=true;}
    else if(c&&INTS.indexOf(c.base)<0){notes.push('<code>id</code> is '+c.label+'. An id is a whole number: <code>integer</code>.');}
    else if(uniqueNotNull(d,'id')){notes.push('<code>id</code> is <code>UNIQUE</code> and <code>NOT NULL</code>, which keeps out the same rows, but a table names its identity with <code>PRIMARY KEY</code>: there is one per table, and <code>REFERENCES</code> points at it by default.');}
    else{notes.push('Nothing makes <code>id</code> identify a parcel: it needs <code>PRIMARY KEY</code>.');}
    var dp=P([base(row,{depot_id:'9'}),base(row,{depot_id:'NULL'}),base(row,{depot_id:'2'})]);
    if(!dp[0].ok&&!dp[1].ok&&dp[2].ok){done.depot=true;}
    else if(dp[0].ok){notes.push('A test parcel at depot 9 was stored, but there is no depot 9. <code>REFERENCES depots (id)</code> makes each <code>depot_id</code> name a real depot.');}
    else if(dp[1].ok){notes.push('A test parcel with no depot was stored. A foreign key does not check an empty value, so <code>depot_id</code> also needs <code>NOT NULL</code>.');}
    else if(!dp[2].ok){notes.push('A test parcel at depot 2, which exists, was refused: '+dp[2].error+'.');}
    var tr=P([base(row,{tracking:"'TRK0000000071'"}),base(row,{tracking:'NULL'}),base(row,{tracking:"'TRK000000007'"}),base(row,{})],[base(row,{id:'8',tracking:"'TRK000000007'"})]);
    var ok12=P([base(row,{})]);
    if(!tr[0].ok&&!tr[1].ok&&!tr[2].ok&&ok12[0].ok){done.tracking=true;}
    else if(!ok12[0].ok){notes.push('A test parcel with a 12-character tracking code was refused: '+ok12[0].error+'. “At most 12” allows exactly 12.');}
    else if(tr[0].ok){notes.push('A test parcel with a 13-character tracking code was stored. <code>varchar(12)</code> caps it at 12 characters.');}
    else if(tr[1].ok){notes.push('A test parcel with no tracking code was stored. “Always given” is <code>NOT NULL</code>.');}
    else if(tr[2].ok){notes.push('Two test parcels with the same tracking code were both stored. “Never shared” is <code>UNIQUE</code>.');}
    var w=col(d,'weight_kg'),wt=P([base(row,{weight_kg:'0'}),base(row,{weight_kg:'-1'}),base(row,{weight_kg:'0.25'})]);
    if(w.base==='float4'||w.base==='float8'){notes.push('<code>weight_kg</code> is '+w.label+', which stores an approximation. For an exact weight, use <code>numeric</code>, such as <code>numeric(6,2)</code>.');}
    else if(w.base!=='numeric'){notes.push('<code>weight_kg</code> is '+w.label+'. A weight with decimals stored exactly is <code>numeric</code>.');}
    else if(!w.precision){notes.push('<code>weight_kg</code> is <code>numeric</code> with no limit on decimal places, so 2.505 would be stored as written. For two decimal places, give the size, such as <code>numeric(6,2)</code>.');}
    else if(w.scale!==2){notes.push('<code>weight_kg</code> is '+w.label+', which keeps '+w.scale+' decimal place'+(w.scale===1?'':'s')+'. The design asks for two: the second number in the brackets is the count of decimal places.');}
    else if(!wt[2].ok){notes.push('A test parcel weighing 0.25 kg was refused: '+wt[2].error+'.');}
    else if(wt[0].ok){notes.push('A test parcel weighing 0 kg was stored. “More than zero” needs a <code>CHECK</code> with <code>&gt;</code>; <code>&gt;=</code> still allows 0.');}
    else if(wt[1].ok){notes.push('A test parcel weighing -1 kg was stored. A <code>CHECK</code> on <code>weight_kg</code> can refuse it.');}
    else{done.weight=true;}
    var dv=col(d,'delivered'),dl=P([base(row,{delivered:undefined})]);
    if(dv.base!=='bool'){notes.push('<code>delivered</code> is '+dv.label+'. True or false is <code>boolean</code>.');}
    else if(dl[0].ok&&dl[0].stored.delivered==='f'){done.delivered=true;}
    else if(dl[0].ok){notes.push('A test parcel that left <code>delivered</code> out was stored with nothing in it. <code>DEFAULT false</code> fills it in.');}
    else if(/delivered/.test(dl[0].error)){notes.push('A test parcel that left <code>delivered</code> out was refused, because nothing fills it in. A <code>DEFAULT</code> supplies the value.');}
    return {done:done,notes:notes,near:Object.keys(done).length===4};}}}
};})();
