/* prepared-statements-and-sql-injection page data: the guess, the send-a-value runner and two Java editors.
   Simulated: the editors read the method and replay its JDBC calls in source order against the customers rows; the
   result follows from the SQL text actually sent and the values actually bound. No Java, driver or server runs here. */
var PS_ROWS=[[1,'Amara','Leeds'],[2,'Bo','York'],[3,'Chidi','Leeds']];
var PS_COLS=['id','name','city'];
var PS_OOR=function(i,n){return 'SQLException: The column index is out of range: '+i+', number of columns: '+n+'.';};
/* ---- a small reader for the SQL text sent: SELECT ... FROM customers [WHERE ...] and UPDATE customers SET c = x [WHERE ...] ---- */
function psLex(s,binds){var out=[],i=0,k=0;
  while(i<s.length){var c=s[i];
    if(/\s/.test(c)){i++;continue;}
    if(c==="'"){var v='',j=i+1,closed=false;while(j<s.length){if(s[j]==="'"){if(s[j+1]==="'"){v+="'";j+=2;continue;}closed=true;break;}v+=s[j];j++;}
      if(!closed){return {err:'syntax'};}out.push({t:'str',v:v});i=j+1;continue;}
    if(c==='?'){k++;out.push({t:'bound',v:binds[k],k:k});i++;continue;}
    if(/[0-9]/.test(c)){var m=/^[0-9]+/.exec(s.slice(i))[0];out.push({t:'num',v:m});i+=m.length;continue;}
    if(/[A-Za-z_"]/.test(c)){var w=/^"?[A-Za-z_][A-Za-z0-9_.]*"?/.exec(s.slice(i))[0];out.push({t:'word',v:w.replace(/"/g,'').toLowerCase()});i+=w.length;continue;}
    out.push({t:'op',v:c});i++;}
  return {toks:out};}
function psCond(T,p){function opnd(){var t=T[p.k++];if(!t){throw 0;}if(t.t==='word'){var c=t.v.replace(/^customers\./,'');if(PS_COLS.indexOf(c)<0){throw 0;}return {col:c};}if(t.t==='str'||t.t==='bound'){return {val:t.v===undefined||t.v===null?null:String(t.v)};}if(t.t==='num'){return {val:t.v};}throw 0;}
  function cmp(){if(T[p.k]&&T[p.k].v==='('){p.k++;var e=or();if(!T[p.k]||T[p.k].v!==')'){throw 0;}p.k++;return e;}var a=opnd();if(!T[p.k]||T[p.k].v!=='='){throw 0;}p.k++;var b=opnd();return {eq:[a,b]};}
  function and(){var l=cmp();while(T[p.k]&&T[p.k].v==='and'){p.k++;l={and:[l,cmp()]};}return l;}
  function or(){var l=and();while(T[p.k]&&T[p.k].v==='or'){p.k++;l={or:[l,and()]};}return l;}
  return or();}
function psTest(e,row){if(e.or){return psTest(e.or[0],row)||psTest(e.or[1],row);}if(e.and){return psTest(e.and[0],row)&&psTest(e.and[1],row);}
  var v=function(o){return 'col' in o?String(row[PS_COLS.indexOf(o.col)]):o.val;},a=v(e.eq[0]),b=v(e.eq[1]);return a!==null&&b!==null&&a===b;}
