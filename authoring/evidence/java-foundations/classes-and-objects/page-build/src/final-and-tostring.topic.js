/* The tokens of the returned text, from `return` on. `return text;` where `text` is a local declared earlier in the
   method (`String text = ...;` or `var text = ...;`, never assigned again) is followed back to that declaration's
   value (review r1 COS-FIN-01). A local that is built up in further steps returns null: not supported here. */
function jcReturned(body,J){var v=J.vals(body),r=J.has(body,['return']);if(r<0)return [];
  var nm=v[r+1];if(v[r+2]!==';'||!/^[A-Za-z_$][\w$]*$/.test(nm)||nm==='rank'||nm==='suit'||nm==='this')return body.slice(r);
  var at=-1;for(var k=1;k<r;k++){if(v[k]===nm&&v[k+1]==='='&&(v[k-1]==='String'||v[k-1]==='var')){at=k;break;}}if(at<0)return body.slice(r);
  for(var j=at+2;j<r;j++){if(v[j]===nm&&/^(=|\+=)$/.test(v[j+1]||''))return null;}
  var e=at+2,d=0;while(e<r){var w=v[e];if(w==='('||w==='['||w==='{')d++;else if(w===')'||w===']'||w==='}')d--;else if(d===0&&w===';')break;e++;}
  return [body[r]].concat(body.slice(at+2,e),[body[r+2]]);}
/* Every return of toString (follow-up F1, COE-R5-FINAL-01): with more than one return, each must give the card's text, so
   one correct return no longer hides a wrong one. A returned local is followed to its one declaration as in jcReturned;
   one the checker cannot follow is left to the other checks. A return that is the whole body of a null guard on a field
   (`if (suit == null) { return rank; }`) is defensive code for a card that cannot be printed whole, so it is not judged.
   Returns {msg, sure, shown} (wrong text on some path; sure when it works out wrong for every sample card) or null. */
function jcNullGuard(v,r){var c=v[r-1]==='{'?r-2:r-1;if(v[c]!==')')return false;var d=0,o=c;for(;o>=0;o--){if(v[o]===')')d++;else if(v[o]==='('){d--;if(!d)break;}}if(o<1||v[o-1]!=='if')return false;
  /* follow-up F2: a guard on an empty field is exempt too (`if (suit.isEmpty()) { return rank; }`) */
  var OK=[];['rank','suit','this . rank','this . suit'].forEach(function(f){OK.push(f+' == null','null == '+f,f+' . isEmpty ( )',f+' . isBlank ( )',f+' . length ( ) == 0',f+' . equals ( "" )','"" . equals ( '+f+' )');});return v.slice(o+1,c).join(' ').split(' || ').every(function(p){return OK.indexOf(p)>=0;});}
