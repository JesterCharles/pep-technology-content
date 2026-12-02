/* jdbc-review page data: main's close-order guess, main's two multiple-choice checks (with their retry forms), main's
   injection explorer as a live preview, and one Java editor for the final activity.
   The editor replays the method's connection calls in source order (txRun, lifted unchanged from jdbc-data-access's
   transactions-and-acid page data), once where the points UPDATE fails its CHECK and once where both changes succeed,
   following try, catch and finally. Simulated: no Java, driver or server runs on this page. */
var TX_AUTO_ON='SQLException: Cannot commit when autoCommit is enabled.';
var TX_RB_ON='SQLException: Cannot rollback when autoCommit is enabled.';
/* Exception types a catch clause can name; checked SQL errors are SQLException. */
function txMatch(types,exc){return types.some(function(t){t=t.replace(/^java\.(sql|lang)\./,'');return t===exc||t==='Exception'||t==='Throwable'||(t==='RuntimeException'&&exc!=='SQLException');});}
/* sc: {fail:bool, roleOf(name)->role, apply(role, state)->{ok, line, err}, show(state)}; returns the run's facts. */
function txRun(u,H,sc,init){
  var pcs=H.calls(u,'prepareStatement'),conn=pcs.length?pcs[0].recv:null,stmts=H.roles(u,'prepareStatement'),roleOf={};
  stmts.forEach(function(s){var d=u.defs.filter(function(x){return x.name===s;})[0],pc=d?pcs.filter(function(c){return c.i>=d.a&&c.i<d.b;})[0]:null,v=pc&&pc.args[0]?H.render(H.value(u,pc.args[0][0],pc.args[0][1]),{},{}):'';roleOf[s]=sc.role(v);});
  var st={data:JSON.parse(JSON.stringify(init)),pending:[],auto:true,open:false,aborted:false},F={log:[],updates:[],commits:[],rolledBack:false,rbIn:null,escaped:null,autoAtFirst:null,committedBy:null};
  var catchBodies=[];u.tries.forEach(function(T){T.catches.forEach(function(c){catchBodies.push(c.body);});});
  var evs=[];
  u.calls.forEach(function(c){
    if(c.recv===conn&&/^(setAutoCommit|commit|rollback)$/.test(c.name)){evs.push({i:c.i,k:c.name,c:c});}
    else if(stmts.indexOf(c.recv)>=0&&/^(executeUpdate|execute|executeLargeUpdate)$/.test(c.name)){evs.push({i:c.i,k:'update',c:c,role:roleOf[c.recv]});}});
  /* A throw under if/while/for outside any catch is a guard: both runs use valid inputs and one-row updates, so it is not taken. */
  u.throws_.forEach(function(t){var guarded=u.ctl.some(function(C){return C.body&&t.i>=C.body[0]&&t.i<C.body[1];})&&!catchBodies.some(function(cb){return H.inside(t.i,cb);});if(!guarded){evs.push({i:t.i,k:'throw',t:t});}});
  evs.sort(function(a,b){return a.i-b.i;});
  function commitPending(){st.pending.forEach(function(p){p(st.data);});st.pending=[];st.open=false;}
  function exec(e,cvars){var c=e.c;
    if(e.k==='setAutoCommit'){var v=H.argText(u,c.args[0]).trim();var on=v!=='false';
      if(!on){if(st.auto){st.auto=false;F.log.push('setAutoCommit(false): auto-commit off; the next change starts a transaction');}return null;}
      if(!st.auto){st.auto=true;if(st.open){if(st.aborted){st.pending=[];st.open=false;st.aborted=false;F.unsure=true;F.log.push('setAutoCommit('+v+'): ends the transaction; it had failed, so nothing is saved');}
        else{commitPending();F.committedBy='setAutoCommit';F.log.push('setAutoCommit('+v+'): commits the open transaction at once');}}else{F.log.push('setAutoCommit('+v+'): auto-commit back on');}}
      return null;}
    if(e.k==='commit'){if(st.auto){F.log.push('commit() -> '+TX_AUTO_ON);return {type:'SQLException',msg:TX_AUTO_ON};}
      if(st.aborted){st.pending=[];st.open=false;st.aborted=false;F.log.push('commit(): the transaction had failed, so nothing is saved');return null;}
      var had=st.pending.length;commitPending();F.commits.push(e.i);if(had){F.committedBy=F.committedBy||'commit';}F.log.push('commit(): '+(had?'saved '+(had===2?'both changes together':'1 change'):'nothing to save'));return null;}
    if(e.k==='rollback'){if(st.auto){F.log.push('rollback() -> '+TX_RB_ON);return {type:'SQLException',msg:TX_RB_ON};}
      var n=st.pending.length;st.pending=[];st.open=false;st.aborted=false;if(n||F.failed){F.rolledBack=true;F.rbIn=H.handlerOf(u,e.i)?'catch':(H.finOf(u,e.i)?'finally':'body');}
      F.log.push('rollback(): '+(n?'undoes the '+(n===2?'two changes':'change')+' not yet committed':'nothing left to undo'));return null;}
    if(e.k==='update'){if(st.auto&&F.autoAtFirst===null){F.autoAtFirst=true;}if(!st.auto&&F.autoAtFirst===null){F.autoAtFirst=false;}
      var r=sc.apply(e.role,st.data,sc.fail);F.updates.push(e.i);
      if(!r.ok){F.failed=true;F.log.push(r.line);if(!st.auto){st.open=true;st.aborted=true;}return {type:'SQLException',msg:r.err};}
      if(st.auto){r.fx(st.data);F.log.push(r.line+'  (committed at once: auto-commit)');}else{st.pending.push(r.fx);st.open=true;F.log.push(r.line+'  (not committed yet)');}
      return null;}
    if(e.k==='throw'){var t=e.t,a=t.a,b=t.b,tok=u.toks[a];
      if(b-a===1&&tok.t==='id'&&cvars[tok.v]){return cvars[tok.v];}
      if(tok.v==='new'&&u.toks[a+1]){var ty=u.toks[a+1].v;return {type:ty,msg:ty,wrap:true};}
      return {type:'Exception',msg:'an exception'};}
    return null;}
  /* Runs the events inside (a,b), skipping catch bodies nested in that range; an escaping exception is returned. */
  function runRange(a,b,cvars){
    var list=evs.filter(function(e){return e.i>a&&e.i<b&&!catchBodies.some(function(cb){return cb[0]>a&&cb[1]<b&&H.inside(e.i,cb);});});
    var k=0;
    while(k<list.length){var e=list[k],exc=exec(e,cvars);if(!exc){k++;continue;}
      var p=e.i,resume=null;
      for(;;){var T=null;u.tries.forEach(function(x){if(x.i>a&&x.end<=b+1&&H.inside(p,x.body)&&(!T||x.body[0]>T.body[0])){T=x;}});
        if(!T){return {exc:exc};}
        var c=T.catches.filter(function(cc){return txMatch(cc.types,exc.type);})[0];
        if(c){var cv={};Object.keys(cvars).forEach(function(z){cv[z]=cvars[z];});cv[c.name]=exc;var r=runRange(c.body[0],c.body[1],cv);
          if(!r.exc){resume=c.body[1];break;}
          exc=r.exc;}
        if(T.fin){var rf=runRange(T.fin[0],T.fin[1],cvars);if(rf.exc){exc=rf.exc;}}
        p=T.i;}
      k=-1;for(var q=0;q<list.length;q++){if(list[q].i>resume){k=q;break;}}if(k<0){break;}}
    return {};}
  var res=runRange(u.range[0],u.range[1],{});
  if(res.exc){F.escaped=res.exc;F.log.push(F.unsure?'the method ends with an exception (which one reaches the caller here, the original or one from setAutoCommit, needs a real run)':'the method ends with an exception: '+(res.exc.wrap?res.exc.type:res.exc.msg));}
  if(st.open){F.left=true;F.log.push(st.aborted?'the failed transaction is still open on conn; nothing in it is committed':'the transaction is still open on conn; nothing in it is committed');}
  F.data=st.data;F.conn=conn;F.roles=roleOf;return F;}
