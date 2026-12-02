/* Practice compiler: a bounded reader for small Java programs that print. It is not javac. It reproduces javac's
   wording for the errors this topic teaches (checked against a real JDK 25.0.5 run) and reports any other shape as
   not supported here, instead of guessing. */
var MJ=(function(){
'use strict';
var KW={'abstract':1,'assert':1,'boolean':1,'break':1,'byte':1,'case':1,'catch':1,'char':1,'class':1,'const':1,'continue':1,'default':1,'do':1,'double':1,'else':1,'enum':1,'extends':1,'final':1,'finally':1,'float':1,'for':1,'goto':1,'if':1,'implements':1,'import':1,'instanceof':1,'int':1,'interface':1,'long':1,'native':1,'new':1,'package':1,'private':1,'protected':1,'public':1,'return':1,'short':1,'static':1,'strictfp':1,'super':1,'switch':1,'synchronized':1,'this':1,'throw':1,'throws':1,'transient':1,'try':1,'void':1,'volatile':1,'while':1,'true':1,'false':1,'null':1};
var PRIM={'int':'int','double':'double','char':'char','boolean':'boolean','long':'long','float':'float','short':'short','byte':'byte'};
function Diag(kind,msg,pos,extra){this.kind=kind;this.msg=msg;this.pos=pos;this.extra=extra||[];}
/* kind: 'error' = javac rejects it, with javac's own wording; 'limit' = outside what this practice compiler reads */
function limit(msg,pos){return new Diag('limit',msg,pos);}
function err(msg,pos,extra){return new Diag('error',msg,pos,extra);}

function lex(src){var t=[],i=0,n=src.length;
  function push(k,v,s){t.push({k:k,v:v,s:s,e:i});}
  while(i<n){var c=src.charAt(i),s=i;
    if(/\s/.test(c)){i++;continue;}
    if(c==='/'&&src.charAt(i+1)==='/'){while(i<n&&src.charAt(i)!=='\n')i++;continue;}
    if(c==='/'&&src.charAt(i+1)==='*'){var j=src.indexOf('*/',i+2);if(j<0)throw err('unclosed comment',i);i=j+2;continue;}
    if(c==='"'){
      if(src.substr(i,3)==='"""')throw limit('text blocks ("""), so write each line in its own pair of quotes',i);
      var v='';i++;
      for(;;){if(i>=n||src.charAt(i)==='\n')throw err('unclosed string literal',s);
        var d=src.charAt(i);if(d==='"'){i++;break;}
        if(d==='\\'){var x=src.charAt(i+1),m={'n':'\n','t':'\t','"':'"',"'":"'",'\\':'\\','r':'\r','b':'\b','f':'\f','s':' '}[x];
          if(m===undefined)throw limit('the escape \\'+x+' in a string',i);v+=m;i+=2;continue;}
        v+=d;i++;}
      push('str',v,s);continue;}
    if(c==="'"){var cv;i++;
      if(src.charAt(i)==='\\'){var y=src.charAt(i+1),mm={'n':'\n','t':'\t','"':'"',"'":"'",'\\':'\\'}[y];if(mm===undefined)throw limit('that character escape',i);cv=mm;i+=2;}
      else{cv=src.charAt(i);i++;}
      if(src.charAt(i)!=="'")throw limit('that character literal',s);i++;push('chr',cv,s);continue;}
    if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(src.charAt(i+1)))){var num=/^(?:\d[\d_]*)?(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?[a-zA-Z]*/.exec(src.slice(i))[0];i+=num.length;
      if(/^\d+$/.test(num)){push('int',num,s);}else if(/^(\d+\.\d*|\.\d+|\d+\.)$/.test(num)){push('dbl',num,s);}else{throw limit('the number '+num,s);}continue;}
    if(/[A-Za-z_$]/.test(c)){var w=/^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i))[0];i+=w.length;push(KW[w]?'kw':'id',w,s);continue;}
    if(src.substr(i,3)==='...'){i+=3;push('op','...',s);continue;}
    var two=src.substr(i,2);if(['++','--','+=','-=','==','!=','<=','>=','&&','||','->','::'].indexOf(two)>=0){i+=2;push('op',two,s);continue;}
    if('{}()[];,.=+-*/%<>!?:&|^~@'.indexOf(c)>=0){i++;push('op',c,s);continue;}
    throw limit('the character '+c,i);}
  t.push({k:'eof',v:'',s:n,e:n});return t;}

