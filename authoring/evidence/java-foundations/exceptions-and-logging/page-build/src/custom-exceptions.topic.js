/* custom-exceptions: TOPIC for the jx engine. CE_CHECK is main's bounded parseQuantity checker (main's PEP_PAGE data,
 lines 740-814), extended in review r1 stage F1 so common valid forms are read instead of blamed: final parameters,
 a serialVersionUID field, constructors that delegate with this(...) or set the cause with initCause(...), a null
 cause, a renamed parameter or local, int n = 0, Integer.valueOf, a guard that returns n before the throw, a message
 built with + (literals, numbers, the text, e.getMessage()), a String message local and a static helper method that
 returns a String (lib.x = ExcExpr in exc-shell.js). Stage RC: registered with fields: true, so a static String or int
 constant outside the class and the method is read (exc-shell.js fields()). exc-shell.js runs it for javac Quantity.java
 and the five inputs. */
var CE_CHECK = (function () {
'use strict';
/* Bounded checker for one exception class and one parseQuantity method */
var NFE='java.lang.NumberFormatException: For input string: "ten"';
var THROWABLE={Throwable:1,Exception:1,NumberFormatException:1,RuntimeException:1,IllegalArgumentException:1};
var PARENT={Throwable:null,Exception:'Throwable',RuntimeException:'Exception',IllegalArgumentException:'RuntimeException',NumberFormatException:'IllegalArgumentException'};
function isA(t,anc){while(t){if(t===anc)return true;t=PARENT[t];}return false;}
function fq(t){return 'java.lang.'+t;}
var NFEV={name:'NumberFormatException',msg:'For input string: "ten"'};
/* 1 > n means n < 1 */
var FLIP={'<':'>','<=':'>=','>':'<','>=':'<=','==':'==','!=':'!='};
function check(src,lib){var Tk=lib.lex(src),i=0,X=lib.x;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?lib.lineOf(src,Tk[i].p):lib.lineOf(src,src.length);}
  function F(kind,msg,l){var e=new Error(msg);e.pr={kind:kind,msg:msg,line:l||ln()};throw e;}
  function eat(v){if(pk()===v){i++;return;}F('error',"error: '"+v+"' expected");}
  function ident(){return X.ident(P);}
  function seq(a,msg){for(var k=0;k<a.length;k++){if(pk()!==a[k])F('limit','not supported in this practice editor: '+msg);i++;}}
  var P=X.cursor(Tk,function(){return i;},function(v){i=v;},ln,F);
  var shape,build;
  var methods={},env0={$F:F,$methods:methods,$isA:isA,$fq:fq,$excType:function(t){return t in THROWABLE;}};
  function uses(n,name){if(!n||typeof n!=='object')return false;if(n.k==='name'&&n.n===name)return true;return ['a','b','e','recv'].some(function(k){return uses(n[k],name);})||(n.args||[]).some(function(a){return uses(a,name);});}
  /* One constructor argument: a parameter name, null, or a string literal (message only). */
  function ctorArg(ps){var a=pk(),l=ln();if(a==='null'){i++;return {k:'null'};}if(/^"/.test(a)){var e=X.expr(P);return {k:'lit',e:e,l:l};}
    if(!X.isIdent(a))F('limit','not supported in this practice editor: pass the constructor parameters on, or null',l);
    var found=null;ps.forEach(function(p){if(p.v===a)found=p;});if(!found)F('error','error: cannot find symbol: variable '+a,l);i++;if(pk()==='.'||pk()==='+')F('limit','not supported in this practice editor: pass the constructor parameters on as they are',l);return {k:'p',p:found};}
  function argList(ps){eat('(');var a=[];if(pk()!==')'){a.push(ctorArg(ps));while(pk()===','){i++;a.push(ctorArg(ps));}}eat(')');return a;}
  function sigOf(a,where,l){return a.map(function(x){if(x.k==='null'){if(a.length!==2)F('limit','not supported in this practice editor: a null argument alone is ambiguous here',l);return x===a[0]?'S':'T';}if(x.k==='lit')return 'S';return x.p.t==='String'?'S':'T';}).join('');}
  try{
    if(!Tk.length)F('error','error: the editor is empty; write the class and the method',1);
    X.imports(P);
    /* class */
    if(pk()==='final')i++;
    seq(['class','QuantityException','extends'],'keep class QuantityException extends Exception');
    var base=pk();if(base!=='Exception'&&base!=='RuntimeException')F('limit','not supported in this practice editor: extend Exception or RuntimeException');i++;eat('{');
    var ctors=[];
    while(pk()!=='}'){var cl=ln(),mods=X.modifiers(P);
      if(pk()==='long'&&pk(1)==='serialVersionUID'){i+=2;eat('=');if(!/^\d+$/.test(pk()))F('limit','not supported in this practice editor: this serialVersionUID value');i++;if(pk()==='L'||pk()==='l')i++;eat(';');continue;}
      if(mods['static']||mods['final'])F('limit','not supported in this practice editor: the class body holds constructors and serialVersionUID only',cl);
      if(pk()!=='QuantityException')F('limit','not supported in this practice editor: the class body holds constructors only');i++;eat('(');
      var ps=[];if(pk()!==')'){do{if(ps.length)i++;if(pk()==='final')i++;var pt=pk();if(pt!=='String'&&!THROWABLE[pt])F('limit','not supported in this practice editor: constructor parameters of type String, Throwable or Exception');i++;var pv=ident();ps.forEach(function(q){if(q.v===pv)F('error','error: variable '+pv+' is already defined in constructor QuantityException');});ps.push({t:pt,v:pv});}while(pk()===',');}
      eat(')');eat('{');var c={ps:ps,line:cl,sig:ps.map(function(p){return p.t;}).join(',')};
      if(pk()==='super'||pk()==='this'){var sl=ln(),kw=pk();i++;var sa=argList(ps);eat(';');c.call={kw:kw,args:sa,sig:sigOf(sa,kw,sl),line:sl};}
      if(pk()==='initCause'||((pk()==='this'||pk()==='super')&&pk(1)==='.'&&pk(2)==='initCause')){if(pk()!=='initCause')i+=2;var il=ln();i++;var ia=argList(ps);eat(';');
        if(ia.length!==1||ia[0].k==='lit'||(ia[0].k==='p'&&ia[0].p.t==='String'))F('error','error: incompatible types: String cannot be converted to Throwable',il);c.init={a:ia[0],line:il};}
      if(pk()!=='}')F('limit','not supported in this practice editor: a constructor here calls super(...) or this(...), then optionally initCause(...)');eat('}');
      ctors.forEach(function(o){if(o.sig===c.sig)F('error','error: constructor QuantityException('+c.sig+') is already defined in class QuantityException',cl);});
      ctors.push(c);}
    eat('}');
    /* Resolve each constructor: super(...) needs a matching parent constructor, this(...) another constructor here. */
    shape=function(c){return c.ps.map(function(p){return p.t==='String'?'S':'T';}).join('');}
    function resolve(c,stack){if(c.res)return c.res;if(stack.indexOf(c)>=0)F('error','error: recursive constructor invocation',c.line);
      var call=c.call||{kw:'super',args:[],sig:'',line:c.line},r;
      if(call.kw==='super'){if(['','S','ST','T'].indexOf(call.sig)<0)F('error','error: no suitable constructor found for '+base+'('+call.args.map(function(a){return a.k==='p'?a.p.t:a.k==='null'?'<null>':'String';}).join(',')+')',call.line);
        r={kind:'super',sig:call.sig,args:call.args,causeSet:call.sig.indexOf('T')>=0};}
      else{var tgt=null;ctors.forEach(function(o){if(o!==c&&shape(o)===call.sig)tgt=o;});if(!tgt)F('error','error: no suitable constructor found for QuantityException('+call.args.map(function(a){return a.k==='p'?a.p.t:a.k==='null'?'<null>':'String';}).join(',')+')',call.line);
        var tr=resolve(tgt,stack.concat([c]));r={kind:'this',tgt:tgt,args:call.args,causeSet:tr.causeSet};}
      if(c.init&&r.causeSet)F('limit','not supported in this practice editor: initCause after a constructor call that already sets the cause (it throws IllegalStateException at run time)',c.init.line);
      c.res=r;return r;}
    ctors.forEach(function(c){resolve(c,[]);});
    /* What a constructor builds from argument values: {msg, cause} (cause undefined = never set). */
    build=function(c,vals){var env={};c.ps.forEach(function(p,k){env[p.v]=vals[k];});
      function val(a){if(a.k==='null')return null;if(a.k==='lit')return X.ev(a.e,{vars:Object.create(null),$F:F}).v;return env[a.p.v];}
      var r=c.res,av=r.args.map(val),o;
      if(r.kind==='this')o=build(r.tgt,av);
      else{var s=r.sig;o=s==='S'?{msg:av[0]}:s==='ST'?{msg:av[0],cause:av[1]}:s==='T'?{msg:av[0]==null?null:fq(av[0].name)+': '+av[0].msg,cause:av[0]}:{msg:null};}
      if(c.init)o={msg:o.msg,cause:val(c.init.a)};
      return o;}
    /* helpers and the method, in any order */
    var pm=null,mStart=-1,mEnd=-1;
    while(i<Tk.length){var hl=ln(),mm=X.modifiers(P);
      if(pk()==='int'&&pk(1)==='parseQuantity'&&pk(2)==='('){if(pm)F('error','error: method parseQuantity(String) is already defined',hl);
        if(!mm['static'])F('limit','not supported in this practice editor: keep static int parseQuantity(String text)',hl);mStart=i;var dep=0;while(i<Tk.length){if(pk()==='{')dep++;else if(pk()==='}'){dep--;if(dep===0){i++;break;}}i++;}mEnd=i;pm=1;continue;}
      if(pk()==='class'||pk()==='interface'||pk()==='record'||pk()==='enum'||(!Object.keys(mm).length&&pk()!=='String'&&pk()!=='int'))F('limit','not supported in this practice editor: write only the class and the method',hl);
      var hp=X.helper(P,mm,env0);methods[hp.name]=hp;}
    if(!pm)F('limit','not supported in this practice editor: keep static int parseQuantity(String text)',1);
    Object.keys(methods).forEach(function(k){X.checkHelper(methods[k],env0);});
    /* The method is read after every helper is known, so it may call one declared below it. */
    i=mStart;pm=method();if(i!==mEnd)F('limit','not supported in this practice editor: end the method after its return');
    return pm();
  }catch(e){if(e&&e.pr)return {problem:e.pr};throw e;}
  function method(){
    i+=2;eat('(');if(pk()==='final')i++;if(pk()!=='String')F('limit','not supported in this practice editor: keep static int parseQuantity(String text)');i++;var tv=ident();eat(')');
    var decl=[];if(pk()==='throws'){i++;decl.push(ident());while(pk()===','){i++;decl.push(ident());}}
    eat('{');
    /* int <n>;  or  int <n> = <whole number>;  (var with a number too) */
    var keepN='not supported in this practice editor: keep int n; as the first line of the method';
    if(pk()!=='int'&&pk()!=='var')F('limit',keepN);var isVar=pk()==='var';i++;var nv=pk();if(!X.isIdent(nv))F('limit',keepN);if(nv===tv)F('error','error: variable '+nv+' is already defined in method parseQuantity(String)');i++;
    var init=false,initVal;if(pk()==='='){i++;if(!/^\d+$/.test(pk()))F('limit',keepN);initVal=Number(pk());i++;init=true;}else if(isVar)F('error',"error: cannot infer type for local variable "+nv);eat(';');
    var catchVar=null;
    function scopeEnv(scope){var env={vars:Object.create(null),$F:F,$methods:methods,$isA:isA,$fq:fq,$sig:'parseQuantity(String)'};env.vars[tv]={t:'String',v:undefined};env.vars[nv]={t:'int',v:undefined};if(scope==='catch')env.vars[catchVar]={t:'exc:NumberFormatException',v:undefined};return env;}
    function newQ(scope,pre,bare){var tl=ln();/* throw new QuantityException(...);  or  QuantityException <q> = new QuantityException(...); throw <q>; */
      var qv=null;if(pk()==='QuantityException'&&X.isIdent(pk(1))&&pk(2)==='='){if(bare)F('error','error: variable declaration not allowed here',tl);qv=pk(1);i+=3;if(qv===tv||qv===nv||qv===catchVar&&scope==='catch')F('error','error: variable '+qv+' is already defined in method parseQuantity(String)',tl);}
      else seq(['throw'],'throw new QuantityException(...) here');
      seq(['new','QuantityException'],'throw new QuantityException(...) here');
      var as=X.args(P);eat(';');if(qv!==null){seq(['throw',qv],'throw '+qv+' right after you create it');eat(';');}var env=scopeEnv(scope);
      (pre||[]).forEach(function(d){if(scope==='catch'&&!init&&uses(d.e,nv))F('error','error: variable '+nv+' might not have been initialized',d.l);X.local(d,env);});
      var cause=null,msgE=null;
      if(as.length===2){msgE=as[0];cause=as[1];}else if(as.length===1){msgE=as[0];}
      else if(as.length>2)F('limit','not supported in this practice editor: pass a message and, optionally, the cause',tl);
      var sig='';
      if(msgE){if(scope==='catch'&&!init&&uses(msgE,nv))F('error','error: variable '+nv+' might not have been initialized',tl);
        var mt=msgE.k==='null'?{t:'null'}:X.ev(msgE,env);
        if(mt.t==='null'&&!cause)F('limit','not supported in this practice editor: a null argument alone is ambiguous here',tl);
        sig=mt.t==='String'||mt.t==='null'?'S':/^exc:/.test(mt.t)?'T':(function(){F('error','error: incompatible types: '+X.show(mt.t)+' cannot be converted to String',tl);})();}
      if(cause){if(cause.k==='null')sig+='T';else if(cause.k==='name'&&scope==='catch'&&cause.n===catchVar)sig+='T';
        else if(cause.k==='name'&&cause.n!==catchVar&&!Object.prototype.hasOwnProperty.call(env.vars,cause.n))F('error','error: cannot find symbol: variable '+cause.n,tl);
        else F('limit','not supported in this practice editor: pass the caught exception '+(catchVar||'e')+' or null as the cause',tl);}
      var ctor=null;ctors.forEach(function(c){if(shape(c)===sig)ctor=c;});
      if(!ctor){var got=sig.split('').map(function(ch,k){return ch==='S'?'String':(cause&&cause.k==='null'?'<null>':'NumberFormatException');}).join(',');
        F('error',ctors.length===1?'error: constructor QuantityException in class QuantityException cannot be applied to given types; required: '+(ctors[0].sig||'no arguments')+', found: '+(got||'no arguments'):'error: no suitable constructor found for QuantityException('+got+')',tl);}
      if(base==='Exception'&&decl.indexOf('QuantityException')<0&&decl.indexOf('Exception')<0&&decl.indexOf('Throwable')<0)F('error','error: unreported exception QuantityException; must be caught or declared to be thrown',tl);
      return {msgE:msgE,cause:cause,ctor:ctor,pre:pre||[],scope:scope};}
    function cond(where){var il=ln();i++;eat('(');var flip=/^\d+$/.test(pk())?Number(pk()):null;if(flip!==null){i++;var fo=pk();i++;if(pk()!==nv||!FLIP[fo])F('limit','not supported in this practice editor: compare '+nv+' with a whole number in the if condition');}
      if(pk()!==nv)F('limit','not supported in this practice editor: test '+nv+' in the if condition');
      if(where==='before'){if(!init)F('error','error: variable '+nv+' might not have been initialized',il);F('limit','not supported in this practice editor: test '+nv+' after the try/catch',il);}
      i++;if(flip!==null){if(pk()!==')')F('limit','not supported in this practice editor: one comparison in the if condition');i++;return {op:FLIP[fo],lim:flip};}
      var op=pk();if(['<','<=','>','>=','==','!='].indexOf(op)<0)F('limit','not supported in this practice editor: compare '+nv+' with <, <=, >, >=, == or !=');i++;
      var lim=pk();if(!/^\d+$/.test(lim))F('limit','not supported in this practice editor: compare '+nv+' with a whole number');i++;if(pk()!==')')F('limit','not supported in this practice editor: one comparison in the if condition');eat(')');return {op:op,lim:Number(lim)};}
    var rule=null,guard=false;
    if(pk()==='if')cond('before');
    seq(['try','{',nv,'=','Integer','.'],'keep the try block and catch (NumberFormatException e) as they are');
    if(pk()!=='parseInt'&&pk()!=='valueOf')F('limit','not supported in this practice editor: keep the try block and catch (NumberFormatException e) as they are');i++;
    seq(['(',tv,')',';','}','catch','('],'keep the try block and catch (NumberFormatException e) as they are');
    if(pk()==='final')i++;seq(['NumberFormatException'],'keep the try block and catch (NumberFormatException e) as they are');
    catchVar=ident();if(catchVar===tv||catchVar===nv)F('error','error: variable '+catchVar+' is already defined in method parseQuantity(String)',ln());eat(')');eat('{');
    var pre=[];while(X.isLocal(P))pre.push(X.parseLocal(P));
    if(pk()!=='throw'&&pk()!=='QuantityException')F('limit','not supported in this practice editor: the catch block ends with throw new QuantityException(...)');
    var wrap=newQ('catch',pre);eat('}');
    if(pk()==='if'){var cd=cond('after'),br=pk()==='{';if(br)i++;
      if(pk()==='return'){seq(['return',nv,';'],'end the method with return '+nv+';');if(br)eat('}');guard=true;
        if(pk()==='else')F('limit','not supported in this practice editor: an else branch here');rule={op:cd.op,lim:cd.lim,neg:true,th:newQ('if')};}
      else{rule={op:cd.op,lim:cd.lim,th:newQ('if',null,!br)};if(br)eat('}');if(pk()==='else')F('limit','not supported in this practice editor: an else branch here');}}
    if(!guard)seq(['return',nv,';'],'end the method with return '+nv+';');
    seq(['}'],'end the method after its return');
    return function(){
    /* run */
    function msgOf(th,text,n){var env=scopeEnv(th.scope);env.vars[tv].v=text;env.vars[nv].v=n;if(th.scope==='catch')env.vars[catchVar].v=NFEV;
      th.pre.forEach(function(d){delete env.vars[d.n];X.local(d,env);});
      var args=[];if(th.msgE)args.push(th.msgE.k==='null'?null:X.ev(th.msgE,env).v);if(th.cause)args.push(th.cause.k==='null'?null:NFEV);
      var o=build(th.ctor,args);return (o.msg==null?'null':o.msg)+' | cause: '+(o.cause?fq(o.cause.name)+': '+o.cause.msg:'null');}
    function holds(r,n){var h;switch(r.op){case '<':h=n<r.lim;break;case '<=':h=n<=r.lim;break;case '>':h=n>r.lim;break;case '>=':h=n>=r.lim;break;case '==':h=n===r.lim;break;default:h=n!==r.lim;}return r.neg?!h:h;}
    var inputs=['3','1','ten','0','-1'];
    var outs=inputs.map(function(t){if(t==='ten')return msgOf(wrap,t,init?initVal:undefined);var n=Number(t);if(rule&&holds(rule,n))return msgOf(rule.th,t,n);return String(n);});
    /* The constructor goal: some (String, cause) constructor gives back that message and that cause. */
    var ctorOk=ctors.some(function(c){if(shape(c)!=='ST')return false;var o=build(c,['m',NFEV]);return o.msg==='m'&&o.cause===NFEV;});
    var hint;
    if(outs[0]!=='3')hint='Your rule also rejects `"3"`. Check the comparison against 1.';
    else if(outs[1]!=='1')hint='`"1"` is valid: the rule applies only when `n` is less than 1.';
    else if(/cause: null$/.test(outs[2])&&wrap.cause)hint='The catch block passes the caught exception, but your constructor does not forward it to `super`.';
    else if(/cause: null$/.test(outs[2]))hint='For `"ten"`, the new exception still has no cause: the catch block passes only a message.';
    else if(outs[3]==='0'||outs[4]==='-1')hint='Both `"0"` and `"-1"` break the less-than-1 business rule.';
    else if(!ctorOk)hint='Add a constructor that takes a message and a cause and passes both on.';
    else hint='Compare each result with its target, character by character.';
    var print=inputs.map(function(t,j){return '> parseQuantity("'+t+'")\n'+outs[j];}).join('\n');
    return {outs:outs,print:print,hint:hint,ctorOk:ctorOk};};
  }}
return check;
})();
MJ.use('Quantity.java', { check: CE_CHECK, fields: true });
var CE_NFE = 'java.lang.NumberFormatException: For input string: "ten"';
var CE_LANES = {
 name: 'ln',
 lanes: [{ id: 'custom', label: 'Custom exception' }, { id: 'std', label: 'Standard exception' }],
 done: 'Custom exceptions name rules of your own domain; standard exceptions already name general programming mistakes precisely.',
 items: [
  { n: 'An order asks for more units than are in stock.', lane: 'custom', ok: 'A stock rule belongs to this business, and callers may want to handle it on its own, for example by offering a smaller order.', w: { std: 'No JDK exception means "out of stock".' } },
  { n: 'A method receives <code>null</code> for an argument that must not be <code>null</code>.', lane: 'std', ok: '<code>NullPointerException</code>, for example from <code>Objects.requireNonNull</code>, already says this precisely.', w: { custom: 'Any Java program can pass a forbidden <code>null</code>; the standard type already names it.' } },
  { n: 'A transfer would take an account below its overdraft limit.', lane: 'custom', ok: 'An overdraft limit is a banking rule; a type such as <code>OverdraftException</code> lets callers react to it.', w: { std: 'The JDK has no type for a banking rule.' } },
  { n: 'A list index is past the end of the list.', lane: 'std', ok: '<code>IndexOutOfBoundsException</code> already names it.', w: { custom: 'A bad index is a general programming mistake with a standard type.' } },
  { n: 'A booking is for a flight that has already departed.', lane: 'custom', ok: 'That is a booking rule of this domain.', w: { std: 'No JDK exception describes a departed flight.' } },
  { n: 'A method that accepts months 1 to 12 receives 13 from buggy calling code.', lane: 'std', ok: '<code>IllegalArgumentException</code> is the standard type for a bad argument.', w: { custom: 'A bad argument is a general programming mistake; the standard type fits.' } }
 ]};