function txLimits(u,H){var out=[];if(!H.calls(u,'prepareStatement').length){out.push({line:1,msg:'This practice editor follows the two prepareStatement statements in the starting code. Keep them in the try header.'});}
  return out;}
/* The check: cfg gives the scenario, the labels and the expected data. */
function txCheck(u,H,X){var fail=txRun(u,H,X.sc(true),X.init),ok=txRun(u,H,X.sc(false),X.init),out=[],notes=[],done={};
  out.push(X.callFail+'   committed before: '+X.show(X.init));fail.log.forEach(function(l){out.push('  '+l);});out.push('  committed after: '+X.show(fail.data));
  var none=X.same(fail.data,X.init),half=!none;
  if(none&&fail.rolledBack){out.push('  atomicity: neither change was kept');}
  out.push('');
  out.push(X.callOk+'   committed before: '+X.show(X.init));ok.log.forEach(function(l){out.push('  '+l);});out.push('  committed after: '+X.show(ok.data));
  var saved=X.same(ok.data,X.want);if(saved&&!ok.escaped){out.push('  '+X.visible);}
  var lastU=ok.updates.length?ok.updates[ok.updates.length-1]:-1;
  done.off=fail.autoAtFirst===false&&ok.autoAtFirst===false;
  done.commit=done.off&&saved&&!ok.escaped&&ok.committedBy==='commit'&&ok.commits.some(function(i){return i>lastU;})&&!half;
  done.rollback=done.off&&none&&fail.rolledBack&&!!fail.escaped;
  if(!done.off){notes.push(fail.autoAtFirst===true&&u.calls.some(function(c){return c.recv===fail.conn&&c.name==='setAutoCommit'&&H.argText(u,c.args[0]).trim()==='false';})?
    '<code>setAutoCommit(false)</code> runs after the first change was already saved: '+X.halfText+' Move it before the first <code>executeUpdate</code>.':
    'Auto-commit is still on, so the first change was saved the moment it ran and the failing one could not take it back: '+X.halfText+' Turn auto-commit off on <code>conn</code> before the first change.');}
  else{
    if(!done.commit){
      if(half&&ok.commits.length){notes.push('<code>commit()</code> runs between the two changes, so the first one is saved before the second can fail: '+X.halfText+' Commit once, after the last change.');}
      else if(ok.committedBy==='setAutoCommit'){notes.push('<code>setAutoCommit(true)</code> commits the open transaction at once, so the <code>commit()</code> after it throws <em>Cannot commit when autoCommit is enabled</em>. Restore auto-commit only after <code>commit()</code> and <code>rollback()</code>, for example in a <code>finally</code>.');}
      else if(!ok.commits.length){notes.push('Nothing commits: in the run where both changes work, they stay in an open transaction and are never saved. Call <code>commit()</code> on <code>conn</code> after the last change.');}
      else{notes.push('Commit both changes together, after the last <code>executeUpdate</code>.');}}
    if(!done.rollback&&!half){
      if(fail.rolledBack&&!fail.escaped){notes.push('The failure is rolled back, but the method then returns normally, so the caller thinks it worked. Rethrow the exception after <code>rollback()</code>, or wrap it in a new exception that keeps it as the cause.');}
      else if(!fail.rolledBack&&/ends the transaction/.test(fail.log.join(' '))){notes.push('Nothing calls <code>rollback()</code>: the <code>finally</code> that restores auto-commit ends the failed transaction, so nothing is saved, but the page\'s pattern rolls back in the <code>catch</code> on purpose. Catch <code>SQLException</code>, call <code>rollback()</code>, then rethrow.');}
      else if(!fail.rolledBack&&fail.escaped){notes.push('Nothing rolls back: the exception leaves the method with the failed transaction still open on <code>conn</code>. Catch <code>SQLException</code> after the <code>try</code>, call <code>rollback()</code>, then rethrow.');}
      else if(!fail.rolledBack){notes.push('The failure is caught but never rolled back. Call <code>rollback()</code> in the <code>catch</code>, then rethrow.');}}}
  if(done.off&&done.commit&&done.rollback){
    if(fail.rbIn==='finally'){notes.push('Your rollback sits in a <code>finally</code>: after a commit there is nothing left to undo, so it works here. The usual pattern rolls back in the <code>catch</code>, where only a failure reaches it.');}
    if(fail.escaped&&fail.escaped.wrap&&!u.throws_.some(function(t){return /\b\w+\s*\)\s*$/.test(H.text(u,t.a,t.b))&&u.tries.some(function(T){return T.catches.some(function(c){return new RegExp('[(,]\\s*'+c.name+'\\s*\\)\\s*$').test(H.text(u,t.a,t.b));});});})){notes.push('Tip: pass the caught exception into the new one as its cause, so the caller keeps the original error and its stack trace.');}}
  return {done:done,notes:notes,near:Object.keys(done).filter(function(k){return done[k];}).length===2&&notes.length===1,out:out};}
