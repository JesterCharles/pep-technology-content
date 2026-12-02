var TOPIC=(function(){
var VERSION='PostgreSQL 18.7 on x86_64-pc-linux-gnu, compiled by gcc (Debian 4.9.2-10) 4.9.2, 64-bit';
/* psql's aligned format: a centred title, centred headers, left-aligned text cells, one space of padding. */
function grid(title,head,rows,foot){
  var w=head.map(function(h,i){return Math.max(h.length,Math.max.apply(null,rows.map(function(r){return r[i].length;}).concat([0])));});
  var total=w.reduce(function(a,b){return a+b+3;},0)-1,out=[];
  function pad(s,n){return s+new Array(n-s.length+1).join(' ');}
  function centre(s,n){var l=Math.floor((n-s.length)/2);return new Array(l+1).join(' ')+s+new Array(n-s.length-l+1).join(' ');}
  if(title){out.push(new Array(Math.floor((total-title.length)/2)+1).join(' ')+title);}
  out.push(head.map(function(h,i){return ' '+centre(h,w[i])+' ';}).join('|'));
  out.push(w.map(function(n){return new Array(n+3).join('-');}).join('+'));
  /* psql pads every column but the last on data rows */
  rows.forEach(function(r){out.push(r.map(function(c,i){return i===r.length-1?' '+c:' '+pad(c,w[i])+' ';}).join('|'));});
  return out.concat(foot||[]);}
var DBS=['postgres','practice','shop'];
var OUT={
 l:['                                                List of databases',
  '   Name    |  Owner   | Encoding | Locale Provider | Collate | Ctype | Locale | ICU Rules |   Access privileges   ',
  '-----------+----------+----------+-----------------+---------+-------+--------+-----------+-----------------------',
  ' postgres  | postgres | UTF8     | libc            | C       | C     |        |           | ',
  ' practice  | ana      | UTF8     | libc            | C       | C     |        |           | ',
  ' shop      | ana      | UTF8     | libc            | C       | C     |        |           | ',
  ' template0 | postgres | UTF8     | libc            | C       | C     |        |           | =c/postgres          +',
  '           |          |          |                 |         |       |        |           | postgres=CTc/postgres',
  ' template1 | postgres | UTF8     | libc            | C       | C     |        |           | =c/postgres          +',
  '           |          |          |                 |         |       |        |           | postgres=CTc/postgres',
  '(5 rows)',''],
 dt:{practice:grid('List of tables',['Schema','Name','Type','Owner'],[['public','courses','table','ana']],['(1 row)','']),
  shop:grid('List of tables',['Schema','Name','Type','Owner'],[['public','customers','table','ana'],['public','orders','table','ana']],['(2 rows)','']),
  postgres:['Did not find any tables.']},
 d:{practice:grid('List of relations',['Schema','Name','Type','Owner'],[['public','courses','table','ana']],['(1 row)','']),
  shop:grid('List of relations',['Schema','Name','Type','Owner'],[['public','customers','table','ana'],['public','orders','table','ana']],['(2 rows)','']),
  postgres:['Did not find any relations.']},
 table:{
  'practice.courses':grid('Table "public.courses"',['Column','Type','Collation','Nullable','Default'],[['id','integer','','not null',''],['title','text','','not null',''],['credits','integer','','not null','']],['Indexes:','    "courses_pkey" PRIMARY KEY, btree (id)','']),
  'shop.customers':grid('Table "public.customers"',['Column','Type','Collation','Nullable','Default'],[['id','integer','','not null',''],['name','text','','not null',''],['email','text','','','']],['Indexes:','    "customers_pkey" PRIMARY KEY, btree (id)','Referenced by:','    TABLE "orders" CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY (customer_id) REFERENCES customers(id)','']),
  'shop.orders':grid('Table "public.orders"',['Column','Type','Collation','Nullable','Default'],[['id','integer','','not null',''],['customer_id','integer','','not null',''],['total','numeric(8,2)','','not null',''],['note','text','','','']],['Indexes:','    "orders_pkey" PRIMARY KEY, btree (id)','Foreign-key constraints:','    "orders_customer_id_fkey" FOREIGN KEY (customer_id) REFERENCES customers(id)',''])}
};
/* One psql simulator; cfg names the database the task is about and the goals each command can tick. */
function term(cfg){return {
 init:function(){return cfg.start?{mode:'psql',db:cfg.start,buf:'',g:{}}:{mode:'shell',db:null,buf:'',g:{}};},
 prompt:function(t){return t.mode==='psql'?t.db+(t.buf?'->':'=>'):'ana@laptop:~$';},
 goals:function(t){var g={};cfg.goals.forEach(function(k){g[k]=!!t.g[k];});return g;},
 run:function(line,t){
  var out=[],msg='',trimmed=line.trim();
  function o(c,s){out.push([c,s]);}
  function e(s){o('e',s);}
  if(t.mode==='shell'){
   var w=trimmed.split(/\s+/).filter(Boolean);
   if(!w.length){return {out:out};}
   if(w[0]!=='psql'){
    if(/^(select|insert|create|update|delete)$/i.test(w[0])){
     /* bash reads the line itself: an unquoted bracket is a syntax error, and select is one of its own keywords */
     if(/[()]/.test(trimmed)){e('bash: syntax error near unexpected token `'+(trimmed.indexOf('(')>=0&&(trimmed.indexOf(')')<0||trimmed.indexOf('(')<trimmed.indexOf(')'))?'(':')')+"'");}
     else if(w[0]==='select'){o('w','select is a keyword of the shell itself, so bash reads this line as shell syntax, not SQL.');}
     else{e('bash: '+w[0]+': command not found');}
     msg='SQL is not a shell command. Connect with <code>psql</code> first, then type SQL at the psql prompt.';}
    else if(w[0].charAt(0)==='\\'){e('bash: '+w[0].slice(1)+': command not found');msg='Backslash commands work inside psql, not in the shell.';}
    else{o('w',w[0]+': not available in this practice terminal (only psql works here)');}
    return {out:out,msg:msg};}
   var a=w.slice(1),db=null,user='ana',host=null,port='5432',bad=null,pos=[],ver=false,m;
   for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='--version'||x==='-V'){ver=true;}
    else if(x==='-d'||x==='-h'||x==='-p'||x==='-U'){var v=a[++i];if(v===undefined){bad='psql: option requires an argument -- \''+x.slice(1)+'\'\npsql: hint: Try "psql --help" for more information.';break;}
     if(x==='-d'){db=v;}else if(x==='-h'){host=v;}else if(x==='-p'){port=v;}else{user=v;}}
    else if((m=x.match(/^--(dbname|host|port|username)=(.*)$/))){if(m[1]==='dbname'){db=m[2];}else if(m[1]==='host'){host=m[2];}else if(m[1]==='port'){port=m[2];}else{user=m[2];}}
    else if(x.charAt(0)==='-'){bad='psql option '+x+' is not available in this practice terminal.';break;}
    else{pos.push(x);}}
   if(!bad&&!ver&&pos.length){if(db===null){db=pos[0];if(pos[1]){user=pos[1];}}else{user=pos[0];}}
   if(bad){bad.split('\n').forEach(function(l){o(/not available/.test(bad)?'w':'e',l);});return {out:out};}
   if(ver){o('o','psql (PostgreSQL) 18.7');return {out:out,msg:'That is the version of the psql client program. <code>SELECT version();</code> inside psql asks the server instead.'};}
   if(host&&host!=='localhost'&&host!=='127.0.0.1'){o('w','Only the local server (localhost) exists in this practice terminal.');return {out:out};}
   if(user!=='ana'){o('w','Only the PostgreSQL user ana exists in this practice terminal.');return {out:out};}
   var where=host?'connection to server at "'+host+'"'+(host==='127.0.0.1'?'':' (127.0.0.1)')+', port '+port+' failed: ':'connection to server on socket "/var/run/postgresql/.s.PGSQL.'+port+'" failed: ';
   if(port!=='5432'){e('psql: error: '+where+(host?'Connection refused':'No such file or directory'));e(host?'\tIs the server running on that host and accepting TCP/IP connections?':'\tIs the server running locally and accepting connections on that socket?');
    return {out:out,msg:'Nothing listens on port '+port+' here. The server uses the default port, 5432.'};}
   if(db===null){db=user;}
   if(DBS.indexOf(db)<0){e('psql: error: '+where+'FATAL:  database "'+db+'" does not exist');
    return {out:out,msg:(pos.length||a.length?'There is no database named '+db+'.':'With no database name, psql tries a database named after your user, ana, and there is none.')+' Name the database: <code>'+cfg.db+'</code>.'};}
   o('o','psql (18.7)');o('o','Type "help" for help.');o('o','');t.mode='psql';t.db=db;t.buf='';
   if(db===cfg.db){t.g.conn=1;return {out:out,msg:'Connected. The prompt now names the database.'};}
   return {out:out,msg:'Connected to '+db+'. The task needs <code>'+cfg.db+'</code>: type <code>\\q</code>, then connect to it.'};
  }
  if(trimmed.charAt(0)==='\\'){
   var mm=trimmed.match(/^\\(\S+)\s*(.*)$/),cmd=mm[1],words=mm[2].trim().split(/\s+/).filter(Boolean),arg=(words[0]||'').replace(/;+$/,'');
   words.slice(1).forEach(function(x){o('w','\\'+cmd.replace(/;+$/,'')+': extra argument "'+x+'" ignored');});
   /* psql strips trailing semicolons from a pattern, folds unquoted names to lower case and drops double quotes */
   if(cmd.charAt(cmd.length-1)===';'){cmd=cmd.replace(/;+$/,'');}
   var pat=/^".*"$/.test(arg)?arg.slice(1,-1):arg.toLowerCase();
   if(cmd==='q'||cmd==='quit'){var was=t.db;t.mode='shell';t.db=null;t.buf='';if(cfg.quitAfter?t.g[cfg.quitAfter]&&was===cfg.db:true){t.g.q=1;}
    return {out:out,msg:'psql quit; you are back at the shell prompt.'};}
   if((cmd==='l'||cmd==='list')&&!arg){OUT.l.forEach(function(s){o('o',s);});t.g.l=1;return {out:out,msg:'<code>\\l</code> lists every database in the server.'};}
   if((cmd==='l'||cmd==='list'||cmd==='dt')&&arg){o('w','\\'+cmd+' with a name is a real psql command, but this practice terminal runs it only without one.');return {out:out,msg:'Run <code>\\'+cmd+'</code> on its own to see the whole list.'};}
   if(cmd==='dt'){OUT.dt[t.db].forEach(function(s){o('o',s);});if(t.db===cfg.db){t.g.dt=1;}return {out:out,msg:'<code>\\dt</code> lists the tables in the database you are connected to: '+t.db+'.'};}
   if(cmd==='d'&&!arg){OUT.d[t.db].forEach(function(s){o('o',s);});return {out:out,msg:'<code>\\d</code> with no name lists the tables and other relations. Add a table name to describe one table.'};}
   if(cmd==='d'){var nm=pat.replace(/^public\./,''),key=t.db+'.'+nm;
    if(OUT.table[key]){OUT.table[key].forEach(function(s){o('o',s);});if(key===cfg.db+'.'+cfg.table){t.g.d=1;}
     return {out:out,msg:'<code>\\d '+nm+'</code> shows each column, its type and whether it may be empty (the Nullable column), then its keys.'};}
    o('o','Did not find any relation named "'+arg+'".');return {out:out,msg:'There is no table by that name in '+t.db+'.'};}
   if(/^(\?|h|help|c|connect|conninfo|x|du|dn|df|dv|di|ds|timing|i|e|password|l\+|dt\+|d\+|list\+|copy|echo|set|pset)$/.test(cmd)){o('w','\\'+cmd+' is a real psql command, but it is not available in this practice terminal.');return {out:out};}
   e('invalid command \\'+cmd);e('Try \\? for help.');return {out:out};}
  if(!trimmed){return {out:out};}
  /* Since PostgreSQL 11, exit or quit alone on an empty prompt leaves psql, the same as \q */
  if(/^help\s*;?$/i.test(trimmed)&&!t.buf){['You are using psql, the command-line interface to PostgreSQL.','Type:  \\copyright for distribution terms','       \\h for help with SQL commands','       \\? for help with psql commands','       \\g or terminate with semicolon to execute query','       \\q to quit'].forEach(function(l){o('o',l);});
   return {out:out,msg:'That is psql\'s own help. This practice terminal runs <code>\\l</code>, <code>\\dt</code>, <code>\\d</code>, <code>\\q</code> and <code>SELECT version();</code>.'};}
  if(/^(exit|quit)\s*;?$/i.test(trimmed)){
   if(!t.buf){var was2=t.db;t.mode='shell';t.db=null;if(cfg.quitAfter?t.g[cfg.quitAfter]&&was2===cfg.db:true){t.g.q=1;}return {out:out,msg:'psql quit; you are back at the shell prompt.'};}
   o('o','Use \\q to quit.');t.buf=t.buf+'\n'+line;return {out:out,msg:'psql is still waiting for the statement you started. Finish it with <code>;</code>, or type <code>\\q</code>.'};}
  t.buf=t.buf?t.buf+'\n'+line:line;
  var semi=t.buf.indexOf(';');
  if(semi<0){return {out:out,msg:'No semicolon yet, so psql waits for more of the statement. Type <code>;</code> to finish it.'};}
  var stmt=t.buf.slice(0,semi),norm=stmt.replace(/\s+/g,' ').trim();t.buf='';
  if(/^select version ?\( ?\)$/i.test(norm)){var wd=VERSION.length+2,pd=Math.floor((wd-7)/2);
   o('o',new Array(pd+1).join(' ')+'version');o('o',new Array(wd+1).join('-'));o('o',' '+VERSION);o('o','(1 row)');o('o','');
   if(t.db===cfg.db){t.g.ver=1;return {out:out,msg:'The server answered with its version. Your own server prints its own version and platform.'};}
   return {out:out,msg:'The server answered, but you are connected to '+t.db+'. The task asks for <code>'+cfg.db+'</code>: type <code>\\q</code>, then connect to it.'};}
  var first=(norm.match(/^[A-Za-z_]+/)||[norm.split(' ')[0]||';'])[0];
  if(/^(select|insert|update|delete|create|drop|alter|with|begin|commit|rollback|show|set|values|explain|table|grant)$/i.test(first)){o('w','This practice terminal runs only SELECT version(); as SQL. Other SQL is not available here.');return {out:out};}
  var l1=stmt.split('\n')[0],at=l1.indexOf(first);e('ERROR:  syntax error at or near "'+first+'"');e('LINE 1: '+l1+';');e(new Array(9+Math.max(at,0)).join(' ')+'^');
  return {out:out,msg:'PostgreSQL did not recognise “'+first+'”. Check the spelling.'};}
};}
return {
predict:{correct:'a',why:{
  a:'psql is a client: it connects to the server and sends what you type.',
  b:'The server runs in the background and only answers clients that connect to it; you do not type into it.',
  c:'The server manages the database files; you never edit them by hand.',
  d:'The download page only gives you installers and packages.'}},
tasks:{
 2:term({db:'practice',goals:['conn','ver']}),
 3:term({db:'practice',table:'courses',start:'practice',quitAfter:'d',goals:['l','dt','d','q']}),
 4:term({db:'shop',table:'orders',quitAfter:'d',goals:['conn','d','q']})}
};})();
