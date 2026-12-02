/* jdbc-practice@1: a structural reader for one Java method, shared by every jdbc-data-access page. There is no JVM
   and no database here. read() lexes the learner's Java (comments dropped, line numbers kept), checks that brackets,
   strings and comments close, finds the checked method, and lists its calls, local definitions, try statements,
   control statements, returns and throws. Topic checks (TOPIC.code[n].check) use the helpers below to simulate what
   the code would do against the page's sample data and return {done, notes, near, out}. adapter(cfg) wraps a topic
   editor for the lesson-editor@3 shell: Problems holds only what this reader cannot read (Not run: never credit; it counts toward the 2-run Continue rule). */
var JDBCHK=(function(){
'use strict';
function Limit(line,msg){this.line=line;this.msg=msg;}
/* Compound assignments: kept in u.cdefs, apart from u.defs (plain =), which topic checks read directly. */
var CMP={'+=':1,'-=':1,'*=':1,'/=':1,'%=':1,'&=':1,'|=':1,'^=':1,'<<=':1,'>>=':1,'>>>=':1};
var KW={'if':1,'while':1,'for':1,'switch':1,'catch':1,'synchronized':1,'return':1,'new':1,'throw':1,'do':1,'else':1,'try':1,'finally':1,'case':1};
var OPS=['>>>=','<<=','>>=','>>>','...','->','::','==','!=','<=','>=','&&','||','++','--','+=','-=','*=','/=','%=','&=','|=','^=','<<'];
/* ---------- Lexer: tokens {t:'id'|'num'|'str'|'chr'|'op', v, s, e, line, col} ---------- */
function lex(src){var s=String(src).replace(/\r\n?/g,'\n'),i=0,n=s.length,line=1,ls=0,out=[];
  function tok(t,v,a){out.push({t:t,v:v,s:a,e:i,line:lineAt(a),col:a-lsAt(a)+1});}
  var starts=[0];for(var k=0;k<n;k++){if(s[k]==='\n'){starts.push(k+1);}}
  function lineAt(p){var lo=0,hi=starts.length-1;while(lo<hi){var m=(lo+hi+1)>>1;if(starts[m]<=p){lo=m;}else{hi=m-1;}}return lo+1;}
  function lsAt(p){return starts[lineAt(p)-1];}
  while(i<n){var c=s[i],a=i;
    if(c===' '||c==='\t'||c==='\n'||c==='\f'){i++;continue;}
    if(c==='/'&&s[i+1]==='/'){while(i<n&&s[i]!=='\n'){i++;}continue;}
    if(c==='/'&&s[i+1]==='*'){var z=s.indexOf('*/',i+2);if(z<0){throw new Limit(lineAt(a),'A /* comment is never closed with */, so this practice editor cannot tell where your code starts again.');}i=z+2;continue;}
    if(c==='"'&&s.slice(i,i+3)==='"""'){var q=s.indexOf('"""',i+3);if(q<0){throw new Limit(lineAt(a),'A text block that opens with """ is never closed.');}
      var body=s.slice(i+3,q).replace(/^[ \t]*\n/,'');i=q+3;tok('str',unesc(body),a);continue;}
    if(c==='"'||c==="'"){var j=i+1,v='';while(j<n&&s[j]!==c){if(s[j]==='\n'){throw new Limit(lineAt(a),'A '+(c==='"'?'string':'character')+' that starts on this line has no closing '+c+' before the line ends.');}if(s[j]==='\\'){v+=s[j]+(s[j+1]||'');j+=2;continue;}v+=s[j];j++;}
      if(j>=n){throw new Limit(lineAt(a),'A '+(c==='"'?'string':'character')+' that starts on this line is never closed.');}i=j+1;tok(c==='"'?'str':'chr',unesc(v),a);continue;}
    if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(s[i+1]||''))){while(i<n&&/[0-9A-Za-z_.]/.test(s[i])){i++;}tok('num',s.slice(a,i),a);continue;}
    if(/[A-Za-z_$]/.test(c)){while(i<n&&/[A-Za-z0-9_$]/.test(s[i])){i++;}tok('id',s.slice(a,i),a);continue;}
    if(c==='@'){i++;continue;}
    var op=null;for(var o=0;o<OPS.length;o++){if(s.substr(i,OPS[o].length)===OPS[o]){op=OPS[o];break;}}
    if(!op){op=c;}i+=op.length;tok('op',op,a);}
  return out;}