/* Parser. Statements are kept small: local variables, print calls, method calls and return. */
var PENDING=[];
function parse(src){
  PENDING=[];var t=lex(src),p=0;
  /* a missing ; is recorded and parsing goes on, as javac does, so two missing semicolons give two errors */
  function semi(){if(is(';')){p++;return;}if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());PENDING.push(err("';' expected",prevEnd()));}
  function pk(o){return t[p+(o||0)];}
  function is(v,o){var x=pk(o);return x.v===v&&(x.k==='op'||x.k==='kw');}
  function prevEnd(){return p>0?t[p-1].e:0;}
  /* javac reports a missing token just after the previous token, on that token's line */
  function expect(v){if(is(v)){return t[p++];}
    if(pk().k==='eof'&&(v==='}'||v===';'||v===')'))throw err('reached end of file while parsing',prevEnd());
    throw err("'"+v+"' expected",prevEnd());}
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
  function block(){expect('{');var ss=[];while(!is('}')){if(pk().k==='eof')throw err('reached end of file while parsing',prevEnd());ss.push(stmt());}p++;return ss;}
  function stmt(){var x=pk();
    if(is('{'))return {k:'block',body:block(),s:x.s};
    if(is(';')){p++;return {k:'empty',s:x.s};}
    if(is('return')){p++;var rv=null;if(!is(';'))rv=expr();semi();return {k:'return',val:rv,s:x.s};}
    if(x.k==='kw'&&['if','for','while','do','switch','try','throw','break','continue','synchronized','class'].indexOf(x.v)>=0)throw limit(x.v+' statements',x.s);
    if(is('final')){p++;x=pk();}
    /* local variable: Type name [= expr] ; */
    var save=p;
    if((x.k==='kw'&&PRIM[x.v])||(x.k==='id'&&(pk(1).k==='id'||(is('[',1)&&is(']',2))||(is('.',1)&&pk(2).k==='id'&&pk(3).k==='id')))){
      var ty=type(),nm=ident();
      if(ty.dims)throw limit('arrays',ty.tok.s);
      var init=null;if(is('=')){p++;init=expr();}
      if(is(','))throw limit('several variables in one statement',pk().s);
      semi();return {k:'var',type:ty,name:nm.v,nameTok:nm,init:init,s:x.s};}
    p=save;
    var e=expr();
    if(is('=')||is('+=')||is('-=')){if(e.k!=='name')throw limit('that assignment',pk().s);var op=t[p++].v,rhs=expr();semi();return {k:'assign',name:e,op:op,val:rhs,s:x.s};}
    if(is('++')||is('--'))throw limit('++ and --',pk().s);
    semi();
    if(e.k!=='call')throw err('not a statement',e.s);
    return {k:'call',call:e,s:x.s};}
  function expr(){var l=mul();while(is('+')||is('-')){var o=t[p++];l={k:'bin',op:o.v,l:l,r:mul(),s:l.s,opTok:o};}if(is('==')||is('!=')||is('<')||is('>')||is('<=')||is('>=')||is('&&')||is('||')||is('?'))throw limit('comparisons and conditions',pk().s);return l;}
  function mul(){var l=un();while(is('*')||is('/')||is('%')){var o=t[p++];l={k:'bin',op:o.v,l:l,r:un(),s:l.s,opTok:o};}return l;}
  function un(){if(is('-')){var o=t[p++];return {k:'neg',e:un(),s:o.s};}if(is('+')){p++;return un();}if(is('!'))throw limit('the ! operator',pk().s);if(is('++')||is('--'))throw limit('++ and --',pk().s);return prim();}
  function prim(){var x=pk();
    if(x.k==='str'){p++;return post({k:'lit',type:'String',val:x.v,s:x.s});}
    if(x.k==='chr'){p++;return {k:'lit',type:'char',val:x.v,s:x.s};}
    if(x.k==='int'){p++;var iv=Number(x.v.replace(/_/g,''));if(iv>2147483647)throw limit('numbers this large',x.s);return {k:'lit',type:'int',val:iv,s:x.s};}
    if(x.k==='dbl'){p++;return {k:'lit',type:'double',val:Number(x.v.replace(/_/g,'')),s:x.s};}
    if(x.k==='kw'&&(x.v==='true'||x.v==='false')){p++;return {k:'lit',type:'boolean',val:x.v==='true',s:x.s};}
    if(x.k==='kw'&&x.v==='null')throw limit('null',x.s);
    if(x.k==='kw'&&x.v==='new')throw limit('new objects',x.s);
    if(x.k==='kw'&&x.v==='this')throw limit('this',x.s);
    if(is('(')){p++;if((pk().k==='kw'&&PRIM[pk().v])&&is(')',1))throw limit('casts',pk().s);var e=expr();expect(')');return post({k:'paren',e:e,s:x.s});}
    if(x.k==='id'){p++;var parts=[x];
      while(is('.')){var dot=t[p++];var nx=pk();if(nx.k!=='id')throw err('<identifier> expected',dot.e);p++;nx.dot=dot;parts.push(nx);}
      if(is('(')){p++;var args=[];if(!is(')')){for(;;){args.push(expr());if(is(',')){p++;continue;}break;}}expect(')');return post({k:'call',parts:parts,args:args,s:x.s});}
      if(parts.length>1)throw limit('fields such as '+parts.map(function(q){return q.v;}).join('.'),x.s);
      return {k:'name',name:x.v,tok:x,s:x.s};}
    if(x.k==='eof')throw err('reached end of file while parsing',prevEnd());
    throw err('illegal start of expression',x.s);}
  function post(e){if(is('.'))throw limit('methods called on a value, such as "text".length()',pk().s);return e;}
}

