/* Java practice editor: a bounded model of the Java subset these tasks use (described below); code outside
   that subset is reported as not supported rather than guessed. Only a run of changed code that compiles and
   runs is assessed: compile errors, unsupported forms, an empty editor and the unchanged starter use no attempt.
   Two assessed runs that do not pass settle the activity without a mark. Editing passing code, or a failing
   assessed rerun, withdraws the mark until the code passes again. No finished solution is stored on the page. */
var C=P.code,codeRuns=0,codeMiss=0,passSrc=null;
var KW=['abstract','boolean','char','class','default','double','else','extends','false','final','for','if','implements','int','interface','long','new','null','private','protected','public','record','return','static','super','this','throw','true','void','String','Override','var'];
function Problem(kind,msg,pos,note){this.kind=kind;this.msg=msg;this.pos=pos;this.note=note;}
function lex(src){var t=[],re=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|::|->|\+\+|--|&&|\|\||[<>=!]=|[A-Za-z_$][\w$]*|\d+(?:\.\d+)?|.)/g,m;
  while((m=re.exec(src))){if(m[1]===undefined)continue;var v=m[1],k=/^"/.test(v)?'str':/^\d/.test(v)?'num':/^[A-Za-z_$]/.test(v)?'id':'op';
    if(v==='"')throw new Problem('error','error: unclosed string literal',m.index);
    if(v==="'")throw new Problem('error','error: unclosed character literal',m.index);
    if(v.charAt(0)==="'")throw new Problem('limit','not supported in this practice editor: char literals such as '+v+'. Use a String in double quotes instead.',m.index);
    if(v==='/'&&src.charAt(m.index+1)==='*')throw new Problem('error','error: unclosed comment',m.index);
    t.push({v:v,p:m.index,k:k});}return t;}
function balance(tk,len){var st=[],pair={')':'(','}':'{',']':'['},close={'(':')','{':'}','[':']'};
  tk.forEach(function(x){if(x.k!=='op')return;if(close.hasOwnProperty(x.v))st.push(x);else if(pair.hasOwnProperty(x.v)){var o=st.pop();if(!o)throw new Problem('error',"error: class, interface, enum, or record expected",x.p);if(o.v!==pair[x.v])throw new Problem('error',"error: '"+close[o.v]+"' expected",x.p);}});
  if(st.length)throw new Problem('error','error: reached end of file while parsing: '+close[st[st.length-1].v]+' is missing',len);}
function vocab(tk){tk.forEach(function(x){if(x.k==='id'&&KW.indexOf(x.v)<0&&C.vocab.indexOf(x.v)<0)
  throw new Problem('limit','not supported in this practice editor: the name '+x.v+'. '+C.vocabHint,x.p);});}
function depths(tk){var d=0;return tk.map(function(x){if(x.v==='{')return d++;if(x.v==='}')return --d;return d;});}
/* when the starter is a list of type declarations, outside all braces the input may hold only type declarations:
   modifiers, then class, interface, record or enum, a header and a braced body */
function typed(tk,dp){var i=0,n=tk.length;while(i<n){while(i<n&&['public','abstract','final'].indexOf(tk[i].v)>=0)i++;
  if(i>=n||['class','interface','record','enum'].indexOf(tk[i].v)<0)return Math.min(i,n-1);
  while(i<n&&!(tk[i].v==='{'&&dp[i]===0)){if(tk[i].v===';'||tk[i].v==='}')return i;i++;}
  if(i>=n)return n-1;i++;while(i<n&&dp[i]>0)i++;if(i>=n)return n-1;i++;}return -1;}
function starter(){if(C.st===undefined){C.st=lex(C.starter);C.sd=depths(C.st);C.ty=C.st.length>0&&typed(C.st,C.sd)<0;}}
function fill(s,caps){return String(s).replace(/\{(\$?\w+)\}/g,function(a,k){return caps[k]!==undefined?caps[k]:a;});}
/* A bounded model of the Java these tasks use: it parses the editor's code with the visible support classes and main
   lines, reports the compile errors javac reports for that subset, runs main and compares the printed output with the
   target. Task conditions and extra runs come from the page data; nothing in it is a solution. Code outside the subset
   is reported as not supported and is not counted. */
var RES=['abstract','boolean','break','case','catch','char','class','continue','default','do','double','else','enum','extends','false','final','finally','for','if','implements','import','instanceof','int','interface','long','new','null','package','private','protected','public','return','static','super','switch','this','throw','throws','true','try','void','while'];
var PRIM=['int','long','double','boolean','char','void'],DECL=['class','interface','record','enum'];
var QN={Object:'java.lang.Object',String:'java.lang.String',Throwable:'java.lang.Throwable',Exception:'java.lang.Exception',RuntimeException:'java.lang.RuntimeException',IllegalArgumentException:'java.lang.IllegalArgumentException',IllegalStateException:'java.lang.IllegalStateException',NullPointerException:'java.lang.NullPointerException',ArithmeticException:'java.lang.ArithmeticException',StackOverflowError:'java.lang.StackOverflowError',Supplier:'java.util.function.Supplier'};
var LIB='class Object { public Object() { } public String toString() { } public boolean equals(Object o) { } public int hashCode() { } }\n'+
  'class Throwable { private String message; public Throwable() { } public Throwable(String message) { this.message = message; } public String getMessage() { return message; } }\n'+
  ['Exception extends Throwable','RuntimeException extends Exception','IllegalArgumentException extends RuntimeException','IllegalStateException extends RuntimeException','NullPointerException extends RuntimeException','ArithmeticException extends RuntimeException'].map(function(s){var n=s.split(' ')[0];
    return 'class '+s+' { public '+n+'() { } public '+n+'(String message) { super(message); } }';}).join('\n')+'\nclass StackOverflowError extends Throwable { public StackOverflowError() { } }';
function NI(e){return NS('reading a local variable declared without a value. Give '+e.n+' its value where it is declared',e.p);}
function NS(msg,pos){return new Problem('limit','not supported in this practice editor: '+msg+(/\.$/.test(msg)?'':'.'),pos);}
function JE(msg,pos,code){var e=new Problem('error','error: '+msg,pos);e.code=code||'';return e;}
function unq(s){return s.slice(1,-1).replace(/\\(u[0-9a-fA-F]{4}|[0-7]{1,3}|.)/g,function(a,c){var m={n:'\n',t:'\t',b:'\b',r:'\r',f:'\f',s:' ','"':'"',"'":"'",'\\':'\\'};
  if(m[c]!==undefined)return m[c];if(c.charAt(0)==='u')return String.fromCharCode(parseInt(c.slice(1),16));if(/^[0-7]/.test(c))return String.fromCharCode(parseInt(c,8));throw JE('illegal escape character in string literal',0);});}

