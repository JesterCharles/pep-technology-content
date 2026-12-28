/* testing-a-repository-against-a-test-database page data: the guess, the lifecycle runner and two Java editors.
   findByCity (A3) replays the query over the sample rows and runs two JUnit-style tests on the result; the delete test
   (A4) is run in source order against two simulated repositories, one whose deleteById works and one that deletes
   nothing. Simulated: no Java, JUnit, driver or server runs on this page. */
var TD_ROWS=[[1,'Amara','Leeds'],[2,'Bo','York'],[3,'Chidi','Leeds']];
var TD_COLS=['id','name','city'];
var TD_POS='SQLException: ResultSet not positioned properly, perhaps you need to call next.';
var TD_OOR=function(i,n){return 'SQLException: The column index is out of range: '+i+', number of columns: '+n+'.';};
var TD_NOVAL=function(i){return 'SQLException: No value specified for parameter '+i+'.';};
function tdNorm(s){return String(s).replace(/\s+/g,'').replace(/^this\./,'');}
function tdDecl(u,name){return u.defs.filter(function(d){return d.name===name;})[0]||null;}
function tdIn(i,r){return !!r&&i>=r[0]&&i<=r[1];}
function tdRole(u,H,fn){var r=H.roles(u,fn);return r.length?tdDecl(u,r[0]):null;}
/* Customer constructor arguments: the ctor call in a range, following one local. */
function tdCtor(u,H,a,b){var c=u.calls.filter(function(x){return x.ctor&&x.name==='Customer'&&x.i>=a&&x.i<b;})[0];if(c){return c;}
  if(b-a===1&&u.toks[a].t==='id'){var d=H.lastDef(u,u.toks[a].v,a);if(d){return tdCtor(u,H,d.a,d.b);}}return null;}
/* One expression of a row read: follows locals; a getter on rsVar picks a column by label or 1-based index. */
function tdGetter(u,H,a,b,rsVar,depth){depth=depth||0;if(depth>4){return {unk:true};}
  if(b-a===1&&u.toks[a].t==='id'){var d=H.lastDef(u,u.toks[a].v,a);if(d){return tdGetter(u,H,d.a,d.b,rsVar,depth+1);}return {unk:true};}
  var t=tdNorm(H.text(u,a,b)),m=/^(\w+)\.get(Long|Int|String|Object)\((.+?)(?:,\w+(?:\.\w+)*\.class)?\)$/.exec(t);
  if(!m||m[1]!==rsVar){return {unk:true};}
  var arg=m[3],col=-1,ty=m[2];
  if(/^\d+$/.test(arg)){col=+arg-1;if(col<0||col>2){return {err:TD_OOR(+arg,3),line:H.line(u,a)};}}
  else if(/^"[A-Za-z_]+"$/.test(arg)){col=TD_COLS.indexOf(arg.slice(1,-1).toLowerCase());if(col<0){return {err:'SQLException: The column name '+arg.slice(1,-1)+' was not found in this ResultSet.',line:H.line(u,a)};}}
  else{return {unk:true};}
  return {col:col,ty:ty,line:H.line(u,a)};}
/* Map one row through the Customer constructor's three arguments. */
function tdMapRow(u,H,ctor,rsVar,row){var vals=[],err=null,notes=[];
  if(ctor.args.length!==3){return {unk:true};}
  for(var k=0;k<3;k++){var r=ctor.args[k],g=tdGetter(u,H,r[0],r[1],rsVar);if(g.unk){return {unk:true};}
    if(g.err){return {err:g.err,line:g.line};}
    if(k===0&&g.ty==='String'){return {javac:'Line '+g.line+': javac rejects a String where the Customer constructor needs a long id. Read the id with getLong or getInt.'};}
    if(k>0&&(g.ty==='Long'||g.ty==='Int')&&g.col!==0){return {err:'SQLException: Bad value for type '+(g.ty==='Long'?'long':'int')+' : '+row[g.col],line:g.line};}
    vals.push(row[g.col]);}
  return {vals:vals};}
