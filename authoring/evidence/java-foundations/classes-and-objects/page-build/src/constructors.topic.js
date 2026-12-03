/* follow-up F1 (COS-R5-CTR-02): the field is set from the parameter itself, also written `(seat)`, `1 * seat` or `seat + 0`,
   which give the same value; follow-up F2: also `((seat))` and a cast to the field's own type, `(int) seat` */
function ctrStore(b,J,f){var v=J.vals(b),ID=[[f],[f,'*','1'],['1','*',f],[f,'+','0'],['0','+',f],[f,'-','0'],[f,'/','1']];
  for(var k=0;k+3<v.length;k++){if(v[k]!=='this'||v[k+1]!=='.'||v[k+2]!==f||v[k+3]!=='='||v[k-1]==='.')continue;var e=k+4;while(e<v.length&&v[e]!==';')e++;var x=v.slice(k+4,e);
    for(var ch=true;ch;){ch=false;if(x.length>2&&x[0]==='('&&x[x.length-1]===')'){var dd=0,c0=-1;for(var q=0;q<x.length;q++){if(x[q]==='(')dd++;else if(x[q]===')'){dd--;if(!dd){c0=q;break;}}}if(c0===x.length-1){x=x.slice(1,-1);ch=true;continue;}}
      if(x.length>3&&x[0]==='('&&x[2]===')'&&x[1]===(f==='seat'?'int':'String')){x=x.slice(3);ch=true;}}if(ID.some(function(q){return q.join(' ')===x.join(' ');}))return true;}
  return false;}
/* follow-up F1 (COS-R5-CTR-01): the last write wins. A later statement of the constructor body that writes the field again
   (`this.seat = seat; this.seat = 0;`) replaces the parameter's value, so it fails. A write inside an if is not judged. */
function ctrLast(b,J,f){var OPS=['=','+=','-=','*=','/=','%=','++','--'],last=null;J.top(b).forEach(function(st){if(st.kind!=='stmt')return;var w=J.vals(st.toks);if((w[0]==='this'&&w[1]==='.'&&w[2]===f&&OPS.indexOf(w[3])>=0)||((w[0]==='++'||w[0]==='--')&&w[1]==='this'&&w[2]==='.'&&w[3]===f))last=st.toks;});
  return !last||ctrStore(last,J,f)?null:'`this.'+f+'` is written again after it is set from the parameter, and the last write wins, so the value passed in is lost. Set `this.'+f+'` once, from `'+f+'`.';}
/* follow-up F2: the two-parameter constructor's body as the checks read it, with the statements of a same-type helper put in
   place (wipe();) read as that helper means them: a field the helper names without this. is the field, not the
   constructor's parameter of the same name. Returns {b: tokens, helper: the name of a put-in-place helper that writes a
   field, or null}. */
function ctrToks(c,t,J){var F=(t.fields||[]).map(function(x){return x.name;}),OPS=['=','+=','-=','*=','/=','%=','++','--'],out=[],helper=null;
  var hs=(t.methods||[]).filter(function(h){return h.body&&h.body.length;}).map(function(h){var at={},loc=[];h.body.forEach(function(o,k){at[o.p]=o.v;var pv=k?h.body[k-1].v:'',nx=h.body[k+1]?h.body[k+1].v:'';if(/^[A-Za-z_$][\w$]*$/.test(o.v)&&/^[A-Za-z_$][\w$>\]]*$/.test(pv)&&['return','new','throw','else'].indexOf(pv)<0&&['=',';',',',':'].indexOf(nx)>=0)loc.push(o.v);});
    return {h:h,a:h.body[0].p,z:h.body[h.body.length-1].p,at:at,loc:loc,ps:(h.params||[]).map(function(p){return p.name;})};});
  c.body.forEach(function(o,k){var H=null;for(var q=0;q<hs.length;q++){if(o.p>=hs[q].a&&o.p<=hs[q].z){H=hs[q];break;}}
    if(H){var pv=k?c.body[k-1].v:'',nx=c.body[k+1]?c.body[k+1].v:'';
      if(F.indexOf(o.v)>=0&&pv!=='.'&&H.at[o.p]===o.v&&H.loc.indexOf(o.v)<0&&H.ps.indexOf(o.v)<0){out.push({v:'this',p:o.p},{v:'.',p:o.p});pv='.';}
      if(F.indexOf(o.v)>=0&&pv==='.'&&(OPS.indexOf(nx)>=0||(k>2&&['++','--'].indexOf(c.body[k-3].v)>=0)))helper=helper||H.h.name;}
    out.push(o);});
  return {b:out,helper:helper};}