function jcEveryReturn(body,J){var v=J.vals(body),rs=[],k;for(k=0;k<v.length;k++)if(v[k]==='return')rs.push(k);if(rs.length<2)return null;
  for(var n=0;n<rs.length;n++){var r=rs[n],e=r+1,d=0;if(jcNullGuard(v,r))continue;while(e<v.length){var w=v[e];if(w==='('||w==='['||w==='{')d++;else if(w===')'||w===']'||w==='}')d--;else if(d===0&&w===';')break;e++;}var ex=v.slice(r+1,e);
    if(ex.length===1&&/^[A-Za-z_$][\w$]*$/.test(ex[0])&&['rank','suit','this'].indexOf(ex[0])<0){var at=-1;for(k=1;k<r;k++){if(v[k]===ex[0]&&v[k+1]==='='&&(v[k-1]==='String'||v[k-1]==='var')){at=k;break;}}if(at<0)continue;var re=false;for(k=at+2;k<r;k++){if(v[k]===ex[0]&&/^(=|\+=)$/.test(v[k+1]||''))re=true;}if(re)continue;var q=at+2;d=0;while(q<r){var u=v[q];if(u==='('||u==='['||u==='{')d++;else if(u===')'||u===']'||u==='}')d--;else if(d===0&&u===';')break;q++;}ex=v.slice(at+2,q);}
    var shown=jcShown(v.slice(r+1,e)),sure=jcWrong(v,v.slice(r+1,e))===true;
    if(ex.indexOf('rank')<0||ex.indexOf('suit')<0)return {sure:sure,shown:shown,msg:'Every `return` in `toString` must give the text of the card, with both `rank` and `suit`: `'+shown+'` does not.'};
    if(ex.indexOf('+')>=0&&!ex.some(function(w){return /^".* of .*"$/.test(w);}))return {sure:sure,shown:shown,msg:'Every `return` in `toString` must give the card as `Q of hearts`: `'+shown+'` leaves out the `" of "` text.'};}
  return null;}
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
/* follow-up F2: a return as the learner wrote it, `return s.substring(0, 30);` */
function jcShown(ex){return 'return '+ex.join(' ').replace(/ ([.()]) ?/g,'$1').replace(/\( /g,'(').replace(/ , /g,', ')+';';}
/* follow-up F2: the sample cards, Q of hearts and 10 of spades, then cards made from the body's text literals (as the rank,
   then as the suit), so a branch such as `if (rank.equals("A"))` is reached too */
function jcCards(v){var c=[['Q','hearts'],['10','spades']];v.forEach(function(w){var t=/^"[^"\\]+"$/.test(w)?w.slice(1,-1):'';if(t.trim()&&t.indexOf(' of ')<0&&c.length<18)c.push([t,'hearts'],['Q',t]);});return c;}
/* follow-up F2: true when the expression of a return, worked out alone for every sample card, never gives the card's text;
   false when it gives it for some card; null when it cannot be worked out alone (it reads a local or calls a helper) */
function jcWrong(v,ex){var cs=jcCards(v),any=false;for(var k=0;k<cs.length;k++){var o=jcx(['return'].concat(ex,[';']),{fields:{rank:cs[k][0],suit:cs[k][1]}});if(!o||o.ret===undefined)return null;if(o.ret===cs[k][0]+' of '+cs[k][1])any=true;}return !any;}
/* follow-up F2: the tokens of an expression with each local it names (declared once as String or var before return r, never
   assigned again) replaced by its declared value in brackets, followed up to three times */
function jcLocal(v,nm,r){var at=-1,k;for(k=1;k<r;k++){if(v[k]===nm&&v[k+1]==='='&&(v[k-1]==='String'||v[k-1]==='var')){at=k;break;}}if(at<0)return null;for(k=at+2;k<v.length;k++){if(v[k]===nm&&/^(=|\+=|-=)$/.test(v[k+1]||''))return null;}
  var e=at+2,d=0;while(e<v.length){var w=v[e];if(w==='('||w==='['||w==='{')d++;else if(w===')'||w===']'||w==='}')d--;else if(d===0&&(w===';'||w===','))break;e++;}return v.slice(at+2,e);}
function jcFollow(v,ex,r){for(var n=0;n<3;n++){var out=[],ch=false;for(var q=0;q<ex.length;q++){var w=ex[q],val=/^[A-Za-z_$][\w$]*$/.test(w)&&ex[q-1]!=='.'&&['rank','suit','this'].indexOf(w)<0?jcLocal(v,w,r):null;if(val){out=out.concat(['('],val,[')']);ch=true;}else{out.push(w);}}ex=out;if(!ch)break;}return ex;}
/* follow-up F2 (coordinator high, C9S-FIN-01): toString worked out by jcx for new Card("Q", "hearts") and new Card("10",
   "spades") must give "<rank> of <suit>", so every correct form passes (a ternary, a guard, a returned local cut with
   substring). Every other return is then judged: one that is the whole body of a guard on an empty or null field is exempt;
   one reached by a card made from the body's text literals is fine when it gives that card's text; one with rank, " of " and
   suit in that order (its locals followed) is fine; one with " of " and then suit (`"Ace of " + suit`) is accepted unchecked;
   one that works out wrong for every sample card fails (COE-R5-FINAL-01: `return suit;`, `return "empty";`, the suit
   first); any other is accepted unchecked. Returns {ok}, {wrong: reason}, {bad: reason}, {open: return} or null
   when the two cards cannot be worked out (then the pattern checks decide, as before). */
function jcText(x,J){if(!x||!x.body||x.type!=='String'||x.params.length)return null;var v=J.vals(x.body),seen={},good={},k,o;
  var cs=jcCards(v);for(k=0;k<cs.length;k++){var c=cs[k],want=c[0]+' of '+c[1];o=jcx(v,{fields:{rank:c[0],suit:c[1]},reached:k<2?seen:null});
    if(k<2){if(!o)return null;if(o.ret!==want)return {wrong:'For `new Card("'+c[0]+'", "'+c[1]+'")`, `toString()` '+(typeof o.ret==='string'?'returns `"'+o.ret.replace(/`/g,"'")+'"`':o.thrown?'throws an exception':'does not return a `String`')+'; it should return `'+want+'`: the rank, the word `of` with a space on each side, then the suit.'};}
    else if(o&&o.ret===want){good[o.at]=1;}}
  var open=null;
  for(k=0;k<v.length;k++){if(v[k]!=='return'||seen[k]||good[k]||jcNullGuard(v,k))continue;
    var e=k+1,d=0;while(e<v.length){var w=v[e];if(w==='('||w==='['||w==='{')d++;else if(w===')'||w===']'||w==='}')d--;else if(d===0&&w===';')break;e++;}
    var ex=jcFollow(v,v.slice(k+1,e),k),shown=jcShown(v.slice(k+1,e));
    var io=-1;ex.forEach(function(t,q){if(io<0&&/^".* of .*"$/.test(t))io=q;});var ir=ex.indexOf('rank'),is=ex.lastIndexOf('suit');
    if(ir>=0&&io>ir&&is>io)continue;if(io>=0&&is>io){open=open||shown;continue;}
    if(jcWrong(v,v.slice(k+1,e))===true)return {bad:'Every `return` in `toString` must give the text of the card, as `Q of hearts`: `'+shown+'` does not.'};
    open=open||shown;}
  return open?{open:open}:{ok:true};}
var TOPIC={
acts:['guess','final','logged','override'],
predict:{correct:'a',
 why:{
 a:'<code>sb</code> is never reassigned; the builder it refers to changes. <code>final</code> on a variable forbids assigning the variable again. It says nothing about the object the variable refers to, so changing that object through <code>append</code> is allowed.',
 b:'<code>append</code> really changes the builder, and <code>final</code> does not block that.',
 c:'Calling a method is not an assignment to <code>sb</code>.',
 d:'<code>final</code> is checked by the compiler, and nothing here breaks its rule.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'yes',label:'Compiles'},{id:'no',label:'Does not compile'}],
  items:[
   {n:'`final int max = 10;` then `max = 20;`',lane:'no',ok:'A final variable cannot be assigned a second time.',w:{yes:'`max = 20` is a second assignment to a final variable.'}},
   {n:'`final StringBuilder sb = new StringBuilder();` then `sb.append("x");`',lane:'yes',ok:'Calling a method changes the object, not the variable.',w:{no:'`append` changes the builder; `sb` is not reassigned.'}},
   {n:'`final StringBuilder sb = new StringBuilder();` then `sb = new StringBuilder();`',lane:'no',ok:'This assigns `sb` again, which `final` forbids.',w:{yes:'Pointing `sb` at a new builder is a reassignment.'}},
   {n:'`final int[] scores = {70, 85};` then `scores[1] = 90;`',lane:'yes',ok:'The array object changes; `scores` still refers to the same array.',w:{no:'Changing an element is not reassigning `scores`.'}},
   {n:'`private final String id;` assigned once in the constructor',lane:'yes',ok:'A final field must be assigned exactly once, by the end of each constructor.',w:{no:'Assigning a final field once in the constructor is exactly what is required.'}},
   {n:'`private final String id;` assigned in a `setId` method',lane:'no',ok:'A final field cannot be assigned in an ordinary method; only in its declaration or a constructor.',w:{yes:'A setter could run many times, so the compiler rejects it for a final field.'}},
   {n:'`final void ring()` in `class Bell`, then `class LoudBell extends Bell` declares `void ring()`',lane:'no',ok:'A final method cannot be overridden: a subclass may not declare the same method again.',w:{yes:'Declaring `ring()` again in the subclass overrides it, and `final` on a method forbids that.'}},
   {n:'`final class Coin { }` then `class RareCoin extends Coin { }`',lane:'no',ok:'A final class cannot have subclasses.',w:{yes:'`extends` makes a subclass, and a final class forbids that.'}}],
  done:'`final` blocks a second assignment, an override or a subclass; it never blocks changes inside the object a final variable refers to.'}),
 /* main's log MCQ, Activity 4 there; the retry no longer points back to the editor, which now comes after it */
 3:MJ.mcq(3,{
  r1:{ok:'hash',expl:{gala:'Java does not guess which field to show; that needs an override.',hash:'That is the form `Object.toString` produces: class name, `@`, then a hex number.',null:'The object exists, so its `toString` runs; `null` prints only for a `null` reference.',err:'Every object has `toString` from `Object`, so printing it compiles.'},mis:{gala:'Without an override, Java does not show any field.',null:'A real object is printed, not `null`.',err:'Every class inherits `toString`.'}},
  r2:{ok:'card',expl:{card:'String joining calls `c.toString()`, which is the override.',hash:'`Card` overrides `toString`, so the inherited form is not used.',err:'Reading a final variable is fine; only reassigning it is forbidden.',name:'The variable\'s name is never part of the text; its object\'s `toString` is.'},mis:{hash:'The override replaces the inherited form.',err:'`final` forbids reassignment, not use.',name:'Java uses the object\'s text, not the variable name.'},answer:'`Card: Q of hearts`: joining with `+` calls the `toString` override, and `final` only stops `c` being reassigned.'}}),
 /* main's Card task (Activity 3 there): its five checks, grouped by the two TODOs; identifiers in messages now in backticks */
 4:{file:'Card.java',cls:'Card',goals:['override','text'],
  /* toString is read through its declared names: a helper such as describe(), a local, a named constant */
  norm:[{type:'Card',method:'toString',keep:['rank','suit'],reads:[2,3]}],
  done:'Printing a `Card` now calls your override and shows its rank and suit instead of the class name and a number.',
  checks:[
  {goal:'override',label:'A method `public String toString()` with no parameters exists.',fail:'Add the method inside `class Card`.',test:function(m,J){var t=J.type(m,'Card');if(!t)return 'Keep the class named `Card`.';var x=J.methods(t,'toString')[0];if(!x)return 'Add a method named `toString`.';if(J.access(x)!=='public')return 'Make it `public`: the inherited `toString` is `public`, and an override cannot be narrower.';if(x.type!=='String')return 'It returns a `String`.';if(x.params.length)return '`toString` takes no parameters.';if(!x.body)return 'Give it a body in braces.';return true;}},
  {goal:'override',label:'The method is marked `@Override`.',fail:'Add the annotation above the method.',test:function(m,J){var x=J.methods(J.type(m,'Card'),'toString')[0];if(!x)return false;return x.annos.indexOf('Override')>=0||'Put `@Override` on the line above the method.';}},
  {goal:'text',label:'It returns text built from both `rank` and `suit`.',fail:'Use both fields in the returned text.',test:function(m,J){/* the inherited form anywhere toString reaches, on any return path, whatever else is unresolved (F3d, COE-R5-FINAL-01) */var t0=J.type(m,'Card'),x0=J.methods(t0,'toString')[0];if(x0&&x0.body&&J.reach&&J.reach(t0,x0).some(function(h){var hb=h.body||[];return J.has(hb,['super','.','toString'])>=0||J.has(hb,['getClass','('])>=0||J.has(hb,['hashCode','('])>=0;}))return J.sure('Every `return` in `toString` must give the text of the card: `super.toString()`, `getClass()` and `hashCode()` build the inherited `Card@1b6d3586` form that the override replaces.');/* follow-up F2: worked out for two cards (jcText) */var T=x0&&x0.body?jcText(x0,J):null;if(T&&T.ok)return true;if(T&&T.wrong){var ew=jcEveryReturn(x0.body,J);if(ew)return J.sure(ew.msg);}if(T&&T.bad)return J.sure(T.bad);if(T&&T.open)return J.limit('a `return` this checker cannot work out, `'+T.open+'`',x0.body[0].p);
    var er=!T&&x0&&x0.body?jcEveryReturn(x0.body,J):null;if(er)return er.sure?J.sure(er.msg):J.limit('a `return` this checker cannot work out, `'+er.shown+'`',x0.body[0].p);var r=(function(){var x=J.methods(J.type(m,'Card'),'toString')[0];if(!x||!x.body)return false;var r=J.has(x.body,['return']);if(r<0)return 'Return the text.';var rt=jcReturned(x.body,J);if(!rt)return J.limit('building the text in several steps. Return it from one expression, or from one `String` variable set once.',x.body[0].p);var v=J.vals(rt);if((v.indexOf('rank')<0||v.indexOf('suit')<0)&&x.opaque)return J.limit('a helper method with more than one statement. Build the text in `toString`, or in a helper that is one `return` statement.',x.body[0].p);/* the fields read in earlier statements (a builder, a local changed in steps) and a returned name: built in steps, not checked here (review r4 G9) */var bv=J.vals(x.body);if((v.indexOf('rank')<0||v.indexOf('suit')<0)&&bv.indexOf('rank')>=0&&bv.indexOf('suit')>=0&&v.some(function(w){return /^[A-Za-z_$][\w$]*$/.test(w)&&['return','rank','suit','this'].indexOf(w)<0;}))return J.limit('building the text in several steps. Return it from one expression, or from one `String` variable set once.',x.body[0].p);if(v.indexOf('rank')<0||v.indexOf('suit')<0)return !x.opaque&&(bv.indexOf('rank')<0||bv.indexOf('suit')<0)?J.sure('The text needs both `rank` and `suit`.'):'The text needs both `rank` and `suit`.';if(v.indexOf('rank')>v.indexOf('suit'))return J.sure('The rank comes first: `Q of hearts`.');
    /* The pieces must form one expression: two operands side by side, or a comma outside brackets, does not compile */
    var d=0,ID=/^([A-Za-z_$][\w$]*|".*"|\d+)$/;for(var k=1;k+1<v.length&&v[k]!==';';k++){if(v[k]==='(')d++;else if(v[k]===')')d--;else if(d===0&&v[k]===',')return J.sure('Join the pieces into one `String`, with `+` between each piece.');if((ID.test(v[k])||v[k]===')')&&v[k]!=='new'&&ID.test(v[k+1]))return J.sure('Join the pieces into one `String`, with `+` between each piece.');}return true;})();/* follow-up F2: worked out wrong for a card; the pattern's own reason is kept, unless a ?: makes the pattern unreliable */if(T&&T.wrong)return J.vals(x0.body).indexOf('?')<0&&(J.wasSure(r)||typeof r==='string')?(J.wasSure(r)?r:J.sure(r)):J.sure(T.wrong);/* settled by working toString out for two cards (F3c) */var x=J.methods(J.type(m,'Card'),'toString')[0];return x&&x.body&&x.type==='String'&&!x.params.length?J.settle(r,x.body,[['Q','hearts'],['10','spades']].map(function(c){return [{fields:{rank:{s:c[0]},suit:{s:c[1]}}},function(o){return o.ret===c[0]+' of '+c[1];}];}),'The text should read like `Q of hearts`: the rank, the word `of` with a space on each side, then the suit.'):r;}},
  {goal:'text',label:'The word `of`, with a space on each side, joins rank and suit.',fail:'Join the fields with the word `of`.',test:function(m,J){/* follow-up F2: worked out by jcText (check 2 names a wrong return) */var T0=J.methods(J.type(m,'Card'),'toString')[0],T=T0&&T0.body?jcText(T0,J):null;if(T&&!T.wrong)return true;var r=(function(){var x=J.methods(J.type(m,'Card'),'toString')[0];if(!x||!x.body)return false;var v=J.vals(x.body),ok=v.some(function(s){return /^".* of .*"$/.test(s);});if(!ok)return 'Between the fields, add a string literal holding the word `of` with a space on each side.';
    /* When the returned text joins the pieces with +, " of " must sit between the two fields */
    var w=J.vals(jcReturned(x.body,J)||[]),i=w.indexOf('" of "'),ra=w.indexOf('rank'),sa=w.indexOf('suit');if(i>=0&&w.indexOf('+')>=0&&!(Math.min(ra,sa)<i&&i<Math.max(ra,sa)))return J.sure('Put the `" of "` text between the two fields, so the card reads `Q of hearts`.');return true;})();/* settled by working toString out for two cards (F3c) */var x=J.methods(J.type(m,'Card'),'toString')[0];return x&&x.body&&x.type==='String'&&!x.params.length?J.settle(r,x.body,[['Q','hearts'],['10','spades']].map(function(c){return [{fields:{rank:{s:c[0]},suit:{s:c[1]}}},function(o){return o.ret===c[0]+' of '+c[1];}];}),'The text should read like `Q of hearts`: the rank, the word `of` with a space on each side, then the suit.'):r;}},
  {goal:'text',label:'Both fields are still `final`.',fail:'Keep `final` on the fields.',test:function(m,J){var t=J.type(m,'Card'),a=J.field(t,'rank'),b=J.field(t,'suit');if(!a||!b)return 'Keep the fields `rank` and `suit`.';if(!(a.mods.indexOf('final')>=0&&b.mods.indexOf('final')>=0))return 'Keep `final` on both fields: a card never changes.';var bad=t.methods.some(function(x){return x.body&&['rank','suit'].some(function(f){return J.has(x.body,[f,'='])>=0||J.has(x.body,['this','.',f,'='])>=0;});});return bad?'A final field is assigned only in the constructor; remove the assignment from the method.':true;}}]}}
};
