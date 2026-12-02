/* Practice compiler: a bounded reader for small Java programs with one main method: int, long, double, boolean, char,
   String and var; operators; if/else, switch, loops; a few String and Math methods. It is not javac. It reproduces
   javac's wording only for errors checked against a real JDK 25.0.5 run, and reports any other shape as not supported
   here, instead of guessing. */
var MJ=(function(){
'use strict';
var KW={'abstract':1,'assert':1,'boolean':1,'break':1,'byte':1,'case':1,'catch':1,'char':1,'class':1,'const':1,'continue':1,'default':1,'do':1,'double':1,'else':1,'enum':1,'extends':1,'final':1,'finally':1,'float':1,'for':1,'goto':1,'if':1,'implements':1,'import':1,'instanceof':1,'int':1,'interface':1,'long':1,'native':1,'new':1,'package':1,'private':1,'protected':1,'public':1,'return':1,'short':1,'static':1,'strictfp':1,'super':1,'switch':1,'synchronized':1,'this':1,'throw':1,'throws':1,'transient':1,'try':1,'void':1,'volatile':1,'while':1,'true':1,'false':1,'null':1};
var PRIM={'int':'int','double':'double','char':'char','boolean':'boolean','long':'long','float':'float','short':'short','byte':'byte'};
function Diag(kind,msg,pos,extra){this.kind=kind;this.msg=msg;this.pos=pos;this.extra=extra||[];}
/* kind: 'error' = javac rejects it, with javac's own wording; 'limit' = outside what this practice compiler reads */
function limit(msg,pos){return new Diag('limit',msg,pos);}
function err(msg,pos,extra){return new Diag('error',msg,pos,extra);}
var ESC={'n':'\n','t':'\t','"':'"',"'":"'",'\\':'\\','r':'\r','b':'\b','f':'\f','s':' '};
/* Character.isWhitespace */
function isWs(c){return /[ \t\n\u000B\f\r\u001C-\u001F\u1680\u2000-\u2006\u2008-\u200A\u2028\u2029\u205F\u3000]/.test(c);}
function rep(s,k){var r='';while(k-->0)r+=s;return r;}

function lex(src){var t=[],i=0,n=src.length;
  function push(k,v,s){t.push({k:k,v:v,s:s,e:i});}
  /* text block: incidental indentation and trailing spaces are stripped first, then escapes are read (JLS 3.10.6) */
  function textBlock(){var s=i,j=i+3;
    while(j<n&&/[ \t\f]/.test(src.charAt(j)))j++;
    if(src.charAt(j)==='\r')j++;
    if(src.charAt(j)!=='\n')throw limit('a text block with text on its opening """ line; start the text on the next line',s);
    j++;var b=j;
    for(;;){if(j>=n)throw limit('a text block with no closing """',s);
      if(src.charAt(j)==='\\'){j+=2;continue;}
      if(src.substr(j,3)==='"""')break;j++;}
    i=j+3;
    var lines=src.slice(b,j).replace(/\r\n?/g,'\n').split('\n'),last=lines.length-1,min=Infinity;
    function blank(l){for(var k=0;k<l.length;k++){if(!isWs(l.charAt(k)))return false;}return true;}
    function lead(l){var k=0;while(k<l.length&&isWs(l.charAt(k)))k++;return k;}
    lines.forEach(function(l,k){if(k===last&&blank(l)){min=Math.min(min,l.length);return;}if(!blank(l))min=Math.min(min,lead(l));});
    if(min===Infinity)min=0;
    var raw=lines.map(function(l){if(blank(l))return '';var x=l.slice(min),e=x.length;while(e>0&&isWs(x.charAt(e-1)))e--;return x.slice(0,e);}).join('\n');
    var v='';
    for(var k=0;k<raw.length;k++){var d=raw.charAt(k);if(d!=='\\'){v+=d;continue;}
      var x=raw.charAt(k+1);k++;if(x==='\n')continue;
      var m=ESC[x];if(m===undefined)throw limit('the escape \\'+x+' in a text block',s);v+=m;}
    return v;}
  function grp(g){return g===''||/^[0-9](?:[0-9_]*[0-9])?$/.test(g);}
  /* javac reads tokens as its parser asks for them, so an error in a token (an unclosed literal or comment) comes
     after any error the parser found earlier in the file: keep it as a token that the parser raises when it gets there. */
  try{
  while(i<n){var c=src.charAt(i),s=i;
    if(/\s/.test(c)){i++;continue;}
    if(c==='/'&&src.charAt(i+1)==='/'){while(i<n&&src.charAt(i)!=='\n')i++;continue;}
    if(c==='/'&&src.charAt(i+1)==='*'){var j=src.indexOf('*/',i+2);if(j<0)throw err('unclosed comment',i);i=j+2;continue;}
    if(c==='"'){
      if(src.substr(i,3)==='"""'){var tb=textBlock();push('str',tb,s);continue;}
      var v='';i++;
      for(;;){if(i>=n||src.charAt(i)==='\n')throw err('unclosed string literal',s);
        var d=src.charAt(i);if(d==='"'){i++;break;}
        if(d==='\\'){var x=src.charAt(i+1),m=ESC[x];
          if(m===undefined)throw limit('the escape \\'+x+' in a string',i);v+=m;i+=2;continue;}
        v+=d;i++;}
      push('str',v,s);continue;}
    if(c==="'"){var cv;i++;
      if(i>=n||src.charAt(i)==="'")throw limit('that character literal',s);
      if(src.charAt(i)==='\\'){var y=src.charAt(i+1),mm=ESC[y];if(mm===undefined)throw limit('that character escape',i);cv=mm;i+=2;}
      else{cv=src.charAt(i);if(cv==='\n'||cv==='\r')throw limit('that character literal',s);i++;}
      /* javac: one character not followed by its closing quote, such as 'Name: Ana', is an unclosed character literal,
         reported at the opening quote */
      if(src.charAt(i)!=="'")throw err('unclosed character literal',s);i++;push('chr',cv,s);continue;}
    if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(src.charAt(i+1)))){
      if(/^0[xXbB]/.test(src.substr(i,2))){while(i<n&&/[0-9A-Za-z_]/.test(src.charAt(i)))i++;throw limit('hexadecimal and binary numbers such as '+src.slice(s,i),s);}
      var q=i;while(q<n&&/[0-9_]/.test(src.charAt(q)))q++;
      var ip=src.slice(i,q),fp=null,ep=null,isD=false;
      if(src.charAt(q)==='.'){var nx=src.charAt(q+1);
        if(/[0-9]/.test(nx)||(ip!==''&&(!/[A-Za-z_$]/.test(nx)||/[eEdDfF]/.test(nx)))){isD=true;q++;var f0=q;while(q<n&&/[0-9_]/.test(src.charAt(q)))q++;fp=src.slice(f0,q);}}
      if(/[eE]/.test(src.charAt(q))){isD=true;q++;var e0=q;if(/[+-]/.test(src.charAt(q)))q++;var e1=q;while(q<n&&/[0-9_]/.test(src.charAt(q)))q++;ep=src.slice(e0,q);
        if(q===e1){i=q;throw limit('the number '+src.slice(s,q),s);}}
      var suf='';if(/[lLdDfF]/.test(src.charAt(q))){suf=src.charAt(q);q++;}
      if(/[A-Za-z0-9_$]/.test(src.charAt(q))){while(q<n&&/[A-Za-z0-9_$]/.test(src.charAt(q)))q++;i=q;throw limit('the number '+src.slice(s,q),s);}
      i=q;var text=src.slice(s,q);
      if(!grp(ip)||(fp!==null&&!grp(fp))||(ep!==null&&!grp(ep.replace(/^[+-]/,'')))||(ip===''&&!fp))throw limit('the number '+text,s);
      if(suf==='f'||suf==='F')throw limit('float numbers such as '+text+'; use a double (drop the f)',s);
      if(isD||suf==='d'||suf==='D'){
        if(suf&&/[lL]/.test(suf))throw limit('the number '+text,s);
        var num=Number((ip||'0').replace(/_/g,'')+'.'+(fp||'0').replace(/_/g,'')+(ep!==null?'e'+ep.replace(/_/g,''):''));
        if(!isFinite(num))throw limit('a decimal number this large',s);
        if(num===0&&/[1-9]/.test(ip+(fp||'')))throw limit('a decimal number this small',s);
        push('dbl',num,s);continue;}
      if(ip.length>1&&ip.charAt(0)==='0')throw limit('whole numbers that start with 0 (Java reads '+text+' as an octal number)',s);
      push(suf?'long':'int',ip.replace(/_/g,''),s);continue;}
    if(/[A-Za-z_$]/.test(c)){var w=/^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i))[0];i+=w.length;push(KW.hasOwnProperty(w)?'kw':'id',w,s);continue;}
    if(src.substr(i,4)==='>>>='){i+=4;push('op','>>>=',s);continue;}
    var three=src.substr(i,3);if(['...','>>>','<<=','>>='].indexOf(three)>=0){i+=3;push('op',three,s);continue;}
    var two=src.substr(i,2);if(['++','--','+=','-=','*=','/=','%=','&=','|=','^=','==','!=','<=','>=','&&','||','->','::','<<','>>'].indexOf(two)>=0){i+=2;push('op',two,s);continue;}
    if('{}()[];,.=+-*/%<>!?:&|^~@'.indexOf(c)>=0){i++;push('op',c,s);continue;}
    throw limit('the character '+c,i);}
  }catch(d){if(!(d instanceof Diag)||d.kind!=='error')throw d;t.push({k:'lexerr',v:'',d:d,s:d.pos,e:d.pos});}
  t.push({k:'eof',v:'',s:n,e:n});return t;}

/* javac's position for a tree: an operator, call or cast is reported at its operator, '(' or '.', a value at its start */
function tpos(e){return e.pos!==undefined?e.pos:e.s;}
function skipP(e){while(e.k==='paren')e=e.e;return e;}
var STMTX={'assign':1,'inc':1,'call':1,'mcall':1};
var ASG={'=':1,'+=':1,'-=':1,'*=':1,'/=':1,'%=':1,'&=':2,'|=':2,'^=':2,'<<=':2,'>>=':2,'>>>=':2};
var LMAX=BigInt('9223372036854775807'),LMIN=BigInt('-9223372036854775808');
var CONSTS={'Integer.MAX_VALUE':{t:'int',v:2147483647},'Integer.MIN_VALUE':{t:'int',v:-2147483648},'Long.MAX_VALUE':{t:'long',v:LMAX},'Long.MIN_VALUE':{t:'long',v:LMIN}};

/* Parser. javac's parser keeps going after a missing ;, a number too large, 'else' without 'if' and a value used as a
   statement, so those are collected; other syntax slips stop here. In the newer statements (if, loops, switch) a slip
   is reported as a limit, because javac's recovery there was not checked. */