/* follow-up F2: forms whose result this checker does not settle, so a correct-looking store is accepted unchecked rather
   than ticked: a field written inside an if, a loop or a block (any statement that is not a plain top-level one), a field
   written by a helper of the class (wipe();), a call left in place to a helper that may write one, and a field stored
   through a ternary or toString(). Returns the description for the note ({store: true, why} for a store through ?: or
   toString(), which is accepted unchecked even when the store pattern does not match it), or null. */
function ctrUnsure(b,c,t,J,helper){var S=J.top(b),F=(t.fields||[]).map(function(x){return x.name;}),own=c.params.map(function(x){return x.name;}),OPS=['=','+=','-=','*=','/=','%=','++','--'];
  if(helper)return 'a field written by the helper `'+helper+'()`';
  for(var q=0;q<S.length;q++){var w=J.vals(S[q].toks);
    if(S[q].kind!=='stmt'||w[0]==='{'){for(var k=0;k<w.length;k++){var f=w[k]==='this'&&w[k+1]==='.'?w[k+2]:(w[k-1]!=='.'&&own.indexOf(w[k])<0?w[k]:null),at=w[k]==='this'?k+3:k+1;if(f&&F.indexOf(f)>=0&&(OPS.indexOf(w[at])>=0||w[k-1]==='++'||w[k-1]==='--'))return 'a field written inside an `if`, a loop or a block';}continue;}
    var h=w[0]==='this'&&w[1]==='.'?2:0;if(/^[A-Za-z_$][\w$]*$/.test(w[h]||'')&&w[h+1]==='('&&w[h]!=='this'&&w[h]!=='super')return 'a call to the helper `'+w[h]+'()`, which may change the fields';
    var f2=w[0]==='this'&&w[1]==='.'?w[2]:(own.indexOf(w[0])<0?w[0]:null),a2=w[0]==='this'?3:1;if(f2&&F.indexOf(f2)>=0&&w[a2]==='='&&(w.indexOf('?')>=0||w.indexOf('toString')>=0))return {store:true,why:'a field set through '+(w.indexOf('?')>=0?'a `?:` choice':'`toString()`')};}
  return null;}
/* follow-up F2: the body worked out (J.run) for new Ticket("Gig", 7) and new Ticket("Expo", 12): each field must end holding
   the value passed in. `seat = 0; this.seat = seat;` changes the parameter before it is stored and fails. Returns {ok},
   {bad: reason} or null when the body cannot be worked out. */
function ctrRun(b,c,J){var IN=[['Gig',7],['Expo',12]],own=c.params.map(function(x){return x.name;}),v=J.vals(b);if(own.length!==2)return null;
  var AS=/^([+\-*\/%]?=|\+\+|--)$/,re=function(p){return v.some(function(z,k){return z===p&&v[k-1]!=='.'&&(AS.test(v[k+1]||'')||v[k-1]==='++'||v[k-1]==='--');});};
  var nw=function(f){return v.filter(function(z,k){return z==='this'&&v[k+1]==='.'&&v[k+2]===f&&AS.test(v[k+3]||'');}).length;};
  var tip=function(f,p){return re(p)?' The parameter `'+p+'` is changed before it is stored: store it as it was passed in.':nw(f)>1?' A later write replaces the value passed in, and the last write wins: set `this.'+f+'` once, from `'+p+'`.':' Set `this.'+f+'` from the parameter `'+p+'`.';};
  var shown=function(x){return x&&typeof x==='object'?'"'+x.s+'"':String(x);};
  for(var n=0;n<IN.length;n++){var L={};L[own[0]]={s:IN[n][0]};L[own[1]]=IN[n][1];var o=J.run(b,{locals:L,fields:{event:null,seat:0}});if(!o)return null;
    var call='`new Ticket("'+IN[n][0]+'", '+IN[n][1]+')`';if(o.thrown)return {bad:'For '+call+' the constructor throws an exception: it should store the event and the seat passed in.'};
    var fe=o.fields.event,fs=o.fields.seat,okE=fe&&typeof fe==='object'&&fe.s===IN[n][0],okS=fs===IN[n][1];
    if(!okS&&!nw('seat'))return {bad:'`this.seat` is not set from its parameter yet: for '+call+' it stays '+shown(fs)+'.'};
    if(!okE&&!nw('event'))return {bad:'`this.event` is not set from its parameter yet: for '+call+' it stays '+shown(fe)+'.'};
    if(!okS)return {bad:'For '+call+', `this.seat` ends as `'+shown(fs)+'`, not the seat passed in, '+IN[n][1]+'.'+tip('seat',own[1]),pre:re(own[1])};
    if(!okE)return {bad:'For '+call+', `this.event` ends as `'+shown(fe)+'`, not the event passed in, "'+IN[n][0]+'".'+tip('event',own[0]),pre:re(own[0])};}
  return {ok:true};}