var CE_MCQ = { goal: 'cause', n1: 'a1', n2: 'a2', q1: 'mcq-3-1', q2: 'mcq-3-2',
 r1: { ok: 'right', expl: {
   'null': 'A cause was passed as the second argument, so <code>getCause()</code> is not <code>null</code>.',
   msg: 'That is the message of the wrapper, from <code>getMessage()</code>.',
   right: 'The wrapper kept the caught exception as its cause.',
   self: 'That describes the wrapper itself, not its cause.' },
   mis: { 'null': 'The second argument is the cause.', msg: '<code>getCause()</code> is not the message.', self: '<code>getCause()</code> returns the wrapped exception, not the wrapper.' } },
 r2: { ok: 'right', answer: '<code>null</code>: only a message was passed, so the original failure is lost.', expl: {
   nsf: 'The caught exception <code>e</code> was not passed this time.',
   right: 'No cause was passed, so <code>getCause()</code> returns <code>null</code>.',
   msg: 'That is the message, from <code>getMessage()</code>.',
   cerr: 'The class has a message-only constructor, so it compiles.' },
   mis: { nsf: 'Look at the arguments: only a message.', msg: '<code>getCause()</code> is not the message.', cerr: 'A message-only constructor exists.' } } };
var TOPIC = {
acts: ['context', 'kind', 'cause', 'build'],
predict: { correct: 'null',
 why: {
  nfe: 'That is what it would print if <code>e</code> had been passed as the cause. It was not.',
  'null': 'The new <code>RuntimeException</code> got only a message. Nothing connected it to the caught <code>NumberFormatException</code>, so it has no cause, <code>getCause()</code> returns <code>null</code>, and the original failure is lost.',
  msg: '<code>"bad quantity"</code> is the message, which <code>getMessage()</code> returns.',
  cerr: '<code>RuntimeException</code> has a constructor that takes only a message, so this compiles.' } },
plain: function (msg) {
 if (/cannot be applied to given types/.test(msg)) { return 'No constructor of <code>QuantityException</code> takes these arguments yet.'; }
 if (/no suitable constructor found for QuantityException/.test(msg)) { return 'No constructor of <code>QuantityException</code> takes these arguments.'; }
 if (/no suitable constructor found/.test(msg)) { return 'The parent class has no constructor that takes these arguments.'; }
 if (/might not have been initialized/.test(msg)) { return '<code>n</code> gets its value inside the <code>try</code> block, so it cannot be used before that.'; }
 if (/^unreported exception/.test(msg)) { return 'A checked exception here is neither caught nor declared.'; }
 if (/is already defined/.test(msg)) { return 'Two declarations here have the same name or the same parameter types.'; }
 if (/cannot find symbol: variable/.test(msg)) { return 'No variable with that name exists at this point in the code.'; }
 return '';
},
code: {
 2: { goals: ['custom', 'std'], init: function () { MJ.clearMarks(2); return {}; }, apply: function (x) { return x.MJ.lanes(x, CE_LANES); } },
 3: { goals: ['cause'], init: function () { MJ.clearMarks(3); document.getElementById('mcq-3-1').hidden = false; document.getElementById('mcq-3-2').hidden = true; return {}; }, apply: function (x) { return x.MJ.mcq(x, CE_MCQ); } },
 4: { file: 'Quantity.java', cls: 'Quantity', goals: ['ctor', 'cause', 'rule'], idle: 'Press Run to check Quantity.java and call parseQuantity on all five inputs.',
  limitMsg: 'The practice checker cannot read part of this code (see Problems). That is its limit, not your mistake: use the forms the reading shows.',
  check: function (x) { var C = x.C, g = x.g, o = x.outs || [], ran = x.stage === 'ran', Q = 'quantity must be at least 1 | cause: null';
   /* The checker reports whether a (message, cause) constructor keeps both (super(m, c), this(...) or initCause). */
   g.ctor = ran && x.res.ctorOk ? 1 : 0;
   g.cause = ran && o[2] === 'not a number: ten | cause: ' + CE_NFE ? 1 : 0;
   g.rule = ran && o[0] === '3' && o[1] === '1' && o[3] === Q && o[4] === Q ? 1 : 0;
   if (!ran) { return null; }
   if (!(g.ctor && g.cause && g.rule)) { return 'It compiles. ' + x.res.hint.replace(/`([^`]+)`/g, function (m, c) { return C(c); }); }
   return 'All five match: the new constructor forwards the cause, the wrapper keeps the original ' + C('NumberFormatException') + ', and the business rule accepts ' + C('1') + ' while throwing your own exception below 1.'; } }
}
};