var PENDING=[];
function parse(src){
  PENDING=[];var t=lex(src),p=0,SWX=0,NID=0;
  function semi(){if(is(';')){p++;return;}if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());PENDING.push(err("';' expected",prevEnd()));}
  function pk(o){var x=t[p+(o||0)];if(x&&x.k==='lexerr')throw x.d;return x;}
  function is(v,o){var x=pk(o);return x.v===v&&(x.k==='op'||x.k==='kw');}
  function prevEnd(){return p>0?t[p-1].e:0;}
  /* javac reports a missing token just after the previous token, on that token's line */
  function expect(v){if(is(v)){return t[p++];}
    if(pk().k==='eof'&&(v==='}'||v===';'||v===')'))throw err('reached end of file while parsing',prevEnd());
    throw err("'"+v+"' expected",prevEnd());}
  function hx(v){if(is(v)){return t[p++];}
    if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());
    throw limit('this line as written: it expected '+v+' here. Check the brackets, semicolons and spelling near it',prevEnd());}
  function ident(){var x=pk();if(x.k==='id'){p++;return x;}throw err('<identifier> expected',prevEnd());}
  var MODS={'public':1,'private':1,'protected':1,'static':1,'final':1,'abstract':1};
  function mods(){var m=[];while(pk().k==='kw'&&MODS[pk().v]){m.push(pk().v);p++;}return m;}
  function type(){var x=pk(),ty;
    if(x.k==='kw'&&(PRIM[x.v]||x.v==='void')){p++;ty={name:x.v,tok:x};}
    else if(x.k==='id'){p++;ty={name:x.v,tok:x};while(is('.')&&pk(1).k==='id'){p+=2;ty.name+='.'+t[p-1].v;}
      if(is('<'))throw limit('generic types such as List<String>',pk().s);}
    else throw err('<identifier> expected',prevEnd());
    ty.dims=0;while(is('[')&&is(']',1)){p+=2;ty.dims++;}return ty;}
  var unit={classes:[],src:src};
  if(is('package'))throw limit('package lines',pk().s);
  if(is('import'))throw limit('import lines; System.out needs no import',pk().s);
  while(pk().k!=='eof'){var cs=p,cm=mods();
    if(is('class')){var ck=t[p++],name=ident(),cls={name:name.v,nameTok:name,classTok:ck,mods:cm,methods:[]};
      if(is('extends')||is('implements'))throw limit('extends and implements',pk().s);
      expect('{');
      while(!is('}')){if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());cls.methods.push(member(cls));}
      p++;unit.classes.push(cls);continue;}
    if(is('interface')||is('enum')||is('record'))throw limit(pk().v+' declarations',pk().s);
    p=cs;
    if(pk().k==='id'||pk().k==='kw'){var save=p;mods();
      try{type();if(pk().k==='id'&&is('(',1))throw limit('a compact source file (a method with no class around it). Java 25 can run one, but this practice compiler needs the class line',t[save].s);}catch(e){if(e instanceof Diag&&e.kind==='limit')throw e;}
      throw limit('code outside a class. Put it inside the class braces',t[save].s);}
    throw limit('code outside a class',pk().s);}
  if(PENDING.length){var f=PENDING[0];f.more=PENDING.slice(1);throw f;}
  return unit;

  function member(cls){var ms=p,m=mods();
    if(is('class'))throw limit('a class inside a class',pk().s);
    if(pk().k==='id'&&pk().v===cls.name&&is('(',1))throw limit('constructors',pk().s);
    if(is('{'))throw limit('initializer blocks',pk().s);
    /* a statement written straight in the class body, such as System.out.println("Hi"); javac's two errors for it */
    if(pk().k==='id'&&is('.',1)){var q=p;while(t[q].k==='id'&&t[q+1].v==='.'&&t[q+1].k==='op')q+=2;
      if(t[q].k==='id'&&t[q+1].v==='('&&t[q+1].k==='op'){
        if(t[q+2].k==='str'){var e1=err('<identifier> expected',t[q+1].s);e1.more=[err('illegal start of type',t[q+2].s)];throw e1;}
        throw limit('a statement outside a method. Real javac rejects it too: statements go inside the braces of main',pk().s);}}
    var ty=type();
    if(is('(')&&ty.dims===0&&ty.name===cls.name)throw limit('constructors',ty.tok.s);
    var nm=ident();
    if(!is('(')){if(is('=')||is(';')||is(','))throw limit('fields (variables outside a method). Declare variables inside main',nm.s);
      expect('(');}
    p++;var params=[];
    if(!is(')')){for(;;){mods();var pt=type(),va=false;if(is('...')){p++;va=true;}var pn=ident();var pd=pt.dims;while(is('[')&&is(']',1)){p+=2;pd++;}
      params.push({type:pt,dims:pd,varargs:va,name:pn.v});if(is(',')){p++;continue;}break;}}
    expect(')');
    if(is('throws'))throw limit('throws clauses',pk().s);
    if(is(';'))throw limit('methods without a body',pk().s);
    var body=block();
    return {mods:m,ret:ty,name:nm.v,nameTok:nm,params:params,body:body,startTok:t[ms]};}
  function block(){expect('{');var ss=[];while(!is('}')){if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());ss.push(stmt(true));}p++;return ss;}
  function declStart(){var x=pk();return (x.k==='kw'&&PRIM[x.v])||(x.k==='id'&&(pk(1).k==='id'||(is('[',1)&&is(']',2))||(is('.',1)&&pk(2).k==='id'&&pk(3).k==='id')));}
  function decl(x,fin){var ty=type(),nm=ident();
    if(ty.dims||is('['))throw limit('arrays',ty.tok.s);
    if(is(':'))throw limit('for-each loops',pk().s);
    var init=null;if(is('=')){p++;init=expr();}
    if(is(','))throw limit('several variables in one statement',pk().s);
    return {k:'var',type:ty,name:nm.v,nameTok:nm,init:init,fin:fin,s:x.s,id:++NID};}
  /* decl: a local variable declaration is allowed here (a block, not the lone body of an if or a loop) */
  function stmt(okDecl){var x=pk();
    if(is('{'))return {k:'block',body:block(),s:x.s};
    if(is(';')){p++;return {k:'empty',s:x.s};}
    if(is('return')){p++;var rv=null;if(!is(';'))rv=expr();semi();return {k:'return',val:rv,s:x.s};}
    if(is('if')){p++;hx('(');var c=expr();hx(')');var th=stmt(false),el=null;if(is('else')){p++;el=stmt(false);}return {k:'if',c:c,th:th,el:el,s:x.s};}
    if(is('while')){p++;hx('(');var wc=expr();hx(')');return {k:'while',c:wc,body:stmt(false),s:x.s};}
    if(is('do')){p++;var db=stmt(false);hx('while');hx('(');var dc=expr();hx(')');semi();return {k:'do',body:db,c:dc,s:x.s};}
    if(is('for'))return forStmt();
    if(is('switch'))return switchX(false);
    if(is('break')||is('continue')){p++;if(pk().k==='id')throw limit('labeled '+x.v+' statements',pk().s);semi();return {k:x.v,s:x.s};}
    /* javac reports 'else' without 'if', then reads the statement after else */
    if(is('else')){PENDING.push(err("'else' without 'if'",x.s));p++;return stmt(okDecl);}
    if(x.k==='kw'&&['try','throw','synchronized','class'].indexOf(x.v)>=0)throw limit(x.v+' statements',x.s);
    if(is('case')||is('default'))throw limit('a case label outside a switch',x.s);
    if(x.k==='kw'&&['assert','enum','interface','static','abstract','public','private','protected'].indexOf(x.v)>=0)throw limit('that statement',x.s);
    if(x.k==='id'&&is(':',1))throw limit('labeled statements',x.s);
    if(x.k==='id'&&x.v==='yield'&&!(pk(1).k==='op'&&['=','+=','-=','*=','/=','%=','.','(','[','++','--'].indexOf(pk(1).v)>=0)){
      if(!SWX)throw limit('yield outside a switch expression',x.s);
      p++;var yv=expr();semi();return {k:'yield',val:yv,s:x.s};}
    var fin=false;if(is('final')){p++;fin=true;if(!declStart())throw limit('final here',x.s);}
    /* local variable: Type name [= expr] ; */
    var save=p;
    if(declStart()){
      if(!okDecl)throw limit('a variable declared as the only statement of an if, else or loop; put it inside { }',x.s);
      var dv=decl(fin?t[save]:x,fin);if(fin)dv.s0=x.s;semi();return dv;}
    p=save;
    var e=expr();
    if(!STMTX[e.k])PENDING.push(err('not a statement',tpos(e)));
    semi();
    return {k:'expr',e:e,s:x.s};}
  function forStmt(){var x=t[p++];hx('(');var dcl=null,init=[];
    if(!is(';')){var y=pk(),fin=false;if(is('final')){p++;fin=true;}
      if(declStart()){dcl=decl(fin?pk():y,fin);}
      else{if(fin)throw limit('final here',y.s);
        for(;;){var ie=expr();if(!STMTX[ie.k])throw limit('that expression in a for header',tpos(ie));init.push(ie);if(is(',')){p++;continue;}break;}}}
    hx(';');var c=null;if(!is(';'))c=expr();hx(';');var up=[];
    if(!is(')')){for(;;){var ue=expr();if(!STMTX[ue.k])throw limit('that expression in a for header',tpos(ue));up.push(ue);if(is(',')){p++;continue;}break;}}
    hx(')');var body=stmt(false);
    return {k:'for',decl:dcl,init:init,c:c,up:up,body:body,s:x.s};}
  /* switch statement (isX false) or switch expression (isX true): case A, B -> ...; or case A: ... with fall-through */
  function switchX(isX){var x=t[p++];hx('(');var sel=expr();hx(')');hx('{');
    var cases=[],form=null;
    while(!is('}')){
      if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());
      var c={labels:[],def:false,s:pk().s};
      if(is('default')){p++;c.def=true;}
      else if(is('case')){p++;
        for(;;){if(is('null')||is('default'))throw limit('case null and case default',pk().s);c.labels.push(condX());if(is(',')){p++;continue;}break;}}
      else throw limit('this line in a switch block; each part starts with case or default',pk().s);
      var arrow;if(is('->'))arrow=true;else if(is(':'))arrow=false;else throw limit('this case label: it expected -> or : after it',prevEnd());
      p++;
      if(form===null)form=arrow;else if(form!==arrow)throw limit('mixing case ... -> and case ...: in one switch',c.s);
      if(arrow){
        if(is('{')){var bs=pk().s;if(isX)SWX++;var bb=block();if(isX)SWX--;c.body={k:'block',body:bb,s:bs};}
        else if(is('throw'))throw limit('throw statements',pk().s);
        else{var ae=expr();
          if(isX){c.val=ae;}
          else{if(!STMTX[ae.k])throw limit('a value as the body of a case in a switch statement; write a statement such as System.out.println(...);',tpos(ae));c.body={k:'expr',e:ae,s:ae.s};}
          semi();}}
      else{
        if(isX)throw limit('case ...: in a switch expression; write case ... -> instead',c.s);
        c.stmts=[];
        while(!is('case')&&!is('default')&&!is('}')){if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());
          var cs=stmt(true);if(cs.k==='var')throw limit('declaring a variable directly under a case; put that case body in { }',cs.s);c.stmts.push(cs);}}
      cases.push(c);}
    p++;
    return {k:isX?'swexpr':'switch',sel:sel,cases:cases,arrow:!!form,s:x.s};}

  /* Expressions, by Java precedence */
  function expr(){var l=condX();
    if(pk().k==='op'&&ASG[pk().v]){var o=t[p++];if(ASG[o.v]===2)throw limit('the '+o.v+' operator',o.s);
      if(l.k!=='name')throw limit('assigning to something that is not a plain variable',o.s);
      var r=expr();return {k:'assign',op:o.v,target:l,val:r,s:l.s,pos:o.s};}
    return l;}
  function condX(){var c=orX();if(!is('?'))return c;var q=t[p++],a=expr();if(!is(':'))throw limit('a ? without its :',prevEnd());p++;var b=condX();
    return {k:'cond',c:c,a:a,b:b,s:c.s,pos:q.s};}
  function bin(l,o,r){return {k:'bin',op:o.v,l:l,r:r,s:l.s,pos:o.s};}
  function orX(){var l=andX();while(is('||')){var o=t[p++];l=bin(l,o,andX());}return l;}
  function andX(){var l=bitX();while(is('&&')){var o=t[p++];l=bin(l,o,bitX());}return l;}
  function bitX(){var l=eqX();if(is('&')||is('|')||is('^'))throw limit('the '+pk().v+' operator',pk().s);return l;}
  function eqX(){var l=relX();while(is('==')||is('!=')){var o=t[p++];l=bin(l,o,relX());}return l;}
  function relX(){var l=shX();while(is('<')||is('>')||is('<=')||is('>=')){var o=t[p++];l=bin(l,o,shX());}if(is('instanceof'))throw limit('instanceof',pk().s);return l;}
  function shX(){var l=addX();if(is('<<')||is('>>')||is('>>>'))throw limit('the '+pk().v+' operator',pk().s);return l;}
  function addX(){var l=mulX();while(is('+')||is('-')){var o=t[p++];l=bin(l,o,mulX());}return l;}
  function mulX(){var l=unX();while(is('*')||is('/')||is('%')){var o=t[p++];l=bin(l,o,unX());}return l;}
  function castNext(x){return x.k==='id'||x.k==='str'||x.k==='chr'||x.k==='int'||x.k==='long'||x.k==='dbl'||(x.k==='kw'&&['true','false','null','new','this','switch'].indexOf(x.v)>=0)||(x.k==='op'&&['(','!','~'].indexOf(x.v)>=0);}
  function unX(){var x=pk();
    /* javac reads - followed by a whole-number literal as one negative literal, so -2147483648 fits in an int */
    if(is('-')&&(pk(1).k==='int'||pk(1).k==='long')){p++;return post(numLit(t[p++],x));}
    if(is('-')||is('+')||is('!')){p++;var ue=unX();return {k:'unary',op:x.v,e:ue,s:x.s,pos:x.s};}
    if(is('~'))throw limit('the ~ operator',x.s);
    if(is('++')||is('--')){p++;var te=unX();if(te.k!=='name')throw limit('++ and -- on something that is not a plain variable',x.s);return {k:'inc',op:x.v,pre:true,e:te,s:x.s,pos:x.s};}
    if(is('(')&&pk(1).k==='kw'&&PRIM[pk(1).v]){
      if(is(')',2)){var ct=pk(1).v;p+=3;if(['int','long','double','char'].indexOf(ct)<0)throw limit('casts to '+ct,x.s);var ce=unX();return {k:'cast',to:ct,e:ce,s:x.s,pos:x.s};}
      if(is('[',2))throw limit('arrays',x.s);}
    if(is('(')&&pk(1).k==='id'&&is(')',2)&&castNext(pk(3)))throw limit('casts to '+pk(1).v,x.s);
    return post(prim());}
  function args(){var lp=t[p++],a=[];if(!is(')')){for(;;){a.push(expr());if(is(',')){p++;continue;}break;}}expect(')');return {a:a,pos:lp.s};}
  function post(e){
    for(;;){
      if(is('.')){var dot=t[p++],nm=pk();if(nm.k!=='id')throw err('<identifier> expected',dot.e);p++;
        if(is('(')){var al=args();e={k:'mcall',target:e,name:nm.v,nameTok:nm,dot:dot,args:al.a,s:e.s,pos:al.pos};continue;}
        throw limit('fields such as .'+nm.v,nm.s);}
      if(is('['))throw limit('arrays',pk().s);
      if(is('::'))throw limit('method references',pk().s);
      break;}
    if(is('++')||is('--')){var o=t[p++];if(e.k!=='name')throw limit('++ and -- on something that is not a plain variable',o.s);e={k:'inc',op:o.v,pre:false,e:e,s:e.s,pos:o.s};}
    return e;}
  function numLit(x,minus){var isL=x.k==='long',d=x.v.replace(/^0+(?=\d)/,''),lim=isL?'9223372036854775808':'2147483648';
    var big=d.length>lim.length||(d.length===lim.length&&(d>lim||(d===lim&&!minus)));
    var s=minus?minus.s:x.s;
    if(big){PENDING.push(err('integer number too large',x.s));return {k:'lit',type:isL?'long':'int',val:isL?BigInt(0):0,s:s};}
    var val=isL?BigInt(d):Number(d);if(minus)val=isL?-val:0-val;
    return {k:'lit',type:isL?'long':'int',val:val,s:s};}
  function prim(){var x=pk();
    if(x.k==='str'){p++;return {k:'lit',type:'String',val:x.v,s:x.s};}
    if(x.k==='chr'){p++;return {k:'lit',type:'char',val:x.v.charCodeAt(0),s:x.s};}
    if(x.k==='int'||x.k==='long'){p++;return numLit(x,null);}
    if(x.k==='dbl'){p++;return {k:'lit',type:'double',val:x.v,s:x.s};}
    if(x.k==='kw'&&(x.v==='true'||x.v==='false')){p++;return {k:'lit',type:'boolean',val:x.v==='true',s:x.s};}
    if(x.k==='kw'&&x.v==='null')throw limit('null',x.s);
    if(x.k==='kw'&&x.v==='new')throw limit('new objects',x.s);
    if(x.k==='kw'&&x.v==='this')throw limit('this',x.s);
    if(is('switch'))return switchX(true);
    if(is('(')){p++;var e=expr();expect(')');return {k:'paren',e:e,s:x.s};}
    if(x.k==='id'){p++;var parts=[x];
      while(is('.')){var dot=t[p++];var nx=pk();if(nx.k!=='id')throw err('<identifier> expected',dot.e);p++;nx.dot=dot;parts.push(nx);}
      if(is('(')){var al=args();return {k:'call',parts:parts,args:al.a,s:x.s,pos:al.pos};}
      if(parts.length>1){var full=parts.map(function(q){return q.v;}).join('.');
        if(CONSTS[full])return {k:'field',name:full,s:x.s,pos:parts[parts.length-1].dot.s};
        throw limit('fields such as '+full,x.s);}
      return {k:'name',name:x.v,tok:x,s:x.s};}
    if(x.k==='eof')throw err('reached end of file while parsing',prevEnd());
    throw err('illegal start of expression',x.s);}
}