function tdCust(v){return 'Customer[id='+v[0]+', name='+v[1]+', city='+v[2]+']';}
/* Cursor emulator (R-CURSOR): while/if/do loops on rs.next() (braced or braceless), extra next() calls in the body,
   and add calls on the list, replayed in source order over the sample rows. */
function tdCursor(u,H,rsVar,listVar){
  var isNext=function(c){return c.name==='next'&&c.recv===rsVar;};
  var loops=tdLoops(u,H,rsVar).loops;
  var evs=u.calls.filter(function(c){return isNext(c)||(c.name==='add'&&c.recv===listVar);}).sort(function(a,b){return a.i-b.i;});
  var st={pos:0,list:[],err:null,shape:null,javac:null,unk:false},n=TD_ROWS.length;
  function body(C){evs.filter(function(e){return tdIn(e.i,C.body)&&!(C.kw==='do'&&tdIn(e.i,C.cond));}).forEach(function(e){if(st.err||st.javac||st.unk){return;}step(e);});}
  function step(e){if(isNext(e)){st.pos++;return;}
    var ctor=e.args.length===1?tdCtor(u,H,e.args[0][0],e.args[0][1]):null;if(!ctor){st.unk=true;return;}
    if(st.pos<1||st.pos>n){st.err={msg:TD_POS,line:e.line};return;}
    var r=tdMapRow(u,H,ctor,rsVar,TD_ROWS[st.pos-1]);if(r.unk){st.unk=true;return;}if(r.javac){st.javac=r.javac;return;}if(r.err){st.err={msg:r.err,line:r.line};return;}
    st.list.push(r.vals);}
  var done=[];
  evs.forEach(function(e){if(st.err||st.javac||st.unk){return;}
    var L=loops.filter(function(C){return tdIn(e.i,C.body)||tdIn(e.i,C.cond);})[0];
    if(L){if(done.indexOf(L)>=0){return;}done.push(L);st.shape=st.shape||L.kw;
      if(L.kw==='while'){var guard=0;while(guard++<10){st.pos++;if(st.pos>n){break;}body(L);if(st.err||st.javac||st.unk){break;}}}
      else if(L.kw==='if'){st.pos++;if(st.pos<=n){body(L);}}
      else{var g2=0;while(g2++<10){body(L);if(st.err||st.javac||st.unk){break;}st.pos++;if(st.pos>n){break;}}}
      return;}
    step(e);});
  return st;}
/* Recognised cursor loops: a while, if or do whose condition is exactly rs.next(); the while that closes a do is part of it. */
function tdLoops(u,H,rsVar){var loops=u.ctl.filter(function(C){return C.cond&&C.body&&/^(while|if|do)$/.test(C.kw)&&tdNorm(H.text(u,C.cond[0]+1,C.cond[1]))===rsVar+'.next()';});
  var dos=loops.filter(function(C){return C.kw==='do';}),dups=u.ctl.filter(function(C){return C.kw==='while'&&dos.some(function(D){return C.i===D.body[1]+1;});});
  return {loops:loops.filter(function(C){return dups.indexOf(C)<0;}),dups:dups};}
/* A next() or add() call inside any other loop or condition, or inside nested cursor loops, is a limit (Not run), never a miss. */
function tdLoopLimits(u,H,rsVar,listVar){var out=[],LP=tdLoops(u,H,rsVar),msg='This practice editor steps the cursor through one while (rs.next()), if (rs.next()) or do ... while (rs.next()) loop. It cannot step this loop shape, though it can be correct in your project.';
  u.calls.forEach(function(c){if(out.length||!((c.name==='next'&&c.recv===rsVar)||(c.name==='add'&&c.recv===listVar))){return;}
    var inC=u.ctl.filter(function(C){return LP.dups.indexOf(C)<0&&((C.body&&tdIn(c.i,C.body))||(C.cond&&tdIn(c.i,C.cond)));});
    if(inC.length>1||inC.some(function(C){return LP.loops.indexOf(C)<0;})){out.push({line:c.line,msg:msg});}});
  return out;}