/* Checks names and types the way javac's attribution step would, for the shapes the parser reads. */
function check(unit,file){var diags=[],cls=unit.classes,curClass='';
  cls.forEach(function(c){curClass=c.name;
    if(c.mods.indexOf('public')>=0&&file&&c.name+'.java'!==file){diags.push(err('class '+c.name+' is public, should be declared in a file named '+c.name+'.java',c.classTok.s));}
    var seen={};
    c.methods.forEach(function(m){
      if(m.mods.indexOf('abstract')>=0)throw limit('abstract methods',m.startTok.s);
      var sig=m.name+'/'+m.params.length;if(seen[sig])throw limit('two methods with the same name',m.nameTok.s);seen[sig]=1;
      typeOk(m.ret,true);m.params.forEach(function(pr){typeOk(pr.type);});
      var scope={};m.params.forEach(function(pr){scope[pr.name]={type:pr.dims||pr.varargs?'array':pr.type.name};});
      body(m.body,scope,c,m);});});
  return diags;
  function typeOk(ty,isRet){var n=ty.name;if(PRIM[n]||n==='String'||(isRet&&n==='void')||n==='var')return;
    if(n==='java.lang.String')return;
    if(/^[a-z]/.test(n)&&n.indexOf('.')<0){diags.push(err('cannot find symbol',ty.tok.s,['  symbol:   class '+n,'  location: class '+curClass]));return;}
    if(n.indexOf('.')<0&&!/^(Integer|Double|Object|Character|Boolean|Long)$/.test(n)){diags.push(err('cannot find symbol',ty.tok.s,['  symbol:   class '+n,'  location: class '+curClass]));return;}
    throw limit('the type '+n,ty.tok.s);}
  function body(ss,scope,c,m){curClass=c.name;ss.forEach(function(s){stmt(s,scope,c,m);});}
  function stmt(s,scope,c,m){
    if(s.k==='block'){var inner=Object.create(scope);body(s.body,inner,c,m);return;}
    if(s.k==='empty')return;
    if(s.k==='return'){if(s.val){if(m.ret.name==='void')throw limit('return with a value in a void method',s.s);type(s.val,scope);}return;}
    if(s.k==='var'){if(scope[s.name]!==undefined&&Object.prototype.hasOwnProperty.call(scope,s.name))throw limit('two variables with the same name',s.nameTok.s);
      var dt=s.type.name;if(dt==='java.lang.String')dt='String';
      if(dt==='var'){if(!s.init)throw limit('var without a starting value',s.s);var it=type(s.init,scope);scope[s.name]={type:it};return;}
      typeOk(s.type);
      if(s.init){var vt=type(s.init,scope);if(vt&&!assignable(dt,vt))throw limit('this practice compiler does not convert between '+vt+' and '+dt,s.init.s);}
      scope[s.name]={type:dt,unset:!s.init};return;}
    if(s.k==='assign'){var v=lookup(scope,s.name.name);if(!v){diags.push(err('cannot find symbol',s.name.s,['  symbol:   variable '+s.name.name,'  location: class '+c.name]));return;}
      var at=type(s.val,scope);if(s.op==='='&&at&&!assignable(v.type,at))throw limit('this practice compiler does not convert between '+at+' and '+v.type,s.val.s);
      if(s.op!=='='&&!(v.type==='String'&&s.op==='+=')&&!(isNum(v.type)&&isNum(at)))throw limit('that compound assignment',s.s);
      v.unset=false;return;}
    if(s.k==='call'){call(s.call,scope,c,true);return;}}
  function lookup(scope,n){return scope[n];}
  function isNum(x){return x==='int'||x==='double'||x==='char'||x==='long';}
  function assignable(to,from){if(to===from)return true;if(to==='double'&&(from==='int'||from==='char'))return true;if(to==='int'&&from==='char')return true;if(to==='long'&&(from==='int'||from==='char'))return true;return false;}
  function type(e,scope){
    if(e.k==='lit')return e.type;
    if(e.k==='paren')return type(e.e,scope);
    if(e.k==='neg'){var nt=type(e.e,scope);if(nt&&!isNum(nt))throw limit('minus on '+nt,e.s);return nt==='char'?'int':nt;}
    if(e.k==='name'){var v=lookup(scope,e.name);if(!v){diags.push(err('cannot find symbol',e.s,['  symbol:   variable '+e.name,'  location: class '+curClass]));return null;}
      if(v.type==='array')throw limit('using the args array',e.s);
      if(v.unset)throw limit('a variable used before it has a value',e.s);return v.type;}
    if(e.k==='bin'){var a=type(e.l,scope),b=type(e.r,scope);if(!a||!b)return null;
      if(e.op==='+'&&(a==='String'||b==='String'))return 'String';
      if(!isNum(a)||!isNum(b))throw limit('that operator on '+a+' and '+b,e.opTok.s);
      return (a==='double'||b==='double')?'double':(a==='long'||b==='long')?'long':'int';}
    if(e.k==='call'){var r=call(e,scope,null,false);return r;}
    throw limit('that expression',e.s);}
  function argTypes(e,scope){return e.args.map(function(a){return type(a,scope);});}
  /* System.out.println / print, IO.println / print (java.lang.IO, Java 25) */
  function call(e,scope,c,asStmt){var ps=e.parts,names=ps.map(function(q){return q.v;}),cn=curClass;
    var tys=argTypes(e,scope);if(tys.some(function(x){return x===null;}))return null;
    var sig=function(mn){return mn+'('+tys.map(function(x){return x;}).join(',')+')';};
    if(ps.length===1){var target=findMethod(names[0],e.args.length);
      if(target)throw limit('calling your own methods',e.s);
      diags.push(err('cannot find symbol',e.s,['  symbol:   method '+sig(names[0]),'  location: class '+cn]));return null;}
    var first=names[0];
    if(lookup(scope,first))throw limit('methods called on a variable',e.s);
    if(first==='System'){
      if(ps.length===2){diags.push(err('cannot find symbol',ps[1].dot.s,['  symbol:   method '+sig(names[1]),'  location: class System']));return null;}
      if(names[1]==='err')throw limit('System.err; use System.out',ps[1].s);
      if(names[1]==='in')throw limit('reading input',ps[1].s);
      if(names[1]!=='out'){diags.push(err('cannot find symbol',ps[1].dot.s,['  symbol:   variable '+names[1],'  location: class System']));return null;}
      if(ps.length>3)throw limit('that call',e.s);
      var mn=names[2];
      if(mn==='printf'||mn==='format')throw limit(mn+'; use print or println',ps[2].s);
      if(mn==='flush'&&!e.args.length)return 'void';
      if(mn!=='println'&&mn!=='print'){diags.push(err('cannot find symbol',ps[2].dot.s,['  symbol:   method '+sig(mn),'  location: variable out of type PrintStream']));return null;}
      if(mn==='print'&&e.args.length===0)throw limit('print() with nothing in the brackets. Real javac rejects it too: put the text to print inside',e.s);
      if(e.args.length>1)throw limit(mn+' with more than one value; join them with +',e.s);
      if(!asStmt)throw limit('using '+mn+' inside an expression',e.s);
      return 'void';}
    if(first==='IO'){if(ps.length!==2)throw limit('that call',e.s);var im=names[1];
      if(im!=='println'&&im!=='print')throw limit('IO.'+im,ps[1].s);
      if(im==='print'&&e.args.length===0)throw limit('print() with nothing in the brackets',e.s);
      if(e.args.length>1)throw limit(im+' with more than one value; join them with +',e.s);
      if(!asStmt)throw limit('using '+im+' inside an expression',e.s);return 'void';}
    if(/^(Math|String|Integer|Double|Thread|Arrays|Objects)$/.test(first))throw limit(first+' methods',e.s);
    if(ps.length===2){diags.push(err('cannot find symbol',e.s,['  symbol:   variable '+first,'  location: class '+cn]));return null;}
    /* javac reads an unknown lowercase-or-misspelled first name in a.b.c(...) as a package name */
    diags.push(err('package '+first+' does not exist',ps[1].dot.s));return null;}
  function findMethod(n,argc){var hit=null;cls.forEach(function(c){c.methods.forEach(function(m){if(m.name===n)hit=m;});});return hit;}
}

