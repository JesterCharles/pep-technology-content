/* swapping-the-in-memory-repository-for-a-jdbc-one page data: the guess and three Java editors on JdbcCustomerRepository.
   save (A2) replays the binds, the insert and the generated key; findById (A3) and findAll (A4) replay the resources'
   open and close order (try-with-resources closes in reverse, F12; closing a statement closes its ResultSet, F2), and
   findAll steps a cursor over the sample rows. Simulated: no Java, driver or server runs on this page. */
var SW_ROWS=[[1,'Amara','Leeds'],[2,'Bo','York'],[3,'Chidi','Leeds']];
var SW_COLS=['id','name','city'];
var SW_POS='SQLException: ResultSet not positioned properly, perhaps you need to call next.';
var SW_OOR=function(i,n){return 'SQLException: The column index is out of range: '+i+', number of columns: '+n+'.';};
var SW_NOVAL=function(i){return 'SQLException: No value specified for parameter '+i+'.';};
/* Unchecked exceptions this editor knows; anything else it cannot classify is a limit, never a miss. */
var SW_UNCHECKED=/^(RepositoryException|RuntimeException|IllegalStateException|IllegalArgumentException|UnsupportedOperationException|UncheckedIOException|DataAccessException|\w*RuntimeException)$/;
var SW_CHECKED=/^(SQLException|Exception|Throwable|IOException|SQLFeatureNotSupportedException)$/;
var SW_LIM_UNCHECKED='this practice editor knows RepositoryException and the standard unchecked exceptions (RuntimeException, IllegalStateException and the like). It cannot tell whether this exception type is checked.';
function swNorm(s){return String(s).replace(/\s+/g,'').replace(/^this\./,'');}
function swDecl(u,name){return u.defs.filter(function(d){return d.name===name;})[0]||null;}
/* The try whose resource header declares d, or null when d is a plain local. */
function swHeader(u,d){var T=null;u.tries.forEach(function(x){if(x.res&&d.i>x.res[0]&&d.i<x.res[1]){T=x;}});return T;}
function swIn(i,r){return !!r&&i>=r[0]&&i<=r[1];}
function swRole(u,H,fn){var r=H.roles(u,fn);return r.length?swDecl(u,r[0]):null;}
/* How each resource closes: 'header' (try-with-resources), 'withps' (a plain ResultSet inside the body of the try that
   declares the statement in its header, closed by ps.close()), or null (never closed by this method). */
function swClose(u,res){var out={};
  ['conn','ps','rs'].forEach(function(k){var d=res[k];if(!d){return;}
    if(swHeader(u,d)){out[k]='header';return;}
    if(k==='rs'&&res.ps){var T=swHeader(u,res.ps);if(T&&swIn(d.i,T.body)){out[k]='withps';return;}}
    out[k]=null;});
  return out;}
var SW_NAME={conn:'Connection',ps:'PreparedStatement',rs:'ResultSet'};
/* Open and close log in source order; closes run in reverse order of opening (F12). upto: the resources opened before
   an exception stops the method. */
function swLog(res,how,upto){var keys=['conn','ps','rs'].filter(function(k){return res[k]&&upto.indexOf(k)>=0;}).sort(function(a,b){return res[a].i-res[b].i;}),
  open=keys.map(function(k){return 'open '+SW_NAME[k];}),close=[];
  keys.slice().reverse().forEach(function(k){if(how[k]==='header'){close.push('close '+SW_NAME[k]);}else if(how[k]==='withps'){close.push('close '+SW_NAME[k]+' (closed when the statement closes)');}});
  return {open:open,close:close};}
/* The catch that keeps the interface unchanged: a catch of SQLException or Exception on a try that encloses pos. */
function swCatch(u,H,pos){var best=null;u.tries.forEach(function(T){if(!(swIn(pos,T.body)||(T.res&&swIn(pos,T.res)))){return;}
  T.catches.forEach(function(c){if(c.types.some(function(t){return /^(java\.sql\.)?SQLException$|^(java\.lang\.)?Exception$|^Throwable$/.test(t);})){best={T:T,c:c};}});});return best;}
