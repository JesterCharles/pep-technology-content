/* try-catch-finally-and-try-with-resources: TOPIC for the jx engine. TCF_CHECK is main's bounded ratio checker (main's
 PEP_PAGE data, lines 36-79), extended in review r1 stage F1 so common valid forms are read instead of blamed: an access
 modifier, a renamed parameter or local, var, Integer.valueOf, a final catch parameter, a catch message built with +
 (literals, the input, e, e.getMessage()), String locals, println and e.printStackTrace() before the return, and a static
 helper method that returns a String (lib.x = ExcExpr in exc-shell.js). TCF_TWR started as main's useBoth construction
 checker (main's second page script, lines 6-21); stage RC replaced its exact-shape reader with one that runs the method
 (see evaluate). Both register fields: true, so a static String or int constant above or below the method is read
 (exc-shell.js fields()). exc-shell.js runs the first for javac Ratio.java and the three inputs, the second for Check
 on UseBoth.java. */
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
    /* An optional finally block of println calls and locals: it prints on every way out, before the result (e2e B3). */
    var fin=null;if(pk()==='finally'){i++;eat('{');fin=[];
      while(pk()!=='}'){if(X.isLocal(P))fin.push(X.parseLocal(P));else if(X.isPrint(P))fin.push(X.parsePrint(P));else F('limit','not supported in this practice editor: this statement in the finally block; it reads println calls there');}
      eat('}');if(/^(catch|finally)$/.test(pk()))F('error',"error: '"+pk()+"' without 'try'");}
    eat('}');
    return {pv:pv,catches:catches,fin:fin};}
  function runFin(f,pv,c,out){var env={vars:Object.create(null),$F:F,$methods:methods,$isA:isA,$fq:fq,$sig:'ratio(String)'};env.vars[pv]={t:'String',v:c?c.s:undefined};
    f.forEach(function(st){if(st.k==='local')X.local(st,env);else X.runPrint(st,env,out);});}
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
    rm.catches.forEach(function(c){run(c.h,rm.pv,undefined);});if(rm.fin)runFin(rm.fin,rm.pv,undefined);
    var printed=[];
    var outs=INPUTS.map(function(c,j){printed[j]=[];if(!c.ex)return c.val;
      for(var q=0;q<rm.catches.length;q++){if(rm.catches[q].types.some(function(t){return isA(c.ex,t);}))return run(rm.catches[q].h,rm.pv,c,printed[j]);}
      return 'Exception in thread "main" java.lang.'+c.ex+': '+c.msg;});
    if(rm.fin)INPUTS.forEach(function(c,j){runFin(rm.fin,rm.pv,c,printed[j]);});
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
/* Stage RC fix (XE-RC-TCF-01, XS-RC-TCF-01): main's checker accepted one exact token shape, so valid Java such as a String
   local in the body, a helper that prints, public or private on the method, locals declared before the try, or
   Java 9's try (a; b) over resources declared first was answered as the learner's mistake. This reader runs the method the
   way Java would (Res prints "open <label>" when it is created and "close <label>" when it is closed) and reads its
   structure: the file holds useBoth and optional static void helper methods; a body holds String and Res locals, println
   calls, helper calls, close() calls, blocks and try statements. What it cannot read is a limit ("not supported here").
   The misconceptions stay positively detected: no try-with-resources (closing by hand, or nothing), two try statements
   (one after the other or nested), a resource left out of the header, the wrong order, close() called by hand, and the
   action done other than once while both resources are open. */