/* JDK 25 launch: static main(String[]) or main(), then instance main(String[]) or main(); not private; void. */
function findMain(c){var ok=c.methods.filter(function(m){return m.name==='main'&&m.ret.name==='void'&&m.mods.indexOf('private')<0&&(m.params.length===0||(m.params.length===1&&(m.params[0].type.name==='String'||m.params[0].type.name==='java.lang.String')&&((m.params[0].dims===1&&!m.params[0].varargs)||(m.params[0].dims===0&&m.params[0].varargs))));});
  ok.sort(function(a,b){var sa=a.mods.indexOf('static')>=0?0:2,sb=b.mods.indexOf('static')>=0?0:2;return (sa+(a.params.length?0:1))-(sb+(b.params.length?0:1));});
  return ok[0]||null;}

function jstr(v,ty){if(ty==='double'){if(!isFinite(v))return v>0?'Infinity':v<0?'-Infinity':'NaN';if(Number.isInteger(v)&&Math.abs(v)<1e7)return v.toFixed(1);var s=String(v);if(/e/.test(s)||Math.abs(v)>=1e7||(Math.abs(v)<1e-3&&v!==0))throw new Diag('limit','printing very large or very small decimals',0);return s;}
  if(ty==='boolean')return v?'true':'false';return String(v);}
