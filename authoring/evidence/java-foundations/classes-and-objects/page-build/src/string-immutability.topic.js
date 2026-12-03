/* follow-up F2: a small evaluator for one method body, so a check can settle a form by running it for sample inputs (the
   shared J.run has no loops, calls or switch). jcx(v, env) takes the body's token values and runs them: int, long, char,
   boolean, String and StringBuilder locals; if, for, while, do, switch (old-style or arrow), break, continue, return and
   throw; + - * / % and comparisons, && || ! and ?:, casts; the common String and StringBuilder methods (follow-up F3:
   also sb.charAt and sb.substring on the builder's current text), String.valueOf, String.format (%s, %d), Integer.toString and (F3)
   Integer.valueOf of a number, Math.max/min and (F3) Math.abs, (F3) (int) Math.pow(a, b) of small whole numbers, and
   Objects.equals; print statements are stepped over. env.locals
   holds the parameters, env.fields the fields (read as `name` or `this.name`), env.self and env.consts an enum constant and
   its siblings (env.type its enum). It returns {ret: value, at: index of the return token}, {thrown: true} or {done: true},
   each with the fields and locals as they end; env.reached collects the index of every return that ran. A String is a JS string, a
   char {c}, a StringBuilder {sb}, an enum constant {en}. Anything else (an unknown name or method, an array, a lambda, a
   loop that runs too long) gives null: the evaluator cannot work the form out. Follow-up F3: env.why is then set to the
   source text of the piece it could not run (the innermost call, name or expression, else the statement), or '#steps'. */
