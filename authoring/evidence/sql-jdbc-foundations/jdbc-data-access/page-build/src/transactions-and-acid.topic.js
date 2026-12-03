/* transactions-and-acid page data: the guess, the two-session timeline and two Java editors.
   The editors replay the method's connection calls in source order, once where the second change fails its CHECK and
   once where both succeed, following try, catch and finally. Conditions (if) are not evaluated: every call in a
   reached block runs, except a throw under if/while/for outside a catch (a guard, not taken). Simulated: no Java, driver or server runs on this page. */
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
/* Shared check for both editors: cfg gives the scenario, the labels and the expected data. */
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
var TX_ACC={A:100,B:20};
function txShowAcc(d){return 'A '+d.A+' · B '+d.B;}
var TX_X3={init:TX_ACC,want:{A:50,B:70},callFail:'transfer(conn, A, B, 150)',callOk:'transfer(conn, A, B, 50)',show:txShowAcc,
  same:function(a,b){return a.A===b.A&&a.B===b.B;},halfText:'A 100 · B 170, so 150 appeared from nowhere.',
  visible:'session 2 now reads A 50 · B 70: it sees only committed data, and both changes are committed',
  sc:function(fail){var amt=fail?150:50;return {fail:fail,role:function(sql){return /balance\s*-/.test(sql)?'debit':(/balance\s*\+/.test(sql)?'credit':'other');},
    apply:function(role,d){if(role==='credit'){return {ok:true,line:'credit: UPDATE accounts ... B + '+amt+': 1 row',fx:function(x){x.B+=amt;}};}
      if(role==='debit'){if(d.A-amt<0){return {ok:false,line:'debit:  ERROR: … violates check constraint "accounts_balance_check"  (consistency: the CHECK refuses a negative balance)',err:'SQLException: ERROR: … violates check constraint "accounts_balance_check"'};}
        return {ok:true,line:'debit:  UPDATE accounts ... A - '+amt+': 1 row',fx:function(x){x.A-=amt;}};}
      return {ok:true,line:'UPDATE: 1 row',fx:function(){}};}};}};
var TX_X4={init:{s101:3,s104:0,e101:0,e104:0},want:{s101:2,s104:0,e101:1,e104:0},callFail:'enroll(conn, 5, 104)',callOk:'enroll(conn, 5, 101)',
  show:function(d){return 'course 101: '+d.s101+' seats left, '+d.e101+' new enrollment'+(d.e101===1?'':'s')+' · course 104: '+d.s104+' seats left, '+d.e104+' new enrollment'+(d.e104===1?'':'s');},
  same:function(a,b){return a.s101===b.s101&&a.s104===b.s104&&a.e101===b.e101&&a.e104===b.e104;},halfText:'student 5 is enrolled in course 104, but no seat was taken.',
  visible:'session 2 now reads the enrollment and seats_left 2: it sees only committed data, and both changes are committed',
  sc:function(fail){var cid=fail?'104':'101';return {fail:fail,role:function(sql){return /TAKE|seats_left/i.test(sql)?'take':(/ADD|enrollments/i.test(sql)?'add':'other');},
    apply:function(role,d){if(role==='add'){return {ok:true,line:'add:  INSERT INTO enrollments (5, '+cid+'): 1 row',fx:function(x){x['e'+cid]++;}};}
      if(role==='take'){if(d['s'+cid]-1<0){return {ok:false,line:'take: ERROR: … violates check constraint "courses_seats_left_check"  (consistency: the CHECK refuses a negative seat count)',err:'SQLException: ERROR: … violates check constraint "courses_seats_left_check"'};}
        return {ok:true,line:'take: UPDATE courses SET seats_left = seats_left - 1 (course '+cid+'): 1 row',fx:function(x){x['s'+cid]--;}};}
      return {ok:true,line:'UPDATE: 1 row',fx:function(){}};}};}};
