/* big-o-basics: the guess, two choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   CHECKER NOTE. Main's hasRepeat checker was carried over in the re-author (nf-edu-bigo-01/05, nf-sme-bigo-01/05/06, nf-l1-edu-bigo-01), then given
   the edJava reader after the 2026-12-28 browser test (findings B1 and B4). What still holds from those decisions:
   1. both copy forms, new HashSet<>(nums) with a size comparison and add in a loop, pass; a size argument such as new HashSet<>(nums.size())
      stays unsupported with its own message.
   2. there is no "state the complexity" input: on this algorithm it repeats GIFT "o3 - finding a repeated value".
   3. the O(n log n) miss says "one pass, but each tree lookup costs log n"; the O(n²) miss does not say "not one pass", because a
      list-based rewrite is one pass too.
   4. a HashMap, a stream or an iterator stays unsupported: the task asks for a set. */
/* edJava: the bounded Java reader behind this editor (the same text in big-o-basics and how-hashmap-works). It reads one method in three steps:
   1. a parser for ordinary statements and expressions. A real slip (missing ; ) or }) is an Error in javac's words, on the line that lacks it;
      Java that it knows of but does not read is a limit, so correct code is never called wrong;
   2. a type and flow check: undeclared or duplicate names, wrong types, unassigned locals, unreachable code, a missing return;
   3. closures that run what the learner wrote, with a cap on loop passes.
   L describes the topic: head (words for a changed header), name, ret, params, types it may name, fields, known names it does not run, no (words for a limit),
   not (own words for a type it does not run), call and field (topic methods and fields), made(kind) at each new collection, work(n) (cost of n steps). Errors thrown: e.line, and e.limit when the form is only unsupported. */