/* What the catch does: {kind:'unchecked'|'checked'|'swallow'|'unknown', type, line}. */
function swRethrow(u,H,c){var th=u.throws_.filter(function(t){return swIn(t.i,c.body);})[0];if(!th){return {kind:'swallow',line:H.line(u,c.body[0])};}
  var a=th.a,tok=u.toks[a],line=th.line;
  if(th.b-a===1&&tok.t==='id'){return {kind:tok.v===c.name?'checked':'unknown',type:c.types.join(' | '),line:line};}
  if(tok.v==='new'&&u.toks[a+1]){var q=a+1,ty=u.toks[q].v;while(u.toks[q+1]&&u.toks[q+1].v==='.'&&u.toks[q+2]){q+=2;ty=u.toks[q].v;}
    if(SW_UNCHECKED.test(ty)){return {kind:'unchecked',type:ty,line:line};}if(SW_CHECKED.test(ty)){return {kind:'checked',type:ty,line:line};}return {kind:'unknown',type:ty,line:line};}
  return {kind:'unknown',type:'?',line:line};}
function swThrowsClause(u){var z=u.m[u.method.i+1]+1,out=[];if(u.toks[z]&&u.toks[z].v==='throws'){z++;while(u.toks[z]&&u.toks[z].v!=='{'){if(u.toks[z].t==='id'){out.push(u.toks[z].v);}z++;}}return out;}
/* Customer constructor arguments: the ctor call in a range, following one local. */
function swCtor(u,H,a,b){var c=u.calls.filter(function(x){return x.ctor&&x.name==='Customer'&&x.i>=a&&x.i<b;})[0];if(c){return c;}
  if(b-a===1&&u.toks[a].t==='id'){var d=H.lastDef(u,u.toks[a].v,a);if(d){return swCtor(u,H,d.a,d.b);}}return null;}
/* One expression of a row read: follows locals; a getter on rsVar picks a column by label or 1-based index. */
function swGetter(u,H,a,b,rsVar,depth){depth=depth||0;if(depth>4){return {unk:true};}
  if(b-a===1&&u.toks[a].t==='id'){var d=H.lastDef(u,u.toks[a].v,a);if(d){return swGetter(u,H,d.a,d.b,rsVar,depth+1);}return {unk:true};}
  var t=swNorm(H.text(u,a,b)),m=/^(\w+)\.get(Long|Int|String|Object)\((.+?)(?:,\w+(?:\.\w+)*\.class)?\)$/.exec(t);
  if(!m||m[1]!==rsVar){return {unk:true};}
  var arg=m[3],col=-1,ty=m[2];
  if(/^\d+$/.test(arg)){col=+arg-1;if(col<0||col>2){return {err:SW_OOR(+arg,3),line:H.line(u,a)};}}
  else if(/^"[A-Za-z_]+"$/.test(arg)){col=SW_COLS.indexOf(arg.slice(1,-1).toLowerCase());if(col<0){return {err:'SQLException: The column name '+arg.slice(1,-1)+' was not found in this ResultSet.',line:H.line(u,a)};}}
  else{return {unk:true};}
  return {col:col,ty:ty,line:H.line(u,a)};}
/* Map one row through the Customer constructor's three arguments. */
function swMapRow(u,H,ctor,rsVar,row){var vals=[],err=null,notes=[];
  if(ctor.args.length!==3){return {unk:true};}
  for(var k=0;k<3;k++){var r=ctor.args[k],g=swGetter(u,H,r[0],r[1],rsVar);if(g.unk){return {unk:true};}
    if(g.err){return {err:g.err,line:g.line};}
    if(k===0&&g.ty==='String'){return {javac:'Line '+g.line+': javac rejects a String where the Customer constructor needs a long id. Read the id with getLong or getInt.'};}
    if(k>0&&(g.ty==='Long'||g.ty==='Int')&&g.col!==0){return {err:'SQLException: Bad value for type '+(g.ty==='Long'?'long':'int')+' : '+row[g.col],line:g.line};}
    vals.push(row[g.col]);}
  return {vals:vals};}
function swCust(v){return 'Customer[id='+v[0]+', name='+v[1]+', city='+v[2]+']';}
/* Cursor emulator (R-CURSOR): while/if/do loops on rs.next() (braced or braceless), extra next() calls in the body,
   and add calls on the list, replayed in source order over the sample rows. */
