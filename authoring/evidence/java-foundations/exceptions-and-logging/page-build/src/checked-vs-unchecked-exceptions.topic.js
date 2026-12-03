/* checked-vs-unchecked-exceptions: TOPIC for the jx engine. CVU_CHECK is main's bounded firstLine checker (main's PEP_PAGE (internal parse function renamed cvuMethod so no public script holds a complete firstLine body)
 data, lines 37-99), extended in review r1 stage F1 so common valid forms are read instead of blamed: import lines, an
 access modifier or final, a renamed parameter or local, var, a handler message built with + (the file, e,
 e.getMessage()), String locals, println and e.printStackTrace() before the return or throw, multi-catch, a final catch
 parameter, IllegalStateException/IllegalArgumentException wrappers and a static helper method that returns a String
 (lib.x = ExcExpr in exc-shell.js). Stage RC: registered with fields: true, so a static String or int constant above or
 below the method is read (exc-shell.js fields()). exc-shell.js runs it for javac Notes.java and the two cases. */
var CVU_CHECK = (function () {
'use strict';
/* Bounded checker for one firstLine method: the compiler's checked-exception rules for a small set of types */
var PARENT={Throwable:null,Exception:'Throwable',Error:'Throwable',RuntimeException:'Exception',IOException:'Exception',FileSystemException:'IOException',
  NoSuchFileException:'FileSystemException',FileNotFoundException:'IOException',UncheckedIOException:'RuntimeException',IllegalArgumentException:'RuntimeException',
  IllegalStateException:'RuntimeException',NullPointerException:'RuntimeException',InterruptedException:'Exception'};
var PKG={NoSuchFileException:'java.nio.file.',FileSystemException:'java.nio.file.',IOException:'java.io.',UncheckedIOException:'java.io.',FileNotFoundException:'java.io.'};
/* Constructors of the wrappers a handler may throw: M message, C cause (the caught exception). */
var CTORS={RuntimeException:['','M','C','MC'],IllegalStateException:['','M','C','MC'],IllegalArgumentException:['','M','C','MC'],IOException:['','M','C','MC'],UncheckedIOException:['C','MC']};
function isA(t,anc){while(t){if(t===anc)return true;t=PARENT[t];}return false;}
function checked(t){return isA(t,'Throwable')&&!isA(t,'RuntimeException')&&!isA(t,'Error');}
function fq(t){return (PKG[t]||'java.lang.')+t;}
var MISSING={name:'NoSuchFileException',msg:'missing.txt'};
function err(kind,msg,line){return {problem:{kind:kind,msg:msg,line:line}};}
function check(src,lib){var Tk=lib.lex(src),i=0,X=lib.x;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?lib.lineOf(src,Tk[i].p):lib.lineOf(src,src.length);}
  function F(kind,msg,l){var e=new Error(msg);e.pr={kind:kind,msg:msg,line:l||ln()};throw e;}
  function eat(v){if(pk()===v){i++;return;}F('error',"error: '"+v+"' expected");}
  var P=X.cursor(Tk,function(){return i;},function(v){i=v;},ln,F);
  function type(){var v=pk(),l=ln();if(/^[A-Za-z_$][\w$]*$/.test(v)&&pk(1)==='.')F('limit','not supported in this practice editor: use a simple exception type name, without a package prefix',l);if(!/^[A-Z][\w$]*$/.test(v))F('error','error: <identifier> expected');i++;if(!(v in PARENT))F('limit','not supported in this practice editor: exception type '+v,l);return v;}
  function ident(){return X.ident(P);}
  var methods={},env0={$F:F,$methods:methods,$isA:isA,$fq:fq,$excType:function(t){return t in PARENT;}};
  /* The two kept lines: [final] (String | var) <local> = Files.readString(<param>); return <local>.lines().findFirst().orElse(""); */
  function core(pv){var l0=ln(),start=i,lim='not supported in this practice editor: keep the two starter lines that read the file exactly as they are';
    if(pk()==='final')i++;if(pk()!=='String'&&pk()!=='var')F('limit',lim);i++;var lv=pk();if(!X.isIdent(lv))F('limit',lim);if(lv===pv)F('error','error: variable '+lv+' is already defined in method firstLine(Path)');i++;
    var want=['=','Files','.','readString','(',pv,')',';','return',lv,'.','lines','(',')','.','findFirst','(',')','.','orElse','(','""',')',';'];
    for(var k=0;k<want.length;k++){if(pk()!==want[k])F('limit',lim,ln());i++;}return Tk[start]?lib.lineOf(src,Tk[start].p):l0;}
  /* Statements a handler may hold before its last one: String locals, println, e.printStackTrace(). */
  function handler(cv,ctypes,pv){var body=[];
    while(true){
      if(X.isLocal(P)){body.push(X.parseLocal(P));continue;}
      if(X.isPrint(P)){body.push(X.parsePrint(P));continue;}
      if(pk()===cv&&pk(1)==='.'&&pk(2)==='printStackTrace'){var pl=ln();i+=3;eat('(');eat(')');eat(';');body.push({k:'trace',l:pl});continue;}
      break;}
    var last;
    if(pk()==='return'){var rl=ln();i++;last={k:'ret',e:X.expr(P),l:rl};eat(';');}
    else if(pk()==='throw'){var tl=ln();i++;if(pk()!=='new')F('limit','not supported in this practice editor: throw new RuntimeException, UncheckedIOException or IOException here');i++;var nt=pk();
      if(!CTORS[nt])F('limit','not supported in this practice editor: throw new RuntimeException, UncheckedIOException, IllegalStateException, IllegalArgumentException or IOException here');i++;
      var as=X.args(P),cause=false,msgE=null;
      if(as.length&&as[as.length-1].k==='name'&&as[as.length-1].n===cv){cause=true;as=as.slice(0,-1);}
      if(as.length>1)F('limit','not supported in this practice editor: pass a message and the caught exception '+cv+' as the cause');
      if(as.length===1)msgE=as[0];
      var sig=(msgE?'M':'')+(cause?'C':'');
      if(CTORS[nt].indexOf(sig)<0){if(sig==='M'&&nt==='UncheckedIOException')F('error','error: no suitable constructor found for UncheckedIOException(String)',tl);F('limit','not supported in this practice editor: pass a message and the caught exception '+cv+' as the cause',tl);}
      eat(';');
      if(cause&&nt==='UncheckedIOException'&&!ctypes.every(function(t){return isA(t,'IOException');}))F('error','error: incompatible types: '+(ctypes.length>1?'Exception':ctypes[0])+' cannot be converted to IOException',tl);
      last={k:'thr',t:nt,msg:msgE,cause:cause,l:tl};}
    else F('limit','not supported in this practice editor: a catch block here ends with one return or throw statement');
    if(pk()!=='}')F('limit','not supported in this practice editor: a catch block here ends with its return or throw statement');
    var h={body:body,last:last,cv:cv,ctypes:ctypes};
    return h;}
  /* Runs (or, with file undefined, only type-checks) a handler: printed lines in out, then the result. */
  function run(h,pv,file,out){var env={vars:Object.create(null),$F:F,$methods:methods,$isA:isA,$fq:fq,$sig:'firstLine(Path)'};
    env.vars[pv]={t:'Path',v:file};env.vars[h.cv]={t:'exc:'+(h.ctypes.length>1?'Exception':h.ctypes[0]),v:file===undefined?undefined:MISSING};
    h.body.forEach(function(st){if(st.k==='local')X.local(st,env);else if(st.k==='print')X.runPrint(st,env,out);else if(out){out.push(fq(MISSING.name)+': '+MISSING.msg);out.push('\t... stack frames (not shown by this practice editor)');}});
    var L=h.last;
    if(L.k==='ret'){var r=X.ev(L.e,env);if(!X.assignable(r.t,'String',env))F('error','error: incompatible types: '+X.show(r.t)+' cannot be converted to String',L.l);return {ret:r.v};}
    var m=L.msg?X.ev(L.msg,env):null;if(m&&!X.assignable(m.t,'String',env))F('limit','not supported in this practice editor: pass a String message',L.l);
    var text=m?(m.v===null?null:m.v):(L.cause?(file===undefined?undefined:fq(MISSING.name)+': '+MISSING.msg):null);
    return {thr:L.t,msg:text};}
  try{
    if(!Tk.length)F('error','error: the editor is empty; write the firstLine method',1);
    X.imports(P);
    var fl=null;
    while(i<Tk.length){var hl=ln(),mods=X.modifiers(P);
      if(pk()==='String'&&pk(1)==='firstLine'&&pk(2)==='('){if(fl)F('error','error: method firstLine(Path) is already defined in class Notes',hl);
        if(!mods['static'])F('limit','not supported in this practice editor: keep the header static String firstLine(Path file)',hl);
        fl=cvuMethod();continue;}
      if(pk()==='class'||pk()==='interface'||pk()==='record'||pk()==='enum')F('limit','not supported in this practice editor: write only the firstLine method',hl);
      if(!Object.keys(mods).length&&pk()!=='String'&&pk()!=='int')F('limit','not supported in this practice editor: keep the header static String firstLine(Path file)',hl);
      var h=X.helper(P,mods,env0);methods[h.name]=h;}
    if(!fl)F('limit','not supported in this practice editor: keep the header static String firstLine(Path file)',1);
    Object.keys(methods).forEach(function(k){X.checkHelper(methods[k],env0);});
    fl.catches.forEach(function(c){run(c.h,fl.pv,undefined);});
    return fl.result();
  }catch(e){if(e&&e.pr)return {problem:e.pr};throw e;}
  function cvuMethod(){
    i+=2;eat('(');if(pk()==='final')i++;if(pk()!=='Path')F('limit','not supported in this practice editor: keep the parameter Path file');i++;var pv=ident();eat(')');
    var throwsL=[],throwsLine=0;
    if(pk()==='throws'){throwsLine=ln();i++;throwsL.push(type());while(pk()===','){i++;throwsL.push(type());}}
    eat('{');
    var readLine,catches=[],bodyStart=i;
    if(pk()==='try'){i++;eat('{');readLine=core(pv);eat('}');
      if(pk()!=='catch')F('limit','not supported in this practice editor: follow the try block with at least one catch block');
      while(pk()==='catch'){var cl=ln();i++;eat('(');if(pk()==='final')i++;var ct=[type()];
        while(pk()==='|'){i++;var al=ln(),t2=type();ct.forEach(function(t){if(isA(t,t2)||isA(t2,t))F('error','error: Alternatives in a multi-catch statement cannot be related by subclassing',al);});ct.push(t2);}
        var cv=ident();if(cv===pv)F('error','error: variable '+pv+' is already defined in method firstLine(Path)',cl);eat(')');eat('{');
        var hh=handler(cv,ct,pv);eat('}');
        ct.forEach(function(t){catches.forEach(function(p){p.types.forEach(function(q){if(isA(t,q))F('error','error: exception '+t+' has already been caught',cl);});});
          if(checked(t)&&!isA('IOException',t)&&!isA(t,'IOException'))F('error','error: exception '+t+' is never thrown in body of corresponding try statement',cl);});
        catches.push({line:cl,types:ct,h:hh});}
      if(pk()==='finally')F('limit','not supported in this practice editor: a finally block');
    }else readLine=core(pv);
    eat('}');
    function covered(t){return throwsL.some(function(d){return isA(t,d);});}
    return {pv:pv,catches:catches,result:function(){
      /* compile-time checking: IOException from readString, then checked types thrown by handlers */
      var caughtIO=catches.some(function(c){return c.types.some(function(t){return isA('IOException',t);});});
      if(!caughtIO&&!covered('IOException'))return err('error','error: unreported exception IOException; must be caught or declared to be thrown',readLine);
      for(var k=0;k<catches.length;k++){var L=catches[k].h.last;if(L.k==='thr'&&checked(L.t)&&!covered(L.t))return err('error','error: unreported exception '+L.t+'; must be caught or declared to be thrown',L.l);}
      for(k=0;k<throwsL.length;k++){var d=throwsL[k];if(checked(d)&&!isA(d,'IOException'))return err('error','error: unreported exception '+d+'; must be caught or declared to be thrown. This is reported in main, which calls firstLine and declares only throws IOException.',throwsLine);}
      /* run */
      var out1='hello',out2,h2=null,printed=[];
      for(k=0;k<catches.length;k++){if(catches[k].types.some(function(t){return isA('NoSuchFileException',t);})){h2=catches[k].h;break;}}
      var res=null;
      if(!h2)out2='Exception in thread "main" java.nio.file.NoSuchFileException: missing.txt';
      else{res=run(h2,pv,'missing.txt',printed);
        if(res.thr)out2='Exception in thread "main" '+fq(res.thr)+(res.msg!=null?': '+res.msg:'');
        else out2=res.ret===null?'null':res.ret;}
      var print='> firstLine(Path.of("notes.txt"))\nhello\n> firstLine(Path.of("missing.txt"))\n'+printed.map(function(p){return p+'\n';}).join('')+out2;
      var useful=!(res&&!res.thr&&(res.ret===null||res.ret.trim()===''));
      return {outs:[out1,out2],print:print,ok:useful,failedCase:1,hint:useful?null:'The method compiles, but the missing-file result did not meet the task criterion. Return a non-empty fallback message or throw an exception instead.'};}};
  }}
return check;
})();
MJ.use('Notes.java', { check: CVU_CHECK, fields: true });
var CVU_LANES = {
 name: 'ln',
 lanes: [{ id: 'chk', label: 'Checked' }, { id: 'rt', label: 'Unchecked: under RuntimeException' }, { id: 'err', label: 'Unchecked: under Error' }],
 done: 'Only one branch is checked: <code>Exception</code> subclasses outside <code>RuntimeException</code>. Everything under <code>RuntimeException</code> or <code>Error</code> is unchecked.',
 items: [
  { n: '<code>IOException</code>', lane: 'chk', ok: '<code>IOException</code> extends <code>Exception</code> but not <code>RuntimeException</code>, so the compiler checks it.', w: { rt: '<code>IOException</code> does not extend <code>RuntimeException</code>.', err: 'It is an <code>Exception</code>, not an <code>Error</code>.' } },
  { n: '<code>NumberFormatException</code>', lane: 'rt', ok: 'It extends <code>IllegalArgumentException</code>, which extends <code>RuntimeException</code>, so callers of <code>Integer.parseInt</code> are not forced to catch it.', w: { chk: 'Its parents lead to <code>RuntimeException</code>, which makes it unchecked.', err: 'It is an <code>Exception</code>, not an <code>Error</code>.' } },
  { n: '<code>FileNotFoundException</code>', lane: 'chk', ok: 'It extends <code>IOException</code>, so it keeps the checked kind.', w: { rt: 'Its parent is <code>IOException</code>, not <code>RuntimeException</code>.', err: 'It is an <code>Exception</code>, not an <code>Error</code>.' } },
  { n: '<code>NullPointerException</code>', lane: 'rt', ok: 'It extends <code>RuntimeException</code>: unchecked.', w: { chk: 'It extends <code>RuntimeException</code>, so the compiler does not check it.', err: 'It is an <code>Exception</code>, not an <code>Error</code>.' } },
  { n: '<code>OutOfMemoryError</code>', lane: 'err', ok: 'It extends <code>VirtualMachineError</code>, an <code>Error</code>: the JVM itself ran out of memory.', w: { chk: 'Errors are never checked.', rt: 'It is an <code>Error</code>, not an <code>Exception</code>.' } },
  { n: '<code>InterruptedException</code>', lane: 'chk', ok: 'It extends <code>Exception</code> directly, so a caller of <code>Thread.sleep</code> must catch or declare it.', w: { rt: 'It extends <code>Exception</code> directly, not <code>RuntimeException</code>.', err: 'It is an <code>Exception</code>, not an <code>Error</code>.' } },
  { n: '<code>ArithmeticException</code>', lane: 'rt', ok: 'It extends <code>RuntimeException</code>; integer division by zero throws it without any compiler rule.', w: { chk: 'It extends <code>RuntimeException</code>, so it is unchecked.', err: 'It is an <code>Exception</code>, not an <code>Error</code>.' } }
 ]};