function jcx(v,env){var i=0,steps=0,L={},F={},cur=null,curSt=null;function Bail(d){this.d=d;}function bail(d){throw new Bail(d);}
  /* follow-up F3: the source text of tokens a..b-1, spaced the way Java is usually written */
  function txt(a,b){var o='';for(var k=a;k<b&&k<v.length;k++){var w=v[k],p=k>a?v[k-1]:'';if(k>a&&!/^[.,;)\]]$/.test(w)&&!(w==='('&&/^[\w$]+$/.test(p)&&['return','if','for','while','switch'].indexOf(p)<0)&&!(w==='['&&/^[\w$\]]+$/.test(p))&&!/^[.(\[!]$/.test(p)&&!(w==='++'||w==='--'))o+=' ';o+=w;}return o;}
  function call(k){var j=k+1,dp=0;if(v[j]!=='(')return v[k];do{if(v[j]==='(')dp++;if(v[j]===')')dp--;j++;}while(dp&&j<v.length);return txt(k,j);}
  function sp(n,s){n.s=s;n.e=i;return n;}
  function Ret(x,at){this.v=x;this.at=at;}function Brk(){}function Cont(){}function Thr(){}
  function pk(o){return v[i+(o||0)];}function eat(w){if(v[i]!==w)bail();i++;}
  var ID=/^[A-Za-z_$][\w$]*$/,STR=/^"([^"\\]|\\.)*"$/,CHR=/^'([^'\\]|\\.)'$/,KW=['if','else','for','while','do','switch','case','default','break','continue','return','throw','new','this','true','false','null','int','long','char','boolean','String','var','final','StringBuilder','super','class','try','catch','finally','instanceof','void','static','yield'];
  function isName(w){return !!w&&ID.test(w)&&KW.indexOf(w)<0;}
  function unesc(s){return s.replace(/\\(.)/g,function(_,c){return c==='n'?'\n':c==='t'?'\t':c;});}
  /* ---- parsing */
  function expr(){var a=tern(),w=pk();if(/^([+\-*\/%]?=)$/.test(w||'')){if(a.k!=='nm'&&a.k!=='fld')bail();i++;return {k:'asg',op:w,t:a,e:expr()};}return a;}
  function tern(){var s=i,c=bin(0);if(pk()!=='?')return c;i++;var a=expr();eat(':');return sp({k:'?',c:c,a:a,b:expr()},s);}
  var PREC=[['||'],['&&'],['==','!='],['<','<=','>','>='],['+','-'],['*','/','%']];
  function bin(l){if(l===PREC.length)return un();var s=i,a=bin(l+1);while(PREC[l].indexOf(pk())>=0){var o=v[i++];a=sp({k:'bin',o:o,a:a,b:bin(l+1)},s);}return a;}
  function un(){var w=pk();if(w==='!'||w==='-'||w==='+'){i++;return {k:'un',o:w,a:un()};}
    if(w==='++'||w==='--'){i++;var t=un();if(t.k!=='nm'&&t.k!=='fld')bail();return {k:'inc',o:w,t:t,pre:1};}
    if(w==='('&&['int','long','char','String','Object','CharSequence'].indexOf(pk(1))>=0&&pk(2)===')'){var s=i;i+=3;var ty=v[i-2];return sp({k:'cast',ty:ty,a:un()},s);}
    return post();}
  function args(){eat('(');var a=[];if(pk()!==')'){for(;;){a.push(expr());if(pk()===','){i++;}else{break;}}}eat(')');return a;}
  function post(){var s=i,a=prim();for(;;){var w=pk();
    if(w==='.'&&isName(pk(1))&&pk(2)==='('){var m=v[i+1];i+=2;a=sp({k:'call',o:a,m:m,a:args()},s);continue;}
    if(w==='++'||w==='--'){if(a.k!=='nm'&&a.k!=='fld')bail();i++;a={k:'inc',o:w,t:a};continue;}
    return a;}}
  function prim(){var w=pk(),s=i;if(w===undefined)bail();
    if(w==='('){i++;var e=expr();eat(')');return e;}
    if(/^\d+$/.test(w)){i++;if(+w>2147483647)bail();return {k:'lit',v:+w};}
    if(w==='true'||w==='false'){i++;return {k:'lit',v:w==='true'};}
    if(w==='null'){i++;return {k:'lit',v:null};}
    if(STR.test(w)){i++;return {k:'lit',v:unesc(w.slice(1,-1))};}
    if(CHR.test(w)){i++;return {k:'lit',v:{c:unesc(w.slice(1,-1))}};}
    if(w==='this'&&pk(1)==='.'&&isName(pk(2))&&pk(3)!=='('){i+=3;return {k:'fld',n:v[i-1]};}
    if(w==='this'&&pk(1)!=='.'&&pk(1)!=='('){i++;return {k:'this'};}
    if(w==='new'&&(pk(1)==='StringBuilder'||pk(1)==='String')&&pk(2)==='('){i+=2;var ty2=v[i-1];return sp({k:'new',ty:ty2,a:args()},s);}
    if(['String','Integer','Math','Objects'].indexOf(w)>=0&&pk(1)==='.'&&isName(pk(2))&&pk(3)==='('){i+=3;var sm=v[i-1];return sp({k:'scall',c:w,m:sm,a:args()},s);}
    if(w==='System'&&pk(1)==='.'&&pk(2)==='out'&&pk(3)==='.'&&(pk(4)==='println'||pk(4)==='print')&&pk(5)==='('){i+=5;return {k:'print',a:args()};}
    if(isName(w)){i++;if(pk()==='(')bail(call(s));
      if(pk()==='.'&&isName(pk(1))&&pk(2)!=='('){if(!env.type||w!==env.type)bail();i+=2;return {k:'nm',n:v[i-1],q:1};}
      return sp({k:'nm',n:w},s);}
    bail();}
  var TY=['int','long','char','boolean','String','var','StringBuilder'];
  function isDecl(){var j=pk()==='final'?1:0;return TY.indexOf(pk(j))>=0&&isName(pk(j+1));}
  function decl(){if(pk()==='final')i++;var ty=v[i++],ds=[];for(;;){var n=pk();if(!isName(n))bail();i++;var e=null;if(pk()==='='){i++;e=expr();}ds.push({n:n,e:e,ty:ty});if(pk()===','){i++;}else{break;}}return {k:'decl',ds:ds};}
  function label(){var w=pk();if(w==='-'&&/^\d+$/.test(pk(1)||'')){i+=2;return {v:-v[i-1]};}if(/^\d+$/.test(w||'')){i++;return {v:+w};}if(STR.test(w||'')){i++;return {v:unesc(w.slice(1,-1))};}if(CHR.test(w||'')){i++;return {v:{c:unesc(w.slice(1,-1))}};}
    if(isName(w)){i++;if(pk()==='.'&&isName(pk(1))){if(w!==env.type)bail();i+=2;return {en:v[i-1]};}return {en:w};}bail();}
  function stmt(){var w=pk(),at=i;curSt={s:at};if(++steps>5000||w===undefined)bail();
    if(w===';'){i++;return {k:'nop'};}
    if(w==='{'){i++;var b=[];while(pk()!=='}'){b.push(stmt());}i++;return {k:'blk',b:b};}
    if(w==='if'){i++;eat('(');var c=expr();eat(')');var t=stmt(),e=null;if(pk()==='else'){i++;e=stmt();}return {k:'if',c:c,t:t,e:e};}
    if(w==='while'){i++;eat('(');var c2=expr();eat(')');return {k:'loop',c:c2,b:stmt(),u:[]};}
    if(w==='do'){i++;var b2=stmt();eat('while');eat('(');var c3=expr();eat(')');eat(';');return {k:'do',c:c3,b:b2};}
    if(w==='for'){i++;eat('(');var init=[];if(pk()!==';'){if(isDecl()){init.push(decl());}else{for(;;){init.push({k:'ex',e:expr()});if(pk()===','){i++;}else{break;}}}}
      eat(';');var c4=pk()===';'?{k:'lit',v:true}:expr();eat(';');var up=[];if(pk()!==')'){for(;;){up.push(expr());if(pk()===','){i++;}else{break;}}}eat(')');
      return {k:'blk',b:init.concat([{k:'loop',c:c4,b:stmt(),u:up}])};}
    if(w==='break'||w==='continue'){i++;eat(';');return {k:w};}
    if(w==='return'){i++;var e5=pk()===';'?null:expr();eat(';');return {k:'ret',e:e5,at:at,s:at,e2:i-1};}
    if(w==='throw'){i++;var d=0;while(pk()!==';'||d){if(pk()===undefined)bail();if(pk()==='(')d++;if(pk()===')')d--;i++;}i++;return {k:'throw'};}
    if(w==='switch'){i++;eat('(');var sel=expr();eat(')');eat('{');var gs=[],arrow=null;
      while(pk()!=='}'){var labs=[],def=false;
        do{if(pk()==='default'){i++;def=true;}else{eat('case');for(;;){labs.push(label());if(pk()===','){i++;}else{break;}}}
          var sep=pk();if(sep!==':'&&sep!=='->')bail();if(arrow===null){arrow=sep==='->';}else if(arrow!==(sep==='->')){bail();}i++;}while(!arrow&&(pk()==='case'||pk()==='default'));
        var body=[];if(arrow){if(pk()==='{'||pk()==='throw'){body.push(stmt());}else{body.push({k:'ex',e:expr()});eat(';');}body.push({k:'break'});}
        else{while(pk()!=='case'&&pk()!=='default'&&pk()!=='}'){body.push(stmt());}}
        gs.push({labs:labs,def:def,b:body});}
      i++;return {k:'sw',sel:sel,gs:gs};}
    if(isDecl()){var dd=decl();eat(';');dd.s=at;dd.e=i-1;return dd;}
    var e6=expr();eat(';');return {k:'ex',e:e6,s:at,e2:i-1};}
  /* ---- running */
  function S(x){if(typeof x==='string')return x;if(x===null)return 'null';if(typeof x==='number'||typeof x==='boolean')return String(x);if(x&&x.c!==undefined)return x.c;if(x&&x.sb!==undefined)return x.sb;if(x&&x.en)return x.en;bail();}
  function N(x){if(typeof x==='number')return x;if(x&&x.c!==undefined)return x.c.charCodeAt(0);bail();}
  function B(x){if(typeof x!=='boolean')bail();return x;}
  function I(x){if(Math.abs(x)>2147483647)bail();return x;}
  function get(n){if(L.hasOwnProperty(n)){if(L[n]===undefined)bail();return L[n];}if(F.hasOwnProperty(n))return F[n];if(env.consts&&env.consts.indexOf(n)>=0)return {en:n};bail();}
  function load(t){if(t.k==='fld'){if(!F.hasOwnProperty(t.n))bail();return F[t.n];}return get(t.n);}
  function store(t,x){if(t.k==='fld'){if(!F.hasOwnProperty(t.n))bail();F[t.n]=x;return;}if(t.q)bail();if(L.hasOwnProperty(t.n)){L[t.n]=x;return;}if(F.hasOwnProperty(t.n)){F[t.n]=x;return;}bail();}
  function jeq(x,y){if(x===null)return y===null;if(typeof x==='string')return y===x;if(x.en)return !!(y&&y.en===x.en);if(typeof x==='number'||typeof x==='boolean')return x===y;bail();}
  function ev(n){var p=cur;if(n.s!==undefined)cur=n;var r=ev0(n);cur=p;return r;}
  function ev0(n){var a,b,x,y,o;
    switch(n.k){
    case 'lit':return n.v;
    case 'nm':return get(n.n);
    case 'fld':return load(n);
    case 'this':if(!env.self)bail();return {en:env.self};
    case '?':return B(ev(n.c))?ev(n.a):ev(n.b);
    case 'un':a=ev(n.a);return n.o==='!'?!B(a):n.o==='-'?I(-N(a)):N(a);
    case 'cast':if((n.ty==='int'||n.ty==='long')&&n.a.k==='scall'&&n.a.c==='Math'&&n.a.m==='pow'&&n.a.a.length===2){a=n.a.a.map(ev);cur=n;x=N(a[0]);y=N(a[1]);if(y<0||y>62)bail();y=Math.pow(x,y);if(Math.abs(y)>2147483647)bail();return y;}
      a=ev(n.a);if(n.ty==='int'||n.ty==='long')return N(a);if(n.ty==='char'){if(typeof a==='number')return {c:String.fromCharCode(a)};if(a&&a.c!==undefined)return a;bail();}if(n.ty==='String'){if(a===null||typeof a==='string')return a;bail();}return a;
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
    case 'scall':a=n.a.map(ev);cur=n;
      if(n.c==='String'&&n.m==='valueOf'&&a.length===1)return S(a[0]);
      if(n.c==='String'&&n.m==='format'&&a.length&&typeof a[0]==='string'){var k=1;if(/%/.test(a[0].replace(/%[sdn%]/g,'')))bail();x=a[0].replace(/%([sdn%])/g,function(_,f){if(f==='%')return '%';if(f==='n')return '\n';if(k>=a.length)bail();var z=a[k++];if(f==='d'&&typeof z!=='number')bail();return S(z);});return x;}
      if(n.c==='Integer'&&n.m==='toString'&&a.length===1&&(typeof a[0]==='number'||(a[0]&&a[0].c!==undefined)))return String(N(a[0]));
      /* follow-up F3: Integer.valueOf of an int (or a char, widened) is that number, printed the same way */
      if(n.c==='Integer'&&n.m==='valueOf'&&a.length===1&&(typeof a[0]==='number'||(a[0]&&a[0].c!==undefined)))return N(a[0]);
      if(n.c==='Math'&&(n.m==='max'||n.m==='min')&&a.length===2)return Math[n.m](N(a[0]),N(a[1]));
      if(n.c==='Math'&&n.m==='abs'&&a.length===1)return I(Math.abs(N(a[0])));
      if(n.c==='Objects'&&n.m==='equals'&&a.length===2)return jeq(a[0],a[1]);
      bail();
    case 'call':if(n.o.k==='nm'&&!n.o.q&&!L.hasOwnProperty(n.o.n)&&!F.hasOwnProperty(n.o.n)&&!(env.consts&&env.consts.indexOf(n.o.n)>=0))bail();
      o=ev(n.o);a=n.a.map(ev);cur=n;var m=n.m,c=a.length;if(o===null)throw new Thr();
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
        /* follow-up F3: charAt and substring read the builder's text as it is at that moment */
        if(m==='charAt'&&c===1){x=N(a[0]);if(x<0||x>=o.sb.length)throw new Thr();return {c:o.sb[x]};}
        if(m==='substring'&&(c===1||c===2)){x=N(a[0]);y=c===2?N(a[1]):o.sb.length;if(x<0||y>o.sb.length||x>y)throw new Thr();return o.sb.slice(x,y);}
        if(m==='setLength'&&c===1){x=N(a[0]);if(x<0)throw new Thr();if(x>o.sb.length)bail();o.sb=o.sb.slice(0,x);return undefined;}
        if(m==='deleteCharAt'&&c===1){x=N(a[0]);if(x<0||x>=o.sb.length)throw new Thr();o.sb=o.sb.slice(0,x)+o.sb.slice(x+1);return o;}
        if(m==='insert'&&c===2){x=N(a[0]);if(x<0||x>o.sb.length)throw new Thr();o.sb=o.sb.slice(0,x)+S(a[1])+o.sb.slice(x);return o;}
        if(m==='reverse'&&!c){o.sb=o.sb.split('').reverse().join('');return o;}
        bail();}
      if(o&&o.en){if((m==='name'||m==='toString')&&!c)return o.en;if(m==='equals'&&c===1)return !!(a[0]&&a[0].en===o.en);bail();}
      bail();}
    bail();}
  function lmatch(l,s){if(l.en!==undefined){if(!(s&&s.en))bail();return s.en===l.en;}if(typeof l.v==='string')return s===l.v;return N(s)===N(l.v);}
  function run(s){if(++steps>20000)bail('#steps');var k;
    switch(s.k){
    case 'nop':return;
    case 'blk':s.b.forEach(run);return;
    case 'decl':curSt=s;s.ds.forEach(function(d){var x=d.e?ev(d.e):undefined;if(d.ty==='char'&&typeof x==='number')x={c:String.fromCharCode(x)};L[d.n]=x;});return;
    case 'ex':curSt=s;ev(s.e);return;
    case 'if':if(B(ev(s.c))){run(s.t);}else if(s.e){run(s.e);}return;
    case 'loop':curSt=null;while(B(ev(s.c))){try{run(s.b);}catch(x){if(x instanceof Brk)break;if(!(x instanceof Cont))throw x;}s.u.forEach(ev);if(++steps>20000)bail('#steps');}return;
    case 'do':do{try{run(s.b);}catch(x){if(x instanceof Brk)break;if(!(x instanceof Cont))throw x;}if(++steps>20000)bail('#steps');}while(B(ev(s.c)));return;
    case 'break':throw new Brk();
    case 'continue':throw new Cont();
    case 'ret':curSt=s;var r=s.e?ev(s.e):undefined;if(env.reached)env.reached[s.at]=1;throw new Ret(r,s.at);
    case 'throw':throw new Thr();
    case 'sw':var sv=ev(s.sel),st=-1,df=-1;if(sv===null)throw new Thr();s.gs.forEach(function(g,gi){if(st<0&&g.labs.some(function(l){return lmatch(l,sv);}))st=gi;if(g.def)df=gi;});if(st<0)st=df;if(st<0)return;
      try{for(k=st;k<s.gs.length;k++){s.gs[k].b.forEach(run);}}catch(x){if(!(x instanceof Brk))throw x;}return;}
    bail();}
  var phase='parse';try{var body=[];while(i<v.length){body.push(stmt());}steps=0;phase='run';cur=null;curSt=null;
    Object.keys(env.locals||{}).forEach(function(k){L[k]=env.locals[k];});Object.keys(env.fields||{}).forEach(function(k){F[k]=env.fields[k];});
    try{body.forEach(run);return {done:true,fields:F,locals:L};}
    catch(x){if(x instanceof Ret)return {ret:x.v,at:x.at,fields:F,locals:L};if(x instanceof Thr)return {thrown:true,fields:F,locals:L};throw x;}
  }catch(e){if(e instanceof Bail){var j=i;while(phase==='parse'&&j<v.length&&v[j]!==';')j++;var at=phase==='parse'?{s:curSt?curSt.s:i,e:Math.max(j,i+1)}:cur||curSt;
      env.why=e.d||(at?txt(at.s,at.e2!==undefined?at.e2:at.e!==undefined?at.e:at.s+1):null);}return null;}}