/* Returns {kind:'select'|'update', rows|count} or {err:'syntax'} or {unread:true}. Updates change db rows in place. */
function psExec(text,binds,db){var L=psLex(text,binds);if(L.err){return {err:'syntax'};}var T=L.toks.filter(function(t){return t.v!==';';}),p={k:0},where=null;
  try{
    if(T[0]&&T[0].v==='select'){var f=-1;T.forEach(function(t,i){if(f<0&&t.v==='from'){f=i;}});if(f<0||!T[f+1]||T[f+1].v!=='customers'){return {unread:true};}
      p.k=f+2;if(T[p.k]&&T[p.k].v==='where'){p.k++;where=psCond(T,p);}
      if(T[p.k]&&T[p.k].v==='order'){p.k=T.length;}if(p.k<T.length){return {unread:true};}
      return {kind:'select',rows:db.filter(function(r){return !where||psTest(where,r);})};}
    if(T[0]&&T[0].v==='update'&&T[1]&&T[1].v==='customers'&&T[2]&&T[2].v==='set'){var col=T[3]&&T[3].v;if(PS_COLS.indexOf(col)<0||!T[4]||T[4].v!=='='){return {unread:true};}
      p.k=5;var val=T[p.k++];if(!val||!(val.t==='str'||val.t==='bound'||val.t==='num')){return {unread:true};}
      if(T[p.k]&&T[p.k].v==='where'){p.k++;where=psCond(T,p);}if(p.k<T.length){return {unread:true};}
      var hit=db.filter(function(r){return !where||psTest(where,r);});hit.forEach(function(r){r[PS_COLS.indexOf(col)]=col==='id'?+val.v:val.v;});
      return {kind:'update',count:hit.length};}
  }catch(e){return {unread:true};}
  return {unread:true};}
var PS_SET=/^set(String|Object|Int|Long|NString)$/;
/* Replays the statement's calls in source order for one call of the method. vars: parameter values. */
function psSim(u,H,vars,db){var r={lines:[],err:null,binds:{},n:0,text:'',res:null,exec:null};
  var pcs=H.calls(u,'prepareStatement');if(!pcs.length){r.err='none';return r;}
  var pc=pcs[0],ps=(H.roles(u,'prepareStatement')[0])||null,sqlV=H.value(u,pc.args[0][0],pc.args[0][1]);
  r.ps=ps;r.sqlV=sqlV;r.info=H.info(sqlV);r.text=H.render(sqlV,{},vars);r.n=H.marks(r.text);
  var evs=u.calls.filter(function(c){return c.recv===ps&&(PS_SET.test(c.name)||/^(executeQuery|executeUpdate|execute|getUpdateCount)$/.test(c.name));});
  for(var k=0;k<evs.length;k++){var c=evs[k];
    if(PS_SET.test(c.name)){var idx=H.argInt(u,c.args[0]);
      if(c.name==='setNString'){r.err='SQLException: setNString is not implemented by pgJDBC (simulated).';r.errLine=c.line;r.lines.push('line '+c.line+': '+r.err);return r;}
      if(idx<1||idx>r.n){r.err=PS_OOR(idx,r.n);r.errLine=c.line;r.lines.push('line '+c.line+': '+c.name+'('+idx+', ...) -> '+r.err);return r;}
      var bv=c.args[1]?H.value(u,c.args[1][0],c.args[1][1]):null;r.binds[idx]=bv&&bv.k==='null'?null:H.render(bv,{},vars);r.bindLine=r.bindLine||c.line;continue;}
    if(c.name==='getUpdateCount'){continue;}
    if(r.exec){continue;}
    r.exec=c.name;r.execLine=c.line;r.lines.push('SQL sent: '+r.text.replace(/\s+/g,' ').trim());
    for(var j=1;j<=r.n;j++){if(!(j in r.binds)){r.err='SQLException: No value specified for parameter '+j+'.';r.lines.push('line '+c.line+': '+c.name+'() -> '+r.err);return r;}r.lines.push('  parameter '+j+' = '+r.binds[j]);}
    var x=psExec(r.text,r.binds,db);r.res=x;
    if(x.err){r.err='ERROR: syntax error (shortened)';r.lines.push(r.err);return r;}
    if(x.unread){r.unread=true;return r;}
    if(x.kind==='select'){if(c.name==='executeUpdate'){r.err='SQLException: A result was returned when none was expected.';r.lines.push(r.err);return r;}
      r.lines.push('rows: '+x.rows.length+(x.rows.length?' ('+x.rows.map(function(q){return q[1];}).join(', ')+')':''));}
    else{r.lines.push(x.count+' row'+(x.count===1?'':'s')+' changed'+(c.name==='executeQuery'?' (auto-commit: saved)':''));
      if(c.name==='executeQuery'){r.err='SQLException: No results were returned by the query.';r.lines.push('then executeQuery() -> '+r.err);return r;}}}
  if(!r.exec&&!r.err){r.lines.push('(the statement is never executed)');}
  return r;}
