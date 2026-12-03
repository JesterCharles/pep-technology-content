/* follow-up F1 (COS-R5-ENUMS-01): how many arguments a constant passes, counting commas outside nested brackets */
function enmArgs(c){if(!c.args||!c.args.length)return 0;var d=0,n=1;c.args.forEach(function(t){if(t.v==='('||t.v==='['||t.v==='{')d++;else if(t.v===')'||t.v===']'||t.v==='}')d--;else if(t.v===','&&!d)n++;});return n;}
/* follow-up F1 (COS-R5-ENUMS-01): the int value of an argument made only of int literals, + - * / % and brackets, worked out
   as Java does (integer division); null for anything else, such as a named constant */
function enmInt(a){var i=0;function num(){var t=a[i];if(t==='('){i++;var x=add();if(a[i]!==')')throw 0;i++;return x;}if(t==='-'||t==='+'){i++;return t==='-'?-num():num();}if(/^(0|[1-9]\d*)$/.test(t||'')){i++;return +t;}throw 0;}
  function mul(){var x=num();while(a[i]==='*'||a[i]==='/'||a[i]==='%'){var o=a[i++],y=num();if(o!=='*'&&!y)throw 0;x=o==='*'?x*y:o==='/'?Math.trunc(x/y):x%y;}return x;}
  function add(){var x=mul();while(a[i]==='+'||a[i]==='-'){var o=a[i++],y=mul();x=o==='+'?x+y:x-y;}return x;}
  try{var r=add();return i===a.length?String(r):null;}catch(e){return null;}}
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
/* follow-up F1 (COE-ENM-02) and F2 (C9E-ENM-01, C9S-ENUM-01, C9E-ENM-02): label() written as a switch statement on this, old
   style (`case PAWN: return "pawn";`) or with arrow rules (`case PAWN -> { return "pawn"; }`). A case may return or throw its
   text, or set a String local that label() returns after the switch (`case PAWN: s = "pawn"; break;`). What javac needs
   (javac 25.0.5): an old-style case with statements that does not end in break, return or throw falls through into the next
   case, so its constant gets the next case's text; with no default, or a case that can finish, a return or throw after the
   switch ("missing return statement"); with a default and every case returning or throwing, nothing after it ("unreachable
   statement"); a local declared without a value and set only in the cases, a default ("might not have been initialized").
   label() is then worked out by jcx for every constant and must give a String that is not null. Returns true, a reason, or
   null when label() is not written this way. */