function swCursor(u,H,rsVar,listVar){
  var isNext=function(c){return c.name==='next'&&c.recv===rsVar;};
  var loops=swLoops(u,H,rsVar).loops;
  var evs=u.calls.filter(function(c){return isNext(c)||(c.name==='add'&&c.recv===listVar);}).sort(function(a,b){return a.i-b.i;});
  var st={pos:0,list:[],err:null,shape:null,javac:null,unk:false},n=SW_ROWS.length;
  function body(C){evs.filter(function(e){return swIn(e.i,C.body)&&!(C.kw==='do'&&swIn(e.i,C.cond));}).forEach(function(e){if(st.err||st.javac||st.unk){return;}step(e);});}
  function step(e){if(isNext(e)){st.pos++;return;}
    var ctor=e.args.length===1?swCtor(u,H,e.args[0][0],e.args[0][1]):null;if(!ctor){st.unk=true;return;}
    if(st.pos<1||st.pos>n){st.err={msg:SW_POS,line:e.line};return;}
    var r=swMapRow(u,H,ctor,rsVar,SW_ROWS[st.pos-1]);if(r.unk){st.unk=true;return;}if(r.javac){st.javac=r.javac;return;}if(r.err){st.err={msg:r.err,line:r.line};return;}
    st.list.push(r.vals);}
  var done=[];
  evs.forEach(function(e){if(st.err||st.javac||st.unk){return;}
    var L=loops.filter(function(C){return swIn(e.i,C.body)||swIn(e.i,C.cond);})[0];
    if(L){if(done.indexOf(L)>=0){return;}done.push(L);st.shape=st.shape||L.kw;
      if(L.kw==='while'){var guard=0;while(guard++<10){st.pos++;if(st.pos>n){break;}body(L);if(st.err||st.javac||st.unk){break;}}}
      else if(L.kw==='if'){st.pos++;if(st.pos<=n){body(L);}}
      else{var g2=0;while(g2++<10){body(L);if(st.err||st.javac||st.unk){break;}st.pos++;if(st.pos>n){break;}}}
      return;}
    step(e);});
  return st;}
/* Recognised cursor loops: a while, if or do whose condition is exactly rs.next(); the while that closes a do is part of it. */
function swLoops(u,H,rsVar){var loops=u.ctl.filter(function(C){return C.cond&&C.body&&/^(while|if|do)$/.test(C.kw)&&swNorm(H.text(u,C.cond[0]+1,C.cond[1]))===rsVar+'.next()';});
  var dos=loops.filter(function(C){return C.kw==='do';}),dups=u.ctl.filter(function(C){return C.kw==='while'&&dos.some(function(D){return C.i===D.body[1]+1;});});
  return {loops:loops.filter(function(C){return dups.indexOf(C)<0;}),dups:dups};}
/* A next() or add() call inside any other loop or condition, or inside nested cursor loops, is a limit (Not run), never a miss. */
function swLoopLimits(u,H,rsVar,listVar){var out=[],LP=swLoops(u,H,rsVar),msg='This practice editor steps the cursor through one while (rs.next()), if (rs.next()) or do ... while (rs.next()) loop. It cannot step this loop shape, though it can be correct in your project.';
  u.calls.forEach(function(c){if(out.length||!((c.name==='next'&&c.recv===rsVar)||(c.name==='add'&&c.recv===listVar))){return;}
    var inC=u.ctl.filter(function(C){return LP.dups.indexOf(C)<0&&((C.body&&swIn(c.i,C.body))||(C.cond&&swIn(c.i,C.cond)));});
    if(inC.length>1||inC.some(function(C){return LP.loops.indexOf(C)<0;})){out.push({line:c.line,msg:msg});}});
  return out;}

/* The name of the list findAll returns, also inside List.copyOf(...) or brackets; learners may rename the starter's all. */
function swList(u){var T=u.toks,name=null;
  T.forEach(function(t,i){if(t.v!=='return'){return;}
    for(var j=i+1;T[j]&&T[j].v!==';';j++){if(T[j].t==='id'&&T.some(function(x,k){return x.v===T[j].v&&T[k+1]&&T[k+1].v==='=';})){name=T[j].v;}}});
  return name||'all';}