/* ---- parser: tokens to declarations and statements; user marks nodes from the editor ---- */
function parse(tk,user,stmts){var i=0;
  function pk(o){var x=tk[i+(o||0)];return x?x.v:'';}
  function pos(){var x=tk[i];if(x)return x.p;var l=tk[tk.length-1];return l?l.p+l.v.length:0;}
  function nx(){return tk[i++];}
  function is(v){return pk()===v;}
  function eat(v){if(is(v)){i++;return true;}return false;}
  function need(v){if(!eat(v))throw JE("'"+v+"' expected",pos(),'expect:'+v);}
  function id(){var x=tk[i];if(!x||x.k!=='id'||RES.indexOf(x.v)>=0)throw JE('<identifier> expected',pos(),'ident');i++;return x.v;}
  function typeAt(j){var x=tk[j];if(!x||x.k!=='id'||(RES.indexOf(x.v)>=0&&PRIM.indexOf(x.v)<0))return -1;j++;
    if(tk[j]&&tk[j].v==='<'){var d=0;do{if(!tk[j])return -1;if(tk[j].v==='<')d++;else if(tk[j].v==='>')d--;else if(tk[j].k!=='id'&&tk[j].v!==',')return -1;j++;}while(d>0);}
    while(tk[j]&&tk[j].v==='['&&tk[j+1]&&tk[j+1].v===']')j+=2;return j;}
  function type(){var j=typeAt(i);if(j<0)throw JE('<identifier> expected',pos(),'ident');var s=tk.slice(i,j).map(function(x){return x.v;}).join('');i=j;return s;}
  function mods(){var m=[],an=[],p0=pos();for(;;){if(is('@')){var ap=pos();i++;var a=id();if(['Override','FunctionalInterface'].indexOf(a)<0)throw NS('the annotation @'+a,ap);an.push(a);continue;}
      if(['public','private','protected','static','final','abstract','default'].indexOf(pk())>=0){var mp=pos(),v=nx().v;if(m.indexOf(v)>=0)throw JE('repeated modifier',mp,'repeat');m.push(v);continue;}break;}
    return {m:m,an:an,p:p0};}
  function typeDecl(md){var kind=nx().v;if(kind==='enum')throw NS('enum declarations',md.p);
    var d={k:'type',kind:kind,m:md.m,an:md.an,p:md.p,u:user,members:[],ti:md.ti};d.np=pos();d.name=id();
    if(is('<')){i++;d.tp=[id()];while(eat(','))d.tp.push(id());need('>');}
    if(kind==='record'){need('(');d.comps=[];if(!is(')'))do{var cp=pos(),ct=type();d.comps.push({t:ct,n:id(),p:cp});}while(eat(','));need(')');}
    if(eat('extends')){d.ext=[type()];while(eat(','))d.ext.push(type());}
    if(eat('implements')){d.impl=[type()];while(eat(','))d.impl.push(type());}
    d.hj=i;body(d);d.tj=i;return d;}
  function body(d){need('{');while(!is('}')){if(!tk[i])throw JE('reached end of file while parsing',pos(),'eof');if(eat(';'))continue;d.members.push(member(d));}d.end=pos();i++;}
  function member(d){var ti=i,md=mods(),p0=md.p,r;
    if(DECL.indexOf(pk())>=0)throw NS('a class, interface or record declared inside another type. Declare each type on its own, outside the braces of the others',p0);
    if(is('{'))throw NS('initializer blocks',p0);
    if(is('<'))throw NS('generic methods',p0);
    if(tk[i]&&tk[i].v===d.name&&pk(1)==='('){r={k:'ctor',m:md.m,an:md.an,p:p0,np:pos(),u:user,name:nx().v};r.ps=params();r.body=block();}
    else if(d.kind==='record'&&tk[i]&&tk[i].v===d.name&&pk(1)==='{'){r={k:'ctor',compact:true,m:md.m,an:md.an,p:p0,np:pos(),u:user,name:nx().v};r.body=block();}
    else if(tk[i]&&tk[i].k==='id'&&RES.indexOf(tk[i].v)<0&&pk(1)==='(')throw JE('invalid method declaration; return type required',pos(),'noret');
    else{var t=type(),np=pos(),n=id();
      if(is('(')){r={k:'method',m:md.m,an:md.an,p:p0,np:np,u:user,t:t,name:n};r.ps=params();
        if(eat(';'))r.body=null;else if(is('{'))r.body=block();else throw JE("';' expected",pos(),'expect:;');}
      else{r={k:'field',m:md.m,an:md.an,p:p0,u:user,t:t,vars:[]};for(;;){var v={n:n,p:np};if(eat('='))v.e=is('{')?arrInit(t):expr();r.vars.push(v);if(!eat(','))break;np=pos();n=id();}need(';');}}
    r.ti=ti;r.tj=i;return r;}
  function params(){need('(');var ps=[];if(!is(')'))do{var pp=pos(),fin=eat('final'),t=type(),va=false;
      if(is('.')&&pk(1)==='.'&&pk(2)==='.'){i+=3;va=true;t+='[]';}ps.push({t:t,n:id(),fin:fin,va:va,p:pp});}while(eat(','));need(')');return ps;}
  function block(){var p0=pos();need('{');var s=[];while(!is('}')){if(!tk[i])throw JE('reached end of file while parsing',pos(),'eof');s.push(stmt());}var e=pos();i++;return {k:'block',s:s,p:p0,end:e,u:user};}
  function isDecl(){if(is('final'))return true;var j=typeAt(i);return j>0&&tk[j]&&tk[j].k==='id'&&RES.indexOf(tk[j].v)<0&&(!tk[j+1]||['=',';',',',':'].indexOf(tk[j+1].v)>=0);}
  function stmt(){var p0=pos(),x=pk(),r;
    if(x==='{')return block();
    if(eat(';'))return {k:'empty',p:p0,u:user};
    if(eat('return')){r={k:'ret',e:is(';')?null:expr(),p:p0,u:user};need(';');return r;}
    if(eat('if')){need('(');var c=expr();need(')');var a=stmt();return {k:'if',c:c,a:a,b:eat('else')?stmt():null,p:p0,u:user};}
    if(eat('throw')){r={k:'throw',e:expr(),p:p0,u:user};need(';');return r;}
    if(eat('for')){need('(');var fin=eat('final'),j=typeAt(i);if(j<0||!tk[j]||!tk[j+1]||tk[j+1].v!==':')throw NS('this kind of for loop; this editor runs for-each loops over an array',p0);
      var ft=type(),fp=pos(),fn=id();need(':');var fe=expr();need(')');return {k:'each',t:ft,n:fn,np:fp,fin:fin,e:fe,s:stmt(),p:p0,u:user};}
    if(eat('try')){var tb=block(),cs=[];while(eat('catch')){need('(');var ct=type(),cp=pos(),cn=id();need(')');cs.push({t:ct,n:cn,p:cp,b:block()});}if(!cs.length)throw NS('try without catch',p0);return {k:'try',b:tb,cs:cs,p:p0,u:user};}
    if(['while','do','switch','break','continue','else','case','default','finally','catch'].indexOf(x)>=0)throw NS('the '+x+' keyword here',p0);
    if(DECL.indexOf(x)>=0)throw NS('a class, interface or record declared inside a method',p0);
    if(isDecl()){var f2=eat('final'),lt=type(),lp=pos(),ln=id(),le=null;if(eat('='))le=is('{')?arrInit(lt):expr();if(is(','))throw NS('several variables in one declaration',pos());need(';');
      return {k:'local',t:lt,n:ln,np:lp,fin:f2,e:le,p:p0,u:user};}
    var e=expr();if(['asg','call','new','post','pre','ctor'].indexOf(e.k)<0)throw JE('not a statement',e.p,'notstmt');need(';');return {k:'expr',e:e,p:p0,u:user};}
  /* the lexer reads += as + then =; adjacent tokens form one compound assignment */
  function cmp(){var x=tk[i],y=tk[i+1];return x&&y&&['+','-','*','/','%'].indexOf(x.v)>=0&&y.v==='='&&y.p===x.p+1;}
  function expr(){var l=cond();if(is('=')||cmp()){var op=cmp()?nx().v+nx().v:nx().v;if(['name','field'].indexOf(l.k)<0)throw JE('unexpected type',l.p,'lvalue');return {k:'asg',op:op,l:l,r:expr(),p:l.p,u:user};}return l;}
  function cond(){var c=bin(0);if(eat('?')){var a=expr();need(':');return {k:'cond',c:c,a:a,b:cond(),p:c.p,u:user};}return c;}
  var OPS=[['||'],['&&'],['==','!='],['<','>','<=','>='],['+','-'],['*','/','%']];
  function bin(l){if(l===OPS.length)return un();var e=bin(l+1);while(OPS[l].indexOf(pk())>=0&&!cmp()){var op=nx().v;e={k:'bin',op:op,l:e,r:bin(l+1),p:e.p,u:user};}if(is('instanceof'))throw NS('instanceof',pos());return e;}
  function un(){var p0=pos();if(['!','-','+'].indexOf(pk())>=0){var op=nx().v;return {k:'un',op:op,e:un(),p:p0,u:user};}
    if(is('++')||is('--')){var o2=nx().v;return {k:'pre',op:o2,e:un(),p:p0,u:user};}
    if(is('(')){var j=typeAt(i+1);if(j>0&&tk[j]&&tk[j].v===')'&&tk[j+1]&&(tk[j+1].k!=='op'||tk[j+1].v==='('||tk[j+1].v==='!')&&(PRIM.indexOf(pk(1))>=0||/^[A-Z]/.test(pk(1))))throw NS('casts',p0);}
    return post(prim());}
  function post(e){for(;;){if(is('.')){i++;var np=pos(),n=id();e=is('(')?{k:'call',o:e,n:n,a:args(),p:e.p,np:np,u:user}:{k:'field',o:e,n:n,p:e.p,np:np,u:user};continue;}
      if(is('['))throw NS('array indexing',pos());if(is('::'))throw NS('method references',pos());
      if(is('++')||is('--')){e={k:'post',op:nx().v,e:e,p:e.p,u:user};continue;}return e;}}
  function args(){need('(');var a=[];if(!is(')'))do{a.push(expr());}while(eat(','));need(')');return a;}
  function prim(){var p0=pos(),x=tk[i];if(!x)throw JE('illegal start of expression',p0,'start');
    if(x.k==='str'){i++;return {k:'lit',t:'String',v:unq(x.v),p:p0,u:user};}
    if(x.k==='num'){i++;var dbl=/\./.test(x.v);if(!dbl&&Number(x.v)>2147483647)throw JE('integer number too large',p0,'big');return {k:'lit',t:dbl?'double':'int',v:Number(x.v),p:p0,u:user};}
    if(x.v==='true'||x.v==='false'){i++;return {k:'lit',t:'boolean',v:x.v==='true',p:p0,u:user};}
    if(x.v==='null'){i++;return {k:'lit',t:'null',v:null,p:p0,u:user};}
    if(x.v==='this'){i++;return is('(')?{k:'ctor',w:'this',a:args(),p:p0,u:user}:{k:'this',p:p0,u:user};}
    if(x.v==='super'){i++;if(is('('))return {k:'ctor',w:'super',a:args(),p:p0,u:user};need('.');var sp=pos(),sn=id();if(!is('('))throw NS('reading a field through super',sp);
      return {k:'call',o:{k:'super',p:p0,u:user},n:sn,a:args(),p:p0,np:sp,u:user};}
    if(x.v==='new'){i++;var tp=pos(),t=type();if(/\[\]$/.test(t)){if(!is('{'))throw NS('new arrays without an initializer',pos());return arrInit(t);}
      if(is('['))throw NS('new arrays without an initializer',pos());var a=args(),bd=null;
      if(is('{')){bd={k:'type',kind:'class',anon:true,m:[],an:[],p:tp,np:tp,u:user,members:[],name:null};body(bd);}return {k:'new',t:t,a:a,body:bd,p:p0,tp:tp,u:user};}
    if(x.v==='('){i++;if(is(')'))throw NS('lambda expressions',p0);var e=expr();if(is(','))throw NS('lambda expressions',p0);need(')');if(is('->'))throw NS('lambda expressions',p0);return e;}
    if(x.k==='id'&&RES.indexOf(x.v)<0){if(pk(1)==='->')throw NS('lambda expressions',p0);i++;return is('(')?{k:'call',o:null,n:x.v,a:args(),p:p0,np:p0,u:user}:{k:'name',n:x.v,p:p0,u:user};}
    throw JE('illegal start of expression',p0,'start');}
  function arrInit(t){var p0=pos();need('{');var e=[];while(!is('}')){e.push(expr());if(!eat(','))break;}need('}');return {k:'arr',t:t,e:e,p:p0,u:user};}
  var out=[];if(stmts){while(i<tk.length)out.push(stmt());return out;}
  while(i<tk.length){var ti=i,md=mods();md.ti=ti;if(DECL.indexOf(pk())<0)throw JE('class, interface, enum, or record expected',pos(),'top');out.push(typeDecl(md));}return out;}

/* ---- types ---- */
function sig(n,ps){return n+'('+ps.join(',')+')';}
function show(n,ps){return n+'('+ps.map(function(t){return t.replace(/<.*?>/g,'');}).join(',')+')';}
function fk(f){return f.owner.n+'.'+f.n;}
function base(t){return t.replace(/<.*>/,'');}
function targs(t){var m=/<(.*)>/.exec(t);return m&&m[1]?m[1].split(','):[];}
function isArr(t){return /\[\]$/.test(t);}
function elem(t){return t.slice(0,-2);}
function isPrim(t){return PRIM.indexOf(t)>=0;}
function isNum(t){return ['int','long','double','char'].indexOf(t)>=0;}
function numUp(a,b){return a==='double'||b==='double'?'double':a==='long'||b==='long'?'long':'int';}
function shown(t){return t==='null'?'<null>':t;}

