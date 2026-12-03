/* Aliasing in main, wherever it is written, whatever else the checker could not follow (F3d, review r5 COE-R5-CLS-01/02):
   one Book variable assigned to another (`b = a;`, `Book c = a;`) or from a Book field of Shelf, or a Book from a helper of this file that hands back an
   object it did not create on that call (a parameter, a field, `this`, or a local set from one of those). A helper that
   creates the object with new and returns it is not judged here. Returns {msg, copy: a variable copy}, or null. */
function jcAlias(m,J,v){var ID=/^[A-Za-z_$][\w$]*$/,bk={},k;
  for(k=0;k+2<v.length;k++){if(v[k]==='Book'&&v[k-1]!=='.'&&ID.test(v[k+1])&&['=',';',','].indexOf(v[k+2])>=0)bk[v[k+1]]=1;if(v[k]==='var'&&ID.test(v[k+1])&&v[k+2]==='='&&v[k+3]==='new'&&v[k+4]==='Book')bk[v[k+1]]=1;}
  /* follow-up F1: every name of a declarator list (`Book a = new Book(), b = a;`) is a Book variable too */
  Object.keys(jcBooks(v).decl).forEach(function(n){bk[n]=1;});
  var sh=J.type(m,'Shelf'),fb=function(w){var f=sh&&J.field(sh,w);return !!f&&f.type==='Book';};
  /* follow-up F2: `Book c = a;` declaring a fresh variable, once two objects are made with new, is a second name for one of
     them; a variable that held its own object and is given another's reference (`b = a;`) still fails */
  var nb=jcBooks(v),made={};nb.names.forEach(function(t){made[t.join(' ')]=1;});
  for(k=1;k+3<v.length;k++){if(v[k+1]==='='&&(bk[v[k+2]]||fb(v[k+2]))&&[';',')',','].indexOf(v[k+3])>=0&&v[k-1]!=='.'&&(bk[v[k]]||v[k-1]==='var')){if(nb.names.length>=2&&!made[v[k]]&&['Book','var',','].indexOf(v[k-1])>=0)continue;return {copy:1,msg:'`'+v[k]+' = '+v[k+2]+';` copies the reference, so `'+v[k]+'` and `'+v[k+2]+'` point to the same object and one title replaces the other. Give each variable its own `new Book()`.'};}}
  var ts=m.types;function meth(nm){var r=null;ts.forEach(function(u){u.methods.forEach(function(h){if(!r&&h.name===nm&&h.type==='Book'&&h.body)r=h;});});return r;}
  function stale(h){var hv=J.vals(h.body),ps=h.params.map(function(p){return p.name;});
    function old(n,d){if(n==='this'||ps.indexOf(n)>=0)return true;for(var j=1;j<hv.length;j++){if(hv[j]===n&&hv[j+1]==='='&&(hv[j-1]==='Book'||hv[j-1]==='var')){var e=hv.indexOf(';',j),val=hv.slice(j+2,e);return val.length===1&&d<4?old(val[0],d+1):false;}}return ts.some(function(u){return !!J.field(u,n);});}
    for(var j=0;j<hv.length;j++){if(hv[j]!=='return')continue;var e=hv.indexOf(';',j),ex=hv.slice(j+1,e);if(ex.length===1&&ID.test(ex[0])&&old(ex[0],0))return ex[0];if(ex.length===3&&ex[1]==='.'&&ts.some(function(u){return u.name===ex[0]&&J.field(u,ex[2]);}))return ex.join('');}return null;}
  for(k=0;k+2<v.length;k++){if(v[k]!=='=')continue;var q=k+1;if((v[q]==='Shelf'||v[q]==='Book')&&v[q+1]==='.')q+=2;if(!ID.test(v[q]||'')||v[q+1]!=='(')continue;var h=meth(v[q]),w=h&&stale(h);if(w)return {msg:'`'+h.name+'` hands back an object that already exists (`'+w+'`), not a new one, so two variables can point to the same `Book`. Create each book with `new Book()`.'};}
  return null;}
/* Book objects made with new in main, each bound to its own name (follow-up F1, COE-CLS-02/COS-CLS-02/COE-R5-CLS-03):
   `Book a = new Book();`, `var a = new Book();`, a declarator list `Book a = new Book(), b = new Book();`, a declaration
   given its object later (`Book a; a = new Book();`), and array creation (`Book[] s = { new Book(), new Book() };`, also
   `new Book[] { ... }` or `s[0] = new Book();`). One variable given new twice is still one object. Returns {names: each
   object's reference as tokens (`a`, `s [ 0 ]`), decl: every declared Book name, alias: an array slot given another
   slot's or variable's reference}. Follow-up F2: also slots filled by a counting loop (jcLoop) over an array made as
   `new Book[2]`, with loops (each loop that fills or names slots) and open (a loop that fills slots but cannot be
   counted, accepted unchecked). */
