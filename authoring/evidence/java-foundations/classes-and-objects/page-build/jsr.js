/* Java structure reader: a bounded parser for the class and enum shapes these tasks use.
   It does not compile or run Java; it reports a shape it cannot read as "not supported". */
function Problem(kind,msg,pos){this.kind=kind;this.msg=msg;this.pos=pos;}
var MODS=['public','protected','private','static','final','abstract'];
function lex(src){var t=[],re=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|->|::|\+\+|--|&&|\|\||[=!<>+\-*\/%]=|[A-Za-z_$][\w$]*|\d[\w.]*|.)/g,m;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],p:m.index});}return t;}
/* Java keywords that can never be a name; primitive type names are allowed only where a type is expected */
var KW=('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if '+
  'implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized '+
  'this throw throws transient try void volatile while true false null').split(' ');
var PRIM=['boolean','byte','char','short','int','long','float','double','void'];
var ACCESS=['public','protected','private'];
function lineAtIn(src,p){return src.slice(0,p).split('\n').length;}
/* A value that can end an expression: a name, a literal, this/null/true/false/super, or a closing bracket */
function endsOperand(v){return v===')'||v===']'||v==='++'||v==='--'||/^["'\d]/.test(v)||(/^[A-Za-z_$][\w$]*$/.test(v)&&(KW.indexOf(v)<0||['this','null','true','false','super'].indexOf(v)>=0));}
/* Bounded statement reader for method and constructor bodies: it finds a missing ';' at a line end, a ';'
   inside an unclosed '(' and a switch expression without its closing ';'. It is not a Java parser: names,
   types and reachability are not checked. */
function checkBody(src,toks){var parens=[],braces=['block'];
  function line(k){return lineAtIn(src,toks[k].p);}
  function end(k){return toks[k].p+toks[k].v.length;}
  for(var k=0;k<toks.length;k++){var v=toks[k].v,prev=k?toks[k-1].v:'';
    /* A block inside brackets (a lambda body or an anonymous class) is skipped whole */
    if(v==='{'&&parens.length){var dd=0,q=k;for(;q<toks.length;q++){if(toks[q].v==='{')dd++;else if(toks[q].v==='}'){dd--;if(dd===0)break;}}k=q;continue;}
    if(v==='('){parens.push(prev);continue;}
    if(v===')'){if(!parens.length)throw new Problem('error',"error: ')' has no matching '('",toks[k].p);parens.pop();}
    else if(v==='{'){braces.push(prev==='='||prev===']'||prev===','?'init':'block');continue;}
    else if(v==='}'){if(parens.length)throw new Problem('error',"error: ')' expected",k?end(k-1):toks[k].p);braces.pop();
      /* A switch expression ends with ';' after its closing brace */
      continue;}
    else if(v===';'){if(parens.length&&parens[parens.length-1]!=='for')throw new Problem('error',"error: ')' expected",k?end(k-1):toks[k].p);continue;}
    if(v==='switch'&&(prev==='='||prev==='return')){var d=0,j=k+1,seenBlock=false;
      for(;j<toks.length;j++){var w=toks[j].v;if(w==='('||w==='{'||w==='[')d++;else if(w===')'||w==='}'||w===']'){d--;if(w==='}'&&d===0){seenBlock=true;break;}}}
      if(seenBlock){var nx=toks[j+1];if(!nx||(nx.v!==';'&&nx.v!=='.'&&nx.v!==')'))throw new Problem('error',"error: ';' expected",end(j));}}
    if(parens.length||braces[braces.length-1]==='init')continue;
    var nxt=toks[k+1];if(!endsOperand(v))continue;
    /* The body slice excludes its closing brace, so its last token is followed by that brace */
    if(nxt&&(line(k+1)<=line(k)||!(/^[A-Za-z_$]/.test(nxt.v)||nxt.v==='}')))continue;
    if(v===')'){var depth=0,o=k;for(;o>=0;o--){if(toks[o].v===')')depth++;else if(toks[o].v==='('){depth--;if(depth===0)break;}}
      var head=o>0?toks[o-1].v:'';if(['if','for','while','switch','catch','synchronized'].indexOf(head)>=0)continue;
      if(o>1&&toks[o-2].v==='@')continue;}
    throw new Problem('error',"error: ';' expected",end(k));}
  if(parens.length)throw new Problem('error',"error: ')' expected",toks.length?end(toks.length-1):0);}
function parseJava(src){var Tk=lex(src),i=0,model={types:[],pkg:null,imports:[]};
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function at(){return Tk[i]?Tk[i].p:src.length;}
  /* A missing token belongs at the end of the token before it, so the line shown is the line to change */
  function after(){var x=Tk[i-1];return x?x.p+x.v.length:0;}
  function isId(v){return /^[A-Za-z_$][\w$]*$/.test(v);}
  function eat(v){if(pk()===v){i++;return;}throw new Problem('error',"error: '"+v+"' expected",v===';'?after():at());}
  function ident(){var v=pk();if(!isId(v)||KW.indexOf(v)>=0)throw new Problem('error','error: <identifier> expected',at());i++;return v;}
  function typeName(){var v=pk();if(PRIM.indexOf(v)>=0){i++;return v;}return ident();}
  function body(){var b=balanced('{','}');checkBody(src,b);return b;}
  function balanced(open,close){var p0=at(),depth=0,start=i;
    do{var v=pk();if(v==='')throw new Problem('error','error: reached end of file while parsing; a '+close+' is missing',p0);if(v===open)depth++;else if(v===close)depth--;i++;}while(depth>0);
    return Tk.slice(start+1,i-1);}
  function mods(){var ms=[],annos=[];while(MODS.indexOf(pk())>=0||pk()==='@'){if(pk()==='@'){i++;annos.push(ident());while(pk()==='.'){i++;annos[annos.length-1]+='.'+ident();}}else{var mp=at(),mv=Tk[i++].v;
      if(ms.indexOf(mv)>=0)throw new Problem('error','error: repeated modifier',mp);
      var acc=ms.filter(function(x){return ACCESS.indexOf(x)>=0;});if(ACCESS.indexOf(mv)>=0&&acc.length)throw new Problem('error','error: illegal combination of modifiers: '+acc[0]+' and '+mv,mp);
      ms.push(mv);}}return {mods:ms,annos:annos};}
  function type(){var p0=at(),s=typeName();while(pk()==='.'){i++;s+='.'+ident();}
    if(pk()==='<'){var d=0;do{var v=pk();if(v==='')throw new Problem('error','error: > expected',p0);if(v==='<')d++;else if(v==='>')d--;else if(v==='>>')d-=2;s+=v;i++;}while(d>0);}
    while(pk()==='['&&pk(1)===']'){s+='[]';i+=2;}return s;}
  function params(){var ps=[];eat('(');if(pk()===')'){i++;return ps;}
    while(true){mods();var ty=type(),nm=ident();while(pk()==='['&&pk(1)===']'){ty+='[]';i+=2;}ps.push({type:ty,name:nm});if(pk()===','){i++;continue;}eat(')');return ps;}}
  function expr(stops){var start=i,d=0;while(true){var v=pk();if(v==='')throw new Problem('error',"error: ';' expected",after());
      if(d===0&&stops.indexOf(v)>=0)break;
      /* A value that ends one line followed by a name on the next line means the ';' is missing after the value */
      if(d===0&&i>start&&endsOperand(Tk[i-1].v)&&/^[A-Za-z_$@]/.test(v)&&lineAtIn(src,Tk[i].p)>lineAtIn(src,Tk[i-1].p))throw new Problem('error',"error: ';' expected",after());if(v==='('||v==='{'||v==='[')d++;else if(v===')'||v==='}'||v===']'){if(d===0)break;d--;}i++;}
    return Tk.slice(start,i);}
  function member(t){var p0=at(),mm=mods();
    if(pk()==='class'||pk()==='enum'||pk()==='interface'||pk()==='record')throw new Problem('limit','not supported in this practice editor: a type declared inside another type',p0);
    if(pk()==='{')throw new Problem('limit','not supported in this practice editor: an initializer block',p0);
    if(pk()==='<')throw new Problem('limit','not supported in this practice editor: a generic method',p0);
    if(pk()===t.name&&pk(1)==='('){i++;var cp=params();if(pk()==='throws'){i++;type();while(pk()===','){i++;type();}}
      if(pk()!=='{')throw new Problem('error',"error: '{' expected",at());
      t.ctors.push({mods:mm.mods,annos:mm.annos,params:cp,body:body(),pos:p0});return;}
    var ty=type();
    if(pk()==='('&&isId(ty)&&ty!==t.name)throw new Problem('error','error: invalid method declaration; return type required',p0);
    var nm=ident();
    if(pk()==='('){var mp=params();if(pk()==='throws'){i++;type();while(pk()===','){i++;type();}}
      var mb=null;if(pk()===';')i++;else if(pk()==='{')mb=body();else throw new Problem('error',"error: '{' expected",at());
      t.methods.push({mods:mm.mods,annos:mm.annos,type:ty,name:nm,params:mp,body:mb,pos:p0});return;}
    while(true){var init=null;if(pk()==='='){i++;init=expr([',',';']);}
      t.fields.push({mods:mm.mods,annos:mm.annos,type:ty,name:nm,init:init,pos:p0});
      if(pk()===','){i++;nm=ident();continue;}
      if(pk()!==';')throw new Problem('error',"error: ';' expected",after());i++;return;}}
  function typeDecl(){var p0=at(),mm=mods(),kind=pk();
    if(kind==='interface'||kind==='record')throw new Problem('limit','not supported in this practice editor: a '+kind+' declaration',p0);
    if(kind!=='class'&&kind!=='enum')throw new Problem('error','error: class, interface, enum, or record expected',p0);
    mm.mods.forEach(function(x){if(x==='private'||x==='protected'||x==='static')throw new Problem('error','error: modifier '+x+' not allowed here',p0);});
    i++;var t={kind:kind,name:ident(),mods:mm.mods,fields:[],ctors:[],methods:[],constants:[],pos:p0};
    if(pk()==='extends'||pk()==='implements')throw new Problem('limit','not supported in this practice editor: extends or implements',at());
    eat('{');
    if(kind==='enum'){while(isId(pk())&&MODS.indexOf(pk())<0&&pk()!==';'){var cp=at(),cn=ident(),args=null;if(pk()==='(')args=balanced('(',')');
        if(pk()==='{')throw new Problem('limit','not supported in this practice editor: an enum constant with its own body',at());
        t.constants.push({name:cn,args:args,pos:cp});if(pk()===','){i++;continue;}break;}
      if(pk()===';')i++;else if(pk()!=='}')throw new Problem('error',"error: ',', '}', or ';' expected",after());}
    while(pk()!=='}'){if(pk()==='')throw new Problem('error','error: reached end of file while parsing; a } is missing',at());if(pk()===';'){i++;continue;}member(t);}
    i++;
    if(t.mods.indexOf('public')>=0&&model.types.some(function(o){return o.mods.indexOf('public')>=0;}))throw new Problem('error','error: class '+t.name+' is public, should be declared in a file named '+t.name+'.java',p0);
    model.types.push(t);}
  if(!Tk.length)throw new Problem('error','error: the editor is empty',0);
  /* An optional package line, then import lines, may come before the classes */
  if(pk()==='package'){i++;model.pkg=type();eat(';');}
  while(pk()==='import'){var ip=[];i++;if(pk()==='static'){i++;}ip.push(ident());while(pk()==='.'){i++;if(pk()==='*'){i++;ip.push('*');break;}ip.push(ident());}eat(';');model.imports.push(ip.join('.'));}
  while(i<Tk.length)typeDecl();
  return model;}
/* Helpers the page's checks use: they read token shapes, never an expected answer text */
var J={
  type:function(m,name){for(var k=0;k<m.types.length;k++)if(m.types[k].name===name)return m.types[k];return null;},
  field:function(t,name){if(!t)return null;for(var k=0;k<t.fields.length;k++)if(t.fields[k].name===name)return t.fields[k];return null;},
  methods:function(t,name){return t?t.methods.filter(function(x){return x.name===name;}):[];},
  vals:function(toks){return (toks||[]).map(function(x){return x.v;});},
  has:function(toks,seq){var v=J.vals(toks);for(var a=0;a+seq.length<=v.length;a++){var ok=true;for(var b=0;b<seq.length;b++){if(seq[b]!=='*'&&v[a+b]!==seq[b]){ok=false;break;}}if(ok)return a;}return -1;},
  count:function(toks,seq){var v=J.vals(toks),c=0;for(var a=0;a+seq.length<=v.length;a++){var ok=true;for(var b=0;b<seq.length;b++){if(seq[b]!=='*'&&v[a+b]!==seq[b]){ok=false;break;}}if(ok)c++;}return c;},
  stmts:function(toks){var out=[],cur=[],d=0;(toks||[]).forEach(function(x){cur.push(x);if(x.v==='('||x.v==='[')d++;else if(x.v===')'||x.v===']')d--;
      if(d===0&&(x.v===';'||x.v==='{'||x.v==='}')){out.push(cur);cur=[];}});if(cur.length)out.push(cur);return out;},
  block:function(toks,word){var v=J.vals(toks),a=v.indexOf(word);if(a<0)return null;while(a<v.length&&v[a]!=='{')a++;var d=0,s=a;for(;a<v.length;a++){if(v[a]==='{')d++;else if(v[a]==='}'){d--;if(d===0)return toks.slice(s+1,a);}}return null;},
  /* Top-level statements of a body, with if/else, for and while kept as nested shapes: a bounded splitter, not a Java parser */
  top:function(toks){var t=toks||[],i=0,out=[];
    function v(k){return t[k]?t[k].v:'';}
    function grp(){var d=0,s=i;do{var w=v(i);if(w==='')break;if(w==='('||w==='{')d++;else if(w===')'||w==='}')d--;i++;}while(d>0);return t.slice(s+1,i-1);}
    function one(){var s=i,w=v(i);
      if(w==='{'){var b=grp();return {kind:'block',body:b,toks:t.slice(s,i)};}
      if((w==='if'||w==='for'||w==='while')&&v(i+1)==='('){i++;var c=grp(),th=i<t.length?one():null,el=null;
        if(w==='if'&&v(i)==='else'){i++;el=i<t.length?one():null;}return {kind:w,cond:c,then:th,els:el,toks:t.slice(s,i)};}
      var d=0;while(i<t.length){var x=v(i);if(x==='('||x==='['||x==='{')d++;else if(x===')'||x===']'||x==='}')d--;i++;if(d<=0&&(x===';'||x==='}'))break;}
      return {kind:'stmt',toks:t.slice(s,i)};}
    while(i<t.length)out.push(one());return out;},
  /* A page check returns this for a valid shape the editor does not check; it is reported as not supported and is not a try */
  limit:function(msg,pos){return new Problem('limit','not supported in this practice editor: '+msg,pos||0);},
  isPrivate:function(x){return !!x&&x.mods.indexOf('private')>=0;},
  isPublic:function(x){return !!x&&x.mods.indexOf('public')>=0;},
  access:function(x){if(!x)return null;var a=['public','protected','private'];for(var k=0;k<a.length;k++)if(x.mods.indexOf(a[k])>=0)return a[k];return 'package';}
};