/* The learner may rename the method's parameters: read them by position unless the given name is still there. */
function psPar(u,name,at){if(u.params.indexOf(name)>=0){return name;}
  var pc=u.calls.filter(function(c){return c.name==='prepareStatement';})[0],vals=u.params.filter(function(p){return !pc||p!==pc.recv;});return vals[at-1]||name;}
function psVars(pairs){var o={};pairs.forEach(function(p){o[p[0]]=p[1];});return o;}
function psLimits(u,H){var out=[],pcs=H.calls(u,'prepareStatement');if(!pcs.length){return out;}
  var inf=H.info(H.value(u,pcs[0].args[0][0],pcs[0].args[0][1]));
  if(inf.unk.length){out.push({line:inf.condLine||pcs[0].line,msg:'This practice editor follows SQL text built from text in quotes, text blocks, +, +=, local String variables, String.format and formatted. It cannot follow '+inf.unk[0]+' here, though it can be correct in your project.'});}
  var ps=H.roles(u,'prepareStatement')[0];
  u.calls.forEach(function(c){if(c.recv===ps&&PS_SET.test(c.name)&&c.args[1]){var bi=H.info(H.value(u,c.args[1][0],c.args[1][1]));if(bi.condLine){out.push({line:bi.condLine,msg:'This practice editor cannot follow '+bi.unk[0]+', which this setter binds, though it can be correct in your project.'});}}});
  u.calls.forEach(function(c){if(c.recv===ps&&PS_SET.test(c.name)&&H.argInt(u,c.args[0])===null){out.push({line:c.line,msg:'This practice editor reads a parameter number written as a whole number, such as 1. It cannot follow '+H.argText(u,c.args[0])+' here.'});}});
  return out;}