/* Types: int, long, double, char, boolean, String; void for calls that return nothing */
var NUM={'int':1,'long':1,'double':1,'char':1};
function bnp(a,b){return a==='double'||b==='double'?'double':a==='long'||b==='long'?'long':'int';}
function unp(a){return a==='char'?'int':a;}
function widens(f,to){return f===to||(to==='long'&&(f==='int'||f==='char'))||(to==='double'&&NUM[f]===1)||(to==='int'&&f==='char');}
var REL={'<':1,'>':1,'<=':1,'>=':1};
function normT(n){return n==='java.lang.String'?'String':n;}

/* Checks names and types the way javac's attribution step does, then, when that finds no error, reachability and
   definite assignment the way its flow step does. Only shapes checked against javac become errors. */
function check(unit,file){var diags=[],cls=unit.classes,curClass='',M=null,EID=0;
  cls.forEach(function(c){curClass=c.name;
    if(c.mods.indexOf('public')>=0&&file&&c.name+'.java'!==file){diags.push(err('class '+c.name+' is public, should be declared in a file named '+c.name+'.java',c.classTok.s));}
    var seen={};
    c.methods.forEach(function(m){
      if(m.mods.indexOf('abstract')>=0)throw limit('abstract methods',m.startTok.s);
      var sig=m.name+'/'+m.params.length;if(seen[sig])throw limit('two methods with the same name',m.nameTok.s);seen[sig]=1;
      var retOk=typeOk(m.ret,true);var pOk=true;m.params.forEach(function(pr){if(!typeOk(pr.type))pOk=false;});
      var root=Object.create(null);
      m.params.forEach(function(pr){if(root[pr.name])throw limit('two parameters with the same name',m.nameTok.s);root[pr.name]={type:pr.dims||pr.varargs?'array':normT(pr.type.name),param:true,name:pr.name,id:++EID};});
      M={m:m,ret:retOk?normT(m.ret.name):null,sig:m.name+'('+m.params.map(function(pr){return pr.type.name.replace(/^java\.lang\./,'')+(pr.varargs?'...':'')+rep('[]',pr.dims);}).join(',')+')'};
      blk(m.body,Object.create(root),{loop:false,brk:false,swx:null});});});
  if(diags.length)return diags;
  var AE=[],DE=[];
  cls.forEach(function(c){var ae=[],de=[];
    c.methods.forEach(function(m){var ccn=flowAlive(m.body,ae);m.body.ccn=ccn;
      if(ccn&&normT(m.ret.name)!=='void')throw limit('a method that can reach its end without return',m.nameTok.s);});
    c.methods.forEach(function(m){flowDA(m,de);});
    AE=AE.concat(ae,de);});
  return AE.concat(DE);

  function typeOk(ty,isRet){var n=ty.name;
    if(n==='float'||n==='short'||n==='byte')throw limit('the type '+n+'; use '+(n==='float'?'double':'int'),ty.tok.s);
    if(n==='void'&&!isRet)throw limit('void here',ty.tok.s);
    if(PRIM[n]||n==='String'||(isRet&&n==='void')||n==='var')return true;
    if(n==='java.lang.String')return true;
    if(/^[a-z]/.test(n)&&n.indexOf('.')<0){diags.push(err('cannot find symbol',ty.tok.s,['  symbol:   class '+n,'  location: class '+curClass]));return false;}
    if(n.indexOf('.')<0&&!/^(Integer|Double|Object|Character|Boolean|Long)$/.test(n)){diags.push(err('cannot find symbol',ty.tok.s,['  symbol:   class '+n,'  location: class '+curClass]));return false;}
    throw limit('the type '+n,ty.tok.s);}
  function blk(ss,sc,ctx){ss.forEach(function(s){st(s,sc,ctx);});}
  function nv(t,e){if(t==='void')throw limit('using a method that returns nothing as a value',tpos(e));return t;}
  function st(s,sc,ctx){
    switch(s.k){
    case 'block':blk(s.body,Object.create(sc),ctx);return;
    case 'empty':case 'break':case 'continue':
      if(s.k==='break'&&!ctx.brk)throw limit(ctx.swx?'break inside a switch expression':'break outside a loop or switch',s.s);
      if(s.k==='continue'&&!ctx.loop)throw limit(ctx.swx?'continue inside a switch expression':'continue outside a loop',s.s);
      return;
    case 'return':
      if(ctx.swx)throw limit('return inside a switch expression',s.s);
      if(s.val){if(M.m.ret.name==='void')throw limit('return with a value in a void method',s.s);var rt=ty(s.val,sc,ctx);
        if(rt&&M.ret&&!assignable(M.ret,s.val,rt))throw limit('returning a '+rt+' from a method that returns '+M.ret,tpos(s.val));}
      else if(M.m.ret.name!=='void')throw limit('return without a value in a method that returns one',s.s);
      return;
    case 'var':declare(s,sc,ctx);return;
    case 'expr':ty(s.e,sc,ctx,true);return;
    case 'if':cond(s.c,sc,ctx);st(s.th,sc,ctx);if(s.el)st(s.el,sc,ctx);return;
    case 'while':cond(s.c,sc,ctx);st(s.body,sc,{loop:true,brk:true,swx:ctx.swx});return;
    case 'do':st(s.body,sc,{loop:true,brk:true,swx:ctx.swx});cond(s.c,sc,ctx);return;
    case 'for':var fs=Object.create(sc),lc={loop:true,brk:true,swx:ctx.swx};if(s.decl)declare(s.decl,fs,ctx);
      s.init.forEach(function(e){ty(e,fs,ctx,true);});if(s.c)cond(s.c,fs,ctx);s.up.forEach(function(e){ty(e,fs,ctx,true);});
      st(s.body,fs,lc);return;
    case 'yield':if(!ctx.swx)throw limit('yield outside a switch expression',s.s);var yt=ty(s.val,sc,ctx,false,ctx.swx.target);arm(ctx.swx,s.val,yt);return;
    case 'switch':var sel=selType(s,sc,ctx),sctx={loop:ctx.loop,brk:true,swx:ctx.swx};labels(s,sel,sc,ctx);
      if(s.arrow)s.cases.forEach(function(c){st(c.body,Object.create(sc),sctx);});
      else{var ss=Object.create(sc);s.cases.forEach(function(c){blk(c.stmts,ss,sctx);});}
      return;}
    throw limit('that statement',s.s);}
  function declare(s,sc,ctx){var dt=normT(s.type.name),okT=true;
    if(dt!=='var')okT=typeOk(s.type);
    var dup=sc[s.name]!==undefined;
    if(dup)diags.push(err('variable '+s.name+' is already defined in method '+M.sig,s.nameTok.s));
    if(dt==='var'){if(!s.init)throw limit('var without a starting value',s.s);dt=ty(s.init,sc,ctx);if(dt)nv(dt,s.init);}
    else{if(!okT)dt=null;if(s.init){var vt=ty(s.init,sc,ctx,false,dt);if(vt&&dt&&skipP(s.init).k!=='swexpr')assignTo(dt,s.init,vt);}}
    var ent={type:dt,name:s.name,fin:s.fin,id:++EID};
    if(s.fin&&s.init&&dt&&(NUM[dt]||dt==='boolean'||dt==='String')){var k=cfold(s.init);if(k)ent.cv=conv(k,dt);}
    s.ent=ent;s.dt=dt;if(!dup)sc[s.name]=ent;}
  function cond(c,sc,ctx){var t=ty(c,sc,ctx);if(t&&t!=='boolean'){nv(t,c);diags.push(err('incompatible types: '+t+' cannot be converted to boolean',tpos(skipP(c))));}}
  /* assignment conversion: identity, widening, or an int constant that fits in a char */
  function assignable(to,ex,from){if(widens(from,to))return true;
    if(to==='char'&&from==='int'){var k=cfold(skipP(ex));if(k&&k.v>=0&&k.v<=65535)return true;}
    return false;}
  function convMsg(from,to){return NUM[from]&&NUM[to]?'possible lossy conversion from '+from+' to '+to:from+' cannot be converted to '+to;}
  function assignTo(to,ex,from){var x=skipP(ex);nv(from,ex);
    if(assignable(to,ex,from))return;
    if(x.k==='cond'&&(from==='String'||to==='String'))throw limit('a ? : whose result type does not match the variable',tpos(x));
    diags.push(err('incompatible types: '+convMsg(from,to),tpos(x)));}
  function arm(rec,ex,t){if(!t){rec.bad=true;return;}nv(t,ex);rec.types.push(t);
    if(rec.target&&!assignable(rec.target,ex,t)){var x=skipP(ex);
      if(x.k==='cond'||x.k==='swexpr')throw limit('a ? : or switch inside a switch result',tpos(x));
      diags.push(err('incompatible types: bad type in switch expression',tpos(x),['    '+convMsg(t,rec.target)]));}}
  function selType(s,sc,ctx){var t=ty(s.sel,sc,ctx);if(t&&t!=='int'&&t!=='char'&&t!=='String'){nv(t,s.sel);throw limit('a switch on a '+t+' value',tpos(s.sel));}return t;}
  function labels(s,sel,sc,ctx){var seen={},defs=0;
    s.cases.forEach(function(c){if(c.def&&++defs>1)throw limit('two default labels',c.s);
      c.labels.forEach(function(le){var lt=ty(le,sc,ctx);if(!lt||!sel)return;var k=cfold(le);
        if(!k)throw limit('a case label that is not a constant',tpos(le));
        if(sel==='String'?lt!=='String':!(lt==='int'||lt==='char')||(sel==='char'&&lt==='int'&&!(k.v>=0&&k.v<=65535)))throw limit('a '+lt+' case label in a switch on '+sel,tpos(le));
        var cv=conv(k,sel),key=(sel==='String'?'s':'n')+cv.v;if(seen[key])throw limit('two case labels with the same value',tpos(le));seen[key]=1;le.cv=cv;});});
    s.hasDef=defs>0;}
  function ty(e,sc,ctx,asStmt,target){var r=ty0(e,sc,ctx,asStmt,target);e.ty=r;return r;}
  function ty0(e,sc,ctx,asStmt,target){var a,b,t;
    switch(e.k){
    case 'lit':return e.type;
    case 'paren':return ty(e.e,sc,ctx,false,target);
    case 'field':return CONSTS[e.name].t;
    case 'name':var v=sc[e.name];
      if(!v){diags.push(err('cannot find symbol',e.s,['  symbol:   variable '+e.name,'  location: class '+curClass]));return null;}
      if(v.type==='array')throw limit('using the args array',e.s);
      e.ref=v;return v.type;
    case 'unary':t=ty(e.e,sc,ctx);if(!t)return null;nv(t,e.e);
      if(e.op==='!'){if(t!=='boolean'){diags.push(err('bad operand type '+t+" for unary operator '!'",e.pos));return null;}return 'boolean';}
      if(!NUM[t]){diags.push(err('bad operand type '+t+" for unary operator '"+e.op+"'",e.pos));return null;}
      return unp(t);
    case 'inc':t=ty(e.e,sc,ctx);if(!t)return null;
      if(!NUM[t]){diags.push(err('bad operand type '+t+" for unary operator '"+e.op+"'",e.pos));return null;}
      if(e.e.ref.fin||e.e.ref.param)throw limit(e.e.ref.fin?'changing a final variable':'changing a parameter',e.pos);
      return t;
    case 'cast':t=ty(e.e,sc,ctx);if(!t)return null;nv(t,e.e);
      if(NUM[t])return e.to;
      diags.push(err('incompatible types: '+t+' cannot be converted to '+e.to,tpos(e.e)));return null;
    case 'bin':a=ty(e.l,sc,ctx);b=ty(e.r,sc,ctx);if(!a||!b)return null;nv(a,e.l);nv(b,e.r);
      var op=e.op;
      if(op==='+'&&(a==='String'||b==='String'))return 'String';
      if(op==='&&'||op==='||'){if(a==='boolean'&&b==='boolean')return 'boolean';return bad();}
      if(op==='=='||op==='!='){
        if(a==='String'||b==='String')throw limit('comparing text with ==; compare with equals',e.pos);
        if((NUM[a]&&NUM[b])||(a==='boolean'&&b==='boolean'))return 'boolean';
        diags.push(err('incomparable types: '+a+' and '+b,e.pos));return null;}
      if(NUM[a]&&NUM[b])return REL[op]?'boolean':bnp(a,b);
      return bad();
    case 'cond':cond(e.c,sc,ctx);a=ty(e.a,sc,ctx);b=ty(e.b,sc,ctx);if(!a||!b)return null;nv(a,e.a);nv(b,e.b);
      if(a===b)return a;
      if(NUM[a]&&NUM[b]){if(a==='char'&&b==='int'&&charConst(e.b))return 'char';if(b==='char'&&a==='int'&&charConst(e.a))return 'char';return bnp(a,b);}
      throw limit('a ? : whose two results have different types',e.pos);
    case 'assign':return assignT(e,sc,ctx);
    case 'call':return callT(e,sc,ctx,asStmt);
    case 'mcall':t=ty(e.target,sc,ctx);var ats=e.args.map(function(x){return ty(x,sc,ctx);});
      if(!t||ats.some(function(x){return !x;}))return null;nv(t,e.target);
      if(t!=='String')throw limit('methods called on a '+t+' value',e.dot.s);
      return strM(e,ats);
    case 'swexpr':return swexT(e,sc,ctx,target);}
    throw limit('that expression',e.s);
    function bad(){diags.push(err("bad operand types for binary operator '"+e.op+"'",e.pos,['  first type:  '+a,'  second type: '+b]));return null;}}
  function charConst(x){var k=cfold(skipP(x));return !!k&&k.t==='int'&&k.v>=0&&k.v<=65535;}
  function assignT(e,sc,ctx){var tt=ty(e.target,sc,ctx);var ref=e.target.ref;
    if(ref&&(ref.fin||ref.param))throw limit(ref.fin?'assigning to a final variable':'assigning to a parameter',e.pos);
    var vt=ty(e.val,sc,ctx,false,e.op==='='?tt:null);
    if(!tt||!vt)return tt;
    if(e.op==='='){if(skipP(e.val).k!=='swexpr')assignTo(tt,e.val,vt);return tt;}
    nv(vt,e.val);var bop=e.op.charAt(0);
    if(bop==='+'&&(tt==='String'||vt==='String')){if(tt!=='String')diags.push(err('incompatible types: String cannot be converted to '+tt,tpos(skipP(e.val))));return tt;}
    if(NUM[tt]&&NUM[vt])return tt;
    diags.push(err("bad operand types for binary operator '"+bop+"'",e.pos,['  first type:  '+tt,'  second type: '+vt]));return tt;}
  function swexT(e,sc,ctx,target){var sel=selType(e,sc,ctx);labels(e,sel,sc,ctx);
    var rec={target:target||null,types:[],bad:false},actx={loop:false,brk:false,swx:rec};
    e.cases.forEach(function(c){
      if(c.val){var at=ty(c.val,sc,ctx,false,rec.target);arm(rec,c.val,at);}
      else st(c.body,Object.create(sc),actx);});
    if(rec.target)return rec.target;
    if(rec.bad||!rec.types.length)return null;
    for(var k=1;k<rec.types.length;k++){if(rec.types[k]!==rec.types[0])throw limit('a switch expression whose results have different types; give it a variable of one type',e.s);}
    return rec.types[0];}
  /* String methods; anything else is a limit */
  function strM(e,ats){var n=e.name,k=ats.length,a0=ats[0],a1=ats[1];
    function bad(){throw limit('that use of .'+n+'(...)',e.pos);}
    function isInt(x){return x==='int'||x==='char';}
    switch(n){
    case 'length':if(k)bad();return 'int';
    case 'charAt':if(k!==1||!isInt(a0))bad();return 'char';
    case 'substring':if(!(k===1&&isInt(a0))&&!(k===2&&isInt(a0)&&isInt(a1)))bad();return 'String';
    case 'indexOf':if(!(k===1||(k===2&&isInt(a1)))||!(a0==='String'||isInt(a0)))bad();return 'int';
    case 'lastIndexOf':if(k!==1||!(a0==='String'||isInt(a0)))bad();return 'int';
    case 'toUpperCase':case 'toLowerCase':case 'strip':case 'trim':if(k)bad();return 'String';
    case 'isEmpty':case 'isBlank':if(k)bad();return 'boolean';
    case 'equals':if(k!==1)bad();nv(a0,e.args[0]);return 'boolean';
    case 'equalsIgnoreCase':case 'contains':case 'startsWith':case 'endsWith':if(k!==1||a0!=='String')bad();return 'boolean';
    case 'replace':if(k!==2||!((a0==='char'&&a1==='char')||(a0==='String'&&a1==='String')))bad();return 'String';
    case 'repeat':if(k!==1||!isInt(a0))bad();return 'String';
    case 'concat':if(k!==1||a0!=='String')bad();return 'String';
    case 'compareTo':if(k!==1||a0!=='String')bad();return 'int';}
    throw limit('the String method '+n,e.nameTok?e.nameTok.s:e.pos);}
  /* System.out.println / print, IO.println / print (java.lang.IO, Java 25), Math.max/min/abs, String.valueOf */
  function callT(e,sc,ctx,asStmt){var ps=e.parts,names=ps.map(function(q){return q.v;}),cn=curClass;
    /* a print call's argument may itself be a print call: javac then reports 'void' type not allowed here */
    var printy=(names.length===3&&names[0]==='System'&&names[1]==='out'&&/^print(ln)?$/.test(names[2]))||(names.length===2&&names[0]==='IO'&&/^print(ln)?$/.test(names[1]));
    var tys=e.args.map(function(a){return ty(a,sc,ctx,printy?'arg':false);});if(tys.some(function(x){return x===null;}))return null;
    var sig=function(mn){return mn+'('+tys.join(',')+')';};
    if(ps.length===1){var target=findMethod(names[0],e.args.length);
      if(target)throw limit('calling your own methods',e.s);
      diags.push(err('cannot find symbol',e.s,['  symbol:   method '+sig(names[0]),'  location: class '+cn]));return null;}
    var first=names[0],v=sc[first];
    if(v){if(ps.length!==2)throw limit('methods called on a variable',e.s);
      if(v.type==='array')throw limit('using the args array',e.s);
      e.recv={k:'name',name:first,tok:ps[0],s:ps[0].s,ref:v,ty:v.type};
      if(!v.type)return null;
      if(v.type!=='String')throw limit('methods called on a '+v.type+' value',ps[1].dot.s);
      tys.forEach(function(x,i){nv(x,e.args[i]);});
      return strM({name:names[1],nameTok:ps[1],pos:e.pos,args:e.args},tys);}
    function voidArg(){for(var i=0;i<tys.length;i++){if(tys[i]==='void'){diags.push(err("'void' type not allowed here",tpos(e.args[i])));return true;}}return false;}
    if(first==='System'){
      if(ps.length===2){diags.push(err('cannot find symbol',ps[1].dot.s,['  symbol:   method '+sig(names[1]),'  location: class System']));return null;}
      if(names[1]==='err')throw limit('System.err; use System.out',ps[1].s);
      if(names[1]==='in')throw limit('reading input',ps[1].s);
      if(names[1]!=='out'){diags.push(err('cannot find symbol',ps[1].dot.s,['  symbol:   variable '+names[1],'  location: class System']));return null;}
      if(ps.length>3)throw limit('that call',e.s);
      var mn=names[2];
      if(mn==='printf'||mn==='format')throw limit(mn+'; use print or println',ps[2].s);
      if(mn==='flush'&&!e.args.length)return 'void';
      if(tys.length===1&&tys[0]==='void'&&(mn==='println'||mn==='print')){voidArg();return null;}
      if(mn!=='println'&&mn!=='print'){diags.push(err('cannot find symbol',ps[2].dot.s,['  symbol:   method '+sig(mn),'  location: variable out of type PrintStream']));return null;}
      if(mn==='print'&&e.args.length===0)throw limit('print() with nothing in the brackets. Real javac rejects it too: put the text to print inside',e.s);
      if(e.args.length>1)throw limit(mn+' with more than one value; join them with +',e.s);
      if(!asStmt)throw limit('using '+mn+' inside an expression',e.s);
      return 'void';}
    if(first==='IO'){if(ps.length!==2)throw limit('that call',e.s);var im=names[1];
      if(im!=='println'&&im!=='print')throw limit('IO.'+im,ps[1].s);
      if(im==='print'&&e.args.length===0)throw limit('print() with nothing in the brackets',e.s);
      if(e.args.length>1)throw limit(im+' with more than one value; join them with +',e.s);
      if(voidArg())return null;
      if(!asStmt)throw limit('using '+im+' inside an expression',e.s);return 'void';}
    if(first==='Math'&&ps.length===2&&/^(max|min|abs)$/.test(names[1])){
      tys.forEach(function(x,i){nv(x,e.args[i]);});
      if(names[1]==='abs'){if(tys.length!==1||!NUM[tys[0]])throw limit('that use of Math.abs',e.pos);return unp(tys[0]);}
      if(tys.length!==2||!NUM[tys[0]]||!NUM[tys[1]])throw limit('that use of Math.'+names[1],e.pos);return bnp(tys[0],tys[1]);}
    if(first==='String'&&ps.length===2&&names[1]==='valueOf'){if(tys.length!==1)throw limit('that use of String.valueOf',e.pos);nv(tys[0],e.args[0]);return 'String';}
    if(/^(Math|String|Integer|Double|Thread|Arrays|Objects|Long|Character|Boolean)$/.test(first))throw limit(first+'.'+names[1]+(ps.length===2?'':'...'),e.s);
    if(ps.length===2){diags.push(err('cannot find symbol',e.s,['  symbol:   variable '+first,'  location: class '+cn]));return null;}
    /* javac reads an unknown lowercase-or-misspelled first name in a.b.c(...) as a package name */
    diags.push(err('package '+first+' does not exist',ps[1].dot.s));return null;}
  function findMethod(n,argc){var hit=null;cls.forEach(function(c){c.methods.forEach(function(m){if(m.name===n)hit=m;});});return hit;}

  /* Reachability (JLS 14.22). javac's own wording is used only for a statement right after break, continue or
     return, and for a switch expression without default; any other unreachable code is a limit. */
  function flowAlive(body,AE){var jumps=[];
    function list(ss){var live=true;
      for(var i=0;i<ss.length;i++){var s=ss[i];
        if(!live){var pv=ss[i-1];
          if(pv&&(pv.k==='break'||pv.k==='continue'||pv.k==='return')&&!(s.k==='empty'&&i+1<ss.length))AE.push(err('unreachable statement',s.k==='var'?s.nameTok.s:s.s));
          else throw limit('code that can never run here (javac reports it as an unreachable statement)',s.s0!==undefined?s.s0:s.s);
          if(ss.dead===undefined)ss.dead=i;}
        live=one(s);s.ccn=live;}
      return live;}
    function target(isLoop){for(var k=jumps.length-1;k>=0;k--){if(!isLoop||jumps[k].loop)return jumps[k];}return null;}
    function one(s){var k,J,r;
      switch(s.k){
      case 'block':return list(s.body);
      case 'var':if(s.init)ex(s.init);return true;
      case 'expr':ex(s.e);return true;
      case 'empty':return true;
      case 'if':ex(s.c);var a=one(s.th),b=s.el?one(s.el):true;return s.el?(a||b):true;
      case 'while':case 'for':
        if(s.k==='for'){if(s.decl&&s.decl.init)ex(s.decl.init);s.init.forEach(ex);}
        if(s.c)ex(s.c);k=s.c?cfold(s.c):{v:true};
        if(k&&k.v===false)throw limit('a loop whose condition is always false (javac reports its body as unreachable)',s.s);
        J={loop:true,brk:false,cont:false};jumps.push(J);one(s.body);jumps.pop();if(s.k==='for')s.up.forEach(ex);
        return !(k&&k.v===true)||J.brk;
      case 'do':J={loop:true,brk:false,cont:false};jumps.push(J);r=one(s.body);jumps.pop();ex(s.c);k=cfold(s.c);s.jump=J.brk||J.cont;
        return (!(k&&k.v===true)&&(r||J.cont))||J.brk;
      case 'break':target(false).brk=true;return false;
      case 'continue':target(true).cont=true;return false;
      case 'return':if(s.val)ex(s.val);return false;
      case 'yield':ex(s.val);return false;
      case 'switch':ex(s.sel);J={loop:false,brk:false};jumps.push(J);var any=false,last=true;
        s.cases.forEach(function(c){if(s.arrow){if(c.body.k==='expr'){ex(c.body.e);any=true;}else if(one(c.body))any=true;}else{last=list(c.stmts);}});
        jumps.pop();
        return s.arrow?(any||J.brk||!s.hasDef):(!s.cases.length||last||J.brk||!s.hasDef);}
      return true;}
    /* switch expressions inside expressions: their blocks, then javac's exhaustiveness error */
    function ex(e){if(!e||typeof e!=='object')return;
      if(e.k==='swexpr'){ex(e.sel);var saved=jumps;jumps=[];
        e.cases.forEach(function(c){if(c.val)ex(c.val);else if(one(c.body))throw limit('a case block in a switch expression that can end without yield',c.body.s);});
        jumps=saved;if(!e.hasDef)AE.push(err('the switch expression does not cover all possible input values',e.s));return;}
      ['l','r','e','c','a','b','val','target','recv'].forEach(function(k){if(e[k]&&typeof e[k]==='object'&&e[k].k)ex(e[k]);});
      if(e.args)e.args.forEach(ex);}
    return list(body);}

  /* Definite assignment (JLS 16), kept simple: MUST holds what is surely assigned on every path (an under-estimate),
     POSS what any earlier code assigns. A use outside MUST with no assignment before it is javac's error; any other
     use outside MUST is a limit. Code after a jump is skipped, as javac treats it as assigned. */
  function flowDA(m,DE){var POSS={};
    function cp(S){var o={};for(var k in S)o[k]=1;return o;}
    function meet(A,B){var o={};for(var k in A){if(B[k])o[k]=1;}return o;}
    function use(n,S){var v=n.ref;if(!v||v.param||S[v.id])return;
      if(!POSS[v.id]){DE.push(err('variable '+v.name+' might not have been initialized',n.s));S[v.id]=1;return;}
      throw limit('a variable that may not have a value yet on every path to here; give it a starting value where you declare it',n.s);}
    function def(v,S){if(!v)return;S[v.id]=1;POSS[v.id]=1;}
    function list(ss,S){for(var i=0;i<ss.length;i++){if(ss.dead!==undefined&&i>=ss.dead)break;S=one(ss[i],S);if(ss[i].ccn===false)break;}return S;}
    function one(s,S){var A,B;
      switch(s.k){
      case 'block':return list(s.body,cp(S));
      case 'var':if(s.init){S=x(s.init,S);def(s.ent,S);}return S;
      case 'expr':return x(s.e,S);
      case 'if':S=x(s.c,S);A=one(s.th,cp(S));B=s.el?one(s.el,cp(S)):S;
        if(!s.el)return S;if(s.th.ccn===false)return B;if(s.el.ccn===false)return A;return meet(A,B);
      case 'while':S=x(s.c,S);one(s.body,cp(S));return S;
      case 'for':if(s.decl&&s.decl.init){S=x(s.decl.init,S);def(s.decl.ent,S);}s.init.forEach(function(e){S=x(e,S);});
        if(s.c)S=x(s.c,S);A=one(s.body,cp(S));s.up.forEach(function(e){x(e,cp(S));});return S;
      case 'do':if(s.jump){one(s.body,cp(S));x(s.c,cp(S));return S;}A=one(s.body,cp(S));return x(s.c,A);
      case 'return':case 'yield':if(s.val)S=x(s.val,S);return S;
      case 'switch':S=x(s.sel,S);s.cases.forEach(function(c){if(s.arrow)one(c.body,cp(S));else list(c.stmts,cp(S));});return S;}
      return S;}
    function x(e,S){
      switch(e.k){
      case 'name':use(e,S);return S;
      case 'assign':if(e.op==='='){S=x(e.val,S);def(e.target.ref,S);return S;}use(e.target,S);return x(e.val,S);
      case 'inc':use(e.e,S);return S;
      case 'bin':S=x(e.l,S);if(e.op==='&&'||e.op==='||'){x(e.r,cp(S));return S;}return x(e.r,S);
      case 'cond':S=x(e.c,S);var A=x(e.a,cp(S)),B=x(e.b,cp(S));return meet(A,B);
      case 'unary':case 'cast':case 'paren':return x(e.e,S);
      case 'call':if(e.recv)use(e.recv,S);e.args.forEach(function(a){S=x(a,S);});return S;
      case 'mcall':S=x(e.target,S);e.args.forEach(function(a){S=x(a,S);});return S;
      case 'swexpr':S=x(e.sel,S);e.cases.forEach(function(c){if(c.val)x(c.val,cp(S));else one(c.body,cp(S));});return S;}
      return S;}
    var S={};list(m.body,S);}
}