var CLOSED='Closing the resources by hand is what try-with-resources replaces: open Res a and Res b in one try-with-resources header, so Java closes them even when the body throws.';
var NOTWR='Use one resource-management statement: open Res a and Res b in one try-with-resources header.';
function evaluate(source){var t=tokens(source),i=0,open=false;
  function fail(kind,message){var error=new Error(message);error.kind=kind;error.open=open;throw error;}
  function lim(what){fail('unsupported','Not supported in this practice editor: '+what+'.');}
  function pk(o){return t[i+(o||0)]||'';}
  function eat(v){if(pk()!==v)fail('invalid','Compile error: \''+v+'\' expected.');i++;}
  function isName(v){return /^[A-Za-z_$][\w$]*$/.test(v||'')&&!JAVA_WORD.test(v);}
  /* ---- parse ---- */
  function block(){eat('{');var body=[];while(pk()!=='}'){if(i>=t.length)fail('invalid','Compile error: reached end of file while parsing.');body.push(stmt());}i++;return body;}
  function atom(){var v=pk();if(/^"/.test(v)){i++;return {k:'str',tok:v};}if(isName(v)&&pk(1)!=='('&&pk(1)!=='.'){i++;return {k:'name',n:v};}if(v==='('&&!(/^[A-Z]/.test(pk(1))&&pk(2)===')')){i++;var e=expr();eat(')');return e;}lim('this expression; a String here is a literal, a String local, or those joined with +');}
  function expr(){var parts=[atom()];while(pk()==='+'){i++;parts.push(atom());}if(pk()!==';'&&pk()!==')'&&pk()!==',')lim('this expression; a String here is a literal, a String local, or those joined with +');return {k:'cat',parts:parts};}
  function create(){i++;if(pk()!=='Res'){if(pk(1)==='.')lim('qualified constructor names. Use the lesson\'s simple Res constructor');lim('creating an object other than the lesson\'s Res here');}i++;eat('(');
    if(pk()===')')fail('invalid','Each resource constructor needs one string label.');var a=expr();if(pk()===',')fail('invalid','Each resource constructor needs one string label.');eat(')');return {k:'new',a:a};}
  function name(){var nm=pk();if(nm!=='_'&&!isName(nm)){if(JAVA_WORD.test(nm))fail('invalid','A variable name must be a legal Java identifier; keywords and literals cannot be used.');lim('this declaration');}if(nm==='System')fail('invalid','A resource name cannot shadow System in this bounded method.');i++;return nm;}
  function local(){if(pk()==='final')i++;var ty=pk();if(ty!=='String'&&ty!=='Res'&&ty!=='var')lim('a local of type '+ty+' here; the practice checker reads String, Res and var locals');i++;var nm=name();
    if(pk()!=='=')lim('a local declared without a value; give it its value where it is declared');i++;var e=pk()==='new'?create():expr();if(pk()!==';')lim('this initializer');i++;return {k:'local',ty:ty,n:nm,e:e};}
  function print(){i+=2;var s=pk();if(s!=='out')lim('System.'+s+' here; print with System.out.println');i++;if(pk()!=='.')lim('this use of System.out');i++;var m=pk();if(m!=='println'&&m!=='print')lim('System.out.'+m+' here; print with println');i++;eat('(');
    var a=null;if(pk()!==')'){a=expr();if(pk()===',')fail('invalid','Compile error: no suitable method found for '+m+' with two arguments.');}eat(')');eat(';');return {k:'print',nl:m==='println',e:a};}
  function resource(){if(isName(pk())&&(pk(1)===';'||pk(1)===')')){var n=pk();i++;return {k:'ref',n:n};}
    if(pk()==='final')i++;var ty=pk();if(ty!=='Res'&&ty!=='var'){if(pk(1)==='.')lim('qualified resource types. Use the lesson\'s simple Res type or var');lim('resource types other than the lesson\'s Res type or var');}i++;var nm=name();
    if(pk()!=='=')fail('invalid','Each resource declaration must create and initialize one resource.');i++;if(pk()!=='new')lim('a resource created other than with new Res(...)');var e=create();return {k:'decl',n:nm,e:e};}
  function trys(){i++;var res=null,fin=null,catches=0;
    if(pk()==='('){i++;res=[];while(pk()!==')'){if(i>=t.length)fail('invalid','The resource header must close before its body.');if(pk()===';'){i++;continue;}res.push(resource());if(pk()!==';'&&pk()!==')')fail('invalid','Separate the resources in the header with a semicolon.');}i++;}
    if(pk()!=='{')fail('invalid','The resource statement needs one body.');var body=block();
    while(pk()==='catch'){if(res)lim('a catch block after the resource statement; keep only the one resource-management statement inside useBoth');i++;eat('(');while(pk()!==')'&&i<t.length)i++;eat(')');block();catches++;}
    if(pk()==='finally'){if(res)lim('a finally block after the resource statement; keep only the one resource-management statement inside useBoth');i++;fin=block();}
    if(!res&&!catches&&!fin)fail('invalid','Compile error: \'try\' without \'catch\', \'finally\' or resource declarations.');
    return {k:'try',res:res,body:body,fin:fin};}
  function stmt(){var v=pk();
    if(v===';'){i++;return {k:'empty'};}
    if(v==='{')return {k:'block',body:block()};
    if(v==='try')return trys();
    if(v==='final'||((v==='String'||v==='Res'||v==='var')&&(isName(pk(1))||pk(1)==='_')))return local();
    if(v==='System'&&pk(1)==='.')return print();
    if(isName(v)&&pk(1)==='.'&&pk(2)==='close'&&pk(3)==='('&&pk(4)===')'&&pk(5)===';'){i+=6;return {k:'close',n:v};}
    if(isName(v)&&pk(1)==='('){if(pk(2)!==')'||pk(3)!==';')lim('a method call with arguments here');i+=4;return {k:'call',n:v};}
    lim('this statement; the practice checker reads String and Res locals, println, calls to static void helper methods and try statements');}
  var methods={};
  while(i<t.length){var mods={};while(/^(public|private|protected|static|final)$/.test(pk())){if(mods[pk()])fail('invalid','Compile error: repeated modifier.');mods[pk()]=1;i++;}
    if(pk()==='void'&&isName(pk(1))&&pk(2)==='('){var mn=pk(1);i+=3;if(pk()!==')')lim(mn==='useBoth'?'parameters on useBoth; this practice checker reads static void useBoth() as supplied':'a helper method with parameters');i++;
      if(pk()==='throws')lim('a throws clause here');if(pk()!=='{')fail('invalid','Compile error: missing method body.');var mb=block();
      if(methods[mn])fail('invalid','Compile error: method '+mn+'() is already defined.');
      if(!mods['static'])lim(mn==='useBoth'?'useBoth without static; this practice checker reads static void useBoth() as supplied':'a helper method without static; make it static, like useBoth');
      methods[mn]={body:mb};continue;}
    lim('this part of the file; the practice checker reads the useBoth method and static void helper methods');}
  if(!methods.useBoth)fail('invalid','The class\'s main calls useBoth(), so the file needs static void useBoth().');
  /* ---- run ---- */
  /* No try-with-resources anywhere in the file is the misconception itself, whatever else the body holds. */
  function scan(list,f){return list.some(function(st){return f(st)||(st.body&&scan(st.body,f))||(st.fin&&scan(st.fin,f));});}
  var any=function(f){return Object.keys(methods).some(function(m){return scan(methods[m].body,f);});};
  if(!any(function(st){return st.k==="try"&&!!st.res;}))fail("invalid",any(function(st){return st.k==="close";})?CLOSED:NOTWR);
  var out=[],created=[],twr=0,parts=[],manual=false,noNl=false,inTwr=0;
  function lookup(env,n){return n in env?env[n]:null;}
  function declare(env,n,v){if(n==='_')return;if(n in env)fail('invalid',v.t==='Res'&&env[n].t==='Res'&&env[n].hdr&&v.hdr?'Named resource variables must be distinct; the Java 25 unnamed variable _ may be reused.':'Compile error: variable '+n+' is already defined in method useBoth().');env[n]=v;}
  function str(e,env){var s='';e.parts.forEach(function(p){if(p.k==='cat'){s+=str(p,env);return;}if(p.k==='str'){var d=decodeJavaString(p.tok);if(d.unsupported)fail('unsupported','Not supported in this practice editor: '+d.unsupported+'.');if(d.error)fail('invalid','Compile error: '+d.error+' in a string literal.');s+=d.value;return;}
    var r=lookup(env,p.n);if(!r)fail('invalid','Compile error: cannot find symbol: variable '+p.n+'.');if(r.t!=='String')lim('a resource inside a String expression');s+=r.v;});return s;}
  function made(e,env,hdr){var r={t:'Res',label:str(e.a,env),hdr:hdr,closed:0};out.push('open '+r.label);created.push(r);return r;}
  function exec(list,env,depth){list.forEach(function(st){
    if(st.k==='block'){exec(st.body,Object.create(env),depth);return;}
    if(st.k==='local'){if(st.e.k==='new'){if(st.ty==='String')fail('invalid','Compile error: incompatible types: Res cannot be converted to String.');declare(env,st.n,made(st.e,env,false));return;}
      if(st.ty==='Res')fail('invalid','Compile error: incompatible types: String cannot be converted to Res.');var v=str(st.e,env);declare(env,st.n,{t:'String',v:v});return;}
    if(st.k==='print'){out.push(st.e?str(st.e,env):'');if(!st.nl)noNl=true;return;}
    if(st.k==='close'){var c=lookup(env,st.n);if(!c)fail('invalid','Compile error: cannot find symbol: variable '+st.n+'.');if(c.t!=='Res')lim('calling close() on '+st.n);manual=true;c.closed++;out.push('close '+c.label);return;}
    if(st.k==='call'){var h=methods[st.n];if(!h)fail('invalid','Compile error: cannot find symbol: method '+st.n+'().');if(st.n==='useBoth'||depth>8)lim('a method that calls itself');exec(h.body,Object.create(null),depth+1);return;}
    if(st.k==='try'){
      if(!st.res){exec(st.body,Object.create(env),depth);if(st.fin)exec(st.fin,Object.create(env),depth);return;}
      twr++;if(inTwr)twr++;parts.push(st.res.length);var scope=Object.create(env),held=[];
      st.res.forEach(function(p){var r;if(p.k==='decl'){r=made(p.e,scope,true);declare(scope,p.n,r);}
        else{r=lookup(scope,p.n);if(!r)fail('invalid','Compile error: cannot find symbol: variable '+p.n+'.');if(r.t!=='Res')fail('invalid','Compile error: incompatible types: '+p.n+' is not a resource that try-with-resources can close.');r.hdr=true;}
        held.push(r);});
      inTwr++;exec(st.body,Object.create(scope),depth);inTwr--;
      held.slice().reverse().forEach(function(r){r.closed++;out.push('close '+r.label);});}});}
  exec(methods.useBoth.body,Object.create(null),0);
  /* ---- verdict ---- */
  function bad(message){fail('invalid',message);}
  if(!twr)bad(manual?CLOSED:NOTWR);
  if(twr>1||parts[0]!==2)bad('Put exactly two resource declarations in one shared header, separated by a semicolon.');
  if(created.some(function(r){return !r.hdr&&!r.closed;}))bad('Every Res the method creates belongs in the try-with-resources header, so Java closes it.');
  var opens=out.filter(function(l){return /^open /.test(l);}),closes=out.filter(function(l){return /^close /.test(l);});
  if(opens.join('|')!=='open a|open b')bad('Open the requested resources in the requested order.');
  if(!manual&&closes.join('|')!=='close b|close a')bad('Name the resources in the header in the order they were opened, so they close in reverse: b, then a.');
  open=true;
  if(manual)bad('Do not call close() yourself: try-with-resources already closes both resources when its block ends.');
  if(out.join('|')!=='open a|open b|use|close b|close a')bad('The block body must perform the requested action exactly once while both resources are open.');
  if(noNl)bad('The block body must print use on its own line: println, not print.');
  return {ok:true};}
function guarded(source){try{return evaluate(source);}catch(error){return {ok:false,kind:error.kind||'invalid',message:error.message||'The construction is outside this bounded practice editor.',open:!!error.open};}}
return guarded;
})();
MJ.use('Ratio.java', { check: TCF_CHECK, fields: true });
MJ.use('UseBoth.java', { construct: TCF_TWR, fields: true });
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
/* Construction messages from the body stage: the header already passed (both resources opened in order). The checker
   also says so itself (raw.open); the wording test stays for the limits it raises while reading the statement. */
var TCF_BODY = /^(The resource statement needs one (closed )?body|The block body|keep only the one resource-management statement)/i;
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
   g.open = ok || (x.r && x.r.raw && x.r.raw.open) || ((x.stage === 'invalid' || x.stage === 'limit') && TCF_BODY.test(x.msg)) ? 1 : 0;
   g.use = ok ? 1 : 0;
   if (ok) { document.getElementById('q-4').hidden = false; return 'Your code passes: both resources open in one header, in order, and the body prints ' + x.C('use') + ' once while both are open.' + (g.order ? '' : ' Now answer the question above: which lines does it print?'); }
   if (x.stage === 'limit') { return 'That is outside what this practice checker reads (see the check result): ' + x.esc(x.msg) + ' This is its limit, not your mistake.'; }
   if (g.open) { return 'The header opens both resources in order. ' + x.esc(x.msg); }
   return null; } }
}
};