/* follow-up F2 (C2-SME-STR-01): numbers worked out by jcx must still return the task's text ("1,2,3," for n = 3). A wrong
   result is the loop's when the builder itself holds the wrong text ({wrong}), the return's when the builder holds the
   right text ({wrongRet}).
   Follow-up F3 (FUS-STR-01, coordinator ruling 2026-12-03): the built text is this page's core goal, so it passes only when
   it is worked out right for every sample, n = 3, 1, 0, 2, 4 and 5. A sample worked out wrong fails ({wrong} or {wrongRet},
   the first in that order). Otherwise a sample the evaluator cannot run, in the loop body, the header or the return, fails
   the goal closed with the limit note ({cant}), never accepted unchecked. A return or a new builder inside the loop is
   named by its own check, which comes first. */
function strCant(what,plain){var w=what&&what!=='#steps'?String(what).replace(/`/g,"'"):null;if(w&&w.length>60)w=w.slice(0,57)+'…';
  return (plain?'The practice checker cannot work out '+plain+' here':w?'The practice checker cannot run `'+w+'` here':what==='#steps'?'The practice checker stopped working out `numbers` after too many steps':'The practice checker cannot run part of `numbers` here')+', so it cannot confirm that `numbers(3)` returns `"1,2,3,"`. That is its limit, not your mistake: rewrite that part with what the task uses, such as `sb.append(i)`, `sb.append(",")` or `String.valueOf(i)`, and check again.';}
/* follow-up F4 (FUE-SME-STR-01): the body of the first `for` loop, read the same way with or without braces: the tokens
   inside its braces, or the one statement a brace-less loop runs (which may itself be a brace-less if). null when there
   is no `for` loop. J.block would take the next `{` after `for`, which a brace-less loop does not have. */
function strFor(toks,J){var v=J.vals(toks),a=v.indexOf('for');if(a<0||v[a+1]!=='(')return null;var d=0,k=a+1;do{if(v[k]==='(')d++;else if(v[k]===')')d--;k++;}while(d>0&&k<v.length);if(d)return null;
  var o=J.top(toks.slice(k))[0];return o?(o.kind==='block'?o.body:o.toks):null;}
/* follow-up F4: a String local reassigned inside the loop body b makes a new String each pass, whatever builds the
   right-hand side: the message naming it, or null */
function strReasg(x,J,b){var v=J.vals(x.body),names=[];for(var k=0;k+2<v.length;k++)if(v[k]==='String'&&/^[A-Za-z_$][\w$]*$/.test(v[k+1])&&(v[k+2]==='='||v[k+2]===';'||v[k+2]===','))names.push(v[k+1]);
  var w=J.vals(b);for(var q=0;q+1<w.length;q++)if(names.indexOf(w[q])>=0&&(w[q+1]==='='||w[q+1]==='+=')&&w[q-1]!=='String'&&w[q-1]!=='.')return 'Reassigning `'+w[q]+'` inside the loop still builds a new `String` each pass; append to the builder instead.';
  return null;}
function strRun(x,J){if(!x||!x.body||x.params.length!==1)return null;var fl=strFor(x.body,J)||[];
  if(J.vals(fl).indexOf('return')>=0)return {cant:strCant(null,'a `return` inside the loop')};if(J.has(fl,['new','StringBuilder'])>=0)return {cant:strCant(null,'a new builder inside the loop')};
  var v=J.vals(x.body),d=J.has(x.body,['=','new','StringBuilder']),bn=d>0?v[d-1]:null,p=x.params[0].name,ns=[3,1,0,2,4,5],cant=null,first=null,wrong=null;
  for(var k=0;k<ns.length;k++){var L={},W='',env={locals:L};for(var q=1;q<=ns[k];q++)W+=q+',';L[p]=ns[k];var o=jcx(v,env);
    if(!o){if(!cant)cant=strCant(env.why);continue;}
    if(o.ret===W)continue;
    /* what came out instead: an exception, null or a String is a sure result; anything else (falling off the end, a
       builder returned as it is) is the return's to name when the builder holds the right text, and not worked out otherwise */
    var held=bn&&o.locals[bn]&&o.locals[bn].sb!==undefined?o.locals[bn].sb:null,sure=o.thrown||o.ret===null||typeof o.ret==='string';
    if(held!==W&&!sure){if(!cant)cant=strCant(null,o.done?'the end of `numbers` without a `return`':'what `numbers` returns');continue;}
    var got='`numbers('+ns[k]+')` now '+(o.thrown?'throws an exception':o.ret===null?'returns `null`':typeof o.ret==='string'?'returns `"'+o.ret.replace(/`/g,"'")+'"`':'does not return that text')+', but it must still return `"'+W+'"`';
    var r=held===W?{wrongRet:got+': the builder holds the right text, so return all of it, with `'+bn+'.toString()`.'}:{wrong:got+': each pass appends the number and then a comma, once, for every number from 1 to `n`.'};
    if(!first)first=r;if(r.wrong&&!wrong)wrong=r;}
  /* the first sample worked out wrong decides the message; the built text ticks only when no sample built it wrong and
     every sample was worked out */
  if(first&&first.wrong)return first;if(wrong)return wrong;if(cant)return first?{wrongRet:first.wrongRet,cant:cant}:{cant:cant};
  return first||{ok:true};}
var TOPIC={
acts:['guess','sort','share','report'],
predict:{correct:'b',
 why:{
 a:'<code>toUpperCase()</code> does not change the string <code>s</code> refers to; it returns the result.',
 b:'A <code>String</code> can never change. <code>toUpperCase()</code> returns the upper-case result as its value, and this code throws that result away, so <code>s</code> still refers to <code>"java"</code>.',
 c:'Java lets you call a method and ignore what it returns.',
 d:'Nothing empties <code>s</code>; it still refers to <code>"java"</code>.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'same',label:'Original unchanged; result returned'},{id:'mut',label:'Changes the object itself'}],
  items:[
   {n:'`s.toUpperCase()`',lane:'same',ok:'It returns the upper-case result; `s` is unchanged.',w:{mut:'A `String` cannot change; the result is returned instead.'}},
   {n:'`sb.append("!")`',lane:'mut',ok:'`append` adds to the builder itself and returns that same builder.',w:{same:'`StringBuilder` is mutable: `append` changes the builder.'}},
   {n:'`sb.toString()`',lane:'same',ok:'`toString` only reads the builder and returns a new `String`; `sb` is unchanged.',w:{mut:'Not every `StringBuilder` method edits the builder: `toString` only reads it.'}},
   {n:'`sb.reverse()`',lane:'mut',ok:'`reverse` reorders the characters inside the builder.',w:{same:'On a `StringBuilder`, `reverse` changes the builder\'s own contents.'}},
   {n:'`s.concat("!")`',lane:'same',ok:'It returns the joined string; `s` is unchanged.',w:{mut:'Even joining returns a result: `s` itself stays as it was.'}},
   {n:'`s.trim()`',lane:'same',ok:'It returns the string without leading and trailing spaces, possibly the same string when there are none; `s` is never altered.',w:{mut:'`trim` cannot remove anything from `s` itself; it returns a result.'}},
   {n:'`sb.insert(0, "x")`',lane:'mut',ok:'`insert` puts characters into the builder itself.',w:{same:'`insert` edits the builder in place.'}}],
  done:'No `String` method changes the string it is called on; `StringBuilder` methods such as `append` change the builder.'}),
 /* main's interview MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'hi',expl:{hi:'`a + "!"` made a new string and moved only `a`; `b` still refers to the unchanged `"hi"`.',hibang:'That would need the shared string to change, which a `String` never does.','null':'`b` was given the reference to `"hi"` and never changed.',err:'Every line is legal Java.'},mis:{hibang:'`a + "!"` creates a new string; it does not edit the shared one.','null':'`b` still refers to `"hi"`.',err:'Every line here compiles.'}},
  r2:{ok:'hibang',expl:{hi:'`append` changed the one builder that both variables refer to.',hibang:'Both variables refer to the same builder, and `append` changed it in place.','null':'`b` refers to the builder created on the first line.',err:'`println` accepts a `StringBuilder` and prints its contents.'},mis:{hi:'`append` changes the shared builder itself.','null':'`b` refers to the same builder as `a`.',err:'Every line here compiles.'},answer:'`hi!`: `a` and `b` refer to one mutable builder, and `append` changed it.'}}),
 /* main's Report task (Activity 3 there): its five checks, grouped by the three TODOs (the signature check goes with the return) */
 4:{file:'Report.java',cls:'Report',goals:['builder','append','ret'],
  /* numbers is read through its declared names: a renamed parameter (mapped back to n), a helper that appends, a local */
  norm:[{type:'Report',method:'numbers',params:['n'],reads:[1,2,3,4]}],
  done:'One builder now grows in place on every pass, and a single `toString()` at the end produces the finished `String`.',
  checks:[
  {goal:'ret',label:'`static String numbers(int n)` is still declared.',fail:'Keep the method\'s signature.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x)return 'Keep the method `numbers` in class `Report`.';if(x.type!=='String'||x.mods.indexOf('static')<0||x.params.length!==1||x.params[0].type!=='int')return 'Keep the signature `static String numbers(int n)`.';if(!x.body)return 'Keep the method body.';return true;}},
  {goal:'builder',label:'A `StringBuilder` is created with `new` before the loop.',fail:'Create the builder before `for`.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;/* no builder created anywhere in the class: the text is still rebuilt as Strings, whatever else is unresolved (F3d, COS-R5-STR-01) */if(J.anywhere&&!J.anywhere(m,['new','StringBuilder']))return J.sure('Create a builder with `new StringBuilder()`: nothing in the class creates one, so the text is still rebuilt as a new `String` each time.');var nb=J.has(x.body,['new','StringBuilder','(']),f=J.has(x.body,['for','(']);if(f<0)return 'Keep the `for` loop.';if(nb<0)return 'Create a builder with `new StringBuilder()`.';if(nb>f)return J.sure('Create the builder once, before the loop, not on every pass.');
    /* A new builder inside the loop starts empty on every pass, which is the mistake this activity is about */
    var d=J.has(x.body,['=','new','StringBuilder']),bn=d>0?J.vals(x.body)[d-1]:null;if(bn&&J.has(strFor(x.body,J),[bn,'=','new','StringBuilder'])>=0)return J.sure('Create the builder once, before the loop: a new builder inside the loop starts empty on every pass, so the earlier numbers are lost.');return true;}},
  {goal:'append',label:'The loop body calls `append` on the builder.',fail:'Append each piece inside the loop.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;var f=J.has(x.body,['for','(']);if(f<0)return 'Keep the `for` loop.';if(J.vals(x.body).slice(f,f+14).join(' ')!=='for ( int i = 1 ; i <= n ; i ++ )'){
      /* A counting header the checker can work out, `for (int i = A; i < or <= n, n + k, n - k or a fixed number; i++)`, whose body adds `i` unchanged, must still add 1 to n */
      var hv=J.vals(x.body).slice(f),V=hv[3],A=+hv[5],z=9,c=0;if(hv[2]==='int'&&/^[A-Za-z_$][\w$]*$/.test(V)&&hv[4]==='='&&/^-?\d+$/.test(hv[5])&&hv[6]===';'&&hv[7]===V&&(hv[8]==='<'||hv[8]==='<=')&&(hv[z]==='n'||/^\d+$/.test(hv[z]))){var lit=hv[z]!=='n';z++;if((hv[z]==='+'||hv[z]==='-')&&/^\d+$/.test(hv[z+1])){c=(hv[z]==='+'?1:-1)*hv[z+1];z+=2;}if(hv[8]==='<')c--;
        var bw=J.vals(strFor(x.body,J)||[]),adj=bw.some(function(w,k){return w===V&&(/^[-+*\/%]$/.test(bw[k+1]||'')&&/^\d/.test(bw[k+2]||'')||/^[-+*\/%]$/.test(bw[k-1]||'')&&/^\d/.test(bw[k-2]||''));});
        if(hv[z]===';'&&hv[z+1]===V&&hv[z+2]==='++'&&hv[z+3]===')'&&!adj&&(lit||A!==1||c!==0))return J.sure('This loop header changes which numbers are added: the loop must still add each number from 1 to `n`, so `numbers(3)` returns `"1,2,3,"`.');}
      /* follow-up F2: settled by working numbers out for n = 3, 1 and 0 (strRun) */
      /* follow-up F3 (coordinator ruling): a header it cannot work out fails closed with the limit note, never accepted unchecked */
      var sr=strRun(x,J);if(sr&&sr.wrong)return J.sure(sr.wrong);if(sr&&sr.cant)return J.sure(sr.cant);return true;}
    var b=strFor(x.body,J);if(J.has(b,['.','append','('])<0){var ra=strReasg(x,J,b);return ra?J.sure(ra):'Inside the loop, add each piece with `append`.';}
    var nb=J.has(x.body,['=','new','StringBuilder']),name=nb>0?J.vals(x.body)[nb-1]:null;if(name&&J.has(b,[name,'.','append','('])<0)return J.sure('Append to the builder you created before the loop, `'+name+'`, so every pass adds to the same text.');
    /* follow-up F4 (FUE-SME-STR-02): a String.format piece is settled by the built-text goal (worked out for %d and %s with no
       width or flags, the limit note otherwise), not by looking for a literal comma */
    var w=J.vals(b);if(J.has(b,['String','.','format','('])<0&&(w.indexOf('i')<0||!(w.indexOf('","')>=0||w.indexOf("','")>=0)))return 'Each pass must add the number and then a comma, as the old line did, so `numbers(3)` still returns `"1,2,3,"`.';return true;}},
  {goal:'append',label:'The loop no longer rebuilds a `String`.',fail:'Remove the string reassignment from the loop.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;var b=strFor(x.body,J);if(!b)return false;
    /* Any reassignment of a String local inside the loop makes a new String each pass, whatever builds the right-hand side */
    var ra=strReasg(x,J,b);return ra?J.sure(ra):true;}},
  {goal:'ret',label:'The method returns the builder\'s contents with `toString()`.',fail:'Return a `String` made from the builder.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;var v=J.vals(x.body),nb=J.has(x.body,['StringBuilder','*','=','new','StringBuilder']);if(nb<0)nb=J.has(x.body,['var','*','=','new','StringBuilder']);if(nb<0)return 'Declare the builder as `StringBuilder name = new StringBuilder();`';var name=v[nb+1],ret=['return',name,'.','toString','(',')'];
    /* The return must be its own statement after the loop, so the loop finishes and the method always returns */
    var S=J.top(x.body),f=-1;for(var k=0;k<S.length;k++)if(S[k].kind==='for')f=k;
    if(J.has(strFor(x.body,J),['return'])>=0)return J.sure('Return `'+name+'.toString()` after the loop ends, as a statement of its own; a `return` inside the loop stops after one pass.');
    if(f>=0)for(var q=f+1;q<S.length;q++){var sv=J.vals(S[q].toks);if(J.has(S[q].toks,ret)===0)return true;
      /* Other valid ways to make the String from the builder (follow-up F1, COE-R5-STR-01, COS-STR-01) */
      if(['return String . valueOf ( '+name+' ) ;','return new String ( '+name+' ) ;','return "" + '+name+' ;','return '+name+' + "" ;'].indexOf(sv.join(' '))>=0)return true;
      /* The result may go into a String local declared here or earlier (String or var), never back into the builder itself */
      var s0=sv[0]==='final'?1:0,o=(sv[s0]==='String'||sv[s0]==='var')?s0+1:s0,tg=sv[o],decl=o>s0;for(var e=0;!decl&&e+2<v.length;e++)if((v[e]==='String'||v[e]==='var')&&v[e+1]===tg&&(v[e+2]==='='||v[e+2]===';'||v[e+2]===','))decl=true;
      if(decl&&tg!==name&&sv[o+1]==='='&&sv[o+2]===name&&sv[o+3]==='.'&&sv[o+4]==='toString'){for(var r=q+1;r<S.length;r++)if(J.vals(S[r].toks).join(' ')==='return '+sv[o]+' ;')return true;}
      if(sv.join(' ')==='return '+name+' ;')return J.sure('The method promises a `String`, but `'+name+'` is a `StringBuilder`. Turn its contents into a `String` before you return them.');}
    if(J.has(x.body,ret)>=0)return J.sure('Return `'+name+'.toString()` after the loop ends, as a statement of its own; a `return` inside the loop stops after one pass.');return 'After the loop, return the builder\'s contents as a `String`, using the method from the teaching.';}},
  /* follow-up F2 (C2-SME-STR-01): the text numbers returns, worked out by strRun. Follow-up F3: it ticks only when worked
     out right; what the evaluator cannot run fails closed with the limit note */
  {goal:'append',label:'`numbers(3)` still returns `"1,2,3,"`.',fail:'Append the number and then a comma on each pass.',test:function(m,J){var sr=strRun(J.methods(J.type(m,'Report'),'numbers')[0],J);if(sr&&(sr.ok||sr.wrongRet&&!sr.cant))return true;return J.sure(sr?sr.wrong||sr.cant:strCant(null));}},
  {goal:'ret',label:'The method returns all of the builder\'s text.',fail:'Return the builder\'s whole contents.',test:function(m,J){var sr=strRun(J.methods(J.type(m,'Report'),'numbers')[0],J);return sr&&sr.wrongRet?J.sure(sr.wrongRet):true;}}]}}
};