function run(unit,c,m){var out='',vars={};
  function ev(e,sc){
    if(e.k==='lit')return {t:e.type,v:e.val};
    if(e.k==='paren')return ev(e.e,sc);
    if(e.k==='neg'){var x=ev(e.e,sc);return {t:x.t==='char'?'int':x.t,v:-(x.t==='char'?x.v.charCodeAt(0):x.v)};}
    if(e.k==='name'){var r=sc[e.name];return {t:r.t,v:r.v};}
    if(e.k==='bin'){var a=ev(e.l,sc),b=ev(e.r,sc);
      if(e.op==='+'&&(a.t==='String'||b.t==='String'))return {t:'String',v:jstr(a.v,a.t)+jstr(b.v,b.t)};
      var av=a.t==='char'?a.v.charCodeAt(0):a.v,bv=b.t==='char'?b.v.charCodeAt(0):b.v,dt=(a.t==='double'||b.t==='double')?'double':'int',v;
      if(e.op==='+')v=av+bv;else if(e.op==='-')v=av-bv;else if(e.op==='*')v=av*bv;
      else if(e.op==='/'){if(dt==='int'&&bv===0)throw new Diag('limit','dividing by zero',e.opTok.s);v=dt==='int'?Math.trunc(av/bv):av/bv;}
      else{if(dt==='int'&&bv===0)throw new Diag('limit','dividing by zero',e.opTok.s);v=av%bv;}
      if(dt==='int'){if(v>2147483647||v<-2147483648)throw new Diag('limit','numbers this large',e.opTok.s);v=v|0;}
      return {t:dt,v:v};}
    throw new Diag('limit','that expression',e.s);}
  function exec(ss,sc){for(var i=0;i<ss.length;i++){var s=ss[i];
    if(s.k==='block'){if(exec(s.body,Object.create(sc))==='ret')return 'ret';continue;}
    if(s.k==='return')return 'ret';
    if(s.k==='var'){var dt=s.type.name;if(dt==='java.lang.String')dt='String';if(s.init){var x=ev(s.init,sc);if(dt==='var')dt=x.t;var vv=x.v;if(dt==='double'&&x.t!=='double')vv=x.t==='char'?x.v.charCodeAt(0):x.v;if(dt==='int'&&x.t==='char')vv=x.v.charCodeAt(0);sc[s.name]={t:dt,v:vv};}else{sc[s.name]={t:dt,v:undefined};}continue;}
    if(s.k==='assign'){var y=ev(s.val,sc),cur=sc[s.name.name];
      if(s.op==='='){var nv=y.v;if(cur.t==='double'&&y.t!=='double')nv=y.t==='char'?y.v.charCodeAt(0):y.v;cur.v=nv;}
      else if(s.op==='+='&&cur.t==='String'){cur.v=jstr(cur.v,'String')+jstr(y.v,y.t);}
      else{var yv=y.t==='char'?y.v.charCodeAt(0):y.v;cur.v=s.op==='+='?cur.v+yv:cur.v-yv;if(cur.t==='int')cur.v=cur.v|0;}
      continue;}
    if(s.k==='call'){var ps=s.call.parts,mn=ps[ps.length-1].v;if(mn==='flush')continue;
      if(s.call.args.length){var z=ev(s.call.args[0],sc);out+=jstr(z.v,z.t);}
      if(mn==='println')out+='\n';continue;}}}
  exec(m.body,{});return out;}