function unesc(v){return v.replace(/\\(u[0-9a-fA-F]{4}|.)/g,function(m,x){if(x[0]==='u'&&x.length===5){return String.fromCharCode(parseInt(x.slice(1),16));}return {n:'\n',t:'\t',r:'\r',b:'\b',f:'\f',s:' ','0':'\0'}[x]||x;});}
/* ---------- Brackets ---------- */
function pairs(toks){var st=[],m={},open={'(':')','[':']','{':'}'},close={')':'(',']':'[','}':'{'};
  toks.forEach(function(t,k){if(t.t!=='op'){return;}
    if(open[t.v]){st.push(k);return;}
    if(close[t.v]){if(!st.length){throw new Limit(t.line,'There is an extra '+t.v+' here with no matching '+close[t.v]+' before it.');}
      var o=st.pop();if(toks[o].v!==close[t.v]){throw new Limit(t.line,'This '+t.v+' closes a '+toks[o].v+' opened on line '+toks[o].line+'. Check the brackets between those lines.');}m[o]=k;m[k]=o;}});
  if(st.length){var u=toks[st[st.length-1]];throw new Limit(u.line,'This '+u.v+' is never closed. Check that every opening bracket has its closing one.');}
  return m;}
/* ---------- Reader ---------- */
function read(src,cfg){cfg=cfg||{};var toks=lex(src),m=pairs(toks),u={src:String(src),toks:toks,m:m,calls:[],defs:[],cdefs:[],tries:[],ctl:[],rets:[],throws_:[],params:[],method:null};
  var a=0,b=toks.length;
  if(cfg.method){var found=-1;
    for(var k=0;k<toks.length-1;k++){if(toks[k].t==='id'&&toks[k].v===cfg.method&&toks[k+1].v==='('&&(k===0||toks[k-1].v!=='.')){var z=m[k+1]+1;
      if(toks[z]&&toks[z].v==='throws'){while(toks[z]&&toks[z].v!=='{'&&toks[z].v!==';'){z++;}}
      if(toks[z]&&toks[z].v==='{'){found=k;a=z;b=m[z];break;}}}
    if(found<0){throw new Limit(1,'This practice editor checks the method '+cfg.method+'(...). Keep its first line as it is in the starting code, with its body in { }.');}
    u.method={name:cfg.method,i:found,body:[a,b]};
    split(toks,found+2,m[found+1]).forEach(function(r){var last=r[1]-1;if(last>=r[0]&&toks[last].t==='id'){u.params.push(toks[last].v);}});}
  u.range=[a,b];
  for(var i=a;i<b;i++){var t=toks[i],nx=toks[i+1],pv=toks[i-1];
    if(t.t==='id'&&nx&&nx.v==='('&&!KW[t.v]){var ctor=pv&&pv.v==='new',recv=null,rs=i;
      if(pv&&pv.v==='.'&&!ctor){var q=i-2;if(toks[q]&&toks[q].v===')'){recv='('+')';rs=m[q];}else if(toks[q]&&toks[q].t==='id'){recv=toks[q].v;rs=q;while(toks[rs-1]&&toks[rs-1].v==='.'&&toks[rs-2]&&toks[rs-2].t==='id'){rs-=2;}}}
      u.calls.push({name:t.v,recv:recv,ctor:ctor,i:i,start:rs,open:i+1,close:m[i+1],args:split(toks,i+2,m[i+1]),line:t.line});}
    if(t.t==='id'&&nx&&nx.t==='op'&&(nx.v==='='||CMP[nx.v])&&!(pv&&pv.v==='.')){var decl=nx.v==='='&&!!pv&&(pv.t==='id'||pv.v==='>'||pv.v===']')&&!KW[pv.v],end=i+2,dep=0;
      while(end<b){var w=toks[end].v;if(toks[end].t==='op'){if(w==='('||w==='['||w==='{'){dep++;}else if(w===')'||w===']'||w==='}'){if(dep===0){break;}dep--;}else if((w===';'||w===',')&&dep===0){break;}}end++;}
      if(nx.v==='='){u.defs.push({name:t.v,i:i,a:i+2,b:end,decl:decl,type:decl?pv.v:null,line:t.line});}else{u.cdefs.push({name:t.v,i:i,a:i+2,b:end,op:nx.v,line:t.line});}}
    if(t.v==='try'&&t.t==='id'){var T={i:i,line:t.line,res:null,body:null,catches:[],fin:null},j=i+1;
      if(toks[j]&&toks[j].v==='('){T.res=[j,m[j]];j=m[j]+1;}
      if(toks[j]&&toks[j].v==='{'){T.body=[j,m[j]];j=m[j]+1;}
      while(toks[j]&&toks[j].v==='catch'&&toks[j+1]&&toks[j+1].v==='('){var p=j+1,pe=m[p],types=[],nm=toks[pe-1].v;
        for(var x=p+1;x<pe-1;x++){if(toks[x].t==='id'&&(toks[x+1].v==='|'||x+1===pe-1)&&toks[x].v!=='final'){types.push(toks[x].v);}}
        var cb=pe+1;if(!toks[cb]||toks[cb].v!=='{'){break;}T.catches.push({i:j,line:toks[j].line,types:types,name:nm,body:[cb,m[cb]]});j=m[cb]+1;}
      if(toks[j]&&toks[j].v==='finally'&&toks[j+1]&&toks[j+1].v==='{'){T.fin=[j+1,m[j+1]];j=m[j+1]+1;}
      T.end=j;if(T.body){u.tries.push(T);}}
    if(t.t==='id'&&(t.v==='if'||t.v==='while'||t.v==='for'||t.v==='do'||t.v==='switch')){var C={kw:t.v,i:i,line:t.line,cond:null,body:null};
      if(t.v==='do'){if(nx&&nx.v==='{'){C.body=[i+1,m[i+1]];var w2=m[i+1]+1;if(toks[w2]&&toks[w2].v==='while'&&toks[w2+1]){C.cond=[w2+1,m[w2+1]];}}}
      else if(nx&&nx.v==='('){C.cond=[i+1,m[i+1]];var bb=m[i+1]+1;if(toks[bb]&&toks[bb].v==='{'){C.body=[bb,m[bb]];}else{var e2=bb;while(e2<b&&toks[e2].v!==';'){e2++;}C.body=[bb,e2];}}
      u.ctl.push(C);}
    if(t.t==='id'&&(t.v==='return'||t.v==='throw')){var e3=i+1,d3=0;while(e3<b){var w3=toks[e3].v;if(w3==='('||w3==='{'||w3==='['){d3++;}else if(w3===')'||w3==='}'||w3===']'){d3--;}else if(w3===';'&&d3<=0){break;}e3++;}
      (t.v==='return'?u.rets:u.throws_).push({i:i,a:i+1,b:e3,line:t.line});}}
  return u;}