function jcBooks(v){var ID=/^[A-Za-z_$][\w$]*$/,NUM=/^\d+$/,decl={},arr={},out=[],seen={},alias=null,size={},loops=[],open=null,k,i;
  function add(t){var s=t.join(' ');if(!seen[s]){seen[s]=1;out.push(t);}}
  function isNew(i){return v[i]==='new'&&v[i+1]==='Book'&&v[i+2]==='(';}
  function end(i){var d=0;for(;i<v.length;i++){var t=v[i];if(t==='('||t==='['||t==='{')d++;else if(t===')'||t===']'||t==='}'){if(!d)return i;d--;}else if(!d&&(t===','||t===';'))return i;}return i;}
  function start(i){return [';','{','}'].indexOf(v[i-1])>=0;}
  function elems(s,i){if(v[i]==='new'&&v[i+1]==='Book'&&v[i+2]==='['&&v[i+3]===']')i+=4;if(v[i]!=='{')return;var j=0;i++;while(i<v.length&&v[i]!=='}'){if(isNew(i))add([s,'[',String(j),']']);i=end(i);j++;if(v[i]===',')i++;}}
  for(k=0;k<v.length;k++){
    if(v[k]==='Book'&&v[k-1]!=='.'&&v[k-1]!=='new'&&v[k-1]!=='('&&v[k-1]!==','){
      if(v[k+1]==='['&&v[k+2]===']'&&ID.test(v[k+3]||'')){arr[v[k+3]]=1;decl[v[k+3]]=1;if(v[k+4]==='=')elems(v[k+3],k+5);if(v[k+4]==='='&&v[k+5]==='new'&&v[k+6]==='Book'&&v[k+7]==='['&&NUM.test(v[k+8]||'')&&v[k+9]===']')size[v[k+3]]=+v[k+8];continue;}
      i=k+1;while(ID.test(v[i]||'')){decl[v[i]]=1;if(v[i+1]==='='){if(isNew(i+2))add([v[i]]);i=end(i+2);}else{i++;}if(v[i]===','&&ID.test(v[i+1]||'')){i++;}else{break;}}
    }else if(v[k]==='var'&&ID.test(v[k+1]||'')&&v[k+2]==='='&&isNew(k+3)){decl[v[k+1]]=1;add([v[k+1]]);}
    else if(v[k]==='for'&&v[k+1]==='('){var lp=jcLoop(v,k,size),hz=-1,dd=0;for(i=k+1;i<v.length;i++){if(v[i]==='(')dd++;else if(v[i]===')'){dd--;if(!dd){hz=i;break;}}}
      if(lp){loops.push(lp);for(i=lp.a;i<=lp.z;i++){if(!arr[v[i]]||v[i+1]!=='['||v[i+2]!==lp.iv||v[i+3]!==']'||v[i+4]!=='=')continue;if(isNew(i+5)){lp.js.forEach(function(j){add([v[i],'[',String(j),']']);});}
          else if(!alias&&ID.test(v[i+5]||'')&&decl[v[i+5]]&&v[i+6]===';')alias={msg:'`'+v[i]+'['+lp.iv+'] = '+v[i+5]+';` puts the same object in every slot, so one title replaces the other. Create a `new Book()` inside the loop for each slot.'};}}
      else if(!open){var bz=hz+1,bd=0;for(i=hz+1;i<v.length;i++){if(v[i]==='{'||v[i]==='(')bd++;else if(v[i]==='}'||v[i]===')'){bd--;if(bd<=0&&v[i]==='}'){bz=i;break;}}else if(!bd&&v[i]===';'){bz=i;break;}}
        for(i=hz+1;i<bz;i++){if(arr[v[i]]&&v[i+1]==='['&&isNew(v.indexOf(']',i)+2)&&v[v.indexOf(']',i)+1]==='='){open='books made in a loop this checker cannot count';break;}}}}
    else if(ID.test(v[k])&&decl[v[k]]&&v[k+1]==='='&&isNew(k+2)&&start(k))add([v[k]]);
    else if(arr[v[k]]&&v[k+1]==='['&&NUM.test(v[k+2]||'')&&v[k+3]===']'&&v[k+4]==='='&&start(k)){
      if(isNew(k+5))add([v[k],'[',v[k+2],']']);
      else if(!alias&&ID.test(v[k+5]||'')&&(decl[v[k+5]]||arr[v[k+5]])){var r=v.slice(k+5,end(k+5)).join('');alias={msg:'`'+v[k]+'['+v[k+2]+'] = '+r+';` copies a reference, so two slots point to the same object and one title replaces the other. Give each slot its own `new Book()`.'};}}
  }
  return {names:out,decl:decl,alias:alias,loops:loops,open:open};}
/* A private field of Book used from another class (follow-up F1, COE-CLS-03): javac rejects it ("title has private access
   in Book"), so it fails whatever else the checker could not follow. Returns the reason, or null. */
function jcPrivate(m,J){var bk=J.type(m,'Book');if(!bk)return null;var pf={},r=null,names={};bk.fields.forEach(function(f){if(f.mods.indexOf('private')>=0)pf[f.name]=1;});m.types.forEach(function(t){names[t.name]=1;});
  m.types.forEach(function(t){if(r||t.name==='Book')return;t.methods.concat(t.ctors||[]).forEach(function(h){if(r||!h.body)return;var w=J.vals(h.body);
    for(var k=1;k+1<w.length;k++){if(w[k]==='.'&&pf[w[k+1]]&&w[k+2]!=='('&&w[k-1]!=='this'&&w[k-1]!=='super'&&!(names[w[k-1]]&&w[k-1]!=='Book')){r='`'+w[k+1]+'` is `private` in `Book`, so `'+t.name+'` cannot use it: javac stops with "'+w[k+1]+' has private access in Book". Leave out `private` for this task; the access-modifiers topic shows how a class keeps a field private and offers methods instead.';break;}}});});
  return r;}
/* follow-up F2: a small evaluator for one method body, so a check can settle a form by running it for sample inputs (the
   shared J.run has no loops, calls or switch). jcx(v, env) takes the body's token values and runs them: int, long, char,
   boolean, String and StringBuilder locals; if, for, while, do, switch (old-style or arrow), break, continue, return and
   throw; + - * / % and comparisons, && || ! and ?:, casts; the common String and StringBuilder methods, String.valueOf,
   String.format (%s, %d), Integer.toString, Math.max/min and Objects.equals; print statements are stepped over. env.locals
   holds the parameters, env.fields the fields (read as `name` or `this.name`), env.self and env.consts an enum constant and
   its siblings (env.type its enum). It returns {ret: value, at: index of the return token}, {thrown: true} or {done: true},
   each with the fields and locals as they end; env.reached collects the index of every return that ran. A String is a JS string, a
   char {c}, a StringBuilder {sb}, an enum constant {en}. Anything else (an unknown name or method, an array, a lambda, a
   loop that runs too long) gives null: the evaluator cannot work the form out, so the check fails open. */
