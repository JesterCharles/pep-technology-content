/* how-hashmap-works: the guess, the Activity 2 and 3 choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   CHECKER NOTE. Main's add(Visit) checker was carried over in the re-author (nf-edu-hm-01/04, L1-CC3, nf-l2-sme-hm-01), then given the edJava
   reader after the 2026-12-28 browser test (finding B2). What still holds from those decisions:
   1. each map must be built with its named method: count with getOrDefault, total with merge, times with computeIfAbsent. A result kept in
      a local counts. The method is noted on the map while the program runs, so comments and unused text never count.
   2. a missing ';' reads "It would not compile: line N needs a ; at the end", on the line that lacks it.
   3. Map methods outside the task (putIfAbsent, containsKey, compute ...) stay unsupported, and the message names the three to use.
   4. ArrayList::new is javac's error here, not a limit: computeIfAbsent would hand it the name, and ArrayList has no such constructor. */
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
  /* _ names an unused lambda parameter (Java 22 and later) */
  function lamAhead(){if((isId(pk())||pk()==='_')&&pk(1)==='->')return true;if(pk()!=='(')return false;
    for(var j=i,d=0;j<Tk.length;j++){if(Tk[j].v==='(')d++;else if(Tk[j].v===')'&&!--d)return !!Tk[j+1]&&Tk[j+1].v==='->';}return false;}
  function expr(){var l=ln(),a,o,ps,t;
    if(lamAhead()){ps=[];if(pk()!=='('){if(pk()==='_'){i++;ps.push({n:'_',line:l});}else ps.push({n:ident(),line:l});}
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

/* HashMap practice editor: runs the method add(Visit v) on the six visible visits, then prints the three maps in the order a real HashMap of
   String keys iterates them. MAP_KNOWN are Map methods the editor names but does not run. */
var MAP_VISITS=[['ana',30],['ben',15],['ana',45],['cy',20],['ben',25],['ana',10]];
var MAP_NEED={count:'getOrDefault',total:'merge',times:'computeIfAbsent'};
var MAP_KNOWN=/^(clear|clone|compute|computeIfPresent|containsKey|containsValue|entrySet|equals|forEach|getClass|hashCode|isEmpty|keySet|putAll|putIfAbsent|remove|replace|replaceAll|size|toString|values)$/;
/* calls on a map or on the visit; null leaves the call to edJava (lists, numbers, text) */
function mapCall(cx,o,e){
  var b=cx.base(o.t),n=e.n,K,V,k,d,f,m,x;
  function size(c){if(e.args.length!==c)cx.Err('method '+n+' in '+b+' cannot be applied to given types',e.line);}
  function none(){cx.Err('cannot find symbol: method '+n+'('+e.args.map(cx.show).join(',')+') in '+o.t,e.line);}
  if(b==='Visit'){if(n==='name'||n==='minutes'){size(0);return mapField(cx,o,n);}if(/^(equals|hashCode|toString|getClass)$/.test(n))cx.Lim(0,e.line);none();}
  if(b!=='Map'&&b!=='HashMap')return null;
  K=cx.targs(o.t)[0];V=cx.targs(o.t)[1];m=function(E){return cx.npe(o.f(E));};
  function own(M,x){return typeof x==='string'&&Object.prototype.hasOwnProperty.call(M.v,x)&&M.v[x]!==null;}
  function set(M,x,y){if(typeof x!=='string')throw {lim:'this editor does not store a null name',line:e.line};if(!Object.prototype.hasOwnProperty.call(M.v,x))M.keys.push(x);M.v[x]=y;return y;}
  function any(a){return cx.conv(cx.ex(a),'Object',a.line);}
  /* the function given to merge or computeIfAbsent: a lambda, or a method reference whose meaning is known here */
  function fn(a,pt,want){
    if(a.k==='lam')return cx.lam(a,pt,V);
    if(a.k!=='ref')cx.Err('incompatible types: '+cx.show(a)+' cannot be converted to '+want,a.line);
    if(a.n==='new'){if(/^(ArrayList|LinkedList)$/.test(a.a)&&pt.length===1)cx.Err('incompatible types: invalid constructor reference ('+a.a+' has no constructor that takes a '+pt[0]+')',a.line);cx.Lim(0,a.line);}
    if(/^(Integer|Math)$/.test(a.a)&&/^(sum|max|min)$/.test(a.n)&&!(a.a==='Math'&&a.n==='sum')){if(pt.length!==2||V!=='Integer')cx.Err('incompatible types: invalid method reference',a.line);
      return function(E,v){return a.n==='sum'?v[0]+v[1]|0:Math[a.n](v[0],v[1]);};}
    cx.Lim(0,a.line);}
  if(n==='put'){size(2);k=cx.val(e.args[0],K);d=cx.val(e.args[1],V);return {t:V,f:function(E){var M=m(E),x=k(E),y=d(E),old=own(M,x)?M.v[x]:null;set(M,x,y);return old;}};}
  if(n==='get'){size(1);k=any(e.args[0]);return {t:V,f:function(E){var M=m(E),x=k(E);return own(M,x)?M.v[x]:null;}};}
  if(n==='getOrDefault'){size(2);k=any(e.args[0]);d=cx.val(e.args[1],V);x=!e.drop;return {t:V,f:function(E){var M=m(E),y=k(E),z=d(E);if(x)M.used[n]=true;return own(M,y)?M.v[y]:z;}};}
  if(n==='merge'){size(3);k=cx.val(e.args[0],K);d=cx.val(e.args[1],V);f=fn(e.args[2],[V,V],'BiFunction');
    return {t:V,f:function(E){var M=m(E),x=k(E),y=cx.npe(d(E)),c=M.keys.length;M.used[n]=true;if(own(M,x))y=f(E,[M.v[x],y]);if(y===null)throw {lim:'this editor does not run a merge that gives null',line:e.line};if(M.keys.length!==c)throw {ex:'ConcurrentModificationException'};return set(M,x,y);}};}
  if(n==='computeIfAbsent'){size(2);k=cx.val(e.args[0],K);f=fn(e.args[1],[K],'Function');
    return {t:V,f:function(E){var M=m(E),x=k(E),y,c=M.keys.length;M.used[n]=true;if(own(M,x))return M.v[x];y=f(E,[x]);if(M.keys.length!==c)throw {ex:'ConcurrentModificationException'};return y===null?null:set(M,x,y);}};}
  if(MAP_KNOWN.test(n))cx.Lim('the Map method '+n+' does not run in this editor, which practises getOrDefault, merge and computeIfAbsent',e.line);
  none();}
/* v.name() and v.minutes(); v.name without () also compiles, because the record sits inside Visits */
function mapField(cx,o,n){if(o.t!=='Visit'||n!=='name'&&n!=='minutes')return null;return {t:n==='name'?'String':'int',f:function(E){return cx.npe(o.f(E))[n];}};}
function mapCheck(src){
  var MAPS=['count','total','times'],run,no='this practice editor runs locals, if, and put, get, getOrDefault, merge, computeIfAbsent and list calls on the three maps',ONE='1 compiler diagnostic: not assessed';
  function limit(line,m){var named=/^the Map method (\w+) /.exec(m);return {problems:[{kind:'limit',file:'Visits.java',line:line,msg:'not supported in this practice editor: '+m}],status:'1 problem: outside what this practice editor runs',output:null,unsupported:true,
    msg:[{c:'verdict info',s:named?'Not run: `'+named[1]+'` is a real `Map` method, but this activity practises `getOrDefault` for `count`, `merge` for `total` and `computeIfAbsent` for `times`. Use each of those once.':
      'Not assessed. This editor can’t run that form; rewrite it the way the examples on the left do. Read the Not supported problem under the editor.'}]};}
  try{run=edJava(src,{name:'add',ret:'void',params:['Visit'],head:'keep the first line of the method as given: static void add(Visit v)',types:['Visit','Map','HashMap','List','ArrayList','LinkedList'],
      fields:{count:'Map<String,Integer>',total:'Map<String,Integer>',times:'Map<String,List<Integer>>'},known:['visits'],no:no,work:function(){},made:function(){},call:mapCall,field:mapField});
  }catch(e){if(e.line===undefined)throw e;if(e.limit)return limit(e.line,e.message);
    var semi=e.message==="expected ';'",r={problems:[{kind:'error',file:'Visits.java',line:e.line,msg:'error: '+e.message}],status:semi?'Did not compile: nothing ran':ONE,output:null,unassessed:true,
      msg:semi?[{c:'verdict info',s:/[;{}]$/.test((String(src).split('\n')[e.line-1]||'').replace(/\/\/.*$/,'').trim())?'It would not compile: Java expected a `;` earlier on line '+e.line+'. Look there for an extra `)`, or for a statement inside `{ }` without its `;`. Then run again.':'It would not compile: line '+e.line+' needs a `;` at the end. Fix that line, then run again.'}]:
        [{c:'verdict info',s:'Not assessed: fix the compiler diagnostic shown under the editor, then run again.'}]};
    if(/^(incompatible types|cannot find symbol: method)/.test(e.message))r.msg.push({s:'`count` and `total` map a name to an `Integer`; `times` maps a name to a `List<Integer>`.'});
    if(/variable (sum|max|min)$/.test(e.message))r.msg.push({s:'To pass a method as a value, write a method reference with `::`, such as `Math::max`.'});
    /* a missing ")", a lambda parameter that repeats a local, a local of the wrong type: shown as the Error it is, and still filed
       under unsupported, as this checker always did. Neither uses a try. */
    if(e.keep){r.unsupported=true;r.unassessed=false;}
    return r;}
  /* run */
  function shash(x){var h=0;for(var k=0;k<x.length;k++)h=(Math.imul(31,h)+x.charCodeAt(k))|0;return h;}
  function order(keys){return keys.map(function(k,ix){var h=shash(k);h=h^(h>>>16);return {k:k,b:h&15,ix:ix};}).sort(function(a,b){return a.b-b.b||a.ix-b.ix;}).map(function(x){return x.k;});}
  var M={},at=0;MAPS.forEach(function(m){M[m]={keys:[],v:{},used:{}};});
  try{MAP_VISITS.forEach(function(vis,k){at=k;run([{name:vis[0],minutes:vis[1]}],M,5000);});
  }catch(x){if(x instanceof Error)throw x;if(x.lim)return limit(x.line,x.lim);
    if(x.stop)return {problems:[],status:'Stopped: a loop did not end',output:'add was stopped: the loop did not end',msg:[{c:'verdict no',s:'A loop in `add` never ends.'},{s:'`add` runs once for each visit, so it needs no loop.'}]};
    return {problems:[],status:'Ran: stopped with '+x.ex,output:'Exception in thread "main" java.'+(/^(Null|Arith|Index)/.test(x.ex)?'lang.':'util.')+x.ex,
      msg:[{c:'verdict no',s:'It throws `'+x.ex+'` on '+(at?'visit '+(at+1)+' (`'+MAP_VISITS[at].join(' ')+'`)':'the first visit')+'.'}].concat(x.ex==='NullPointerException'?[{s:'`get` returns `null` for a name that is not in the map yet; `getOrDefault`, `merge` and `computeIfAbsent` each handle that first time.'}]:[])};}
  function show(m){return '{'+order(M[m].keys).map(function(k){var x=M[m].v[k];return k+'='+(x&&x.items?'['+x.items.join(', ')+']':x);}).join(', ')+'}';}
  function target(vals){return '{'+order(['ana','ben','cy']).map(function(k){return k+'='+vals[k];}).join(', ')+'}';}
  var want={count:target({ana:3,ben:2,cy:1}),total:target({ana:85,ben:40,cy:20}),times:target({ana:'[30, 45, 10]',ben:'[15, 25]',cy:'[20]'})};
  var got={},lines=[],bad=[],goals={};
  MAPS.forEach(function(m){got[m]=show(m);var ok=got[m]===want[m];lines.push(m+' = '+got[m]+(ok?'':'   target '+want[m]));if(!ok)bad.push(m);goals[m]=ok&&M[m].used[MAP_NEED[m]]?1:0;});
  var wrongTool=MAPS.filter(function(m){return bad.indexOf(m)<0&&!goals[m];}),out=lines.join('\n');
  if(bad.length)return {problems:[],status:'Ran: '+bad.length+' of 3 maps differ from the target',output:out,goals:goals,
    msg:[{c:'verdict no',s:'Not yet: '+bad.map(function(m){return '`'+m+'`';}).join(', ')+(bad.length>1?' differ':' differs')+' from the target.'},{s:bad.indexOf('count')>=0?'`count` needs one more for each visit: start from 0 the first time.':bad.indexOf('total')>=0?'`total` must add each visit\'s minutes to what is already stored.':'Each name\'s list must collect every visit\'s minutes, in order.'}]};
  if(wrongTool.length)return {problems:[],status:'Ran: every map matches, but not with the named methods',output:out,goals:goals,
    msg:[{c:'verdict no',s:'Every map matches, but '+wrongTool.map(function(m){return '`'+m+'` must use `'+MAP_NEED[m]+'`';}).join(' and ')+'.'},{s:'This activity practises each of the three methods once.'}]};
  return {problems:[],status:'Ran: all three maps match their targets',output:out,goals:goals,ok:true,msg:[{c:'verdict info',s:'All three maps match their targets.'}],done:'getOrDefault counted, merge totalled and computeIfAbsent grouped, each in one line.'};}

var TOPIC=(function(){
return {
guess:{correct:'r12',
 why:{
 r12:'The two <code>new String("ana")</code> calls make separate objects, but <code>equals</code> says they are equal, and equal strings have equal hash codes. So the second <code>put</code> finds the first key in its bucket and replaces its value: one entry, and <code>get("ana")</code> returns <code>2</code>.',
 r21:'A <code>HashMap</code> compares keys with <code>equals</code>, not by asking whether they are the same object. The second key equals the first, so no second entry is added.',
 r22:'The second <code>put</code> replaces the value under the equal key instead of adding an entry, so the size stays <code>1</code>.',
 r11:'<code>put</code> on a key that is already there replaces the old value; it does not keep the first one.'}},
choice:{
 2:{correct:'nul',
  why:{
  nul:'The new <code>Seat</code> has the same hash code, so <code>get</code> looks in the right bucket. But <code>Seat</code> keeps <code>Object</code>’s <code>equals</code>, which is true only for the very same object, so no stored key matches and <code>get</code> returns <code>null</code>.',
  lena:'An equal hash code only picks the bucket. Inside it, <code>equals</code> must match the stored key, and <code>Object</code>’s <code>equals</code> compares identity: two <code>new</code> seats are different objects.',
  ex:'A lookup that finds no equal key returns <code>null</code>; it never throws.',
  key:'<code>get</code> returns the value stored under a key, never the key itself.'},
  nudge:{lena:'The hash code picks the bucket. Which method must then match the stored key, and does <code>Seat</code> override it?',ex:'Does <code>get</code> ever throw just because no stored key matches?',key:'Does <code>get</code> return the key, or the value stored under it?'}},
 3:{correct:'b64',
  why:{
  b64:'Capacity 32 × load factor 0.75 is 24, and 25 entries exceed it, so adding the 25th rehashed the map into about twice as many buckets: 64.',
  b32:'The map does not wait for one entry per bucket. 25 entries already exceed 32 × 0.75 = 24, so it has grown.',
  b48:'A rehash does not add half again: it moves the entries into about twice as many buckets.',
  b128:'Each rehash about doubles the buckets, and 25 entries passed the threshold only once, so the map grew once, from 32.'},
  nudge:{b32:'Use the Threshold row: do 25 entries go past it for a capacity of 32?',b48:'How much bigger does the sentence under the table say a rehash makes the map?',b128:'How many times have 25 entries passed a threshold, and how much does each rehash grow the map?'}}},
code:{
 4:{file:'Visits.java',cls:'Visits',goals:['count','total','times'],limit:2,
  runner:function(src){return mapCheck(src);},
  goalsFrom:function(r,g){['count','total','times'].forEach(function(m){g[m]=r.goals?r.goals[m]:0;});}}}
};
})();