function edLex(src){var t=[],re=/[ \t\r\f]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(\/\*|::|->|==|!=|<=|>=|&&|\|\||\+\+|--|[-+*\/%&|^]=|[A-Za-z_$][\w$]*|\d[\w.]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}
var ED_KW=/^(abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|true|false|null|_)$/;
var ED_COLL=/^(add|addAll|addFirst|addLast|ceiling|clear|clone|comparator|contains|containsAll|descendingIterator|descendingSet|element|ensureCapacity|equals|first|floor|forEach|get|getClass|getFirst|getLast|hashCode|headSet|higher|indexOf|isEmpty|iterator|last|lastIndexOf|listIterator|lower|offer|offerFirst|offerLast|parallelStream|peek|peekFirst|peekLast|poll|pollFirst|pollLast|pop|push|remove|removeAll|removeFirst|removeFirstOccurrence|removeIf|removeLast|removeLastOccurrence|replaceAll|retainAll|reversed|set|size|sort|spliterator|stream|subList|subSet|tailSet|toArray|toString|trimToSize)$/;
var ED_SUP={HashSet:['Set'],LinkedHashSet:['Set','HashSet'],TreeSet:['Set'],ArrayList:['List'],LinkedList:['List'],HashMap:['Map']},ED_KIND={HashSet:'hash',LinkedHashSet:'hash',TreeSet:'tree',ArrayList:'list',LinkedList:'list'};
function edJava(src,L){
  var Tk=edLex(src),i=0;
  function fail(m,line,lim,keep){var e=new Error(m);e.line=line;e.limit=!!lim;e.keep=!!keep;throw e;}
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?Tk[i].line:prev();}
  function prev(){return i&&Tk.length?Tk[Math.min(i,Tk.length)-1].line:1;}
  function Err(m,line){fail(m,line||ln());}
  function Lim(m,line){fail(m||L.no,line||ln(),1);}
  function isId(v){return /^[A-Za-z_$][\w$]*$/.test(v)&&!ED_KW.test(v);}
  function eof(){if(i>=Tk.length)Err('reached end of file while parsing',prev());}
  /* legal Java, or characters, that this reader does not know: a limit, never an Error */
  function odd(){if(/^(\[|\]|&|\||\^|~|@|::|->|instanceof|'.*|[&|^]=)$/.test(pk())||/[^\x00-\x7f]/.test(pk())&&!/^[“”‘’]$/.test(pk()))Lim();}
  function need(v,words){if(pk()===v){i++;return;}eof();odd();fail(words||(v===';'?"expected ';'":"'"+v+"' expected"),prev(),0,v===')');}
  function ident(){var v=pk();if(!isId(v)){eof();odd();if(ED_KW.test(v))Lim();Err('<identifier> expected',prev());}i++;return v;}
  /* ---- parser ---- */
  function type(){var s=i,n=pk(),a,t;
    if(n==='?'){i++;if(pk()==='extends'||pk()==='super'){i++;type();}return '?';}
    if(/^(int|boolean|long|double|float|char|byte|short|void)$/.test(n))i++;
    else if(isId(n)){i++;while(pk()==='.'&&isId(pk(1))){n+='.'+pk(1);i+=2;}
      if(pk()==='<'){i++;a=[];if(pk()==='>')n+='<>';else{do{if(!(t=type())){i=s;return null;}a.push(t);}while(pk()===','&&++i);n+='<'+a.join(',')+'>';}
        if(pk()!=='>'){i=s;return null;}i++;}}
    else return null;
    while(pk()==='['&&pk(1)===']'){i+=2;n+='[]';}
    return n;}
  function decl(){var s=i,l=ln(),fin=false,t,v=[],n,e,nl;while(pk()==='final'){if(fin)Err('repeated modifier');fin=true;i++;}t=type();
    if(!t||!isId(pk())){if(fin){odd();Err('<identifier> expected',prev());}i=s;return null;}
    if(/<>/.test(t))Err('illegal start of type',l);
    do{nl=ln();n=ident();e=null;if(pk()==='='){i++;e=expr();}v.push({n:n,e:e,line:nl});}while(pk()===','&&++i);
    return {k:'decl',t:t,fin:fin,v:v,line:l};}
  function block(){var l=ln(),b=[],end;need('{');while(pk()!=='}'){eof();b.push(stmt());}end=ln();i++;return {k:'block',b:b,line:l,end:end};}
  function act(){var l=ln(),e=expr();if(!/^(set|inc|call|new)$/.test(e.k)){odd();Err('not a statement',l);}return e;}
  function acts(end){var a=[];if(pk()===end)return a;do{a.push(act());}while(pk()===','&&++i);return a;}
  function body(){var l=ln(),s=stmt();if(s.k==='decl')Err('variable declaration not allowed here',l);return s;}
  function stmt(){var l=ln(),w=pk(),c,a,b,d,init=[],e;
    if(w==='{')return block();
    if(w===';'){i++;return {k:'block',b:[],line:l};}
    if(w==='if'){i++;need('(');c=expr();need(')');a=body();b=null;if(pk()==='else'){i++;b=body();}return {k:'if',c:c,a:a,b:b,line:l};}
    if(w==='while'){i++;need('(');c=expr();need(')');return {k:'loop',c:c,up:[],b:body(),line:l};}
    if(w==='do'){i++;b=body();need('while');need('(');c=expr();need(')');need(';');return {k:'do',c:c,b:b,line:l};}
    if(w==='for'){i++;need('(');d=null;
      if(pk()!==';'){d=decl();if(d&&d.v.length===1&&!d.v[0].e&&pk()===':'){i++;e=expr();need(')');return {k:'each',d:d,e:e,b:body(),line:l};}if(!d)init=acts(';');}
      need(';');c=pk()===';'?null:expr();need(';');a=acts(')');need(')');
      return {k:'block',line:l,b:(d?[d]:init.map(function(x){return {k:'act',e:x,line:l};})).concat([{k:'loop',c:c,up:a,b:body(),line:l}])};}
    if(w==='return'){i++;e=pk()===';'?null:expr();need(';');return {k:'ret',e:e,line:l};}
    if(w==='break'||w==='continue'){i++;if(isId(pk()))Lim();need(';');return {k:w,line:l};}
    if(w==='else')Err("illegal start of expression, 'else' without 'if'");
    if(ED_KW.test(w)&&!/^(final|int|boolean|long|double|float|char|byte|short|true|false|null|new)$/.test(w)||isId(w)&&pk(1)===':'||w==='record'&&isId(pk(1))&&/^[(<]$/.test(pk(2)))Lim();
    if((d=decl())){need(';');return d;}if(/^(int|boolean)$/.test(w)&&!/^(\[|\.|::)$/.test(pk(1)))Err('not a statement');
    e=act();need(';');return {k:'act',e:e,line:l};}
  function lamAhead(){if(isId(pk())&&pk(1)==='->')return true;if(pk()!=='(')return false;
    for(var j=i,d=0;j<Tk.length;j++){if(Tk[j].v==='(')d++;else if(Tk[j].v===')'&&!--d)return !!Tk[j+1]&&Tk[j+1].v==='->';}return false;}
  function expr(){var l=ln(),a,o,ps,t;
    if(lamAhead()){ps=[];if(pk()!=='('){ps.push({n:ident(),line:l});}
      else{i++;while(pk()!==')'){if(ps.length)need(',');if(pk()==='final')i++;t=isId(pk())&&/^[,)]$/.test(pk(1))?null:type();ps.push({t:t,n:ident(),line:l});}i++;}
      need('->');return {k:'lam',ps:ps,b:pk()==='{'?block():expr(),line:l};}
    a=tern();o=pk();
    if(o==='='||/^[-+*\/%]=$/.test(o)){i++;return {k:'set',a:a,o:o==='='?'':o.charAt(0),e:expr(),line:l};}
    return a;}
  function tern(){var a=bin(0),l=ln(),b;if(pk()!=='?')return a;i++;b=expr();need(':');return {k:'cond',c:a,a:b,b:tern(),line:l};}
  var PREC=[['||'],['&&'],['==','!='],['<','>','<=','>='],['+','-'],['*','/','%']];
  function bin(p){if(p>5)return unary();var a=bin(p+1),o,l;while(PREC[p].indexOf(pk())>=0){o=pk();l=ln();i++;a={k:'bin',o:o,a:a,b:bin(p+1),line:l};}return a;}
  function unary(){var o=pk(),l=ln(),t;
    if(o==='!'||o==='-'||o==='+'){i++;return {k:'un',o:o,a:unary(),line:l};}
    if(o==='++'||o==='--'){i++;return {k:'inc',o:o,a:unary(),pre:true,line:l};}
    if(o==='('&&/^(int|Integer|boolean|Boolean)$/.test(pk(1))&&pk(2)===')'){t=pk(1);i+=3;return {k:'cast',t:t,a:unary(),line:l};}
    var a=prim();
    while(true){l=ln();
      if(pk()==='.'){i++;if(/^(<|new|class|this|super)$/.test(pk()))Lim();var n=ident();a=pk()==='('?{k:'call',a:a,n:n,args:args(),line:l}:{k:'field',a:a,n:n,line:l};}
      else if(pk()==='::'&&a.k==='id'){i++;t=pk()==='new'?'new':'';if(t)i++;else t=ident();a={k:'ref',a:a.n,n:t,line:l};}
      else if(pk()==='++'||pk()==='--'){a={k:'inc',o:pk(),a:a,line:l};i++;}
      else return a;}}
  function args(){var a=[];need('(');if(pk()===')'){i++;return a;}do{a.push(expr());}while(pk()===','&&++i);need(')',"')' or ',' expected");return a;}
  function prim(){var v=pk(),l=ln(),e,t;eof();
    if(/^\d/.test(v)){if(!/^(0|[1-9]\d*)$/.test(v))Lim();if(+v>2147483647)Err('integer number too large');i++;return {k:'lit',t:'int',v:+v,line:l};}
    if(/^".*"$/.test(v)&&v.length>1){if(v==='""'&&/^"/.test(pk(1))||/\\/.test(v))Lim();i++;return {k:'lit',t:'String',v:v.slice(1,-1),line:l};}
    if(v==='"')Err('unclosed string literal');if(v==='/*')Err('unclosed comment');
    if(v==='true'||v==='false'){i++;return {k:'lit',t:'boolean',v:v==='true',line:l};}
    if(v==='null'){i++;return {k:'lit',t:'<null>',v:null,line:l};}
    if(v==='('){if(isId(pk(1))&&/^[A-Z]/.test(pk(1))){var s=i;i++;t=type();if(t&&pk()===')'&&/^([A-Za-z_$(\d"]|new$)/.test(pk(1)))Lim();i=s;}
      i++;e=expr();need(')');return e.k==='lit'||e.k==='id'?{k:'par',a:e,line:l}:e;}
    if(v==='new'){i++;if(!(t=type())){eof();odd();Err('<identifier> expected',prev());}if(/\]$/.test(t)||pk()==='[')Lim();
      if(pk()!=='('){eof();odd();Err("'(' or '[' expected",prev());}e={k:'new',t:t,args:args(),line:l};if(pk()==='{')Lim();return e;}
    if(isId(v)){i++;if(pk()==='(')return {k:'call',a:null,n:v,args:args(),line:l};return {k:'id',n:v,line:l};}
    odd();if(/^[#\\“”‘’`]$/.test(v))Err("illegal character: '"+v+"'");if(/^(this|super|switch|int|boolean|long|double|char|void)$/.test(v))Lim();
    Err('illegal start of expression');}
  /* ---- types: 'int', 'Set<Integer>'; a raw type has no <> part ---- */
  function base(t){return t.replace(/<.*$/,'');}
  function targs(t){var m=/^[^<]*<(.*)>$/.exec(t),a=[],d=0,s='';if(!m)return [];m[1].split('').forEach(function(c){if(c==='<')d++;if(c==='>')d--;if(c===','&&!d){a.push(s);s='';}else s+=c;});a.push(s);return a;}
  function known(t,line){var b=base(t);
    if(/\]$/.test(t)||t.indexOf('?')>=0||t.indexOf('.')>=0)Lim(0,line);
    if(/^(int|boolean)$/.test(t))return t;
    if(!/^(Integer|Boolean|String|Object)$/.test(b)&&L.types.indexOf(b)<0){if(/^[a-z]/.test(b)&&!ED_KW.test(b))Err('cannot find symbol: class '+b,line);Lim(L.not&&L.not[b]||'the types here are int, boolean, Integer, String, '+L.types.join(', ')+'; check the spelling too',line);}
    if(t===b&&(ED_KIND[b]||/^(Set|List|Map)$/.test(b)))Lim('write the element type in < >',line);
    targs(t).forEach(function(a){if(/^(int|boolean|long|double|char)$/.test(a))Err('unexpected type (required: reference, found: '+a+')',line);known(a,line);});return t;}
  function sub(a,b){var x=base(a),y=base(b);return a===b||b==='Object'&&!/^(int|boolean)$/.test(a)||a==='<null>'&&!/^(int|boolean)$/.test(b)||(x===y||(ED_SUP[x]||[]).indexOf(y)>=0)&&(a===x||a.slice(x.length)===b.slice(y.length));}
  var BOX={int:'Integer',boolean:'Boolean'};
  function npe(x){if(x===null||x===undefined)throw {ex:'NullPointerException'};return x;}
  /* e as a value of type t: boxing, unboxing (null throws) and widening references; anything else is javac's incompatible types */
  function conv(e,t,line,why){var f=e.f;
    if(e.t===t||BOX[e.t]===t||sub(e.t,t)||e.t==='int'&&t==='Object'||e.t==='boolean'&&t==='Object')return f;
    if(BOX[t]===e.t)return function(E){return npe(f(E));};
    Err('incompatible types: '+(why||e.t+' cannot be converted to '+t),line);}
  function isInt(t){return t==='int'||t==='Integer';}
  function isBool(t){return t==='boolean'||t==='Boolean';}
  /* ---- check and compile: ex gives {t:type, f:closure, c:constant boolean}; st gives a closure returning 0, 1 break, 2 continue, 3 return ---- */
  var scopes=[],F={dead:false,u:{}},vars=[],loops=[],ret,depth=0,caught=[],passes,max,result,at=1;
  function copy(){var u={},k;for(k in F.u)u[k]=1;return {dead:F.dead,u:u};}
  function join(a,b){if(a.dead)return b;if(b.dead)return a;var u={},k;for(k in a.u)u[k]=1;for(k in b.u)u[k]=1;return {dead:false,u:u};}
  function find(n){for(var s=scopes.length-1;s>=0;s--)if(Object.prototype.hasOwnProperty.call(scopes[s],n))return scopes[s][n];return null;}
  function bind(n,t,fin,line,lam){if(find(n))fail('variable '+n+' is already defined in method '+L.name+'('+L.params.join(',')+')',line,0,lam);
    var v={n:n,t:t,fin:fin,id:vars.length,depth:depth,sets:1};vars.push(v);scopes[scopes.length-1][n]=v;return v;}
  function scoped(fn){scopes.push({});var r=fn();scopes.pop();return r;}
  function lval(a){if(a.k!=='id'){if(a.k==='field')Lim(0,a.line);Err('unexpected type (required: variable, found: value)',a.line);}
    var v=find(a.n);if(!v){if(L.fields[a.n])Lim('this editor does not give '+a.n+' a new value',a.line);ex(a);}
    if(v.fin)Err('cannot assign a value to final variable '+a.n,a.line);v.sets++;
    if(v.depth<depth)caught.push({v:v,line:a.line,set:1});return v;}
  function truth(e){var x=ex(e);return {f:conv(x,'boolean',e.line),c:x.c};}
  function val(e,t,why){return conv(ex(e,t),t,e.line,why);}
  function arith(o,a,b,line){if(!isInt(a.t)||!isInt(b.t)){if(o==='+'&&(a.t==='String'||b.t==='String'))Lim('this editor does not join text with +',line);Err("bad operand types for binary operator '"+o+"' ("+a.t+' and '+b.t+')',line);}
    var x=conv(a,'int'),y=conv(b,'int');
    return {t:'int',f:o==='+'?function(E){return x(E)+y(E)|0;}:o==='-'?function(E){return x(E)-y(E)|0;}:o==='*'?function(E){return Math.imul(x(E),y(E));}:
      function(E){var p=x(E),q=y(E);if(!q)throw {ex:'ArithmeticException'};return (o==='/'?p/q:p%q)|0;}};}
  function equal(e,a,b){var x,y,num=isInt(a.t)&&isInt(b.t),not=e.o==='!=',w=a.t==='Integer'||b.t==='Integer';
    if((num||isBool(a.t)&&isBool(b.t))&&(BOX[a.t]||BOX[b.t])){x=conv(a,num?'int':'boolean');y=conv(b,num?'int':'boolean');}
    else{if(BOX[a.t]||BOX[b.t]){if(a.t==='Object'||b.t==='Object')Lim(0,e.line);Err(a.t==='<null>'||b.t==='<null>'?"bad operand types for binary operator '"+e.o+"' ("+a.t+' and '+b.t+')':'incomparable types: '+a.t+' and '+b.t,e.line);}
      if(!sub(a.t,b.t)&&!sub(b.t,a.t)){if(/^(Set|List|Map)/.test(a.t+b.t)&&!/^(Integer|String|Boolean)/.test(a.t)&&!/^(Integer|String|Boolean)/.test(b.t))Lim(0,e.line);Err('incomparable types: '+a.t+' and '+b.t,e.line);}
      if(a.t==='String'&&b.t==='String')Lim('compare text with equals, not '+e.o,e.line);x=a.f;y=b.f;}
    return {t:'boolean',f:function(E){if(w)L.work(1);return (x(E)===y(E))!==not;}};}
  function ex(e,want){var a,b,c,x,y,v,F1,F2,t;
    switch(e.k){
    case 'lit':v=e.v;return {t:e.t,f:function(){return v;},c:e.t==='boolean'?v:undefined};
    case 'par':return ex(e.a,want);
    case 'id':v=find(e.n);if(v){if(F.u[v.id])Err('variable '+e.n+' might not have been initialized',e.line);if(v.depth<depth)caught.push({v:v,line:e.line});x=v.id;return {t:v.t,f:function(E){return E[x];},c:v.c};}
      if(L.fields[e.n]){x=e.n;return {t:L.fields[x],f:function(E){return E.fields[x];}};}
      if(/^[A-Z]/.test(e.n)||L.known.indexOf(e.n)>=0)Lim(0,e.line);Err('cannot find symbol: variable '+e.n,e.line);break;
    case 'set':v=lval(e.a);t=e.o?arith(e.o,ex(e.a),ex(e.e),e.line):null;x=t?conv(t,v.t,e.line):val(e.e,v.t);delete F.u[v.id];y=v.id;return {t:v.t,f:function(E){return (E[y]=x(E));}};
    case 'inc':v=lval(e.a);a=ex(e.a);if(!isInt(a.t))Err("bad operand type "+a.t+" for unary operator '"+e.o+"'",e.line);y=v.id;b=e.o==='++'?1:-1;return {t:v.t,f:function(E){var o=npe(E[y]);E[y]=o+b|0;return e.pre?E[y]:o;}};
    case 'un':a=ex(e.a);if(e.o==='!'?!isBool(a.t):!isInt(a.t))Err('bad operand type '+a.t+" for unary operator '"+e.o+"'",e.line);x=conv(a,e.o==='!'?'boolean':'int');
      return e.o==='!'?{t:'boolean',f:function(E){return !x(E);},c:a.c===undefined?undefined:!a.c}:{t:'int',f:e.o==='-'?function(E){return -x(E)|0;}:x};
    case 'cast':a=ex(e.a);if(a.t==='Object'||!(e.t===a.t||BOX[e.t]===a.t||BOX[a.t]===e.t)){if(a.t==='Object'||a.t==='<null>')Lim(0,e.line);Err('incompatible types: '+a.t+' cannot be converted to '+e.t,e.line);}return {t:e.t,f:conv(a,e.t),c:a.c};
    case 'cond':c=truth(e.c);F1=copy();a=ex(e.a,want);F2=F;F=F1;b=ex(e.b,want);F=join(F2,F);
      t=a.t===b.t?a.t:isInt(a.t)&&isInt(b.t)?'int':isBool(a.t)&&isBool(b.t)?'boolean':want||(a.t==='<null>'?BOX[b.t]||b.t:b.t==='<null>'?BOX[a.t]||a.t:'');if(!t)Lim(0,e.line);
      x=conv(a,t,e.line);y=conv(b,t,e.line);return {t:t,f:function(E){return c.f(E)?x(E):y(E);}};
    case 'bin':a=ex(e.a);if(e.o==='&&'||e.o==='||'){
        F1=copy();b=ex(e.b);for(x in F1.u)if(!F.u[x])Lim(0,e.line);F=F1;
        if(!isBool(a.t)||!isBool(b.t))Err("bad operand types for binary operator '"+e.o+"' ("+a.t+' and '+b.t+')',e.line);x=conv(a,'boolean');y=conv(b,'boolean');
        c=a.c===undefined||b.c===undefined?undefined:e.o==='&&'?a.c&&b.c:a.c||b.c;
        return {t:'boolean',f:e.o==='&&'?function(E){return x(E)&&y(E);}:function(E){return x(E)||y(E);},c:c};}
      b=ex(e.b);if(e.o==='=='||e.o==='!=')return equal(e,a,b);
      if(!/^[<>]/.test(e.o))return arith(e.o,a,b,e.line);
      if(!isInt(a.t)||!isInt(b.t))Err("bad operand types for binary operator '"+e.o+"' ("+a.t+' and '+b.t+')',e.line);x=conv(a,'int');y=conv(b,'int');
      return {t:'boolean',f:e.o==='<'?function(E){return x(E)<y(E);}:e.o==='>'?function(E){return x(E)>y(E);}:e.o==='<='?function(E){return x(E)<=y(E);}:function(E){return x(E)>=y(E);}};
    case 'new':return make(e,want);
    case 'call':return call(e);
    case 'field':if(e.a.k==='id'&&/^(Integer|Math)$/.test(e.a.n)&&!find(e.a.n)&&/^(sum|max|min)$/.test(e.n))Err('cannot find symbol: variable '+e.n,e.line);a=ex(e.a);if(BOX[a.t])Err(a.t+' cannot be dereferenced',e.line);x=L.field&&L.field(cx,a,e.n);if(x)return x;Err('cannot find symbol: variable '+e.n,e.line);break;
    default:Lim(0,e.line);}}
  /* collections: {kind,items,has}. Costs go to L.work: 1 for a hash step, log n for a tree, the whole length for a list scan */
  function key(x){return typeof x+x;}
  function lookup(C,x){if(C.kind==='list'){L.work(C.items.length);return C.items.indexOf(x)>=0;}L.work(C.kind==='tree'?Math.max(1,Math.ceil(Math.log2(C.items.length+1))):1);return C.has[key(x)]===true;}
  function insert(C,x){if(C.ro)throw {lim:'this editor does not change '+C.ro,line:at};if(x!==null&&typeof x==='object'||x===null&&C.kind!=='list')throw {lim:L.no,line:at};if(C.kind==='list'){L.work(1);C.items.push(x);return true;}var had=lookup(C,x);if(!had){C.has[key(x)]=true;C.items.push(x);}return !had;}
  function make(e,want){var b=base(e.t),k=ED_KIND[b],a,t,el,f;
    if(L.types.indexOf(b)<0)known(e.t,e.line);
    if(/^(Set|List|Map)$/.test(b))Err(b+' is abstract; cannot be instantiated',e.line);
    if(!k)Lim(0,e.line);
    if(e.args.length>1)Lim(0,e.line);
    if(e.args.length){a=ex(e.args[0]);if(isInt(a.t))Lim('set constructors with a size argument are not supported here',e.line);if(!/^(Set|List|HashSet|LinkedHashSet|TreeSet|ArrayList|LinkedList)</.test(a.t)){if(a.t==='<null>'||a.t==='Object')Lim(0,e.line);Err('incompatible types: '+a.t+' cannot be converted to Collection',e.line);}}
    if(/<>$/.test(e.t)){el=want&&targs(want).length===1&&sub(b,base(want))?targs(want)[0]:a?targs(a.t)[0]:'Object';if(want&&a&&!sub(targs(a.t)[0],el))Err('incompatible types: cannot infer type arguments for '+b+'<>',e.line);t=b+'<'+el+'>';}
    else{t=e.t;if(t!==b){known(t,e.line);if(a&&!sub(targs(a.t)[0],targs(t)[0]))Err('incompatible types: '+a.t+' cannot be converted to Collection<? extends '+targs(t)[0]+'>',e.line);}}
    f=a&&a.f;L.made(k);return {t:t,f:function(E){var from=f&&npe(f(E)),C={kind:k,items:[],has:{}};if(from)from.items.forEach(function(x){insert(C,x);});return C;}};}
  function show(e){return e.k==='lam'||e.k==='ref'?'lambda':ex(e).t;}
  function count(e,n,o){if(e.args.length!==n)Err('method '+e.n+' in '+base(o.t)+' cannot be applied to given types',e.line);}
  function call(e){var o,a,x,y,el,list,n=e.n;
    if(!e.a){if(L.known.indexOf(n)>=0||n===L.name)Lim(0,e.line);Err('cannot find symbol: method '+n+'('+e.args.map(show).join(',')+')',e.line);}
    if(e.a.k==='id'&&/^(Integer|Math)$/.test(e.a.n)&&!find(e.a.n)&&/^(sum|max|min)$/.test(n)&&e.args.length===2&&(n!=='sum'||e.a.n==='Integer')){
      a=ex(e.args[0]);o=ex(e.args[1]);x=conv(a,'int',e.line);y=conv(o,'int',e.line);return {t:'int',f:function(E){var p=x(E),q=y(E);return n==='sum'?p+q|0:Math[n](p,q);}};}
    o=ex(e.a);if(BOX[o.t])Err(o.t+' cannot be dereferenced',e.line);
    x=L.call&&L.call(cx,o,e);if(x)return x;
    if(n==='equals'&&/^(Integer|String|Boolean)$/.test(o.t)){count(e,1,o);a=ex(e.args[0]);x=o.f;y=a.f;return {t:'boolean',f:function(E){L.work(1);return npe(x(E))===y(E);}};}
    if(!ED_KIND[base(o.t)]&&!/^(Set|List)</.test(o.t)){
      if(/^(Integer|Boolean)$/.test(o.t)&&/^(add|put|get|size|merge|getOrDefault|contains|computeIfAbsent|append|push|name|minutes)$/.test(n))Err('cannot find symbol: method '+n+'('+e.args.map(show).join(',')+') in '+o.t,e.line);Lim(0,e.line);}
    list=/List</.test(o.t);el=targs(o.t)[0];x=function(E){return npe(o.f(E));};
    if(n==='size'||n==='isEmpty'){count(e,0,o);return n==='size'?{t:'int',f:function(E){return x(E).items.length;}}:{t:'boolean',f:function(E){return !x(E).items.length;}};}
    if(!el)Lim('write the element type in < >',e.line);
    if(n==='add'){if(list&&e.args.length===2)Lim(0,e.line);count(e,1,o);y=val(e.args[0],el);return {t:'boolean',f:function(E){var C=x(E),z=y(E);at=e.line;return insert(C,z);}};}
    if(n==='contains'){count(e,1,o);y=conv(ex(e.args[0]),'Object',e.line);return {t:'boolean',f:function(E){var C=x(E);return lookup(C,y(E));}};}
    if(n==='get'&&list){count(e,1,o);y=val(e.args[0],'int');return {t:el,f:function(E){var C=x(E),k=y(E);if(k<0||k>=C.items.length)throw {ex:'IndexOutOfBoundsException'};return C.items[k];}};}
    if(n==='addAll'&&e.args.length===1){a=ex(e.args[0]);if(!/^(Set|List|HashSet|LinkedHashSet|TreeSet|ArrayList|LinkedList)</.test(a.t)||!sub(targs(a.t)[0],el))Err('incompatible types: '+a.t+' cannot be converted to Collection<? extends '+el+'>',e.line);
      y=a.f;return {t:'boolean',f:function(E){var C=x(E),was=C.items.length,from=npe(y(E)).items.slice();at=e.line;from.forEach(function(z){insert(C,z);});return C.items.length>was;}};}
    if(ED_COLL.test(n)&&(n!=='get'||list))Lim(0,e.line);
    Err('cannot find symbol: method '+n+'('+e.args.map(show).join(',')+') in '+o.t,e.line);}
  /* a lambda given parameter types pt and a result type rt: function(E,args) */
  function lam(e,pt,rt){if(e.ps.length!==pt.length)Err('incompatible types: incompatible parameter types in lambda expression',e.line);
    var F0=copy(),l0=loops,r0=ret,why='bad return type in lambda expression',f,ids;depth++;loops=[];ret={t:rt,why:why};
    ids=scoped(function(){var ids=e.ps.map(function(p,k){if(p.t&&p.t!=='var'&&known(p.t,p.line)!==pt[k])Err('incompatible types: incompatible parameter types in lambda expression',e.line);return bind(p.n,pt[k],false,e.line,1).id;});
      if(e.b.k==='block'){f=st(e.b);if(!F.dead)Err(ret.used?'lambda body is not a value: a path ends without a return':'incompatible types: bad return type in lambda expression: missing return value',e.b.end);}else f=conv(ex(e.b,rt),rt,e.b.line,why);return ids;});
    depth--;loops=l0;ret=r0;F=F0;var blk=e.b.k==='block';
    return function(E,a){ids.forEach(function(d,k){E[d]=a[k];});if(!blk)return f(E);f(E);return result;};}
  function dropped(e){if(e.k==='call')e.drop=true;return e;}
  function st(s){var a,b,c,v,x,t,F0,FA,lp,up,l=s.line;
    if(F.dead)Err('unreachable statement',l);
    switch(s.k){
    case 'block':a=scoped(function(){return s.b.map(st);});c=a.length;return c===1?a[0]:function(E){for(var k=0,r;k<c;k++)if((r=a[k](E)))return r;return 0;};
    case 'act':a=ex(dropped(s.e)).f;return function(E){a(E);return 0;};
    case 'decl':a=[];s.v.forEach(function(d){
        if(s.t==='var'){if(!d.e)Err('cannot infer type for local variable '+d.n+' (cannot use var without an initializer)',d.line);if(find(d.n))bind(d.n,'',0,d.line);
          if(d.e.k==='lam'||d.e.k==='ref'||d.e.k==='lit'&&d.e.v===null)Err('cannot infer type for local variable '+d.n,d.line);x=ex(d.e);v=bind(d.n,x.t,s.fin,d.line);if(ED_KIND[v.t])Lim(0,d.line);if(s.fin)v.c=x.c;a.push([v.id,x.f]);return;}
        t=known(s.t,l);v=bind(d.n,t,s.fin,d.line);F.u[v.id]=1;
        if(!d.e){v.sets=0;v.noInit=true;if(s.fin)Lim('give a final local its value on the same line',d.line);return;}
        x=ex(d.e,t);try{x={f:conv(x,t,d.e.line),c:x.c};}catch(er){er.keep=true;throw er;}
        delete F.u[v.id];if(s.fin)v.c=x.c;a.push([v.id,x.f]);});
      return function(E){for(var k=0;k<a.length;k++)E[a[k][0]]=a[k][1](E);return 0;};
    case 'if':c=truth(s.c).f;F0=copy();a=st(s.a);FA=F;F=F0;b=s.b&&st(s.b);F=join(FA,F);return function(E){return c(E)?a(E):b?b(E):0;};
    case 'ret':if(!ret.t){if(s.e)Err('incompatible types: unexpected return value',l);F.dead=true;return function(){return 3;};}
      if(!s.e)Err('incompatible types: missing return value',l);ret.used=true;x=val(s.e,ret.t,ret.why);F.dead=true;return function(E){result=x(E);return 3;};
    case 'break':case 'continue':a=s.k==='break';if(!loops.length)Err(a?'break outside switch or loop':'continue outside of loop',l);loops[loops.length-1][a?'brk':'con'].push(copy());F.dead=true;return function(){return a?1:2;};
    case 'loop':c=s.c?truth(s.c):{f:function(){return true;},c:true};if(c.c===false)Err('unreachable statement',s.b.line);F0=copy();lp={brk:[],con:[]};loops.push(lp);b=st(s.b);loops.pop();F=lp.con.reduce(join,F);if(F.dead){F=F0;F=copy();}
      up=s.up.map(function(u){return ex(dropped(u)).f;});F0.dead=c.c===true;F=lp.brk.reduce(join,F0);
      return function(E){for(;c.f(E);up.forEach(function(u){u(E);})){if(++passes>max)throw {stop:true};var r=b(E);if(r===1)break;if(r===3)return 3;}return 0;};
    case 'do':lp={brk:[],con:[]};loops.push(lp);b=st(s.b);loops.pop();F=lp.con.reduce(join,F);x=F.dead;F.dead=false;c=truth(s.c);F.dead=x||c.c===true;F=lp.brk.reduce(join,F);
      return function(E){do{if(++passes>max)throw {stop:true};var r=b(E);if(r===1)break;if(r===3)return 3;}while(c.f(E));return 0;};
    case 'each':a=ex(s.e);if(!/^(List|ArrayList|LinkedList)</.test(a.t)){if(/^(Integer|int|boolean|Boolean|String)$/.test(a.t))Err('for-each not applicable to expression type '+a.t,l);Lim('loop over a list here',l);}
      t=targs(a.t)[0];F0=copy();lp={brk:[],con:[]};
      return scoped(function(){var d=s.d,dt=d.t==='var'?t:known(d.t,l),cv=conv({t:t,f:function(E){return E.item;}},dt,l),id=bind(d.v[0].n,dt,d.fin,l).id;
        loops.push(lp);b=st(s.b);loops.pop();F=lp.brk.reduce(join,F0);
        return function(E){var C=npe(a.f(E)),n=C.items.length,k,r;for(k=0;k<C.items.length;k++){if(C.items.length!==n)throw {ex:'ConcurrentModificationException'};if(++passes>max)throw {stop:true};E.item=C.items[k];E[id]=cv(E);r=b(E);if(r===1)break;if(r===3)return 3;}return 0;};});
    }}
  var cx={ex:ex,conv:conv,val:val,lam:lam,npe:npe,Err:Err,Lim:Lim,targs:targs,base:base,show:show};
  /* ---- the method ---- */
  if(/"""/.test(src))Lim(0,1);
  var st0={},ps=[],t0,prog,run;
  while(/^(public|private|protected|static|final)$/.test(pk())){if(st0[pk()])Err('repeated modifier');st0[pk()]=true;i++;}
  if(!st0['static'])Lim(L.head);t0=type();if(t0!==L.ret||pk()!==L.name)Lim(L.head);i++;need('(');
  do{if(pk()==='final')i++;t0=type();if(t0!==L.params[ps.length]||!isId(pk()))Lim(L.head);ps.push(ident());}while(pk()===','&&++i);
  need(')');if(pk()==='throws')Lim();if(pk()!=='{')need('{',"'{' expected");prog=block();
  if(i<Tk.length){if(pk()==='}')Err('class, interface, enum, or record expected');if(/^(if|for|while|do|else|return|break|continue)$/.test(pk()))Err('statements not expected outside of methods and initializers');Lim('only the method '+L.name+' belongs here');}
  ret={t:L.ret==='void'?'':L.ret};
  scoped(function(){ps.forEach(function(p,k){bind(p,L.params[k],false,1);});run=st(prog);if(!F.dead&&ret.t)Err('missing return statement',prog.end);});
  caught.forEach(function(c){if(c.v.sets>1||c.set){if(c.v.noInit&&!c.set)Lim(0,c.line);Err('local variables referenced from a lambda expression must be final or effectively final',c.line);}});
  return function(args,fields,cap){var E=args.slice();E.fields=fields;passes=0;max=cap;result=undefined;run(E);return {ret:result,passes:passes};};}

/* Big-O practice editor: runs one method hasRepeat(List<Integer> nums) on the visible lists and counts its work: a hash lookup costs 1, a tree
   lookup log n, contains on a list the list's size, comparing two elements 1. Loop passes are counted apart, so a loop inside a loop
   shows as O(n²) even when it calls nothing that has a cost. */
var BIG_TESTS=[[[3,1,4,1],true],[[2,7,1,8],false],[[],false],[[5,5],true],[[9],false],[[6,2,9,4,2],true]],BIG_MORE=[[5,5,8],[7,3,7,1,4]];
function bigCheck(src){
  var cost=0,usesHash=false,run;
  try{run=edJava(src,{name:'hasRepeat',ret:'boolean',params:['List<Integer>'],head:'keep the first line of the method as given: static boolean hasRepeat(List<Integer> nums)',
      types:['Set','HashSet','LinkedHashSet','TreeSet','List','ArrayList'],fields:{},known:['hasRepeatSlow'],
      not:{Map:'this editor runs sets and lists, not maps, and the task asks for a set',HashMap:'this editor runs sets and lists, not maps, and the task asks for a set'},
      no:'this practice editor runs loops over nums, if, return, number and true/false locals, sets or lists, and add, addAll, contains, get or size calls',
      work:function(n){cost+=n;},made:function(k){if(k==='hash')usesHash=true;}});
  }catch(e){if(e.line===undefined)throw e;
    if(!e.limit)return {problems:[{kind:'error',file:'Repeats.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};
    return limit(e.line,e.message);}
  function limit(line,m){return {problems:[{kind:'limit',file:'Repeats.java',line:line,msg:'not supported in this practice editor: '+m}],status:'1 problem: outside what this practice editor runs',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded Java subset. Read the Not supported problem under the editor.'}]};}
  /* one call; a throw comes back as {ex}, a loop that never ends as {stop}, a form found out only while running as {lim} */
  function go(nums,cap){cost=0;try{var r=run([{kind:'list',items:nums,ro:'nums'}],{},cap);return {ret:r.ret,cost:cost,passes:r.passes};}catch(x){if(x instanceof Error)throw x;return x;}}
  var fails=[],lines=[];
  for(var t=0;t<BIG_TESTS.length;t++){var L='['+BIG_TESTS[t][0].join(', ')+']',r=go(BIG_TESTS[t][0].slice(),5000);
    if(r.lim)return limit(r.line,r.lim);
    if(r.ex){lines.push('Exception in thread "main" java.'+(/^(Null|Arith|Index)/.test(r.ex)?'lang.':'util.')+r.ex);return {problems:[],status:'Ran: stopped with '+r.ex,output:lines.join('\n'),
      msg:[{c:'verdict no',s:'It throws `'+r.ex+'` on `'+L+'`.'},{s:r.ex==='IndexOutOfBoundsException'?'The last element of `nums` is at index `nums.size() - 1`. Check which index the loop reads last.':'The program must reach a `return` for every list.'}]};}
    if(r.stop){lines.push('hasRepeat('+L+') was stopped: the loop did not end');return {problems:[],status:'Stopped: a loop did not end',output:lines.join('\n'),
      msg:[{c:'verdict no',s:'A loop never ends on `'+L+'`.'},{s:'Check that every pass moves the loop closer to its end.'}]};}
    lines.push('hasRepeat('+L+') = '+r.ret+(r.ret===BIG_TESTS[t][1]?'':'   expected '+BIG_TESTS[t][1]));
    if(r.ret!==BIG_TESTS[t][1])fails.push(BIG_TESTS[t]);}
  /* the growth, on distinct values; a method too slow for 1,000 of them is measured on fewer */
  var big=function(n){var a=[];for(var k=0;k<n;k++)a.push(k*7+3);return a;},n=1000,a,b,c1,c2,ratio,cls;
  while(true){a=go(big(n),4.5e6);b=a.stop||a.ex?a:go(big(2*n),4.5e6);if(!b.stop||n<20)break;n/=10;}
  if(b.lim)return limit(b.line,b.lim);
  if(!b.stop&&!b.ex){c1=a.cost;c2=b.cost;if(!c1||a.passes&&b.passes/a.passes>c2/c1+0.05){c1=a.passes;c2=b.passes;}
    ratio=c1?c2/c1:0;
    cls=ratio<=2.1?'O(n)':(ratio<=2.6?'O(n log n)':ratio<=5.5?'O(n²)':'O(n³)');
    lines.push('Work for '+n.toLocaleString('en-US')+' distinct values: '+c1+' steps; for '+(2*n).toLocaleString('en-US')+': '+c2+' steps ('+ratio.toFixed(1)+' times).');}
  if(fails.length)return {problems:[],status:'Ran: '+fails.length+' of '+BIG_TESTS.length+' lists give the wrong answer',output:lines.join('\n'),
    msg:[{c:'verdict no',s:'Wrong answer for '+fails.map(function(f){return '['+f[0].join(', ')+']';}).join(' and ')+'.'},{s:'hasRepeat must return true exactly when some value appears twice. Read the Output tab for each list.'}]};
  /* in all three true lists the repeat is the last value, so a flag that later values overwrite would slip through: try repeats elsewhere */
  for(t=0;t<BIG_MORE.length;t++){r=go(BIG_MORE[t].slice(),5000);if(r.lim)return limit(r.line,r.lim);if(r.ret!==true)return {problems:[],status:'Ran: the six lists are right, but another list gives the wrong answer',output:lines.join('\n')+'\nhasRepeat(['+BIG_MORE[t].join(', ')+']) = '+(r.ex||(r.stop?'stopped, the loop did not end':r.ret))+'   expected true',
    msg:[{c:'verdict no',s:'The six lists give the right answers, but `['+BIG_MORE[t].join(', ')+']` should give `true` too.'},{s:'A repeat counts wherever it is in `nums`. Check what happens to your answer after the repeat is found.'}]};}
  if(b.stop||b.ex)return {problems:[],status:'Stopped on a longer list',output:lines.join('\n'),msg:[{c:'verdict no',s:'The six lists give the right answers, but on '+n.toLocaleString('en-US')+' distinct values '+(b.stop?'a loop did not end.':'it throws `'+b.ex+'`.')},{s:'The method must work for a list of any length.'}]};
  var out=lines.join('\n');
  if(cls!=='O(n)'||!usesHash)return {problems:[],status:'Ran: right answers, but the work grows as '+cls,output:out,
    msg:[{c:'verdict no',s:'Right answers, but doubling n multiplied the work by '+ratio.toFixed(1)+': that is '+cls+', not one pass.'},{s:cls==='O(n²)'||cls==='O(n³)'?'A loop inside a loop, or contains on a list inside a loop, compares every pair. Keep the values you have seen in a set with constant-time lookups.':'A tree lookup costs log n each time. A hash set answers each lookup in constant time, if hash codes spread well.'}]};
  return {problems:[],status:'Ran: right answers, linear work',output:out,ok:true,msg:[{c:'verdict info',s:'Every list gives the right answer, and doubling n doubled the rewritten work.'}],done:'You stated the nested and rewritten growth classes and replaced repeated scans with one expected-constant-time hash lookup per value.'};}

/* learner wording for bigCheck's messages: code font, and the tree and O(n²) endings (note 3 above) */
function portWording(s){
  return s.replace(/that is O\(n log n\), not one pass\.$/,'that is O(n log n): one pass, but each tree lookup costs log n.').replace(/(that is O\(n[²³]\)), not one pass\.$/,'$1.')
    .replace(/^Wrong answer for (.*)\.$/,function(_,l){return 'Wrong answer for '+l.replace(/\[[^\]]*\]/g,function(x){return '`'+x+'`';})+'.';})
    .replace('hasRepeat must return true exactly','`hasRepeat` must return `true` exactly')
    .replace('or contains on a list inside a loop','or `contains` on a list inside a loop');}
var TOPIC={
guess:{correct:'4',
 why:{
 '4':'Comparing every ID with every other ID is about n × n comparisons. Double n and the work is (2n) × (2n) = 4n², so it takes about four times as long.',
 '1':'The loops run over the IDs, so more IDs mean more work, not the same time.',
 '2':'Doubling the time is what one loop over the IDs would do. Two nested loops grow faster than that.',
 '20':'Doubling n multiplies quadratic work by 4, not by 20.'}},
choice:{
 2:{correct:'idx',
  why:{
  idx:'To find <code>code</code>, <code>indexOf</code> compares it with the elements of <code>names</code> one by one, like <code>contains</code>: linear, O(n), so each pass grows with the list.',
  hm:'The key&#39;s hash code tells <code>stock</code> where to look, so <code>get</code> on a <code>HashMap</code> is constant time, O(1), however many entries <code>stock</code> holds.',
  alget:'An index points straight at one slot, so <code>names.get(0)</code> on an <code>ArrayList</code> is constant time, O(1).',
  none:'One of the three has to search: <code>names.indexOf(code)</code> checks the elements one by one, which is linear, O(n).'},
  nudge:{hm:'Does <code>stock.get(code)</code> look through the map, or does the key&#39;s hash code tell it where to look?',alget:'Does <code>names.get(0)</code> look at more slots when <code>names</code> grows, or always the same one?',none:'Take each call in turn: does it go to one place, or does it have to look through elements until it finds a match?'}},
 3:{correct:'nlog',
  why:{
  nlog:'A little more than doubling at every step (10, 22, 48 ms, about 2.2 times each) is the pattern of O(n log n), such as sorting.',
  n:'Exact doubling (10, 20, 40 ms) is O(n); here every step is a little more than double.',
  n2:'Multiplying by 4 (10, 40, 160 ms) is O(n²); here each step is only about 2.2 times.',
  c:'A flat time is O(1); here the time grows with n.'},
  nudge:{n:'Divide 22 by 10, then 48 by 22. Is each exactly 2?',n2:'Divide 22 by 10. Is that 4?',c:'Does the time stay the same as n grows?'}}},
code:{
 4:{file:'Repeats.java',cls:'Repeats',goals:['linear','right'],limit:2,
  runner:function(src){var r=bigCheck(src);r.msg.forEach(function(m){m.s=portWording(m.s);});return r;},
  goalsFrom:function(r,g){var ran=r.output!=null&&!r.unassessed&&!r.unsupported;
   g.right=ran&&!/gives? the wrong answer|^Stopped|stopped with/.test(r.status||'')?1:0;
   g.linear=r.ok?1:0;}}}
};