/* Constant expressions (JLS 15.29), for char narrowing, case labels and loop conditions */
function cfold(e){var a,b;
  switch(e.k){
  case 'lit':return {t:e.type,v:e.val};
  case 'field':return CONSTS[e.name];
  case 'paren':return cfold(e.e);
  case 'name':return e.ref&&e.ref.cv?e.ref.cv:null;
  case 'cast':a=cfold(e.e);return a?conv(a,e.to):null;
  case 'unary':a=cfold(e.e);if(!a)return null;return unop(e.op,a);
  case 'cond':a=cfold(e.c);if(!a)return null;var x=cfold(e.a),y=cfold(e.b);if(!x||!y)return null;return conv(a.v?x:y,e.ty);
  case 'bin':a=cfold(e.l);b=cfold(e.r);if(!a||!b)return null;
    if((e.op==='/'||e.op==='%')&&NUM[a.t]&&NUM[b.t]&&bnp(a.t,b.t)!=='double'&&numv(b,bnp(a.t,b.t))==0)return null;
    return binop(e.op,a,b,0);}
  return null;}

/* Values: {t, v}. int, char: number; long: BigInt; double: number; boolean; String */
function numv(x,T){if(T==='long')return x.t==='long'?x.v:BigInt(x.v);if(T==='double')return x.t==='long'?Number(x.v):x.v;return x.v;}
function d2i(d){if(d!==d)return 0;if(d>=2147483647)return 2147483647;if(d<=-2147483648)return -2147483648;return Math.trunc(d)|0;}
function d2l(d){if(d!==d)return BigInt(0);if(d>=9223372036854775807)return LMAX;if(d<=-9223372036854775808)return LMIN;return BigInt(Math.trunc(d));}
/* casting conversion between the numeric types; other types pass through */
function conv(x,to){var f=x.t;if(!to||f===to||!NUM[f]||!NUM[to])return x;
  if(to==='double')return {t:to,v:f==='long'?Number(x.v):x.v};
  if(to==='long')return {t:to,v:f==='double'?d2l(x.v):BigInt(x.v)};
  if(to==='int')return {t:to,v:f==='double'?d2i(x.v):f==='long'?Number(BigInt.asIntN(32,x.v)):x.v|0};
  return {t:to,v:f==='double'?d2i(x.v)&0xFFFF:f==='long'?Number(BigInt.asUintN(16,x.v)):x.v&0xFFFF};}