var TOPIC={
predict:{correct:'d',
 why:{a:'the service calls the interface; the SQL lives inside <code>JdbcCustomerRepository</code>.',
  b:'the JDBC class catches <code>SQLException</code> and rethrows an unchecked exception, so the interface stays as it is.',
  c:'the constructor already takes the interface type, which the JDBC class implements.',
  d:'The service depends on the interface, so only the object you pass in changes.'}},
tasks:{},
code:{
 2:{file:'JdbcCustomerRepository.java',method:'save',goals:['bind','map'],language:'Java with pgJDBC',
  starter:'public Customer save(Customer c) {\n    try (Connection conn = Db.connect();\n         PreparedStatement ps = conn.prepareStatement(\n             INSERT, Statement.RETURN_GENERATED_KEYS)) {\n        // TODO: bind c\'s name and city to the two placeholders\n\n        ps.executeUpdate();\n        try (ResultSet keys = ps.getGeneratedKeys()) {\n            keys.next();\n            // TODO: return c\'s fields with the generated id\n\n        }\n    } catch (SQLException e) {\n        throw new RepositoryException("save failed", e);\n    }\n}\n',
  starterNote:'That is still the starting code: nothing is bound yet and nothing is returned. Make the changes the two TODO comments ask for, then press <em>Run</em>.',
  fallback:'Bind c\'s name and city to the two placeholders before executeUpdate, then return a Customer with the generated id and c\'s name and city.',
  limits:function(u,H){var out=[],ps=swRole(u,H,'prepareStatement');
    if(!ps||!H.calls(u,'executeUpdate',ps.name).length||!swRole(u,H,'getGeneratedKeys')){return [{line:1,msg:'This practice editor follows the statement, its executeUpdate() and the getGeneratedKeys() result in the starting code. Keep each of them, assigned as they are.'}];}
    u.calls.filter(function(c){return c.recv===ps.name&&/^set(String|Object|NString)$/.test(c.name);}).forEach(function(c){
      if(c.args.length!==2||H.argInt(u,c.args[0])===null){out.push({line:c.line,msg:'This practice editor reads setter indexes written as whole numbers, such as 1. It cannot follow this index.'});return;}
      if(swSave.val(u,H,c.args[1]).unk){out.push({line:c.line,msg:'This practice editor reads setter values written as c.name() and c.city(), or as locals holding them. It cannot follow this value, though it can be correct in your project.'});}});
    var R=swSave.ret(u,H);if(R&&R.unk){out.push({line:R.line,msg:'This practice editor reads a return of new Customer(...), of a local holding one, or of c. It cannot follow this return, though it can be correct in your project.'});}
    return out;},
  check:function(u,H){return swSave.check(u,H);}},
 3:{file:'JdbcCustomerRepository.java',method:'findById',goals:['close','rs'],language:'Java with pgJDBC',
  starter:'public Optional<Customer> findById(long id) {\n    // TODO: open conn and ps in a try-with-resources header\n    try {\n        Connection conn = Db.connect();\n        PreparedStatement ps = conn.prepareStatement(\n            "SELECT id, name, city FROM customers WHERE id = ?");\n        ps.setLong(1, id);\n        // TODO: open rs in its own try-with-resources\n        ResultSet rs = ps.executeQuery();\n        if (rs.next()) {\n            return Optional.of(new Customer(rs.getLong("id"),\n                    rs.getString("name"), rs.getString("city")));\n        }\n        return Optional.empty();\n    } catch (SQLException e) {\n        throw new RepositoryException("findById failed", e);\n    }\n}\n',
  starterNote:'That is still the starting code, which leaves the connection open after every call. Make the changes the two TODO comments ask for, then press <em>Run</em>.',
  fallback:'Declare the connection and statement in a try-with-resources header, and open the result set after setLong in its own try-with-resources. Keep the catch.',
  limits:function(u,H){if(!swRole(u,H,'connect')||!swRole(u,H,'prepareStatement')||!swRole(u,H,'executeQuery')){return [{line:1,msg:'This practice editor follows Db.connect(), prepareStatement(...) and executeQuery() in the starting code. Keep each one assigned to a variable.'}];}
    var c=swCatch(u,H,swRole(u,H,'connect').i);if(c){var r=swRethrow(u,H,c.c);if(r.kind==='unknown'){return [{line:r.line,msg:SW_LIM_UNCHECKED}];}}
    return [];},
  check:function(u,H){return swFind(u,H);}},
 4:{file:'JdbcCustomerRepository.java',method:'findAll',goals:['close','map','iface'],language:'Java with pgJDBC',
  starter:'public List<Customer> findAll() {\n    List<Customer> all = new ArrayList<>();\n    String sql = "SELECT id, name, city"\n            + " FROM customers ORDER BY id";\n    // TODO: open conn, ps and rs so that all three close\n\n    // TODO: add each row to all as a Customer\n\n    // TODO: catch SQLException so findAll matches the interface\n\n    return all;\n}\n',
  starterNote:'That is still the starting code, which returns an empty list. Make the changes the three TODO comments ask for, then press <em>Run</em>.',
  fallback:'Open the connection, statement and result set so that all three close, add a Customer to all for each row, and catch SQLException so the signature matches the interface.',
  limits:function(u,H){var rs=swRole(u,H,'executeQuery');
    if(!swRole(u,H,'connect')&&!swRole(u,H,'prepareStatement')&&!rs){return [];}
    if(!swRole(u,H,'connect')||!swRole(u,H,'prepareStatement')||!rs){return [{line:1,msg:'This practice editor follows Db.connect(), prepareStatement(...) and executeQuery(), each assigned to a variable, as in the activity before. Add them, then run again.'}];}
    var out=swLoopLimits(u,H,rs.name,swList(u));if(out.length){return out;}
    var c=swCatch(u,H,swRole(u,H,'connect').i);if(c){var r=swRethrow(u,H,c.c);if(r.kind==='unknown'){return [{line:r.line,msg:SW_LIM_UNCHECKED}];}}
    var cur=swCursor(u,H,rs.name,swList(u));if(cur.unk){return [{line:1,msg:'This practice editor reads '+swList(u)+'.add(new Customer(...)) with getters on the result set, or a local holding the Customer. It cannot follow this code, though it can be correct in your project.'}];}
    return [];},
  check:function(u,H){return swAll(u,H);}}}
};
/* ---------- A2: save ---------- */
var swSave={
 val:function(u,H,r,depth){depth=depth||0;var t=swNorm(H.text(u,r[0],r[1])).replace(/\.(trim|strip)\(\)$/,''),p=u.params[0]||'c';
  if(t===p+'.name()'||t===p+'.getName()'){return {f:'name'};}
  if(t===p+'.city()'||t===p+'.getCity()'){return {f:'city'};}
  if(/^"[^"]*"$/.test(t)){return {lit:t.slice(1,-1)};}
  if(r[1]-r[0]===1&&u.toks[r[0]].t==='id'&&depth<4){var d=H.lastDef(u,u.toks[r[0]].v,r[0]);if(d){return swSave.val(u,H,[d.a,d.b],depth+1);}}
  return {unk:true};},
 /* The id argument: a getter on keys (label id or index 1), the record's own id, or a literal. */
 idv:function(u,H,r,keys,depth){depth=depth||0;var t=swNorm(H.text(u,r[0],r[1])),p=u.params[0]||'c';
  if(r[1]-r[0]===1&&u.toks[r[0]].t==='id'&&depth<4){var d=H.lastDef(u,u.toks[r[0]].v,r[0]);if(d){return swSave.idv(u,H,[d.a,d.b],keys,depth+1);}}
  var m=/^(\w+)\.get(Long|Int|Object|String)\((.+?)(?:,\w+(?:\.\w+)*\.class)?\)$/.exec(t);
  if(m&&m[1]===keys){var a=m[3];if(m[2]==='String'){return {javac:true};}
    if(a==='0'){return {err:SW_OOR(0,3)};}if(a==='1'||/^"id"$/i.test(a)){return {id:4};}return {other:a};}
  if(t===p+'.id()'||t===p+'.getId()'){return {own:true};}
  if(/^\d+L?$/.test(t)){return {lit:t.replace(/L$/,'')};}
  return {unk:true};},
 ret:function(u,H){var keys=swRole(u,H,'getGeneratedKeys'),R=u.rets[u.rets.length-1];if(!R){return null;}
  var p=u.params[0]||'c',t=swNorm(H.text(u,R.a,R.b));
  if(t===p){return {self:true,line:R.line,R:R};}
  var ctor=swCtor(u,H,R.a,R.b);if(!ctor||ctor.args.length!==3){return {unk:true,line:R.line};}
  var id=swSave.idv(u,H,ctor.args[0],keys?keys.name:''),nm=swSave.val(u,H,ctor.args[1]),ct=swSave.val(u,H,ctor.args[2]);
  var rk=function(r){var g=swGetter(u,H,r[0],r[1],keys?keys.name:'');return g.unk||g.err?null:g;};
  var nmK=nm.unk?rk(ctor.args[1]):null,ctK=ct.unk?rk(ctor.args[2]):null;
  if(id.unk||(nm.unk&&!nmK)||(ct.unk&&!ctK)){return {unk:true,line:R.line};}
  return {line:R.line,R:R,id:id,nm:nm,ct:ct,nmK:nmK,ctK:ctK};},
 check:function(u,H){var ps=swRole(u,H,'prepareStatement'),keys=swRole(u,H,'getGeneratedKeys'),ex=H.calls(u,'executeUpdate',ps.name)[0],out=[],notes=[],done={bind:false,map:false};
  var p=u.params[0]||'c',C={name:'Dee',city:'Hull'},bind={},err=null,bad=[];
  out.push('save(new Customer(0, "Dee", "Hull"))');
  out.push('  INSERT INTO customers (name, city) VALUES (?, ?)');
  u.calls.filter(function(c){return c.recv===ps.name&&/^set(String|Object|NString)$/.test(c.name)&&c.args.length===2;}).sort(function(a,b){return a.i-b.i;}).forEach(function(c){if(err){return;}
    var k=H.argInt(u,c.args[0]),v=swSave.val(u,H,c.args[1]);
    if(c.name==='setNString'){err={msg:'SQLFeatureNotSupportedException: pgJDBC does not implement setNString.',line:c.line};notes.push('Line '+c.line+': pgJDBC does not implement <code>setNString</code>, so this call throws. Use <code>setString</code> for text.');return;}
    if(k<1||k>2){err={msg:SW_OOR(k,2),line:c.line};notes.push('Line '+c.line+': placeholders are counted from 1, and this INSERT has two.');return;}
    if(c.i>ex.i){bad.push(c.line);return;}
    bind[k]={v:v.f?C[v.f]:v.lit,f:v.f,lit:v.lit,line:c.line};});
  if(!err){for(var i=1;i<=2;i++){if(!bind[i]){err={msg:SW_NOVAL(i),line:ex.line};break;}}}
  if(err){out.push('  '+err.msg);out.push('  catch: throws RepositoryException("save failed"), so nothing is saved and nothing is returned');
    if(bad.length){notes.push('Line '+bad[0]+': this value is bound after <code>executeUpdate()</code> has already run. Bind both placeholders before it.');}
    else if(/No value/.test(err.msg)){notes.push('<code>executeUpdate()</code> runs with a placeholder still unbound. Bind <code>'+p+'.name()</code> and <code>'+p+'.city()</code> to the two placeholders before it.');}
    return {done:done,notes:notes,out:out};}
  out.push('  parameter 1 = '+bind[1].v+', parameter 2 = '+bind[2].v);
  out.push('  1 row inserted');
  out.push('  generated id 4');
  var stored=[4,bind[1].v,bind[2].v];
  done.bind=bind[1].f==='name'&&bind[2].f==='city';
  if(!done.bind){if(bind[1].f==='city'&&bind[2].f==='name'){notes.push('Line '+bind[1].line+': the placeholders follow the column list <code>(name, city)</code>, counted from 1, so the city went into the name column. The stored row reads '+stored.join(' | ')+'.');}
    else if(bind[1].lit!==undefined||bind[2].lit!==undefined){notes.push('A fixed text is bound instead of the customer\'s field, so every save would store the same value. Bind the values from <code>'+p+'</code>.');}
    else{notes.push('Bind the name to placeholder 1 and the city to placeholder 2, following the column list <code>(name, city)</code>.');}}
  var R=swSave.ret(u,H);
  if(!R){out.push('  nothing is returned');notes.push('Nothing is returned: return a <code>Customer</code> built from the generated id and <code>'+p+'</code>\'s name and city.');}
  else if(R.self){out.push('  returned Customer[id=0, name=Dee, city=Hull]');notes.push('Line '+R.line+': returning <code>'+p+'</code> hands back the id 0 it came in with, not the id the database gave the row. Build a new <code>Customer</code> with the generated id.');}
  else if(R.id.javac){notes.push('Line '+R.line+': javac rejects a <code>String</code> where the <code>Customer</code> constructor needs a long id. Read the key with <code>getLong</code>.');}
  else if(R.id.err){out.push('  '+R.id.err);out.push('  catch: throws RepositoryException("save failed"), although the row was already inserted');notes.push('Line '+R.line+': column indexes start at 1, so index 0 does not exist. The generated id is column 1, labelled <code>id</code>.');}
  else{var nv=R.nm.f?C[R.nm.f]:(R.nmK?stored[R.nmK.col]:R.nm.lit),cv=R.ct.f?C[R.ct.f]:(R.ctK?stored[R.ctK.col]:R.ct.lit),idv=R.id.id||(R.id.own?0:(R.id.lit!==undefined?+R.id.lit:'?'));
    out.push('  returned '+swCust([idv,nv,cv]));
    var okFields=nv==='Dee'&&cv==='Hull';
    done.map=idv===4&&okFields;
    if(R.id.own){notes.push('Line '+R.line+': <code>'+p+'.id()</code> is the 0 the customer came in with. The new id comes from <code>keys</code>.');}
    else if(idv!==4){notes.push('Line '+R.line+': the id must be the generated key, column 1 of <code>keys</code>, labelled <code>id</code>.');}
    else if(!okFields){notes.push('Line '+R.line+': the returned customer should carry the name and city that were saved: Dee and Hull.');}}
  out.push('  the stored row: '+stored.join(' | '));
  return {done:done,notes:notes,near:(done.bind?1:0)+(done.map?1:0)===1&&notes.length===1,out:out};}};