function split(toks,a,b){var out=[],s=a,d=0;for(var k=a;k<b;k++){var v=toks[k].v;if(toks[k].t!=='op'){continue;}if(v==='('||v==='['||v==='{'){d++;}else if(v===')'||v===']'||v==='}'){d--;}else if(v===','&&d===0){out.push([s,k]);s=k+1;}}
  if(b>a){out.push([s,b]);}return out;}
/* ---------- Values: string folding over literals, +, locals, System.getenv, String.format and formatted ---------- */
/* A string value is {k:'s', parts:[{lit}|{env,dflt}|{v,fx}|{unk}]}; v is a name the method does not define (a
   parameter or field), fx the replace() calls applied to it; unk is code this reader cannot follow. */
function S(parts){return {k:'s',parts:parts};}
function U(text){return {k:'u',text:text};}
function text(u,a,b){if(b<=a){return '';}return u.src.slice(u.toks[a].s,u.toks[b-1].e);}
function lastDef(u,name,at){var d=null;u.defs.forEach(function(x){if(x.name===name&&x.i<at){d=x;}});return d;}
/* The value a local has at token at. Follows plain =, += and a reference to the variable inside its own right-hand side
   (sql = sql + ...). An assignment that runs only on some paths (in an if, else, loop, switch or catch the use is not
   in) is followed only for a null default, if (x == null) x = D; anything else is unknown, naming its line. */
