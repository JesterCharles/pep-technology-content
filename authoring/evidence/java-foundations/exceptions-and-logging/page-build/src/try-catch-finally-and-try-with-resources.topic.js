/* try-catch-finally-and-try-with-resources: TOPIC for the jx engine. TCF_CHECK is main's bounded ratio checker (main's
 PEP_PAGE data, lines 36-79), extended in review r1 stage F1 so common valid forms are read instead of blamed: an access
 modifier, a renamed parameter or local, var, Integer.valueOf, a final catch parameter, a catch message built with +
 (literals, the input, e, e.getMessage()), String locals, println and e.printStackTrace() before the return, and a static
 helper method that returns a String (lib.x = ExcExpr in exc-shell.js). TCF_TWR is main's useBoth construction checker,
 unchanged (main's second page script, lines 6-21). exc-shell.js runs the first for javac Ratio.java and the three inputs,
 the second for Check on UseBoth.java. */
var TCF_CHECK = (function () {
'use strict';
/* Bounded checker for one ratio method: catch-block matching and ordering for a small set of types */
var PARENT={Throwable:null,Exception:'Throwable',Error:'Throwable',RuntimeException:'Exception',IllegalArgumentException:'RuntimeException',
  NumberFormatException:'IllegalArgumentException',ArithmeticException:'RuntimeException',NullPointerException:'RuntimeException',IOException:'Exception'};
function isA(t,anc){while(t){if(t===anc)return true;t=PARENT[t];}return false;}
function fq(t){return (t==='IOException'?'java.io.':'java.lang.')+t;}
var INPUTS=[{s:'4',ex:null,val:'100 / 4 = 25'},{s:'12a',ex:'NumberFormatException',msg:'For input string: "12a"'},{s:'0',ex:'ArithmeticException',msg:'/ by zero'}];
function check(src,lib){var Tk=lib.lex(src),i=0,X=lib.x;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?lib.lineOf(src,Tk[i].p):lib.lineOf(src,src.length);}
  function F(kind,msg,l){var e=new Error(msg);e.pr={kind:kind,msg:msg,line:l||ln()};throw e;}
  function eat(v){if(pk()===v){i++;return;}F('error',"error: '"+v+"' expected");}
  var P=X.cursor(Tk,function(){return i;},function(v){i=v;},ln,F);
  function type(){var v=pk(),l=ln();if(/^[A-Za-z_$][\w$]*$/.test(v)&&pk(1)==='.')F('limit','not supported in this practice editor: use a simple exception type name, without a package prefix',l);if(!/^[A-Z][\w$]*$/.test(v))F('error','error: <identifier> expected');i++;if(!(v in PARENT))F('limit','not supported in this practice editor: exception type '+v,l);return v;}
  function ident(){return X.ident(P);}
  var methods={},env0={$F:F,$methods:methods,$isA:isA,$fq:fq,$excType:function(t){return t in PARENT;}};
  /* Statements a catch block may hold before its return: String locals, println, e.printStackTrace(). */
  function handler(cv,types){var body=[];
    while(true){
      if(X.isLocal(P)){body.push(X.parseLocal(P));continue;}
      if(X.isPrint(P)){body.push(X.parsePrint(P));continue;}
      if(pk()===cv&&pk(1)==='.'&&pk(2)==='printStackTrace'){var pl=ln();i+=3;eat('(');eat(')');eat(';');body.push({k:'trace',l:pl});continue;}
      break;}
    if(pk()!=='return')F('limit','not supported in this practice editor: a catch block here ends with one return of a String');
    var rl=ln();i++;var e=X.expr(P);eat(';');
    if(pk()!=='}')F('limit','not supported in this practice editor: a catch block here ends with its return statement');
    return {body:body,ret:e,rl:rl,cv:cv,types:types};}
  /* Runs (or, with c undefined, only type-checks) a handler for one input: printed lines in out, then the String it returns. */
  function run(h,pv,c,out){var env={vars:Object.create(null),$F:F,$methods:methods,$isA:isA,$fq:fq,$sig:'ratio(String)'};
    env.vars[pv]={t:'String',v:c?c.s:undefined};env.vars[h.cv]={t:'exc:'+(h.types.length>1?'Exception':h.types[0]),v:c?{name:c.ex,msg:c.msg}:undefined};
    h.body.forEach(function(st){if(st.k==='local')X.local(st,env);else if(st.k==='print')X.runPrint(st,env,out);else if(out){out.push(fq(c.ex)+': '+c.msg);out.push('\t... stack frames (not shown by this practice editor)');}});
    var r=X.ev(h.ret,env);if(!X.assignable(r.t,'String',env))F('error','error: incompatible types: '+X.show(r.t)+' cannot be converted to String',h.rl);
    return r.v===null?'null':r.v;}
  function tcfMethod(){
    var lim='not supported in this practice editor: keep static String ratio(String input) { try {';
    i+=2;eat('(');if(pk()==='final')i++;if(pk()!=='String')F('limit',lim);i++;var pv=ident();eat(')');
    if(pk()==='throws')F('limit','not supported in this practice editor: a throws clause on ratio');
    eat('{');if(pk()!=='try'||pk(1)!=='{')F('limit',lim);i+=2;
    /* The two kept lines: [final] (int | var) <n> = Integer.parseInt(<input>); return "100 / " + <n> + " = " + (100 / <n>); */
    var keep='not supported in this practice editor: keep the two lines inside try exactly as they are';
    if(pk()==='final')i++;if(pk()!=='int'&&pk()!=='var')F('limit',keep);i++;var nv=pk();if(!X.isIdent(nv))F('limit',keep);if(nv===pv)F('error','error: variable '+nv+' is already defined in method ratio(String)');i++;
    var core=['=','Integer','.','*parse','(',pv,')',';','return','"100 / "','+',nv,'+','" = "','+','(','100','/',nv,')',';'];
    for(var k=0;k<core.length;k++){if(core[k]==='*parse'?(pk()!=='parseInt'&&pk()!=='valueOf'):pk()!==core[k])F('limit',keep);i++;}
    eat('}');
    if(pk()!=='catch')F('limit','not supported in this practice editor: follow the try block with at least one catch block');
    var catches=[];
    while(pk()==='catch'){var cl=ln();i++;eat('(');if(pk()==='final')i++;var types=[type()];
      while(pk()==='|'){i++;var tl=ln(),t2=type();types.forEach(function(t){if(isA(t,t2)||isA(t2,t))F('error','error: Alternatives in a multi-catch statement cannot be related by subclassing',tl);});types.push(t2);}
      var cv=ident();if(cv===pv)F('error','error: variable '+pv+' is already defined in method ratio(String)',cl);eat(')');eat('{');
      var h=handler(cv,types);eat('}');
      types.forEach(function(t){catches.forEach(function(c){c.types.forEach(function(p){if(isA(t,p))F('error','error: exception '+t+' has already been caught',cl);});});
        if(t==='IOException')F('error','error: exception IOException is never thrown in body of corresponding try statement',cl);});
      catches.push({types:types,h:h});}
    if(pk()==='finally')F('limit','not supported in this practice editor: a finally block in this method');
    eat('}');
    return {pv:pv,catches:catches};}
  try{
    if(!Tk.length)F('error','error: the editor is empty; write the ratio method',1);
    X.imports(P);
    var rm=null;
    while(i<Tk.length){var hl=ln(),mods=X.modifiers(P);
      if(pk()==='String'&&pk(1)==='ratio'&&pk(2)==='('){if(rm)F('error','error: method ratio(String) is already defined in class Ratio',hl);
        if(!mods['static'])F('limit','not supported in this practice editor: keep static String ratio(String input) { try {',hl);rm=tcfMethod();continue;}
      if(pk()==='class'||pk()==='interface'||pk()==='record'||pk()==='enum'||(!Object.keys(mods).length&&pk()!=='String'&&pk()!=='int'))F('limit','not supported in this practice editor: write only the ratio method',hl);
      var hp=X.helper(P,mods,env0);methods[hp.name]=hp;}
    if(!rm)F('limit','not supported in this practice editor: keep static String ratio(String input) { try {',1);
    Object.keys(methods).forEach(function(k){X.checkHelper(methods[k],env0);});
    rm.catches.forEach(function(c){run(c.h,rm.pv,undefined);});
    var printed=[];
    var outs=INPUTS.map(function(c,j){printed[j]=[];if(!c.ex)return c.val;
      for(var q=0;q<rm.catches.length;q++){if(rm.catches[q].types.some(function(t){return isA(c.ex,t);}))return run(rm.catches[q].h,rm.pv,c,printed[j]);}
      return 'Exception in thread "main" java.lang.'+c.ex+': '+c.msg;});
    var hint=null;
    if(outs[1]!=='Enter digits only'&&outs[1]==='Something went wrong')hint='For `"12a"`, the broad block still answers first. Which block should Java meet first?';
    else if(/^Exception in thread/.test(outs[2]))hint='For `"0"`, `100 / n` throws `ArithmeticException`, and no block catches it.';
    else if(/^Exception in thread/.test(outs[1]))hint='For `"12a"`, `NumberFormatException` is not caught by any block.';
    else hint='Compare each result with its target; keep both messages exactly as given.';
    var print=INPUTS.map(function(c,j){return '> ratio("'+c.s+'")\n'+printed[j].map(function(p){return p+'\n';}).join('')+outs[j];}).join('\n');
    return {outs:outs,print:print,hint:hint};
  }catch(e){if(e&&e.pr)return {problem:e.pr};throw e;}}
return check;
})();
var TCF_TWR = (function () {
'use strict';
function tokens(source){var out=[],pattern=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|([A-Za-z_$][\w$]*|"(?:[^"\\\n]|\\.)*"|.)/g,match;while((match=pattern.exec(source))){if(match[1]!==undefined)out.push(match[1]);}return out;}
function sameTokens(left,right){var a=tokens(left),b=tokens(right);return a.length===b.length&&a.every(function(token,index){return token===b[index];});}
var JAVA_WORD=/^(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|true|false|null)$/;
function decodeJavaString(token){var out='',i=1,end=token.length-1,map={b:'\b',t:'\t',n:'\n',f:'\f',r:'\r',s:' ', '"':'"',"'":"'",'\\':'\\'};while(i<end){var c=token.charAt(i++);if(c!=='\\'){out+=c;continue;}if(i>=end)return {error:'illegal escape character'};c=token.charAt(i++);if(c==='u'){while(token.charAt(i)==='u')i++;var hex=token.slice(i,i+4);if(!/^[0-9a-fA-F]{4}$/.test(hex))return {error:'illegal Unicode escape'};var cp=parseInt(hex,16);if([10,13,34,92].indexOf(cp)>=0)return {unsupported:'Unicode escape changes Java tokenization'};out+=String.fromCodePoint(cp);i+=4;continue;}if(/[0-7]/.test(c)){var oct=c,max=c<='3'?3:2;while(oct.length<max&&/[0-7]/.test(token.charAt(i)))oct+=token.charAt(i++);out+=String.fromCodePoint(parseInt(oct,8));continue;}if(Object.prototype.hasOwnProperty.call(map,c)){out+=map[c];continue;}return {error:'illegal escape character'};}return {value:out};}
function evaluate(source){var t=tokens(source);
  function fail(kind,message){var error=new Error(message);error.kind=kind;throw error;}
  function decodedLiteral(token,place){if(!/^"/.test(token||''))fail('invalid',place+' needs one Java string literal.');var decoded=decodeJavaString(token);if(decoded.unsupported)fail('unsupported','Not supported in this practice editor: '+decoded.unsupported+'.');if(decoded.error)fail('invalid','Compile error: '+decoded.error+' in '+place+'.');return decoded.value;}
  function parseResource(part,label){var i=0;if(part[i]==='final')i++;var type=part[i++];if(type!=='Res'&&type!=='var'){if(part[i]==='.'||part.indexOf('.')>=0)fail('unsupported','Not supported in this practice editor: qualified resource types. Use the lesson\'s simple Res type or var.');fail('unsupported','Not supported in this practice editor: resource types other than the lesson\'s Res type or var.');}var variable=part[i++];if(variable!=='_'&&(!/^[A-Za-z_$][\w$]*$/.test(variable||'')||JAVA_WORD.test(variable)))fail('invalid','A resource name must be a legal Java identifier; keywords and literals cannot be used.');if(variable==='System')fail('invalid','A resource name cannot shadow System in this bounded method.');if(part[i++]!=='='||part[i++]!=='new')fail('invalid','Each resource declaration must create and initialize one resource.');if(part[i]!=='Res'){if(part[i+1]==='.')fail('unsupported','Not supported in this practice editor: qualified constructor names. Use the lesson\'s simple Res constructor.');fail('invalid','Each declaration must create the lesson\'s resource type.');}i++;if(part[i++]!=='('||part[part.length-1]!==')'||i!==part.length-2)fail('invalid','Each resource constructor needs one string label.');if(decodedLiteral(part[i],'a resource label')!==label)fail('invalid','Open the requested resources in the requested order.');return variable;}
  function splitResources(header){var parts=[],start=0,depth=0;for(var i=0;i<header.length;i++){if(header[i]==='(')depth++;else if(header[i]===')')depth--;else if(header[i]===';'&&depth===0){parts.push(header.slice(start,i));start=i+1;}}if(start<header.length)parts.push(header.slice(start));while(parts.length&&parts[parts.length-1].length===0)parts.pop();return parts;}
  try{
    if(t.length<6||t[0]!=='static'||t[1]!=='void'||t[2]!=='useBoth'||t[3]!=='('||t[4]!==')'||t[5]!=='{')fail('invalid','Keep the supplied useBoth method shell.');
    if(t.length===6)fail('invalid','Use one resource-management statement inside the method.');
    if(t[t.length-1]!=='}')fail('invalid','Close the supplied useBoth method after its resource-management statement.');
    var i=6;if(t[i++]!=='try'||t[i++]!=='(')fail('invalid','Use one resource-management statement inside the method.');var headerStart=i,depth=1;while(i<t.length&&depth){if(t[i]==='(')depth++;else if(t[i]===')')depth--;i++;}if(depth!==0)fail('invalid','The resource header must close before its body.');var header=t.slice(headerStart,i-1),parts=splitResources(header);if(parts.length!==2)fail('invalid','Put exactly two resource declarations in one shared header, separated by a semicolon.');var first=parseResource(parts[0],'a'),second=parseResource(parts[1],'b');if(first===second&&first!=='_')fail('invalid','Named resource variables must be distinct; the Java 25 unnamed variable _ may be reused.');
    if(t[i++]!=='{')fail('invalid','The resource statement needs one body.');var bodyStart=i,bodyDepth=1;while(i<t.length&&bodyDepth){if(t[i]==='{')bodyDepth++;else if(t[i]==='}')bodyDepth--;i++;}if(bodyDepth!==0)fail('invalid','The resource statement needs one closed body.');var body=t.slice(bodyStart,i-1);if(body.length!==9||body[0]!=='System'||body[1]!=='.'||body[2]!=='out'||body[3]!=='.'||body[4]!=='println'||body[5]!=='('||body[7]!==')'||body[8]!==';'||decodedLiteral(body[6],'the print call')!=='use')fail('invalid','The block body must perform the requested action exactly once while both resources are open.');if(i!==t.length-1)fail('unsupported','Not supported in this practice editor: keep only the one resource-management statement inside useBoth.');return {ok:true};
  }catch(error){return {ok:false,kind:error.kind||'invalid',message:error.message||'The construction is outside this bounded practice editor.'};}}
return evaluate;
})();
MJ.use('Ratio.java', { check: TCF_CHECK });
MJ.use('UseBoth.java', { construct: TCF_TWR });
var TCF_LANES = {
 name: 'ln',
 lanes: [{ id: 'cont', label: 'Runs, then the code after it' }, { id: 'leave', label: 'Runs, then the method is left' }, { id: 'none', label: 'Does not run' }],
 done: '<code>finally</code> runs on every way out of the <code>try</code> statement; only stopping the JVM skips it.',
 items: [
  { n: 'The <code>try</code> block finishes without an exception', lane: 'cont', ok: 'Nothing went wrong, so <code>finally</code> runs and the code after the statement continues.', w: { leave: 'Nothing makes the method stop here.', none: '<code>finally</code> runs even when nothing goes wrong.' } },
  { n: 'The <code>try</code> block throws <code>NumberFormatException</code>; a matching <code>catch</code> handles it and finishes', lane: 'cont', ok: 'Once a <code>catch</code> handles it, the statement ends normally: <code>finally</code>, then the next code.', w: { leave: 'The exception was handled, so the method carries on.', none: '<code>finally</code> runs after the <code>catch</code> block.' } },
  { n: 'The <code>try</code> block throws <code>ArithmeticException</code> and no <code>catch</code> matches it', lane: 'leave', ok: '<code>finally</code> runs first, then the exception travels on to the caller.', w: { cont: 'Nothing handled the exception, so the code after the statement is skipped.', none: '<code>finally</code> runs even for an exception that is not caught.' } },
  { n: 'The <code>try</code> block executes <code>return total;</code>', lane: 'leave', ok: '<code>finally</code> runs, then the method returns <code>total</code>.', w: { cont: 'A <code>return</code> leaves the method.', none: '<code>finally</code> runs before the method returns.' } },
  { n: 'A <code>catch</code> block throws a new <code>IllegalStateException</code>', lane: 'leave', ok: '<code>finally</code> runs, then the new exception leaves the method.', w: { cont: 'The new exception is not handled here, so the method is left.', none: '<code>finally</code> runs even when a <code>catch</code> throws.' } },
  { n: 'The <code>try</code> block calls <code>System.exit(0)</code>', lane: 'none', ok: '<code>System.exit</code> stops the JVM and never returns, so the pending <code>finally</code> never runs.', w: { cont: 'The JVM stops; no later code runs.', leave: 'Nothing is returned to a caller: the whole program stops.' } }
 ]};
var TCF_MCQ = { goal: 'order', n1: 'a1', n2: 'a2', q1: 'mcq-4-1', q2: 'mcq-4-2',
 r1: { ok: 'right', expl: {
   fwd: 'Resources close in the reverse order of opening, so <code>b</code> closes before <code>a</code>.',
   noclose: 'try-with-resources calls <code>close()</code> automatically when the block ends.',
   right: 'Opened <code>a</code> then <code>b</code>, used, then closed in reverse: <code>b</code>, then <code>a</code>.',
   each: 'Both resources are open together, and the block runs once.' },
   mis: { fwd: 'Closing runs in reverse order.', noclose: '<code>close()</code> is called for you.', each: 'The block runs once with both open.' } },
 r2: { ok: 'right', answer: '<code>open left</code>, <code>open right</code>, <code>close right</code>, <code>close left</code>, <code>handled stopped</code>: the resources are closed before the <code>catch</code> block runs.', expl: {
   late: 'The <code>catch</code> block runs after the resources are already closed.',
   right: 'Close in reverse order first, then the <code>catch</code> block.',
   noclose: 'The resources still close when the block ends with an exception.',
   fwd: 'Closing still runs in reverse order: <code>right</code> before <code>left</code>.' },
   mis: { late: 'Resources close before the <code>catch</code>.', noclose: 'Resources close on an exception too.', fwd: 'Reverse order: <code>right</code>, then <code>left</code>.' } } };
/* Construction messages from the body stage: the header already passed (both resources opened in order). */
var TCF_BODY = /^(The resource statement needs one (closed )?body|The block body must perform|keep only the one resource-management statement)/;
var TOPIC = {
acts: ['context', 'order', 'finally', 'close'],
predict: { correct: 'first',
 why: {
  both: 'Only the first matching <code>catch</code> block runs, never two.',
  parsed: '<code>Integer.parseInt("12a")</code> throws, so the <code>println</code> in the <code>try</code> block never runs.',
  first: '<code>parseInt</code> throws <code>NumberFormatException</code> before anything prints in the <code>try</code> block. Java walks down the <code>catch</code> blocks and runs only the first match, the <code>NumberFormatException</code> block, then <code>finally</code> runs.',
  'else': 'The blocks are tried from the top, and the <code>NumberFormatException</code> block matches first.' } },
plain: function (msg) {
 if (/has already been caught/.test(msg)) { return 'An earlier <code>catch</code> block already matches this type, so this block could never run.'; }
 if (/is never thrown in body/.test(msg)) { return 'Nothing in this <code>try</code> block can throw that checked type.'; }
 if (/multi-catch/.test(msg)) { return 'One type in this multi-catch already covers the other.'; }
 return '';
},
code: {
 2: { file: 'Ratio.java', cls: 'Ratio', goals: ['compiles', 'messages'], idle: 'Press Run to check Ratio.java and call ratio on all three inputs.',
  limitMsg: 'The practice checker cannot read part of this method (see Problems). That is its limit, not your mistake: use the forms the reading shows.',
  check: function (x) { var C = x.C, g = x.g, want = ['100 / 4 = 25', 'Enter digits only', 'Something went wrong'];
   g.compiles = x.stage === 'ran' ? 1 : 0;
   g.messages = x.stage === 'ran' && want.every(function (w, i) { return x.outs[i] === w; }) ? 1 : 0;
   if (x.stage !== 'ran') { return null; }
   if (!g.messages) { return 'It compiles now. ' + x.res.hint.replace(/`([^`]+)`/g, function (m, c) { return C(c); }); }
   return 'Each input gets its own message: the block for bad digits comes first, so it can be reached, and ' + C('"0"') + ', whose ' + C('100 / n') + ' throws ' + C('ArithmeticException') + ', still gets ' + C('Something went wrong') + '.'; } },
 3: { goals: ['cont', 'leave', 'none'], init: function () { MJ.clearMarks(3); return {}; }, apply: function (x) { return x.MJ.lanes(x, TCF_LANES); } },
 4: { file: 'UseBoth.java', cls: 'UseBoth', construct: true, goals: ['open', 'use', 'order'],
  /* Main's gated output question: hidden until the construction passes, then MJ.mcq with its one retry. */
  init: function () { MJ.clearMarks(4); document.getElementById('q-4').hidden = true; document.getElementById('mcq-4-1').hidden = false; document.getElementById('mcq-4-2').hidden = true; return {}; },
  apply: function (x) { return x.MJ.mcq(x, TCF_MCQ); },
  check: function (x) { var g = x.g, ok = x.stage === 'ok';
   g.open = ok || ((x.stage === 'invalid' || x.stage === 'limit') && TCF_BODY.test(x.msg)) ? 1 : 0;
   g.use = ok ? 1 : 0;
   if (ok) { document.getElementById('q-4').hidden = false; return 'The construction passes the bounded checks: both resources open in one header, in order, and the body prints ' + x.C('use') + ' once while both are open.' + (g.order ? '' : ' Now answer the question below: which lines does it print?'); }
   if (x.stage === 'limit') { return 'That is outside what this practice checker reads (see the check result): ' + x.esc(x.msg) + ' This is its limit, not your mistake.'; }
   if (g.open) { return 'The header opens both resources in order. ' + x.esc(x.msg); }
   return null; } }
}
};