/* ---------- A3: findById ---------- */
function swFind(u,H){var res={conn:swRole(u,H,'connect'),ps:swRole(u,H,'prepareStatement'),rs:swRole(u,H,'executeQuery')},how=swClose(u,res),out=[],notes=[],done={close:false,rs:false};
  var bind=u.calls.filter(function(c){return c.recv===res.ps.name&&/^set(Long|Int|Object)$/.test(c.name)&&c.args.length===2&&H.argInt(u,c.args[0])===1;})[0];
  var ex=H.calls(u,'executeQuery',res.ps.name)[0],early=!bind||bind.i>ex.i;
  var thr=swThrowsClause(u),cat=swCatch(u,H,res.conn.i),rt=cat?swRethrow(u,H,cat.c):null;
  var compiles=!thr.some(function(t){return SW_CHECKED.test(t);})&&!!cat&&rt.kind==='unchecked';
  out.push('findById(2)');
  var lg=swLog(res,how,early?['conn','ps']:['conn','ps','rs']);
  lg.open.forEach(function(l){out.push('  '+l);});
  if(early){out.push('  executeQuery() -> '+SW_NOVAL(1));}
  else{out.push('  -> Optional[Customer[id=2, name=Bo, city=York]]');}
  lg.close.forEach(function(l){out.push('  '+l);});
  if(early){out.push('  catch: throws RepositoryException("findById failed")');}
  var leak=!how.conn;
  out.push(leak?'  each call leaves one server session open; once the server\'s connection limit is reached, new connections are refused':'  open sessions after 1000 calls: 0');
  done.close=compiles&&how.conn==='header'&&how.ps==='header';
  done.rs=compiles&&!early&&!!how.rs;
  if(!compiles){notes.push(thr.length?'javac rejects <code>throws '+thr.join(', ')+'</code> here: <code>CustomerRepository.findById</code> declares no checked exception, so the class that implements it cannot add one. Keep the <code>catch</code> that rethrows <code>RepositoryException</code>.':
    (!cat?'Without the <code>catch</code>, javac rejects <code>findById</code>: <code>SQLException</code> is checked, and <code>CustomerRepository.findById</code> declares no exceptions. Keep the <code>catch</code> that rethrows <code>RepositoryException</code>.':
    (rt.kind==='swallow'?'Line '+rt.line+': the <code>catch</code> no longer rethrows, so javac reports a missing return, and a failure would look like a missing customer. Keep the <code>throw new RepositoryException(...)</code>.':'Line '+rt.line+': this rethrows a checked exception, which <code>CustomerRepository.findById</code> does not allow. Rethrow <code>RepositoryException</code>, as the starting code did.')));}
  if(!how.conn){notes.push('Line '+res.conn.line+': <code>'+res.conn.name+'</code> is a plain local variable, so it is never closed: each call leaves one server session open. Declare it in the <code>try ( ... )</code> header.');}
  else if(how.ps!=='header'){notes.push('Line '+res.ps.line+': <code>'+res.ps.name+'</code> is a plain local variable. Declare it in a <code>try ( ... )</code> header too, after the connection and a semicolon, so it closes when the block ends.');}
  if(early){notes.push('Line '+ex.line+': the query runs before the id is bound, so the driver reports <em>No value specified for parameter 1</em>. Open the result set after <code>setLong(1, id)</code>.');}
  else if(!how.rs){notes.push('Line '+res.rs.line+': <code>'+res.rs.name+'</code> is never closed here. Declare it in its own <code>try ( ... )</code> header after <code>setLong</code>.');}
  else if(how.rs==='withps'&&done.close){notes.push('<code>'+res.rs.name+'</code> is a plain local, but it closes when <code>'+res.ps.name+'</code> closes, because closing a statement closes its current result set. Its own <code>try ( ... )</code> header makes that visible to the next reader.');}
  return {done:done,notes:notes,near:(done.close?1:0)+(done.rs?1:0)===1&&notes.length===1,out:out};}