function defAt(u,name,at){var d=null;u.defs.concat(u.cdefs).forEach(function(x){
    if(x.name!==name||x.i>=at||(at>=x.a&&at<x.b)){return;}
    if(x.decl&&!blockHas(u,x.i,at)){return;}
    if(!d||x.i>d.i){d=x;}});return d;}
/* Innermost { } around token i, as [open, close], or null. */
function block(u,i){for(var k=i-1;k>=0;k--){var v=u.toks[k];if(v.t!=='op'){continue;}if(v.v==='}'){k=u.m[k];continue;}if(v.v==='{'){return [k,u.m[k]];}}return null;}
function blockHas(u,i,at){var bl=block(u,i);return !bl||(at>bl[0]&&at<bl[1]);}
/* True when the statement that starts at token s is a branch or loop body without braces. */
function bare(u,s){var pv=u.toks[s-1];return !!pv&&(pv.v===')'||pv.v==='else'||pv.v==='->'||pv.v===':'||pv.v==='do');}
function resolve(u,name,at,dp){if(dp>12){return U(name);}
  var d=defAt(u,name,at);if(!d){return S([{v:name}]);}
  var r;
  if(!d.op){r=value(u,d.a,d.b,dp+1);}
  else if(d.op==='+='){var prev=resolve(u,name,d.i,dp+1),rhs=value(u,d.a,d.b,dp+1);r=prev.k==='n'&&rhs.k==='n'?U('number arithmetic'):S(asStr(prev).parts.concat(asStr(rhs).parts));}
  else{return U(text(u,d.i,d.b));}
  if(d.decl||(blockHas(u,d.i,at)&&!bare(u,d.i))){return r;}
  var f=nullDefault(u,d,name,r,at,dp);if(f){return f;}
  var unk=U(name+' as set on line '+d.line+' only on some paths (in an if, else, loop or catch)');unk.cond=true;unk.line=d.line;return unk;}
/* The single env part of a value, or null. */
function envOf(v){return v&&v.k==='s'&&v.parts.length===1&&'env' in v.parts[0]&&!v.parts[0].fx&&!v.parts[0].dflt?v.parts[0].env:null;}
/* Reads a condition X == null or X != null (either order, optional outer parens) in tokens [a, b): {x:[a,b], eq}. */
function nullCond(u,a,b){while(b-a>2&&u.toks[a].v==='('&&u.m[a]===b-1){a++;b--;}
  var d=0,op=-1;for(var k=a;k<b;k++){var v=u.toks[k].v;if(u.toks[k].t!=='op'){continue;}if(v==='('||v==='['||v==='{'){d++;}else if(v===')'||v===']'||v==='}'){d--;}else if(d===0&&(v==='=='||v==='!=')){if(op>=0){return null;}op=k;}else if(d===0&&(v==='&&'||v==='||'||v==='?'||v===':')){return null;}}
  if(op<0){return null;}var eq=u.toks[op].v==='==';
  if(op===b-2&&u.toks[b-1].v==='null'){return {x:[a,op],eq:eq};}
  if(op===a+1&&u.toks[a].v==='null'){return {x:[op+1,b],eq:eq};}
  return null;}
/* if (X == null) name = D;  or  if (X != null) name = X;  with no else, where X is one environment variable. */
function nullDefault(u,d,name,r,at,dp){var s=d.i,ifk=-1,body=null;
  if(bare(u,s)){var cp=u.toks[s-1];if(cp.v!==')'){return null;}var op=u.m[s-1];ifk=op-1;var e=s;while(e<u.toks.length&&u.toks[e].v!==';'){e++;}if(e!==d.b){return null;}body=[s,e];}
  else{var bl=block(u,s);if(!bl||!u.toks[bl[0]-1]||u.toks[bl[0]-1].v!==')'){return null;}ifk=u.m[bl[0]-1]-1;body=bl;}
  if(ifk<0||u.toks[ifk].v!=='if'||(u.toks[ifk-1]&&u.toks[ifk-1].v==='else')){return null;}
  if(u.toks[body[1]+1]&&u.toks[body[1]+1].v==='else'){return null;}
  if(!blockHas(u,ifk,at)||bare(u,ifk)){return null;}
  var c=nullCond(u,ifk+2,u.m[ifk+1]);if(!c){return null;}
  var x=envOf(value(u,c.x[0],c.x[1],dp+1));if(!x){return null;}
  var prev=resolve(u,name,ifk,dp+1);
  if(c.eq&&envOf(prev)===x){return S([{env:x,dflt:r}]);}
  if(!c.eq&&envOf(r)===x){return S([{env:x,dflt:prev}]);}
  return null;}