function jcx(v,env){var i=0,steps=0,L={},F={};function Bail(){}function bail(){throw new Bail();}
  function Ret(x,at){this.v=x;this.at=at;}function Brk(){}function Cont(){}function Thr(){}
  function pk(o){return v[i+(o||0)];}function eat(w){if(v[i]!==w)bail();i++;}
  var ID=/^[A-Za-z_$][\w$]*$/,STR=/^"([^"\\]|\\.)*"$/,CHR=/^'([^'\\]|\\.)'$/,KW=['if','else','for','while','do','switch','case','default','break','continue','return','throw','new','this','true','false','null','int','long','char','boolean','String','var','final','StringBuilder','super','class','try','catch','finally','instanceof','void','static','yield'];
  function isName(w){return !!w&&ID.test(w)&&KW.indexOf(w)<0;}
  function unesc(s){return s.replace(/\\(.)/g,function(_,c){return c==='n'?'\n':c==='t'?'\t':c;});}
  /* ---- parsing */
  function expr(){var a=tern(),w=pk();if(/^([+\-*\/%]?=)$/.test(w||'')){if(a.k!=='nm'&&a.k!=='fld')bail();i++;return {k:'asg',op:w,t:a,e:expr()};}return a;}
  function tern(){var c=bin(0);if(pk()!=='?')return c;i++;var a=expr();eat(':');return {k:'?',c:c,a:a,b:expr()};}
  var PREC=[['||'],['&&'],['==','!='],['<','<=','>','>='],['+','-'],['*','/','%']];
  function bin(l){if(l===PREC.length)return un();var a=bin(l+1);while(PREC[l].indexOf(pk())>=0){var o=v[i++];a={k:'bin',o:o,a:a,b:bin(l+1)};}return a;}
  function un(){var w=pk();if(w==='!'||w==='-'||w==='+'){i++;return {k:'un',o:w,a:un()};}
    if(w==='++'||w==='--'){i++;var t=un();if(t.k!=='nm'&&t.k!=='fld')bail();return {k:'inc',o:w,t:t,pre:1};}
    if(w==='('&&['int','long','char','String','Object','CharSequence'].indexOf(pk(1))>=0&&pk(2)===')'){i+=3;return {k:'cast',ty:v[i-2],a:un()};}
    return post();}
  function args(){eat('(');var a=[];if(pk()!==')'){for(;;){a.push(expr());if(pk()===','){i++;}else{break;}}}eat(')');return a;}
  function post(){var a=prim();for(;;){var w=pk();
    if(w==='.'&&isName(pk(1))&&pk(2)==='('){var m=v[i+1];i+=2;a={k:'call',o:a,m:m,a:args()};continue;}
    if(w==='++'||w==='--'){if(a.k!=='nm'&&a.k!=='fld')bail();i++;a={k:'inc',o:w,t:a};continue;}
    return a;}}
  function prim(){var w=pk();if(w===undefined)bail();
    if(w==='('){i++;var e=expr();eat(')');return e;}
    if(/^\d+$/.test(w)){i++;if(+w>2147483647)bail();return {k:'lit',v:+w};}
    if(w==='true'||w==='false'){i++;return {k:'lit',v:w==='true'};}
    if(w==='null'){i++;return {k:'lit',v:null};}
    if(STR.test(w)){i++;return {k:'lit',v:unesc(w.slice(1,-1))};}
    if(CHR.test(w)){i++;return {k:'lit',v:{c:unesc(w.slice(1,-1))}};}
    if(w==='this'&&pk(1)==='.'&&isName(pk(2))&&pk(3)!=='('){i+=3;return {k:'fld',n:v[i-1]};}
    if(w==='this'&&pk(1)!=='.'&&pk(1)!=='('){i++;return {k:'this'};}
    if(w==='new'&&(pk(1)==='StringBuilder'||pk(1)==='String')&&pk(2)==='('){i+=2;return {k:'new',ty:v[i-1],a:args()};}
    if(['String','Integer','Math','Objects'].indexOf(w)>=0&&pk(1)==='.'&&isName(pk(2))&&pk(3)==='('){i+=3;return {k:'scall',c:w,m:v[i-1],a:args()};}
    if(w==='System'&&pk(1)==='.'&&pk(2)==='out'&&pk(3)==='.'&&(pk(4)==='println'||pk(4)==='print')&&pk(5)==='('){i+=5;return {k:'print',a:args()};}
    if(isName(w)){i++;if(pk()==='(')bail();
      if(pk()==='.'&&isName(pk(1))&&pk(2)!=='('){if(!env.type||w!==env.type)bail();i+=2;return {k:'nm',n:v[i-1],q:1};}
      return {k:'nm',n:w};}
    bail();}
  var TY=['int','long','char','boolean','String','var','StringBuilder'];
  function isDecl(){var j=pk()==='final'?1:0;return TY.indexOf(pk(j))>=0&&isName(pk(j+1));}
  function decl(){if(pk()==='final')i++;var ty=v[i++],ds=[];for(;;){var n=pk();if(!isName(n))bail();i++;var e=null;if(pk()==='='){i++;e=expr();}ds.push({n:n,e:e,ty:ty});if(pk()===','){i++;}else{break;}}return {k:'decl',ds:ds};}
  function label(){var w=pk();if(w==='-'&&/^\d+$/.test(pk(1)||'')){i+=2;return {v:-v[i-1]};}if(/^\d+$/.test(w||'')){i++;return {v:+w};}if(STR.test(w||'')){i++;return {v:unesc(w.slice(1,-1))};}if(CHR.test(w||'')){i++;return {v:{c:unesc(w.slice(1,-1))}};}
    if(isName(w)){i++;if(pk()==='.'&&isName(pk(1))){if(w!==env.type)bail();i+=2;return {en:v[i-1]};}return {en:w};}bail();}
  function stmt(){var w=pk(),at=i;if(++steps>5000||w===undefined)bail();
    if(w===';'){i++;return {k:'nop'};}
    if(w==='{'){i++;var b=[];while(pk()!=='}'){b.push(stmt());}i++;return {k:'blk',b:b};}
    if(w==='if'){i++;eat('(');var c=expr();eat(')');var t=stmt(),e=null;if(pk()==='else'){i++;e=stmt();}return {k:'if',c:c,t:t,e:e};}
    if(w==='while'){i++;eat('(');var c2=expr();eat(')');return {k:'loop',c:c2,b:stmt(),u:[]};}
    if(w==='do'){i++;var b2=stmt();eat('while');eat('(');var c3=expr();eat(')');eat(';');return {k:'do',c:c3,b:b2};}
    if(w==='for'){i++;eat('(');var init=[];if(pk()!==';'){if(isDecl()){init.push(decl());}else{for(;;){init.push({k:'ex',e:expr()});if(pk()===','){i++;}else{break;}}}}
      eat(';');var c4=pk()===';'?{k:'lit',v:true}:expr();eat(';');var up=[];if(pk()!==')'){for(;;){up.push(expr());if(pk()===','){i++;}else{break;}}}eat(')');
      return {k:'blk',b:init.concat([{k:'loop',c:c4,b:stmt(),u:up}])};}
    if(w==='break'||w==='continue'){i++;eat(';');return {k:w};}
    if(w==='return'){i++;var e5=pk()===';'?null:expr();eat(';');return {k:'ret',e:e5,at:at};}
    if(w==='throw'){i++;var d=0;while(pk()!==';'||d){if(pk()===undefined)bail();if(pk()==='(')d++;if(pk()===')')d--;i++;}i++;return {k:'throw'};}
    if(w==='switch'){i++;eat('(');var sel=expr();eat(')');eat('{');var gs=[],arrow=null;
      while(pk()!=='}'){var labs=[],def=false;
        do{if(pk()==='default'){i++;def=true;}else{eat('case');for(;;){labs.push(label());if(pk()===','){i++;}else{break;}}}
          var sep=pk();if(sep!==':'&&sep!=='->')bail();if(arrow===null){arrow=sep==='->';}else if(arrow!==(sep==='->')){bail();}i++;}while(!arrow&&(pk()==='case'||pk()==='default'));
        var body=[];if(arrow){if(pk()==='{'||pk()==='throw'){body.push(stmt());}else{body.push({k:'ex',e:expr()});eat(';');}body.push({k:'break'});}
        else{while(pk()!=='case'&&pk()!=='default'&&pk()!=='}'){body.push(stmt());}}
        gs.push({labs:labs,def:def,b:body});}
      i++;return {k:'sw',sel:sel,gs:gs};}
    if(isDecl()){var dd=decl();eat(';');return dd;}
    var e6=expr();eat(';');return {k:'ex',e:e6};}
  /* ---- running */
  function S(x){if(typeof x==='string')return x;if(x===null)return 'null';if(typeof x==='number'||typeof x==='boolean')return String(x);if(x&&x.c!==undefined)return x.c;if(x&&x.sb!==undefined)return x.sb;if(x&&x.en)return x.en;bail();}
  function N(x){if(typeof x==='number')return x;if(x&&x.c!==undefined)return x.c.charCodeAt(0);bail();}
  function B(x){if(typeof x!=='boolean')bail();return x;}
  function I(x){if(Math.abs(x)>2147483647)bail();return x;}
  function get(n){if(L.hasOwnProperty(n)){if(L[n]===undefined)bail();return L[n];}if(F.hasOwnProperty(n))return F[n];if(env.consts&&env.consts.indexOf(n)>=0)return {en:n};bail();}
  function load(t){if(t.k==='fld'){if(!F.hasOwnProperty(t.n))bail();return F[t.n];}return get(t.n);}
  function store(t,x){if(t.k==='fld'){if(!F.hasOwnProperty(t.n))bail();F[t.n]=x;return;}if(t.q)bail();if(L.hasOwnProperty(t.n)){L[t.n]=x;return;}if(F.hasOwnProperty(t.n)){F[t.n]=x;return;}bail();}
  function jeq(x,y){if(x===null)return y===null;if(typeof x==='string')return y===x;if(x.en)return !!(y&&y.en===x.en);if(typeof x==='number'||typeof x==='boolean')return x===y;bail();}
  function ev(n){var a,b,x,y,o;
    switch(n.k){
    case 'lit':return n.v;
    case 'nm':return get(n.n);
    case 'fld':return load(n);
    case 'this':if(!env.self)bail();return {en:env.self};
    case '?':return B(ev(n.c))?ev(n.a):ev(n.b);
    case 'un':a=ev(n.a);return n.o==='!'?!B(a):n.o==='-'?I(-N(a)):N(a);
    case 'cast':a=ev(n.a);if(n.ty==='int'||n.ty==='long')return N(a);if(n.ty==='char'){if(typeof a==='number')return {c:String.fromCharCode(a)};if(a&&a.c!==undefined)return a;bail();}if(n.ty==='String'){if(a===null||typeof a==='string')return a;bail();}return a;
    case 'asg':x=ev(n.e);if(n.op!=='='){a=load(n.t);if(n.op==='+='&&typeof a==='string'){x=a+S(x);}else{var p=N(a),q=N(x);if((n.op==='/='||n.op==='%=')&&!q)bail();x=I(n.op==='+='?p+q:n.op==='-='?p-q:n.op==='*='?p*q:n.op==='/='?Math.trunc(p/q):p%q);if(a&&a.c!==undefined)x={c:String.fromCharCode(x)};}}store(n.t,x);return x;
    case 'inc':a=load(n.t);x=I(N(a)+(n.o==='++'?1:-1));if(a&&a.c!==undefined)x={c:String.fromCharCode(x)};store(n.t,x);return n.pre?x:a;
    case 'bin':o=n.o;if(o==='&&')return B(ev(n.a))&&B(ev(n.b));if(o==='||')return B(ev(n.a))||B(ev(n.b));a=ev(n.a);b=ev(n.b);
      if(o==='+'){if(typeof a==='string'||typeof b==='string')return S(a)+S(b);return I(N(a)+N(b));}
      if(o==='-'||o==='*'||o==='/'||o==='%'){x=N(a);y=N(b);if((o==='/'||o==='%')&&!y)bail();return I(o==='-'?x-y:o==='*'?x*y:o==='/'?Math.trunc(x/y):x%y);}
      if(o==='<'||o==='<='||o==='>'||o==='>='){x=N(a);y=N(b);return o==='<'?x<y:o==='<='?x<=y:o==='>'?x>y:x>=y;}
      if(a===null||b===null){x=a===b;}else if(typeof a==='number'||typeof b==='number'||(a.c!==undefined&&b.c!==undefined)){x=N(a)===N(b);}else if(typeof a==='boolean'&&typeof b==='boolean'){x=a===b;}else if(a.en&&b.en){x=a.en===b.en;}else{bail();}
      return o==='=='?x:!x;
    case 'new':a=n.a.map(ev);if(n.ty==='StringBuilder'){if(!a.length)return {sb:''};if(a.length===1&&(typeof a[0]==='string'||(a[0]&&a[0].sb!==undefined)))return {sb:S(a[0])};if(a.length===1&&typeof a[0]==='number')return {sb:''};bail();}
      if(!a.length)return '';if(a.length===1&&(typeof a[0]==='string'||(a[0]&&a[0].sb!==undefined)))return S(a[0]);bail();
    case 'print':n.a.forEach(ev);return undefined;
    case 'scall':a=n.a.map(ev);
      if(n.c==='String'&&n.m==='valueOf'&&a.length===1)return S(a[0]);
      if(n.c==='String'&&n.m==='format'&&a.length&&typeof a[0]==='string'){var k=1;if(/%/.test(a[0].replace(/%[sdn%]/g,'')))bail();x=a[0].replace(/%([sdn%])/g,function(_,f){if(f==='%')return '%';if(f==='n')return '\n';if(k>=a.length)bail();var z=a[k++];if(f==='d'&&typeof z!=='number')bail();return S(z);});return x;}
      if(n.c==='Integer'&&n.m==='toString'&&a.length===1&&typeof a[0]==='number')return String(a[0]);
      if(n.c==='Math'&&(n.m==='max'||n.m==='min')&&a.length===2)return Math[n.m](N(a[0]),N(a[1]));
      if(n.c==='Objects'&&n.m==='equals'&&a.length===2)return jeq(a[0],a[1]);
      bail();
    case 'call':o=ev(n.o);a=n.a.map(ev);var m=n.m,c=a.length;if(o===null)throw new Thr();
      if(typeof o==='string'){
        if(m==='length'&&!c)return o.length;if(m==='isEmpty'&&!c)return !o.length;if(m==='isBlank'&&!c)return !o.trim().length;if(m==='toString'&&!c)return o;
        if(m==='equals'&&c===1)return a[0]===o;if(m==='equalsIgnoreCase'&&c===1)return typeof a[0]==='string'&&a[0].toLowerCase()===o.toLowerCase();
        if(m==='substring'&&(c===1||c===2)){x=N(a[0]);y=c===2?N(a[1]):o.length;if(x<0||y>o.length||x>y)throw new Thr();return o.slice(x,y);}
        if((m==='toUpperCase'||m==='toLowerCase'||m==='trim'||m==='strip')&&!c)return m==='strip'?o.trim():o[m]();
        if(m==='concat'&&c===1&&typeof a[0]==='string')return o+a[0];
        if(m==='charAt'&&c===1){x=N(a[0]);if(x<0||x>=o.length)throw new Thr();return {c:o[x]};}
        if((m==='startsWith'||m==='endsWith'||m==='contains')&&c===1&&typeof a[0]==='string')return m==='contains'?o.indexOf(a[0])>=0:o[m](a[0]);
        if(m==='repeat'&&c===1){x=N(a[0]);if(x<0)throw new Thr();if(x*o.length>10000)bail();return o.repeat(x);}
        bail();}
      if(o&&o.sb!==undefined){
        if(m==='append'&&c===1){o.sb+=S(a[0]);if(o.sb.length>10000)bail();return o;}
        if(m==='toString'&&!c)return o.sb;if(m==='length'&&!c)return o.sb.length;if(m==='isEmpty'&&!c)return !o.sb.length;
        if(m==='setLength'&&c===1){x=N(a[0]);if(x<0||x>o.sb.length)bail();o.sb=o.sb.slice(0,x);return undefined;}
        if(m==='deleteCharAt'&&c===1){x=N(a[0]);if(x<0||x>=o.sb.length)throw new Thr();o.sb=o.sb.slice(0,x)+o.sb.slice(x+1);return o;}
        if(m==='insert'&&c===2){x=N(a[0]);if(x<0||x>o.sb.length)throw new Thr();o.sb=o.sb.slice(0,x)+S(a[1])+o.sb.slice(x);return o;}
        if(m==='reverse'&&!c){o.sb=o.sb.split('').reverse().join('');return o;}
        bail();}
      if(o&&o.en){if((m==='name'||m==='toString')&&!c)return o.en;if(m==='equals'&&c===1)return !!(a[0]&&a[0].en===o.en);bail();}
      bail();}
    bail();}
  function lmatch(l,s){if(l.en!==undefined){if(!(s&&s.en))bail();return s.en===l.en;}if(typeof l.v==='string')return s===l.v;return N(s)===N(l.v);}
  function run(s){if(++steps>20000)bail();var k;
    switch(s.k){
    case 'nop':return;
    case 'blk':s.b.forEach(run);return;
    case 'decl':s.ds.forEach(function(d){var x=d.e?ev(d.e):undefined;if(d.ty==='char'&&typeof x==='number')x={c:String.fromCharCode(x)};L[d.n]=x;});return;
    case 'ex':ev(s.e);return;
    case 'if':if(B(ev(s.c))){run(s.t);}else if(s.e){run(s.e);}return;
    case 'loop':while(B(ev(s.c))){try{run(s.b);}catch(x){if(x instanceof Brk)break;if(!(x instanceof Cont))throw x;}s.u.forEach(ev);if(++steps>20000)bail();}return;
    case 'do':do{try{run(s.b);}catch(x){if(x instanceof Brk)break;if(!(x instanceof Cont))throw x;}if(++steps>20000)bail();}while(B(ev(s.c)));return;
    case 'break':throw new Brk();
    case 'continue':throw new Cont();
    case 'ret':var r=s.e?ev(s.e):undefined;if(env.reached)env.reached[s.at]=1;throw new Ret(r,s.at);
    case 'throw':throw new Thr();
    case 'sw':var sv=ev(s.sel),st=-1,df=-1;if(sv===null)throw new Thr();s.gs.forEach(function(g,gi){if(st<0&&g.labs.some(function(l){return lmatch(l,sv);}))st=gi;if(g.def)df=gi;});if(st<0)st=df;if(st<0)return;
      try{for(k=st;k<s.gs.length;k++){s.gs[k].b.forEach(run);}}catch(x){if(!(x instanceof Brk))throw x;}return;}
    bail();}
  try{var body=[];while(i<v.length){body.push(stmt());}steps=0;
    Object.keys(env.locals||{}).forEach(function(k){L[k]=env.locals[k];});Object.keys(env.fields||{}).forEach(function(k){F[k]=env.fields[k];});
    try{body.forEach(run);return {done:true,fields:F,locals:L};}
    catch(x){if(x instanceof Ret)return {ret:x.v,at:x.at,fields:F,locals:L};if(x instanceof Thr)return {thrown:true,fields:F,locals:L};throw x;}
  }catch(e){return null;}}