function JX(name,msg,internal){this.name=name;this.msg=msg;this.internal=internal;}
function unop(op,a){if(op==='!')return {t:'boolean',v:!a.v};var T=unp(a.t);
  if(op==='+')return {t:T,v:a.v};
  if(T==='double')return {t:T,v:-a.v};if(T==='long')return {t:T,v:BigInt.asIntN(64,-a.v)};return {t:T,v:(0-a.v)|0};}
function binop(op,a,b){
  if(op==='+'&&(a.t==='String'||b.t==='String'))return {t:'String',v:jstr(a)+jstr(b)};
  if(op==='&&')return {t:'boolean',v:a.v&&b.v};if(op==='||')return {t:'boolean',v:a.v||b.v};
  if(a.t==='boolean'){return {t:'boolean',v:op==='=='?a.v===b.v:a.v!==b.v};}
  var T=bnp(a.t,b.t),x=numv(a,T),y=numv(b,T),v;
  if(op==='=='||op==='!='||REL[op]){
    v=op==='=='?x==y:op==='!='?x!=y:op==='<'?x<y:op==='>'?x>y:op==='<='?x<=y:x>=y;return {t:'boolean',v:v};}
  if(T==='double'){v=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x%y;return {t:T,v:v};}
  if((op==='/'||op==='%')&&y==0)throw new JX('ArithmeticException','/ by zero',false);
  if(T==='long'){v=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x%y;return {t:T,v:BigInt.asIntN(64,v)};}
  v=op==='+'?(x+y)|0:op==='-'?(x-y)|0:op==='*'?Math.imul(x,y):op==='/'?Math.trunc(x/y)|0:(x%y)|0;return {t:T,v:v};}
