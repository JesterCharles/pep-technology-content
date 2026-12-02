/* lesson-editor receipt adapter, version 1. A bounded evaluator for one supplied exercise, receipt.py:
   prices = [40, 4, 12, 12, 30]; recent = a slice of prices; doubled = a list comprehension over recent; then a for
   loop whose indented body prints. It reuses the comprehension adapter's tokenizer and comprehension parser, reads
   slices with whole-number parts, and print(...) of the loop name with + - * // %. Anything else is a lesson limit,
   never a claim that the Python is invalid; Error is used only where CPython certainly rejects the file. */
var LESSON_EDITOR_RECEIPT=(function(){
var C=LESSON_EDITOR_COMPREHENSION,PRICES=[40,4,12,12,30];
function problem(line,col,kind,msg){return {line:line,col:col||1,kind:kind,msg:msg};}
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
  ts.forEach(function(t){if(t.t==='bad'){throw new Lim('The character '+t.v+' is outside this practice editor.');}});
  function peek(){return ts[i]||{t:'end',v:''};}function is(v){var p=peek();return p.t==='op'&&p.v===v;}
  function expr(){var n=term();while(is('+')||is('-')){var o=ts[i++].v;n={op:o,a:n,b:term()};}return n;}
  function term(){var n=factor();while(is('*')||is('//')||is('%')){var o=ts[i++].v;n={op:o,a:n,b:factor()};}return n;}
  function factor(){var p=peek();if(is('-')||is('+')){i++;return {op:'u'+p.v,a:factor()};}
    if(is('(')){i++;var e=expr();if(!is(')')){throw new Lim('Close the parenthesis.');}i++;return e;}
    if(p.t==='num'){i++;return {num:+p.v};}
    if(p.t==='name'){i++;if(allowed.indexOf(p.v)<0){throw new Lim('Inside print(...), use the loop name '+allowed[0]+'; '+p.v+' is outside this practice editor.');}return {name:p.v};}
    throw new Lim('This practice editor prints the loop name, or a sum or product of it, such as print('+allowed[0]+').');}
  var e=expr();if(i<ts.length){throw new Lim('Print one value: print('+allowed[0]+').');}return e;}
function check(src){
  var raw=String(src).replace(/\r\n?/g,'\n').split('\n'),problems=[],prog={},order=[];
  function top(name,n,col){if(prog[name]){problems.push(problem(n,1,'limit','Assign '+name+' only once.'));return false;}order.push(name);return true;}
  for(var n=0;n<raw.length;n++){var line=raw[n],hash=line.indexOf('#'),code=(hash<0?line:line.slice(0,hash)).replace(/\s+$/,''),ln=n+1;
    if(!code.trim()){continue;}
    if(/["']/.test(code)){problems.push(problem(ln,1,'limit','Strings are outside this practice editor; this exercise uses only numbers.'));continue;}
    if(/^\s/.test(code)){problems.push(problem(ln,1,'error','IndentationError: unexpected indent. Only the body of the for loop is indented.'));continue;}
    var m;
    if(/^___$/.test(code)){problems.push(problem(ln,1,'limit','Replace this ___ placeholder with your for loop.'));prog.loopSeen=true;continue;}
    if((m=/^([A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/.exec(code))){var name=m[1],rhs=m[2],col=code.indexOf(rhs)+1;
      if(/\b___\b/.test(rhs)){problems.push(problem(ln,col,'limit','Replace the ___ placeholder.'));if(top(name)){prog[name]={line:ln,placeholder:true};}continue;}
      if(name==='prices'){if(rhs.replace(/\s+/g,'')!=='[40,4,12,12,30]'){problems.push(problem(ln,col,'limit','Keep the supplied prices line: prices = [40, 4, 12, 12, 30].'));}if(top(name)){prog.prices={line:ln};}continue;}
      if(name==='recent'){var s=/^prices\s*\[\s*(-?\d*)\s*:\s*(-?\d*)\s*(?::\s*(-?\d*)\s*)?\]$/.exec(rhs);
        if(!s){problems.push(problem(ln,col,'limit','recent must be one slice of prices, such as prices[1:4].'));prog.recent=prog.recent||{line:ln,bad:true};continue;}
        if(top(name)){prog.recent={line:ln,rhs:rhs,a:s[1],b:s[2],c:s[3]===undefined?'':s[3]};}continue;}
      if(name==='doubled'){try{var ts=C.tokens(rhs),k,srcName=null;
          for(k=0;k<ts.length-1;k++){if(ts[k].t==='kw'&&ts[k].v==='in'&&ts[k+1].t==='name'){srcName=ts[k+1].v;ts[k+1]={t:'name',v:'prices'};break;}}
          if(srcName&&srcName!=='recent'&&srcName!=='prices'){throw new Lim('Build doubled from recent: for ... in recent.');}
          var comp=C.parseComp(ts);
          if(comp.kind!=='list'){throw new Lim('doubled must be a list comprehension: use square brackets [ ].');}
          if(top(name)){prog.doubled={line:ln,rhs:rhs,comp:comp,src:srcName};}}
        catch(e){prog.doubled=prog.doubled||{line:ln,bad:true};var msg=String(e.msg||e.message).replace(/\bprices\b/g,'recent');
          if(e.constructor&&e.constructor.name==='SynErr'){problems.push(problem(ln,col,'error',msg));}
          else if(e.msg!==undefined){problems.push(problem(ln,col,'limit',msg));}else{throw e;}}
        continue;}
      problems.push(problem(ln,1,'limit','This file assigns only prices, recent and doubled, then loops.'));continue;}
    if((m=/^\[\s*print\s*\((.*)\)\s+for\s+([A-Za-z_]\w*)\s+in\s+([A-Za-z_]\w*)\s*\]$/.exec(code))){
      try{prog.loop={kind:'printcomp',line:ln,name:m[2],src:m[3],body:[parsePrintArg(m[1],[m[2]])]};prog.loopSeen=true;order.push('loop');
        problems.push(problem(ln,1,'hint','Python runs this line, but it builds a throw-away list of None just to print. The point is the action, so write a for loop.'));}
      catch(e){problems.push(problem(ln,1,'limit',e.msg));}continue;}
    if((m=/^print\s*\(\s*([A-Za-z_]\w*)\s*\)$/.exec(code))){if(['prices','recent','doubled'].indexOf(m[1])<0){problems.push(problem(ln,1,'limit','print(...) here prints prices, recent or doubled.'));continue;}
      prog.loop={kind:'print',line:ln,src:m[1]};prog.loopSeen=true;order.push('loop');continue;}
    if((m=/^for\s+([A-Za-z_]\w*)\s+in\s+([A-Za-z_]\w*)\s*(:?)\s*(.*)$/.exec(code))){
      if(!m[3]){problems.push(problem(ln,code.length+1,'error',"SyntaxError: expected ':' at the end of the for line."));prog.loopSeen=true;continue;}
      if(m[4]){problems.push(problem(ln,1,'limit','Put the loop body on its own indented line under the for line.'));prog.loopSeen=true;continue;}
      if(['prices','recent','doubled'].indexOf(m[2])<0){problems.push(problem(ln,1,'limit','Loop over doubled, recent or prices in this exercise.'));prog.loopSeen=true;continue;}
      var body=[],ind=null,j=n+1,bad=false;
      for(;j<raw.length;j++){var bl=raw[j],bh=bl.indexOf('#'),bc=(bh<0?bl:bl.slice(0,bh)).replace(/\s+$/,'');
        if(!bc.trim()){continue;}
        var lead=/^[ \t]*/.exec(bc)[0];if(!lead){break;}
        if(ind===null){ind=lead;}
        else if(lead!==ind){bad=true;var mixed=/\t/.test(lead+ind)&&/ /.test(lead+ind);
          problems.push(problem(j+1,1,'error',mixed?'TabError: inconsistent use of tabs and spaces in indentation.':(lead.length>ind.length?'IndentationError: unexpected indent.':'IndentationError: unindent does not match any outer indentation level.')));break;}
        var pm=/^print\s*\((.*)\)$/.exec(bc.trim());
        if(!pm){problems.push(problem(j+1,lead.length+1,'limit','The loop body here is one or more print(...) lines.'));bad=true;break;}
        try{body.push(parsePrintArg(pm[1],[m[1]]));}catch(e){problems.push(problem(j+1,lead.length+1,'limit',e.msg));bad=true;break;}}
      if(!bad&&!body.length){problems.push(problem(ln+1>raw.length?ln:ln+1,1,'error',"IndentationError: expected an indented block after 'for' statement on line "+ln+'.'));}
      prog.loopSeen=true;if(!bad&&body.length){prog.loop={kind:'for',line:ln,name:m[1],src:m[2],body:body};order.push('loop');}
      n=j-1;continue;}
    problems.push(problem(ln,1,'limit','This practice editor reads only the prices, recent and doubled lines and one for loop that prints.'));}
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