/* follow-up F2: a counting for loop over an array of books, `for (int i = 0; i < 2; i++) { s[i] = new Book(); }`, with a
   literal bound or `s.length` of an array created as `new Book[2]` (`<` or `<=`, `i++`, `++i` or `i += 1`). Returns
   {iv, js: the values the loop variable takes, a, z: the body's token range} or null when the header is not of this form. */
function jcLoop(v,k,size){var ID=/^[A-Za-z_$][\w$]*$/,NUM=/^\d+$/;if(v[k]!=='for'||v[k+1]!=='(')return null;var h=k+1,d=0;for(;h<v.length;h++){if(v[h]==='(')d++;else if(v[h]===')'){d--;if(!d)break;}}
  var x=v.slice(k+2,h),I=x[1];if((x[0]!=='int'&&x[0]!=='var')||!ID.test(I||'')||x[2]!=='='||!NUM.test(x[3]||'')||x[4]!==';'||x[5]!==I||(x[6]!=='<'&&x[6]!=='<='))return null;
  var q=7,B=null;if(NUM.test(x[7]||'')){B=+x[7];q=8;}else if(ID.test(x[7]||'')&&x[8]==='.'&&x[9]==='length'&&size[x[7]]!=null){B=size[x[7]];q=10;}if(B===null||x[q]!==';')return null;
  var st=x.slice(q+1).join(' ');if([I+' ++','++ '+I,I+' += 1',I+' = '+I+' + 1'].indexOf(st)<0)return null;
  var js=[];for(var j=+x[3];x[6]==='<'?j<B:j<=B;j++){js.push(j);if(js.length>50)return null;}
  var a=h+1,z;if(v[a]==='{'){d=0;for(z=a;z<v.length;z++){if(v[z]==='{')d++;else if(v[z]==='}'){d--;if(!d)break;}}}else{d=0;for(z=a;z<v.length;z++){if(v[z]==='('||v[z]==='{')d++;else if(v[z]===')'||v[z]==='}')d--;else if(!d&&v[z]===';')break;}}
  return {iv:I,js:js,a:a,z:z};}
