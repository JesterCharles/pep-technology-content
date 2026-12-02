/* lesson-editor receipt adapter, version 1. A bounded evaluator for one supplied exercise, receipt.py:
   prices = [40, 4, 12, 12, 30]; recent = a slice of prices; doubled = a list comprehension over recent; then a for
   loop whose indented body prints. It reuses the comprehension adapter's tokenizer and comprehension parser, reads
   slices with whole-number parts, and print(...) of the loop name with + - * // %. Anything else is a lesson limit,
   never a claim that the Python is invalid; Error is used only where CPython certainly rejects the file. Valid code
   outside the model is reported as "This simulator doesn't cover ... — try ...", and its indented block is skipped
   whole, so an unmodelled block header never turns its body into a false IndentationError. */
var LESSON_EDITOR_RECEIPT=(function(){
var C=LESSON_EDITOR_COMPREHENSION,PRICES=[40,4,12,12,30],NAMES=['prices','recent','doubled'];
function problem(line,col,kind,msg){return {line:line,col:col||1,kind:kind,msg:msg};}
function nc(what,tryThis){return 'This simulator doesn’t cover '+what+' — try '+tryThis+'.';}
function Lim(msg){this.msg=msg;}
function pyList(a){return '['+a.join(', ')+']';}
/* Python slice semantics for a list of length n */
function slice(list,a,b,c){var n=list.length,st=c===''?1:+c;if(st===0){throw {py:'ValueError: slice step cannot be zero'};}
  var lo=st>0?0:-1,hi=st>0?n:n-1;function fix(v,dflt){if(v===''){return dflt;}v=+v;return v<0?Math.max(v+n,lo):Math.min(v,hi);}
  var s=fix(a,st<0?hi:lo),e=fix(b,st<0?lo:hi),r=[];for(var i=s;st>0?i<e:i>e;i+=st){r.push(list[i]);}return r;}
function floordiv(a,b){if(b===0){throw {py:'ZeroDivisionError: division by zero'};}return Math.floor(a/b);}
function mod(a,b){if(b===0){throw {py:'ZeroDivisionError: division by zero'};}var r=a%b;return (r!==0&&(r<0)!==(b<0))?r+b:r;}
function ev(n,x){if(n.num!==undefined){return n.num;}if(n.name){return x;}
  var a=ev(n.a,x);if(n.op==='u-'){return -a;}if(n.op==='u+'){return a;}var b=ev(n.b,x);
  switch(n.op){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '//':return floordiv(a,b);case '%':return mod(a,b);
    case '==':return a===b;case '!=':return a!==b;case '<':return a<b;case '<=':return a<=b;case '>':return a>b;case '>=':return a>=b;}}
/* print( expr ) where expr uses one name, whole numbers, + - * // % and parentheses */
function parsePrintArg(text,allowed){var ts=C.tokens(text),i=0;
  var plain='print('+allowed[0]+')';
  ts.forEach(function(t){if(t.t==='bad'){throw new Lim(nc(/["']/.test(t.v)?'strings inside print(...)':'the character '+t.v+' inside print(...)',plain));}});
  function peek(){return ts[i]||{t:'end',v:''};}function is(v){var p=peek();return p.t==='op'&&p.v===v;}
  function expr(){var n=term();while(is('+')||is('-')){var o=ts[i++].v;n={op:o,a:n,b:term()};}return n;}
  function term(){var n=factor();while(is('*')||is('//')||is('%')){var o=ts[i++].v;n={op:o,a:n,b:factor()};}return n;}
  function factor(){var p=peek();if(is('-')||is('+')){i++;return {op:'u'+p.v,a:factor()};}
    if(is('(')){i++;var e=expr();if(!is(')')){throw new Lim(nc('that expression inside print(...)',plain));}i++;return e;}
    if(p.t==='num'){i++;return {num:+p.v};}
    if(p.t==='name'){i++;if(allowed.indexOf(p.v)<0){throw new Lim(is('(')||is('.')||is('[')?nc(p.v+(is('(')?'(...)':is('[')?'[...]':'.')+' inside print(...)',plain):nc('the name '+p.v+' inside print(...)',plain));}return {name:p.v};}
    throw new Lim(nc('that expression inside print(...)',plain+' or '+allowed[0]+' plus or times a whole number'));}
  var e=expr();if(i<ts.length){throw new Lim(nc('more than one value or option in print(...)',plain));}return e;}
/* Index just past an indented block that starts at raw[j] (blank and comment-only lines included). */
function blockEnd(raw,j){for(;j<raw.length;j++){var c=raw[j].replace(/#.*$/,'');if(c.trim()&&!/^[ \t]/.test(c)){break;}}return j;}
function check(src){
  var raw=String(src).replace(/\r\n?/g,'\n').split('\n'),problems=[],prog={},order=[];
  function top(name,n,col){if(prog[name]){problems.push(problem(n,1,'limit','Assign '+name+' only once.'));return false;}order.push(name);return true;}
  /* Join physical lines while a bracket is open, or after a trailing backslash, as Python does; joined lines become
     blank so line numbers stay true. */
  for(var p0=0,depth=0,into=-1,bs=false;p0<raw.length;p0++){var c0=raw[p0].replace(/#.*$/,'');
    if(depth>0||bs){raw[into]=raw[into].replace(/#.*$/,'').replace(/\\\s*$/,'').replace(/\s+$/,'')+' '+c0.trim();raw[p0]='';}else{into=p0;}
    for(var k0=0;k0<c0.length;k0++){var ch0=c0[k0];if('([{'.indexOf(ch0)>=0){depth++;}else if(')]}'.indexOf(ch0)>=0){depth=Math.max(0,depth-1);}}
    bs=/\\\s*$/.test(c0);}
  var header=false;
  for(var n=0;n<raw.length;n++){var line=raw[n],hash=line.indexOf('#'),code=(hash<0?line:line.slice(0,hash)).replace(/\s+$/,''),ln=n+1;
    if(!code.trim()){continue;}
    if(/^\s/.test(code)){
      if(header){problems.push(problem(ln,1,'limit',nc('that kind of block','only the prices, recent and doubled lines, then one for loop that prints')));n=blockEnd(raw,n)-1;header=false;continue;}
      problems.push(problem(ln,1,'error','IndentationError: unexpected indent. Only the body of the for loop is indented.'));continue;}
    header=/:$/.test(code)&&!/^for\s/.test(code);
    if(/["']/.test(code)){problems.push(problem(ln,1,'limit',nc('strings in this exercise','numbers only, such as print(p)')));continue;}
    var m;
    if(/^___$/.test(code)){problems.push(problem(ln,1,'limit','Replace this ___ placeholder with your for loop.'));prog.loopSeen=true;continue;}
    if((m=/^([A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/.exec(code))){var name=m[1],rhs=m[2],col=code.indexOf(rhs)+1;
      if(/\b___\b/.test(rhs)){problems.push(problem(ln,col,'limit','Replace the ___ placeholder.'));if(top(name)){prog[name]={line:ln,placeholder:true};}continue;}
      if(name==='prices'){if(rhs.replace(/\s+/g,'')!=='[40,4,12,12,30]'){problems.push(problem(ln,col,'limit','Keep the supplied prices line: prices = [40, 4, 12, 12, 30].'));}if(top(name)){prog.prices={line:ln};}continue;}
      if(name==='recent'){var s=/^prices\s*\[\s*(-?\d*)\s*:\s*(-?\d*)\s*(?::\s*(-?\d*)\s*)?\]$/.exec(rhs);
        if(!s){problems.push(problem(ln,col,'limit',nc('that form of recent','one slice of prices with whole numbers, such as prices[1:4]')));prog.recent=prog.recent||{line:ln,bad:true};continue;}
        if(top(name)){prog.recent={line:ln,rhs:rhs,a:s[1],b:s[2],c:s[3]===undefined?'':s[3]};}continue;}
      if(name==='doubled'){try{if(!/^[[{]/.test(rhs)){throw new Lim(nc('building doubled that way','a list comprehension in square brackets over recent'));}
          var ts=C.tokens(rhs),k,srcName=null;
          for(k=0;k<ts.length-1;k++){if(ts[k].t==='kw'&&ts[k].v==='in'&&ts[k+1].t==='name'){srcName=ts[k+1].v;ts[k+1]={t:'name',v:'prices'};break;}}
          if(srcName&&srcName!=='recent'&&srcName!=='prices'){throw new Lim('Build doubled from recent: for ... in recent.');}
          var comp=C.parseComp(ts);
          if(comp.kind!=='list'){throw new Lim('doubled must be a list comprehension: use square brackets [ ].');}
          if(top(name)){prog.doubled={line:ln,rhs:rhs,comp:comp,src:srcName};}}
        catch(e){prog.doubled=prog.doubled||{line:ln,bad:true};var msg=String(e.msg||e.message).replace(/\bprices\b/g,'recent');
          if(e.constructor&&e.constructor.name==='SynErr'){problems.push(problem(ln,col,'error',msg));}
          else if(e.msg!==undefined){problems.push(problem(ln,col,'limit',msg));}else{throw e;}}
        continue;}
      problems.push(problem(ln,1,'limit',nc('assigning '+name,'only the prices, recent and doubled lines, then the loop')));continue;}
    if((m=/^\[\s*print\s*\((.*)\)\s+for\s+([A-Za-z_]\w*)\s+in\s+([A-Za-z_]\w*)\s*\]$/.exec(code))){
      try{prog.loop={kind:'printcomp',line:ln,name:m[2],src:m[3],body:[parsePrintArg(m[1],[m[2]])]};prog.loopSeen=true;order.push('loop');
        problems.push(problem(ln,1,'hint','Python runs this line, but it builds a throw-away list of None just to print. The point is the action, so write a for loop.'));}
      catch(e){problems.push(problem(ln,1,'limit',e.msg));}continue;}
    if((m=/^print\s*\(\s*([A-Za-z_]\w*)\s*\)$/.exec(code))){if(NAMES.indexOf(m[1])<0){problems.push(problem(ln,1,'limit',nc('printing '+m[1],'printing prices, recent or doubled')));continue;}
      prog.loop={kind:'print',line:ln,src:m[1]};prog.loopSeen=true;order.push('loop');continue;}
    if(/^for\s/.test(code)){prog.loopSeen=true;
      /* A for statement with no colon at all is certainly rejected; any other form CPython may accept is a limit. */
      if(code.indexOf(':')<0){problems.push(problem(ln,code.length+1,'error',"SyntaxError: expected ':' at the end of the for line."));continue;}
      var skip=function(msg){problems.push(problem(ln,1,'limit',msg));n=blockEnd(raw,n+1)-1;};
      m=/^for\s+(.+?)\s+in\s+(.+?)\s*:$/.exec(code);
      if(!m){skip(nc('a loop body on the for line','print(...) on its own indented line under the for line'));continue;}
      if(!/^[A-Za-z_]\w*$/.test(m[1])){skip(nc('more than one loop name','one loop name that holds each value'));continue;}
      if(NAMES.indexOf(m[2])<0){var rng=/^range\s*\(/.test(m[2]);skip(nc(rng?'looping over positions with range(...)':'looping over '+m[2],rng?'looping over the list itself, so the loop name holds each value':'looping over prices, recent or doubled'));continue;}
      var body=[],ind=null,j=n+1,bad=false;
      for(;j<raw.length;j++){var bl=raw[j],bh=bl.indexOf('#'),bc=(bh<0?bl:bl.slice(0,bh)).replace(/\s+$/,'');
        if(!bc.trim()){continue;}
        var lead=/^[ \t]*/.exec(bc)[0];if(!lead){break;}
        if(ind===null){ind=lead;}
        else if(lead!==ind){bad=true;var mixed=/\t/.test(lead+ind)&&/ /.test(lead+ind);
          problems.push(problem(j+1,1,'error',mixed?'TabError: inconsistent use of tabs and spaces in indentation.':(lead.length>ind.length?'IndentationError: unexpected indent.':'IndentationError: unindent does not match any outer indentation level.')));
          j=blockEnd(raw,j);break;}
        var pm=/^print\s*\((.*)\)$/.exec(bc.trim());
        if(!pm){problems.push(problem(j+1,lead.length+1,'limit',nc(/:$/.test(bc)?'a block inside the loop body':'the line '+bc.trim()+' in the loop body','print('+m[1]+') as the loop body')));bad=true;j=blockEnd(raw,j);break;}
        try{body.push(parsePrintArg(pm[1],[m[1]]));}catch(e){problems.push(problem(j+1,lead.length+1,'limit',e.msg));bad=true;j=blockEnd(raw,j);break;}}
      if(!bad&&!body.length){problems.push(problem(ln+1>raw.length?ln:ln+1,1,'error',"IndentationError: expected an indented block after 'for' statement on line "+ln+'.'));}
      if(!bad&&body.length){prog.loop={kind:'for',line:ln,name:m[1],src:m[2],body:body};order.push('loop');}
      n=j-1;continue;}
    var kw=/^(if|elif|else|while|def|class|with|try|except|finally|import|from|return)\b/.exec(code);
    problems.push(problem(ln,1,'limit',nc(kw?kw[1]+' statements':'this line','only the prices, recent and doubled lines, then one for loop that prints')));}
  var firstErr=problems.filter(function(p){return p.kind==='error';})[0];
  if(firstErr){return {problems:problems.filter(function(p){return p===firstErr||(p.kind!=='error'&&p.line<firstErr.line);}),program:prog};}
  ['prices','recent','doubled'].forEach(function(k){if(!prog[k]){problems.push(problem(raw.length,1,'limit','Keep the '+k+' line from the starter.'));}});
  if(!prog.loopSeen){problems.push(problem(raw.length,1,'limit','Finish with a for loop that prints each doubled price.'));}
  var want=['prices','recent','doubled','loop'],got=order.filter(function(x){return want.indexOf(x)>=0;});
  if(got.length===4&&got.join()!==want.join()){problems.push(problem(raw.length,1,'limit','Keep the order: prices, recent, doubled, then the loop.'));}
  return {problems:problems,program:prog};}
function notRun(problems){var err=problems.filter(function(p){return p.kind==='error';}).length,open=problems.filter(function(p){return p.kind!=='hint';}).length;
  return {status:err?'syntax':'limit',lines:['Not run: '+open+' problem'+(open===1?'':'s')+' to fix first.'+(err?' Python would reject this file before running any of it.':'')],summary:'Not run. '+open+' problem'+(open===1?'':'s')+' still open.'};}
var WANT_RECENT=[12,12,30],WANT_DOUBLED=[24,24,60];
function same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function run(p){var lines=['prices = [40, 4, 12, 12, 30]'],vals={prices:PRICES},printed=[],r={};
  try{
    vals.recent=slice(PRICES,p.recent.a,p.recent.b,p.recent.c);r.recent={ok:same(vals.recent,WANT_RECENT),shown:pyList(vals.recent)};
    lines.push('recent = '+p.recent.rhs);lines.push('    '+r.recent.shown+(r.recent.ok?'   matches':'   expected the last three prices'));
    var c=p.doubled.comp,src=vals[p.doubled.src==='prices'?'prices':'recent'];vals.doubled=[];
    src.forEach(function(x){if(c.cond&&!ev(c.cond,x)){return;}vals.doubled.push(ev(c.val,x));});
    var own=[];if(p.doubled.src==='recent'){WANT_RECENT.forEach(function(x){if(c.cond&&!ev(c.cond,x)){return;}own.push(ev(c.val,x));});}
    r.doubled={ok:p.doubled.src==='recent'&&same(own,WANT_DOUBLED),shown:pyList(vals.doubled),src:p.doubled.src};
    lines.push('doubled = '+p.doubled.rhs);lines.push('    '+r.doubled.shown+(r.doubled.ok?'   matches':'   expected [24, 24, 60], built from recent'));
    var L=p.loop;
    if(L&&L.kind==='print'){printed.push(pyList(vals[L.src]));}
    else if(L){vals[L.src].forEach(function(x){L.body.forEach(function(b){printed.push(String(ev(b,x)));});});}
    var lp=[];if(L&&L.kind==='for'&&L.src==='doubled'){WANT_DOUBLED.forEach(function(x){L.body.forEach(function(b){lp.push(String(ev(b,x)));});});}
    r.loop={kind:L?L.kind:null,src:L&&L.src,ok:!!L&&L.kind==='for'&&same(lp,WANT_DOUBLED.map(String)),printed:printed};
    if(L&&L.kind==='printcomp'){lines.push('(the comprehension also built a list of '+vals[L.src].length+' None values, then threw it away)');}
  }catch(e){if(!e.py){throw e;}lines.push('Traceback: '+e.py);return {status:'runtime',lines:lines,results:r,summary:'Run stopped with '+e.py+'.'};}
  lines.push('--- printed ---');lines.push(printed.length?printed.join('\n'):'(nothing)');
  var all=r.recent.ok&&r.doubled.ok&&r.loop.ok;
  return {status:all?'pass':'mismatch',lines:lines,results:r,goals:{recent:r.recent.ok,doubled:r.doubled.ok,loop:r.loop.ok},summary:all?'Everything matches.':'Some values do not match yet; see Output.'};}
return {id:'python-receipt',version:'1',language:'Python',kindLabels:{error:'Error',limit:'Still needed',hint:'Hint'},
  check:check,notRun:notRun,run:function(program){return run(program);}};
})();