/* Formats diagnostics the way javac prints them: File.java:LINE: error: MSG, the source line, a caret, extras. */
function lineCol(src,pos){var before=src.slice(0,pos),line=before.split('\n').length,col=pos-(before.lastIndexOf('\n')+1);return {line:line,col:col};}
function format(file,src,diags){var lines=src.split('\n'),out=[];
  diags.forEach(function(d){var lc=lineCol(src,d.pos),text=lines[lc.line-1]||'';
    out.push(file+':'+lc.line+': error: '+d.msg);out.push(text.replace(/\r$/,''));out.push(text.slice(0,lc.col).replace(/[^\t]/g,' ')+'^');d.extra.forEach(function(x){out.push(x);});});
  out.push(diags.length+' error'+(diags.length===1?'':'s'));return out;}

/* compile(src, file): {ok, diags, limit, unit}. Parse errors stop javac before it checks names, as here. */
function compile(src,file){
  try{var unit=parse(src);}catch(d){if(!(d instanceof Diag))throw d;
    if(d.kind==='limit')return {ok:false,limit:d};
    var all=PENDING.indexOf(d)===0?[d].concat(d.more||[]):PENDING.concat([d]).concat(d.more||[]);
    return {ok:false,diags:all,parse:true};}
  var ds;try{ds=check(unit,file);}catch(d2){if(!(d2 instanceof Diag))throw d2;if(d2.kind==='limit')return {ok:false,limit:d2,unit:unit};ds=[d2];}
  if(ds.length)return {ok:false,diags:ds,unit:unit};
  return {ok:true,unit:unit};}
