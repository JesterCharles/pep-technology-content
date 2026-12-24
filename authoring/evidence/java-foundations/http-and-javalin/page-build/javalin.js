
/* Javalin practice interpreter: a bounded parser for one Javalin.create(...) block and a simulated request runner.
   It runs only the forms listed in each editor's scope note; anything else is reported, never guessed. */
var JV=(function(){
function Problem(kind,msg,pos){this.kind=kind;this.msg=msg;this.pos=pos;}
function lex(src){var t=[],re=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|@[A-Za-z_$][\w$]*|[A-Za-z_$][\w$]*|\d+|\x22(?:[^\x22\\\n]|\\.)*\x22|.)/g,m;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],p:m.index});}return t;}
var CTX_KNOWN=['body','bodyAsBytes','bodyStreamAsClass','bodyValidator','formParam','formParams','pathParamMap','pathParamAsClass','queryParamAsClass','queryParams','header','headers','html','redirect','future','attribute','cookie','method','path','url','ip','contentType','statusCode','req','res','endpoint','async','render','jsonStream','writeJsonStream','uploadedFile','host','port','sessionAttribute'];
var VERBS=['get','post','put','delete'],VERBS_OTHER=['patch','head','options','query','before','after','beforeMatched','afterMatched','error','ws','sse','addHttpHandler','apiBuilder','wsException'];
function parse(src,env){var Tk=lex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function at(){return Tk[i]?Tk[i].p:src.length;}
  function eat(v){if(pk()===v){i++;return;}throw new Problem('error',"error: '"+v+"' expected",at());}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw new Problem('error','error: <identifier> expected',at());i++;return v;}
  function str(){var v=pk();if(v.charAt(0)!=='"')throw new Problem('error','error: a string in double quotes is expected here',at());i++;return JSON.parse(v);}
  /* expressions: literals, names and call chains on ctx, books, Map, e */
  function args(){var a=[];eat('(');if(pk()!==')'){a.push(expr());while(pk()===','){i++;a.push(expr());}}eat(')');return a;}
  function primary(){var p0=at(),v=pk();
    if(v.charAt(0)==='"'){i++;return {k:'lit',v:JSON.parse(v),p:p0};}
    if(/^\d+$/.test(v)){i++;return {k:'lit',v:Number(v),p:p0};}
    if(v==='('){i++;var inner=expr();eat(')');inner.par=true;return inner;}
    if(v==='new')throw new Problem('limit','not supported in this practice editor: new objects inside a handler',p0);
    if(/^[A-Z]/.test(v)&&pk(1)==='.'&&pk(2)==='class'){i+=3;return {k:'class',v:v,p:p0};}
    if(v==='Map'&&pk(1)==='.'&&pk(2)==='of'){i+=3;return {k:'map',a:args(),p:p0};}
    if(/^[A-Za-z_$][\w$]*$/.test(v)){i++;return {k:'name',v:v,p:p0};}
    throw new Problem('error','error: illegal start of expression',p0);}
  /* a chain of calls, or several joined with + (String concatenation) */
  function expr(){var e=term();while(pk()==='+'&&pk(1)!=='+'&&pk(1)!=='='){var pp=at();i++;e={k:'cat',l:e,r:term(),p:pp};}return e;}
  function term(){var e=primary();
    while(pk()==='.'){i++;var p0=at(),m=ident();if(pk()==='(')e={k:'call',o:e,m:m,a:args(),p:p0};else throw new Problem('limit','not supported in this practice editor: field access .'+m,p0);}
    if(/^[-+*\/%?<>&|!=^]$/.test(pk())&&!(pk()==='+'&&pk(1)!=='+'&&pk(1)!=='='))throw new Problem('limit','not supported in this practice editor: operators such as '+pk(),at());
    return e;}
  function stmt(){var p0=at();
    if(pk()==='return'){i++;if(pk()===';'){i++;return {k:'return',p:p0};}throw new Problem('error','error: incompatible types: unexpected return value (a handler returns nothing)',p0);}
    if(pk()==='throw'||pk()==='if'||pk()==='for'||pk()==='while'||pk()==='try')throw new Problem('limit','not supported in this practice editor: '+pk()+' statements',p0);
    if(pk()==='final')i++;
    if(/^[A-Za-z_$][\w$]*$/.test(pk())&&(pk(1)==='<'||(pk(1)==='['&&pk(2)===']')))throw new Problem('limit','not supported in this practice editor: generic or array types for local variables; use var or a plain type such as Book',at());
    if(/^[A-Za-z_$][\w$]*$/.test(pk())&&/^[A-Za-z_$][\w$]*$/.test(pk(1))&&pk(2)!=='=')throw new Problem('limit','not supported in this practice editor: a local variable declared without = and a value',at());
    if(/^[A-Za-z_$][\w$]*$/.test(pk())&&/^[A-Za-z_$][\w$]*$/.test(pk(1))&&pk(2)==='='){var type=ident(),name=ident();i++;var e=expr();eat(';');return {k:'let',type:type,name:name,e:e,p:p0};}
    var x=expr();eat(';');if(x.k!=='call'||x.par)throw new Problem('error','error: not a statement',p0);return {k:'expr',e:x,p:p0};}
  function block(){eat('{');var b=[];while(pk()!=='}'){if(!pk())throw new Problem('error',"error: reached end of file while parsing: '}' expected",at());b.push(stmt());}eat('}');return b;}
  function lambdaBody(){if(pk()==='{')return block();var p0=at(),e=expr();if(e.k!=='call'||e.par)throw new Problem('error','error: bad return type in lambda expression: a handler returns nothing, so its body must be a call or a { block }',p0);return [{k:'expr',e:e,p:p0,bodyExpr:true}];}
  /* handlers: a lambda, an anonymous Handler class, or a method reference */
  /* explicitly typed lambda parameters: ( [final] Type name, ... ) -> ; returns null without consuming when the shape differs */
  function typed(){var j=i+1,ps=[];if(pk()!=='(')return null;
    for(;;){var t=Tk[j]&&Tk[j].v;if(t==='final'){j++;t=Tk[j]&&Tk[j].v;}var n=Tk[j+1]&&Tk[j+1].v;
      if(!/^[A-Za-z_$][\w$]*$/.test(t||'')||!/^[A-Za-z_$][\w$]*$/.test(n||''))return null;ps.push({t:t,n:n,p:Tk[j].p});j+=2;
      var d=Tk[j]&&Tk[j].v;if(d===','){j++;continue;}if(d===')'&&Tk[j+1]&&Tk[j+1].v==='->'){i=j+2;return ps;}return null;}}
  function handler(){var p0=at();if((pk()===cfg&&pk(1)==='->')||(pk()==='('&&pk(1)===cfg))throw new Problem('error','error: variable '+cfg+' is already defined; give the handler parameter another name, such as ctx',p0);
    if(pk()==='new'){i++;var t=ident();if(t!=='Handler')throw new Problem('limit','not supported in this practice editor: new '+t+'(...) as a handler',p0);eat('(');eat(')');eat('{');
      var ann=false;if(pk()==='@Override'){i++;ann=true;}
      if(pk()!=='public')throw new Problem('error','error: handle(Context) in an anonymous Handler must be public',at());i++;
      eat('void');var mn=ident();if(mn!=='handle')throw new Problem('error','error: <anonymous Handler> is not abstract and does not override abstract method handle(Context) in Handler',p0);
      eat('(');var ct=ident();if(ct!=='Context')throw new Problem('error','error: handle must take a Context parameter',at());var pn=ident();eat(')');var b=block();eat('}');
      return {form:'anon',param:pn,body:b,p:p0,override:ann};}
    if(/^[A-Za-z_$][\w$]*$/.test(pk())&&pk(1)==='::'){var cls=ident();i++;var mm=ident();return {form:'ref',cls:cls,m:mm,p:p0};}
    if(pk()==='('&&pk(2)===')'&&pk(3)==='->'){i++;var p1=ident();i++;i++;return {form:'lambda',param:p1,body:lambdaBody(),p:p0,parens:true};}
    if(/^[A-Za-z_$][\w$]*$/.test(pk())&&pk(1)==='->'){var p2=ident();i++;return {form:'lambda',param:p2,body:lambdaBody(),p:p0};}
    if((pk()==='('&&pk(1)===')'&&pk(2)==='->')||(pk()==='('&&pk(2)===','&&pk(4)===')'&&pk(5)==='->'))throw new Problem('error','error: incompatible types: incompatible parameter types in lambda expression. Javalin hands the handler one Context, so the lambda needs one parameter before the arrow, such as ctx -> { ... }',p0);
    var tp=typed();if(tp){if(tp.length!==1)throw new Problem('error','error: incompatible types: a Handler lambda takes exactly one parameter, the Context',p0);
      if(tp[0].t!=='Context')throw new Problem('limit','not supported in this practice editor: a handler parameter typed '+tp[0].t+'; write (Context ctx) or ctx',tp[0].p);
      if(tp[0].n===cfg)throw new Problem('error','error: variable '+cfg+' is already defined; give the handler parameter another name, such as ctx',p0);
      return {form:'lambda',param:tp[0].n,body:lambdaBody(),p:p0,parens:true};}
    throw new Problem('limit','not supported in this practice editor: this handler form; write a lambda such as ctx -> { ... }',p0);}
  function exHandler(){var p0=at();
    if(pk()==='('&&/^[A-Za-z_$][\w$]*$/.test(pk(1))&&pk(2)===')'&&pk(3)==='->')throw new Problem('error','error: incompatible types: incompatible parameter types in lambda expression. An exception handler takes two parameters, the exception and the Context, such as (e, ctx) -> { ... }',p0);
    if(pk()==='('&&/^[a-z_$][\w$]*$/.test(pk(1))&&pk(2)===','&&/^[a-z_$][\w$]*$/.test(pk(3))&&pk(4)===')'&&pk(5)==='->'){i++;var e=ident();i++;var c=ident();i+=2;return {form:'lambda',eparam:e,param:c,body:lambdaBody(),p:p0};}
    if((pk()==='('&&pk(1)===')'&&pk(2)==='->')||(/^[A-Za-z_$][\w$]*$/.test(pk())&&pk(1)==='->'))throw new Problem('error','error: incompatible types: incompatible parameter types in lambda expression. An exception handler takes two parameters, the exception and the Context, such as (e, ctx) -> { ... }',p0);
    if(pk()==='new')throw new Problem('limit','not supported in this practice editor: an anonymous ExceptionHandler; write a lambda (e, ctx) -> { ... }',p0);
    var tp=typed();if(tp){if(tp.length!==2)throw new Problem('error','error: incompatible types: an exception handler lambda takes exactly two parameters, the exception and the Context',p0);
      if(tp[1].t!=='Context')throw new Problem('limit','not supported in this practice editor: a second parameter typed '+tp[1].t+'; write Context ctx',tp[1].p);
      return {form:'lambda',eparam:tp[0].n,etype:tp[0].t,etp:tp[0].p,param:tp[1].n,body:lambdaBody(),p:p0};}
    throw new Problem('limit','not supported in this practice editor: this exception handler form; write a lambda such as (e, ctx) -> { ... }',p0);}
  /* the program */
  if(!Tk.length)throw new Problem('error','error: the editor is empty',0);
  if(pk()==='var'||pk()==='Javalin'){if(pk(1)!=='.'){i++;ident();eat('=');}}
  if(pk()!=='Javalin'||pk(1)!=='.'||pk(2)!=='create')throw new Problem('limit','not supported in this practice editor: keep the Javalin.create(config -> { ... }) block',at());
  i+=3;eat('(');var cfg=ident();eat('->');eat('{');var routes=[],mappers=[];
  function end(){if(pk()==='.')throw new Problem('limit','not supported in this practice editor: chained route calls; write one '+cfg+'.routes statement per route',at());eat(';');}
  while(pk()!=='}'){if(!pk())throw new Problem('error',"error: reached end of file while parsing: '}' expected",at());var p0=at();
    if(pk()!==cfg||pk(1)!=='.'||pk(2)!=='routes'||pk(3)!=='.')throw new Problem('limit','not supported in this practice editor: inside the config block, write only '+cfg+'.routes.get/post/put/delete(...) or '+cfg+'.routes.exception(...) statements',p0);
    i+=4;var vp=at(),verb=ident();
    if(verb==='exception'){eat('(');var cl=primary();if(cl.k!=='class')throw new Problem('error','error: the first argument must be an exception class, such as SomeException.class',cl.p);eat(',');var h=exHandler();if(h.etype&&h.etype!==cl.v)throw new Problem('limit','not supported in this practice editor: an exception parameter typed '+h.etype+' for '+cl.v+'.class; use '+cl.v+' or leave the type out',h.etp);eat(')');end();mappers.push({cls:cl.v,h:h,p:p0});continue;}
    if(VERBS.indexOf(verb)<0){if(VERBS_OTHER.indexOf(verb)>=0)throw new Problem('limit','not supported in this practice editor: routes.'+verb+'(...)',vp);throw new Problem('error','error: cannot find symbol: method '+verb+' in the routes config',vp);}
    eat('(');var pth=str();if(pth.charAt(0)!=='/')throw new Problem('limit','not supported in this practice editor: paths must start with /',p0);eat(',');var hh=handler();eat(')');end();routes.push({verb:verb,path:pth,h:hh,p:p0});}
  eat('}');eat(')');
  if(pk()!=='.'||pk(1)!=='start')throw new Problem('error','error: keep .start(7070) after the create block',at());i+=2;eat('(');if(pk()!=='7070')throw new Problem('limit','not supported in this practice editor: this practice server always starts on port 7070',at());i++;eat(')');eat(';');
  if(i<Tk.length)throw new Problem('limit','not supported in this practice editor: write nothing after the create block',at());
  var seen={};routes.forEach(function(r){var key=r.verb+' '+r.path.replace(/\{[^}]*\}/g,'{}');if(seen[key])throw new Problem('limit','not supported in this practice editor: two routes with the same method and path; register each route once',r.p);seen[key]=1;});
  if(env&&env.check)env.check(routes,mappers);
  return {routes:routes,mappers:mappers};}