/* ---- the model: classes from the library, the support code and the editor; check, then run ---- */
function Model(units,main,mode,opq){var T={},M=this,errs=[],anonN={},blame=0;M.T=T;
  function E(msg,node,code,bp){errs.push({msg:msg,pos:node&&node.u?node.p:(bp!==undefined?bp:-1),code:code||''});}
  M.errs=errs;
  function acc(m,kind){return m.indexOf('private')>=0?'private':m.indexOf('public')>=0?'public':m.indexOf('protected')>=0?'protected':kind==='interface'?'public':'package';}
  function rank(a){return ['private','package','protected','public'].indexOf(a);}
  function mk(d){var c={n:d.name,kind:d.kind,d:d,u:d.u,abs:d.kind==='interface'||d.m.indexOf('abstract')>=0,fin:d.kind==='record'||d.m.indexOf('final')>=0,sup:null,ifs:[],
      fields:[],meths:[],ctors:[],tp:d.tp||[],anon:!!d.anon,lib:!!d.lib};return c;}
  function add(d){if(T[d.name]){E('duplicate class: '+d.name,{u:d.u,p:d.np},'dup-class:'+d.name);return;}T[d.name]=mk(d);}
  units.forEach(function(ds){ds.forEach(add);});
  T.Main={n:'Main',kind:'class',d:{m:[],members:[]},abs:false,sup:null,ifs:[],fields:[],meths:[],ctors:[],tp:[],main:true};
  function known(t){var b=base(t);while(isArr(b))b=elem(b);return isPrim(b)||b==='String'||b==='var'||!!T[b];}
  function sym(t,node,ctx,loc){var b=base(t);while(isArr(b))b=elem(b);if(ctx&&ctx.tp&&ctx.tp.indexOf(b)>=0)return true;if(!known(b)){E('cannot find symbol: class '+b+(loc?', location: '+loc:''),node,'sym:class:'+b);return false;}return true;}
  /* headers */
  Object.keys(T).forEach(function(n){var c=T[n],d=c.d;if(c.main)return;
    if(n!=='Object'&&c.kind!=='interface')c.sup='Object';
    if(c.kind==='record')c.sup='Record';
    if(d.ext){if(c.kind==='record')E("'{' expected",{u:d.u,p:d.np},'expect:{');
      else if(c.kind==='class'){if(d.ext.length>1)E("'{' expected",{u:d.u,p:d.np},'expect:{');var s=base(d.ext[0]);
        if(sym(s,{u:d.u,p:d.np})){var sc=T[s];if(sc.kind==='interface')E('no interface expected here',{u:d.u,p:d.np},'noif:'+n);else if(sc.fin)E('cannot inherit from final '+s,{u:d.u,p:d.np},'final-sup:'+s);else c.sup=s;}}
      else d.ext.forEach(function(t){if(sym(t,{u:d.u,p:d.np})){if(T[base(t)].kind!=='interface')E('interface expected here',{u:d.u,p:d.np},'ifexp:'+n);else c.ifs.push(t);}});}
    (d.impl||[]).forEach(function(t){if(c.kind==='interface'){E("'{' expected",{u:d.u,p:d.np},'expect:{');return;}
      if(sym(t,{u:d.u,p:d.np})){if(T[base(t)].kind!=='interface')E('interface expected here',{u:d.u,p:d.np},'ifexp:'+n);else c.ifs.push(t);}});
    if(c.kind==='record'&&!T.Record)T.Record={n:'Record',kind:'class',d:{m:['abstract'],members:[]},abs:true,sup:'Object',ifs:[],fields:[],meths:[],ctors:[],tp:[],lib:true};
    if(c.kind!=='interface'&&c.kind!=='record'&&d.m.indexOf('abstract')>=0&&d.m.indexOf('final')>=0)E('illegal combination of modifiers: abstract and final',{u:d.u,p:d.p},'mods');
    ['private','protected','static'].forEach(function(x){if(d.m.indexOf(x)>=0)E('modifier '+x+' not allowed here',{u:d.u,p:d.p},'mod:'+x);});
    if(d.m.indexOf('default')>=0)E('modifier default not allowed here',{u:d.u,p:d.p},'mod:default');});
  function supers(c,f,seen){seen=seen||[];if(!c||seen.indexOf(c.n)>=0)return;seen.push(c.n);
    if(c.sup&&T[c.sup])supers(T[c.sup],f,seen);c.ifs.forEach(function(t){supers(T[base(t)],f,seen);});if(c.kind==='interface'&&T.Object)supers(T.Object,f,seen);}
  Object.keys(T).forEach(function(n){var c=T[n],x=c,k=0;while(x&&x.sup){x=T[x.sup];if(++k>50||x===c){E('cyclic inheritance involving '+n,{u:c.u,p:c.d.np},'cyclic');c.sup='Object';break;}}});
  function sub(a,b){if(a===b)return true;if(b==='Object'&&!isPrim(a))return true;if(a==='null')return !isPrim(b);if(isPrim(a)||isPrim(b))return false;
    if(isArr(a)||isArr(b))return isArr(a)&&isArr(b)&&sub(elem(a),elem(b));var ba=base(a),bb=base(b),ok=false;
    if(ba===bb)return !targs(b).length||!targs(a).length||targs(a).join()===targs(b).join();
    (function walk(c,ar){if(!c||ok)return;var sp=[c.sup].concat(c.ifs);sp.forEach(function(s){if(!s||ok)return;var st=subst(s,c,ar);if(base(st)===bb){ok=!targs(b).length||!targs(st).length||targs(st).join()===targs(b).join();}else walk(T[base(st)],targs(st));});})(T[ba],targs(a));
    return ok;}
  function wid(a,b){return a===b||(a==='int'&&(b==='long'||b==='double'))||(a==='long'&&b==='double')||(a==='char'&&(b==='int'||b==='long'||b==='double'));}
  function assignable(a,b,e){if(wid(a,b)||sub(a,b))return true;if(a==='int'&&e&&e.k==='lit'&&b==='char')return true;return false;}
  function subst(t,c,ar){if(!c||!c.tp||!c.tp.length)return t;var m={};c.tp.forEach(function(p,k){m[p]=ar&&ar[k]?ar[k]:'Object';});
    return t.replace(/[A-Za-z_$][\w$]*/g,function(w){return m[w]!==undefined?m[w]:w;});}
  function erase(t,c){return base(subst(t,c,[]));}
  /* members */
  Object.keys(T).forEach(function(n){var c=T[n],d=c.d,isIf=c.kind==='interface';if(c.main)return;
    if(c.kind==='record')d.comps.forEach(function(cp){sym(cp.t,{u:d.u,p:cp.p},c);c.fields.push({n:cp.n,t:cp.t,m:['private','final'],st:false,fin:true,owner:c,p:cp.p,u:d.u,acc:'private',comp:true});});
    d.members.forEach(function(x){var u={u:x.u,p:x.np||x.p};
      if(x.k==='field'){if(isIf){throw NS('fields in an interface',x.p);}
        if(c.kind==='record'&&x.m.indexOf('static')<0)E('field declaration must be static',u,'rec-field');sym(x.t,u,c);
        if(x.m.indexOf('abstract')>=0||x.m.indexOf('default')>=0)E('modifier '+(x.m.indexOf('abstract')>=0?'abstract':'default')+' not allowed here',{u:x.u,p:x.p},'mod');
        x.vars.forEach(function(v){if(c.fields.some(function(f){return f.n===v.n;}))E('variable '+v.n+' is already defined in '+c.kind+' '+n,{u:x.u,p:v.p},'dup-field:'+v.n);
          c.fields.push({n:v.n,t:x.t,m:x.m,st:x.m.indexOf('static')>=0,fin:x.m.indexOf('final')>=0,init:v.e,owner:c,p:v.p,u:x.u,acc:acc(x.m,c.kind),d:x});});}
      else if(x.k==='method'){var ps=(x.ps||[]).map(function(p){sym(p.t,{u:x.u,p:p.p},c);return p.t;});if(x.t!=='void')sym(x.t,u,c);
        var st=x.m.indexOf('static')>=0,ab=x.m.indexOf('abstract')>=0,df=x.m.indexOf('default')>=0,pr=x.m.indexOf('private')>=0;
        var me={n:x.name,ps:ps,pn:(x.ps||[]).map(function(p){return p.n;}),pf:(x.ps||[]).map(function(p){return p.fin;}),va:(x.ps||[]).some(function(p){return p.va;}),t:x.t,m:x.m,st:st,owner:c,d:x,body:x.body,an:x.an,p:x.np,u:x.u,acc:acc(x.m,c.kind)};
        me.sg=sig(x.name,ps.map(function(t){return erase(t,c);}));
        if(c.meths.some(function(o){return o.sg===me.sg;}))E('method '+show(x.name,ps)+' is already defined in '+c.kind+' '+n,u,'dup-method:'+x.name);
        if(isIf){if(x.m.indexOf('protected')>=0)E('modifier protected not allowed here',u,'mod:protected');if(x.m.indexOf('final')>=0)E('modifier final not allowed here',u,'mod:final');
          me.abs=!x.body&&!st&&!df&&!pr;if(x.body&&!st&&!df&&!pr)E(ab?'abstract methods cannot have a body':'interface abstract methods cannot have body',u,'ifbody:'+x.name);
          else if(!x.body&&(df||st||pr))E('missing method body, or declare abstract',u,'nobody:'+x.name);if(ab&&df)E('illegal combination of modifiers: abstract and default',u,'mods');}
        else{if(df)E('modifier default not allowed here',u,'mod:default');me.abs=ab;
          if(ab&&x.body)E('abstract methods cannot have a body',u,'absbody:'+x.name);else if(!ab&&!x.body)E('missing method body, or declare abstract',u,'nobody:'+x.name);
          if(ab&&(st||pr||x.m.indexOf('final')>=0))E('illegal combination of modifiers: abstract and '+(st?'static':pr?'private':'final'),u,'mods');
          if(ab&&!c.abs&&!c.anon&&c.kind!=='record')E(n+' is not abstract and does not override abstract method '+show(x.name,ps)+' in '+n,{u:d.u,p:d.np},'notabs:'+n+':'+x.name);
          if(ab&&c.kind==='record')E(n+' is not abstract and does not override abstract method '+show(x.name,ps)+' in '+n,{u:d.u,p:d.np},'notabs:'+n+':'+x.name);}
        if(st&&x.an.indexOf('Override')>=0)E('method does not override or implement a method from a supertype',u,'noovr:'+x.name);
        c.meths.push(me);}
      else if(x.k==='ctor'){if(isIf)throw NS('constructors in an interface',x.p);
        ['abstract','static','final','default'].forEach(function(z){if(x.m.indexOf(z)>=0)E('modifier '+z+' not allowed here',u,'mod:'+z);});
        var cps=x.compact?d.comps.map(function(cp){return cp.t;}):x.ps.map(function(p){sym(p.t,{u:x.u,p:p.p},c);return p.t;});
        var ct={ps:cps,pn:x.compact?d.comps.map(function(cp){return cp.n;}):x.ps.map(function(p){return p.n;}),pf:x.compact?[]:x.ps.map(function(p){return p.fin;}),va:!x.compact&&x.ps.some(function(p){return p.va;}),
          acc:acc(x.m,'class'),owner:c,d:x,body:x.body,compact:!!x.compact,p:x.np,u:x.u};ct.sg=sig(n,cps.map(function(t){return erase(t,c);}));
        if(c.ctors.some(function(o){return o.sg===ct.sg;}))E((x.compact?'invalid compact constructor in record '+n+' (canonical constructor already declared)':'constructor '+show(n,cps)+' is already defined in '+c.kind+' '+n),u,'dup-ctor');
        if(c.kind==='record'){ct.canon=cps.join()===d.comps.map(function(cp){return cp.t;}).join();
          if(ct.canon&&!x.compact&&x.ps.map(function(p){return p.n;}).join()!==d.comps.map(function(cp){return cp.n;}).join())throw NS('a canonical constructor whose parameter names differ from the record components',x.p);
          if(ct.canon&&ct.acc!=='public'&&rank(ct.acc)<rank(acc(d.m,'class')))E('invalid '+(x.compact?'compact':'canonical')+' constructor in record '+n+' (attempting to assign stronger access privileges; was '+acc(d.m,'class')+')',u,'rec-acc');}
        c.ctors.push(ct);}});
    if(c.kind==='record'){d.comps.forEach(function(cp){if(!c.meths.some(function(m){return m.n===cp.n&&!m.ps.length;}))c.meths.push({n:cp.n,ps:[],pn:[],t:cp.t,m:['public'],st:false,owner:c,acc:'public',auto:'get',sg:sig(cp.n,[]),an:[]});
        else{var am=c.meths.filter(function(m){return m.n===cp.n&&!m.ps.length;})[0];if(am.acc!=='public')E('invalid accessor method in record '+n+' (accessor method must be public)',{u:am.u,p:am.p},'rec-accessor');
          else if(am.t!==cp.t)E('invalid accessor method in record '+n+' (return type of accessor method '+cp.n+'() must match the type of record component '+cp.n+')',{u:am.u,p:am.p},'rec-accessor');}});
      if(!c.meths.some(function(m){return m.sg==='toString()';}))c.meths.push({n:'toString',ps:[],pn:[],t:'String',m:['public'],st:false,owner:c,acc:'public',auto:'str',sg:'toString()',an:[]});
      if(!c.ctors.some(function(k){return k.canon;}))c.ctors.push({ps:d.comps.map(function(cp){return cp.t;}),pn:d.comps.map(function(cp){return cp.n;}),pf:[],acc:acc(d.m,'class'),owner:c,canon:true,auto:true,sg:'',p:d.np,u:d.u});}
    if(c.kind!=='interface'&&!c.ctors.length&&!c.anon)c.ctors.push({ps:[],pn:[],pf:[],acc:c.lib?'public':acc(d.m,'class')==='private'?'private':acc(d.m,'class'),owner:c,dflt:true,sg:sig(n,[]),p:d.np,u:d.u});});
  /* lookup */
  function fieldOf(c,n){var r=null;(function w(x,seen){if(!x||r||seen.indexOf(x.n)>=0)return;seen.push(x.n);x.fields.forEach(function(f){if(!r&&f.n===n)r=f;});if(!r){if(x.sup)w(T[x.sup],seen);x.ifs.forEach(function(t){w(T[base(t)],seen);});}})(c,[]);return r;}
  function methodsOf(c,n,ar){var out=[],seen=[];(function w(x,a){if(!x||seen.indexOf(x.n)>=0)return;seen.push(x.n);
      x.meths.forEach(function(m){if(m.n===n&&!out.some(function(o){return o.esg===sig(n,m.ps.map(function(t){return erase(subst(t,x,a),x);}));}))
        out.push({m:m,ps:m.ps.map(function(t){return subst(t,x,a);}),t:subst(m.t,x,a),esg:sig(n,m.ps.map(function(t){return erase(subst(t,x,a),x);}))});});
      if(x.sup)w(T[x.sup],[]);x.ifs.forEach(function(t){w(T[base(t)],targs(subst(t,x,a)));});if(x.kind==='interface')w(T.Object,[]);})(c,ar||[]);return out;}
  function where(c){return (c.kind==='interface'?'interface ':'class ')+cname(c);}
  function cname(c){return c.anon?c.n:c.n;}
  function pick(cs,at,args){var ok=cs.filter(function(k){var ps=k.ps,n=ps.length;if(k.m&&k.m.va||k.va){if(at.length<n-1)return false;}else if(at.length!==n)return false;
      for(var j=0;j<at.length;j++){var pt=(k.m&&k.m.va||k.va)&&j>=n-1?(at.length===n&&isArr(at[j])&&j===n-1?ps[n-1]:elem(ps[n-1])):ps[j];if(!assignable(at[j],pt,args[j]))return false;}return true;});
    if(ok.length>1){var ex=ok.filter(function(k){return k.ps.length===at.length&&k.ps.every(function(t,j){return t===at[j];});});if(ex.length)return ex[0];
      var best=ok.filter(function(k){return ok.every(function(o){return o===k||k.ps.every(function(t,j){return o.ps[j]===undefined||assignable(t,o.ps[j]);});});});return best[0]||ok[0];}
    return ok[0]||null;}
  /* class-level rules: overriding, abstract methods, @Override */
  function verb(sc,c){return sc.kind==='interface'&&c.kind!=='interface'?'implement':'override';}
  function allAbs(c){var out=[];(function w(x,a,seen){if(!x||seen.indexOf(x.n)>=0)return;seen.push(x.n);x.meths.forEach(function(m){if(m.abs)out.push({m:m,owner:x,esg:sig(m.n,m.ps.map(function(t){return erase(subst(t,x,a),x);}))});});
      if(x.sup)w(T[x.sup],[],seen);x.ifs.forEach(function(t){w(T[base(t)],targs(subst(t,x,a)),seen);});})(c,[],[]);return out;}
  function impl(c,esg,a){var r=null;(function w(x,ar,seen){if(!x||r||seen.indexOf(x.n)>=0)return;seen.push(x.n);x.meths.forEach(function(m){if(!r&&!m.abs&&!m.st&&sig(m.n,m.ps.map(function(t){return erase(subst(t,x,ar),x);}))===esg)r=m;});
      if(x.sup)w(T[x.sup],[],seen);x.ifs.forEach(function(t){w(T[base(t)],targs(subst(t,x,ar)),seen);});})(c,a||[],[]);return r;}
  function classRules(c){if(c.main||c.lib)return;var d=c.d;
    c.meths.forEach(function(m){if(m.auto)return;var found=null;
      (function w(x,a,seen){if(!x||found||seen.indexOf(x.n)>=0)return;seen.push(x.n);
        if(x!==c)x.meths.forEach(function(sm){if(found||sm.acc==='private'||sm.n!==m.n)return;var sp=sm.ps.map(function(t){return erase(subst(t,x,a),x);});
          if(sig(m.n,m.ps.map(function(t){return erase(t,c);}))===sig(m.n,sp))found={sm:sm,x:x,t:subst(sm.t,x,a)};});
        if(x.sup)w(T[x.sup],[],seen);(x.ifs||[]).forEach(function(t){w(T[base(t)],targs(t),seen);});if(x.kind==='interface'&&x!==T.Object)w(T.Object,[],seen);})(c,[],[]);
      var u={u:m.u,p:m.p},hd=show(m.n,m.ps)+' in '+cname(c)+' cannot ';
      if(found){var sm=found.sm,x=found.x,v=verb(x,c),tl=show(sm.n,sm.ps)+' in '+cname(x);
        if(x===T.Object&&c.kind==='interface'){}
        else if(m.st&&!sm.st)E(hd+v+' '+tl+'; overriding method is static',u,'ovr-static:'+m.n);
        else if(!m.st&&sm.st)E(hd+v+' '+tl+'; overridden method is static',u,'ovr-st2:'+m.n);
        else if(!m.st&&sm.m.indexOf('final')>=0)E(hd+v+' '+tl+'; overridden method is final',u,'ovr-final:'+m.n);
        else if(!m.st&&!(m.t===found.t||(!isPrim(m.t)&&!isPrim(found.t)&&sub(m.t,found.t))))E(hd+v+' '+tl+'; return type '+m.t+' is not compatible with '+found.t,u,'ovr-ret:'+m.n);
        else if(!m.st&&rank(m.acc)<rank(sm.acc))E(hd+v+' '+tl+'; attempting to assign weaker access privileges; was '+sm.acc,u,'ovr-acc:'+c.n+':'+m.n+':'+sm.acc);}
      if(m.an.indexOf('Override')>=0&&!m.st&&!found)E('method does not override or implement a method from a supertype',{u:m.u,p:m.d.p},'noovr:'+m.n);});
    if(!c.abs){var miss=null;allAbs(c).forEach(function(a){if(!miss&&!impl(c,a.esg))miss=a;});
      if(miss&&!(c.kind!=='record'&&miss.owner===c))E(cname(c)+' is not abstract and does not override abstract method '+show(miss.m.n,miss.m.ps)+' in '+cname(miss.owner),{u:d.u,p:d.np},'notabs:'+c.n+':'+miss.m.n);}
    if(c.d.an&&c.d.an.indexOf('FunctionalInterface')>=0){var n1=allAbs(c).filter(function(a){return a.owner!==T.Object;}).length;if(c.kind!=='interface'||n1!==1)E('Unexpected @FunctionalInterface annotation',{u:d.u,p:d.p},'fi');}}
  Object.keys(T).forEach(function(n){classRules(T[n]);});
  /* bodies */
  var curTop=null;
  function Env(c,st,o){var e={c:c,st:st,sc:[{}],early:false,ctor:null,ret:null,asg:null,top:curTop};for(var k in o)e[k]=o[k];return e;}
  function look(env,n){for(var k=env.sc.length-1;k>=0;k--)if(env.sc[k].hasOwnProperty(n))return env.sc[k][n];return null;}
  function decl(env,n,t,fin,node,kind){if(look(env,n))E('variable '+n+' is already defined in '+(env.where||'method main(String[])'),node,'dup-local:'+n);env.sc[env.sc.length-1][n]={t:t,fin:fin,kind:kind||'local'};}
  function desc(e){return e.k==='name'?(e.r==='l'?'variable '+e.n+' of type '+e.ty:e.r==='f'?'variable '+e.n+' of type '+e.ty:''):'';}
  function argT(env,a){return a.map(function(x){return ty(x,env);});}
  function callErr(cs,at,n,loc,node,owner){var nm=n,sh=at.map(shown).join(',');
    if(!cs.length){E('cannot find symbol: method '+nm+'('+sh+')'+(loc?', location: '+loc:''),node,'sym:method:'+n);return;}
    if(cs.length===1){var k=cs[0];var arity=(k.m&&k.m.va)?at.length>=k.ps.length-1:at.length===k.ps.length;
      if(arity){for(var j=0;j<at.length;j++){var pt=k.ps[Math.min(j,k.ps.length-1)];if(k.m&&k.m.va&&j>=k.ps.length-1&&!(at.length===k.ps.length&&isArr(at[j])))pt=elem(pt);
          if(!assignable(at[j],pt)){E(conv(at[j],pt),node,'incompat:'+at[j]+':'+pt);return;}}}
      E('method '+nm+' in '+where(owner||k.m.owner)+' cannot be applied to given types; required: '+(k.ps.length?k.ps.map(function(t){return t.replace(/<.*?>/g,'');}).join(','):'no arguments')+', found: '+(at.length?sh:'no arguments'),node,'args:'+n);return;}
    E('no suitable method found for '+nm+'('+sh+')',node,'nosuit:'+n);}
  function conv(a,b){if(isNum(a)&&isNum(b))return 'incompatible types: possible lossy conversion from '+a+' to '+b;return 'incompatible types: '+shown(a)+' cannot be converted to '+b;}
  function ctorErr(c,cs,at,node,pre){var sh=at.map(shown).join(',');if(cs.length===1){var k=cs[0];
      if(at.length===k.ps.length){for(var j=0;j<at.length;j++)if(!assignable(at[j],k.ps[j])){E(conv(at[j],k.ps[j]),node,'incompat:'+at[j]+':'+k.ps[j]);return;}}
      E('constructor '+c.n+' in '+(c.kind==='record'?'record ':'class ')+c.n+' cannot be applied to given types; required: '+(k.ps.length?k.ps.join(','):'no arguments')+', found: '+(at.length?sh:'no arguments'),node,(pre||'ctor')+':'+c.n);return;}
    E('no suitable constructor found for '+c.n+'('+sh+')',node,'nosuit-ctor:'+c.n);}
  function access(owner,a,env){if(a==='public'||a==='package'||a==='protected')return true;var t=env.top;return t&&(t===owner||outer(owner)===t);}
  function outer(c){return c&&c.outer?c.outer:c;}
  function ty(e,env,recv){var t=ty0(e,env);if(t.charAt(0)==='#'&&!recv){E('cannot find symbol: variable '+(e.n||t.slice(1))+', location: '+where(env.c),e,'sym:variable:'+(e.n||''));t='Object';}e.ty=t;return t;}
  function ty0(e,env){var c=env.c;switch(e.k){
    case 'lit':return e.t;
    case 'this':if(env.st){E('non-static variable this cannot be referenced from a static context',e,'static-this');return c.n;}
      if(env.early){E('cannot reference this before supertype constructor has been called',e,'early:this');}return c.n;
    case 'name':{var l=look(env,e.n);if(l){if(l.ni&&!env.lhs)throw NI(e);e.r='l';e.loc=l;return l.t;}var f=fieldOf(c,e.n);if(!f&&c.outerEnv){var of=look(c.outerEnv,e.n);if(of)throw NS('using a local variable of main inside the anonymous class',e.p);}
        if(f){if(!access(f.owner,f.acc,env)){E(e.n+' has private access in '+f.owner.n,e,'priv:'+e.n);return f.t;}e.r=f.st?'sf':'f';e.f=f;
          if(!f.st&&env.st){E('non-static variable '+e.n+' cannot be referenced from a static context',e,'static-var:'+e.n);}
          else if(!f.st&&env.early&&!(env.lhs&&f.owner===c&&!f.init)){E('cannot reference '+e.n+' before supertype constructor has been called',e,'early:'+e.n);}
          return subst(f.t,f.owner,[]);}
        if(T[e.n]||e.n==='System'||e.n==='String'){e.r='t';return '#'+e.n;}
        E('cannot find symbol: variable '+e.n+', location: '+where(c),e,'sym:variable:'+e.n);return 'Object';}
    case 'field':{if(e.o.k==='name'&&e.o.n==='System'&&!look(env,'System')&&e.n==='out'){e.sys=true;return '#out';}
        var ot=ty(e.o,env,true);if(ot==='#String'){E('cannot find symbol: variable '+e.n+', location: class String',e,'sym:variable:'+e.n);return 'Object';}
        if(ot.charAt(0)==='#'){var tc=T[ot.slice(1)],sf=tc&&fieldOf(tc,e.n);if(!sf){E('cannot find symbol: variable '+e.n+', location: '+where(tc),e,'sym:variable:'+e.n);return 'Object';}
          if(!sf.st)E('non-static variable '+e.n+' cannot be referenced from a static context',e,'static-var:'+e.n);if(!access(sf.owner,sf.acc,env))E(e.n+' has private access in '+sf.owner.n,e,'priv:'+e.n);e.f=sf;e.r='sf';return sf.t;}
        if(isArr(ot)){if(e.n==='length'){e.len=true;return 'int';}E('cannot find symbol: variable '+e.n+', location: class '+ot,e,'sym:variable:'+e.n);return 'Object';}
        if(isPrim(ot)){E(ot+' cannot be dereferenced',e,'deref');return 'Object';}
        if(ot==='String'||ot==='null'){E('cannot find symbol: variable '+e.n+', location: class String',e,'sym:variable:'+e.n);return 'Object';}
        var oc=T[base(ot)],ff=oc&&fieldOf(oc,e.n);if(!ff){E('cannot find symbol: variable '+e.n+', location: '+(desc(e.o)||where(oc)),e,'sym:variable:'+e.n);return 'Object';}
        if(!access(ff.owner,ff.acc,env))E(e.n+' has private access in '+ff.owner.n,e,'priv:'+e.n);
        if(env.early&&e.o.k==='this'&&!(env.lhs&&ff.owner===c&&!ff.init)){}
        e.f=ff;e.r=ff.st?'sf':'f';return subst(ff.t,ff.owner,targs(ot));}
    case 'call':return tcall(e,env);
    case 'new':return tnew(e,env);
    case 'arr':{if(!env.want||!isArr(env.want)){E('illegal initializer for '+(env.want||'Object'),e,'arrinit');return 'Object';}var et=elem(env.want),w=env.want;e.t=w;
        e.e.forEach(function(x){env.want=isArr(et)?et:null;var xt=ty(x,env);env.want=w;if(!assignable(xt,et,x))E(conv(xt,et),x.u?x:e,'incompat:'+xt+':'+et,blameOf(xt));});return w;}
    case 'bin':{var a=ty(e.l,env),b=ty(e.r,env),op=e.op;
        if(op==='+'&&(a==='String'||b==='String')){if(a==='void'||b==='void'){E("'void' type not allowed here",e,'void');}return 'String';}
        if(['+','-','*','/','%'].indexOf(op)>=0){if(isNum(a)&&isNum(b))return numUp(a,b);E("bad operand types for binary operator '"+op+"'",e,'badop:'+op);return 'int';}
        if(['<','>','<=','>='].indexOf(op)>=0){if(isNum(a)&&isNum(b))return 'boolean';E("bad operand types for binary operator '"+op+"'",e,'badop:'+op);return 'boolean';}
        if(op==='=='||op==='!='){if((isNum(a)&&isNum(b))||(a==='boolean'&&b==='boolean')||(!isPrim(a)&&!isPrim(b)&&(sub(a,b)||sub(b,a))))return 'boolean';
          if(!isPrim(a)&&!isPrim(b))E('incomparable types: '+a+' and '+b,e,'incomparable');else E("bad operand types for binary operator '"+op+"'",e,'badop:'+op);return 'boolean';}
        if(a!=='boolean'||b!=='boolean')E("bad operand types for binary operator '"+op+"'",e,'badop:'+op);return 'boolean';}
    case 'un':{var x=ty(e.e,env);if(e.op==='!'){if(x!=='boolean')E("bad operand type "+x+" for unary operator '!'",e,'badop:!');return 'boolean';}
        if(!isNum(x)){E("bad operand type "+x+" for unary operator '"+e.op+"'",e,'badop:'+e.op);return 'int';}return x==='char'?'int':x;}
    case 'pre':case 'post':{var y=lv(e.e,env,e);if(!isNum(y))E("bad operand type "+y+" for unary operator '"+e.op+"'",e,'badop:'+e.op);return y;}
    case 'asg':{var lt=lv(e.l,env,e);var w2=env.want;env.want=lt;var rt=ty(e.r,env);env.want=w2;
        if(e.op==='='){if(!assignable(rt,lt,e.r))E(conv(rt,lt),e.r.u?e.r:e,'incompat:'+rt+':'+lt);}
        else if(e.op==='+='&&lt==='String'){}else if(!isNum(lt)||!isNum(rt))E("bad operand types for binary operator '"+e.op.charAt(0)+"'",e,'badop:'+e.op);return lt;}
    case 'cond':{var ct=ty(e.c,env);if(ct!=='boolean')E(conv(ct,'boolean'),e.c,'incompat:'+ct+':boolean');var ta=ty(e.a,env),tb=ty(e.b,env);
        if(ta===tb)return ta;if(isNum(ta)&&isNum(tb))return numUp(ta,tb);if(ta==='null')return tb;if(tb==='null')return ta;if(sub(ta,tb))return tb;if(sub(tb,ta))return ta;return 'Object';}
    case 'ctor':E('call to '+e.w+' must be first statement in constructor',e,'ctorcall');return 'void';
    case 'super':return c.sup||'Object';}
    return 'Object';}
  function blameOf(t){var c=T[base(t)];return c&&c.u?c.d.np:undefined;}
  function lv(x,env,e){if(x.k!=='name'&&x.k!=='field'){E('unexpected type',x,'lvalue');return 'int';}var was=env.lhs;env.lhs=true;var t=ty(x,env);env.lhs=was;
    if(x.k==='name'&&x.r==='l'){if(x.loc.ni&&e.op!=='=')throw NI(x);if(x.loc.fin&&x.loc.ni)throw NS('assigning a final local variable declared without a value. Give '+x.n+' its value where it is declared',x.p);if(x.loc.fin)E('cannot assign a value to final variable '+x.n,e,'final:'+x.n);if(x.loc.kind==='param'&&env.asgP)env.asgP[x.n]=1;return t;}
    var f=x.f;if(!f)return t;var viaThis=x.k==='name'||x.o.k==='this';
    if(f.fin){var inCtor=env.ctor&&!f.st&&f.owner===env.c&&viaThis&&!f.init&&!(f.comp&&env.ctor.compact);
      if(!inCtor)E('cannot assign a value to final variable '+f.n,e,'final:'+f.n);
      else if(e.op!=='='||env.asg[f.n]===2)throw NS('assigning a final field more than once or inside an if, loop or try',e.p);
      else if(env.asg[f.n]===1)E('variable '+f.n+' might already have been assigned',e,'twice:'+f.n);
      else env.asg[f.n]=env.cond?2:1;}
    return t;}
  function tcall(e,env){var c=env.c,at;
    if(e.o&&e.o.k==='field'&&e.o.o.k==='name'&&e.o.o.n==='System'&&e.o.n==='out'&&!look(env,'System')){at=argT(env,e.a);e.sys=e.n;
      if(e.n==='println'&&at.length<=1||e.n==='print'&&at.length===1){if(at[0]==='void')E("'void' type not allowed here",e.a[0],'void');return 'void';}
      E('no suitable method found for '+e.n+'('+at.map(shown).join(',')+')',e,'nosuit:'+e.n);return 'void';}
    var ot=null,stat=false,cls=c,loc=where(c),isSuper=false;
    if(e.o){if(e.o.k==='super'){if(env.st){E('non-static variable super cannot be referenced from a static context',e,'static-super');}isSuper=true;cls=T[c.sup||'Object'];loc='';}
      else{ot=ty(e.o,env,true);if(ot==='void'){E('void cannot be dereferenced',e,'deref');return 'Object';}
        if(ot==='#String'){at=argT(env,e.a);E('cannot find symbol: method '+e.n+'('+at.map(shown).join(',')+'), location: class String',e,'sym:method:'+e.n);return 'Object';}
        if(ot.charAt(0)==='#'){stat=true;cls=T[ot.slice(1)];loc=where(cls);}
        else if(isPrim(ot)){E(ot+' cannot be dereferenced',e,'deref');return 'Object';}
        else if(ot==='String'){at=argT(env,e.a);if(e.n==='length'&&!at.length){e.str='length';return 'int';}if(e.n==='isEmpty'&&!at.length){e.str='isEmpty';return 'boolean';}
          E('cannot find symbol: method '+e.n+'('+at.map(shown).join(',')+'), location: class String',e,'sym:method:'+e.n);return 'Object';}
        else if(isArr(ot)){cls=T.Object;loc='class '+ot;}
        else{cls=T[base(ot)];loc=desc(e.o)||where(cls);}}}
    at=argT(env,e.a);if(!cls)return 'Object';
    var cs=methodsOf(cls,e.n,ot&&!stat?targs(ot):[]);
    if(!e.o&&!cs.length&&c.outerEnv)throw NS('calling a method of main from inside the anonymous class',e.p);
    var k=pick(cs,at,e.a);if(!k){callErr(cs,at,e.n,loc,e,cls);return cs.length===1?cs[0].t:'Object';}
    var m=k.m;e.m=m;e.vs=k.esg;
    if(!access(m.owner,m.acc,env)){E(show(m.n,m.ps)+' has private access in '+m.owner.n,e,'priv:'+m.n);}
    if(isSuper&&m.abs)E('abstract method '+show(m.n,m.ps)+' in '+m.owner.n+' cannot be accessed directly',e,'superabs:'+m.n);
    if(!m.st&&(stat||(!e.o&&env.st)))E('non-static method '+show(m.n,m.ps)+' cannot be referenced from a static context',e,'static:'+m.n);
    if(!m.st&&!e.o&&env.early)throw NS('calling an instance method before the super(...) call',e.p);
    if(m.opq&&opq&&opq[m.owner.n+'.'+m.sg]===undefined){}
    return k.t;}
  function tnew(e,env){var b=base(e.t),c=T[b];if(!sym(e.t,{u:e.u,p:e.tp}))return 'Object';if(isPrim(b)||b==='String'&&!c){if(b==='String')throw NS('new String(...)',e.p);E("'(' or '[' expected",e,'expect:(');return 'Object';}
    var t=e.t;if(/<>$/.test(t)){if(!c.tp.length)E('cannot infer type arguments for '+b,e,'diamond');t=env.want&&base(env.want)===b?env.want:b;e.dia=true;}
    var at=argT(env,e.a);
    if(e.body){if(c.fin)E('cannot inherit from final '+b,e,'final-sup:'+b);var top=env.top||T.Main,k0=(anonN[top.n]=(anonN[top.n]||0)+1);
      var ad=e.body;ad.name='<anonymous '+top.n+'$'+k0+'>';var ac=mk(ad);ac.outer=top;ac.outerEnv=env;
      if(c.kind==='interface'){ac.sup='Object';ac.ifs=[t];if(at.length)E('anonymous class implements interface; cannot have arguments',e,'anon-args');}else ac.sup=b;
      T[ad.name]=ac;ad.members.forEach(function(x){if(x.k==='ctor')E('invalid method declaration; return type required',{u:x.u,p:x.np},'noret');});
      buildAnon(ac);classRules(ac);e.ac=ac;
      if(c.kind!=='interface'){var kk=pick(c.ctors,at,e.a);if(!kk)ctorErr(c,c.ctors,at,e);else{e.ct=kk;if(!access(c,kk.acc,env))E(show(b,kk.ps)+' has private access in '+b,e,'priv-ctor:'+b);}}
      bodies(ac);return t;}
    if(c.abs){E(b+' is abstract; cannot be instantiated',e,'inst:'+b);return t;}
    var k=pick(c.ctors,at,e.a);if(!k){ctorErr(c,c.ctors,at,e);return t;}
    if(!access(c,k.acc,env))E(show(b,k.ps)+' has private access in '+b,e,'priv-ctor:'+b);e.ct=k;return t;}
  function buildAnon(ac){var d=ac.d;d.members.forEach(function(x){if(x.k==='field'){x.vars.forEach(function(v){ac.fields.push({n:v.n,t:x.t,m:x.m,st:x.m.indexOf('static')>=0,fin:x.m.indexOf('final')>=0,init:v.e,owner:ac,p:v.p,u:x.u,acc:acc(x.m,'class'),d:x});});}
      else if(x.k==='method'){var ps=x.ps.map(function(p){sym(p.t,{u:x.u,p:p.p});return p.t;});if(x.t!=='void')sym(x.t,{u:x.u,p:x.np});
        if(!x.body){E(x.m.indexOf('abstract')>=0?ac.n+' is not abstract and does not override abstract method '+show(x.name,ps)+' in '+ac.n:'missing method body, or declare abstract',{u:x.u,p:x.np},'nobody:'+x.name);}
        var me={n:x.name,ps:ps,pn:x.ps.map(function(p){return p.n;}),pf:x.ps.map(function(p){return p.fin;}),va:x.ps.some(function(p){return p.va;}),t:x.t,m:x.m,st:x.m.indexOf('static')>=0,abs:false,owner:ac,d:x,body:x.body,an:x.an,p:x.np,u:x.u,acc:acc(x.m,'class')};
        me.sg=sig(x.name,ps.map(function(t){return erase(t,ac);}));if(ac.meths.some(function(o){return o.sg===me.sg;}))E('method '+show(x.name,ps)+' is already defined in class '+ac.n,{u:x.u,p:x.np},'dup-method:'+x.name);ac.meths.push(me);}});}
  /* statements; returns whether the statement can complete normally */
  function st(s,env){switch(s.k){
    case 'block':{env.sc.push({});var ok=true;for(var j=0;j<s.s.length;j++){if(!ok){E('unreachable statement',s.s[j],'unreachable');break;}ok=st(s.s[j],env);}env.sc.pop();return ok;}
    case 'empty':return true;
    case 'local':{var t=s.t;if(t==='var'){if(!s.e){E("cannot infer type for local variable "+s.n,s,'var');t='Object';}else if(s.e.k==='arr'){E("cannot infer type for local variable "+s.n,s,'var');t='Object';}}
        else if(!sym(t,s,null,where(env.c))){if(s.e)ty(s.e,env);decl(env,s.n,'Object',s.fin,{u:s.u,p:s.np});return true;}
        if(s.e){var w=env.want;env.want=t==='var'?null:t;var et=ty(s.e,env);env.want=w;if(t==='var'){if(et==='null'){E("cannot infer type for local variable "+s.n,s,'var');et='Object';}t=et;}
          else if(!assignable(et,t,s.e))E(conv(et,t),s.e.u?s.e:s,'incompat:'+et+':'+t,blameOf(et));}
        s.rt=t;decl(env,s.n,t,s.fin,{u:s.u,p:s.np});env.sc[env.sc.length-1][s.n].dec=s;if(!s.e)env.sc[env.sc.length-1][s.n].ni=true;return true;}
    case 'expr':{if(s.e.k==='ctor'){E('call to '+s.e.w+' must be first statement in constructor',s.e,'ctorcall');return true;}ty(s.e,env);return true;}
    case 'ret':{if(env.ctor&&env.ctor.compact){E('invalid compact constructor in record '+env.c.n+' (compact constructor must not have return statements)',s,'rec-ret');return false;}if(env.init){E('return outside method',s,'ret');return false;}if(!env.ret||env.ret==='void'){if(s.e){ty(s.e,env);if(env.ret==='void'||!env.ret)E('incompatible types: unexpected return value',s.e,'retval');}return false;}
        if(!s.e){E('missing return value',s,'noretval');return false;}var w2=env.want;env.want=env.ret;var rt=ty(s.e,env);env.want=w2;if(!assignable(rt,env.ret,s.e))E(conv(rt,env.ret),s.e,'incompat:'+rt+':'+env.ret);return false;}
    case 'if':{var ct=ty(s.c,env);if(ct!=='boolean')E(conv(ct,'boolean'),s.c,'incompat:'+ct+':boolean');env.cond++;var a=st(s.a,env),b=s.b?st(s.b,env):true;env.cond--;
        return a||b;}
    case 'throw':{var tt=ty(s.e,env);if(!sub(tt,'Throwable'))E(conv(tt,'Throwable'),s.e,'incompat:'+tt+':Throwable');
        else{var tc=T[base(tt)],chk=tc&&!sub(tt,'RuntimeException')&&!sub(tt,'Error');if(chk&&tt!=='null')E('unreported exception '+tt+'; must be caught or declared to be thrown',s,'checked');}return false;}
    case 'each':{var at=ty(s.e,env);if(!isArr(at)){E('for-each not applicable to expression type',s.e,'each');at='Object[]';}if(!sym(s.t,s,null,where(env.c)))at=s.t+'[]';var vt=s.t==='var'?elem(at):s.t;if(!assignable(elem(at),vt))E(conv(elem(at),vt),s,'incompat:'+elem(at)+':'+vt);
        s.rt=vt;env.sc.push({});decl(env,s.n,vt,s.fin,{u:s.u,p:s.np});env.cond++;st(s.s,env);env.cond--;env.sc.pop();return true;}
    case 'try':{var a1=st(s.b,env),any=a1;s.cs.forEach(function(cc){sym(cc.t,cc.b);if(!sub(cc.t,'Throwable'))E(conv(cc.t,'Throwable'),cc.b,'incompat');env.sc.push({});decl(env,cc.n,cc.t,false,cc.b);env.cond++;if(st(cc.b,env))any=true;env.cond--;env.sc.pop();});return any;}}
    return true;}
  function method(c,m){if(!m.body)return;curTop=outer(c);var env=Env(c,m.st,{ret:m.t,cond:0,where:'method '+show(m.n,m.ps)});
    m.ps.forEach(function(t,k){decl(env,m.pn[k],t,m.pf[k],{u:m.u,p:m.p},'param');});
    if(st(m.body,env)&&m.t!=='void')E('missing return statement',{u:m.u,p:m.body.end},'noreturn:'+m.n);}
  function blank(c){return c.fields.filter(function(f){return f.fin&&!f.st&&!f.init;});}
  function ctor(c,k){curTop=outer(c);var env=Env(c,false,{ret:'void',cond:0,ctor:k,asg:{},asgP:{},where:'constructor '+show(c.n,k.ps)});
    k.ps.forEach(function(t,j){decl(env,k.pn[j],t,k.pf[j],{u:k.u,p:k.p},'param');});
    var sup=T[c.sup],ss=k.body?k.body.s:[],ix=-1,j;for(j=0;j<ss.length;j++)if(ss[j].k==='expr'&&ss[j].e.k==='ctor'){ix=j;break;}
    if(c.kind==='record'&&ix>=0&&ss[ix].e.w==='super'){E('canonical constructor must not contain explicit constructor invocation',ss[ix],'rec-super');ix=-1;}
    if(c.kind==='record'&&!k.canon&&!k.auto&&(ix<0||ss[ix].e.w!=='this'))E('constructor is not canonical, so its first statement must invoke another constructor of class '+c.n,{u:k.u,p:k.p},'rec-noncanon');
    if(k.compact&&ix>=0)E('canonical constructor must not contain explicit constructor invocation',ss[ix],'rec-super');
    var delegate=ix>=0&&ss[ix].e.w==='this';
    if(k.body){env.sc.push({});env.early=ix>=0;var ok=true;
      for(j=0;j<ss.length;j++){var s=ss[j];if(!ok){E('unreachable statement',s,'unreachable');break;}
        if(j===ix){var ce=s.e,at=argT(env,ce.a),tc=ce.w==='this'?c:sup;env.early=false;
          if(tc){var kk=pick(tc.ctors,at,ce.a);if(!kk)ctorErr(tc,tc.ctors,at,ce);else{ce.ct=kk;if(!access(tc,kk.acc,env))E(show(tc.n,kk.ps)+' has private access in '+tc.n,ce,'priv-ctor:'+tc.n);}}continue;}
        if(s.k==='expr'&&s.e.k==='ctor'){E('only one explicit constructor invocation is allowed',s,'ctorcall');continue;}ok=st(s,env);}
      env.sc.pop();}
    if(ix<0&&sup&&!k.compact&&!(c.kind==='record')){var dk=pick(sup.ctors,[],[]);if(!dk){if(k.dflt)ctorErr(sup,sup.ctors,[],{u:c.u,p:c.d.np},'ctor-implicit');else ctorErr(sup,sup.ctors,[],{u:k.u,p:k.p},'ctor-implicit');}else{k.sk=dk;if(!access(sup,dk.acc,env))E(show(sup.n,dk.ps)+' has private access in '+sup.n,{u:k.u,p:k.p},'priv-ctor:'+sup.n);}}
    if(!delegate){var need=c.kind==='record'?(k.compact||k.auto?[]:c.fields.filter(function(f){return f.comp;})):blank(c);
      need.forEach(function(f){if(env.asg[f.n]===2)throw NS('assigning a final field inside an if, loop or try',k.p);if(env.asg[f.n]!==1){if(k.dflt)E('variable '+f.n+' not initialized in the default constructor',{u:f.u,p:f.p},'uninit:'+f.n);else E('variable '+f.n+' might not have been initialized',{u:k.u,p:k.body?k.body.end:k.p},'uninit:'+f.n+(env.asgP[f.n]?':self':''));}});}
    k.selfP=Object.keys(env.asgP);}
  function fieldInit(c,f){if(!f.init)return;curTop=outer(c);var env=Env(c,f.st,{init:true,cond:0,want:f.t,where:'class '+c.n});var t=ty(f.init,env);if(!assignable(t,f.t,f.init))E(conv(t,f.t),f.init.u?f.init:{u:f.u,p:f.p},'incompat:'+t+':'+f.t);}
  function bodies(c){c.fields.forEach(function(f){fieldInit(c,f);});c.meths.forEach(function(m){method(c,m);});if(c.kind!=='interface')c.ctors.forEach(function(k){ctor(c,k);});}
  Object.keys(T).forEach(function(n){var c=T[n];if(!c.lib&&!c.main&&!c.anon)bodies(c);});
  curTop=T.Main;var menv=Env(T.Main,true,{ret:'void',cond:0});M.menv=menv;decl(menv,'args','String[]',false,{u:false,p:0});
  main.forEach(function(s){if(errs.length&&s.probe)return;st(s,menv);});
  M.ok=!errs.length;}