var CVU_MCQ = { goal: 'choice', n1: 'a1', n2: 'a2', q1: 'mcq-3-1', q2: 'mcq-3-2',
 r1: { ok: 'right', expl: {
   iae: 'The path was a valid argument; the outside world changed after the call was written.',
   right: 'A deleted file is an outside condition the caller can recover from, for example by asking for another file.',
   err: '<code>Error</code> is for serious JVM problems such as running out of memory, not for a missing file.',
   'null': 'Returning <code>null</code> hides why it failed, and the caller may crash later with a <code>NullPointerException</code>.' },
   mis: { iae: 'Nothing was wrong with the argument; the file disappeared.', err: 'Errors are for JVM problems.', 'null': 'A silent <code>null</code> hides the failure.' } },
 r2: { ok: 'right', answer: 'an unchecked <code>IllegalArgumentException</code>: the caller cannot recover from its own typo at run time; the code needs fixing.', expl: {
   chk: 'Forcing every caller to catch a bug that only a code fix can solve adds <code>catch</code> blocks that cannot do anything useful.',
   err: '<code>Error</code> is for serious JVM problems, not a bad argument.',
   clamp: 'Quietly changing the value hides the caller\'s bug.',
   right: 'A bad argument from the calling code is a bug, so it is unchecked.' },
   mis: { chk: 'The caller cannot recover from its own typo.', err: 'Errors are for JVM problems.', clamp: 'Hiding the bug leaves it unfixed.' } } };