/* ---------- A3: findByCity, read through two failing tests ---------- */
var TD_UNREAD='This practice editor reads SELECT id, name, city FROM customers WHERE column = ?, with an optional ORDER BY. It cannot run this SQL text, though it can be correct in your project.';
function tdSql(u,H){var ps=tdRole(u,H,'prepareStatement'),pc=H.calls(u,'prepareStatement')[0];if(!ps||!pc||!pc.args.length){return null;}
  var v=H.value(u,pc.args[0][0],pc.args[0][1]),inf=H.info(v),s=H.sql(H.render(v,{},{}));
  var m=/^select(?:id,name,city|\*)fromcustomerswhere(?:customers\.)?(\w+)=\?(?:orderby\w+)?$/.exec(s.replace(/ /g,''));
  return {inf:inf,col:m?m[1]:null,ok:!!m&&(m[1]==='name'||m[1]==='city')&&!inf.vars.length&&!inf.unk.length,line:pc.line};}
function tdList(u,H){var d=u.defs.filter(function(x){return x.decl&&/new(ArrayList|LinkedList)\b/.test(H.text(u,x.a,x.b).replace(/\s+/g,''));})[0];return d?d.name:'found';}
function tdTests(list){var t1,t2,want=[[1,'Amara','Leeds'],[3,'Chidi','Leeds']];
  t1=list.length===2?{ok:true}:{ok:false,msg:'expected: <2> but was: <'+list.length+'>'};
  t2={ok:true};
  for(var i=0;i<2&&t2.ok;i++){if(i>=list.length){t2={ok:false,msg:'java.lang.IndexOutOfBoundsException: Index '+i+' out of bounds for length '+list.length};break;}
    var c=list[i];
    if(c[2]!==want[i][2]){t2={ok:false,msg:'expected: <'+want[i][2]+'> but was: <'+c[2]+'>',field:'city',got:c[2]};}
    else if(c[1]!==want[i][1]){t2={ok:false,msg:'expected: <'+want[i][1]+'> but was: <'+c[1]+'>',field:'name',got:c[1]};}
    else if(c[0]!==want[i][0]){t2={ok:false,msg:'expected: <'+want[i][0]+'> but was: <'+c[0]+'>',field:'id',got:c[0]};}}
  return [t1,t2];}