/* follow-up F2: whether a title expression the evaluator cannot work out is a String ('S'), surely not one or not Java at
   all ('X': a number, a char, a boolean, a Book, `this` in main, a name main never declares), or unknown ('?': a call
   whose type is not known here). A + with a String operand is a String, unless an operand is not Java. */
function jcType(ex,v,mn,L){var ID=/^[A-Za-z_$][\w$]*$/,ty={},k,SM=['toString','trim','strip','toUpperCase','toLowerCase','substring','concat','repeat','replace','valueOf','format','join','nextLine','next'];
  (mn.params||[]).forEach(function(p){ty[p.name]=p.type;});
  for(k=1;k+1<v.length;k++){if(ID.test(v[k])&&['=',';',',',':'].indexOf(v[k+1])>=0&&v[k-1]!=='.'&&/^[A-Za-z_$][\w$]*(\[\])?$|^[\]>]$/.test(v[k-1])&&['return','new','throw','else','case'].indexOf(v[k-1])<0&&!ty[v[k]]){var t=v[k-1];
      if(t==='var'){var w=v[k+2]||'';t=/^"/.test(w)?'String':/^'/.test(w)?'char':/^-?\d/.test(w)?'int':w==='new'?v[k+3]:'?';}else if(t===']')t='[]';ty[v[k]]=t;}}
  if(L)Object.keys(L).forEach(function(n){ty[n]='int';});
  var ops=[],d=0,st=0;for(k=0;k<=ex.length;k++){var w=ex[k];if(w==='('||w==='[')d++;else if(w===')'||w===']')d--;if(k===ex.length||(!d&&w==='+')){ops.push(ex.slice(st,k));st=k+1;}else if(!d&&(w==='?'||w===':'))return '?';}
  function one(o){if(!o.length)return 'U';if(o[0]==='('&&o[o.length-1]===')')return jcType(o.slice(1,-1),v,mn,L);var w=o[0];
    if(o.length===1){if(/^"/.test(w))return 'S';if(/^'/.test(w)||/^-?\d/.test(w)||w==='true'||w==='false')return 'N';if(w==='this')return 'U';if(ID.test(w))return ty[w]==='String'?'S':ty[w]==='?'?'?':ty[w]?'N':'U';return '?';}
    if(w==='-'&&o.length===2&&/^\d/.test(o[1]))return 'N';if(w==='new')return o[1]==='String'?'S':'N';
    if(o[o.length-1]===')'){var c=o.length-1,dd=0;for(;c>=0;c--){if(o[c]===')')dd++;else if(o[c]==='('){dd--;if(!dd)break;}}var nm=o[c-1];if(SM.indexOf(nm)>=0)return 'S';if(['length','size','hashCode','compareTo','indexOf'].indexOf(nm)>=0)return 'N';return '?';}
    if(o.length===3&&o[1]==='.'&&ID.test(o[0])){if(o[2]==='title')return 'S';if(o[2]==='pages'||o[2]==='length')return 'N';}
    if(o.length===4&&o[1]==='['&&o[3]===']'&&ty[o[0]]==='String[]')return 'S';return '?';}
  var ts=ops.map(one);if(ts.indexOf('U')>=0)return 'X';if(ops.length>1&&ts.indexOf('S')>=0)return 'S';if(ts.indexOf('?')>=0)return '?';return ts[0]==='S'?'S':'X';}
/* follow-up F2 (C9S-CLS-01 and the loop-built books): the title each Book object made in main ends with, worked out in
   the order main sets them. A title may be any String expression jcx works out: a literal, a String local, another
   book's title (`b.title = a.title + "2"`), `String.valueOf(1)`, or text built from a loop variable. A variable that only
   copies a reference (`Book c = a;`) sets the title of the object it points to. At least two objects need titles, and two of
   them must differ. null is valid Java but is not a title; a number is not text; a title the checker cannot work out is
   accepted unchecked. */
function jcTitles(m,J,mn){var v=J.vals(mn.body),bs=jcBooks(v),ID=/^[A-Za-z_$][\w$]*$/,NUM=/^\d+$/,UNK={u:1},k;
  var obj={},order=[];bs.names.forEach(function(t){var s=t.join(' ');obj[s]={set:false,val:null};order.push(s);});if(order.length<2)return 'Create the two objects first.';
  var al={};for(k=1;k+3<v.length;k++){if((v[k-1]==='Book'||v[k-1]==='var'||v[k-1]===',')&&ID.test(v[k])&&!obj[v[k]]&&v[k+1]==='='&&ID.test(v[k+2])&&[';',','].indexOf(v[k+3])>=0&&(obj[v[k+2]]||al[v[k+2]]))al[v[k]]=al[v[k+2]]||v[k+2];}
  var strs={};for(k=1;k+2<v.length;k++){if((v[k-1]==='String'||v[k-1]==='var')&&ID.test(v[k])&&v[k+1]==='='&&!strs[v[k]]){var e=k+2,d=0;while(e<v.length&&!(d===0&&(v[e]===';'||v[e]===','))){if(v[e]==='('||v[e]==='[')d++;else if(v[e]===')'||v[e]===']')d--;e++;}strs[v[k]]=v.slice(k+2,e);}}
  /* a reference to a book at token i: its key and the index after it, or null */
  function ref(i,L){var w=v[i];if(!ID.test(w||'')||v[i-1]==='.')return null;if(v[i+1]==='['&&v[i+3]===']'){var ix=v[i+2];if(L&&L.hasOwnProperty(ix))ix=String(L[ix]);if(!NUM.test(ix)||!obj[w+' [ '+ix+' ]'])return null;return {key:w+' [ '+ix+' ]',n:i+4};}var key=al[w]||w;return obj[key]?{key:key,n:i+1}:null;}
  function lit(s){return '"'+String(s).replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"';}
  function sub(ex,L,dp){var out=[];for(var i=0;i<ex.length;i++){var w=ex[i],pv=i?ex[i-1]:'';
      if(ID.test(w)&&pv!=='.'){var save=v;v=ex;var r=ref(i,L);v=save;if(r&&ex[r.n]==='.'&&ex[r.n+1]==='title'){var o=obj[r.key];if(o.val===UNK)return null;out.push(o.set?(o.val===null?'null':lit(o.val)):'null');i=r.n+1;continue;}
        if(strs[w]&&!(L&&L.hasOwnProperty(w))&&ex[i+1]!=='('){if(dp>3)return null;var s2=sub(strs[w],L,dp+1);if(!s2)return null;out.push('(');out.push.apply(out,s2);out.push(')');continue;}}
      out.push(w);}return out;}
  function val(ex,L){var s=sub(ex,L,0);if(!s)return UNK;var o=jcx(['return'].concat(s,[';']),{locals:L||{}});if(!o||o.ret===undefined)return UNK;return o.ret;}
  for(k=0;k<v.length;k++){var lp=null;bs.loops.forEach(function(l){if(k>=l.a&&k<=l.z)lp=l;});var Ls=[null];
    if(lp&&v[k+1]==='['&&v[k+2]===lp.iv)Ls=lp.js.map(function(j){var L={};L[lp.iv]=j;return L;});
    for(var u=0;u<Ls.length;u++){var r=ref(k,Ls[u]);if(!r||v[r.n]!=='.'||v[r.n+1]!=='title'||v[r.n+2]!=='=')continue;var e=r.n+3,d=0;while(e<v.length&&!(d===0&&v[e]===';')){if(v[e]==='('||v[e]==='[')d++;else if(v[e]===')'||v[e]===']')d--;e++;}
      var x=val(v.slice(r.n+3,e),Ls[u]);obj[r.key].set=true;obj[r.key].val=x;obj[r.key].ty=x===UNK?jcType(v.slice(r.n+3,e),v,mn,Ls[u]):'S';}}
  var named=order.filter(function(s){return obj[s].set;});
  for(k=0;k<named.length;k++){var x0=obj[named[k]].val;if(x0===null)return J.sure('`null` is valid Java, but give the book a title text, such as `"Dune"`.');if((x0!==UNK&&typeof x0!=='string')||(x0===UNK&&obj[named[k]].ty==='X'))return 'A title is text: write it in double quotes, like `"Dune"`, or use a `String` variable.';}
  if(named.length<2){var nm=order.filter(function(s){return !obj[s].set;})[0].replace(/ /g,'');return 'Set the `title` on `'+nm+'` with `'+nm+'.title = ...`';}
  var uq={},unk=false;named.forEach(function(s){var x1=obj[s].val;if(x1===UNK)unk=true;else uq[x1]=1;});
  if(Object.keys(uq).length>=2)return true;if(unk)return J.limit('a title this checker cannot work out',mn.body[0].p);return 'Give the two books different titles.';}
var TOPIC={
acts:['guess','parts','count','book'],
predict:{correct:'b',
 why:{
 a:'That would need one shared counter. Each object has its own <code>count</code>.',
 b:'Each <code>new Counter()</code> makes a separate object with its own <code>count</code> field, and <code>a.add()</code> changes only the object <code>a</code> points to: <code>a</code> was added to twice and <code>b</code> once.',
 c:'<code>add()</code> really changes the field; <code>count</code> starts at 0 and then grows.',
 d:'The calls on <code>a</code> and on <code>b</code> are swapped here.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'cls',label:'Class'},{id:'obj',label:'Object creation'},{id:'ref',label:'Reference variable'}],
  items:[
   {n:'They highlight `class Lamp { ... }` and ask what it declares.',lane:'cls',ok:'This declares the blueprint: the fields and methods every `Lamp` object will have.',w:{obj:'Declaring a class creates no object; `new` does that.',ref:'This declares a class, not a variable that points to an object.'}},
   {n:'They highlight `new Lamp()` in `Lamp desk = new Lamp();`.',lane:'obj',ok:'`new` creates a fresh `Lamp` object with its own `on` field.',w:{cls:'The class already exists; `new` uses it to build an object.',ref:'`new Lamp()` produces an object; a variable can then point to it.'}},
   {n:'They highlight `desk` in `Lamp desk = new Lamp();`.',lane:'ref',ok:'`desk` is a variable that holds a reference: it points to the new object.',w:{cls:'`Lamp` is the class; `desk` is the name of a variable.',obj:'The object is made by `new`; `desk` only points to it.'}},
   {n:'They ask where the lines `boolean on;` and `void toggle()` are written.',lane:'cls',ok:'Fields and methods are written once, in the class; every `Lamp` object then gets its own `on`.',w:{obj:'Writing a field creates nothing yet; each `new Lamp()` later gets its own copy.',ref:'These lines declare a field and a method of the class, not a variable that points to a `Lamp`.'}},
   {n:'They highlight `hall` in `Lamp hall = desk;`.',lane:'ref',ok:'`hall` gets a copy of the reference in `desk`, so both point to the same object.',w:{cls:'`hall` is the name of a variable, not a class.',obj:'There is no `new` here, so no object is created; `hall` points to the existing one.'}},
   {n:'They point at `new Lamp()` inside a loop body.',lane:'obj',ok:'Each time the loop body runs, `new` creates one more object.',w:{cls:'The class is written once; `new` in the loop builds objects from it.',ref:'`new Lamp()` creates an object each time it runs; it is not a variable.'}}],
  done:'The class is written once in code; `new` makes objects while the program runs; reference variables point to those objects. This is the vocabulary reviewers use: "this creates a new object on every call".'}),
 /* main's interview MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'two',expl:{one:'Two `new` expressions run, so there are two objects.',two:'Two `new` expressions make two objects; `c` points to the same object as `a`.',three:'Three variables, but `c = a` copies a reference and creates nothing.',zero:'`new Order()` really creates objects while the program runs.'},mis:{one:'Count the `new` expressions.',three:'A variable is not an object; `c = a` creates nothing.',zero:'Each `new Order()` creates an object.'}},
  r2:{ok:'one',expl:{one:'One `new`, one object; all three variables point to it.',two:'Only one `new` appears.',three:'Three variables, but assignments copy references.',zero:'`new Order()` creates one object.'},mis:{two:'Only one `new` appears.',three:'Assignments between variables copy references, not objects.',zero:'`new Order()` creates an object.'},answer:'`1`: only one `new` runs; `y` and `z` copy the reference that started in `x`.'}}),
 /* main's Book task (Activity 3 there): its six checks, grouped by the three TODOs */
 4:{file:'Shelf.java',cls:'Shelf',goals:['fields','islong','objects'],
  /* isLong is read through its declared names: a returned local, a helper method, a named constant; main through its
     constants and helpers, its locals left as written */
  norm:[{type:'Book',method:'isLong',keep:['title','pages'],reads:[3]},{type:'Shelf',method:'main',locals:false,reads:[4,5]}],
  done:'Your `Book` class declares the data and the behavior once; each `new Book()` in `main` made a separate object with its own `title`.',
  checks:[
  {goal:'fields',label:'`Book` has a `String` field named `title`.',fail:'Add the field inside `class Book`.',test:function(m,J){var t=J.type(m,'Book'),f=J.field(t,'title');if(!t)return 'Keep the class named `Book`.';if(!f)return 'Add a field named `title` inside `class Book`.';if(f.type!=='String')return 'Give `title` the type `String`.';if(f.mods.indexOf('static')>=0)return 'Leave out `static`: each book needs its own `title`.';return true;}},
  {goal:'fields',label:'`Book` has an `int` field named `pages`.',fail:'Add the field inside `class Book`.',test:function(m,J){var f=J.field(J.type(m,'Book'),'pages');if(!f)return 'Add a field named `pages` inside `class Book`.';if(f.type!=='int')return 'Give `pages` the type `int`.';if(f.mods.indexOf('static')>=0)return 'Leave out `static`: each book needs its own page count.';return true;}},
  {goal:'islong',label:'`isLong()` is an instance method that takes no parameters and returns `boolean`.',fail:'Declare the method inside `class Book`.',test:function(m,J){var ms=J.methods(J.type(m,'Book'),'isLong');if(!ms.length)return 'Add a method named `isLong` inside `class Book`.';var x=ms[0];if(x.mods.indexOf('static')>=0)return 'Leave out `static`: `isLong` answers for one book.';if(x.params.length)return '`isLong` takes no parameters; it reads the field.';if(x.type!=='boolean')return 'The return type should be `boolean`.';if(!x.body)return 'Give the method a body in braces.';return true;}},
  {goal:'islong',label:'`isLong()` returns a comparison of `pages` with 300.',fail:'Return the result of comparing `pages` with 300.',test:function(m,J){var r=(function(){var x=J.methods(J.type(m,'Book'),'isLong')[0];if(!x||!x.body)return false;var v=J.vals(x.body);if(v.indexOf('return')<0)return J.sure('The method needs a `return` statement.');if(v.indexOf('pages')<0){if(x.opaque)return J.limit('a helper method with more than one statement. Compare `pages` in `isLong`, or in a helper that is one `return` statement.',x.body[0].p);return J.sure('The answer depends on the `pages` field.');}var END=[';',')','?'],gt=[['pages','>','300'],['pages','>=','301']].some(function(q){var a=J.has(x.body,q);return a>=0&&END.indexOf(v[a+3])>=0;})||J.has(x.body,['300','<','pages'])>=0||J.has(x.body,['301','<=','pages'])>=0;if(!gt)return 'Compare `pages` with 300 so that a book over 300 pages is long and a book of exactly 300 is not.';
    /* The comparison must decide the returned boolean the right way round */
    var GT=[['pages','>','300'],['300','<','pages'],['pages','>=','301'],['301','<=','pages']],inv='This returns `false` for a long book; return `true` when `pages` is over 300.';
    function isGt(ts){return GT.some(function(q){return J.has(ts,q)>=0;});}
    function lit(st){if(!st)return null;if(st.kind==='block'){var k=J.top(st.body);return k.length===1?lit(k[0]):null;}var w=J.vals(st.toks);return w[0]==='return'&&(w[1]==='true'||w[1]==='false')&&w[2]===';'?w[1]:null;}
    var S=J.top(x.body);for(var k=0;k<S.length;k++){var st=S[k],w=J.vals(st.toks);
      if(st.kind==='stmt'&&w[0]==='return'&&isGt(st.toks)){if(w.indexOf('!')>=0)return J.sure(inv);var q=w.indexOf('?');if(q>=0)return (w[q+1]==='true'&&w[q+2]===':'&&w[q+3]==='false')||J.sure(inv);return true;}
      /* A negated test is not evaluated here: it is not supported rather than credited or counted */
      if(st.kind==='if'&&J.vals(st.cond).indexOf('!')>=0)return J.limit('a negated test in `isLong`. Return the comparison itself, the way `isEmpty()` returns `count == 0`.',x.body[0].p);
      if(st.kind==='if'&&isGt(st.cond)){var a=lit(st.then),z=st.els?lit(st.els):lit(S[k+1]);if(a==='true'&&z==='false')return true;if(a==='false'&&z==='true')return J.sure(inv);break;}}
    /* Only the inverted forms above are refused; another valid way to return the answer is not checked here and is not a try */
    return J.limit('this way of returning the answer. Return the comparison itself, the way `isEmpty()` returns `count == 0`.',x.body[0].p);})();/* settled by working isLong out for several page counts, so another correct form passes and a wrong one fails (F3c) */var x=J.methods(J.type(m,'Book'),'isLong')[0];return x&&x.body?J.settle(r,x.body,[0,1,299,300,301,302,1000].map(function(p){return [{fields:{pages:p}},function(o){return o.ret===(p>300);}];}),'This does not return `true` exactly when `pages` is over 300: a book of 301 pages or more is long, and one of 300 or fewer is not.'):r;}},
  {goal:'objects',label:'`main` creates two `Book` objects with `new`, each in its own variable.',fail:'Create the objects in `main`.',test:function(m,J){var mn=J.methods(J.type(m,'Shelf'),'main')[0];if(!mn||!mn.body)return 'Keep the `main` method in `class Shelf`.';var v=J.vals(mn.body),bs=jcBooks(v),al=jcAlias(m,J,v)||bs.alias;/* `Book a = new Book();` or `var a = new Book();` (review r1 COS-CLS-01); a declarator list, a later assignment and array creation (follow-up F1) */var c=bs.names.length,cm=c<2?(c?'The checker looks for a second line of the form `Book name = new Book();` with its own variable.':'The checker looks for lines of the form `Book name = new Book();`, one per book.'):null;/* follow-up F2: books made in a loop this checker cannot count */if(bs.open&&c<2&&!al)return J.limit(bs.open,mn.body[0].p);/* aliasing fails whatever else is unresolved, with the line-form reason while fewer than two books are made with new (F3d) */if(al)return J.sure(al.copy&&cm||al.msg);return cm||true;}},
  {goal:'objects',label:'Each of those objects gets a different `title`.',fail:'Set the `title` field through each variable.',test:function(m,J){var pv=jcPrivate(m,J);if(pv)return J.sure(pv);var mn=J.methods(J.type(m,'Shelf'),'main')[0];if(!mn||!mn.body)return false;/* follow-up F2: the titles worked out in order (jcTitles) */return jcTitles(m,J,mn);}}]}}
};