function enmStmt(b,J,t){var v=J.vals(b),i=-1,k,g;for(k=0;k+4<v.length;k++){if(v[k]==='switch'&&v[k+1]==='('&&v[k+2]==='this'&&v[k+3]===')'&&v[k+4]==='{'&&(k===0||[';','{','}'].indexOf(v[k-1])>=0)){i=k;break;}}if(i<0)return null;
  var o=i+4,d=0,e=-1;for(k=o;k<v.length;k++){if(v[k]==='{')d++;else if(v[k]==='}'){d--;if(!d){e=k;break;}}}if(e<0)return null;
  var cs=[];d=0;for(k=o+1;k<e;k++){if(v[k]==='{'||v[k]==='(')d++;else if(v[k]==='}'||v[k]===')')d--;else if(!d&&(v[k]==='case'||v[k]==='default'))cs.push(k);}if(!cs.length)return null;
  var def=false,arrow=false,G=[],H=[];for(g=0;g<cs.length;g++){var a=cs[g],z=g+1<cs.length?cs[g+1]:e,q=a;while(q<z&&v[q]!=='->'&&v[q]!==':')q++;if(v[a]==='default')def=true;arrow=v[q]==='->';G.push(v.slice(q+1,z));H.push(v.slice(a,q+1).join(' ').replace(/ :$/,':').replace(/ \. /g,'.'));}
  /* the statements of a case cannot finish: the last one is return or throw (a block: its own last one) */
  function ends(w){if(!w.length)return false;var dd=0,st=0,last=0;for(var j=0;j<w.length;j++){var x=w[j];if(x==='('||x==='['||x==='{')dd++;else if(x===')'||x===']'||x==='}'){dd--;if(!dd&&x==='}'){last=st;st=j+1;}}else if(!dd&&x===';'){last=st;st=j+1;}}
    if(w[last]==='{')return ends(w.slice(last+1,w.lastIndexOf('}')));return w[last]==='return'||w[last]==='throw';}
  function brk(w){return w.length>1&&w[w.length-2]==='break'&&w[w.length-1]===';';}
  /* after -> a case takes an expression, a block or a throw; a bare return is not Java */
  for(g=0;g<G.length;g++){if(arrow&&['return','break','continue','if','for','while','do'].indexOf(G[g][0])>=0)return J.sure('After `->` a case takes an expression, a block in braces or a `throw`, so `'+G[g][0]+'` goes inside braces, as in `case PAWN -> { return "pawn"; }`.');}
  for(g=0;g+1<G.length;g++){if(!arrow&&G[g].length&&!ends(G[g])&&!brk(G[g]))return J.sure('`'+H[g]+'` has no `break`, so it falls through into the next case and its constant gets the next case\'s text. End it with `break;`, or return the text.');}
  for(k=o;k<e;k++){if(v[k]!=='return')continue;var ex=[];for(var r=k+1;r<e&&v[r]!==';';r++)ex.push(v[r]);var s=ex.join(' ');if((ex.length===1&&!/^"/.test(ex[0]))||s==='points ( )'||s==='this . points'||(ex[0]==='-'&&ex.length===2))return J.sure('`label()` returns a `String`, so each case gives text, such as a word in double quotes.');}
  var can=!def||G.some(function(w){return w.length&&!ends(w);}),tail=v.slice(e+1);
  if(!can&&tail.length)return J.sure('With a `default` and every case returning or throwing, the switch never finishes, so the statement after it can never run: javac stops with "unreachable statement". Remove the statement after the switch.');
  if(can&&!tail.length)return J.sure(def?'A case that does not return lets the switch finish, so javac needs a `return` after it ("missing return statement"): return the text the cases set.':'After a `switch` statement javac still needs a `return` or `throw` at the end of `label()` ("missing return statement"), or return the switch expression itself, as in the `Planet` example.');
  var rl=tail.length===3&&tail[0]==='return'&&/^[A-Za-z_$][\w$]*$/.test(tail[1])&&tail[2]===';'?tail[1]:null;
  if(rl&&!def){for(k=1;k<i;k++){if(v[k]===rl&&(v[k-1]==='String'||v[k-1]==='var')&&v[k+1]===';')return J.sure('`'+rl+'` gets its text only inside the cases, and with no `default` javac cannot be sure one of them ran: it stops with "variable '+rl+' might not have been initialized". Give it a value where you declare it, such as `String '+rl+' = null;`.');}}
  var names=t&&t.constants?t.constants.map(function(c){return c.name;}):[];
  for(k=0;k<names.length;k++){var res=jcx(v,{self:names[k],consts:names,type:t.name,fields:{points:1}});
    if(!res){/* not worked out: each case must at least return, throw or set the text */for(g=0;g<G.length;g++){var w0=G[g];if(w0.length&&w0.indexOf('return')<0&&w0.indexOf('throw')<0&&w0.indexOf('=')<0)return 'Each case of the switch gives its text, as in `case PAWN: return "pawn";`, or return a switch expression as in the `Planet` example.';}return true;}
    if(res.thrown)return J.sure('`label()` throws for `'+names[k]+'`: every constant needs a case that gives its text.');
    if(res.ret===null)return J.sure('`label()` returns `null` for `'+names[k]+'`: every constant needs a case that gives its text.');
    if(res.ret!==undefined&&typeof res.ret!=='string')return J.sure('`label()` returns a `String`, so each case gives text, such as a word in double quotes.');}
  return true;}
/* follow-up F2 (C9S-ENUM-01): a default in a switch expression over Piece (on this, or on a parameter or local of type Piece),
   anywhere in the enum; a nested switch is skipped. A switch statement may keep its default: javac does not check a switch
   statement over an enum for missing constants either way, and its default can be what ends label(). */
function enmDefault(t,J){if(!t)return false;function close(v,i){var dd=0;for(;i<v.length;i++){if(v[i]==='('||v[i]==='{')dd++;else if(v[i]===')'||v[i]==='}'){dd--;if(!dd)return i;}}return -1;}
  return t.methods.concat(t.ctors||[]).some(function(x){var v=J.vals(x.body||[]);
    for(var k=0;k+1<v.length;k++){if(v[k]!=='switch'||v[k+1]!=='(')continue;var c=close(v,k+1);if(c<0||v[c+1]!=='{')continue;var sel=v.slice(k+2,c);
      if(!(sel.length===1&&(sel[0]==='this'||J.typeOf(t,x,sel[0])===t.name)))continue;if(k===0||[';','{','}',')','else'].indexOf(v[k-1])>=0)continue;
      var ce=close(v,c+1);for(var q=c+2;q<ce;q++){if(v[q]==='switch'&&v[q+1]==='('){var c2=close(v,q+1);q=c2>=0&&v[c2+1]==='{'?close(v,c2+1):q;continue;}if(v[q]==='default'&&(v[q+1]==='->'||v[q+1]===':'))return true;}}
    return false;});}
var TOPIC={
acts:['guess','types','switch','data'],
predict:{correct:'b',
 why:{
 a:'Positions count from 0, like array indexes.',
 b:'<code>valueOf("LARGE")</code> returns the constant with exactly that name, and <code>ordinal()</code> is its position in the declaration, counting from 0: <code>SMALL</code> is 0, <code>MEDIUM</code> 1, <code>LARGE</code> 2.',
 c:'Printing the constant would show its name, but <code>ordinal()</code> returns an <code>int</code>.',
 d:'<code>"LARGE"</code> matches a constant\'s name exactly, so <code>valueOf</code> finds it.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'yes',label:'Compiles'},{id:'no',label:'Compiler rejects it'}],
  items:[
   {n:'`setVolume(Volume.LOUD)`',lane:'yes',ok:'`Volume.LOUD` is a value of type `Volume`.',w:{no:'The argument is exactly the parameter\'s type.'}},
   {n:'`setVolume("LOUD")`',lane:'no',ok:'A `String` is not a `Volume`, even when it spells a constant\'s name.',w:{yes:'Text that spells a name is still a `String`, not the enum type.'}},
   {n:'`setVolume(2)`',lane:'no',ok:'An `int` is not a `Volume`; enum constants are not numbers.',w:{yes:'Enum constants are objects of their own type, not `int` values.'}},
   {n:'`setGain(42)`',lane:'yes',ok:'It compiles: any `int` fits, even one that means nothing. This is the gap an enum closes.',w:{no:'The compiler sees only an `int` parameter, so 42 is accepted.'}}],
  done:'An enum parameter accepts only its own constants (or `null`); an `int` parameter accepts any number, including meaningless ones.'}),
 /* main's switch MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'err',expl:{nul:'A switch expression must always produce a value; Java does not fill in `null`.',err:'A switch expression must cover every constant, and `GREEN` has no case and there is no `default`.',ex:'The compiler catches the missing case before the program runs.',empty:'Java never invents an empty string for a missing case.'},mis:{nul:'A switch expression cannot silently produce nothing.',ex:'The missing case is caught by the compiler, not at run time.',empty:'No value is invented for a missing case.'}},
  r2:{ok:'none',expl:{err:'A switch statement over enum constants like this one may leave some out; a switch expression may not.',none:'No case matches `GREEN`, so the statement does nothing.',slow:'Arrow cases never fall through to the next case.',ex:'A switch statement with no matching case simply does nothing.'},mis:{err:'A plain switch statement over enum constants may skip constants.',slow:'Arrow cases do not fall through.',ex:'An unmatched switch statement does nothing.'},answer:'It compiles and prints nothing: a switch statement over enum constants need not cover every constant, so for `GREEN` no case runs.'}}),
 /* main's enum task (Activity 3 there); its eight checks, grouped by the five TODOs */
 4:{file:'Piece.java',cls:'Piece',goals:['values','field','ctor','getter','label'],
  /* label, points and the constructor are read through their declared names: a switch expression held in a local, a returned
     local copy, a parameter copied to a local first */
  norm:[{type:'Piece',method:'label',keep:['points'],reads:[6,7]},{type:'Piece',method:'points',keep:['points'],reads:[5]},{type:'Piece',ctor:1,arith:true,keep:['points'],reads:[4]}],
  done:'Each `Piece` constant now carries its own value, so code can ask `Piece.ROOK.points()` instead of keeping a separate table of numbers.',
  checks:[
  {goal:'values',label:'The four constants each pass one argument.',fail:'Add the value in parentheses after each constant.',test:function(m,J){var t=J.type(m,'Piece');if(!t||t.kind!=='enum')return 'Keep `enum Piece`.';var names=t.constants.map(function(c){return c.name;}).join(',');if(names!=='PAWN,KNIGHT,ROOK,QUEEN')return 'Keep the four constants `PAWN`, `KNIGHT`, `ROOK` and `QUEEN`, in that order.';var bad=t.constants.filter(function(c){return enmArgs(c)!==1;})[0];return bad?'`'+bad.name+'` needs exactly one value in parentheses.':true;}},
  {goal:'values',label:'The values are 1, 3, 5 and 9 points.',fail:'Check each value against the task.',test:function(m,J){var t=J.type(m,'Piece');if(!t)return false;var want={PAWN:'1',KNIGHT:'3',ROOK:'5',QUEEN:'9'};var lim=null;for(var k=0;k<t.constants.length;k++){var c=t.constants[k];if(enmArgs(c)!==1)return false;var a=J.vals(c.args),val=a.length===1&&!/^[A-Za-z_$]/.test(a[0])?a[0]:enmInt(a);/* int arithmetic of literals (`1 + 2`) is worked out; a field of Piece named by its simple name fails as javac fails it
       (javac 25.0.5: "illegal forward reference", or "non-static variable ... static context"); a qualified or other-class
       constant is valid Java this checker does not work out (follow-up F1, COS-R5-ENUMS-01) */
    if(val===null){var own=a.filter(function(w,i){return a[i-1]!=='.'&&a[i+1]!=='.'&&!!J.field(t,w);})[0];if(own)return J.sure(J.field(t,own).mods.indexOf('static')>=0?'`'+c.name+'('+a.join(' ')+')` reads `'+own+'` before its declaration below the constants, so javac stops with "illegal forward reference". Write the number itself, such as `PAWN(1)`.':'`'+own+'` is a field of each constant, so `'+c.name+'('+a.join(' ')+')` cannot read it there: javac stops with "non-static variable '+own+' cannot be referenced from a static context". Write the number itself, such as `PAWN(1)`.');lim=lim||c;continue;}if(val!==want[c.name])return '`'+c.name+'` should be worth '+want[c.name]+' points.';}return lim?J.limit('a value given as a named constant or worked out from an expression, as in `'+lim.name+'('+J.vals(lim.args).join(' ')+')`. Write each value as a plain number, such as `PAWN(1)`.',lim.pos):true;}},
  {goal:'field',label:'A `private final int` field named `points` exists.',fail:'Add the field after the constants.',test:function(m,J){var f=J.field(J.type(m,'Piece'),'points');if(!f)return 'Add a field named `points`.';if(f.type!=='int')return 'The field type is `int`.';/* follow-up F1, COS-ENUM-01: a static field is one value shared by every constant */if(f.mods.indexOf('static')>=0)return 'Leave out `static`: each constant keeps its own value in its own `points` field.';if(J.access(f)!=='private')return 'Make the field `private`.';if(f.mods.indexOf('final')<0)return 'Make the field `final`: a piece never changes value.';return true;}},
  {goal:'ctor',label:'A constructor takes one `int` and is not `public`.',fail:'Add the constructor.',test:function(m,J){var t=J.type(m,'Piece');if(!t)return false;var c=t.ctors[0];if(!c)return 'Add a constructor named `Piece`.';if(c.params.length!==1||c.params[0].type!=='int')return 'It takes one `int`.';var a=J.access(c);if(a==='public'||a==='protected')return 'An enum constructor cannot be `'+a+'`; leave the modifier out or use `private`.';return true;}},
  {goal:'ctor',label:'The constructor stores its argument in the field.',fail:'Assign the field in the constructor.',test:function(m,J){var t=J.type(m,'Piece'),c=t&&t.ctors[0];if(!c)return false;var p=c.params[0]&&c.params[0].name;
    /* a blank final field may be assigned only in a constructor or initializer (JLS 16.1.10), never in a method */
    var asg=t.methods.filter(function(x){return x.body&&(J.has(x.body,['this','.','points','='])>=0||(J.has(x.body,['points','='])>=0&&!x.params.some(function(q){return q.name==='points';})));})[0];if(asg)return J.sure('A `final` field can be assigned only in the constructor, so `'+asg.name+'` cannot assign `points`; store the value in the constructor itself.');/* a constructor that never reads its parameter ignores it, whatever else is unresolved (F3d) */if(p&&J.vals(c.body).every(function(w,k,a){return w!==p||a[k-1]==='.';}))return J.sure('Store the parameter in the field: this constructor never reads `'+p+'`, so every constant would get the same value.');
    /* the stored value is the parameter itself, ending the statement (review r4 ENM-01) */if(J.has(c.body,['this','.','points','=',p,';'])>=0)return true;if(p!=='points'&&J.has(c.body,['points','=',p,';'])>=0)return true;var cv=J.vals(c.body),sa=J.has(c.body,['this','.','points','=',p]),sb=sa>=0?sa+5:(p!=='points'?J.has(c.body,['points','=',p]):-1);if(sb>=0&&sa<0)sb+=3;/* adding 0 or multiplying by 1 changes nothing, so it is left to the unresolved path, never refused */if(sb>=0&&!((cv[sb]==='+'||cv[sb]==='-')&&cv[sb+1]==='0'&&cv[sb+2]===';')&&!((cv[sb]==='*'||cv[sb]==='/')&&cv[sb+1]==='1'&&cv[sb+2]===';'))return J.sure('Store the parameter itself, unchanged: each constant passes the value its piece is worth.');if(cv.some(function(w,k){return w==='points'&&cv[k-1]!=='.'&&cv[k+1]==='='&&cv[k+2]==='points'&&cv[k+3]===';';}))return J.sure('Without `this.` the parameter is assigned to itself.');return 'Store the parameter in the field `points`.';}},
  {goal:'getter',label:'Method `int points()` returns the field.',fail:'Add the method.',test:function(m,J){var r=(function(){var x=J.methods(J.type(m,'Piece'),'points')[0];if(!x)return 'Add a method named `points`.';if(x.type!=='int')return J.sure('It returns an `int`.');if(x.params.length)return J.sure('It takes no parameters.');if(x.mods.indexOf('static')>=0)return J.sure('Leave out `static`: each constant returns its own value.');if(!x.body||J.has(x.body,['return'])<0||J.vals(x.body).indexOf('points')<0)return 'Return the field `points`.';var cv=J.vals(x.body).join(' ');if(cv!=='return points ;'&&cv!=='return this . points ;'){
    /* a helper or a body of several statements the reader cannot follow is not a try */
    if(x.opaque||J.top(x.body).length>1)return J.limit('a getter of more than one statement or a helper method with more than one statement. Return the field from `points()`, or from a helper that is one `return` statement.',x.body[0].p);
    return 'Return the field itself, unchanged, as `gravity()` does in the `Planet` example.';}return true;})();/* settled by working points() out for each constant's value (F3c) */var x=J.methods(J.type(m,'Piece'),'points')[0];return x&&x.body&&x.type==='int'&&!x.params.length?J.settle(r,x.body,[1,3,5,9].map(function(p){return [{fields:{points:p}},function(o){return o.ret===p;}];}),'Return the field itself, unchanged, as `gravity()` does in the `Planet` example.'):r;}},
  {goal:'label',label:'Method `String label()` returns a `switch` on `this`.',fail:'Add the method under the last `TODO`.',test:function(m,J){var x=J.methods(J.type(m,'Piece'),'label')[0];if(!x)return 'Add a method named `label`.';if(x.type!=='String')return J.sure('It returns a `String`.');if(x.params.length)return J.sure('It takes no parameters.');if(x.mods.indexOf('static')>=0)return J.sure('Leave out `static`: the switch reads the constant the method was called on.');var st=x.body?enmStmt(x.body,J,J.type(m,'Piece')):null;if(st!==null)return st;if(!x.body||J.has(x.body,['return','switch','(','this',')'])<0){
    /* a helper, or a switch expression assigned to a local in steps, is not followed here and is not a try */
    if(x.body&&(x.opaque||J.has(x.body,['=','switch','(','this',')'])>=0))return J.limit('a switch result built in several steps or a helper method with more than one statement. Return the switch expression from `label()`, or from one local set once.',x.body[0].p);
    return 'Return a switch expression on `this`, as in the `Planet` example.';}var lv=J.vals(x.body);/* A block or a longer String expression is fine after ->; a single token must be a double-quoted literal, and the piece's int value is not text */for(var k=0;k<lv.length;k++){if(lv[k]!=='->'||lv[k+1]==='{')continue;var ex=[];for(var q=k+1;q<lv.length&&lv[q]!==';';q++)ex.push(lv[q]);var s=ex.join(' ');if((ex.length===1&&!/^"/.test(ex[0]))||s==='points ( )'||s==='this . points'||(ex[0]==='-'&&ex.length===2))return J.sure('`label()` returns a `String`, so each case gives text, such as a word in double quotes.');}return true;}},
  {goal:'label',label:'The switch has a case for every constant and no `default`.',fail:'Give each constant its own case.',test:function(m,J){var x=J.methods(J.type(m,'Piece'),'label')[0];/* a default in any switch expression over Piece, anywhere in the enum, whatever else is unresolved (F3d, COE-R5-ENUMS-01); a switch statement may keep its default (follow-up F2, C9S-ENUM-01) */if(enmDefault(J.type(m,'Piece'),J))return J.sure('Remove `default`: with a case for every constant, the compiler can check that none is missing.');if(!x||!x.body||J.has(x.body,['switch'])<0)return false;if(J.has(x.body,['case'])<0)return 'Add `case` labels inside the switch.';var bv=J.vals(x.body),labels=[];for(var k=0;k<bv.length;k++)if(bv[k]==='case')for(var q=k+1;q<bv.length&&bv[q]!=='->'&&bv[q]!==':';q++)labels.push(bv[q]);var miss=['PAWN','KNIGHT','ROOK','QUEEN'].filter(function(c){return labels.indexOf(c)<0;});return miss.length?'Add a case for '+miss.map(function(c){return '`'+c+'`';}).join(', ')+'.':true;}}]}}
};
