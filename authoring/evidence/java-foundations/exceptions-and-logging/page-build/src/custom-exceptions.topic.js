/* custom-exceptions: TOPIC for the jx engine. CE_CHECK is main's bounded parseQuantity checker, unchanged
 (main's PEP_PAGE data, lines 740-814); exc-shell.js runs it for javac Quantity.java and the five inputs. */
var CE_CHECK = (function () {
'use strict';
/* Bounded checker for one exception class and one parseQuantity method */
var NFE='java.lang.NumberFormatException: For input string: "ten"';
var THROWABLE={Throwable:1,Exception:1,NumberFormatException:1};
var KEYWORD=/^(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|true|false|null|_)$/;
function decodeJavaString(token){var out='',i=1,end=token.length-1,map={b:'\b',t:'\t',n:'\n',f:'\f',r:'\r',s:' ', '"':'"',"'":"'",'\\':'\\'};while(i<end){var c=token.charAt(i++);if(c!=='\\'){out+=c;continue;}if(i>=end)return {error:'illegal escape character'};c=token.charAt(i++);if(c==='u'){while(token.charAt(i)==='u')i++;var hex=token.slice(i,i+4);if(!/^[0-9a-fA-F]{4}$/.test(hex))return {error:'illegal Unicode escape'};var cp=parseInt(hex,16);if([10,13,34,92].indexOf(cp)>=0)return {unsupported:'Unicode escape changes Java tokenization'};out+=String.fromCodePoint(cp);i+=4;continue;}if(/[0-7]/.test(c)){var oct=c,max=c<='3'?3:2;while(oct.length<max&&/[0-7]/.test(token.charAt(i)))oct+=token.charAt(i++);out+=String.fromCodePoint(parseInt(oct,8));continue;}if(Object.prototype.hasOwnProperty.call(map,c)){out+=map[c];continue;}return {error:'illegal escape character'};}return {value:out};}
function check(src,lib){var Tk=lib.lex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?lib.lineOf(src,Tk[i].p):lib.lineOf(src,src.length);}
  function F(kind,msg,l){var e=new Error(msg);e.pr={kind:kind,msg:msg,line:l||ln()};throw e;}
  function eat(v){if(pk()===v){i++;return;}F('error',"error: '"+v+"' expected");}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v)||KEYWORD.test(v))F('error','error: <identifier> expected');i++;return v;}
  function seq(a,msg){for(var k=0;k<a.length;k++){if(pk()!==a[k])F('limit','not supported in this practice editor: '+msg);i++;}}
  try{
    if(!Tk.length)F('error','error: the editor is empty; write the class and the method',1);
    /* class */
    seq(['class','QuantityException','extends'],'keep class QuantityException extends Exception');
    var base=pk();if(base!=='Exception'&&base!=='RuntimeException')F('limit','not supported in this practice editor: extend Exception or RuntimeException');i++;eat('{');
    var ctors=[];
    while(pk()!=='}'){var cl=ln();if(['public','protected','private'].indexOf(pk())>=0)i++;
      if(pk()!=='QuantityException')F('limit','not supported in this practice editor: the class body holds constructors only');i++;eat('(');
      var ps=[];if(pk()!==')'){do{if(ps.length)i++;var pt=pk();if(pt!=='String'&&!THROWABLE[pt])F('limit','not supported in this practice editor: constructor parameters of type String, Throwable or Exception');i++;ps.push({t:pt,v:ident()});}while(pk()===',');}
      eat(')');eat('{');var sl=ln();eat('super');eat('(');var sa=[];
      if(pk()!==')'){do{if(sa.length)i++;var a=pk(),found=null;ps.forEach(function(p){if(p.v===a)found=p;});if(!found)F('error','error: cannot find symbol: variable '+a);i++;sa.push(found);}while(pk()===',');}
      eat(')');eat(';');eat('}');
      var st=sa.map(function(p){return p.t==='String'?'S':'T';}).join('');
      if(['','S','ST','T'].indexOf(st)<0)F('error','error: no suitable constructor found for '+base+'('+sa.map(function(p){return p.t;}).join(',')+')',sl);
      var sig=ps.map(function(p){return p.t;}).join(',');
      ctors.forEach(function(c){if(c.sig===sig)F('error','error: constructor QuantityException('+sig+') is already defined in class QuantityException',cl);});
      ctors.push({sig:sig,ps:ps,msgP:st.charAt(0)==='S'?sa[0].v:null,causeP:st==='ST'?sa[1].v:(st==='T'?sa[0].v:null),line:cl});}
    eat('}');
    /* method */
    seq(['static','int','parseQuantity','(','String','text',')'],'keep static int parseQuantity(String text)');
    var decl=[];if(pk()==='throws'){i++;decl.push(ident());while(pk()===','){i++;decl.push(ident());}}
    eat('{');seq(['int','n',';'],'keep int n; as the first line of the method');
    function newQ(scope){var tl=ln();seq(['throw','new','QuantityException','('],'throw new QuantityException(...) here');
      var parts=[];do{if(parts.length)i++;var t=pk();
        if(/^"/.test(t)){var decoded=decodeJavaString(t);if(decoded.unsupported)F('limit','not supported in this practice editor: '+decoded.unsupported);if(decoded.error)F('error','error: '+decoded.error);parts.push({s:decoded.value});}else if(t==='text')parts.push({v:'text'});
        else if(t==='n'){if(scope==='catch')F('error','error: variable n might not have been initialized');parts.push({v:'n'});}
        else F('limit','not supported in this practice editor: build the message from string literals, text and n');i++;}while(pk()==='+');
      var cause=null;if(pk()===','){i++;var cv=pk(),cvl=ln();i++;if(scope!=='catch'||cv!==catchVar)F('error','error: cannot find symbol: variable '+cv,cvl);cause=cv;}
      eat(')');eat(';');
      var want=cause?'T':'',ctor=null;ctors.forEach(function(c){var s=c.ps.map(function(p){return p.t==='String'?'S':'T';}).join('');if(s===('S'+want))ctor=c;});
      if(!ctor){var got='String'+(cause?',NumberFormatException':'');
        F('error',ctors.length===1?'error: constructor QuantityException in class QuantityException cannot be applied to given types; required: '+(ctors[0].sig||'no arguments')+', found: '+got:'error: no suitable constructor found for QuantityException('+got+')',tl);}
      if(base==='Exception'&&decl.indexOf('QuantityException')<0&&decl.indexOf('Exception')<0&&decl.indexOf('Throwable')<0)F('error','error: unreported exception QuantityException; must be caught or declared to be thrown',tl);
      return {parts:parts,cause:!!cause,ctor:ctor};}
    function ifStmt(where){var il=ln();i++;eat('(');if(pk()!=='n')F('limit','not supported in this practice editor: test n in the if condition');
      if(where==='before')F('error','error: variable n might not have been initialized',il);
      i++;var op=pk();if(['<','<=','>','>=','==','!='].indexOf(op)<0)F('limit','not supported in this practice editor: compare n with <, <=, >, >=, == or !=');i++;
      var lim=pk();if(!/^\d+$/.test(lim))F('limit','not supported in this practice editor: compare n with a whole number');i++;eat(')');
      var br=pk()==='{';if(br)i++;var th=newQ('if');if(br)eat('}');return {op:op,lim:Number(lim),th:th};}
    var catchVar=null,rule=null;
    if(pk()==='if')ifStmt('before');
    seq(['try','{','n','=','Integer','.','parseInt','(','text',')',';','}','catch','(','NumberFormatException'],'keep the try block and catch (NumberFormatException e) as they are');
    catchVar=ident();if(catchVar==='text'||catchVar==='n')F('error','error: variable '+catchVar+' is already defined in method parseQuantity(String)',ln());eat(')');eat('{');var wrap=newQ('catch');eat('}');
    if(pk()==='if')rule=ifStmt('after');
    seq(['return','n',';','}'],'end the method with return n;');
    if(i<Tk.length)F('limit','not supported in this practice editor: write only the class and the method');
    /* run */
    function build(th,text,n){var m=th.parts.map(function(p){return p.s!=null?p.s:(p.v==='text'?text:String(n));}).join('');
      var msg=th.ctor.msgP?m:(th.ctor.causeP&&th.cause?NFE:'null'),cause=(th.cause&&th.ctor.causeP)?NFE:'null';
      return msg+' | cause: '+cause;}
    function holds(r,n){switch(r.op){case '<':return n<r.lim;case '<=':return n<=r.lim;case '>':return n>r.lim;case '>=':return n>=r.lim;case '==':return n===r.lim;default:return n!==r.lim;}}
    var inputs=['3','1','ten','0','-1'];
    var outs=inputs.map(function(t){if(t==='ten')return build(wrap,t,0);var n=Number(t);if(rule&&holds(rule,n))return build(rule.th,t,n);return String(n);});
    var hint;
    if(outs[0]!=='3')hint='Your rule also rejects `"3"`. Check the comparison against 1.';
    else if(outs[1]!=='1')hint='`"1"` is valid: the rule applies only when `n` is less than 1.';
    else if(/cause: null$/.test(outs[2])&&wrap.cause)hint='The catch block passes the caught exception, but your constructor does not forward it to `super`.';
    else if(/cause: null$/.test(outs[2]))hint='For `"ten"`, the new exception still has no cause: the catch block passes only a message.';
    else if(outs[3]==='0'||outs[4]==='-1')hint='Both `"0"` and `"-1"` break the less-than-1 business rule.';
    else hint='Compare each result with its target, character by character.';
    var print=inputs.map(function(t,j){return '> parseQuantity("'+t+'")\n'+outs[j];}).join('\n');
    return {outs:outs,print:print,hint:hint};
  }catch(e){if(e&&e.pr)return {problem:e.pr};throw e;}}
return check;
})();
MJ.use('Quantity.java', { check: CE_CHECK });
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
   var src = x.src.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
   g.ctor = ran && /QuantityException\s*\(\s*String\s+([A-Za-z_$][\w$]*)\s*,\s*(?:Throwable|Exception|NumberFormatException)\s+([A-Za-z_$][\w$]*)\s*\)\s*\{\s*super\s*\(\s*\1\s*,\s*\2\s*\)/.test(src) ? 1 : 0;
   g.cause = ran && o[2] === 'not a number: ten | cause: ' + CE_NFE ? 1 : 0;
   g.rule = ran && o[0] === '3' && o[1] === '1' && o[3] === Q && o[4] === Q ? 1 : 0;
   if (!ran) { return null; }
   if (!(g.ctor && g.cause && g.rule)) { return 'It compiles. ' + x.res.hint.replace(/`([^`]+)`/g, function (m, c) { return C(c); }); }
   return 'All five match: the new constructor forwards the cause, the wrapper keeps the original ' + C('NumberFormatException') + ', and the business rule accepts ' + C('1') + ' while throwing your own exception below 1.'; } }
}
};