var TOPIC = {
acts: ['context', 'tree', 'choose', 'declare'],
predict: { correct: 'error',
 why: {
  empty: 'Nothing in the method deals with a missing file, and the compiler will not let that pass for a checked exception.',
  error: '<code>Files.readString</code> is declared <code>throws IOException</code>, a checked exception. A method that calls it must catch it or declare it, so <code>javac</code> rejects this method before it can ever run.',
  crash: 'That would happen only if the method compiled. It does not compile, so it never runs.',
  warn: 'An unreported checked exception is a compile error, not a warning.' } },
plain: function (msg) {
 if (/reported in main/.test(msg)) { return 'Declaring the broader <code>Exception</code> passes it to <code>main</code>, and <code>main</code> declares only <code>IOException</code>.'; }
 if (/^unreported exception/.test(msg)) { return 'A checked exception here is neither caught nor declared.'; }
 if (/has already been caught/.test(msg)) { return 'An earlier <code>catch</code> block already matches this type, so this block could never run.'; }
 if (/is never thrown in body/.test(msg)) { return 'Nothing in this <code>try</code> block can throw that checked type.'; }
 return '';
},
code: {
 2: { goals: ['chk', 'rt', 'err'], init: function () { MJ.clearMarks(2); return {}; }, apply: function (x) { return x.MJ.lanes(x, CVU_LANES); } },
 3: { goals: ['choice'], init: function () { MJ.clearMarks(3); document.getElementById('mcq-3-1').hidden = false; document.getElementById('mcq-3-2').hidden = true; return {}; }, apply: function (x) { return x.MJ.mcq(x, CVU_MCQ); } },
 4: { file: 'Notes.java', cls: 'Notes', goals: ['compiles', 'missing'], idle: 'Press Run to check Notes.java and call firstLine on both cases.',
  limitMsg: 'The practice checker cannot read part of this method (see Problems). That is its limit, not your mistake: use the forms the reading shows.',
  check: function (x) { var C = x.C, g = x.g;
   g.compiles = x.stage === 'ran' ? 1 : 0;
   g.missing = x.stage === 'ran' && x.res.ok !== false ? 1 : 0;
   if (x.stage !== 'ran') { return null; }
   if (!g.missing) { return 'It compiles, and case 1 prints ' + C('hello') + '. Case 2 returned ' + (x.outs[1] === 'null' ? C('null') : 'an empty message') + ', which hides the failure. Return a non-empty fallback message or throw an exception instead.'; }
   return 'The method compiles: the checked ' + C('IOException') + ' is declared or handled, so the compiler accepts it. Case 2 shows the difference: a declared exception reaches ' + C('main') + ', while a handler decides the result itself.'; } }
}
};