/* X != null ? X : D  and  X == null ? D : X, where X is one environment variable; any other ?: is unknown. */
function ternary(u,a,b,dp){var d=0,q=-1,c=-1,nest=0;
  for(var k=a;k<b;k++){var v=u.toks[k].v;if(u.toks[k].t!=='op'){continue;}
    if(v==='('||v==='['||v==='{'){d++;}else if(v===')'||v===']'||v==='}'){d--;}
    else if(d===0&&v==='?'){if(q<0){q=k;}else{nest++;}}else if(d===0&&v===':'&&q>=0){if(nest){nest--;}else{c=k;break;}}}
  if(q<0){return null;}if(c<0){return U(text(u,a,b));}
  var nc=nullCond(u,a,q);if(!nc){return U(text(u,a,b));}
  var x=envOf(value(u,nc.x[0],nc.x[1],dp+1)),tv=value(u,q+1,c,dp+1),fv=value(u,c+1,b,dp+1);
  if(x&&nc.eq&&envOf(fv)===x){return S([{env:x,dflt:tv}]);}
  if(x&&!nc.eq&&envOf(tv)===x){return S([{env:x,dflt:fv}]);}
  return U(text(u,a,b));}
function value(u,a,b,depth){depth=depth||0;if(depth>12||b<=a){return U(text(u,a,b));}
  var tn=ternary(u,a,b,depth);if(tn){return tn;}
  var p={k:a},r;try{r=expr(u,p,b,depth);}catch(e){return U(text(u,a,b));}
  return p.k===b?r:U(text(u,a,b));}
function asStr(x){if(x.k==='s'){return x;}if(x.k==='n'){return S([{lit:x.v}]);}if(x.k==='null'){return S([{lit:'null'}]);}var q={unk:x.text||'?'};if(x.cond){q.cond=true;q.line=x.line;}return S([q]);}
function expr(u,p,b,dp){var left=post(u,p,b,dp);
  while(p.k<b&&u.toks[p.k].v==='+'){p.k++;var right=post(u,p,b,dp);
    if(left.k==='n'&&right.k==='n'){left=U('number arithmetic');continue;}
    left=S(asStr(left).parts.concat(asStr(right).parts));}
  return left;}
function args(u,open,dp){var close=u.m[open];return {vals:split(u.toks,open+1,close).map(function(r){return value(u,r[0],r[1],dp+1);}),ranges:split(u.toks,open+1,close),close:close};}
function fmt(f,vals){if(f.k!=='s'||f.parts.some(function(x){return !('lit' in x);})){return U('format');}
  var s=f.parts.map(function(x){return x.lit;}).join(''),out=[],k=0,last=0,re=/%([sd])|%n|%%/g,mm;
  while((mm=re.exec(s))){out.push({lit:s.slice(last,mm.index)});last=re.lastIndex;
    if(mm[0]==='%n'){out.push({lit:'\n'});}else if(mm[0]==='%%'){out.push({lit:'%'});}else{var v=vals[k++];if(!v){return U('format');}out=out.concat(asStr(v).parts);}}
  out.push({lit:s.slice(last)});return S(out);}
function post(u,p,b,dp){var base=prim(u,p,b,dp);
  while(p.k<b&&u.toks[p.k].v==='.'){var nm=u.toks[p.k+1];if(!nm||nm.t!=='id'){throw 0;}
    if(u.toks[p.k+2]&&u.toks[p.k+2].v==='('){var A=args(u,p.k+2,dp);p.k=A.close+1;base=method(base,nm.v,A.vals);}
    else{p.k+=2;base=base.k==='cls'?{k:'cls',name:base.name+'.'+nm.v}:U('field');}}
  return base;}
