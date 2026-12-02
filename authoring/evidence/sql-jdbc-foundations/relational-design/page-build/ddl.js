/* sql-practice@1 DDL extension (page-scoped, relational-design). A bounded, deterministic evaluator for small
   CREATE TABLE practice files, used only by pages whose topic declares it. It reads CREATE TABLE with the column types
   integer (int, int4, smallint, bigint, serial), numeric(p,s) or decimal(p,s), real and double precision, text,
   varchar(n) or character varying(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, NULL,
   PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, as column or table constraints, optionally named with CONSTRAINT.
   It then runs INSERT ... VALUES and SELECT ... FROM one table against the tables it created and the page's own tables,
   enforcing types, NOT NULL, CHECK, primary key, unique and foreign key rules with PostgreSQL's own messages and default
   constraint names. Dates take whole days added or subtracted (CURRENT_DATE + 14) and compare with timestamps. A table
   with no columns runs, with a hint. Anything else is a lesson limit, never invalid SQL. It reuses the shared shell and LESSON_EDITOR_SQL's
   psql table formatter; the shared sql-practice@1 adapter bytes are unchanged. No network, no storage. */
var LESSON_EDITOR_DDL=(function(){
var BASE=LESSON_EDITOR_SQL;
function problem(line,col,kind,msg){return {line:line,col:col||1,kind:kind,msg:msg};}
function Limit(msg,line){this.msg=msg;this.line=line;}
/* A statement the editor's grammar cannot read: reported as PostgreSQL's syntax error, plus plain-words advice. */
function Syntax(msg,line,near){this.msg=msg;this.line=line;this.near=near;}
function PgError(msg,detail){this.msg=msg;this.detail=detail||null;}
function pg(msg,detail){throw new PgError(msg,detail);}

/* ---------- Lexer ---------- */
function lex(src){var out=[],i=0,line=1,col=1,n=src.length;
  function adv(k){for(var j=0;j<k;j++){if(src[i]==='\n'){line++;col=1;}else{col++;}i++;}}
  while(i<n){var c=src[i],l=line,cc=col;
    if(/\s/.test(c)){adv(1);continue;}
    if(c==='-'&&src[i+1]==='-'){while(i<n&&src[i]!=='\n'){adv(1);}continue;}
    if(c==='/'&&src[i+1]==='*'){var e=src.indexOf('*/',i+2);if(e<0){out.push({t:'bad',syn:true,v:c,line:l,col:cc,why:'This comment is never closed with */.'});break;}adv(e+2-i);continue;}
    if(c==="'"){var j=i+1,s='';for(;;){if(j>=n){out.push({t:'bad',syn:true,v:c,line:l,col:cc,why:'This text is never closed with a quote.'});i=n;break;}if(src[j]==="'"){if(src[j+1]==="'"){s+="'";j+=2;continue;}break;}s+=src[j];j++;}
      if(i<n){adv(j+1-i);out.push({t:'str',v:s,line:l,col:cc});}continue;}
    if(c==='"'){var q=src.indexOf('"',i+1);if(q<0){out.push({t:'bad',syn:true,v:c,line:l,col:cc,why:'This quoted name is never closed.'});break;}out.push({t:'id',v:src.slice(i+1,q),q:true,line:l,col:cc});adv(q+1-i);continue;}
    var m=/^(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(src.slice(i,i+40));
    if(m){out.push({t:'num',v:m[1],line:l,col:cc});adv(m[1].length);continue;}
    m=/^[A-Za-z_][A-Za-z0-9_$]*/.exec(src.slice(i,i+80));
    if(m){out.push({t:'id',v:m[0].toLowerCase(),raw:m[0],line:l,col:cc});adv(m[0].length);continue;}
    m=/^(<=|>=|<>|!=|\|\||::|[=<>(),;.*+\-\/%])/.exec(src.slice(i,i+2));
    if(m){out.push({t:'op',v:m[1],line:l,col:cc});adv(m[1].length);continue;}
    if(/[~!@#&|^]/.test(c)){out.push({t:'bad',v:c,line:l,col:cc,why:'The operator '+c+' is real PostgreSQL, but it is not available in this practice editor.'});adv(1);continue;}
    if(c==='['||c===']'){if(c==='['){out.push({t:'bad',v:c,line:l,col:cc,why:'Arrays, such as text[], are real PostgreSQL, but they are not available in this practice editor.'});}adv(1);continue;}
    out.push({t:'bad',syn:true,v:c,line:l,col:cc,why:'The character '+c+' is not part of SQL.'});adv(1);}
  return out;}
function split(ts){var all=[],cur=[],depth=0;ts.forEach(function(t){if(t.t==='op'&&t.v==='('){depth++;}if(t.t==='op'&&t.v===')'){depth--;}
  if(t.t==='op'&&t.v===';'&&depth<=0){if(cur.length){all.push(cur);}cur=[];depth=0;}else{cur.push(t);}});
  if(cur.length){cur.open=true;all.push(cur);}return all;}

/* ---------- Parser ---------- */
var RESERVED={select:1,from:1,where:1,insert:1,into:1,create:1,table:1,primary:1,references:1,check:1,'default':1,unique:1,constraint:1,not:1,'null':1,and:1,or:1,foreign:1,order:1};
function P(ts){this.ts=ts;this.i=0;}
P.prototype.peek=function(k){return this.ts[this.i+(k||0)];};
P.prototype.is=function(v,k){var t=this.peek(k);return !!t&&(t.t==='id'&&!t.q||t.t==='op')&&t.v===v;};
P.prototype.eat=function(v){if(this.is(v)){this.i++;return true;}return false;};
P.prototype.near=function(){var t=this.peek()||this.ts[this.ts.length-1];return t;};
P.prototype.fail=function(msg){var t=this.peek(),last=this.ts[this.ts.length-1];throw new Syntax(msg||'Check the commas, keywords and brackets, and the end of the line before it.',t?t.line:(last?last.line:1),t?(t.raw||t.v):null);};
P.prototype.want=function(v,msg){if(!this.eat(v)){this.fail(msg);}};
P.prototype.name=function(what){var t=this.peek();if(!t||t.t!=='id'||(!t.q&&RESERVED[t.v])){this.fail('Expected '+(what||'a name')+' here.');}this.i++;return t.v;};
P.prototype.end=function(){if(this.i<this.ts.length){this.fail();}};
/* Valid PostgreSQL 18 constraint clauses this editor does not run: a lesson limit, never a syntax error. */
P.prototype.unsupported=function(){var w=null,t=this.peek();
  if(this.is('no')&&this.is('inherit',1)){w='NO INHERIT';}
  else if(this.is('not')&&this.is('enforced',1)){w='NOT ENFORCED';}
  else if(this.is('enforced')){w='ENFORCED';}
  else if(this.is('not')&&this.is('valid',1)){w='NOT VALID';}
  else if(this.is('nulls')){w=this.is('not',1)?'NULLS NOT DISTINCT':'NULLS DISTINCT';}
  if(w){throw new Limit(w+' is real PostgreSQL, but it is not available in this practice editor.',t.line);}};
P.prototype.statement=function(){
  if(this.is('create')&&this.is('table',1)){return this.create();}
  if(this.is('insert')){return this.insert();}
  if(this.is('select')){return this.select();}
  var t=this.peek();throw new Limit((t?(t.raw||t.v).toUpperCase():'This statement')+' is not available in this practice editor; it runs CREATE TABLE, INSERT and SELECT.',t?t.line:1);};
P.prototype.type=function(){var t=this.peek();if(!t||t.t!=='id'){this.fail('Each column needs a type after its name, such as integer or text.');}
  var w=t.v,ty;this.i++;
  if(w==='double'){this.want('precision','Write the type as double precision.');return {base:'float8',label:'double precision'};}
  if(w==='character'){if(this.eat('varying')){w='varchar';}else{w='char';}}
  if(w==='int'||w==='integer'||w==='int4'){ty={base:'int4',label:'integer'};}
  else if(w==='smallint'||w==='int2'){ty={base:'int2',label:'smallint'};}
  else if(w==='bigint'||w==='int8'){ty={base:'int8',label:'bigint'};}
  else if(w==='serial'||w==='serial4'){ty={base:'int4',label:'integer',serial:true};}
  else if(w==='smallserial'||w==='serial2'){ty={base:'int2',label:'smallint',serial:true};}
  else if(w==='bigserial'||w==='serial8'){ty={base:'int8',label:'bigint',serial:true};}
  else if(w==='numeric'||w==='decimal'){ty={base:'numeric',label:'numeric'};if(this.eat('(')){var p=this.peek();if(!p||p.t!=='num'){this.fail('Write numeric(precision, scale), such as numeric(6,2).');}this.i++;ty.precision=+p.v;ty.scale=0;
      if(this.eat(',')){var s=this.peek();if(!s||s.t!=='num'){this.fail('Write numeric(precision, scale), such as numeric(6,2).');}this.i++;ty.scale=+s.v;}this.want(')');ty.label='numeric('+ty.precision+','+ty.scale+')';}}
  else if(w==='real'||w==='float4'){ty={base:'float4',label:'real'};}
  else if(w==='float'||w==='float8'){ty={base:'float8',label:'double precision'};if(this.eat('(')){var fp=this.peek();this.i++;this.want(')');if(fp&&fp.t==='num'&&+fp.v<=24){ty={base:'float4',label:'real'};}}}
  else if(w==='text'){ty={base:'text',label:'text'};}
  else if(w==='varchar'||w==='char'||w==='bpchar'){ty={base:w==='varchar'?'varchar':'char',label:w==='varchar'?'character varying':'character'};
    if(this.eat('(')){var len=this.peek();if(!len||len.t!=='num'){this.fail('Write the length as a whole number, such as varchar(80).');}this.i++;this.want(')');ty.len=+len.v;ty.label+='('+ty.len+')';}else if(ty.base==='char'){ty.len=1;ty.label='character(1)';}}
  else if(w==='boolean'||w==='bool'){ty={base:'bool',label:'boolean'};}
  else if(w==='date'){ty={base:'date',label:'date'};}
  else if(w==='timestamp'||w==='timestamptz'){ty={base:'timestamp',label:w==='timestamptz'?'timestamp with time zone':'timestamp without time zone'};
    if(this.eat('(')){this.i++;this.want(')');}
    if(this.eat('with')){this.want('time');this.want('zone');ty.label='timestamp with time zone';}else if(this.eat('without')){this.want('time');this.want('zone');}}
  else if(/^(time|timetz|interval|json|jsonb|uuid|bytea|money|inet|cidr|macaddr|macaddr8|bit|varbit|xml|point|line|lseg|box|path|polygon|circle|int4range|int8range|numrange|tsrange|tstzrange|daterange|tsvector|tsquery|oid|regclass|txid_snapshot|pg_lsn)$/.test(w)){throw new Limit('The type '+w+' is a real PostgreSQL type, but it is not available in this practice editor.',t.line);}
  else if(RESERVED[w]||w==='not'||w==='primary'){this.i--;this.fail('Each column needs a type after its name, such as integer or text.');}
  else{ty={base:'unknown',label:w};}
  return ty;};
P.prototype.cols=function(){var c=[];this.want('(');do{c.push(this.name('a column name'));}while(this.eat(','));this.want(')');return c;};
P.prototype.refs=function(){var r={table:this.name('a table name'),cols:null};if(this.is('(')){r.cols=this.cols();}
  while(this.is('on')){this.i++;if(!this.eat('delete')&&!this.eat('update')){this.fail('Write ON DELETE or ON UPDATE.');}
    if(this.eat('cascade')||this.eat('restrict')){continue;}if(this.eat('no')){this.want('action');continue;}if(this.eat('set')){if(!this.eat('null')&&!this.eat('default')){this.fail();}continue;}this.fail();}
  for(;;){if(this.eat('match')){if(!this.eat('full')&&!this.eat('simple')&&!this.eat('partial')){this.fail();}continue;}
    if(this.is('not')&&this.is('deferrable',1)){this.i+=2;continue;}if(this.eat('deferrable')){continue;}
    if(this.eat('initially')){if(!this.eat('deferred')&&!this.eat('immediate')){this.fail();}continue;}break;}
  return r;};
P.prototype.paren=function(){this.want('(');var e=this.expr();this.want(')');return e;};
P.prototype.create=function(){var line=this.peek().line;this.i+=2;var ifne=false;
  if(this.eat('if')){this.want('not');this.want('exists');ifne=true;}
  var st={type:'create',line:line,table:this.name('a table name'),ifne:ifne,cols:[],cons:[]};this.want('(','Write the columns inside brackets after the table name.');
  /* A table with no columns is valid PostgreSQL: it runs, and check() adds a hint, never an error. */
  if(this.is(')')){st.empty=true;}
  else do{if(this.is(')')){this.fail('Remove the comma after the last column.');}
    var cname=null;if(this.eat('constraint')){cname=this.name('a constraint name');}
    if(this.is('not')&&this.is('null',1)){throw new Limit('NOT NULL written as a table constraint is real PostgreSQL 18, but it is not available in this practice editor. Write NOT NULL after the column\'s type.',this.peek().line);}
    if(this.is('primary')){this.i++;this.want('key');st.cons.push({kind:'pk',name:cname,cols:this.cols()});}
    else if(this.is('unique')){this.i++;this.unsupported();st.cons.push({kind:'unique',name:cname,cols:this.cols()});}
    else if(this.is('check')){this.i++;st.cons.push({kind:'check',name:cname,expr:this.paren()});}
    else if(this.is('foreign')){this.i++;this.want('key');var fc=this.cols();this.want('references');st.cons.push({kind:'fk',name:cname,cols:fc,ref:this.refs()});}
    else if(cname){this.fail('Write the kind of constraint after its name: PRIMARY KEY, UNIQUE, CHECK or FOREIGN KEY.');}
    else{var col={name:this.name('a column name'),line:this.near().line};col.type=this.type();col.notnull=false;
      while(this.peek()&&!this.is(',')&&!this.is(')')){this.unsupported();var nm=null;if(this.eat('constraint')){nm=this.name('a constraint name');}
        if(this.eat('not')){this.want('null');if(col.nullable){col.conflict=true;}col.notnull=true;}
        else if(this.eat('null')){if(col.notnull){col.conflict=true;}col.nullable=true;}
        else if(this.eat('primary')){this.want('key');st.cons.push({kind:'pk',name:nm,cols:[col.name],col:true});}
        else if(this.eat('unique')){st.cons.push({kind:'unique',name:nm,cols:[col.name],col:true});}
        else if(this.eat('check')){st.cons.push({kind:'check',name:nm,expr:this.paren(),col:col.name});}
        else if(this.eat('default')){col.def=this.add();}
        else if(this.eat('references')){st.cons.push({kind:'fk',name:nm,cols:[col.name],ref:this.refs(),col:true});}
        else if(this.is('generated')||this.is('collate')){throw new Limit((this.peek().raw||'').toUpperCase()+' is not available in this practice editor.',this.peek().line);}
        else{this.fail('After a column\'s type, write its constraints (NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT, REFERENCES) or a comma before the next column.');}}
      st.cols.push(col);}
  }while((this.unsupported(),this.eat(',')));
  this.want(')','Close the column list with ) before the semicolon.');this.end();return st;};
P.prototype.insert=function(){var line=this.peek().line;this.i++;this.want('into');var st={type:'insert',line:line,table:this.name('a table name'),cols:null,rows:[]};
  if(this.is('(')){st.cols=this.cols();}
  if(this.is('select')||this.is('default')){throw new Limit('This practice editor runs INSERT ... VALUES only.',line);}
  this.want('values','Write VALUES before the rows to insert.');
  do{this.want('(');var r=[];do{r.push(this.is('default')?(this.i++,{op:'default'}):this.expr());}while(this.eat(','));this.want(')');st.rows.push(r);}while(this.eat(','));
  if(this.is('returning')||this.is('on')){throw new Limit((this.peek().raw||'').toUpperCase()+' is not available in this practice editor.',line);}
  this.end();return st;};
P.prototype.select=function(){var line=this.peek().line;this.i++;var st={type:'select',line:line,items:[],order:[]};
  if(this.eat('*')){st.star=true;}else{do{st.items.push(this.name('a column name'));}while(this.eat(','));}
  this.want('from','This practice editor runs SELECT columns FROM one table.');st.table=this.name('a table name');
  if(this.eat('order')){this.want('by');do{var o={col:this.name('a column name'),desc:false};if(this.eat('desc')){o.desc=true;}else{this.eat('asc');}st.order.push(o);}while(this.eat(','));}
  if(this.peek()){throw new Limit('This practice editor runs SELECT columns FROM one table, with an optional ORDER BY.',line);}
  return st;};
/* Expressions, with PostgreSQL's precedence for the operators this editor reads. */
P.prototype.expr=function(){var e=this.and();while(this.eat('or')){e={op:'or',a:e,b:this.and()};}return e;};
P.prototype.and=function(){var e=this.not();while(this.eat('and')){e={op:'and',a:e,b:this.not()};}return e;};
P.prototype.not=function(){if(this.eat('not')){return {op:'not',a:this.not()};}return this.pred();};
P.prototype.pred=function(){var a=this.add(),neg=false,t;
  if(this.is('is')){this.i++;neg=this.eat('not');this.want('null','This practice editor reads IS NULL and IS NOT NULL.');return {op:neg?'notnull':'isnull',a:a};}
  var kw=this.is('not')?this.peek(1):this.peek();
  if(kw&&kw.t==='id'&&!kw.q&&(kw.v==='ilike'||kw.v==='similar')){throw new Limit((kw.v==='similar'?'SIMILAR TO':'ILIKE')+' is real PostgreSQL, but it is not available in this practice editor; LIKE is.',kw.line);}
  if(this.is('not')&&(this.is('between',1)||this.is('in',1)||this.is('like',1))){this.i++;neg=true;}
  if(this.eat('between')){var lo=this.add();this.want('and');var hi=this.add();return {op:'between',a:a,lo:lo,hi:hi,neg:neg};}
  if(this.eat('in')){this.want('(');var l=[];do{l.push(this.add());}while(this.eat(','));this.want(')');return {op:'in',a:a,list:l,neg:neg};}
  if(this.eat('like')){return {op:'like',a:a,b:this.add(),neg:neg};}
  t=this.peek();if(t&&t.t==='op'&&/^(=|<>|!=|<|<=|>|>=)$/.test(t.v)){this.i++;return {op:'cmp',f:t.v==='!='?'<>':t.v,a:a,b:this.add()};}
  return a;};
P.prototype.add=function(){var e=this.mul();for(;;){if(this.eat('+')){e={op:'+',a:e,b:this.mul()};}else if(this.eat('-')){e={op:'-',a:e,b:this.mul()};}else if(this.eat('||')){e={op:'||',a:e,b:this.mul()};}else{return e;}}};
P.prototype.mul=function(){var e=this.unary();for(;;){if(this.eat('*')){e={op:'*',a:e,b:this.unary()};}else if(this.eat('/')){e={op:'/',a:e,b:this.unary()};}else if(this.eat('%')){e={op:'%',a:e,b:this.unary()};}else{return e;}}};
P.prototype.unary=function(){if(this.eat('-')){var x=this.unary();return x.op==='lit'&&x.k==='num'?{op:'lit',k:'num',v:x.v.charAt(0)==='-'?x.v.slice(1):'-'+x.v}:{op:'neg',a:x};}if(this.eat('+')){return this.unary();}var e=this.prim();
  if(this.is('::')){throw new Limit('Casts with :: are not available in this practice editor.',this.peek().line);}return e;};
P.prototype.prim=function(){var t=this.peek();if(!t){this.fail();}
  if(t.t==='num'){this.i++;return {op:'lit',k:'num',v:t.v};}
  if(t.t==='str'){this.i++;return {op:'lit',k:'str',v:t.v};}
  if(t.t==='op'&&t.v==='('){return this.paren();}
  if(t.t==='id'&&!t.q){if(t.v==='true'||t.v==='false'){this.i++;return {op:'lit',k:'bool',v:t.v==='true'};}
    if(t.v==='null'){this.i++;return {op:'lit',k:'null'};}
    if(t.v==='current_date'||t.v==='current_timestamp'||t.v==='localtimestamp'){this.i++;return {op:'now',k:t.v==='current_date'?'date':'timestamp'};}}
  if(t.t==='id'){this.i++;
    if(this.is('(')){var fn=t.v,args=[];
      /* checked before the arguments, so a call with its own syntax, such as position('@' in email), is a limit too */
      if(fn!=='now'&&!/^(length|char_length|lower|upper|trim|abs|coalesce|round)$/.test(fn)){throw new Limit('The function '+fn+'() is not available in this practice editor.',t.line);}
      this.i++;if(!this.is(')')){do{args.push(this.expr());}while(this.eat(','));}this.want(')');
      if(fn==='now'){return {op:'now',k:'timestamp'};}
      return {op:'call',name:fn,args:args};}
    if(!t.q&&RESERVED[t.v]){this.i--;this.fail();}
    return {op:'col',name:t.v,line:t.line};}
  this.fail();};

/* ---------- Values ---------- */
var TODAY=(function(){var d=new Date(),p=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());})(),NOW=TODAY+' 09:00:00';
/* Exact decimal rounding, half away from zero, as numeric does: works on the digits, never on a binary float. */
function fmtNum(x,scale,text){var s=text!=null?String(text):String(x);
  if(/e/i.test(s)){s=Number(s).toFixed(20).replace(/0+$/,'').replace(/\.$/,'');}
  var neg=s.charAt(0)==='-';s=s.replace(/^[+-]/,'');var parts=s.split('.'),ip=parts[0].replace(/^0+(?=\d)/,'')||'0',fp=(parts[1]||'');
  if(fp.length>scale){var keep=ip+fp.slice(0,scale),up=+fp.charAt(scale)>=5,digits=keep.split('').map(Number);
    if(up){var i=digits.length-1;while(i>=0){if(digits[i]===9){digits[i]=0;i--;}else{digits[i]++;break;}}if(i<0){digits.unshift(1);}}
    var all=digits.join(''),cut=all.length-scale;ip=all.slice(0,cut)||'0';fp=all.slice(cut);}
  else{fp=fp+new Array(scale-fp.length+1).join('0');}
  var out=ip+(scale?'.'+fp:''),zero=/^[0.]*$/.test(out);return (neg&&!zero?'-':'')+out;}
/* Dates: an expression is a date when it is CURRENT_DATE, a date column, or a date plus or minus whole days. */
function dtype(x,tbl){if(!x||typeof x!=='object'){return null;}
  if(x.op==='now'){return x.k;}
  if(x.op==='col'){var c=tbl?tbl.cols.filter(function(y){return y.name===x.name;})[0]:null,b=c?c.type.base:null;return b==='date'||b==='timestamp'?b:null;}
  if(x.op==='+'||x.op==='-'){var a=dtype(x.a,tbl),b2=dtype(x.b,tbl);if(a&&b2){return null;}return a||(x.op==='+'?b2:null);}
  return null;}
function addDays(s,n){var p=s.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return d.toISOString().slice(0,10);}
var NO_OP='HINT:  No operator matches the given name and argument types. You might need to add explicit type casts.';
function typeName(v){return v===null?'unknown':typeof v==='number'?(Number.isInteger(v)?'integer':'numeric'):typeof v==='boolean'?'boolean':'text';}
/* Coerce a constant (from a literal or a default) to a column type: PostgreSQL's assignment rules for these types. */
function coerce(v,lit,col,isDefault){var ty=col.type,b=ty.base,src=lit;
  if(v===null){return null;}
  var kind=lit&&lit.kind;
  function mismatch(of){pg('column "'+col.name+'" is of type '+ty.label+' but '+(isDefault?'default ':'')+'expression is of type '+of,'HINT:  You will need to rewrite or cast the expression.');}
  if(kind==='date'){if(b==='date'||b==='timestamp'){kind='str';}else if(b==='text'||b==='varchar'||b==='char'){kind='expr-date';}else{mismatch('date');}} /* a date expression, such as CURRENT_DATE + 14 */
  if(b==='int2'||b==='int4'||b==='int8'){var n;
    if(kind==='str'){if(!/^\s*[+-]?\d+\s*$/.test(v)){pg('invalid input syntax for type '+ty.label+': "'+v+'"');}n=+v;}
    else if(typeof v==='number'){n=Math.round(v);if(n===-0){n=0;}if(Math.abs(v%1)===0.5){n=v<0?Math.ceil(v-0.5):Math.floor(v+0.5);}}
    else{mismatch(typeName(v));}
    var lim=b==='int2'?32767:b==='int4'?2147483647:9007199254740991;if(n>lim||n<-lim-1){pg(b==='int2'?'smallint out of range':b==='int4'?'integer out of range':'bigint out of range');}
    return n;}
  if(b==='numeric'||b==='float4'||b==='float8'){var x;
    if(kind==='str'&&/^\s*[+-]?(nan|inf|infinity)\s*$/i.test(v)){throw new Limit('NaN and Infinity are real PostgreSQL values, but they are not available in this practice editor.');}
    if(kind==='str'){if(!/^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(v)){pg('invalid input syntax for type '+(b==='numeric'?'numeric':ty.label)+': "'+v+'"');}x=+v;}
    else if(typeof v==='number'){x=v;}else{mismatch(typeName(v));}
    if(b!=='numeric'){return x;}
    if(ty.precision){var txt=kind==='str'?v.trim():(lit&&lit.text&&kind==='num'?lit.text:null),fs=fmtNum(x,ty.scale,txt),r=+fs;if(Math.abs(r)>=Math.pow(10,ty.precision-ty.scale)){pg('numeric field overflow','DETAIL:  A field with precision '+ty.precision+', scale '+ty.scale+' must round to an absolute value less than '+(ty.precision===ty.scale?'1':'10^'+(ty.precision-ty.scale))+'.');}
      return {num:r,s:fs};}
    return {num:x,s:lit&&lit.text&&kind==='num'?lit.text:String(x)};}
  if(b==='text'||b==='varchar'||b==='char'){var s=typeof v==='boolean'?(v?'true':'false'):(lit&&lit.text&&kind==='num'?lit.text:String(v));
    if(ty.len){var t=s.replace(/ +$/,'');if(Array.from(s).length>ty.len&&Array.from(t).length>ty.len){pg('value too long for type '+ty.label);}s=b==='char'?(t+new Array(ty.len+1).join(' ')).slice(0,ty.len):Array.from(s).slice(0,ty.len).join('');}
    return s;}
  if(b==='bool'){if(typeof v==='boolean'){return v;}if(kind==='str'){var q=v.trim().toLowerCase();if(/^(t|tr|tru|true|y|ye|yes|on|1)$/.test(q)){return true;}if(/^(f|fa|fal|fals|false|n|no|of|off|0)$/.test(q)){return false;}pg('invalid input syntax for type boolean: "'+v+'"');}mismatch(typeName(v));}
  if(b==='date'||b==='timestamp'){if(lit&&lit.now){return b==='date'?TODAY:(lit.now==='date'?TODAY+' 00:00:00':NOW);}
    if(kind!=='str'){mismatch(typeName(v));}
    var m=/^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*$/.exec(v);
    if(!m&&(/^\s*(today|tomorrow|yesterday|now|epoch|infinity|-infinity|allballs)\s*$/i.test(v)||/^\s*\d{8}\s*$/.test(v)||/^\s*\d{4}\/\d{1,2}\/\d{1,2}/.test(v)||/[a-z]{3}/i.test(v)&&/\d/.test(v)||/\d:\d\d:\d\d\.\d/.test(v))){
      throw new Limit('This practice editor reads dates written as \'YYYY-MM-DD\' and times as \'YYYY-MM-DD HH:MM:SS\'; PostgreSQL also accepts other forms.');}
    if(!m){pg('invalid input syntax for type '+(b==='date'?'date':ty.label)+': "'+v+'"');}
    var mo=+m[2],dd=+m[3],dim=[31,(+m[1]%4===0&&(+m[1]%100!==0||+m[1]%400===0))?29:28,31,30,31,30,31,31,30,31,30,31][mo-1];
    if(mo<1||mo>12||dd<1||dd>dim||(m[4]&&(+m[4]>23||+m[5]>59||(m[6]&&+m[6]>59)))){pg('date/time field value out of range: "'+v+'"');}
    var p2=function(k){return (k<10?'0':'')+k;},d=m[1]+'-'+p2(mo)+'-'+p2(dd);
    return b==='date'?d:d+' '+p2(+(m[4]||0))+':'+(m[5]||'00')+':'+(m[6]||'00');}
  pg('type "'+ty.label+'" does not exist');}
/* Evaluate an expression against a row (for CHECK) or as a constant (VALUES, DEFAULT). Three-valued: null is unknown. */
function evalE(e,row,cols,tbl){
  function num(v){return v&&typeof v==='object'?v.num:v;}
  var DAY=/^\d{4}-\d{2}-\d{2}$/,STAMP=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
  function cmp(a,b){a=num(a);b=num(b);
    if(typeof a==='string'&&typeof b==='string'){if(DAY.test(a)&&STAMP.test(b)){a+=' 00:00:00';}else if(STAMP.test(a)&&DAY.test(b)){b+=' 00:00:00';}} /* a date compares with a timestamp at midnight */
    if(typeof a==='number'&&typeof b==='string'){b=+b;}if(typeof b==='number'&&typeof a==='string'){a=+a;}return a<b?-1:a>b?1:0;}
  function ev(x){switch(x.op){
    case 'lit':return x.k==='null'?null:x.k==='num'?+x.v:x.k==='bool'?x.v:x.v;
    case 'now':return x.k==='date'?TODAY:NOW;
    case 'col':{var i=cols?cols.indexOf(x.name):-1;if(!row){pg('cannot use column reference in DEFAULT expression');}if(i<0){pg('column "'+x.name+'" does not exist');}return row[i];}
    case 'neg':{var a=num(ev(x.a));return a===null?null:-a;}
    case '+':case '-':case '*':case '/':case '%':{
      var da=(x.op==='+'||x.op==='-')?dtype(x.a,tbl):null,dbt=(x.op==='+'||x.op==='-')?dtype(x.b,tbl):null;
      if(da||dbt){var lv=ev(x.a),rv=ev(x.b);if(lv===null||rv===null){return null;}
        if(da==='timestamp'||dbt==='timestamp'){throw new Limit('Arithmetic on timestamps is real PostgreSQL, but it is not available in this practice editor.');}
        if(da&&dbt){if(x.op==='-'){return Math.round((Date.parse(lv+'T00:00:00Z')-Date.parse(rv+'T00:00:00Z'))/864e5);}pg('operator does not exist: date + date',NO_OP);}
        var days=num(da?rv:lv);if(typeof days==='string'&&/^\s*[+-]?\d+\s*$/.test(days)){days=+days;}
        if(!da&&x.op==='-'){pg('operator does not exist: '+(typeof days==='number'&&Number.isInteger(days)?'integer':'numeric')+' - date',NO_OP);}
        if(typeof days!=='number'||!Number.isInteger(days)){pg('operator does not exist: date '+x.op+' '+(typeof days==='number'?'numeric':'text'),NO_OP);}
        return addDays(da?lv:rv,x.op==='+'?days:-days);}
      var l=num(ev(x.a)),r=num(ev(x.b));if(l===null||r===null){return null;}if(typeof l!=='number'||typeof r!=='number'){l=+l;r=+r;}
      if((x.op==='/'||x.op==='%')&&r===0){pg('division by zero');}return x.op==='+'?l+r:x.op==='-'?l-r:x.op==='*'?l*r:x.op==='/'?(Number.isInteger(l)&&Number.isInteger(r)?Math.trunc(l/r):l/r):l%r;}
    case '||':{var s1=ev(x.a),s2=ev(x.b);return s1===null||s2===null?null:String(num(s1))+String(num(s2));}
    case 'cmp':{var p=ev(x.a),q=ev(x.b);if(p===null||q===null){return null;}var c=cmp(p,q);return x.f==='='?c===0:x.f==='<>'?c!==0:x.f==='<'?c<0:x.f==='<='?c<=0:x.f==='>'?c>0:c>=0;}
    case 'isnull':return ev(x.a)===null;
    case 'notnull':return ev(x.a)!==null;
    case 'between':{var v=ev(x.a),lo=ev(x.lo),hi=ev(x.hi);if(v===null||lo===null||hi===null){return null;}var res=cmp(v,lo)>=0&&cmp(v,hi)<=0;return x.neg?!res:res;}
    case 'in':{var w=ev(x.a);if(w===null){return null;}var hit=false,unk=false;x.list.forEach(function(it){var y=ev(it);if(y===null){unk=true;}else if(cmp(w,y)===0){hit=true;}});return hit?!x.neg:(unk?null:x.neg);}
    case 'like':{var a2=ev(x.a),b2=ev(x.b);if(a2===null||b2===null){return null;}var re=new RegExp('^'+String(b2).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'[\\s\\S]*').replace(/_/g,'[\\s\\S]')+'$');var ok=re.test(String(num(a2)));return x.neg?!ok:ok;}
    case 'and':{var A=ev(x.a),B=ev(x.b);if(A===false||B===false){return false;}return A===null||B===null?null:true;}
    case 'or':{var C=ev(x.a),D=ev(x.b);if(C===true||D===true){return true;}return C===null||D===null?null:false;}
    case 'not':{var N=ev(x.a);return N===null?null:!N;}
    case 'call':{var args=x.args.map(ev);if(x.name==='coalesce'){for(var k=0;k<args.length;k++){if(args[k]!==null){return args[k];}}return null;}var z=args[0];if(z===null){return null;}
      if(x.name==='length'||x.name==='char_length'){return Array.from(String(num(z))).length;}if(x.name==='lower'){return String(z).toLowerCase();}if(x.name==='upper'){return String(z).toUpperCase();}
      if(x.name==='trim'){return String(z).trim();}if(x.name==='abs'){return Math.abs(num(z));}if(x.name==='round'){var dp=args[1]||0;return Math.round(num(z)*Math.pow(10,dp))/Math.pow(10,dp);}}
    case 'default':pg('DEFAULT is not allowed in this context');}
    pg('the practice editor could not evaluate this expression');}
  return ev(e);}
function colsIn(e,acc){acc=acc||[];if(!e||typeof e!=='object'){return acc;}if(e.op==='col'&&acc.indexOf(e.name)<0){acc.push(e.name);}['a','b','lo','hi'].forEach(function(k){colsIn(e[k],acc);});(e.list||e.args||[]).forEach(function(x){colsIn(x,acc);});return acc;}
function show(v){return v===null?null:typeof v==='boolean'?(v?'t':'f'):v&&typeof v==='object'?v.s:String(v);}
function rowText(r){return '('+r.map(function(v){var s=show(v);return s===null?'null':s;}).join(', ')+')';}

/* ---------- Tables ---------- */
function cloneDb(schema){var db={};(schema&&schema.tables||[]).forEach(function(t){db[t.name]=JSON.parse(JSON.stringify(t));});return db;}
function createTable(db,st){
  if(db[st.table]){if(st.ifne){return 'NOTICE:  relation "'+st.table+'" already exists, skipping';}pg('relation "'+st.table+'" already exists');}
  var t={name:st.table,cols:[],pk:null,uniques:[],checks:[],fks:[],rows:[],seq:{}},names={};
  st.cols.forEach(function(c){if(t.cols.some(function(x){return x.name===c.name;})){pg('column "'+c.name+'" specified more than once');}
    if(c.type.base==='unknown'){pg('type "'+c.type.label+'" does not exist');}
    if(c.conflict){pg('conflicting NULL/NOT NULL declarations for column "'+c.name+'" of table "'+st.table+'"');}
    var col={name:c.name,type:c.type,notnull:!!c.notnull};
    if(c.type.serial){col.notnull=true;col.serial=true;}
    t.cols.push(col);});
  var colNames=t.cols.map(function(c){return c.name;});
  st.cols.forEach(function(c,i){if(c.def){var col=t.cols[i],lit=litOf(c.def,null);
      try{col.def={v:coerce(lit.v,lit,col,true),src:c.def};}catch(e){throw e;}}});
  st.cons.forEach(function(c){if(c.name){if(names[c.name]){pg('constraint "'+c.name+'" for relation "'+t.name+'" already exists');}names[c.name]=1;}});
  function nameFor(kind,cols){var base=t.name+'_'+(kind==='pk'?'pkey':cols.join('_')+'_'+(kind==='unique'?'key':kind==='fk'?'fkey':'check'));if(kind==='check'&&!cols.length){base=t.name+'_check';}
    var n=base,k=1;while(names[n]){n=base+k;k++;}names[n]=1;return n;}
  st.cons.forEach(function(c){(c.kind==='check'?[]:c.cols).forEach(function(n){if(colNames.indexOf(n)<0){pg(c.kind==='fk'?'column "'+n+'" referenced in foreign key constraint does not exist':'column "'+n+'" named in key does not exist');}});
    if(c.kind==='pk'){if(t.pk){pg('multiple primary keys for table "'+t.name+'" are not allowed');}t.pk={name:c.name||nameFor('pk',c.cols),cols:c.cols};c.cols.forEach(function(n){t.cols[colNames.indexOf(n)].notnull=true;});}
    else if(c.kind==='unique'){t.uniques.push({name:c.name||nameFor('unique',c.cols),cols:c.cols});}
    else if(c.kind==='check'){var used=colsIn(c.expr);used.forEach(function(n){if(colNames.indexOf(n)<0){pg('column "'+n+'" does not exist');}});
      checkTypes(c.expr,t);
      t.checks.push({name:c.name||nameFor('check',used.length===1?used:[]),expr:c.expr});}
    else if(c.kind==='fk'){var p=c.ref.table===t.name?t:db[c.ref.table];if(!p){pg('relation "'+c.ref.table+'" does not exist');}
      var target=c.ref.cols||(p.pk?p.pk.cols:null);if(!target){pg('there is no primary key for referenced table "'+c.ref.table+'"');}
      if(target.length!==c.cols.length){pg('number of referencing and referenced columns for foreign key disagree');}
      var pc=(p.cols||[]).map(function(x){return x.name;});target.forEach(function(n){if(pc.indexOf(n)<0){pg('column "'+n+'" referenced in foreign key constraint does not exist');}});
      var keyed=[p.pk].concat(p.uniques||[]).some(function(k){return k&&k.cols.length===target.length&&k.cols.every(function(n){return target.indexOf(n)>=0;});});
      if(!keyed){pg('there is no unique constraint matching given keys for referenced table "'+c.ref.table+'"');}
      var fkName=c.name||nameFor('fk',c.cols);
      c.cols.forEach(function(n,i){var a=t.cols[colNames.indexOf(n)].type,b=p.cols.filter(function(x){return x.name===target[i];})[0].type;
        if(group(a.base)!==group(b.base)){pg('foreign key constraint "'+fkName+'" cannot be implemented','DETAIL:  Key columns "'+n+'" of the referencing table and "'+target[i]+'" of the referenced table are of incompatible types: '+plain(a)+' and '+plain(b)+'.');}});
      t.fks.push({name:fkName,cols:c.cols,table:c.ref.table,ref:target});}});
  t.checks.sort(function(a,b){return a.name<b.name?-1:a.name>b.name?1:0;});
  db[t.name]=t;return null;}
function group(b){return /^int[248]$/.test(b)?'int':/^(text|varchar|char)$/.test(b)?'text':/^float/.test(b)?'float':b;}
function plain(ty){return ty.base==='varchar'?'character varying':ty.base==='char'?'character':ty.base==='numeric'?'numeric':ty.label;}
/* A CHECK must be a condition, and each comparison must compare values of comparable types, as PostgreSQL requires. */
function checkTypes(e,t){
  function ty(x){if(!x){return {k:'unknown',l:'unknown'};}switch(x.op){
    case 'lit':return x.k==='num'?{k:'num',l:/[.eE]/.test(x.v)?'numeric':'integer'}:x.k==='str'?{k:'unknown',l:'unknown'}:x.k==='bool'?{k:'bool',l:'boolean'}:{k:'unknown',l:'unknown'};
    case 'col':{var c=t.cols.filter(function(y){return y.name===x.name;})[0];if(!c){return {k:'unknown',l:'unknown'};}var b=c.type.base;
      return {k:group(b)==='int'||b==='numeric'||/^float/.test(b)?'num':group(b)==='text'?'text':b==='bool'?'bool':b==='date'||b==='timestamp'?'time':b,l:plain(c.type)};}
    case '+':case '-':{var p=ty(x.a),q=ty(x.b);if(p.k==='time'&&q.k==='time'){return {k:'num',l:'integer'};}return p.k==='time'?p:q.k==='time'?q:{k:'num',l:'numeric'};}
    case 'neg':case '*':case '/':case '%':return {k:'num',l:'numeric'};
    case '||':return {k:'text',l:'text'};
    case 'call':return /^(length|char_length|abs|round)$/.test(x.name)?{k:'num',l:'integer'}:/^(lower|upper|trim)$/.test(x.name)?{k:'text',l:'text'}:{k:'unknown',l:'unknown'};
    case 'now':return {k:'time',l:x.k==='date'?'date':'timestamp with time zone'}; /* dates and timestamps compare with each other */
    default:return {k:'bool',l:'boolean'};}}
  function walk(x){if(!x||typeof x!=='object'){return;}
    if(x.op==='cmp'||x.op==='between'||x.op==='in'){var a=ty(x.a),others=x.op==='cmp'?[x.b]:x.op==='between'?[x.lo,x.hi]:x.list;
      others.forEach(function(o){var b=ty(o);if(a.k!=='unknown'&&b.k!=='unknown'&&a.k!==b.k){pg('operator does not exist: '+a.l+' '+(x.op==='cmp'?x.f:'=')+' '+b.l,'HINT:  No operator matches the given name and argument types. You might need to add explicit type casts.');}});}
    ['a','b','lo','hi'].forEach(function(k){walk(x[k]);});(x.list||x.args||[]).forEach(walk);}
  walk(e);var top=ty(e);if(top.k!=='bool'&&top.k!=='unknown'){pg('argument of CHECK constraint must be type boolean, not type '+top.l);}}
function litOf(e,row,cols){if(e.op==='now'){return {v:e.k==='date'?TODAY:NOW,now:e.k};}
  var v=evalE(e,row,cols);var kind=e.op==='lit'?e.k:(typeof v==='string'?'expr-str':typeof v==='number'?'num':typeof v==='boolean'?'bool':'null');
  if(e.op==='lit'&&e.k==='num'){return {v:+e.v,kind:'num',text:e.v.replace(/^\+/,'')};}
  if(v!==null&&dtype(e,null)==='date'){return {v:v,kind:'date'};}
  if(kind==='expr-str'){kind='str';}return {v:v,kind:kind};}
function insertRow(db,t,st,vals,pending){
  var target=st.cols||t.cols.map(function(c){return c.name;});
  if(vals.length>target.length){pg('INSERT has more expressions than target columns');}
  if(st.cols&&vals.length<st.cols.length){pg('INSERT has more target columns than expressions');}
  var row=t.cols.map(function(){return undefined;});
  target.slice(0,vals.length).forEach(function(n,i){var k=-1;t.cols.forEach(function(c,j){if(c.name===n){k=j;}});if(k<0){pg('column "'+n+'" of relation "'+t.name+'" does not exist');}
    if(row[k]!==undefined){pg('column "'+n+'" specified more than once');}
    var e=vals[i];if(e.op==='default'){row[k]='DEFAULT';return;}var lit=litOf(e,null);row[k]=coerce(lit.v,lit,t.cols[k],false);});
  t.cols.forEach(function(c,j){if(row[j]===undefined||row[j]==='DEFAULT'){if(c.serial){t.seq[c.name]=(t.seq[c.name]||0)+1;row[j]=t.seq[c.name];}else{row[j]=c.def?c.def.v:null;}}});
  t.cols.forEach(function(c,j){if(c.notnull&&row[j]===null){pg('null value in column "'+c.name+'" of relation "'+t.name+'" violates not-null constraint','DETAIL:  Failing row contains '+rowText(row)+'.');}});
  var names=t.cols.map(function(c){return c.name;});
  t.checks.forEach(function(k){if(evalE(k.expr,row,names,t)===false){pg('new row for relation "'+t.name+'" violates check constraint "'+k.name+'"','DETAIL:  Failing row contains '+rowText(row)+'.');}});
  var all=t.rows.concat(pending);
  [t.pk].concat(t.uniques).forEach(function(k){if(!k){return;}var idx=k.cols.map(function(n){return names.indexOf(n);}),key=idx.map(function(i){return row[i];});
    if(key.some(function(v){return v===null;})){return;}
    var clash=all.some(function(r){return idx.every(function(i,q){return show(r[i])===show(key[q]);});});
    if(clash){pg('duplicate key value violates unique constraint "'+k.name+'"','DETAIL:  Key ('+k.cols.join(', ')+')=('+key.map(show).join(', ')+') already exists.');}});
  return row;}
function checkFks(db,t,row,all){var names=t.cols.map(function(c){return c.name;});
  t.fks.forEach(function(f){var idx=f.cols.map(function(n){return names.indexOf(n);}),key=idx.map(function(i){return row[i];});if(key.some(function(v){return v===null;})){return;}
    var p=db[f.table],pn=(p.cols||[]).map(function(c){return c.name;}),pidx=f.ref.map(function(n){return pn.indexOf(n);}),prows=p===t?all:p.rows;
    var hit=prows.some(function(r){return pidx.every(function(i,q){return show(r[i])===show(key[q]);});});
    if(!hit){pg('insert or update on table "'+t.name+'" violates foreign key constraint "'+f.name+'"','DETAIL:  Key ('+f.cols.join(', ')+')=('+key.map(show).join(', ')+') is not present in table "'+f.table+'".');}});
  return row;}
function execInsert(db,st){var t=db[st.table];if(!t){pg('relation "'+st.table+'" does not exist');}var pending=[];
  st.rows.forEach(function(vals){pending.push(insertRow(db,t,st,vals,pending));});
  var all=t.rows.concat(pending);pending.forEach(function(r){checkFks(db,t,r,all);});
  t.rows=t.rows.concat(pending);return {tag:'INSERT 0 '+pending.length,count:pending.length,rows:pending};}
function execSelect(db,st){var t=db[st.table];if(!t){pg('relation "'+st.table+'" does not exist');}var names=t.cols.map(function(c){return c.name;});
  var pick=st.star?names:st.items;pick.forEach(function(n){if(names.indexOf(n)<0){pg('column "'+n+'" does not exist');}});
  var rows=t.rows.slice();st.order.forEach(function(o){if(names.indexOf(o.col)<0){pg('column "'+o.col+'" does not exist');}});
  if(st.order.length){rows.sort(function(a,b){for(var i=0;i<st.order.length;i++){var k=names.indexOf(st.order[i].col),x=a[k],y=b[k];if(x===y){continue;}if(x===null){return st.order[i].desc?-1:1;}if(y===null){return st.order[i].desc?1:-1;}
    var xv=x&&typeof x==='object'?x.num:x,yv=y&&typeof y==='object'?y.num:y,c=xv<yv?-1:xv>yv?1:0;if(c){return st.order[i].desc?-c:c;}}return 0;});}
  var idx=pick.map(function(n){return names.indexOf(n);});
  var types=idx.map(function(i){var b=t.cols[i].type.base;return /^int/.test(b)?'int':/numeric|float/.test(b)?'num':'text';});
  return {cols:pick,types:types,rows:rows.map(function(r){return idx.map(function(i){return r[i]===null?null:show(r[i]);});})};}

/* ---------- Adapter interface ---------- */
function check(src){var ts=lex(String(src).replace(/\r\n?/g,'\n')),problems=[],program=[];
  ts.forEach(function(t){if(t.t==='bad'){problems.push(problem(t.line,t.col,t.syn?'error':'limit',t.why));}});
  if(problems.length){return {problems:problems,program:[]};}
  split(ts).forEach(function(stmt){var first=stmt[0];
    try{var st=new P(stmt).statement();st.line=first.line;if(stmt.open){problems.push(problem(stmt[stmt.length-1].line,1,'error','syntax error at end of input. End this statement with a semicolon.'));return;}program.push(st);
      if(st.empty){problems.push(problem(st.line,1,'hint','The table '+st.table+' has no columns yet: write its columns inside the brackets.'));}}
    catch(e){if(e instanceof Limit){problems.push(problem(e.line||first.line,1,'limit',e.msg));}
      else if(e instanceof Syntax){problems.push(problem(e.line||first.line,1,'error',(e.near?'syntax error at or near "'+e.near+'". ':'syntax error at end of input. ')+e.msg));}else{throw e;}}});
  if(!program.length&&!problems.length){problems.push(problem(1,1,'limit','Write at least one SQL statement, ending with a semicolon.'));}
  return {problems:problems,program:program};}
function run(program,schema){var db=cloneDb(schema),lines=[],outcomes=[],errors=0;
  program.forEach(function(st){var o={type:st.type,line:st.line,st:st};
    try{if(st.type==='create'){o.table=st.table;var note=createTable(db,st);if(note){lines.push(note);}else{o.tag='CREATE TABLE';lines.push('CREATE TABLE');}}
      else if(st.type==='insert'){var x=execInsert(db,st);o.tag=x.tag;o.table=st.table;lines.push(x.tag);}
      else{var r=execSelect(db,st);o.res=r;lines=lines.concat(BASE.table(r));}}
    catch(e){if(e instanceof PgError){errors++;o.error=e.msg;lines.push('ERROR:  '+e.msg);if(e.detail){lines.push(e.detail);}}
      else if(e instanceof Limit){o.limit=e.msg;lines.push('Stopped (line '+st.line+'): '+e.msg);}
      else{o.limit='internal';lines.push('Stopped (line '+st.line+'): this practice editor could not evaluate this statement.');}}
    outcomes.push(o);});
  var stopped=outcomes.some(function(o){return o.limit;});
  return {status:stopped?'stopped':(errors?'error':'ran'),lines:lines,outcomes:outcomes,db:db,
    summary:outcomes.length+' statement'+(outcomes.length===1?'':'s')+' run'+(errors?', '+errors+' with an ERROR':'')+(stopped?', one stopped at a lesson limit':'')+'. See Output.'};}
/* Page checks: try rows against a table the learner created, without changing it. Each row is {col: value}, values
   written as SQL literals ('text', 2.50, NULL, true). Returns {ok, error, stored} per row, all starting from the same rows. */
function probe(db,table,rows,before){var out=[];
  function ins(copy,spec){var cols=Object.keys(spec),p=check('INSERT INTO '+table+' ('+cols.join(', ')+') VALUES ('+cols.map(function(c){return spec[c];}).join(', ')+');');
    if(p.problems.length){throw new PgError(p.problems[0].msg);}return execInsert(copy,p.program[0]);}
  rows.forEach(function(spec){var copy=cloneDb({tables:Object.keys(db).map(function(k){return db[k];})}),t=copy[table];
    if(!t){out.push({ok:false,error:'relation "'+table+'" does not exist'});return;}
    try{(before||[]).forEach(function(b){ins(copy,b);});}catch(e){out.push({ok:false,error:e.msg||String(e),before:true});return;}
    try{var x=ins(copy,spec);
      var names=t.cols.map(function(c){return c.name;}),stored={};names.forEach(function(n,i){stored[n]=show(x.rows[0][i]);});out.push({ok:true,stored:stored});}
    catch(e){out.push({ok:false,error:e.msg||String(e)});}});
  return out;}
function describe(db,table){var t=db[table];if(!t){return null;}return {cols:t.cols.map(function(c){return {name:c.name,base:c.type.base,label:c.type.label,len:c.type.len||null,precision:c.type.precision||null,scale:c.type.scale===undefined?null:c.type.scale,notnull:c.notnull,def:c.def?show(c.def.v):null};}),
  pk:t.pk?t.pk.cols:null,uniques:t.uniques.map(function(u){return u.cols;}),fks:t.fks.map(function(f){return {cols:f.cols,table:f.table,ref:f.ref};}),checks:t.checks.map(function(k){return k.name;})};}
return {id:'sql-practice',version:'1',language:'SQL',kindLabels:{error:'Error',limit:'Lesson check',hint:'Hint'},
  check:check,notRun:BASE.notRun,run:function(program,schema){return run(program,schema);},show:show,table:BASE.table,numStr:BASE.numStr,probe:probe,describe:describe};
})();
