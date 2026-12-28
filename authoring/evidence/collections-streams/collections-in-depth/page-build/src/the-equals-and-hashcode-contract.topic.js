/* the-equals-and-hashcode-contract: the guess, two choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   PORT NOTE. eqCheck below started as main's checker (f74decd9): its checks, output lines and messages are main's, and its
   Java reader was widened later (finding B3, see 8). The other deliberate changes sit in the runner wrapper (eqRun) and are
   marked PORT DEVIATION there; E7 before/after in notes e7-logs/the-equals-and-hashcode-contract.ported-l1.txt:
   1. nf-sme-eq-02: three forms of the topic's core bug no longer get "not supported" with no try. No hashCode method, a
      hashCode that returns super.hashCode(), and equals(Course) instead of equals(Object) are counted misses with teaching
      text. For the first two, the equals checks still run (option noHash: a constant stands in for the inherited hash, and
      the hash lines are replaced by one inherited-hash line); for the overload, the hash checks still run (option over:
      the equals lines are replaced by one line).
   2. nf-edu-eq-05: the shapes this item used to rewrite before eqCheck are now read by eqCheck itself.
   3. nf-sme-eq-03: the == on String explanation now shows when the first failing check is about equal courses (main's
      test of fails[0] could never match), applied to the returned message, not in eqCheck.
   4. nf-sme-eq-06 / nf-edu-eq-07 (wording only): identifiers in the failure text are in code font, and the hash-spread
      failure states the observed count ("only N of 4 different courses get different hash codes").
   5. nf-edu-eq-02: goalsFrom ticks a third item from eqCheck's existing reflexive, null and other-class lines.
   6. nf-l1-sme-eq-01: the equals(Course) overload branch of deviation 1 is taken only when the class has no equals(Object);
      a class with both (equals(Object) delegating to an equals(Course) helper) is passed to eqCheck, which reports it as not
      supported instead of a counted miss with a false reason. E7 before/after in notes
      e7-logs/the-equals-and-hashcode-contract.ported-l2-before.txt and .ported-l2.txt.
   7. nf-l2-sme-eq-01 (narrows 6): equals(Course) and equals(Object) are found in either order, and equals(Object) counts
      as present only when its body calls equals( other than super.equals( (it delegates). So the starter's
      equals(Object) returning false, or one returning super.equals(o), plus an equals(Course) overload is the overload
      miss again; a delegating equals(Object) is still not supported. The overload miss names the equals(Course) line and
      says that equals(Object) does not compare code and term. E7 before/after in notes
      e7-logs/the-equals-and-hashcode-contract.ported-l3-before.txt and .ported-l3.txt.
   8. B3 (e2e findings): eqCheck reads, checks and runs both bodies as small Java programs instead of matching a fixed list
      of guards, one cast and one return. Slips javac refuses are errors in javac's words; other forms stay not supported. */
/* tokenizer shared by the bounded checkers: identifiers, numbers, strings, operators, single symbols; line numbers kept */
function edLex(src){var t=[],re=/[ \t\r]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|>>>=|<<=|>>=|>>>|<<|>>|[=!<>+\-*\/%&|^]=|&&|\|\||\+\+|--|[A-Za-z_$][\w$]*|\d[\w.]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}
/* Unbalanced brackets are an error in any Java, also around a form the reader does not know. Returns {line,msg} or null. */
function edBrackets(T){var st=[],k,v,top;
  for(k=0;k<T.length;k++){v=T[k].v;top=st.length?st[st.length-1]:null;
    if(v==='('||v==='{')st.push({v:v,free:v==='('&&k>0&&/^(for|try)$/.test(T[k-1].v)});
    else if(top&&top.v==='('&&(v==='}'||v===';'&&!top.free))return {line:T[k-1].line,msg:"')' expected"};
    else if(v===')'){if(!top||top.v!=='(')return {line:T[k].line,msg:'illegal start of expression'};st.pop();}
    else if(v==='}'){if(!top)return {line:T[k].line,msg:'class, interface, enum, or record expected: this } has no opening {'};st.pop();}}
  return st.length?{line:T[T.length-1].line,msg:'reached end of file while parsing: a closing } or ) is missing'}:null;}

/* equals/hashCode practice editor: a bounded Java reader for the class Course(code, term). Both method bodies may hold
   local variables, assignments, if and else, blocks and returns over boolean, int, String, Object and Course values. They
   are read, checked as javac checks them (types, scope of pattern variables, unassigned locals, unreachable and missing
   returns), and then run. Strings are separate objects, so == compares identity as in Java. A form outside this subset
   stays "not supported": it is never called an error. */
var EQ_STARTER='final class Course {\n    private final String code;\n    private final String term;\n    Course(String code, String term) { this.code = code; this.term = term; }\n\n    @Override public boolean equals(Object o) {\n        return false; // compare code and term\n    }\n\n    @Override public int hashCode() {\n        return 0; // combine the same fields\n    }\n}';
/* opt.noHash: the class has no hashCode of its own, or returns super.hashCode(); a constant stands in for it.
   opt.over: equals has a Course parameter; only the hash checks run. */