/* simulation */
var STATUS={200:'OK',201:'Created',204:'No Content',400:'Bad Request',404:'Not Found',500:'Internal Server Error'};
function Thrown(cls,msg){this.cls=cls;this.msg=msg;}
function toJson(v){return JSON.stringify(v);}
function match(path,req){var a=path.split('/'),b=req.split('?')[0].split('/'),pp={};if(a.length!==b.length)return null;
  for(var k=0;k<a.length;k++){var m=/^\{(\w+)\}$/.exec(a[k]);if(m)pp[m[1]]=decodeURIComponent(b[k]);else if(a[k]!==b[k])return null;}return pp;}
function makeRunner(world){
  function evalE(e,sc,res,pos){
    if(e.k==='lit')return e.v;
    if(e.k==='cat'){var cl=evalE(e.l,sc,res),cr=evalE(e.r,sc,res);if(typeof cl==='number'&&typeof cr==='number')return cl+cr;
      if(typeof cl!=='string'&&typeof cr!=='string')throw new Problem('error','error: bad operand types for binary operator +',e.p);
      [cl,cr].forEach(function(v){if(v===undefined||(v&&typeof v==='object'))throw new Problem('limit','not supported in this practice editor: + with a value other than a string or a number',e.p);});return String(cl)+String(cr);}
    if(e.k==='class')throw new Problem('error','error: '+e.v+'.class can only be passed to bodyAsClass or routes.exception',e.p);
    if(e.k==='map'){if(e.a.length%2)throw new Problem('error','error: Map.of needs key and value pairs',e.p);var o={};for(var k=0;k<e.a.length;k+=2){var key=evalE(e.a[k],sc,res);if(typeof key!=='string')throw new Problem('error','error: use string keys in Map.of here',e.a[k].p);o[key]=evalE(e.a[k+1],sc,res);}return o;}
    if(e.k==='name'){if(Object.prototype.hasOwnProperty.call(sc,e.v))return sc[e.v];if(world.names&&Object.prototype.hasOwnProperty.call(world.names,e.v))return world.names[e.v];throw new Problem('error','error: cannot find symbol: variable '+e.v,e.p);}
    if(e.k==='call'){var o2=e.o;
      if(o2.k==='name'&&o2.v===sc.$ctx&&!Object.prototype.hasOwnProperty.call(sc,'$shadow'))return ctxCall(e,sc,res);
      if(o2.k==='call'&&isCtxChain(o2,sc)){evalE(o2,sc,res);return ctxCall(e,sc,res);}
      if(o2.k==='name'&&o2.v===sc.$e){if(e.m==='getMessage'&&!e.a.length)return sc[o2.v].msg;throw new Problem('limit','not supported in this practice editor: '+o2.v+'.'+e.m+'(...)',e.p);}
      if(o2.k==='name'&&world.objects&&world.objects[o2.v]){var obj=world.objects[o2.v],fn=obj[e.m];if(!fn)throw new Problem('error','error: cannot find symbol: method '+e.m+' in '+o2.v,e.p);var av=e.a.map(function(x){return evalE(x,sc,res);});return fn(av,e,res);}
      throw new Problem('limit','not supported in this practice editor: calls on '+(o2.k==='name'?o2.v:'that value'),e.p);}
    throw new Problem('error','error: illegal expression',e.p);}
  function isCtxChain(e,sc){while(e.k==='call')e=e.o;return e.k==='name'&&e.v===sc.$ctx;}
  function ctxCall(e,sc,res){var m=e.m,a=e.a;
    if(m==='pathParam'){var n=evalE(a[0],sc,res);if(!Object.prototype.hasOwnProperty.call(res.pp,n))throw new Thrown('IllegalArgumentException','\''+n+'\' is not a path parameter of this route');return res.pp[n];}
    if(m==='queryParam'){var q=evalE(a[0],sc,res),qs=(res.req.split('?')[1]||'').split('&'),v=null;qs.forEach(function(x){var kv=x.split('=');if(kv[0]===q&&v===null)v=decodeURIComponent(kv[1]||'');});return v;}
    if(m==='bodyAsClass'){if(a.length!==1||a[0].k!=='class')throw new Problem('error','error: bodyAsClass needs a class, such as Book.class',e.p);if(a[0].v!=='Book')throw new Problem('error','error: cannot find symbol: class '+a[0].v,a[0].p);var b=JSON.parse(res.body||'{}');return {$type:'Book',id:typeof b.id==='number'?b.id:0,title:b.title===undefined?null:b.title,year:typeof b.year==='number'?b.year:0};}
    if(m==='status'){var s=evalE(a[0],sc,res);if(typeof s!=='number')throw new Problem('error','error: incompatible types: String cannot be converted to int',e.p);res.status=s;return sc[sc.$ctx];}
    if(m==='json'){res.body_out=toJson(strip(evalE(a[0],sc,res)));res.type='application/json';return sc[sc.$ctx];}
    if(m==='result'){var r=evalE(a[0],sc,res);if(typeof r!=='string')throw new Problem('limit','not supported in this practice editor: result(...) with a non-string value',e.p);res.body_out=r;res.type='text/plain';return sc[sc.$ctx];}
    if(CTX_KNOWN.indexOf(m)>=0)throw new Problem('limit','not supported in this practice editor: ctx.'+m+'(...)',e.p);
    throw new Problem('error','error: cannot find symbol: method '+m+' in Context',e.p);}
  function strip(v){if(v&&typeof v==='object'){if(Array.isArray(v))return v.map(strip);var o={};Object.keys(v).forEach(function(k){if(k!=='$type')o[k]=strip(v[k]);});return o;}return v;}
  function runBody(h,sc,res){for(var k=0;k<h.body.length;k++){var s=h.body[k];
      if(s.k==='return')return;
      if(s.k==='let'){if(Object.prototype.hasOwnProperty.call(sc,s.name)||s.name===sc.$ctx)throw new Problem('error','error: variable '+s.name+' is already defined',s.p);var v=evalE(s.e,sc,res);
        if(s.type!=='var'&&!(s.type==='Book'&&v&&v.$type==='Book')&&!(s.type==='String'&&typeof v==='string')&&!(s.type==='int'&&typeof v==='number')){
          if(s.type!=='Book'&&s.type!=='String'&&s.type!=='int')throw new Problem('limit','not supported in this practice editor: local variables of type '+s.type+'; use var, Book, String or int',s.p);
          throw new Problem('error','error: incompatible types: the value cannot be stored in a '+s.type+' variable',s.p);}sc[s.name]=v;}
      else evalE(s.e,sc,res);}}
  return function(prog,req){var parts=req.split(' '),method=parts[0].toLowerCase(),url=parts[1],res={req:url,body:parts.slice(2).join(' '),status:200,body_out:'',type:null,pp:{}},hit=null;
    for(var k=0;k<prog.routes.length;k++){var r=prog.routes[k],pp=r.verb===method?match(r.path,url):null;if(pp){hit=r;res.pp=pp;break;}}
    if(!hit){res.status=404;res.body_out='Endpoint '+parts[0]+' '+url.split('?')[0]+' not found';res.type='text/plain';res.note='no registered route matches, so Javalin answers with its default not-found text';return res;}
    res.route=hit;
    try{if(hit.h.form==='ref'){var f=world.refs&&world.refs[hit.h.cls+'.'+hit.h.m];if(!f)throw new Problem('error','error: invalid method reference: cannot find symbol '+hit.h.m+' in '+hit.h.cls,hit.h.p);f(res);}
      else{var sc={$ctx:hit.h.param};sc[hit.h.param]={$type:'Context'};runBody(hit.h,sc,res);}}
    catch(x){if(!(x instanceof Thrown))throw x;res.thrown=x;res.status=200;res.body_out='';res.type=null;
      var best=null;prog.mappers.forEach(function(mp){var d=world.exceptionDepth(x.cls,mp.cls);if(d>=0&&(!best||d<best.d))best={d:d,mp:mp};});
      if(!best){res.status=500;res.body_out='Server Error';res.type='text/plain';res.note='no exception handler matches '+x.cls+', so Javalin answers 500';}
      else{res.mapper=best.mp;var sc2={$ctx:best.mp.h.param,$e:best.mp.h.eparam};sc2[best.mp.h.param]={$type:'Context'};sc2[best.mp.h.eparam]=x;
        try{runBody(best.mp.h,sc2,res);}catch(y){if(!(y instanceof Thrown))throw y;res.status=500;res.body_out='Server Error';res.type='text/plain';res.note='the exception handler itself threw '+y.cls+', so Javalin answers 500';}}}
    return res;};}
function show(req,res){var lines=[req.split(' ').slice(0,2).join(' ')+(req.split(' ').length>2?'  body '+req.split(' ').slice(2).join(' '):''),'  -> '+res.status+' '+(STATUS[res.status]||'')+(res.type?'  ('+res.type+')':'')];
  if(res.body_out)lines.push('  '+res.body_out);if(res.note)lines.push('  note: '+res.note);return lines.join('\n');}
return {Problem:Problem,Thrown:Thrown,parse:parse,makeRunner:makeRunner,show:show,STATUS:STATUS};
})();