/* ---------- A4: findAll ---------- */
function swAll(u,H){if(!swRole(u,H,'connect')&&!swRole(u,H,'prepareStatement')&&!swRole(u,H,'executeQuery')){
    return {done:{close:false,map:false,iface:false},notes:['Nothing queries the table yet, so <code>findAll</code> returns an empty list. Open the connection, statement and result set under the first TODO.'],out:['Main: new CustomerService(new JdbcCustomerRepository())','service.listAll() -> findAll()','  nothing is queried: -> 0 customers']};}
  var res={conn:swRole(u,H,'connect'),ps:swRole(u,H,'prepareStatement'),rs:swRole(u,H,'executeQuery')},how=swClose(u,res),out=[],notes=[],done={close:false,map:false,iface:false};
  var thr=swThrowsClause(u),cat=swCatch(u,H,res.conn.i),rt=cat?swRethrow(u,H,cat.c):null,cur=swCursor(u,H,res.rs.name,swList(u));
  var thrBad=thr.filter(function(t){return SW_CHECKED.test(t);});
  out.push('Main: new CustomerService(new JdbcCustomerRepository())');
  out.push('service.listAll() -> findAll()');
  var lg=swLog(res,how,['conn','ps','rs']);
  lg.open.forEach(function(l){out.push('  '+l);});
  cur.list.forEach(function(v,k){out.push('  row '+(k+1)+' -> '+swCust(v));});
  if(cur.err){out.push('  '+cur.err.msg);}
  lg.close.forEach(function(l){out.push('  '+l);});
  if(cur.err){out.push(rt&&rt.kind==='unchecked'?'  catch: throws '+rt.type+', so listAll() fails':(rt&&rt.kind==='swallow'?'  catch: swallowed, so findAll returns an empty-looking list':'  the SQLException leaves findAll'));}
  else{out.push('  -> '+cur.list.length+' customer'+(cur.list.length===1?'':'s'));}
  var leak=!how.conn;
  if(leak){out.push('  each call leaves one server session open; once the server\'s connection limit is reached, new connections are refused');}
  done.close=how.conn==='header'&&how.ps==='header'&&!!how.rs;
  done.map=!cur.err&&!cur.javac&&cur.list.length===3&&cur.list.every(function(v,k){return v[0]===SW_ROWS[k][0]&&v[1]===SW_ROWS[k][1]&&v[2]===SW_ROWS[k][2];});
  done.iface=!thrBad.length&&!!cat&&rt.kind==='unchecked';
  if(!done.close){
    if(!how.conn){notes.push('Line '+res.conn.line+': <code>'+res.conn.name+'</code> is a plain local variable, so it is never closed and every call leaks a server session. Declare it in a <code>try ( ... )</code> header.');}
    else if(how.ps!=='header'){notes.push('Line '+res.ps.line+': <code>'+res.ps.name+'</code> is a plain local variable. Declare it in a <code>try ( ... )</code> header too.');}
    else{notes.push('Line '+res.rs.line+': <code>'+res.rs.name+'</code> is never closed here. Declare it in a <code>try ( ... )</code> header as well.');}}
  if(cur.javac){notes.push(cur.javac);}
  else if(cur.err){notes.push(/positioned/.test(cur.err.msg)?'Line '+cur.err.line+': a row is read before <code>next()</code> has moved the cursor onto one, or after the last row. Call <code>next()</code> first, and read only while it returns true.':'Line '+cur.err.line+': '+H.esc(cur.err.msg.replace(/^SQLException: /,''))+' The result set has the columns <code>id</code>, <code>name</code> and <code>city</code>, numbered 1 to 3.');}
  else if(!done.map){
    if(cur.shape==='if'){notes.push('<code>if (rs.next())</code> reads only the first row, so the list holds 1 of 3 customers. Repeat for every row.');}
    else if(!cur.list.length&&!cur.shape){notes.push('Nothing is added to <code>'+swList(u)+'</code>: for each row, add a <code>Customer</code> built from its columns.');}
    else if(cur.list.length!==3){notes.push('The list holds '+cur.list.length+' of 3 customers. Check how often <code>next()</code> is called for each row.');}
    else{notes.push('Each <code>Customer</code> should carry its row\'s id, name and city, in that order.');}}
  if(!done.iface){
    if(thrBad.length){notes.push('javac rejects <code>throws '+thrBad.join(', ')+'</code> here: <code>CustomerRepository.findAll</code> declares no checked exception, so the class that implements it cannot add one. Catch <code>SQLException</code> inside and rethrow an unchecked exception.');}
    else if(!cat){notes.push('Without a <code>catch</code>, javac rejects <code>findAll</code>: <code>SQLException</code> is checked, and the interface allows none. Catch it after the <code>try</code> and rethrow an unchecked exception.');}
    else if(rt.kind==='swallow'){notes.push('Line '+rt.line+': the <code>catch</code> swallows the exception, so a broken database returns an empty list and looks like "no customers". Rethrow an unchecked exception that keeps the cause.');}
    else{notes.push('Line '+rt.line+': this rethrows a checked exception, which <code>CustomerRepository.findAll</code> does not allow. Rethrow an unchecked one, such as <code>RepositoryException</code>.');}}
  if(done.close&&how.rs==='withps'){notes.push('<code>'+res.rs.name+'</code> is a plain local, but it closes with <code>'+res.ps.name+'</code>, because closing a statement closes its current result set.');}
  var met=Object.keys(done).filter(function(k){return done[k];}).length;
  return {done:done,notes:notes,near:met===2&&notes.length===1,out:out};}