/* ---- run main: objects, dispatch, constructors in Java order, exceptions; fields are keyed by declaring class ---- */
function Jx(o){this.o=o;}
function exec(M,main,opq){var T=M.T,out=[],line='',steps=0,depth=0,statics={},inited={};
  function tick(p){if(++steps>200000)throw NS('a program that runs this long; check for a call that never ends',p);}
  function dflt(t){return t==='boolean'?false:isNum(t)?0:null;}
  function wrap(v,t){if(t==='int'||t==='char')return v|0;if(t==='long'){if(Math.abs(v)>9007199254740991)throw NS('long values this large',0);return v<0?Math.ceil(v):Math.floor(v);}return v;}
  function qn(n){return QN[n]||n;}
  function isA(c,n){for(var x=c;x;x=x.sup?T[x.sup]:null){if(x.n===n)return true;}return false;}
  function obj(c){var o={c:c,f:{}};for(var x=c;x;x=x.sup?T[x.sup]:null)x.fields.forEach(function(f){if(!f.st)o.f[fk(f)]=dflt(f.t);});return o;}
  function thrw(n,msg){var o=obj(T[n]);o.f['Throwable.message']=msg===undefined?null:msg;throw new Jx(o);}
  function npe(msg){thrw('NullPointerException',msg);}
  function str(v,t,p){if(v===null||v===undefined)return 'null';if(typeof v==='string')return v;if(typeof v==='boolean')return String(v);
    if(typeof v==='number'){if(t==='double'){if(Math.abs(v)>=1e7||(v!==0&&Math.abs(v)<1e-3))throw NS('printing a double this large or this small',p);return Number.isInteger(v)?v+'.0':String(v);}
      return t==='char'?String.fromCharCode(v):String(v);}
    if(v.arr)throw NS('printing an array, which shows a memory-dependent hash code',p);var s=invoke(v,'toString()',[],p,null);return s===null?'null':s;}
  function cinit(c){if(!c||inited[c.n])return;inited[c.n]=1;if(c.sup)cinit(T[c.sup]);var e=env(c,null,0);
    c.fields.forEach(function(f){if(f.st){statics[fk(f)]=dflt(f.t);if(f.init)statics[fk(f)]=val(f.init,e,f.t);}});}
  function env(c,th,slot){return {c:c,th:th,sc:[{}],slot:slot};}
  function find(c,vs){for(var x=c;x;x=x.sup?T[x.sup]:null)for(var k=0;k<x.meths.length;k++){var m=x.meths[k];if(!m.abs&&!m.st&&m.sg===vs)return m;}
    var r=null;(function w(y,seen){if(!y||r||seen.indexOf(y.n)>=0)return;seen.push(y.n);y.meths.forEach(function(m){if(!r&&m.body&&!m.st&&m.sg===vs)r=m;});
      y.ifs.forEach(function(t){w(T[base(t)],seen);});if(y.sup)w(T[y.sup],seen);})(c,[]);return r;}
  function why(e){if(!e)return '';if(e.k==='name'){if(e.r==='l')return '"'+(e.loc.slot===undefined?e.n:'<local'+e.loc.slot+'>')+'"';if(e.r==='f')return '"this.'+e.n+'"';if(e.r==='sf')return '"'+e.f.owner.n+'.'+e.n+'"';}
    if(e.k==='field'&&e.f){var w=why(e.o);return w&&w.charAt(0)==='"'?'"'+w.slice(1,-1)+'.'+e.n+'"':'';}
    if(e.k==='this')return '"this"';if(e.k==='call'&&e.m)return 'the return value of "'+mdesc(e.m)+'"';return '';}
  function mdesc(m){return qn(m.owner.n)+'.'+m.n+'('+m.ps.map(function(t){t=t.replace(/<.*?>/g,'');return (m.owner.tp||[]).indexOf(t)>=0?'Object':t;}).join(', ')+')';}
  function invoke(o,vs,args,p,e,from){tick(p);if(o===null)npe('Cannot invoke "'+(e&&e.m?mdesc(e.m):vs)+'" because '+(why(e&&e.o)||'value')+' is null');
    var m=find(from?T[from.sup]:o.c,vs);if(!m)throw NS('this call',p);return call(m,o,args,p);}
  function call(m,o,args,p){var key=m.owner.n+'.'+m.sg;if(opq&&opq[key])throw new Problem('limit','not supported in this practice editor: '+opq[key].msg,p,opq[key].note);
    if(m.auto==='get')return o.f[m.owner.n+'.'+m.n];
    if(m.auto==='str')return m.owner.n+'['+m.owner.fields.filter(function(f){return f.comp;}).map(function(f){return f.n+'='+str(o.f[fk(f)],f.t,p);}).join(', ')+']';
    if(m.owner===T.Object){if(m.n==='toString')throw NS('printing an object whose class does not declare toString(): Java would print its class name and a hash code that changes from run to run',p);throw NS('Object.'+m.n+'()',p);}
    if(m.owner.n==='Throwable'&&m.n==='getMessage')return o.f['Throwable.message'];
    if(++depth>300){depth=0;thrw('StackOverflowError');}
    var e=env(m.owner,m.st?null:o,m.st?0:1);bind(e,m.pn,m.ps,args);
    try{run(m.body,e);}catch(r){depth--;if(r&&r.ret)return r.v;throw r;}depth--;return undefined;}
  function bind(e,pn,ps,args){pn.forEach(function(n,k){e.sc[0][n]={v:args[k],slot:e.slot};e.slot+=ps[k]==='long'||ps[k]==='double'?2:1;});}
  function inits(c,o){var e=env(c,o,1);c.fields.forEach(function(f){if(!f.st&&f.init)o.f[fk(f)]=val(f.init,e,f.t);});}
  function pick0(c){return c.ctors.filter(function(k){return !k.ps.length;})[0]||c.ctors[0];}
  function construct(c,k,args,o,p){tick(p);if(c.lib){if(isA(c,'Throwable'))o.f['Throwable.message']=args.length?args[0]:null;return;}
    if(c.kind==='record'&&(k.auto||k.compact)){var e0=env(c,o,1);bind(e0,k.pn,k.ps,args);if(k.compact){try{run(k.body,e0);}catch(r){if(!(r&&r.ret))throw r;}}
      k.pn.forEach(function(n){o.f[c.n+'.'+n]=e0.sc[0][n].v;});return;}
    var sup=T[c.sup];if(k.dflt||!k.body){if(sup)construct(sup,k.sk||pick0(sup),[],o,p);inits(c,o);return;}
    var e=env(c,o,1);bind(e,k.pn,k.ps,args);var ss=k.body.s,ix=-1;ss.forEach(function(s,j){if(ix<0&&s.k==='expr'&&s.e.k==='ctor')ix=j;});
    if(ix<0){if(sup&&c.kind!=='record')construct(sup,k.sk||pick0(sup),[],o,p);inits(c,o);}
    e.sc.push({});try{ss.forEach(function(s,j){if(j===ix){var ce=s.e,a=argv(ce.a,ce.ct.ps,ce.ct.va,e);
        if(ce.w==='this')construct(c,ce.ct,a,o,p);else{construct(sup,ce.ct,a,o,p);inits(c,o);}return;}run(s,e);});}
    catch(r){if(!(r&&r.ret))throw r;}}
  function make(c,k,args,p){cinit(c);var o=obj(c);construct(c,k,args,o,p);return o;}
  function cell(e,n){for(var k=e.sc.length-1;k>=0;k--)if(e.sc[k].hasOwnProperty(n))return e.sc[k][n];return null;}
  function run(s,e){tick(s.p);switch(s.k){
    case 'block':{e.sc.push({});var sl=e.slot;try{s.s.forEach(function(x){run(x,e);});}finally{e.sc.pop();e.slot=sl;}return;}
    case 'empty':return;
    case 'local':{var c={v:s.e?val(s.e,e,s.rt):undefined,slot:e.slot};e.sc[e.sc.length-1][s.n]=c;e.slot+=s.rt==='long'||s.rt==='double'?2:1;return;}
    case 'expr':val(s.e,e);return;
    case 'ret':throw {ret:true,v:s.e?val(s.e,e,s.rt):undefined};
    case 'if':if(val(s.c,e))run(s.a,e);else if(s.b)run(s.b,e);return;
    case 'throw':{var x=val(s.e,e);if(x===null)npe('Cannot throw exception because '+(why(s.e)||'value')+' is null');throw new Jx(x);}
    case 'each':{var a=val(s.e,e);if(a===null)npe('Cannot read the array length because '+(why(s.e)||'value')+' is null');var sl2=e.slot;
      a.arr.forEach(function(v){tick(s.p);e.sc.push({});e.sc[e.sc.length-1][s.n]={v:v,slot:sl2+3};e.slot=sl2+4;try{run(s.s,e);}finally{e.sc.pop();e.slot=sl2;}});return;}
    case 'try':{try{run(s.b,e);}catch(x){if(!(x instanceof Jx))throw x;var h=null;s.cs.forEach(function(cc){if(!h&&isA(x.o.c,base(cc.t)))h=cc;});if(!h)throw x;
      e.sc.push({});e.sc[e.sc.length-1][h.n]={v:x.o,slot:e.slot};try{run(h.b,e);}finally{e.sc.pop();}}return;}}}
  function val(x,e,want){var v=val0(x,e);return want&&isNum(want)&&typeof v==='number'?wrap(v,want):v;}
  function setv(x,e,v){if(x.k==='name'&&x.r==='l'){cell(e,x.n).v=v;return;}
    if(x.r==='sf'){cinit(x.f.owner);statics[fk(x.f)]=v;return;}
    var o=x.k==='name'?e.th:val(x.o,e);if(o===null)npe('Cannot assign field "'+x.n+'" because '+(why(x.o)||'value')+' is null');o.f[fk(x.f)]=v;}
  function val0(x,e){tick(x.p);switch(x.k){
    case 'lit':return x.v;
    case 'this':return e.th;
    case 'name':{if(x.r==='l'){var c=cell(e,x.n);x.loc.slot=c?c.slot:undefined;return c?c.v:undefined;}if(x.r==='sf'){cinit(x.f.owner);return statics[fk(x.f)];}return e.th.f[fk(x.f)];}
    case 'field':{if(x.r==='sf'){cinit(x.f.owner);return statics[fk(x.f)];}var o=val(x.o,e);
      if(o===null)npe(x.len?'Cannot read the array length because '+(why(x.o)||'value')+' is null':'Cannot read field "'+x.n+'" because '+(why(x.o)||'value')+' is null');return x.len?o.arr.length:o.f[fk(x.f)];}
    case 'call':{if(x.sys){var sv=x.a.length?str(val(x.a[0],e),x.a[0].ty,x.p):'';if(x.sys==='println'){out.push(line+sv);line='';}else line+=sv;return;}
      if(x.str){var so=val(x.o,e);if(so===null)npe('Cannot invoke "String.'+x.str+'()" because '+(why(x.o)||'value')+' is null');return x.str==='length'?so.length:so.length===0;}
      var m=x.m,args;if(m.st){args=argv(x.a,m.ps,m.va,e);cinit(m.owner);return call(m,null,args,x.p);}
      if(x.o&&x.o.k==='super'){args=argv(x.a,m.ps,m.va,e);return invoke(e.th,x.vs,args,x.p,x,e.c);}
      var o2=x.o?val(x.o,e):e.th;args=argv(x.a,m.ps,m.va,e);return invoke(o2,x.vs,args,x.p,x);}
    case 'new':{if(x.ac){var ac=x.ac,sc=T[ac.sup],o3=obj(ac),sa=x.ct?argv(x.a,x.ct.ps,x.ct.va,e):[];cinit(ac);construct(sc,x.ct||pick0(sc),sa,o3,x.p);inits(ac,o3);return o3;}
      var c2=T[base(x.t)],k=x.ct;return make(c2,k,argv(x.a,k.ps,k.va,e),x.p);}
    case 'arr':return {arr:x.e.map(function(y){return val(y,e,elem(x.t));}),t:x.t};
    case 'bin':{var op=x.op;if(op==='&&')return !!val(x.l,e)&&!!val(x.r,e);if(op==='||')return !!val(x.l,e)||!!val(x.r,e);
      var a=val(x.l,e),b=val(x.r,e);if(op==='+'&&x.ty==='String')return str(a,x.l.ty,x.p)+str(b,x.r.ty,x.p);
      if(op==='==')return a===b;if(op==='!=')return a!==b;if(op==='<')return a<b;if(op==='>')return a>b;if(op==='<=')return a<=b;if(op==='>=')return a>=b;
      return arith(op,a,b,x.ty);}
    case 'un':{var u=val(x.e,e);if(x.op==='!')return !u;if(x.op==='-')return wrap(-u,x.ty);return u;}
    case 'pre':case 'post':{var old=val(x.e,e),nv=wrap(old+(x.op==='++'?1:-1),x.ty);setv(x.e,e,nv);return x.k==='pre'?nv:old;}
    case 'asg':{var r=val(x.r,e,x.op==='='?x.l.ty:null),nv2;
      if(x.op==='=')nv2=r;else{var cur=val(x.l,e);nv2=x.op==='+='&&x.l.ty==='String'?str(cur,'String',x.p)+str(r,x.r.ty,x.p):wrap(arith(x.op.charAt(0),cur,r,numUp(x.l.ty,x.r.ty)),x.l.ty);}
      setv(x.l,e,nv2);return nv2;}
    case 'cond':return val(x.c,e)?val(x.a,e,x.ty):val(x.b,e,x.ty);}
    return null;}
  function argv(a,ps,va,e){var n=ps.length;if(va&&!(a.length===n&&isArr(a[n-1].ty))){var fixed=a.slice(0,n-1).map(function(y,k){return val(y,e,ps[k]);});
      return fixed.concat([{arr:a.slice(n-1).map(function(y){return val(y,e,elem(ps[n-1]));}),t:ps[n-1]}]);}return a.map(function(y,k){return val(y,e,ps[k]);});}
  function arith(op,a,b,t){var r;if(op==='+')r=a+b;else if(op==='-')r=a-b;else if(op==='*')r=t==='int'?Math.imul(a,b):a*b;
    else{if(t!=='double'&&b===0)thrw('ArithmeticException','/ by zero');r=op==='/'?(t==='double'?a/b:Math.trunc(a/b)):a%b;}return wrap(r,t);}
  var me=env(T.Main,null,0);me.sc[0].args={v:{arr:[],t:'String[]'},slot:0};me.slot=1;
  try{main.forEach(function(s){run(s,me);});}
  catch(x){if(!(x instanceof Jx))throw x;var mo=x.o.f['Throwable.message'];out.push(line+'Exception in thread "main" '+qn(x.o.c.n)+(mo!==null&&mo!==undefined?': '+mo:''));line='';return out.join('\n');}
  if(line)out.push(line);return out.join('\n');}