var PS_UNREAD='this practice editor reads SELECT ... FROM customers WHERE ... and UPDATE customers SET ... WHERE ... with = comparisons joined by AND or OR. It cannot evaluate this SQL text, though it can be correct in your project.';
function psRowsText(rows){return rows.map(function(r){return r[0]+' '+r[1]+' '+r[2];}).join(' · ');}
var TOPIC={
predict:{correct:'b',
 why:{a:'the quote ends the string, so <code>OR \'1\'=\'1\'</code> becomes part of the WHERE clause.',
  b:'The text becomes <code>WHERE city = \'x\' OR \'1\'=\'1\'</code>, which is true for every row. Any value pasted into SQL text can change what the statement does, which is why the rest of this topic keeps the text fixed.',
  c:'the quotes are balanced, so the text parses as valid SQL.',
  d:'string concatenation copies characters as they are; nothing is escaped.'}},
tasks:{
 2:{prompt:'send',plain:true,
  init:function(){return {last:null,seen:{}};},
  render:function(t,esc){var l=t.last;
   return '<table class="mtable"><caption class="vh">The customers table</caption><thead><tr><th scope="col">id</th><th scope="col">name</th><th scope="col">city</th></tr></thead><tbody>'+PS_ROWS.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>';}).join('')+'</tbody></table>'+
    '<p><strong>Last statement:</strong> <span class="mono">'+(l?esc(l[1])+(l[2]?'  |  parameter 1 = '+esc(l[2]):''):'Nothing sent yet.')+'</span></p><p><strong>Rows returned:</strong> '+(l?esc(l[3].split('.')[0]):'none yet')+'.</p>';},
  stmts:(function(){var M={
   catLeeds:['Concatenate: Leeds',"SELECT id, name, city FROM customers WHERE city = 'Leeds'",'','2 rows: Amara, Chidi.'],
   catOr:["Concatenate: x' OR '1'='1","SELECT id, name, city FROM customers WHERE city = 'x' OR '1'='1'",'',"3 rows: every customer. The quote ended the string, and OR '1'='1' became SQL that is true for every row."],
   catJohn:["Concatenate: St. John's","SELECT id, name, city FROM customers WHERE city = 'St. John's'",'',"ERROR: syntax error (shortened). The quote in John's ended the string early, and the leftover text is not valid SQL."],
   bindOr:["Bind ?: x' OR '1'='1",'SELECT id, name, city FROM customers WHERE city = ?',"x' OR '1'='1",'0 rows. The whole typed text was compared as one city name.'],
   bindJohn:["Bind ?: St. John's",'SELECT id, name, city FROM customers WHERE city = ?',"St. John's",'0 rows and no error. The quote is just part of the value.']},out={};
   Object.keys(M).forEach(function(k){var m=M[k];out[k]={sql:m[0],run:function(t){t.last=m;if(k==='catOr'){t.seen.inject=1;}if(k==='bindOr'){t.seen.bound=1;}
     var o=[['o','text sent: '+m[1]]];if(m[2]){o.push(['o','parameter 1 = '+m[2]]);}o.push([/^ERROR/.test(m[3])?'e':'o',m[3]]);return {out:o};}};});return out;})(),
  goals:function(t){return {inject:!!t.seen.inject,bound:!!t.seen.bound};}}},
code:{
 3:{file:'CustomerQueries.java',method:'findByCity',goals:['fixed','bind'],language:'Java with pgJDBC',
  starter:'List<Customer> findByCity(Connection conn, String city) throws SQLException {\n    // TODO: make the SQL text fixed, with a ? where the city goes\n    String sql = "SELECT id, name, city FROM customers WHERE city = \'" + city + "\'";\n    List<Customer> found = new ArrayList<>();\n    // TODO: bind city before the query runs (open rs in its own try)\n    try (PreparedStatement ps = conn.prepareStatement(sql);\n         ResultSet rs = ps.executeQuery()) {\n        while (rs.next()) {\n            found.add(new Customer(rs.getLong("id"),\n                    rs.getString("name"), rs.getString("city")));\n        }\n    }\n    return found;\n}\n',
  starterNote:'That is still the starting code, which pastes <code>city</code> into the SQL text. Make the changes the two TODO comments ask for, then press <em>Run</em>.',
  fallback:'Make the SQL text fixed with a ? where the city goes, and bind city to it before the query runs.',
  limits:psLimits,
  check:function(u,H){var out=[],notes=[],done={},cityP=psPar(u,'city',1),searches=["x' OR '1'='1",'Leeds'],want=[0,2],right=0,first=null;
   if(!H.calls(u,'prepareStatement').length){return {done:done,notes:['Keep the <code>conn.prepareStatement(...)</code> call: it is the statement this method runs.'],out:['findByCity never prepares a statement.']};}
   searches.forEach(function(city,k){var db=PS_ROWS.map(function(r){return r.slice();}),r=psSim(u,H,psVars([[cityP,city]]),db);if(!first){first=r;}
    out.push('findByCity(conn, "'+city+'")');r.lines.forEach(function(l){out.push('  '+l);});out.push('');
    if(r.unread){first.unread=true;}
    if(!r.err&&r.res&&r.res.kind==='select'&&r.res.rows.length===want[k]){right++;}});
   if(first.unread){return {limit:PS_UNREAD};}
   var inf=first.info,concat=inf.vars.length>0;
   if(concat){
    notes.push(inf.escaped?'The SQL text is still built from the value: <code>replace</code> escapes the quotes this time, but OWASP strongly discourages escaping as the defence. Keep the SQL text fixed with a <code>?</code> and bind the value instead.':'<code>'+inf.vars[0]+'</code> is still joined into the SQL text. Even inside <code>prepareStatement</code>, that text already carries the typed value as SQL. Write a <code>?</code> where the value goes and bind it instead.');
    if(first.err&&/out of range/.test(first.err)){var db2=PS_ROWS.map(function(r){return r.slice();}),x=psExec(H.render(first.sqlV,{},psVars([[cityP,searches[0]]])),{},db2);
     notes.push('Output shows the setter failing: the text has no <code>?</code>, so there is nothing to bind.'+(x&&x.kind==='select'?' Without that setter, the text sent for <code>'+H.esc(searches[0])+'</code> would return rows: '+x.rows.length+', every customer.':''));}}
   else if(first.n===0){notes.push('<code>\'?\'</code> in quotes is a literal question mark, not a parameter, so the statement has no parameter to bind. Write the <code>?</code> without quotes.');}
   var fixed=!concat&&first.n===1&&!(first.err&&/out of range: 1, number of columns: 0/.test(first.err));
   var ps=first.ps,setters=u.calls.filter(function(c){return c.recv===ps&&PS_SET.test(c.name);}),exec=u.calls.filter(function(c){return c.recv===ps&&c.name==='executeQuery';})[0];
   if(fixed){done.fixed=true;}
   if(fixed&&right===2){done.bind=true;}
   else if(fixed){
    if(first.err&&/out of range: 0/.test(first.err)){notes.push('Parameter numbers start at 1: the first <code>?</code> is parameter 1.');}
    else if(first.err&&/No value specified/.test(first.err)){notes.push(setters.length&&exec&&setters[0].i>exec.i?'<code>executeQuery()</code> runs before the setter: in the starter it sits in the <code>try</code> header, which runs before the body. Bind first, then open the <code>ResultSet</code> in its own <code>try</code> after the setter.':'Nothing binds a value to the <code>?</code> yet. Bind <code>'+cityP+'</code> to parameter 1 before the query runs.');}
    else if(first.err&&/setNString/.test(first.err)){notes.push('pgJDBC does not implement <code>setNString</code>; bind text with <code>setString</code>.');}
    else if(first.res&&first.res.kind==='select'&&setters.some(function(c){var v=c.args[1]&&H.value(u,c.args[1][0],c.args[1][1]);return v&&H.info(v).lit;})){notes.push('The setter binds fixed text, not the <code>'+cityP+'</code> parameter, so every search compares against that same text. Bind the variable <code>'+cityP+'</code>.');}
    else if(!exec){notes.push('Keep <code>executeQuery()</code>: it runs the SELECT and returns the rows.');}
    else{notes.push('Bind <code>'+cityP+'</code> to the placeholder with a setter, before the query runs.');}}
   if(done.fixed&&done.bind&&!u.tries.some(function(T){return T.res&&H.calls(u,'executeQuery').some(function(c){return H.inside(c.i,T.res);});})){notes.push('Your <code>ResultSet</code> is not in a <code>try</code> header: closing the statement also closes its current result set, so it is still released here.');}
   return {done:done,notes:notes,near:!!done.fixed&&!done.bind&&notes.length===1,out:out};}},
 4:{file:'CustomerCommands.java',method:'moveCustomer',goals:['sql','bind','count'],language:'Java with pgJDBC',
  starter:'int moveCustomer(Connection conn, String name, String city)\n        throws SQLException {\n    // TODO: write the UPDATE with a ? for the new city and one for the name\n    String sql = "";\n    try (PreparedStatement ps = conn.prepareStatement(sql)) {\n        // TODO: bind each value to its own placeholder\n\n        // TODO: run it and return how many rows changed\n\n    }\n}\n',
  starterNote:'That is still the starting code: the SQL text is empty. Fill in the three TODO steps, then press <em>Run</em>.',
  fallback:'Write the UPDATE that sets city for the customer with the given name, bind both values, and return the number of rows changed.',
  limits:psLimits,
  check:function(u,H){var out=[],notes=[],done={},db=PS_ROWS.map(function(r){return r.slice();}),calls=[['Chidi','Hull',1],['Dee','Hull',0]],results=[],first=null;
   if(!H.calls(u,'prepareStatement').length){return {done:done,notes:['Keep the <code>conn.prepareStatement(sql)</code> call.'],out:['moveCustomer never prepares a statement.']};}
   calls.forEach(function(cl){var r=psSim(u,H,psVars([[psPar(u,'name',1),cl[0]],[psPar(u,'city',2),cl[1]]]),db);if(!first){first=r;}
    out.push('moveCustomer(conn, "'+cl[0]+'", "'+cl[1]+'")');r.lines.forEach(function(l){out.push('  '+l);});
    var ret=psReturn(u,H,r);out.push('  '+(r.err?'the exception reaches the caller; nothing is returned':(ret===null?'returns: (nothing this editor can read)':'returned '+ret)));out.push('');
    results.push({r:r,ret:ret});});
   if(first.unread){return {limit:PS_UNREAD};}
   out.push('customers after both calls: '+psRowsText(db));
   var inf=first.info,norm=H.sql(H.render(first.sqlV,{},{}));
   if(inf.vars.length){notes.push('<code>'+inf.vars[0]+'</code> is joined into the SQL text. Write a <code>?</code> for every value and bind each one with a setter.'+(first.err&&/out of range/.test(first.err)?' Output shows the setter failing, because the text has fewer <code>?</code> than setters.':''));}
   else if(/^update customers set city=\?\s?where name=\?$/.test(norm)){done.sql=true;}
   else if(!norm){notes.push('The SQL text is still empty. Write an UPDATE of <code>customers</code> that sets <code>city</code> for the row whose <code>name</code> matches, with a <code>?</code> for each value.');}
   else{notes.push('The SQL text should update <code>customers</code>, setting <code>city</code> for the row whose <code>name</code> matches, with a <code>?</code> for each value.');}
   var moved=db[2][2]==='Hull'&&db[0][2]==='Leeds'&&db[1][2]==='York';
   if(done.sql&&moved){done.bind=true;}
   else if(done.sql){
    if(first.err){notes.push(/executeQuery/.test(first.lines.join(' '))&&/No results/.test(first.err)?'':(/No value specified/.test(first.err)?'Bind both values before the statement runs.':(/out of range/.test(first.err)?'Parameter numbers start at 1 and follow the <code>?</code> from left to right.':'')));}
    else if(first.binds[1]==='Chidi'&&first.binds[2]==='Hull'){notes.push('The values are in each other\'s places: the text sent sets <code>city</code> to Chidi where <code>name</code> is Hull, so 0 rows changed. Parameter 1 is the first <code>?</code> from the left, the SET value.');}
    else{notes.push('Bind the new city to the first <code>?</code> and the name to the second.');}}
   var exU=u.calls.some(function(c){return c.recv===first.ps&&c.name==='executeQuery';});
   if(exU){notes.push('<code>executeQuery</code> is for statements that return rows. Here the UPDATE ran, and saved its change under auto-commit, and then <code>executeQuery</code> threw, so the caller got an exception instead of a count. Use the method that returns the number of rows changed.');}
   var isCount=psReturn(u,H,{ps:first.ps,res:{kind:'update',count:-7}})===-7;
   if(results.every(function(x){return !x.r.err;})&&isCount){done.count=true;}
   else if(!exU&&results.every(function(x){return !x.r.err;})){
    if(results[0].ret!==null&&!isCount){notes.push('<code>moveCustomer</code> returns '+results[0].ret+' every time, even when no customer matched. Return the count the statement reports.');}
    else if(results[0].ret===null){notes.push('Return the number of rows changed: the reading table names the call that gives it.');}}
   notes=notes.filter(Boolean);
   return {done:done,notes:notes,near:Object.keys(done).length===2&&notes.length===1,out:out};}}}
};
/* What the method returns for one simulated call: the update count, a fixed number, or null when unreadable. */
function psReturn(u,H,r){var rets=u.rets;if(!rets.length){return null;}var R=rets[rets.length-1],count=r.res&&r.res.kind==='update'?r.res.count:null;
  function kind(a,b,depth){if(depth>5){return null;}
    if(u.calls.some(function(c){return c.i>=a&&c.i<b&&c.recv===r.ps&&(c.name==='executeUpdate'||c.name==='getUpdateCount');})){return count;}
    var v=H.value(u,a,b);if(v.k==='n'){return +v.v;}
    if(b-a===1&&u.toks[a].t==='id'){var d=H.lastDef(u,u.toks[a].v,a);if(d){return kind(d.a,d.b,depth+1);}}
    return null;}
  return kind(R.a,R.b,0);}