function eqCheck(src,opt){
  opt=opt||{};
  var Tk=edLex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function lastLn(){return Tk.length?Tk[Tk.length-1].line:1;}
  function ln(){return Tk[i]?Tk[i].line:lastLn();}
  function prevLn(){return Tk[i-1]?Tk[i-1].line:1;}
  function Lim(m,line){var e=new Error(m);e.limit=true;e.line=line||ln();return e;}
  function Err(m,line){var e=new Error(m);e.line=line||ln();return e;}
  var KW={},FORM='this Java form is not supported in this practice editor';
  'true false null class interface enum extends implements super new this return if else for while do switch case default break continue try catch finally throw throws public private protected static final abstract void boolean byte short int long float double char instanceof package import assert goto const synchronized native transient volatile strictfp _'.split(' ').forEach(function(w){KW[w]=1;});
  function isW(v){return /^[A-Za-z_$][\w$]*$/.test(v);}
  function isId(v){return isW(v)&&KW[v]!==1;}
  /* need: the next token must be v. Its absence is an error only where no Java could go on with the token that stands there. */
  function need(v,words){var n=pk();if(n===v){i++;return;}
    if(n==='')throw Err('reached end of file while parsing',lastLn());
    if(isW(n)&&n!=='instanceof'||/^[\d"'@{}!~]/.test(n)&&n!=='!='||v===')'&&n===';'||v===';'&&(n===')'||n===','))throw Err(words||"'"+v+"' expected",prevLn());
    throw Lim(FORM);}
  function ident(){var v=pk();if(!isId(v))throw Lim('a name was expected here');i++;return v;}
  function given(ws){for(var k=0;k<ws.length;k++){if(pk()!==ws[k]){if(ws[k]===';'||ws[k]===')'&&pk()===';'||pk()==='')need(ws[k]);throw Lim('keep the fields and the constructor as given');}i++;}}

  /* ---- reading: expressions ---- */
  var PREC={'||':1,'&&':2,'|':3,'^':4,'&':5,'==':6,'!=':6,'<':7,'>':7,'<=':7,'>=':7,'<<':8,'>>':8,'>>>':8,'+':9,'-':9,'*':10,'/':10,'%':10};
  function args(){var a=[];i++;if(pk()===')'){i++;return a;}a.push(expr());while(pk()===','){i++;a.push(expr());}need(')',"')' or ',' expected");return a;}
  function prim(){var v=pk(),L=ln(),e;
    if(v==='')throw Err('reached end of file while parsing',lastLn());
    if(/^\d/.test(v)){if(!/^(0|[1-9]\d*)$/.test(v))throw Lim('only plain int numbers are supported in this practice editor');
      if(Number(v)>2147483648)throw Err('integer number too large: '+v);if(Number(v)===2147483648)throw Lim(FORM);i++;return {k:'int',v:Number(v),L:L};}
    if(v.charAt(0)==='"'||v.charAt(0)==="'"){if(v==='"'||v==="'"||v.indexOf('\\')>=0||pk(1)==='"'||v.charAt(0)==="'"&&v.length!==3)throw Lim(FORM);i++;return {k:v.charAt(0)==='"'?'str':'chr',v:v.slice(1,-1),L:L};}
    if(v==='true'||v==='false'){i++;return {k:'bool',v:v==='true',L:L};}
    if(v==='null'||v==='this'){i++;if(v==='this'&&pk()==='(')throw Lim(FORM);return {k:v,L:L};}
    if(v==='super'){if(pk(1)!=='.'||pk(3)!=='(')throw Lim(FORM);i+=2;var sm=ident();e=args();return {k:'call',sup:true,a:{k:'this',L:L},m:sm,args:e,L:L};}
    if(v==='('){i++;if(pk()===')')throw Lim(FORM);e=expr();need(')');var p={};for(var q in e)p[q]=e[q];p.par=true;return p;}
    if(v==='java'&&pk(1)==='.'&&pk(2)==='util'&&pk(3)==='.'&&pk(4)==='Objects'){i+=4;v='Objects';}
    if(v==='Objects'&&pk(1)==='.'&&isId(pk(2))&&pk(3)==='('){var om=pk(2);i+=3;return {k:'ocall',m:om,args:args(),L:L};}
    if(/^[A-Z]/.test(v)&&pk(1)==='.'&&pk(2)==='class'){i+=3;return {k:'cls',n:v,L:L};}
    if(isId(v)){i++;if(pk()==='(')return {k:'call',a:null,m:v,args:args(),L:L};return {k:'name',v:v,L:L};}
    if(/^(?:return|if|else|for|while|do|try|catch|finally|throw|break|continue|case|default|class|public|private|protected|static|final|abstract|import|package|extends|[)};,.:?=]|&&|\|\||==|!=|[*\/%|&^<>]|<=|>=)$/.test(v))throw Err('illegal start of expression');
    throw Lim(FORM);}
  function postfix(){var e=prim();
    while(pk()==='.'){var L=ln();i++;if(!isId(pk())){if(pk()===''||/^[;)},]$/.test(pk()))throw Err('<identifier> expected',prevLn());throw Lim(FORM);}var m=pk();L=ln();i++;
      e=pk()==='('?{k:'call',a:e,m:m,args:args(),L:L}:{k:'fld',a:e,f:m,L:L};}
    return e;}
  function unary(){var v=pk(),L=ln();
    if(v==='!'||v==='-'||v==='+'||v==='~'){i++;return {k:'un',op:v,a:unary(),L:L};}
    if(v==='('&&isW(pk(1))&&pk(2)===')'&&(/^(?:[A-Z]|(?:int|boolean|byte|short|long|char|float|double)$)/.test(pk(1)))&&(isW(pk(3))&&pk(3)!=='instanceof'||/^[("'\d!~]/.test(pk(3))&&pk(3)!=='!=')){var t=pk(1);i+=3;return {k:'cast',ty:t,a:unary(),L:L};}
    return postfix();}
  function binary(min){var e=unary(),v,L;
    for(;;){v=pk();L=ln();
      if(v==='instanceof'&&min<=7){i++;var fin=pk()==='final';if(fin)i++;if(!isW(pk()))throw Lim(FORM);var t=pk(),b=null;i++;if(pk()==='('||pk()==='<'||pk()==='.'||pk()==='[')throw Lim(FORM);
        if(isId(pk())){b=pk();i++;}else if(pk()==='_')throw Lim(FORM);e={k:'inst',a:e,ty:t,b:b,fin:fin,L:L};continue;}
      if(!PREC.hasOwnProperty(v)||PREC[v]<min)return e;
      if(v==='<'&&(pk(1)==='?'||/^[A-Z]/.test(e.v||e.f||'')))throw Lim(FORM); /* a type such as List<String> */
      i++;e={k:'bin',op:v,a:e,b:binary(PREC[v]+1),L:L};}}
  function expr(){var c=binary(1);if(pk()!=='?')return c;var L=ln();i++;var a=expr();need(':');return {k:'tern',c:c,a:a,b:expr(),L:L};}

  /* ---- reading: statements ---- */
  var SET=/^(?:[-+*\/%&|^]|<<|>>>?)?=$/,MISS=': check for a missing } above this line';
  function stmts(){var out=[];while(pk()!=='}'){if(pk()==='')throw Err('reached end of file while parsing',lastLn());stmt(out,true);}return out;}
  function body(){var one=[];stmt(one,false);return {k:'block',b:one,L:one[0].L};}
  function stmt(out,free){var v=pk(),L=ln(),e;
    if(v==='')throw Err('reached end of file while parsing',lastLn());
    if(v==='{'){i++;e=stmts();i++;out.push({k:'block',b:e,L:L});return;}
    if(v===';'){i++;out.push({k:'empty',L:L});return;}
    if(v==='if'){i++;need('(');var c=expr();need(')');var a=body(),b=null;if(pk()==='else'){i++;b=body();}out.push({k:'if',c:c,a:a,b:b,L:L});return;}
    if(v==='else')throw Err("'else' without 'if'");
    if(v==='return'){i++;e=pk()===';'?null:expr();need(';');out.push({k:'ret',e:e,L:L});return;}
    /* a method that starts inside this one: the brace that should close this one is missing */
    if(v==='@'||v==='public'||v==='private'||v==='protected'||v==='static'){var j=i;if(v==='@')j+=2;while(Tk[j]&&/^(public|private|protected|static|final)$/.test(Tk[j].v))j++;
      if(Tk[j+2]&&Tk[j+2].v==='(')throw v==='@'?Err("';' expected"+MISS,Tk[j+1].line):Err('illegal start of expression'+MISS);throw Lim(FORM);}
    var fin=v==='final';if(fin){i++;v=pk();}
    if((isId(v)||v==='int'||v==='boolean')&&isId(pk(1))){
      if(v==='record')throw Lim(FORM);if(pk(2)==='(')throw Err("';' expected"+MISS,Tk[i+1].line);
      if(!free)throw Err('variable declaration not allowed here',L);
      i++;do{if(out.length&&pk()===',')i++;var nL=ln(),n=ident(),x=null;if(pk()==='='){i++;x=expr();}out.push({k:'decl',ty:v,n:n,e:x,fin:fin,L:nL});if(v==='var'&&pk()===',')throw Err("'var' is not allowed in a compound declaration");}while(pk()===',');
      need(';');return;}
    if(fin||KW[v]===1&&v!=='this'&&v!=='super')throw Lim('equals and hashCode here may hold local variables, assignments, if, else and return');
    if(v==='++'||v==='--'){i++;e=postfix();need(';');out.push({k:'set',op:v.charAt(0)+'=',a:e,e:{k:'int',v:1,L:L},L:L});return;}
    e=expr();
    if(SET.test(pk())){var op=pk();i++;var r=expr();if(SET.test(pk()))throw Lim(FORM);need(';');out.push({k:'set',op:op,a:e,e:r,L:L});return;}
    if(pk()==='++'||pk()==='--'){var o1=pk().charAt(0);i++;need(';');out.push({k:'set',op:o1+'=',a:e,e:{k:'int',v:1,L:L},L:L});return;}
    if(/^(::|->|\[|<|,|:)$/.test(pk())||e.k==='fld'&&isId(pk()))throw Lim(FORM);
    if(e.k!=='call'&&e.k!=='ocall'||e.par)throw Err('not a statement',e.L);
    need(';');out.push({k:'expr',e:e,L:L});}

  /* ---- checking: types, scope, definite assignment, reachability ---- */
  var FIELDS=['code','term'],OBJ=['equals','hashCode','toString','getClass','notify','notifyAll','wait'],PRIM={'int':1,'boolean':1,'char':1};
  var TYPES={'int':1,'boolean':1,String:1,Object:1,Course:1},meth='',ret='',st=null,flow=null;
  function tn(t){return t==='null'?'<null>':t;}
  function bad(from,to,L){return Err('incompatible types: '+tn(from)+' cannot be converted to '+to,L);}
  function flowErr(m,L){if(!flow)flow=Err(m,L);} /* javac reports these only when every type fits */
  function castable(a,b){return a===b||a==='Object'||b==='Object'||a==='null'||b==='null';}
  function fits(from,to,L){if(from===to)return;
    if(from==='char'||PRIM[from]&&to==='Object'||from==='null'&&!PRIM[to]&&!TYPES[to])throw Lim(FORM,L);
    if(!PRIM[to]&&!PRIM[from]&&(from==='null'||to==='Object'))return;throw bad(from,to,L);}
  function typeName(t,L){if(TYPES[t]===1)return t;if(/^[a-z]/.test(t)&&KW[t]!==1)throw Err('cannot find symbol: class '+t,L);throw Lim('this practice editor reads the types boolean, int, String, Object and Course only',L);}
  function find(sc,n){return sc[' '+n];}
  function grow(sc,bs){var n=Object.create(sc);(bs||[]).forEach(function(b){n[' '+b.n]=b;});return n;}
  function clash(a,b,L){(a||[]).forEach(function(x){(b||[]).forEach(function(y){if(x.n===y.n)throw Err('illegal attempt to redefine an existing match binding',L);});});}
  function ops(op,a,b,L){return Err("bad operand types for binary operator '"+op+"': "+tn(a)+' and '+tn(b),L);}
  function count(e,n,cls){if(e.args.length!==n)throw Err('method '+e.m+' in class '+cls+' cannot be applied to given types: it takes '+(n?n+' argument'+(n>1?'s':''):'no arguments'),e.L);}
  function noName(e,next){if(/^[A-Z]/.test(e.v)||next&&/^(java|javax|jdk|com|org)$/.test(e.v))throw Lim(FORM,e.L);return Err('cannot find symbol: variable '+e.v,e.L);}
  function isBool(e,sc){var t=ty(e,sc);if(t!=='boolean')throw bad(t,'boolean',e.L);}
  function binType(op,a,b,L){
    if(op==='+'&&(a==='String'||b==='String')){var o=a==='String'?b:a;if(o==='Object'||o==='Course'||o==='Class')throw Lim(FORM,L);return 'String';}
    if(a==='char'||b==='char')throw Lim(FORM,L);
    if(op==='=='||op==='!='){if(a===b)return 'boolean';
      if(PRIM[a]||PRIM[b]){if(a==='Object'||b==='Object')throw Lim(FORM,L);throw ops(op,a,b,L);}
      if(!castable(a,b))throw Err('incomparable types: '+a+' and '+b,L);return 'boolean';}
    if((op==='&'||op==='|'||op==='^')&&a==='boolean'&&b==='boolean')return 'boolean';
    if(a!=='int'||b!=='int')throw ops(op,a,b,L);
    return /^[<>]=?$/.test(op)?'boolean':'int';}
  /* e.T and e.F: the pattern variables in scope when e is true, or false */
  function ty(e,sc){return e.t=ty0(e,sc);}
  function ty0(e,sc){var a,b,v;
    switch(e.k){
    case 'int':return 'int';case 'str':return 'String';case 'chr':return 'char';case 'bool':return 'boolean';case 'null':return 'null';case 'this':return 'Course';
    case 'cls':if(!/^(Course|String|Object)$/.test(e.n))throw Lim(FORM,e.L);e.of=e.n;return 'Class';
    case 'name':v=find(sc,e.v);if(v){e.loc=true;if(!v.init&&!st.da[e.v])flowErr('variable '+e.v+' might not have been initialized',e.L);return v.t;}
      if(FIELDS.indexOf(e.v)>=0)return 'String';throw noName(e);
    case 'fld':if(e.a.k==='name'&&!find(sc,e.a.v)&&FIELDS.indexOf(e.a.v)<0)throw noName(e.a,true);
      a=ty(e.a,sc);if(PRIM[a])throw Err(a+' cannot be dereferenced',e.L);if(a==='Course'&&FIELDS.indexOf(e.f)>=0)return 'String';
      if(a==='Course'||a==='Object'||FIELDS.indexOf(e.f)>=0)throw Err('cannot find symbol: variable '+e.f+(e.a.k==='name'?', location: variable '+e.a.v+' of type '+a:''),e.L);throw Lim(FORM,e.L);
    case 'call':return callType(e,sc);
    case 'ocall':if(!/^(equals|hash|hashCode|isNull|nonNull)$/.test(e.m))throw Lim('of the Objects methods, this practice editor reads equals, hash, hashCode, isNull and nonNull only',e.L);
      e.args.forEach(function(x){if(ty(x,sc)==='char')throw Lim(FORM,x.L);});
      if(e.m!=='hash')count(e,e.m==='equals'?2:1,'Objects');else if(e.args.length===1&&e.args[0].t==='null')throw Lim(FORM,e.L);
      return e.m==='hash'||e.m==='hashCode'?'int':'boolean';
    case 'inst':a=ty(e.a,sc);b=typeName(e.ty,e.L);if(PRIM[a]||PRIM[b])throw Err('unexpected type: instanceof needs a reference type',e.L);
      if(!castable(a,b))throw bad(a,b,e.L);
      if(e.b){v=find(sc,e.b);if(v)throw Err(v.pat?'illegal attempt to redefine an existing match binding':'variable '+e.b+' is already defined in method '+meth,e.L);e.T=[{n:e.b,t:b,init:true,pat:true,fin:e.fin}];}
      return 'boolean';
    case 'un':a=ty(e.a,sc);if(a==='char')throw Lim(FORM,e.L);if(a!==(e.op==='!'?'boolean':'int'))throw Err('bad operand type '+tn(a)+" for unary operator '"+e.op+"'",e.L);
      if(e.op==='!'){e.T=e.a.F;e.F=e.a.T;}return a;
    case 'cast':a=ty(e.a,sc);b=typeName(e.ty,e.L);if(a==='char'||PRIM[a]&&b==='Object'||PRIM[b]&&a==='Object')throw Lim(FORM,e.L);
      if(a!==b&&(PRIM[a]||PRIM[b]||!castable(a,b)))throw bad(a,b,e.L);return b;
    case 'tern':isBool(e.c,sc);a=ty(e.a,grow(sc,e.c.T));b=ty(e.b,grow(sc,e.c.F));if(a===b)return a;
      if(PRIM[a]||PRIM[b])throw Lim(FORM,e.L);return a==='null'?b:b==='null'?a:'Object';
    case 'bin':a=ty(e.a,sc);
      if(e.op==='&&'||e.op==='||'){var and=e.op==='&&';b=ty(e.b,grow(sc,and?e.a.T:e.a.F));if(a!=='boolean'||b!=='boolean')throw ops(e.op,a,b,e.L);
        clash(e.a.T,e.b.T,e.L);clash(e.a.F,e.b.F,e.L);if(and)e.T=(e.a.T||[]).concat(e.b.T||[]);else e.F=(e.a.F||[]).concat(e.b.F||[]);return 'boolean';}
      b=ty(e.b,sc);if((e.op==='=='||e.op==='!=')&&e.a.of&&e.b.of&&!castable(e.a.of,e.b.of))throw Err('incomparable types: Class<'+e.a.of+'> and Class<'+e.b.of+'>',e.L);
      return binType(e.op,a,b,e.L);}
    throw Lim(FORM,e.L);}
  function callType(e,sc){var a,m=e.m;
    if(e.a&&e.a.k==='name'&&!find(sc,e.a.v)&&FIELDS.indexOf(e.a.v)<0)throw noName(e.a,true);
    a=e.a?ty(e.a,sc):'Course';if(PRIM[a]||a==='null')throw Err(tn(a)+' cannot be dereferenced',e.L);
    e.args.forEach(function(x){if(ty(x,sc)==='char')throw Lim(FORM,x.L);});
    if(m==='getClass'){count(e,0,'Object');e.of=a;return 'Class';}
    if((a==='Course'||a==='Object')&&OBJ.indexOf(m)<0)throw Err('cannot find symbol: method '+m,e.L);
    if(a==='String'){
      if(m==='hashCode'||m==='length'){count(e,0,a);return 'int';}if(m==='isEmpty'){count(e,0,a);return 'boolean';}if(m==='equals'){count(e,1,a);return 'boolean';}
      if(m==='equalsIgnoreCase'||m==='compareTo'){count(e,1,a);fits(e.args[0].t,'String',e.L);return m==='compareTo'?'int':'boolean';}}
    if(a==='Class'&&m==='equals'){count(e,1,a);return 'boolean';}if(a==='Class'&&m==='hashCode'){count(e,0,a);return 'int';}
    if(e.sup&&m==='equals'){count(e,1,'Object');return 'boolean';}if(e.sup&&m==='hashCode'){count(e,0,'Object');return 'int';}
    throw Lim(a==='String'||a==='Class'?'this method call is not supported in this practice editor':'calling '+m+' on a whole object is not supported in this practice editor',e.L);}
  function copy(s){var c={alive:s.alive,da:{},ma:{}};Object.keys(s.da).forEach(function(k){c.da[k]=s.da[k];});Object.keys(s.ma).forEach(function(k){c.ma[k]=s.ma[k];});return c;}
  /* two branches meet: assigned means assigned in both, and a branch that left the method does not count */
  function meet(a,b){if(!a.alive)return b;if(!b.alive)return a;var m=copy(a),k;for(k in m.da)if(!b.da[k])m.da[k]=false;for(k in b.ma)if(b.ma[k])m.ma[k]=true;return m;}
  function never(s){Object.keys(s.da).forEach(function(k){s.da[k]=true;s.ma[k]=false;});} /* a branch that a constant condition rules out */
  function always(e){var a;if(e.k==='bool')return e.v;if(e.k==='un'&&e.op==='!'){a=always(e.a);return a===undefined?a:!a;}
    if(e.k==='bin'&&(e.op==='&&'||e.op==='||')){a=always(e.a);var b=always(e.b);if(a===undefined||b===undefined)return undefined;return e.op==='&&'?a&&b:a||b;}return undefined;}
  function block(b,sc){sc=Object.create(sc);b.forEach(function(s){
      if(!st.alive){flowErr('unreachable statement',s.L);st.alive=true;}
      (check(s,sc)||[]).forEach(function(x){sc[' '+x.n]=x;});});}
  function check(s,sc){var v,t,n;
    if(s.k==='block')block(s.b,sc);
    else if(s.k==='expr')ty(s.e,sc);
    else if(s.k==='ret'){if(!s.e)throw Err('incompatible types: missing return value',s.L);fits(ty(s.e,sc),ret,s.e.L);st.alive=false;}
    else if(s.k==='decl'){
      if(s.ty==='var'){if(!s.e)throw Err('cannot infer type for local variable '+s.n,s.L);}else t=typeName(s.ty,s.L);
      if(find(sc,s.n))throw Err('variable '+s.n+' is already defined in method '+meth,s.L);
      v=sc[' '+s.n]={n:s.n,t:t,fin:s.fin,given:!!s.e};st.da[s.n]=st.ma[s.n]=false;
      if(s.e){n=ty(s.e,sc);if(s.ty==='var'){if(n==='null')throw Err('cannot infer type for local variable '+s.n,s.L);if(n==='char')throw Lim(FORM,s.L);v.t=n;}else fits(n,t,s.e.L);st.da[s.n]=st.ma[s.n]=true;}}
    else if(s.k==='set'){
      if(s.a.k==='fld'){ty(s.a,sc);throw Err('cannot assign a value to final variable '+s.a.f,s.L);}
      if(s.a.k==='this')throw Err("cannot assign to 'this'",s.L);
      if(s.a.k!=='name')throw Err('unexpected type: a variable is needed on the left',s.L);
      v=find(sc,n=s.a.v);if(!v){if(FIELDS.indexOf(n)>=0)throw Err('cannot assign a value to final variable '+n,s.L);throw noName(s.a);}
      if(v.fin&&(v.init||v.given))throw Err('cannot assign a value to final variable '+n,s.L);
      if(s.op==='=')fits(ty(s.e,sc),v.t,s.e.L);
      else{ty(s.a,sc);fits(binType(s.op.slice(0,-1),v.t,ty(s.e,sc),s.L),v.t,s.L);}
      if(v.fin&&st.ma[n])flowErr('variable '+n+' might already have been assigned',s.L);
      s.a.loc=true;st.da[n]=st.ma[n]=true;}
    else if(s.k==='if'){isBool(s.c,sc);
      var cv=always(s.c),s0=st,s1,s2;
      st=copy(s0);if(cv===false)never(st);block(s.a.b,grow(sc,s.c.T));s1=st;
      st=copy(s0);if(cv===true)never(st);if(s.b)block(s.b.b,grow(sc,s.c.F));s2=st;
      st=meet(s1,s2);
      if(s1.alive&&!s2.alive)n=s.c.T;else if(s2.alive&&!s1.alive)n=s.c.F;
      (n||[]).forEach(function(x){if(find(sc,x.n))throw Err('variable '+x.n+' is already defined in method '+meth,s.L);});return n;}
    return null;}
  function method(m,name,type,sc){meth=name;ret=type;st={alive:true,da:{},ma:{}};block(m.b,sc);if(st.alive)flowErr('missing return statement',m.end);}

  var eq=null,hc=null;
  function stop(e){
    if(e.limit&&!e.run){var br=edBrackets(Tk);if(br)e=Err(br.msg,br.line);}
    if(!e.limit)return {problems:[{kind:'error',file:'Course.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};
    return {problems:[{kind:'limit',file:'Course.java',line:e.line,msg:'not supported in this practice editor: '+e.message}],status:'1 problem: outside what this practice editor checks',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded Java subset. Read the Not supported problem under the editor.'}]};}
  try{
    Tk.forEach(function(t,k){if(t.v==='"'&&!(k&&Tk[k-1].v==='""'))throw Err('unclosed string literal',t.line);if(t.v==='"')throw Lim(FORM,t.line);});
    if(/@(?:SuppressWarnings|Deprecated|SafeVarargs)\b/.test(src))throw Lim('class-level annotations are legal Java but are not supported in this practice editor');
    while(pk()==='import'){if(pk(1)!=='java'||pk(2)!=='.'||pk(3)!=='util'||pk(4)!=='.'||pk(5)!=='Objects'&&pk(5)!=='*')throw Lim('only imports from java.util are read in this practice editor');i+=6;need(';');}
    if(pk()==='record'||(pk()==='public'||pk()==='final')&&pk(1)==='record')throw Lim('a record would provide equals and hashCode for you, but this activity asks you to write both in the class');
    if(pk()==='public')i++;if(pk()==='final')i++;if(pk()!=='class')throw Lim('keep the class Course as given');i++;if(ident()!=='Course')throw Lim('keep the class Course');need('{');
    given(['private','final','String','code',';','private','final','String','term',';','Course','(','String','code',',','String','term',')','{','this','.','code','=','code',';','this','.','term','=','term',';']);
    if(pk()!=='}'){stmt([],true);throw Lim('keep the fields and the constructor as given');}i++;
    while(pk()!=='}'){if(pk()==='')throw Err('reached end of file while parsing',lastLn());
      if(pk()===';'){i++;continue;}
      if(/^(return|if|else)$/.test(pk())||isId(pk())&&pk(1)==='=')throw Err('statements not expected outside of methods and initializers: check for an extra } above this line');
      var over=0,pub=false;
      if(pk()==='@'){i++;if(pk()!=='Override')throw Lim('Override is the only annotation this practice editor reads');over=prevLn();i++;}
      while(pk()==='public'&&!pub||pk()==='final'){if(pk()==='public')pub=true;else if(pk(1)==='final')throw Err('repeated modifier');i++;}
      var rt=pk(),name=pk(1),mL=Tk[i+1]?Tk[i+1].line:ln(),m={},p=null;
      if(rt!=='boolean'&&rt!=='int'||pk(2)!=='(')throw Lim('the class holds its fields, the constructor, equals and hashCode');
      if(name!==(rt==='int'?'hashCode':'equals')){if(over&&OBJ.indexOf(name)<0)throw Err('method does not override or implement a method from a supertype',over);
        if(name==='equals'&&pk(3)==='Object'||name==='hashCode'&&pk(3)===')')throw Err(name+' in Course cannot override '+name+' in Object: return type '+rt+' is not compatible with '+(rt==='int'?'boolean':'int'),ln());throw Lim('write equals and hashCode only');}
      i+=3;
      if(rt==='boolean'){var pf=pk()==='final';if(pf)i++;p=pk();if(p==='Course'&&!opt.over)throw Lim('a second equals method, with a Course parameter, is not supported in this practice editor');
        if(p!=='Object'&&p!=='Course')throw Lim('keep the parameter type Object');i++;m.p={n:ident(),t:p,init:true,fin:pf};}
      need(')',rt==='boolean'?"',', ')', or '[' expected":0);
      if(!pub&&p!=='Course')throw Err((p?'equals(Object)':'hashCode()')+' in Course cannot override '+(p?'equals(Object)':'hashCode()')+' in Object: attempting to assign weaker access privileges; was public',mL);
      need('{',"'{' or ';' expected");m.b=stmts();m.end=ln();i++;
      if((p?p===(eq&&eq.p.t):hc))throw Err('method '+(p?'equals('+p+')':'hashCode()')+' is already defined in class Course',mL);
      if(p==='Course')method(m,'equals(Course)','boolean',grow({},[m.p]));else if(p)eq=m;else hc=m;}
    i++;if(i<Tk.length)throw Lim('only the class Course belongs here');
    if(!eq&&!opt.over)throw Lim('write the method equals');if(!hc&&!opt.noHash)throw Lim('write the method hashCode');
    if(eq)method(eq,'equals(Object)','boolean',grow({},[eq.p]));if(hc)method(hc,'hashCode()','int',{});
    if(flow)throw flow;
  }catch(e){if(!(e instanceof Error)||e.line===undefined)throw e;return stop(e);}

  /* ---- running: strings are separate objects, null is null; hash arithmetic is Java int arithmetic ---- */
  var uid=0,pool={},CLS={Course:{cls:'Class',n:'Course'},String:{cls:'Class',n:'String'},Object:{cls:'Class',n:'Object'}};
  function S(t){return t==null?null:{cls:'String',s:t,id:++uid};}
  function C(a,b){return {cls:'Course',code:S(a),term:S(b),id:++uid};}
  function shash(x){var h=0;for(var k=0;k<x.s.length;k++)h=(Math.imul(31,h)+x.s.charCodeAt(k))|0;return h;}
  function thrown(n){var e=new Error(n);e.java=true;return e;}
  function whole(L){var e=Lim('comparing or hashing a whole Course is not supported in this practice editor',L);e.run=true;return e;}
  function some(v){if(v==null)throw thrown('NullPointerException');return v;}
  function hashOf(v,L){if(v==null)return 0;if(typeof v==='number')return v;if(typeof v==='boolean')return v?1231:1237;if(v.cls==='String')return shash(v);if(v.cls==='Class')return shash({s:v.n});throw whole(L);}
  function same(a,b,L){if(a===b)return true;if(a==null||b==null||typeof a!=='object')return false;if(a.cls==='String')return b.cls==='String'&&a.s===b.s;if(a.cls==='Class')return false;throw whole(L);}
  function calc(op,a,b){switch(op){
    case '+':return (a+b)|0;case '-':return (a-b)|0;case '*':return Math.imul(a,b);case '<<':return a<<b;case '>>':return a>>b;case '>>>':return (a>>>b)|0;
    case '/':case '%':if(b===0)throw thrown('ArithmeticException');return op==='/'?(a/b)|0:(a%b)|0;
    case '&':case '|':case '^':var r=op==='&'?a&b:op==='|'?a|b:a^b;return typeof a==='boolean'?!!r:r;
    case '<':return a<b;case '>':return a>b;case '<=':return a<=b;case '>=':return a>=b;case '==':return a===b;}
    return a!==b;}
  function text(v){return v==null?'null':typeof v==='object'?v.s:String(v);}
  function plus(e,a,b){return e==='String'?S(text(a)+text(b)):calc('+',a,b);}
  function ev(e,env){var a,b;
    switch(e.k){
    case 'int':case 'bool':return e.v;case 'chr':return {s:e.v};case 'str':return pool[' '+e.v]||(pool[' '+e.v]=S(e.v));case 'null':return null;case 'this':return env.self;case 'cls':return CLS[e.n];
    case 'name':return e.loc?env[' '+e.v]:env.self[e.v];
    case 'fld':return some(ev(e.a,env))[e.f];
    case 'inst':a=ev(e.a,env);b=a!=null&&(e.ty==='Object'||a.cls===e.ty);if(b&&e.b)env[' '+e.b]=a;return b;
    case 'cast':a=ev(e.a,env);if(a!=null&&typeof a==='object'&&e.ty!=='Object'&&a.cls!==e.ty)throw thrown('ClassCastException');return a;
    case 'un':a=ev(e.a,env);return e.op==='!'?!a:e.op==='-'?(-a)|0:e.op==='~'?~a:a;
    case 'tern':return ev(e.c,env)?ev(e.a,env):ev(e.b,env);
    case 'ocall':a=e.args.map(function(x){return ev(x,env);});
      if(e.m==='equals')return same(a[0],a[1],e.L);if(e.m==='isNull')return a[0]==null;if(e.m==='nonNull')return a[0]!=null;if(e.m==='hashCode')return hashOf(a[0],e.L);
      b=1;a.forEach(function(x){b=(Math.imul(31,b)+hashOf(x,e.L))|0;});return b;
    case 'call':a=e.a?some(ev(e.a,env)):env.self;b=e.args.map(function(x){return ev(x,env);})[0];
      if(e.m==='getClass')return CLS[a.cls];if(e.sup)return e.m==='equals'?a===b:opt.noHash?7:a.id;
      if(e.m==='hashCode')return hashOf(a,e.L);if(e.m==='equals')return same(a,b,e.L);if(e.m==='length')return a.s.length;if(e.m==='isEmpty')return a.s==='';
      if(e.m==='equalsIgnoreCase')return b!=null&&a.s.toLowerCase()===b.s.toLowerCase();
      some(b);for(var k=0;k<a.s.length&&k<b.s.length;k++)if(a.s[k]!==b.s[k])return a.s.charCodeAt(k)-b.s.charCodeAt(k);return a.s.length-b.s.length;}
    a=ev(e.a,env);if(e.op==='&&')return a&&ev(e.b,env);if(e.op==='||')return a||ev(e.b,env);
    b=ev(e.b,env);return e.op==='+'?plus(e.t,a,b):calc(e.op,a,b);}
  function exec(b,env){for(var k=0;k<b.length;k++){var s=b[k],r,n;
      if(s.k==='ret')return {v:ev(s.e,env)};
      if(s.k==='block'){r=exec(s.b,env);if(r)return r;}
      else if(s.k==='if'){r=ev(s.c,env)?exec(s.a.b,env):s.b?exec(s.b.b,env):null;if(r)return r;}
      else if(s.k==='expr')ev(s.e,env);
      else if(s.k==='decl'){if(s.e)env[' '+s.n]=ev(s.e,env);}
      else if(s.k==='set'){n=' '+s.a.v;r=ev(s.e,env);env[n]=s.op==='='?r:s.op==='+='?plus(s.a.t,env[n],r):calc(s.op.slice(0,-1),env[n],r);}}
    return null;}
  function equalsRun(self,o){var env={self:self};env[' '+eq.p.n]=o;return exec(eq.b,env).v;}
  function hashRun(self){return hc?exec(hc.b,{self:self}).v:7;}
  function safe(fn){try{return {v:fn()};}catch(e){if(e.java)return {x:e.message};throw e;}}
  try{return report();}catch(e){if(!e.run)throw e;return stop(e);}
  function report(){
  var lines=[],fails=[];
  function check(label,got,want,why){var shown=got.x?'throws '+got.x:String(got.v);lines.push(label+' = '+shown+(got.x||got.v!==want?'   expected '+want:''));if(got.x||got.v!==want)fails.push(why+(got.x?' ('+got.x+')':''));}
  var a=C('CS101','fall'),b=C('CS101','fall'),n1=C('CS101',null),n2=C('CS101',null),z1=C(null,'fall'),z2=C(null,'fall');
  if(!opt.over){
  check('a.equals(b), same code and term',safe(function(){return equalsRun(a,b);}),true,'two courses with the same code and term must be equal');
  check('a.equals(Course("CS101", "spring"))',safe(function(){return equalsRun(a,C('CS101','spring'));}),false,'a different term must make courses unequal');
  check('a.equals(Course("CS102", "fall"))',safe(function(){return equalsRun(a,C('CS102','fall'));}),false,'a different code must make courses unequal');
  check('a.equals(a)',safe(function(){return equalsRun(a,a);}),true,'equals must be reflexive');
  check('a.equals(null)',safe(function(){return equalsRun(a,null);}),false,'equals(null) must return false');
  check('a.equals("CS101")',safe(function(){return equalsRun(a,{cls:'String',s:'CS101'});}),false,'an object of another class must not be equal');
  check('Course("CS101", null).equals(a copy)',safe(function(){return equalsRun(n1,n2);}),true,'a null term must be compared without an exception');
  check('Course(null, "fall").equals(a copy)',safe(function(){return equalsRun(z1,z2);}),true,'a null code must be compared without an exception');}
  var ha=safe(function(){return hashRun(a);}),hb=safe(function(){return hashRun(b);});
  check('a.hashCode() == b.hashCode()',ha.x||hb.x?{x:ha.x||hb.x}:{v:ha.v===hb.v},true,'equal courses must have equal hash codes');
  var hn1=safe(function(){return hashRun(n1);}),hn2=safe(function(){return hashRun(n2);});
  check('hash codes of the two null-term copies match',hn1.x||hn2.x?{x:hn1.x||hn2.x}:{v:hn1.v===hn2.v},true,'hashCode must handle a null term and stay equal for equal courses');
  var hz1=safe(function(){return hashRun(z1);}),hz2=safe(function(){return hashRun(z2);});
  check('hash codes of the two null-code copies match',hz1.x||hz2.x?{x:hz1.x||hz2.x}:{v:hz1.v===hz2.v},true,'hashCode must handle a null code and stay equal for equal courses');
  var four=[a,C('CS101','spring'),C('CS102','fall'),C('CS102','spring')].map(function(c){return safe(function(){return hashRun(c);});});
  var distinct={};four.forEach(function(h){if(!h.x)distinct[h.v]=true;});var spread=Object.keys(distinct).length;
  lines.push('distinct hash codes among four different courses: '+spread+' of 4');if(spread<3)fails.push('every course gets nearly the same hash code: combine code and term');
  var set=fails.length?null:'true';if(set)lines.push('HashSet with a; contains(b) = true');
  var out=lines.join('\n');
  if(fails.length)return {problems:[],status:'Ran: '+fails.length+' check'+(fails.length>1?'s fail':' fails'),output:out,
    msg:[{c:'verdict no',s:'Not yet: '+fails[0]+'.'},{s:/==/.test(src)&&fails[0].indexOf('must be equal')===0?'`==` asks whether two String references are the very same object; separate strings with the same text need `equals` or `Objects.equals`.':'Read the Output tab: each line shows a check and what it expected.'}]};
  return {problems:[],status:'Ran: every check passes',output:out,ok:true,msg:[{c:'verdict info',s:'Every check passes, and a HashSet finds an equal copy.'}],done:'equals compares code and term null-safely, and hashCode combines the same two fields.'};}}

/* Runner wrapper around eqCheck: the changes recorded as PORT DEVIATION (see the port note). */
function eqRun(src){
  /* PORT DEVIATION nf-sme-eq-02: the core misconception forms become counted misses with teaching text. */
  /* PORT DEVIATION nf-l2-sme-eq-01: equals(Course) and equals(Object) are recorded independently of their order. */
  var T=edLex(src),k,hcAt=-1,eqParam=null,eqLine=0,eqObject=false,courseAt=-1,objAt=-1;
  for(k=0;k<T.length;k++){
    if(T[k].v==='int'&&T[k+1]&&T[k+1].v==='hashCode'&&T[k+2]&&T[k+2].v==='('&&T[k+3]&&T[k+3].v===')'){hcAt=k;}
    if(T[k].v==='boolean'&&T[k+1]&&T[k+1].v==='equals'&&T[k+2]&&T[k+2].v==='('&&T[k+3]){eqParam=T[k+(T[k+3].v==='final'&&T[k+4]?4:3)].v;
      if(eqParam==='Course'&&courseAt<0){courseAt=k;eqLine=T[k].line;}if(eqParam==='Object'&&objAt<0){objAt=k;}}}
  /* PORT DEVIATION nf-l2-sme-eq-01: eqObject is set only when the equals(Object) body, from its '{' to the matching '}',
     calls equals( (it delegates, say to a typed helper); super.equals( is Object.equals and does not delegate. */
  if(objAt>=0){var ob=objAt;while(ob<T.length&&T[ob].v!=='{'){ob++;}
    for(var dp=0,q=ob;q<T.length;q++){if(T[q].v==='{'){dp++;}else if(T[q].v==='}'){dp--;if(dp===0){break;}}
      else if(T[q].v==='equals'&&T[q+1]&&T[q+1].v==='('&&!(T[q-1].v==='.'&&T[q-2]&&T[q-2].v==='super')){eqObject=true;}}}
  var superHc=hcAt>=0&&T[hcAt+4]&&T[hcAt+4].v==='{'&&['return','super','.','hashCode','(',')',';','}'].every(function(x,j){return T[hcAt+5+j]&&T[hcAt+5+j].v===x;});
  /* PORT DEVIATION nf-l1-sme-eq-01 / nf-l2-sme-eq-01: the overload branch when equals(Course) is declared and no
     equals(Object) delegates; a class whose equals(Object) delegates to a typed helper goes on to eqCheck, which reports
     what it cannot read. */
  var noHc=hcAt<0&&eqParam!==null,overload=courseAt>=0&&!eqObject;
  var r;
  if(overload){
    /* @Override on equals(Course) is a real compile error, so it stays an Error with no try. */
    var bAt=courseAt;
    var j2=bAt-1;while(j2>=0&&(T[j2].v==='public'||T[j2].v==='final')){j2--;}
    if(j2>=1&&T[j2].v==='Override'&&T[j2-1].v==='@'){return {problems:[{kind:'error',file:'Course.java',line:T[j2-1].line,msg:'error: method does not override or implement a method from a supertype'}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};}
    var r2=eqCheck(src,{over:true,noHash:noHc||superHc});
    if(r2.unassessed){return r2;}
    var hl=r2.output&&!r2.unsupported?String(r2.output).split('\n').filter(function(x){return /^(a\.hashCode|hash codes|distinct hash codes)/.test(x);}):[];
    if(noHc||superHc){hl=[INHERITED];}
    r={problems:[],status:'Ran: equals(Course) does not override equals(Object)',output:[OVERLOAD_LINE].concat(hl).join('\n'),
      msg:[{c:'verdict no',s:'Not yet: line '+eqLine+' declares `equals(Course)`, but a `HashSet` calls `equals(Object)`, and that method does not compare `code` and `term`, so it misses an equal copy.'},{s:'Keep the parameter type `Object` and check its class inside, as the guards on the left do.'+(noHc?' `hashCode` is missing too.':'')}]};
    return r;}
  if(noHc||superHc){
    var r3=eqCheck(src,{noHash:true});
    if(r3.unsupported||r3.unassessed){return wording(r3,src);}
    var el=String(r3.output).split('\n').filter(function(x){return /^(a\.equals|Course\()/.test(x);});
    var eqFail=el.some(function(x){return /expected|throws/.test(x);});
    r={problems:[],status:'Ran: equal courses get different inherited hash codes',output:el.concat([INHERITED]).join('\n'),
      msg:[{c:'verdict no',s:'Not yet: '+(noHc?'without its own `hashCode`, `Course` inherits `Object.hashCode`':'`super.hashCode()` is `Object.hashCode`, which is based on the object, not its fields')+', so equal courses usually get different hash codes and a `HashSet` misses an equal copy.'},
        {s:(noHc?'Add `hashCode` and build it':'Build `hashCode`')+' from the fields `equals` compares.'+(eqFail?' Some `equals` checks fail too: read the Output tab.':'')}]};
    return r;}
  return wording(eqCheck(src),src);}
var INHERITED='a.hashCode() == b.hashCode() = usually false: hashCode is inherited from Object   expected true';
var OVERLOAD_LINE='HashSet with a; contains(b) = usually false: equals(Course) does not override equals(Object)   expected true';
/* PORT DEVIATION nf-sme-eq-03 / nf-sme-eq-06 / nf-edu-eq-07: string edits to eqCheck's messages (wording only). */
function wording(r,src){if(!r||!r.msg){return r;}
  var cf=function(t){return t.split('`').map(function(seg,j){if(j%2){return seg;}
    return seg.replace(/\bequals\(null\)|(?<!hash )\b(?:equals|hashCode|null|HashSet|true|false|code|term)\b/g,function(w){return '`'+w+'`';});}).join('`');};
  var m0=r.msg[0]&&r.msg[0].s||'';
  if(/^Not yet: every course gets nearly the same hash code/.test(m0)){var sp=/distinct hash codes among four different courses: (\d) of 4/.exec(String(r.output||''));
    r.msg[0].s='Not yet: only '+(sp?sp[1]:'a few')+' of 4 different courses get different hash codes: combine `code` and `term`.';}
  else if(/^Not yet: /.test(m0)||/^Every check passes/.test(m0)){r.msg[0].s=cf(m0);}
  if(r.msg[1]&&/must be equal/.test(m0)&&/\b(?:code|term)\s*[!=]=(?!\s*null\b)|(?<!null\s*)[!=]=\s*(?:\w+\s*\.\s*)?(?:code|term)\b/.test(src)&&/^Read the Output tab/.test(r.msg[1].s)){r.msg[1].s='`==` asks whether two String references are the very same object; separate strings with the same text need `equals` or `Objects.equals`.';}
  return r;}
var TOPIC={
guess:{correct:'false',
 why:{
 'false':'The two seats are equal, but without its own <code>hashCode</code> each one keeps the inherited hash code, and those usually differ. The set looks in the place the second seat\'s hash code points to, never reaches <code>equals</code>, and answers <code>false</code>. OpenJDK 25 printed <code>false</code> in 10,000 of 10,000 runs, though Java does not promise it.',
 'true':'It would, if <code>Seat</code> also overrode <code>hashCode</code> from the same fields. Without it, the two seats usually get different inherited hash codes, so the set looks in the wrong place and never calls <code>equals</code>.',
 'compile':'This compiles. Overriding <code>equals</code> without <code>hashCode</code> is legal Java; it only breaks the contract that hash-based collections rely on.',
 'exception':'Nothing throws. The lookup simply looks in the wrong place and reports that the seat is not there.'}},
choice:{
 2:{correct:'idonly',
  why:{
  idonly:'Two objects with the same <code>id</code> but different names are equal, yet <code>Objects.hash(name, id)</code> gives them different hash codes. That breaks the rule that equal objects must have equal hash codes.',
  both:'<code>equals</code> and <code>hashCode</code> use the same fields, so equal objects always get equal hash codes. It keeps the contract.',
  zero:'A constant hash code keeps the rule: equal objects do get equal hash codes. It is allowed, but every object lands in one bucket, so lookups get slow.',
  record:'A record provides <code>equals</code> and <code>hashCode</code> over all its components, so they always agree. It keeps the contract.'},
  nudge:{both:'Compare the fields each method uses. Which class uses a different set of fields in each?',zero:'A constant hash code is slow, but do equal objects still get equal hash codes?',record:'What does a record provide for you, and from which fields?'}},
 3:{correct:'move',
  why:{
  move:'Taking the seat out while its hash code still matches where it is filed, then adding it back, files it again under its new hash code: <code>contains(seat)</code> finds it and the set holds it once. OpenJDK 25 showed this in 10,000 of 10,000 runs. Better still, keep <code>row</code> final and replace the seat with a new one; when a field must change, remove the seat first.',
  inplace:'The stored seat stays filed under its old hash code while <code>contains</code> looks under the new one. The <code>Set</code> documentation leaves the behaviour unspecified from then on; on OpenJDK 25 <code>contains(seat)</code> printed <code>false</code> in 10,000 of 10,000 runs.',
  rehash:'A <code>HashSet</code> never notices that a field of a stored element changed, so nothing refiles the seat, and later lookups under the new hash code miss it.',
  readd:'After the change, <code>add</code> looks under the new hash code, finds nothing there and stores the seat again, so the same seat is in the set twice (size 2 on OpenJDK 25).'},
  nudge:{inplace:'When <code>row</code> changes, does the set move the stored seat to match its new hash code?',rehash:'Does a <code>HashSet</code> know when a field of a stored element changes?',readd:'Where does <code>add</code> look for the seat after <code>row</code> changed, and what is still stored under the old hash code?'}}},
code:{
 4:{file:'Course.java',cls:'Course',goals:['rules','eq','hash'],limit:2,
  runner:function(src){return eqRun(src);},
  goalsFrom:function(r,g){var L=r.output==null||r.unassessed||r.unsupported?[]:String(r.output).split('\n');
   function ok(x){return !/expected|throws/.test(x);}
   /* PORT DEVIATION nf-edu-eq-02: reflexive, null and other-class lines tick 'rules'; the other five tick 'eq'. */
   var RULES=/^a\.equals\((a|null|"CS101")\)/;
   var eq=L.filter(function(x){return /^(a\.equals|Course\()/.test(x)&&!RULES.test(x);}),ru=L.filter(function(x){return RULES.test(x);}),hs=L.filter(function(x){return /^(a\.hashCode|hash codes)/.test(x);});
   var sp=L.filter(function(x){return /^distinct hash codes/.test(x);})[0],spread=sp?+(/: (\d) of 4/.exec(sp)||[0,0])[1]:0;
   g.eq=eq.length===5&&eq.every(ok)?1:0;
   g.rules=ru.length===3&&ru.every(ok)?1:0;
   g.hash=hs.length===3&&hs.every(ok)&&spread>=3?1:0;}}}
};