function classNamed(unit,n){return unit.classes.filter(function(c){return c.name===n;})[0]||null;}
/* launch(unit, className, sourceMode): {ok, out} or {ok:false, lines} with the launcher's own wording */
function launch(unit,name,sourceMode){
  var c=sourceMode?unit.classes[0]:classNamed(unit,name);
  if(!c){if(sourceMode)return {ok:false,lines:['error: no class declared in source file']};return {ok:false,lines:['Error: Could not find or load main class '+name,'Caused by: java.lang.ClassNotFoundException: '+name]};}
  var m=findMain(c);
  if(!m){if(sourceMode)return {ok:false,lines:["error: can't find main(String[]) or main() method in class: "+c.name],nomain:true};
    return {ok:false,nomain:true,lines:['Error: Main method not found in class '+c.name+', please define the main method as:','   public static void main(String[] args)','or a JavaFX application class must extend javafx.application.Application']};}
  try{return {ok:true,out:run(unit,c,m),cls:c.name};}catch(d){if(d instanceof Diag)return {ok:false,limit:d};throw d;}}

/* A tiny shell for the practice terminal and the Run buttons: javac, java and ls on the page's files.
   fs = {files: {'Hello.java': text}, classes: {Hello: {unit, src}}}. Returns {lines: [[kind, text]], ...facts}. */
function shell(line,fs){var L=[],f={};
  function o(k,x){L.push([k,x]);}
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
    if(!r.ok){format(fn,src,r.diags).forEach(function(x){o('e',x);});return {lines:L,compile:r};}
    r.unit.classes.forEach(function(c){fs.classes[c.name]={unit:r.unit,src:src};});
    return {lines:L,compiled:true,compile:r};}
  if(cmd==='java'){
    if(w.length!==2||/^-/.test(w[1])){o('w',w.length<2?'java needs a class or file name here, such as java Hello.':'java options and program arguments are not available in this practice terminal.');return {lines:L,unsupported:true};}
    var a=w[1];
    if(/\.java$/.test(a)){
      if(fs.files[a]===undefined){o('e','Error: Could not find or load main class '+a);o('e','Caused by: java.lang.ClassNotFoundException: '+a);return {lines:L,missing:true};}
      var s2=fs.files[a],r2=compile(s2,null);
      if(r2.limit){o('w','Not supported by this practice compiler: '+r2.limit.msg+' (line '+lineCol(s2,r2.limit.pos).line+').');return {lines:L,limit:r2.limit,compile:r2};}
      if(!r2.ok){format(a,s2,r2.diags).forEach(function(x){o('e',x);});o('e','error: compilation failed');return {lines:L,compile:r2,sourceMode:true};}
      var l2=launch(r2.unit,null,true);
      if(l2.limit){o('w','Not supported by this practice compiler: '+l2.limit.msg+'.');return {lines:L,limit:l2.limit};}
      if(!l2.ok){l2.lines.forEach(function(x){o('e',x);});return {lines:L,launch:l2,sourceMode:true};}
      if(l2.out)o('o',l2.out.replace(/\n$/,''));
      return {lines:L,ran:true,out:l2.out,sourceMode:true,cls:l2.cls};}
    var k=fs.classes[a.replace(/\.class$/,'')];
    if(/\.class$/.test(a)||!k){o('e','Error: Could not find or load main class '+a);o('e','Caused by: java.lang.ClassNotFoundException: '+a);return {lines:L,missing:true,dotClass:/\.class$/.test(a)};}
    var l3=launch(k.unit,a,false);
    if(l3.limit){o('w','Not supported by this practice compiler: '+l3.limit.msg+'.');return {lines:L,limit:l3.limit};}
    if(!l3.ok){l3.lines.forEach(function(x){o('e',x);});return {lines:L,launch:l3};}
    if(l3.out)o('o',l3.out.replace(/\n$/,''));
    return {lines:L,ran:true,out:l3.out,cls:a,stale:fs.files[a+'.java']!==undefined&&fs.files[a+'.java']!==k.src};}
  o('w',cmd+': not available in this practice terminal. It runs javac, java and ls.');return {lines:L,unsupported:true};}
return {compile:compile,launch:launch,format:format,lineCol:lineCol,shell:shell,Diag:Diag};
})();