/* redeemReward: issue a voucher, then take 100 points. Customer 1 has 250 points; customer 2 has 40, so the CHECK refuses. */
function rwShow(d){return 'customer 1: '+d.p1+' points, '+d.v1+' voucher'+(d.v1===1?'':'s')+' · customer 2: '+d.p2+' points, '+d.v2+' voucher'+(d.v2===1?'':'s');}
var RW_X5={init:{p1:250,p2:40,v1:0,v2:0},want:{p1:150,p2:40,v1:1,v2:0},callFail:'redeemReward(conn, 2)',callOk:'redeemReward(conn, 1)',show:rwShow,
  same:function(a,b){return a.p1===b.p1&&a.p2===b.p2&&a.v1===b.v1&&a.v2===b.v2;},halfText:'customer 2 got a voucher, but no points were taken.',
  visible:'other sessions now see the voucher and the 150 points together: both changes are committed',
  sc:function(fail){var cid=fail?2:1;return {fail:fail,role:function(sql){return /vouchers/i.test(sql)?'issue':(/points/i.test(sql)?'spend':'other');},
    apply:function(role,d){if(role==='issue'){return {ok:true,line:'issue: INSERT INTO vouchers (customer '+cid+'): 1 row',fx:function(x){x['v'+cid]++;}};}
      if(role==='spend'){if(d['p'+cid]-100<0){return {ok:false,line:'spend: ERROR: new row for relation "customers" violates check constraint "customers_points_check"  (the CHECK refuses negative points)',err:'SQLException: ERROR: new row for relation "customers" violates check constraint "customers_points_check"'};}
        return {ok:true,line:'spend: UPDATE customers SET points = points - 100 (customer '+cid+'): 1 row',fx:function(x){x['p'+cid]-=100;}};}
      return {ok:true,line:'UPDATE: 1 row',fx:function(){}};}};}};
