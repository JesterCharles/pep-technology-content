/* checked-vs-unchecked-exceptions: TOPIC for the jx engine. CVU_CHECK is main's bounded firstLine checker, unchanged
 (main's PEP_PAGE data, lines 37-99); exc-shell.js runs it for javac Notes.java and the two cases. */
var CVU_CHECK = (function () {
'use strict';
/* Bounded checker for one firstLine method: the compiler's checked-exception rules for a small set of types */
var PARENT={Throwable:null,Exception:'Throwable',Error:'Throwable',RuntimeException:'Exception',IOException:'Exception',FileSystemException:'IOException',
  NoSuchFileException:'FileSystemException',FileNotFoundException:'IOException',UncheckedIOException:'RuntimeException',IllegalArgumentException:'RuntimeException',
  IllegalStateException:'RuntimeException',NullPointerException:'RuntimeException',InterruptedException:'Exception'};
var PKG={NoSuchFileException:'java.nio.file.',FileSystemException:'java.nio.file.',IOException:'java.io.',UncheckedIOException:'java.io.',FileNotFoundException:'java.io.'};
var KEYWORD=/^(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|true|false|null|_)$/;
function decodeJavaString(token){var out='',i=1,end=token.length-1,map={b:'\b',t:'\t',n:'\n',f:'\f',r:'\r',s:' ', '"':'"',"'":"'",'\\':'\\'};while(i<end){var c=token.charAt(i++);if(c!=='\\'){out+=c;continue;}if(i>=end)return {error:'illegal escape character'};c=token.charAt(i++);if(c==='u'){while(token.charAt(i)==='u')i++;var hex=token.slice(i,i+4);if(!/^[0-9a-fA-F]{4}$/.test(hex))return {error:'illegal Unicode escape'};var cp=parseInt(hex,16);if([10,13,34,92].indexOf(cp)>=0)return {unsupported:'Unicode escape changes Java tokenization'};out+=String.fromCodePoint(cp);i+=4;continue;}if(/[0-7]/.test(c)){var oct=c,max=c<='3'?3:2;while(oct.length<max&&/[0-7]/.test(token.charAt(i)))oct+=token.charAt(i++);out+=String.fromCodePoint(parseInt(oct,8));continue;}if(Object.prototype.hasOwnProperty.call(map,c)){out+=map[c];continue;}return {error:'illegal escape character'};}return {value:out};}
function isA(t,anc){while(t){if(t===anc)return true;t=PARENT[t];}return false;}
function checked(t){return isA(t,'Throwable')&&!isA(t,'RuntimeException')&&!isA(t,'Error');}
function fq(t){return (PKG[t]||'java.lang.')+t;}
var CORE=['String','text','=','Files','.','readString','(','file',')',';','return','text','.','lines','(',')','.','findFirst','(',')','.','orElse','(','""',')',';'];
function err(kind,msg,line){return {problem:{kind:kind,msg:msg,line:line}};}
function check(src,lib){var Tk=lib.lex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?lib.lineOf(src,Tk[i].p):lib.lineOf(src,src.length);}
  function F(kind,msg,l){var e=new Error(msg);e.pr={kind:kind,msg:msg,line:l||ln()};throw e;}
  function eat(v){if(pk()===v){i++;return;}F('error',"error: '"+v+"' expected");}
  function type(){var v=pk(),l=ln();if(/^[A-Za-z_$][\w$]*$/.test(v)&&pk(1)==='.')F('limit','not supported in this practice editor: use a simple exception type name, without a package prefix',l);if(!/^[A-Z][\w$]*$/.test(v))F('error','error: <identifier> expected');i++;if(!(v in PARENT))F('limit','not supported in this practice editor: exception type '+v,l);return v;}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v)||KEYWORD.test(v))F('error','error: <identifier> expected');i++;return v;}
  function core(){var l0=ln(),start=i;for(var k=0;k<CORE.length;k++){if(pk()!==CORE[k])F('limit','not supported in this practice editor: keep the two starter lines that read the file exactly as they are',ln());i++;}return Tk[start]?lib.lineOf(src,Tk[start].p):l0;}
  try{
    if(!Tk.length)F('error','error: the editor is empty; write the firstLine method',1);
    if(pk()!=='static'||pk(1)!=='String'||pk(2)!=='firstLine')F('limit','not supported in this practice editor: keep the header static String firstLine(Path file)');
    i+=3;eat('(');if(pk()!=='Path'||pk(1)!=='file')F('limit','not supported in this practice editor: keep the parameter Path file');i+=2;eat(')');
    var throwsL=[],throwsLine=0;
    if(pk()==='throws'){throwsLine=ln();i++;throwsL.push(type());while(pk()===','){i++;throwsL.push(type());}}
    eat('{');
    var readLine,catches=[];
    if(pk()==='try'){i++;eat('{');readLine=core();eat('}');
      if(pk()!=='catch')F('limit','not supported in this practice editor: follow the try block with at least one catch block');
      while(pk()==='catch'){var cl=ln();i++;eat('(');var ct=type();if(pk()==='|')F('limit','not supported in this practice editor: one exception type per catch block');var cv=ident();if(cv==='file')F('error','error: variable file is already defined in method firstLine(Path)',cl);eat(')');eat('{');
        var h={line:cl,type:ct,v:cv};
        if(pk()==='return'){i++;if(pk()==='null'){h.ret=null;i++;}else if(/^"/.test(pk())){var decoded=decodeJavaString(pk());if(decoded.unsupported)F('limit','not supported in this practice editor: '+decoded.unsupported);if(decoded.error)F('error','error: '+decoded.error);h.ret=decoded.value;i++;}else F('limit','not supported in this practice editor: return a string literal or null here');eat(';');}
        else if(pk()==='throw'){var tl=ln();i++;eat('new');var nt=pk();if(['RuntimeException','UncheckedIOException','IOException'].indexOf(nt)<0)F('limit','not supported in this practice editor: throw new RuntimeException, UncheckedIOException or IOException here');i++;eat('(');
          var msgArg=null;if(/^"/.test(pk())){var decodedMsg=decodeJavaString(pk());if(decodedMsg.unsupported)F('limit','not supported in this practice editor: '+decodedMsg.unsupported);if(decodedMsg.error)F('error','error: '+decodedMsg.error);msgArg=decodedMsg.value;i++;eat(',');}
          if(pk()!==cv)F('limit','not supported in this practice editor: pass the caught exception '+cv+' as the cause');i++;eat(')');eat(';');
          if(nt==='UncheckedIOException'&&!isA(ct,'IOException'))F('error','error: incompatible types: '+ct+' cannot be converted to IOException',tl);
          h.thr=nt;h.msg=msgArg;h.tline=tl;}
        else F('limit','not supported in this practice editor: a catch block here holds one return or throw statement');
        eat('}');
        catches.forEach(function(p){if(isA(ct,p.type))F('error','error: exception '+ct+' has already been caught',cl);});
        if(checked(ct)&&!isA('IOException',ct)&&!isA(ct,'IOException'))F('error','error: exception '+ct+' is never thrown in body of corresponding try statement',cl);
        catches.push(h);}
      if(pk()==='finally')F('limit','not supported in this practice editor: a finally block');
    }else readLine=core();
    eat('}');
    if(i<Tk.length)F('limit','not supported in this practice editor: write only the firstLine method');
    /* compile-time checking: IOException from readString, then checked types thrown by handlers */
    function covered(t){return throwsL.some(function(d){return isA(t,d);});}
    var caughtIO=catches.some(function(c){return isA('IOException',c.type);});
    if(!caughtIO&&!covered('IOException'))return err('error','error: unreported exception IOException; must be caught or declared to be thrown',readLine);
    for(var k=0;k<catches.length;k++){var c=catches[k];if(c.thr&&checked(c.thr)&&!covered(c.thr))return err('error','error: unreported exception '+c.thr+'; must be caught or declared to be thrown',c.tline);}
    for(k=0;k<throwsL.length;k++){var d=throwsL[k];if(checked(d)&&!isA(d,'IOException'))return err('error','error: unreported exception '+d+'; must be caught or declared to be thrown. This is reported in main, which calls firstLine and declares only throws IOException.',throwsLine);}
    /* run */
    var out1='hello',out2,h2=null;
    for(k=0;k<catches.length;k++){if(isA('NoSuchFileException',catches[k].type)){h2=catches[k];break;}}
    if(!h2)out2='Exception in thread "main" java.nio.file.NoSuchFileException: missing.txt';
    else if(h2.thr)out2='Exception in thread "main" '+fq(h2.thr)+': '+(h2.msg!=null?h2.msg:'java.nio.file.NoSuchFileException: missing.txt');
    else out2=h2.ret===null?'null':h2.ret;
    var print='> firstLine(Path.of("notes.txt"))\n'+out1+'\n> firstLine(Path.of("missing.txt"))\n'+out2;
    var useful=!(h2&&!h2.thr&&(h2.ret===null||h2.ret.trim()===''));
    return {outs:[out1,out2],print:print,ok:useful,failedCase:1,hint:useful?null:'The method compiles, but the missing-file result did not meet the task criterion. Return a non-empty fallback message or throw an exception instead.'};
  }catch(e){if(e&&e.pr)return {problem:e.pr};throw e;}}
return check;
})();
MJ.use('Notes.java', { check: CVU_CHECK });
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