function method(base,name,vals){
  if(base.k==='cls'){var c=base.name.replace(/^java\.lang\.|^java\.util\./,'');
    if(c==='System'&&name==='getenv'){if(!vals.length){return {k:'envmap'};}var e=vals[0];if(e.k==='s'&&e.parts.length===1&&'lit' in e.parts[0]){return S([{env:e.parts[0].lit}]);}return U('getenv');}
    if(c==='Objects'&&name==='requireNonNullElse'&&vals.length===2&&envOf(vals[0])){return S([{env:envOf(vals[0]),dflt:vals[1]}]);}
    if(c==='Objects'&&(name==='requireNonNull'||name==='requireNonNullElse')&&vals.length){return vals[0];}
    if(c==='Optional'&&name==='ofNullable'&&vals.length===1){return {k:'opt',v:vals[0]};}
    if((c==='Integer'||c==='Long'||c==='Short')&&/^(parseInt|parseLong|parseShort|valueOf|toString)$/.test(name)&&vals.length){return vals[0].k==='s'||vals[0].k==='n'?vals[0]:U('number');}
    if(c==='String'&&name==='valueOf'&&vals.length){return vals[0];}
    if(c==='String'&&name==='join'&&vals.length>1&&vals.every(function(x){return x.k==='s';})){var jp=[];vals.slice(1).forEach(function(x,k){if(k){jp=jp.concat(vals[0].parts);}jp=jp.concat(x.parts);});return S(jp);}
    if(c==='String'&&name==='format'&&vals.length){return fmt(vals[0],vals.slice(1));}
    return U(c+'.'+name);}
  if(base.k==='opt'&&name==='orElse'&&vals.length===1){return envOf(base.v)?S([{env:envOf(base.v),dflt:vals[0]}]):(base.v.k==='s'?base.v:U('Optional'));}
  if(base.k==='envmap'&&(name==='get'||name==='getOrDefault')&&vals.length){var e2=vals[0];if(e2.k==='s'&&e2.parts.length===1&&'lit' in e2.parts[0]){return S([{env:e2.parts[0].lit,dflt:vals[1]}]);}return U('getenv');}
  if(base.k==='s'){if(name==='formatted'){return fmt(base,vals);}
    if(name==='trim'||name==='strip'||name==='toString'||name==='intern'){return base;}
    if((name==='replace'||name==='replaceAll')&&vals.length===2&&vals.every(function(x){return x.k==='s'&&x.parts.every(function(y){return 'lit' in y;});})){
      var from=vals[0].parts.map(function(y){return y.lit;}).join(''),to=vals[1].parts.map(function(y){return y.lit;}).join('');
      return S(base.parts.map(function(x){if('lit' in x){return {lit:x.lit.split(from).join(to)};}if('v' in x||'env' in x){var c2={};Object.keys(x).forEach(function(k){c2[k]=x[k];});c2.fx=(x.fx||[]).concat([[from,to]]);return c2;}return x;}));}}
  return U('.'+name+'()');}