/* The injection explorer (main's): builds the two SQL texts from the typed value; it runs no SQL. */
var INJ_PREFIX="SELECT id, name FROM customers WHERE city = '",INJ_PREPARED='SELECT id, name FROM customers WHERE city = ?',INJ_CRAFTED="x' OR '1'='1";
var TOPIC={
predict:{correct:'a',
 why:{a:'try-with-resources closes every declared resource when its block ends, in the opposite order of creation, even when an exception is thrown: first <code>rs</code> as the inner block ends, then <code>ps</code>, then <code>conn</code>.',
  b:'that is the order they were opened. Closing runs the other way, so nothing is closed under an object still using it.',
  c:'try-with-resources closes every resource declared in its header, not just one.',
  d:'closing happens as soon as the block ends; waiting for garbage collection is what try-with-resources avoids.'}},
mcq:{
 2:{A:{correct:'b',
   why:{a:'<code>prepareStatement</code> is a method of <code>Connection</code>, so the connection must exist first.',
    b:'each object comes from the previous one, and <code>next()</code> moves to a row before the getters read it.',
    c:'every <code>?</code> needs a value before <code>executeQuery</code> runs.',
    d:'the cursor starts before the first row, so a getter before <code>next()</code> has no row to read.'},
   hint:'Ask which object each method belongs to: a step can only run once the object it is called on exists, and a getter needs a current row.'},
  B:{correct:'b',
   why:{a:'closing the result set would make reading impossible.',
    b:'<code>next()</code> moves the cursor onto the first row and returns <code>true</code> when there is one.',
    c:'<code>executeUpdate</code> is for statements that change rows; a <code>SELECT</code> needs <code>executeQuery</code>.',
    d:'reading does not need a commit; the problem is the cursor position.'}}},
 4:{A:{correct:'c',
   why:{a:'the value is kept exactly, quotes included; O\'Fallon stays O\'Fallon.',
    b:'the driver does not inspect values for SQL words; any text is allowed as data.',
    c:'the SQL text is fixed first, and each bound value is only ever data, so it cannot add conditions or end a string.',
    d:'speed has nothing to do with safety; separating text and values does.'},
   hint:'Ask what reaches the database: the SQL text with its placeholders, and each value on its own.'},
  B:{correct:'b',
   why:{a:'a <code>?</code> placeholder bound with <code>setString</code> is safe.',
    b:'preparing does not help when the value is already part of the SQL text: the city is concatenated in before preparing, so it can still change the query.',
    c:'a <code>?</code> bound with <code>setInt</code> is safe.',
    d:'with no user input in the text, there is nothing to inject.'}}}},
tasks:{
 3:{live:true,
  preview:function(v,esc){var q=v.indexOf("'")>=0,crafted=v===INJ_CRAFTED,doubled=/^[^']*(?:''[^']*)+$/.test(v);
   var note=crafted?'In this task example, the first quote closes the city literal and the added OR condition makes the WHERE clause true for every row.':doubled?'Each doubled quote is SQL escaping inside one string literal; it represents a quote character in the city and does not add a condition.':q?'A quote can close the city literal, making later text part of the SQL. PostgreSQL might reject that text or run a query with changed meaning; this bounded explorer does not classify other inputs.':'No quote in the value, so the city stays inside one string literal.';
   return '<div class="pep-list"><h4>Concatenated SQL text</h4><pre class="code">'+esc(INJ_PREFIX+v+"'")+'</pre><p class="sub">'+note+'</p></div>'+
    '<div class="pep-list"><h4>Prepared SQL text and parameter</h4><pre class="code">'+esc(INJ_PREPARED+'\nparameter 1 = '+JSON.stringify(v))+'</pre><p class="sub">The SQL text never changes; the typed text is bound as one string value.</p></div>';},
  check:function(v){var crafted=v===INJ_CRAFTED,q=v.indexOf("'")>=0;
   return {g:{crafted:crafted},note:crafted?'The task example adds an OR condition to the concatenated SQL, while the prepared SQL stays fixed and binds the whole value as parameter 1.':(q?'Compare the two forms, then use the exact crafted value shown in the task to inspect its added condition.':'Both queries ask for the same city. Now use the exact crafted value shown in the task.')};}}},
code:{
 5:{file:'RewardService.java',method:'redeemReward',goals:['off','commit','rollback'],language:'Java with pgJDBC',
  starter:'void redeemReward(Connection conn, long customerId)\n        throws SQLException {\n    // TODO: turn auto-commit off before the first change\n\n    try (PreparedStatement issue = conn.prepareStatement(\n             "INSERT INTO vouchers (customer_id, amount) VALUES (?, 10)");\n         PreparedStatement spend = conn.prepareStatement(\n             "UPDATE customers SET points = points - 100 WHERE id = ?")) {\n        issue.setLong(1, customerId);\n        spend.setLong(1, customerId);\n        issue.executeUpdate();\n        spend.executeUpdate();\n        // TODO: commit both changes together here\n\n    // TODO: catch SQLException after this brace: roll back, rethrow\n    }\n}\n',
  starterNote:'That is still the starting code, which saves each change on its own. Make the changes the three TODO comments ask for, then press <em>Run</em>.',
  fallback:'Turn auto-commit off before the first change, commit both changes after the second, and catch SQLException after the try to roll back and rethrow.',
  limits:txLimits,
  check:function(u,H){return txCheck(u,H,RW_X5);}}}
};