var TOPIC={
predict:{correct:'c',
 why:{a:'with auto-commit on, the credit was committed before the debit ran, so there is nothing left to undo.',
  b:'the <code>CHECK</code> rejects A going below zero, so the debit is not applied.',
  c:'the credit committed on its own; the debit failed and changed nothing. Two changes that must happen together need one transaction, which this topic builds.',
  d:'the credit ran first and committed; the debit failed.'}},
tasks:{
 2:{prompt:'run',plain:true,
  init:function(){return {last:null,seen:{}};},
  render:function(t,esc){var l=t.last;return '<table class="mtable"><caption class="vh">Balances and what session 2 reads</caption><tbody><tr><th scope="row">Committed balances</th><td>'+esc(l?l[0]:'A 100 · B 20')+'</td></tr><tr><th scope="row">Session 2 reads</th><td>'+esc(l?l[1]:'Not read yet.')+'</td></tr></tbody></table>';},
  stmts:(function(){var M={
   auto:['Auto-commit: move 150','A 100 · B 170','A 100 · B 170',['credit B +150: committed at once (auto-commit)','debit A -150: ERROR: violates check constraint "accounts_balance_check"','nothing undoes the credit: 150 appeared from nowhere'],'Half a transfer was saved: B gained 150 and A lost nothing. Atomicity was missing.'],
   rb:['Transaction: move 150, then rollback','A 100 · B 20','A 100 · B 20',['setAutoCommit(false): transaction begins','credit B +150: done, not committed','debit A -150: ERROR: violates check constraint "accounts_balance_check"','rollback(): the credit is undone'],'The rollback undid the credit too: both balances are back where they started. That is atomicity.'],
   iso:['Transaction: move 50, session 2 reads before commit','A 100 · B 20','A 100 · B 20 (old values)',['setAutoCommit(false): transaction begins','credit B +50, debit A -50: done, not committed','session 2 SELECT: sees only committed data'],'Session 2 still sees A 100 and B 20: the open transaction is invisible until it commits. That is isolation.'],
   commit:['Transaction: move 50, commit, session 2 reads','A 50 · B 70','A 50 · B 70',['setAutoCommit(false): transaction begins','credit B +50, debit A -50: done','commit(): both changes saved together','session 2 SELECT: sees the new balances'],'After commit(), session 2 sees both changes at once.']},out={};
   Object.keys(M).forEach(function(k){var m=M[k];out[k]={sql:m[0],run:function(t,sec){var need=k==='iso'||k==='commit',pv=null,pk=k==='iso'?'old':'new',pre='';
     if(need){var pe=sec&&sec.querySelector('input[name=s2p]:checked');if(!pe){return {out:[['o','(not run: choose what session 2 will read first)']],note:'First choose what session 2 will read, then run this scenario.'};}pv=pe.value;
      pre=pv===pk?'<strong>Prediction matched.</strong> ':'<strong>Prediction missed:</strong> you predicted the '+pv+' balances, but session 2 reads the '+pk+' ones. Change your choice and run it again. ';}
     t.last=[m[1],m[2]];if(k==='auto'){t.seen.half=1;}if(k==='rb'){t.seen.undo=1;}if(k==='iso'&&pv===pk){t.seen.before=1;}if(k==='commit'&&pv===pk){t.seen.after=1;}
     return {out:m[3].map(function(x){return [/ERROR/.test(x)?'e':'o',x];}),note:pre+m[4]};}};});return out;})(),
  goals:function(t){return {half:!!t.seen.half,undo:!!t.seen.undo,before:!!t.seen.before,after:!!t.seen.after};}}},
code:{
 3:{file:'TransferService.java',method:'transfer',goals:['off','commit','rollback'],language:'Java with pgJDBC',
  starter:'void transfer(Connection conn, long from, long to, int amount)\n        throws SQLException {\n    // TODO: turn auto-commit off before the first change\n\n    try (PreparedStatement credit = conn.prepareStatement(\n             "UPDATE accounts SET balance = balance + ? WHERE id = ?");\n         PreparedStatement debit = conn.prepareStatement(\n             "UPDATE accounts SET balance = balance - ? WHERE id = ?")) {\n        credit.setInt(1, amount);\n        credit.setLong(2, to);\n        debit.setInt(1, amount);\n        debit.setLong(2, from);\n        credit.executeUpdate();\n        debit.executeUpdate();\n        // TODO: commit both changes together here\n\n    // TODO: catch SQLException after this brace: roll back, rethrow\n    }\n}\n',
  starterNote:'That is still the starting code, which runs each update under auto-commit. Make the changes the three TODO comments ask for, then press <em>Run</em>.',
  fallback:'Turn auto-commit off before the first update, commit after the second, and catch SQLException after the try to roll back and rethrow.',
  limits:txLimits,
  check:function(u,H){return txCheck(u,H,TX_X3);}},
 4:{file:'EnrollmentService.java',method:'enroll',goals:['off','commit','rollback'],language:'Java with pgJDBC',
  starter:'void enroll(Connection conn, long studentId, long courseId)\n        throws SQLException {\n    // TODO: turn auto-commit off before the first change\n\n    try (PreparedStatement add = conn.prepareStatement(ADD);\n         PreparedStatement take = conn.prepareStatement(TAKE)) {\n        add.setLong(1, studentId);\n        add.setLong(2, courseId);\n        take.setLong(1, courseId);\n        add.executeUpdate();\n        take.executeUpdate();\n        // TODO: commit both changes together here\n\n    // TODO: catch SQLException after this brace: roll back, rethrow\n    }\n}\n',
  starterNote:'That is still the starting code, which saves each change on its own. Make the changes the three TODO comments ask for, then press <em>Run</em>.',
  fallback:'Turn auto-commit off before the first change, commit after the second, and catch SQLException after the try to roll back and rethrow.',
  limits:txLimits,
  check:function(u,H){return txCheck(u,H,TX_X4);}}}
};