function prim(u,p,b,dp){var t=u.toks[p.k];if(!t){throw 0;}
  if(t.t==='str'){p.k++;return S([{lit:t.v}]);}
  if(t.t==='num'){p.k++;return {k:'n',v:t.v.replace(/[lL_]/g,'')};}
  if(t.t==='chr'){p.k++;return S([{lit:t.v}]);}
  if(t.v==='('){var close=u.m[p.k],nx=u.toks[p.k+1];
    if(nx&&nx.t==='id'&&close===p.k+2&&/^[A-Z]/.test(nx.v)&&u.toks[close+1]&&u.toks[close+1].v!=='+'){p.k=close+1;return post(u,p,b,dp);}
    var inner=value(u,p.k+1,close,dp+1);p.k=close+1;return inner;}
  if(t.v==='new'){var q=p.k+1;while(q<b&&u.toks[q].v!=='('){q++;}if(q>=b){throw 0;}var cl=u.m[q];p.k=cl+1;if(u.toks[p.k]&&u.toks[p.k].v==='{'){p.k=u.m[p.k]+1;}return U(text(u,t.i||0,0)||'new');}
  if(t.t==='id'){
    if(t.v==='null'){p.k++;return {k:'null'};}
    if(t.v==='true'||t.v==='false'){p.k++;return U(t.v);}
    if(t.v==='this'&&u.toks[p.k+1]&&u.toks[p.k+1].v==='.'){p.k+=2;return prim(u,p,b,dp);}
    if(u.toks[p.k+1]&&u.toks[p.k+1].v==='('){var nm=t.v,A=args(u,p.k+1,dp);p.k=A.close+1;
      if(nm==='getenv'){return method({k:'cls',name:'System'},'getenv',A.vals);}
      if(nm==='requireNonNull'||nm==='format'){return method({k:'cls',name:nm==='format'?'String':'Objects'},nm,A.vals);}
      return U(nm+'()');}
    if(/^[A-Z]/.test(t.v)&&u.toks[p.k+1]&&u.toks[p.k+1].v==='.'){var nm2=t.v;p.k++;
      while(u.toks[p.k]&&u.toks[p.k].v==='.'&&u.toks[p.k+1]&&u.toks[p.k+1].t==='id'&&u.toks[p.k+2]&&u.toks[p.k+2].v==='.'&&/^[a-z]/.test(nm2)){nm2+='.'+u.toks[p.k+1].v;p.k+=2;}
      return {k:'cls',name:nm2};}
    if(/^[a-z]/.test(t.v)&&u.toks[p.k+1]&&u.toks[p.k+1].v==='.'&&u.toks[p.k+2]&&u.toks[p.k+2].t==='id'&&/^(java|javax)$/.test(t.v)){
      var q2=p.k,nm3='';while(u.toks[q2]&&u.toks[q2].t==='id'&&u.toks[q2+1]&&u.toks[q2+1].v==='.'&&/^[a-z]/.test(u.toks[q2].v)){q2+=2;}
      nm3=u.toks[q2].v;p.k=q2+1;return {k:'cls',name:nm3};}
    var at=p.k;p.k++;return resolve(u,t.v,at,dp);}
  throw 0;}
/* Render a string value: env maps environment names to values; vars maps parameter names to values. */
function render(x,env,vars){x=asStr(x);env=env||{};vars=vars||{};
  return x.parts.map(function(q){var s;
    if('lit' in q){return q.lit;}
    if('env' in q){s=Object.prototype.hasOwnProperty.call(env,q.env)?env[q.env]:(q.dflt?render(q.dflt,env,vars):'null');}
    else if('v' in q){s=Object.prototype.hasOwnProperty.call(vars,q.v)?vars[q.v]:'«'+q.v+'»';}
    else{return '«?»';}
    (q.fx||[]).forEach(function(f){s=String(s).split(f[0]).join(f[1]);});return String(s);}).join('');}
function info(x){x=asStr(x);var r={vars:[],envs:[],unk:[],condLine:0,escaped:false,lit:true};
  x.parts.forEach(function(q){if('v' in q){r.vars.push(q.v);r.lit=false;if(q.fx&&q.fx.length){r.escaped=true;}}else if('env' in q){r.envs.push(q.env);r.lit=false;}else if('unk' in q){r.unk.push(q.unk);r.lit=false;if(q.cond&&!r.condLine){r.condLine=q.line;}}});return r;}