/* follow-up F2: check 2 after its store patterns (r): a parameter the body never reads fails; a body worked out wrong for a
   ticket fails; a form this checker does not settle is accepted unchecked; a body worked out right passes. */
function ctrCheck(c,t,J,r){var T=ctrToks(c,t,J),b=T.b,v=J.vals(b),own=c.params.map(function(x){return x.name;});
  for(var i=0;i<2;i++){var p=own[i],f=['event','seat'][i];if(p&&!v.some(function(z,k){return z===p&&v[k-1]!=='.';}))return J.sure('`'+f+'` is not set from its parameter yet: the constructor never reads it.');}
  /* a wrong result that comes only from a write inside an if or a block, or from a helper, after a correct top-level store
     (r is true), is accepted unchecked, as the follow-up rules; a parameter changed before it is stored always fails */
  var R=ctrRun(b,c,J),U=ctrUnsure(b,c,t,J,T.helper);if(R&&R.bad&&!(U&&!U.store&&!R.pre&&r===true))return J.sure(R.bad);
  if(U&&(U.store||r===true||R))return J.limit(U.why||U,c.body.length?c.body[0].p:0);
  return R&&R.ok?true:r;}
var TOPIC={
acts:['guess','default','match','chain'],
predict:{correct:'b',
 why:{
 a:'The assignments never reach the fields: <code>x = x;</code> assigns the parameter to itself.',
 b:'Inside the constructor, the plain name <code>x</code> means the parameter, because a parameter shadows a field with the same name. So <code>x = x;</code> copies the parameter into itself, and the fields keep their default value 0.',
 c:'<code>x = x;</code> is legal Java. It compiles but does nothing useful; some tools warn about it.',
 d:'<code>int</code> fields default to 0; only reference fields default to <code>null</code>.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'yes',label:'Compiles'},{id:'no',label:'Does not compile'}],
  items:[
   {n:'The pull request adds `class Cup { int ml; }` and calls `new Cup()`.',lane:'yes',ok:'`Cup` declares no constructor, so the compiler supplies a default one with no parameters.',w:{no:'No constructor is declared, so a default no-argument constructor exists.'}},
   {n:'Someone adds `Mug(int ml) { this.ml = ml; }` to `class Mug`; an older line still calls `new Mug()`.',lane:'no',ok:'`Mug` declares a constructor, so there is no default; no constructor takes zero arguments.',w:{yes:'Declaring `Mug(int ml)` means the compiler supplies no default constructor.'}},
   {n:'`class Mug` has only `Mug(int ml) { this.ml = ml; }`, and the new code calls `new Mug(250)`.',lane:'yes',ok:'One `int` argument matches `Mug(int ml)`.',w:{no:'The argument list matches the declared constructor.'}},
   {n:'`class Jar` declares both `Jar() { }` and `Jar(int ml)`, and a test calls `new Jar()`.',lane:'yes',ok:'`Jar` declares its own no-argument constructor alongside the other one.',w:{no:'A no-argument constructor is declared explicitly here.'}},
   {n:'`class Cup { int ml; }` has no constructor, and a new line calls `new Cup(250)`.',lane:'no',ok:'The default constructor takes no arguments, so there is nothing that accepts an `int`.',w:{yes:'The supplied default constructor has no parameters.'}},
   {n:'`class Pot` has only `Pot(int ml) { this.ml = ml; }`, and new code calls `new Pot("big")`.',lane:'no',ok:'A `String` argument does not match the `int` parameter.',w:{yes:'The argument type must match the parameter type `int`.'}}],
  done:'A class with no constructor gets a default no-argument constructor; declaring any constructor removes that default.'}),
 /* main's reviewer MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'b',expl:{a:'`Heater` declares a constructor, so no default no-argument constructor exists.',b:'One `boolean` argument matches `Heater(boolean on)`.',c:'`"on"` is a `String`, and a `String` is not a `boolean`, so it does not match.',d:'Without `new`, Java looks for a method named `Heater`; a constructor runs only through `new`.'},mis:{a:'Declaring `Heater(boolean on)` removes the default constructor.',c:'Java does not turn the text `"on"` into `true`.',d:'A constructor is reached only through `new`.'}},
  r2:{ok:'a',expl:{a:'No constructor is declared, so the default no-argument constructor exists.',b:'The default constructor takes no arguments.',c:'The default constructor takes no arguments, and there is no variable `speed` here.',d:'A constructor runs only through `new`.'},mis:{b:'The supplied default constructor has no parameters.',c:'The default constructor takes no arguments.',d:'A constructor runs only through `new`.'},answer:'`Fan f = new Fan();`: `Fan` declares no constructor, so the compiler supplies a default one with no parameters.'}}),
 /* main's Ticket task (Activity 3 there): its five checks, grouped by the two TODOs */
 4:{file:'Ticket.java',cls:'Ticket',goals:['full','chain'],
  /* the full constructor is read through its declared names (a local alias, renamed parameters mapped back by position); the
     shortcut through named constants and helpers in its this(...) arguments, its prologue locals left as written */
  norm:[{type:'Ticket',ctor:2,params:['event','seat'],keep:['event','seat'],reads:[1]},{type:'Ticket',ctor:1,locals:false,arith:true,keep:['event','seat'],reads:[3,4]}],
  done:'Both constructors give every new `Ticket` a complete starting state, and the shortcut reuses the full constructor instead of repeating its assignments.',
  checks:[
  {goal:'full',label:'A constructor `Ticket(String event, int seat)` exists.',fail:'Declare it inside `class Ticket`.',test:function(m,J){var t=J.type(m,'Ticket');if(!t)return 'Keep the class named `Ticket`.';var bad=J.methods(t,'Ticket')[0];if(bad)return 'Remove the return type: a constructor declared with `void` is an ordinary method.';var c=t.ctors.filter(function(x){return x.params.length===2;})[0];if(!c)return 'Declare a constructor with two parameters.';if(c.params[0].type!=='String'||c.params[1].type!=='int')return 'The parameters should be `String event`, then `int seat`.';if(c.params[0].name!=='event'||c.params[1].name!=='seat')return 'Name the parameters `event` and `seat`, like the fields.';return true;}},
  {goal:'full',label:'The two-parameter constructor sets `this.event` and `this.seat` from its parameters.',fail:'Assign each field through `this.`.',test:function(m,J){var r=(function(){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===2;})[0];if(!c)return false;/* a parameter the constructor never reads is ignored, whatever else is unresolved (F3d) */var cv=J.vals(c.body),un=function(i){var w=c.params[i]&&c.params[i].name;return !!w&&cv.every(function(z,k){return z!==w||cv[k-1]==='.';});};var e=ctrStore(c.body,J,'event'),s=ctrStore(c.body,J,'seat');if(!e&&!s){if(cv.some(function(z,k){return (z==='event'||z==='seat')&&cv[k-1]!=='.'&&cv[k+1]==='='&&cv[k+2]===z&&cv[k+3]===';';}))return J.sure('Without `this.` the parameter is assigned to itself, as in Activity 1.');if(un(0)&&un(1))return J.sure('Assign each field from the parameter with the same name: this constructor never reads its parameters.');return 'Assign each field from the parameter with the same name.';}if(!e)return un(0)?J.sure('`event` is not set from its parameter yet: the constructor never reads it.'):'`event` is not set from its parameter yet.';if(!s)return un(1)?J.sure('`seat` is not set from its parameter yet: the constructor never reads it.'):'`seat` is not set from its parameter yet.';var lw=ctrLast(c.body,J,'event')||ctrLast(c.body,J,'seat');if(lw)return J.sure(lw);return true;})();
    /* follow-up F2: worked out for two tickets (ctrCheck) */if(r===false||J.wasSure(r))return r;var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===2;})[0];if(!c||!c.body)return r;return ctrCheck(c,t,J,r);}},
  {goal:'chain',label:'A constructor `Ticket(String event)` exists.',fail:'Declare the one-parameter constructor.',test:function(m,J){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c)return 'Declare a constructor with one parameter.';if(c.params[0].type!=='String')return 'Its parameter should be a `String`.';return true;}},
  {goal:'chain',label:'The one-parameter constructor calls the first constructor with `this(...)` as its first statement.',fail:'Call the other constructor with `this(...)`.',test:function(m,J){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c)return false;var v=J.vals(c.body);if(J.has(c.body,['this','('])<0)return 'Call the two-parameter constructor with `this( ... )`.';
    if(v[0]!=='this'||v[1]!=='('){var S=J.top(c.body),k=-1;for(var q=0;q<S.length;q++){var w=J.vals(S[q].toks);if(w[0]==='this'&&w[1]==='('){k=q;break;}}
      if(k<0)return J.sure('Make `this(...)` the first statement in the constructor.');
      /* A Java 25 prologue may not read the object being built, but may assign a field that has no initializer; other valid prologues are not checked here */
      var pro=[].concat.apply([],S.slice(0,k).map(function(st){return st.toks;})),pv=J.vals(pro),own=c.params.map(function(x){return x.name;});
      for(var z=0;z<pv.length;z++){var fd=pv[z]==='this'&&pv[z+1]==='.'?J.field(t,pv[z+2]):(pv[z-1]!=='.'&&own.indexOf(pv[z])<0?J.field(t,pv[z]):null),at=pv[z]==='this'?z+3:z+1;
        if(pv[z]==='this'&&!fd)return J.sure('Statements before `this(...)` cannot read fields, call methods or otherwise use the object being built; make `this(...)` the first statement.');
        if(fd&&/^[A-Za-z_$][\w$]*$/.test(pv[z-1]||'')&&pv[z-1]!=='return')return J.limit('a local variable before `this(...)` that shares a field name',c.body[0].p);
        if(fd){if(pv[at]!=='='||fd.init)return J.sure('Statements before `this(...)` cannot read fields, call methods or otherwise use the object being built; they may only initialize a field declared without an initializer, with a simple `=`.');z=at;}}
      return J.limit('statements before `this(...)`. They are not checked here; this task checks a body that starts with `this(...)`',c.body[0].p);}
    if(J.has(c.body,['new','Ticket'])>=0)return J.sure('`new Ticket(...)` would build a second object; `this(...)` runs the other constructor on the same one.');return true;}},
  {goal:'chain',label:'The `this(...)` call passes the event, then seat 0.',fail:'Pass two arguments that match the first constructor.',test:function(m,J){var r=(function(){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c)return false;var p=c.params[0].name;if(J.has(c.body,['this','(',p,',','0',')'])>=0)return true;if(J.has(c.body,['this','(','0'])>=0)return J.sure('The order matters: the event comes first, then the seat.');return 'Pass the parameter `'+p+'` and then the seat number 0.';})();/* a Java 25 prologue's locals are worked out, so the seat passed through them is settled (F3c) */if(r===true||J.wasSure(r))return r;var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c||!c.body)return r;var p=c.params[0].name,S=J.top(c.body),k=-1;for(var q=0;q<S.length;q++){var w=J.vals(S[q].toks);if(w[0]==='this'&&w[1]==='('){k=q;break;}}if(k<0)return r;var ct=S[k].toks,args=[[]],d=0;for(var z=2;z<ct.length;z++){var v=ct[z].v;if(d===0&&v===')')break;if(v==='('||v==='[')d++;else if(v===')'||v===']')d--;if(d===0&&v===',')args.push([]);else args[args.length-1].push(ct[z]);}if(args.length!==2||J.vals(args[0]).join(' ')!==p)return r;var pro=[].concat.apply([],S.slice(0,k).map(function(st){return st.toks;})),L={};/* a field named in the arguments: an instance field cannot be read there (JLS 8.8.7.1); a static field the class changes is not worked out */var an=J.vals(args[1]),fd=an.length===1&&J.vals(pro).indexOf(an[0])<0?J.field(t,an[0]):null;if(fd)return fd.mods.indexOf('static')<0?J.sure('The arguments of `this(...)` cannot read the instance field `'+an[0]+'`; the object is not built yet. Pass the seat number 0, or a `static final` constant.'):J.limit('a seat passed through a static field that the class changes elsewhere',c.body[0].p);L[p]={s:'E'};var o=J.run(pro.concat([{v:'return'}],args[1],[{v:';'}]),{locals:L,fields:{}});if(!o||typeof o.ret!=='number')return r;return o.ret===0?true:J.sure('Pass the parameter `'+p+'` and then the seat number 0.');}}]}}
};