function tdFind(u,H){var out=[],notes=[],done={rows:false,fields:false},Q=tdSql(u,H),ps=tdRole(u,H,'prepareStatement'),rs=tdRole(u,H,'executeQuery'),p=u.params[0]||'city';
  var ex=H.calls(u,'executeQuery',ps.name)[0],b=u.calls.filter(function(c){return c.recv===ps.name&&/^set(String|Object)$/.test(c.name)&&c.args.length===2;})[0],err=null,val=null;
  if(Q.inf.vars.length){err='concat';}
  else if(!b||b.i>ex.i){err=TD_NOVAL(1);}
  else if(H.argInt(u,b.args[0])!==1){err=TD_OOR(H.argInt(u,b.args[0]),1);}
  else{var bt=tdNorm(H.text(u,b.args[1][0],b.args[1][1]));val=bt===p?'Leeds':(/^"[^"]*"$/.test(bt)?bt.slice(1,-1):null);if(val===null){var d=H.lastDef(u,bt,b.i);val=d&&tdNorm(H.text(u,d.a,d.b))===p?'Leeds':'?';}}
  out.push('CustomerRepositoryTest, against the seed rows 1 Amara Leeds · 2 Bo York · 3 Chidi Leeds');
  var list=[];
  if(err==='concat'){out.push('  findByCity("Leeds"): the SQL text joins a value in with +');}
  else if(err){out.push('  findByCity("Leeds"): '+err);}
  else{var col=TD_COLS.indexOf(Q.col),rows=TD_ROWS.filter(function(r){return String(r[col])===val;});
    out.push('  findByCity("Leeds"): WHERE '+Q.col+' = \''+val+'\' matches '+rows.length+' row'+(rows.length===1?'':'s'));
    var saved=TD_ROWS;TD_ROWS=rows;var cur;try{cur=tdCursor(u,H,rs.name,tdList(u,H));}finally{TD_ROWS=saved;}
    if(cur.javac){notes.push(cur.javac);err='javac';}
    else if(cur.err){out.push('  '+cur.err.msg);err=cur.err.msg;}
    else{list=cur.list;list.forEach(function(v){out.push('  -> '+tdCust(v));});}}
  if(err){out.push('  findsBothLeedsCustomers() FAILED  RepositoryException: findByCity failed');out.push('  readsEachRow() FAILED  RepositoryException: findByCity failed');}
  else{var T=tdTests(list);
    out.push('  findsBothLeedsCustomers() '+(T[0].ok?'passed':'FAILED  '+T[0].msg));
    out.push('  readsEachRow() '+(T[1].ok?'passed':'FAILED  '+T[1].msg));
    out.push('  '+((T[0].ok?1:0)+(T[1].ok?1:0))+' of 2 tests passed');
    done.rows=T[0].ok;done.fields=T[0].ok&&T[1].ok;
    if(!T[0].ok){notes.push(list.length===0?'The first failure is about how many rows: 0, where the seed has 2 Leeds rows. Mapping cannot turn rows into no rows, so look at the line that chooses the rows.':'findsBothLeedsCustomers wanted 2 rows and got '+list.length+'. Look at the line that chooses the rows.');}
    else if(!T[1].ok){notes.push(T[1].field?'readsEachRow wanted '+(T[1].field==='city'?'the city':'the '+T[1].field)+' and got <code>'+H.esc(String(T[1].got))+'</code>, which is the '+tdColOf(T[1].got)+'. The rows are right, so look at which getter feeds the '+T[1].field+'.':'readsEachRow failed: '+H.esc(T[1].msg));}}
  if(err==='concat'){notes.push('Line '+Q.line+': a value is joined into the SQL text with +. Keep the <code>?</code> placeholder and fix the column it compares.');}
  else if(err&&err!=='javac'){notes.push(/parameter 1/.test(err)?'The query runs with its placeholder unbound. Keep <code>setString(1, city)</code> before <code>executeQuery()</code>.':'Both tests now fail with the same exception: '+H.esc(err.replace(/^SQLException: /,''))+' Read its message, then fix that line.');}
  return {done:done,notes:notes,near:done.rows&&!done.fields&&notes.length===1,out:out};}
function tdColOf(v){var c=-1;TD_ROWS.forEach(function(r){r.forEach(function(x,k){if(String(x)===String(v)){c=k;}});});return c<0?'wrong value':TD_COLS[c]+' column';}
/* ---------- A4: the delete test (JUnit assertions over two simulated repositories) ---------- */
var TD_ASSERT={assertTrue:1,assertFalse:1,assertNull:1,assertNotNull:1,assertEquals:2,assertNotEquals:2};
var TD_LIM_ASSERT='This practice editor reads assertTrue, assertFalse, assertNull, assertNotNull and assertEquals, with or without a message, over repo.findById(...) and repo.findAll().size(). It cannot run this assertion, though it can be correct in your project.';
function tdStrip(t){while(/^\(.*\)$/.test(t)){var d=0,ok=true;for(var i=0;i<t.length-1;i++){if(t[i]==='('){d++;}else if(t[i]===')'){d--;if(d===0){ok=false;break;}}}if(!ok){break;}t=t.slice(1,-1);}return t;}
/* Evaluate one normalised expression in a world: {ids: ids present at this point}. locals: name -> {t,pos}. */
function tdEval(t,W,locals,at,depth){depth=depth||0;if(depth>6){return {unk:true};}t=tdStrip(t);
  var m;
  if((m=/^!(.+)$/.exec(t))){var v=tdEval(m[1],W,locals,at,depth+1);return v.t==='bool'?{t:'bool',v:!v.v}:{unk:true};}
  if((m=/^([^=!]+)(==|!=)([^=]+)$/.exec(t))){var l=tdEval(m[1],W,locals,at,depth+1),r=tdEval(m[3],W,locals,at,depth+1);if(l.unk||r.unk){return {unk:true};}var eq=tdEq(l,r);return {t:'bool',v:m[2]==='=='?eq:!eq};}
  if(/^\d+L?$/.test(t)){return {t:'int',v:+t.replace(/L$/,'')};}
  if(t==='true'||t==='false'){return {t:'bool',v:t==='true'};}
  if(t==='null'){return {t:'null'};}
  if(t==='Optional.empty()'){return {t:'opt',v:null};}
  var base,rest;
  if((m=/^(\w+)\.findById\(([^()]+?)L?\)(.*)$/.exec(t))&&!locals[m[1]]){var iv=tdEval(m[2],W,locals,at,depth+1);if(iv.t!=='int'){return {unk:true};}var id=iv.v,ids=W.ids(at);base={t:'opt',v:ids.indexOf(id)>=0?TD_ROWS[id-1]:null};rest=m[3];}
  else if((m=/^(\w+)\.findAll\(\)(.*)$/.exec(t))&&!locals[m[1]]){base={t:'list',v:W.ids(at).map(function(i){return TD_ROWS[i-1];})};rest=m[2];}
  else if((m=/^(\w+)(.*)$/.exec(t))&&locals[m[1]]){var L=locals[m[1]];base=tdEval(L.t,W,locals,L.pos,depth+1);if(base.unk){return base;}rest=m[2];}
  else{return {unk:true};}
  while(rest){var s=/^\.(isEmpty|isPresent|size|orElse\(null\))(?:\(\))?(.*)$/.exec(rest);if(!s){return {unk:true};}rest=s[2];
    if(base.t==='opt'&&s[1]==='isEmpty'){base={t:'bool',v:base.v===null};}
    else if(base.t==='opt'&&s[1]==='isPresent'){base={t:'bool',v:base.v!==null};}
    else if(base.t==='opt'&&s[1]==='orElse(null)'){base=base.v?{t:'cust',v:base.v}:{t:'null'};}
    else if(base.t==='list'&&s[1]==='size'){base={t:'int',v:base.v.length};}
    else if(base.t==='list'&&s[1]==='isEmpty'){base={t:'bool',v:!base.v.length};}
    else{return {unk:true};}}
  return base;}
function tdEq(a,b){if(a.t==='null'||b.t==='null'){return a.t===b.t;}if(a.t!==b.t){return false;}if(a.t==='opt'||a.t==='cust'){return (a.v?a.v[0]:null)===(b.v?b.v[0]:null);}return a.v===b.v;}
function tdShow(x){if(x.t==='opt'){return x.v?'Optional['+tdCust(x.v)+']':'Optional.empty';}if(x.t==='cust'){return tdCust(x.v);}if(x.t==='null'){return 'null';}if(x.t==='list'){return '['+x.v.map(tdCust).join(', ')+']';}return String(x.v);}
/* The test method's acts, assertions and locals, in source order. */
function tdTest(u,H){var top=[],lim=[],locals={},acts=[];
  var asserts=u.calls.filter(function(c){return /^(assert|fail$)/.test(c.name)&&(c.recv===null||c.recv==='Assertions');});
  asserts=asserts.filter(function(c){return !asserts.some(function(o){return o!==c&&c.i>o.open&&c.i<o.close;});});
  asserts.forEach(function(c){var ar=TD_ASSERT[c.name];if(!ar||c.args.length<ar||c.args.length>ar+1){lim.push({line:c.line,msg:TD_LIM_ASSERT});return;}
    var ex=c.args.slice(0,ar).map(function(r){return tdNorm(H.text(u,r[0],r[1]));}),msg=c.args.length>ar?H.text(u,c.args[ar][0],c.args[ar][1]).trim():null;
    top.push({k:'assert',c:c,i:c.i,ex:ex,msg:msg,line:c.line});});
  u.defs.forEach(function(d){if(d.decl){locals[d.name]={t:tdNorm(H.text(u,d.a,d.b)),pos:d.i};}});
  u.calls.forEach(function(c){if(c.name==='deleteById'&&c.args.length===1){var a=tdNorm(H.text(u,c.args[0][0],c.args[0][1])),v=tdEval(a,tdWorld([],true),locals,c.i);
    if(v.t!=='int'){lim.push({line:c.line,msg:TD_LIM_ASSERT});return;}acts.push({i:c.i,id:v.v,line:c.line});}});
  return {asserts:top,acts:acts,locals:locals,lim:lim};}
function tdWorld(acts,working){return {ids:function(at){var ids=[1,2,3];if(working){acts.forEach(function(a){if(a.i<at&&a.id!==null){ids=ids.filter(function(x){return x!==a.id;});}});}return ids;}};}
function tdRunAssert(A,W,locals){var v=A.ex.map(function(e){return tdEval(e,W,locals,A.i);});if(v.some(function(x){return x.unk;})){return {unk:true};}
  var n=A.c.name,ok,why;
  if(n==='assertTrue'||n==='assertFalse'){if(v[0].t!=='bool'){return {unk:true};}ok=v[0].v===(n==='assertTrue');why='expected: <'+(n==='assertTrue')+'> but was: <'+v[0].v+'>';}
  else if(n==='assertNull'){ok=v[0].t==='null';why='expected: <null> but was: <'+tdShow(v[0])+'>';}
  else if(n==='assertNotNull'){ok=v[0].t!=='null';why='expected: not <null>';}
  else if(n==='assertEquals'){ok=tdEq(v[0],v[1]);why='expected: <'+tdShow(v[0])+'> but was: <'+tdShow(v[1])+'>';}
  else{ok=!tdEq(v[0],v[1]);why='expected: not equal but was: <'+tdShow(v[1])+'>';}
  if(A.msg){why=(/^"[^"]*"$/.test(A.msg)?A.msg.slice(1,-1):'your message')+' ==> '+why;}
  return {ok:ok,why:why,v:v};}
function tdRunTest(T,working){var W=tdWorld(T.acts,working),ev=T.asserts.map(function(a){return {k:'a',i:a.i,a:a};}).concat(T.acts.map(function(a){return {k:'d',i:a.i,d:a};})).sort(function(x,y){return x.i-y.i;}),log=[],res={ok:true,log:log,fails:[]};
  for(var k=0;k<ev.length;k++){var e=ev[k];
    if(e.k==='d'){log.push('  repo.deleteById('+e.d.id+'): '+(working?(e.d.id>=1&&e.d.id<=3?'customer '+e.d.id+' deleted':'no customer '+e.d.id+' to delete'):'nothing deleted'));continue;}
    var r=tdRunAssert(e.a,W,T.locals);if(r.unk){res.unk=e.a;return res;}
    log.push('  '+e.a.c.name+' on line '+e.a.line+': '+(r.ok?'passed':'failed'));
    if(!r.ok){res.ok=false;res.why=r.why;res.at=e.a;res.r=r;break;}}
  return res;}
function tdDelete(u,H){var T=tdTest(u,H),out=[],notes=[],done={act:false,assert:false};
  var w=tdRunTest(T,true),b=tdRunTest(T,false);
  out.push('seed: customers 1, 2 and 3');
  out.push('with the working deleteById:');w.log.forEach(function(l){out.push(l);});
  out.push('  deleteById_removesTheCustomer() '+(w.ok?'PASSED':'FAILED  '+w.why));
  out.push('');
  out.push('with a deleteById that deletes nothing:');b.log.forEach(function(l){out.push(l);});
  out.push('  deleteById_removesTheCustomer() '+(b.ok?'PASSED':'FAILED  '+b.why));
  var act2=T.acts.filter(function(a){return a.id===2;})[0];
  done.act=!!act2;
  done.assert=T.asserts.length>0&&w.ok&&!b.ok;
  if(!T.acts.length){notes.push('Nothing deletes customer 2 yet: call <code>deleteById</code> on <code>repo</code> with the id the comment names.');}
  else if(!act2){notes.push('Line '+T.acts[0].line+': the test deletes customer '+T.acts[0].id+', but the task is customer 2.');}
  if(!T.asserts.length){notes.push('There is no assertion yet, so the test passes whatever <code>deleteById</code> does. Assert that customer 2 can no longer be found.');}
  else if(!w.ok&&T.acts.length){var A=w.at,ex=A.ex,deleted=T.acts.filter(function(a){return a.i<A.i;}).map(function(a){return a.id;});
    var fb=/findById\((\d+)L?\)/.exec(ex.join(' '));
    if(A.c.name==='assertEquals'&&deleted.length&&/^3L?$/.test(ex[0])&&/findAll\(\)\.size\(\)$/.test(ex[1])){notes.push('Line '+A.line+': this fails even when delete works: the seed has 3 customers, and one is deleted before this line.');}
    else if(fb&&deleted.indexOf(+fb[1])<0&&deleted.length){notes.push('Line '+A.line+': this asserts about customer '+fb[1]+', which was never deleted, so it fails even with the working <code>deleteById</code>.');}
    else{notes.push('Line '+A.line+': this assertion fails even with the working <code>deleteById</code> ('+H.esc(w.why)+'), so the expectation is wrong. Work out what the seed holds at this line.');}}
  else if(b.ok){var nn=T.asserts.filter(function(a){return a.c.name==='assertNotNull'||a.c.name==='assertNull';})[0];
    notes.push(nn&&/findById/.test(nn.ex[0])&&!/orElse/.test(nn.ex[0])?'Line '+nn.line+': <code>findById</code> returns an <code>Optional</code>, and an <code>Optional</code> is never null, even when it is empty. So this assertion passes whether or not the delete worked, and proves nothing.':'Your assertions pass with the broken <code>deleteById</code> too, so the test proves nothing. Assert something that is true only once customer 2 is gone.');}
  if(done.act&&done.assert){var rev=T.asserts.filter(function(a){return a.c.name==='assertEquals'&&!/^(\d+L?|Optional\.empty\(\)|null|true|false)$/.test(a.ex[0])&&/^(\d+L?|Optional\.empty\(\)|null)$/.test(a.ex[1]);})[0];
    if(rev){notes.push('Tip: <code>assertEquals</code> takes the expected value first. Line '+rev.line+' passes either way round, but with the expected value first a failure message reads the right way round.');}}
  return {done:done,notes:notes,near:(done.act?1:0)+(done.assert?1:0)===1&&notes.length===1,out:out};}

var TOPIC={
predict:{correct:'b',
 why:{a:'<code>findAll</code> counts every row, including the three that were already there.',
  b:'3 existing rows plus the saved one is 4, so the assertion fails.',
  c:'the test connects through JDBC like any other Java code.',
  d:'JUnit does not undo database changes; the new row stays in your development data.'}},
mcq:{
 3:{A:{correct:'c',
   why:{a:'psql shows city Leeds stored in the city column, so the INSERT was right. The wrong value appears when the row is read back.',
    b:'The stored row says Leeds, so Leeds is the right expectation.',
    c:'the data is stored correctly, so the row mapping reads the name into the city.'},
   hint:'Compare the actual value with the stored data: stored right but read wrong points at the mapping; no rows at all points at the WHERE value.'},
  B:{correct:'a',
   why:{a:'the setter binds the literal text "city" instead of the city variable.',
    b:'The seed has two Leeds rows, and the test in the first question read one of them back, so the data is there.',
    c:'Mapping cannot turn rows into no rows: the query matched nothing. Look at the value bound to the ?.'}}},
},
tasks:{
 2:{prompt:'step',plain:true,
  init:function(){return {at:0};},
  render:function(t,esc){var D=['not created','created, empty','schema applied, no rows','schema and 3 seed rows','tests ran; connections open','connections closed','dropped'];
   return '<table class="mtable"><caption class="vh">The test database so far</caption><tbody><tr><th scope="row">Test database</th><td>'+esc('shop_test_7f3a: '+D[t.at])+'</td></tr><tr><th scope="row">Lifecycle steps done</th><td>'+t.at+' of 6</td></tr></tbody></table>';},
  stmts:(function(){var N=['CREATE DATABASE shop_test_7f3a','Apply schema.sql','Insert the seed rows','Run the tests','Close connections','DROP DATABASE shop_test_7f3a'],keys=['create','schema','seed','tests','close','drop'],out={};
   keys.forEach(function(key,k){out[key]={sql:N[k],run:function(t){var lines,note;
     if(t.at>=6){return {out:[['o','(nothing to do)']],note:'The lifecycle is complete; the test database is gone.'};}
     if(k<t.at){return {out:[['o','already done']],note:N[k]+': already done.'};}
     if(k===t.at){t.at++;return {out:[['o','ok']],note:N[k]+': done.'+(t.at===6?' The test database is gone; the next run starts fresh.':'')};}
     if(k>=4&&t.at<4){return {out:[['o','(not run)']],note:'The tests have not run yet, so there is nothing to clean up. Run the tests first.'};}
     if(t.at===0){lines=['FATAL:  database "shop_test_7f3a" does not exist'];note='The database must exist first. Create it.';}
     else if(t.at===1){lines=['ERROR:  relation "customers" does not exist'];note='The table is not there yet. Apply schema.sql first.';}
     else if(t.at===2){if(k===3){lines=['findAll_returnsTheSeed() FAILED  expected: <3> but was: <0>'];note='The tests ran on empty tables. Insert the seed rows first.';}else{lines=['(not run)'];note='Insert the seed rows and run the tests first.';}}
     else{lines=['ERROR:  database "shop_test_7f3a" is being accessed by other users','DETAIL:  There is 1 other session using the database.'];note='A connection is still open. Close connections first.';}
     return {out:lines.map(function(x){return [/^(FATAL|ERROR|DETAIL)|FAILED/.test(x)?'e':'o',x];}),note:note};}};});
   return out;})(),
  goals:function(t){return {setup:t.at>=4,teardown:t.at>=6};}}},
code:{
 4:{file:'CustomerRepositoryTest.java',method:'deleteById_removesTheCustomer',goals:['act','assert'],language:'Java with JUnit',
  starter:'@Test\nvoid deleteById_removesTheCustomer() {\n    // The seed holds customers 1, 2 and 3.\n    // TODO: delete customer 2 through repo\n\n    // TODO: assert that customer 2 can no longer be found\n\n}\n',
  starterNote:'That is still the starting code, which tests nothing yet. Make the changes the two TODO comments ask for, then press <em>Run</em>.',
  fallback:'Delete customer 2 through repo, then assert something that is true only once customer 2 is gone.',
  limits:function(u,H){var T=tdTest(u,H);if(T.lim.length){return T.lim;}
    var bad=[tdRunTest(T,true),tdRunTest(T,false)].filter(function(r){return r.unk;})[0];
    if(bad){return [{line:bad.unk.line,msg:TD_LIM_ASSERT}];}
    return [];},
  check:function(u,H){return tdDelete(u,H);}}}
};