/* ---------- Unit helpers ---------- */
function calls(u,name,recv){return u.calls.filter(function(c){return c.name===name&&(recv===undefined||c.recv===recv);});}
/* The variable that holds the result of a call named fn, e.g. role(u,'prepareStatement') is the statement variable. */
function roles(u,fn){var out=[];u.defs.forEach(function(d){if(u.calls.some(function(c){return c.name===fn&&c.i>=d.a&&c.i<d.b;})){out.push(d.name);}});return out;}
function inside(i,r){return !!r&&i>r[0]&&i<r[1];}
function tryOf(u,i){var best=null;u.tries.forEach(function(T){if(inside(i,T.body)&&(!best||T.body[0]>best.body[0])){best=T;}});return best;}
function handlerOf(u,i){var best=null;u.tries.forEach(function(T){T.catches.forEach(function(c){if(inside(i,c.body)&&(!best||c.body[0]>best[0])){best=c.body;}});});return best;}
function finOf(u,i){var best=null;u.tries.forEach(function(T){if(inside(i,T.fin)&&(!best||T.fin[0]>best[0])){best=T.fin;}});return best;}
function argText(u,r){return text(u,r[0],r[1]);}
function argInt(u,r){var t=u.toks[r[0]];if(r[1]-r[0]===1&&t.t==='num'&&/^\d+$/.test(t.v)){return +t.v;}var v=value(u,r[0],r[1]);return v.k==='n'&&/^\d+$/.test(v.v)?+v.v:null;}
function argName(u,r){return r[1]-r[0]===1&&u.toks[r[0]].t==='id'?u.toks[r[0]].v:(r[1]-r[0]===3&&u.toks[r[0]].v==='this'?u.toks[r[0]+2].v:null);}
function line(u,i){return u.toks[i]?u.toks[i].line:1;}
function sql(s){return String(s).replace(/\s+/g,' ').trim().replace(/\s*;\s*$/,'').replace(/\s*([=(),<>+*-])\s*/g,'$1').toLowerCase();}
/* Count ? placeholders outside quotes in SQL text, as pgJDBC does when it parses the statement. */
function marks(s){var n=0,q=false;for(var i=0;i<s.length;i++){var c=s[i];if(c==="'"){q=!q;}else if(c==='?'&&!q){n++;}}return n;}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* ---------- lesson-editor@3 adapter ---------- */
var READ_FAIL='This practice editor could not read this code. That is a limit of this editor, not necessarily a mistake: check the line named here, or write it closer to the shape in the reading column.';
function adapter(cfg){return {id:'jdbc-practice',version:'1',language:cfg.language||'Java or PostgreSQL',
  kindLabels:{error:'Error',limit:'Not in this practice editor',hint:'Hint'},
  check:function(src){var u;
    try{u=(cfg.reader||read)(src,cfg);}
    catch(e){if(e instanceof Limit){return {problems:[{line:e.line||1,col:1,kind:'limit',msg:e.msg}],program:null};}return {problems:[{line:1,col:1,kind:'limit',msg:READ_FAIL}],program:null};}
    var lim=[];try{lim=cfg.limits?(cfg.limits(u,API)||[]):[];}catch(e2){lim=[{line:1,msg:READ_FAIL}];}
    return {problems:lim.map(function(p){return {line:p.line||1,col:1,kind:'limit',msg:p.msg};}),program:lim.length?null:u};},
  notRun:function(problems){return {status:'limit',lines:['Not run: '+problems.length+' item'+(problems.length===1?'':'s')+' under Problems this practice editor cannot read yet.'],summary:'Not run. '+problems.length+' problem'+(problems.length===1?'':'s')+' still open.'};},
  run:function(u){var r;try{r=cfg.check(u,API)||{};}
    catch(e){return {status:'limit',lines:['Not run: this practice editor could not follow this code. That is a limit of this editor, not necessarily a mistake.'],summary:'Not run.'};}
    if(r.limit){return {status:'limit',lines:['Not run: '+r.limit],summary:'Not run.',notes:[r.limit]};}
    var miss=(cfg.goals||[]).filter(function(g){return !(r.done&&r.done[g]);}).length;
    return {status:'ran',lines:(r.out||[]).concat(r.findings&&r.findings.length?[''].concat(r.findings):[]),done:r.done||{},notes:r.notes||[],near:!!r.near,
      summary:'Simulated run finished'+(miss?', '+miss+' check'+(miss===1?'':'s')+' still open':', every check met')+'. See Output.'};}};}
var API={Limit:Limit,lex:lex,read:read,value:value,render:render,info:info,text:text,calls:calls,roles:roles,inside:inside,tryOf:tryOf,handlerOf:handlerOf,finOf:finOf,
  argText:argText,argInt:argInt,argName:argName,line:line,sql:sql,marks:marks,esc:esc,lastDef:lastDef,adapter:adapter};
return API;
})();