/* Double.toString (JDK 19 and later: the shortest digits that read back as the same double) */
function jdbl(d){if(d!==d)return 'NaN';if(d===Infinity)return 'Infinity';if(d===-Infinity)return '-Infinity';
  if(d===0)return 1/d<0?'-0.0':'0.0';
  var a=Math.abs(d),sg=d<0?'-':'';
  if(a<2.2250738585072014e-308)throw limit('printing a double this close to zero',0);
  var m=/^(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(a.toExponential()),dg=m[1]+(m[2]||''),ex=+m[3];
  if(a>=1e-3&&a<1e7){
    if(ex>=0){var ip=dg.length>ex+1?dg.slice(0,ex+1):dg+rep('0',ex+1-dg.length),fp=dg.slice(ex+1);return sg+ip+'.'+(fp||'0');}
    return sg+'0.'+rep('0',-ex-1)+dg;}
  return sg+dg.charAt(0)+'.'+(dg.slice(1)||'0')+'E'+ex;}
function jstr(x){switch(x.t){case 'String':return x.v;case 'char':return String.fromCharCode(x.v);case 'double':return jdbl(x.v);
  case 'boolean':return x.v?'true':'false';case 'long':return x.v.toString();default:return String(x.v);}}
function strip(s,ws){var b=0,e=s.length;while(b<e&&ws(s.charAt(b)))b++;while(e>b&&ws(s.charAt(e-1)))e--;return s.slice(b,e);}
function trimWs(c){return c.charCodeAt(0)<=32;}

/* JDK 25 launch: static main(String[]) or main(), then instance main(String[]) or main(); not private; void. */
function findMain(c){var ok=c.methods.filter(function(m){return m.name==='main'&&m.ret.name==='void'&&m.mods.indexOf('private')<0&&(m.params.length===0||(m.params.length===1&&(m.params[0].type.name==='String'||m.params[0].type.name==='java.lang.String')&&((m.params[0].dims===1&&!m.params[0].varargs)||(m.params[0].dims===0&&m.params[0].varargs))));});
  ok.sort(function(a,b){var sa=a.mods.indexOf('static')>=0?0:2,sb=b.mods.indexOf('static')>=0?0:2;return (sa+(a.params.length?0:1))-(sb+(b.params.length?0:1));});
  return ok[0]||null;}

/* Runs main. Returns {out, vars, thrown, stopped}. opts.overrides = {name: value} replaces the starting value of the
   first declaration of that local in main (a behaviour probe; the source and its diagnostics stay as written). */
var STEPS=100000,MAXLEN=5000000;
function run(unit,c,m,opts){var out='',steps=0,curLine=1,src=unit.src,starts=[0],OV={};
  for(var q=0;q<src.length;q++){if(src.charAt(q)==='\n')starts.push(q+1);}
  function lineOf(pos){var lo=0,hi=starts.length-1;while(lo<hi){var mid=(lo+hi+1)>>1;if(starts[mid]<=pos)lo=mid;else hi=mid-1;}return lo+1;}
  var ov=(opts&&opts.overrides)||{};
  Object.keys(ov).forEach(function(n){var d=firstDecl(m.body,n);if(!d)throw new Error('override: main declares no local named '+n);OV[d.id]=ovValue(n,ov[n],d.dt);});
  function rlimit(msg,pos){return limit(msg,pos);}
  function big(s,pos){if(s.length>MAXLEN)throw rlimit('text longer than 5,000,000 characters',pos);return s;}
  function S(v){return {t:'String',v:v};}function I(v){return {t:'int',v:v};}function B(v){return {t:'boolean',v:v};}
  var VOID={t:'void'},BRK={k:'break'},CNT={k:'continue'},RET={k:'ret'};
  function ev(e,sc){var a,b,r;
    switch(e.k){
    case 'lit':return {t:e.type,v:e.val};
    case 'field':return CONSTS[e.name];
    case 'paren':return ev(e.e,sc);
    case 'name':r=sc[e.name];return {t:r.t,v:r.v};
    case 'unary':return unop(e.op,ev(e.e,sc));
    case 'cast':return conv(ev(e.e,sc),e.to);
    case 'inc':r=sc[e.e.name];var old={t:r.t,v:r.v};r.v=conv(binop(e.op==='++'?'+':'-',old,{t:'int',v:1}),r.t).v;return e.pre?{t:r.t,v:r.v}:old;
    case 'bin':
      if(e.op==='&&'){return ev(e.l,sc).v?B(!!ev(e.r,sc).v):B(false);}
      if(e.op==='||'){return ev(e.l,sc).v?B(true):B(!!ev(e.r,sc).v);}
      a=ev(e.l,sc);b=ev(e.r,sc);r=binop(e.op,a,b);if(r.t==='String')big(r.v,e.pos);return r;
    case 'cond':return conv(ev(e.c,sc).v?ev(e.a,sc):ev(e.b,sc),e.ty);
    case 'assign':r=sc[e.target.name];
      if(e.op==='='){a=ev(e.val,sc);r.v=conv(a,r.t).v;return {t:r.t,v:r.v};}
      var cur={t:r.t,v:r.v};a=ev(e.val,sc);
      if(r.t==='String'){r.v=big(cur.v+jstr(a),e.pos);return S(r.v);}
      r.v=conv(binop(e.op.charAt(0),cur,a),r.t).v;return {t:r.t,v:r.v};
    case 'call':return callR(e,sc);
    case 'mcall':a=ev(e.target,sc);var as=e.args.map(function(x){return ev(x,sc);});curLine=lineOf(e.pos);return strR(a.v,e.name,as,e.pos);
    case 'swexpr':var c=pick(e,sc);if(!c)throw rlimit('a switch expression with no matching case',e.s);
      if(c.val)return conv(ev(c.val,sc),e.ty);
      r=exec(c.body,sc);if(!r||r.k!=='yield')throw rlimit('a switch expression case that ends without yield',c.body.s);return conv(r.v,e.ty);}
    throw rlimit('that expression',e.s);}
  function print(s,pos){if(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(s))throw rlimit('printing half of a surrogate pair',pos);out+=s;if(out.length>MAXLEN)throw rlimit('printing more than 5,000,000 characters',pos);}
  function callR(e,sc){var ps=e.parts,first=ps[0].v,last=ps[ps.length-1].v;
    if(e.recv){var rv=ev(e.recv,sc),ra=e.args.map(function(x){return ev(x,sc);});curLine=lineOf(e.pos);return strR(rv.v,last,ra,e.pos);}
    var as=e.args.map(function(x){return ev(x,sc);});curLine=lineOf(e.pos);
    if(first==='System'||first==='IO'){if(last==='flush')return VOID;if(as.length)print(jstr(as[0]),e.pos);if(last==='println')print('\n',e.pos);return VOID;}
    if(first==='String')return S(big(jstr(as[0]),e.pos));
    if(last==='abs'){var x=as[0],T=unp(x.t);if(T==='double')return {t:T,v:Math.abs(x.v)};if(T==='long')return {t:T,v:x.v<0?BigInt.asIntN(64,-x.v):x.v};return I(x.v<0?(0-x.v)|0:x.v);}
    var T2=bnp(as[0].t,as[1].t),p0=numv(as[0],T2),p1=numv(as[1],T2);
    if(T2==='double')return {t:T2,v:last==='max'?Math.max(p0,p1):Math.min(p0,p1)};
    return {t:T2,v:last==='max'?(p0>p1?p0:p1):(p0<p1?p0:p1)};}
  function sioobe(msg){return new JX('StringIndexOutOfBoundsException',msg,true);}
  function ascii(s,what,pos){if(/[^\x00-\x7F]/.test(s))throw rlimit(what+' on letters outside plain English (A to Z)',pos);}
  function chOf(a,pos){if(a.t==='String')return a.v;if(a.v<0)return null;if(a.v>0xFFFF)throw rlimit('searching for a character code above 65535',pos);return String.fromCharCode(a.v);}
  function strR(s,n,as,pos){var a=as[0],b=as[1],k,L=s.length;
    switch(n){
    case 'length':return I(L);
    case 'charAt':k=a.v;if(k<0||k>=L)throw sioobe('Index '+k+' out of bounds for length '+L);return {t:'char',v:s.charCodeAt(k)};
    case 'substring':var bg=a.v,en=b?b.v:L;if(bg<0||en>L||bg>en)throw sioobe('Range ['+bg+', '+en+') out of bounds for length '+L);return S(s.slice(bg,en));
    case 'indexOf':var nd=chOf(a,pos);if(nd===null)return I(-1);return I(s.indexOf(nd,b?Math.max(0,b.v):0));
    case 'lastIndexOf':var ld=chOf(a,pos);if(ld===null)return I(-1);return I(s.lastIndexOf(ld));
    case 'toUpperCase':ascii(s,'toUpperCase',pos);return S(s.toUpperCase());
    case 'toLowerCase':ascii(s,'toLowerCase',pos);return S(s.toLowerCase());
    case 'strip':return S(strip(s,isWs));
    case 'trim':return S(strip(s,trimWs));
    case 'isEmpty':return B(L===0);
    case 'isBlank':return B(strip(s,isWs)==='');
    case 'equals':return B(a.t==='String'&&a.v===s);
    case 'equalsIgnoreCase':ascii(s+a.v,'equalsIgnoreCase',pos);return B(L===a.v.length&&s.toLowerCase()===a.v.toLowerCase());
    case 'contains':return B(s.indexOf(a.v)>=0);
    case 'startsWith':return B(s.lastIndexOf(a.v,0)===0);
    case 'endsWith':return B(a.v.length<=L&&s.slice(L-a.v.length)===a.v);
    case 'replace':var f=jstr(a),r=jstr(b);
      if(f===''){var o=r;for(k=0;k<L;k++)o+=s.charAt(k)+r;return S(big(o,pos));}
      return S(big(s.split(f).join(r),pos));
    case 'repeat':if(a.v<0)throw new JX('IllegalArgumentException','count is negative: '+a.v,true);if(L*a.v>MAXLEN)throw rlimit('text longer than 5,000,000 characters',pos);return S(rep(s,a.v));
    case 'concat':return S(big(s+a.v,pos));
    case 'compareTo':var o2=a.v,lim=Math.min(L,o2.length);for(k=0;k<lim;k++){if(s.charCodeAt(k)!==o2.charCodeAt(k))return I(s.charCodeAt(k)-o2.charCodeAt(k));}return I(L-o2.length);}
    throw rlimit('the String method '+n,pos);}
  function pick(s,sc){var v=ev(s.sel,sc),def=null;
    for(var i=0;i<s.cases.length;i++){var c=s.cases[i];if(c.def)def=c;
      for(var j=0;j<c.labels.length;j++){if(c.labels[j].cv.v===v.v)return c;}}
    return def;}
  function tick(s){if(++steps>STEPS)throw {stop:true};curLine=lineOf(s.s);}
  function list(ss,sc){for(var i=0;i<ss.length;i++){var r=exec(ss[i],sc);if(r)return r;}}
  function loopBody(body,sc){var r=exec(body,sc);if(!r||r===CNT)return null;return r;}
  function exec(s,sc){var r,c;tick(s);
    switch(s.k){
    case 'block':return list(s.body,Object.create(sc));
    case 'empty':return;
    case 'var':var dv=OV.hasOwnProperty(s.id)?OV[s.id]:s.init?conv(ev(s.init,sc),s.dt):null;sc[s.name]={t:s.dt,v:dv?dv.v:undefined};return;
    case 'expr':ev(s.e,sc);return;
    case 'if':if(ev(s.c,sc).v)return exec(s.th,sc);if(s.el)return exec(s.el,sc);return;
    case 'while':for(;;){curLine=lineOf(tpos(s.c));if(!ev(s.c,sc).v)return;r=loopBody(s.body,sc);if(r===BRK)return;if(r)return r;}
    case 'do':for(;;){r=loopBody(s.body,sc);if(r===BRK)return;if(r)return r;curLine=lineOf(tpos(s.c));if(!ev(s.c,sc).v)return;}
    case 'for':var fs=Object.create(sc);if(s.decl)exec(s.decl,fs);s.init.forEach(function(e){ev(e,fs);});
      for(;;){if(s.c){curLine=lineOf(tpos(s.c));if(!ev(s.c,fs).v)return;}r=loopBody(s.body,fs);if(r===BRK)return;if(r)return r;
        s.up.forEach(function(e){curLine=lineOf(e.s);ev(e,fs);});}
    case 'break':return BRK;
    case 'continue':return CNT;
    case 'return':return RET;
    case 'yield':return {k:'yield',v:ev(s.val,sc)};
    case 'switch':c=pick(s,sc);if(!c)return;
      if(s.arrow){r=exec(c.body,Object.create(sc));return r===BRK?undefined:r;}
      var ss=Object.create(sc);for(var i=s.cases.indexOf(c);i<s.cases.length;i++){r=list(s.cases[i].stmts,ss);if(r)return r===BRK?undefined:r;}
      return;}
    throw rlimit('that statement',s.s);}
  var root=Object.create(null),top=Object.create(root),res={out:'',vars:{}};
  try{list(m.body,top);}
  catch(x){if(x instanceof JX){res.thrown={name:x.name,msg:x.msg,internal:x.internal,line:curLine,cls:c.name,file:unit.file||c.name+'.java'};}
    else if(x&&x.stop){res.stopped=true;}else throw x;}
  res.out=out;
  Object.keys(top).forEach(function(n){var r=top[n];res.vars[n]={type:r.t,value:r.v===undefined?undefined:r.t==='char'?String.fromCharCode(r.v):r.v,text:r.v===undefined?undefined:jstr(r)};});
  return res;}
function firstDecl(ss,n){var hit=null;
  function walk(o){if(hit||!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(walk);return;}
    if(o.k==='var'&&o.name===n&&o.id){hit=o;return;}
    ['body','th','el','decl','cases','stmts','init','val','e','c','a','b','l','r','args','target','sel'].forEach(function(k){if(o[k])walk(o[k]);});}
  walk(ss);return hit;}
function ovValue(n,v,t){function bad(){throw new Error('override: '+n+' needs a value of type '+t);}
  switch(t){
  case 'int':if(typeof v!=='number'||v!==Math.floor(v)||v<-2147483648||v>2147483647)bad();return {t:t,v:v|0};
  case 'long':var b;try{b=BigInt(v);}catch(e){bad();}if(b<LMIN||b>LMAX)bad();return {t:t,v:b};
  case 'double':if(typeof v!=='number')bad();return {t:t,v:v};
  case 'boolean':if(typeof v!=='boolean')bad();return {t:t,v:v};
  case 'char':if(typeof v==='string'&&v.length===1)return {t:t,v:v.charCodeAt(0)};if(typeof v==='number'&&v>=0&&v<=65535&&v===Math.floor(v))return {t:t,v:v};bad();break;
  case 'String':if(typeof v!=='string')bad();return {t:t,v:v};}
  bad();}

/* Formats diagnostics the way javac prints them: File.java:LINE: error: MSG, the source line, a caret, extras. */
function lineCol(src,pos){var before=src.slice(0,pos),line=before.split('\n').length,col=pos-(before.lastIndexOf('\n')+1);return {line:line,col:col};}
/* partial: the practice compiler stopped before the end of the file, so javac may report more errors after these.
   It then prints no "N errors" line rather than a count it does not know. */
function format(file,src,diags,partial){var lines=src.split('\n'),out=[];
  diags.forEach(function(d){var lc=lineCol(src,d.pos),text=lines[lc.line-1]||'';
    out.push(file+':'+lc.line+': error: '+d.msg);out.push(text.replace(/\r$/,''));out.push(text.slice(0,lc.col).replace(/[^\t]/g,' ')+'^');d.extra.forEach(function(x){out.push(x);});});
  if(!partial)out.push(diags.length+' error'+(diags.length===1?'':'s'));return out;}

/* compile(src, file): {ok, diags, partial, limit, unit}. Parse errors stop javac before it checks names, as here.
   A lexer error, or a parse error thrown before the end of the file, stops this reader early: partial is set. */
function compile(src,file){
  try{var unit=parse(src);}catch(d){if(!(d instanceof Diag))throw d;
    if(d.kind==='limit')return {ok:false,limit:d};
    var whole=PENDING.indexOf(d)===0,all=whole?[d].concat(d.more||[]):PENDING.concat([d]).concat(d.more||[]);
    return {ok:false,diags:all,parse:true,partial:!whole&&d.msg!=='reached end of file while parsing'};}
  var ds;try{ds=check(unit,file);}catch(d2){if(!(d2 instanceof Diag))throw d2;if(d2.kind==='limit')return {ok:false,limit:d2,unit:unit};ds=[d2];}
  if(ds.length)return {ok:false,diags:ds,unit:unit};
  return {ok:true,unit:unit};}
function classNamed(unit,n){return unit.classes.filter(function(c){return c.name===n;})[0]||null;}
/* launch(unit, className, sourceMode, opts): {ok, out, vars, thrown, stopped} or {ok:false, lines} with the launcher's own wording */
function launch(unit,name,sourceMode,opts){
  var c=sourceMode?unit.classes[0]:classNamed(unit,name);
  if(!c){if(sourceMode)return {ok:false,lines:['error: no class declared in source file']};return {ok:false,lines:['Error: Could not find or load main class '+name,'Caused by: java.lang.ClassNotFoundException: '+name]};}
  var m=findMain(c);
  if(!m){if(sourceMode)return {ok:false,lines:["error: can't find main(String[]) or main() method in class: "+c.name],nomain:true};
    return {ok:false,nomain:true,lines:['Error: Main method not found in class '+c.name+', please define the main method as:','   public static void main(String[] args)','or a JavaFX application class must extend javafx.application.Application']};}
  try{var r=run(unit,c,m,opts);return {ok:true,out:r.out,cls:c.name,vars:r.vars,thrown:r.thrown,stopped:r.stopped};}catch(d){if(d instanceof Diag)return {ok:false,limit:d};throw d;}}

/* A tiny shell for the practice terminal and the Run buttons: javac, java and ls on the page's files.
   fs = {files: {'Hello.java': text}, classes: {Hello: {unit, src}}}; opts.overrides as in run.
   Returns {lines: [[kind, text]], ...facts}: ran, thrown (with exception), stopped, out and vars after a run. */
function shell(line,fs,opts){var L=[],f={};
  function o(k,x){L.push([k,x]);}
  /* program output, then an uncaught exception as java prints it: it continues an unfinished output line */
  function emit(l){var out=l.out||'',x=l.thrown;
    if(x){var cut=out.lastIndexOf('\n'),head=out.slice(0,cut+1),tail=out.slice(cut+1);
      if(head)o('o',head.replace(/\n$/,''));
      o('e',tail+'Exception in thread "main" java.lang.'+x.name+': '+x.msg);o('e','\tat '+x.cls+'.main('+x.file+':'+x.line+')');
      if(x.internal)o('w','(The real stack trace also lists lines inside java.base before this one.)');return;}
    if(out)o('o',out.replace(/\n$/,''));
    if(l.stopped)o('w','Stopped after '+STEPS+' steps: the loop may never end. Real Java would keep running.');}
  function result(l,extra){var r={lines:L,out:l.out,cls:l.cls,vars:l.vars};
    if(l.thrown){r.thrown=true;r.ran=false;r.exception=l.thrown;}else if(l.stopped){r.stopped=true;r.ran=false;}else r.ran=true;
    for(var k in extra)r[k]=extra[k];return r;}
  var w=line.trim().split(/\s+/).filter(Boolean),cmd=w[0]||'';
  if(!cmd)return {lines:L,empty:true};
  if(/[|&;<>$`*?"'\\]/.test(line)){o('w','That symbol is not available in this practice terminal: type one command, such as javac Hello.java.');return {lines:L,unsupported:true};}
  if(cmd==='ls'){if(w.length>1){o('w','ls: options and paths are not available in this practice terminal.');return {lines:L,unsupported:true};}
    var names=Object.keys(fs.files).concat(Object.keys(fs.classes).map(function(c){return c+'.class';})).sort();o('o',names.join('  '));return {lines:L,ls:true};}
  if(cmd==='javac'){
    if(w.length!==2||/^-/.test(w[1])){o('w',w.length<2?'javac needs a file name here, such as javac Hello.java.':'javac options and several files are not available in this practice terminal.');return {lines:L,unsupported:true};}
    var fn=w[1];
    if(!/\.java$/.test(fn)){o('e',"error: Class names, '"+fn+"', are only accepted if annotation processing is explicitly requested");o('e','1 error');return {lines:L,javacClassName:true};}
    if(fs.files[fn]===undefined){o('e','error: file not found: '+fn);o('e','Usage: javac <options> <source files>');o('e','use --help for a list of possible options');return {lines:L,missing:true};}
    var src=fs.files[fn],r=compile(src,fn);
    if(r.limit){o('w','Not supported by this practice compiler: '+r.limit.msg+' (line '+lineCol(src,r.limit.pos).line+').');return {lines:L,limit:r.limit,compile:r};}
    if(!r.ok){format(fn,src,r.diags,r.partial).forEach(function(x){o('e',x);});return {lines:L,compile:r};}
    r.unit.file=fn;
    r.unit.classes.forEach(function(c){fs.classes[c.name]={unit:r.unit,src:src};});
    return {lines:L,compiled:true,compile:r};}
  if(cmd==='java'){
    if(w.length!==2||/^-/.test(w[1])){o('w',w.length<2?'java needs a class or file name here, such as java Hello.':'java options and program arguments are not available in this practice terminal.');return {lines:L,unsupported:true};}
    var a=w[1];
    if(/\.java$/.test(a)){
      if(fs.files[a]===undefined){o('e','Error: Could not find or load main class '+a);o('e','Caused by: java.lang.ClassNotFoundException: '+a);return {lines:L,missing:true};}
      var s2=fs.files[a],r2=compile(s2,null);
      if(r2.limit){o('w','Not supported by this practice compiler: '+r2.limit.msg+' (line '+lineCol(s2,r2.limit.pos).line+').');return {lines:L,limit:r2.limit,compile:r2};}
      if(!r2.ok){format(a,s2,r2.diags,r2.partial).forEach(function(x){o('e',x);});o('e','error: compilation failed');return {lines:L,compile:r2,sourceMode:true};}
      r2.unit.file=a;
      var l2=launch(r2.unit,null,true,opts);
      if(l2.limit){o('w','Not supported by this practice compiler: '+l2.limit.msg+'.');return {lines:L,limit:l2.limit};}
      if(!l2.ok){l2.lines.forEach(function(x){o('e',x);});return {lines:L,launch:l2,sourceMode:true};}
      emit(l2);
      return result(l2,{sourceMode:true});}
    var k=fs.classes[a.replace(/\.class$/,'')];
    if(/\.class$/.test(a)||!k){o('e','Error: Could not find or load main class '+a);o('e','Caused by: java.lang.ClassNotFoundException: '+a);return {lines:L,missing:true,dotClass:/\.class$/.test(a)};}
    var l3=launch(k.unit,a,false,opts);
    if(l3.limit){o('w','Not supported by this practice compiler: '+l3.limit.msg+'.');return {lines:L,limit:l3.limit};}
    if(!l3.ok){l3.lines.forEach(function(x){o('e',x);});return {lines:L,launch:l3};}
    emit(l3);
    return result(l3,{cls:a,stale:fs.files[a+'.java']!==undefined&&fs.files[a+'.java']!==k.src});}
  o('w',cmd+': not available in this practice terminal. It runs javac, java and ls.');return {lines:L,unsupported:true};}
return {compile:compile,launch:launch,format:format,lineCol:lineCol,shell:shell,Diag:Diag};
})();