/* ---- page rules: keep starter parts, task conditions, extra runs, notes ---- */
function code(t){return t.map(function(x){return x.v;}).join(' ');}
function parts(ds,tk,ref){var a=ref.split('.'),hd=/\{$/.test(a[0]),tn=a[0].replace(/\{$/,''),out=[];
  ds.forEach(function(d){if(d.name!==tn)return;if(a.length===1)out.push(code(tk.slice(d.ti,hd?d.hj:d.tj)));
    else d.members.forEach(function(m){var n=m.k==='ctor'?'<init>':m.k==='field'?m.vars[0].n:m.name;if(n===a[1])out.push(code(tk.slice(m.ti,m.tj)));});});return out;}
function keep(user,utk,st,stk){(C.keep||[]).forEach(function(k){var ok;
    if(C.mode==='stmt'){var a=user[0],b=st[0];ok=a&&b&&a.k==='local'&&b.k==='local'&&a.n===b.n&&a.t===b.t;}
    else ok=parts(user,utk,k.of).join('|')===parts(st,stk,k.of).join('|');
    if(!ok)throw new Problem('limit','not supported in this practice editor: '+k.msg,utk.length?utk[0].p:0,k.note);});}
function meth(M,ref){var a=ref.split('.'),c=M.T[a[0]];if(!c||!c.u)return [];return c.meths.filter(function(m){return !m.auto&&(m.sg===a[1]||m.n===a[1]);});}
function holds(M,p,run){var k=Object.keys(p)[0],v=p[k],T=M.T;function cls(n){var c=T[n];return c&&c.u?c:null;}
  switch(k){
  case 'not':return !holds(M,v,run);
  case 'all':return v.every(function(q){return holds(M,q,run);});
  case 'any':return v.some(function(q){return holds(M,q,run);});
  case 'has':return meth(M,v).length>0;
  case 'annot':return meth(M,v[0]).length>0&&meth(M,v[0]).every(function(m){return m.an.indexOf(v[1])>=0;});
  case 'mod':{var a=v[0].split('.'),c=cls(a[0]);if(!c)return false;if(a.length===1)return c.d.m.indexOf(v[1])>=0;
    var f=c.fields.filter(function(x){return x.n===a[1];});if(f.length)return f.every(function(x){return x.m.indexOf(v[1])>=0;});var ms=meth(M,v[0]);return ms.length>0&&ms.every(function(m){return m.m.indexOf(v[1])>=0||(v[1]==='abstract'&&m.abs);});}
  case 'ext':{var c2=cls(v[0]);return !!c2&&c2.sup===v[1];}
  case 'impl':{var c3=cls(v[0]);return !!c3&&c3.ifs.some(function(t){return base(t)===v[1];});}
  case 'field':{var c4=cls(v[0]);return !!c4&&c4.fields.some(function(f){return !f.st&&base(f.t)===v[1];});}
  case 'declares':{var a2=v.split('.'),c5=cls(a2[0]);return !!c5&&c5.fields.some(function(f){return f.n===a2[1]&&!f.comp;});}
  case 'init':{var a3=v.split('.'),c6=cls(a3[0]);return !!c6&&c6.fields.some(function(f){return f.n===a3[1]&&!!f.init;});}
  case 'compact':{var c7=cls(v);return !!c7&&c7.ctors.some(function(x){return x.compact;});}
  case 'anon':return !!M.anonOf&&M.anonOf[v]===true;
  case 'diamond':return !!M.dia;
  case 'ctorParam':{var c8=cls(v[0]);return !!c8&&c8.ctors.some(function(x){return !x.dflt&&x.ps.some(function(t){return t===v[1];});});}
  case 'setsParam':{var c9=cls(v);return !!c9&&c9.ctors.some(function(x){return x.selfP&&x.selfP.length>0;});}
  case 'loop':return meth(M,v).some(function(m){return /"k":"each"/.test(JSON.stringify(m.body,function(k,x){return k==='ty'||k==='m'||k==='f'||k==='loc'||k==='ct'||k==='ac'?undefined:x;}));});
  case 'out':return run===v;
  case 'starts':return typeof run==='string'&&run.indexOf(v)===0;}
  throw new Error('unknown condition '+k);}
function note(code){var n=C.notes||{},c=code;while(c){if(n[c]!==undefined)return n[c];var j=c.lastIndexOf(':');if(j<0)break;c=c.slice(0,j);}return undefined;}
function build(tk,probe){var lib=parse(lex(LIB),false);lib.forEach(function(d){d.lib=true;});
  var ctx=C.ctx?parse(lex(C.ctx),false):[],pc=probe&&probe.ctx?parse(lex(probe.ctx),false):[],main=parse(lex(probe?probe.main:C.main),false,true),user;
  if(C.mode==='stmt'){user=[];main=parse(tk,true,true).concat(main);}else user=parse(tk,true);
  var M=new Model([lib,ctx,user,pc],main);M.user=user;M.main=main;
  if(C.mode==='stmt'){M.anonOf={};main.forEach(function(s){if(s.u&&s.k==='local')M.anonOf[s.n]=!!(s.e&&s.e.k==='new'&&s.e.body);});}
  (function walk(o){if(!o||typeof o!=='object')return;if(o.k==='new'&&o.dia&&o.u)M.dia=true;for(var k in o)if(k!=='ac'&&k!=='m'&&k!=='f'&&k!=='ct'&&k!=='loc'&&k!=='sk')walk(o[k]);})(user.length?user:main);
  return M;}
function analyse(src){var tk=lex(src);if(!tk.length)throw new Problem('error','error: the editor is empty. '+C.emptyHint,0);
  balance(tk,src.length);vocab(tk);starter();
  var off=C.ty?typed(tk,depths(tk)):-1;if(off>=0)throw new Problem('limit','not supported in this practice editor: code outside the braces of a class, interface or record. Each field, constructor and method belongs inside the braces of its type.',tk[off].p);
  if(C.ty){var dp=depths(tk);for(var q=0;q<tk.length;q++)if(dp[q]>0&&DECL.indexOf(tk[q].v)>=0&&!(q>0&&tk[q-1].v==='.'))throw NS('a class, interface or record declared inside another type. Declare each type on its own, outside the braces of the others',tk[q].p);}
  try{var M=build(tk),st=C.mode==='stmt'?parse(C.st,false,true):parse(C.st,false);keep(C.mode==='stmt'?M.main.filter(function(s){return s.u;}):M.user,tk,st,C.st);
    if(M.errs.length){var e=M.errs.filter(function(x){return x.pos>=0;}).sort(function(a,b){return a.pos-b.pos;})[0]||M.errs[0];
      throw new Problem('error','error: '+e.msg,e.pos>=0?e.pos:tk[0].p,note(e.code));}
    var out=exec(M,M.main,C.opaque),miss=false,why;
    if(out===C.target){(C.need||[]).some(function(n){if(!holds(M,n.if,out)){miss=true;why=n.note;return true;}});
      if(!miss)(C.probe||[]).some(function(p){var P=build(lex(src),p),o=P.errs.length?null:exec(P,P.main,C.opaque);if(o!==p.out){miss=true;why=p.note;return true;}});}
    if(why===undefined)(C.explain||[]).some(function(x){if(holds(M,x.if||{all:[]},out)){why=x.note;return true;}});
    return {v:{out:out,note:why,miss:miss},caps:{}};}
  catch(x){if(x instanceof Problem)throw x;throw NS('this code',tk[0].p);}}
