/* logging: TOPIC for the jx engine. LG_CHECK is main's bounded one-statement logging checker (main's PEP_PAGE data,
 lines 713-765), extended in review r1 stage F1: String locals before the call (String, var, final), member calls the
 reader models inside the arguments (toString, substring, trim, e.getMessage(), String.format, String.valueOf), and
 SLF4J 2's fluent form log.atError().setCause(e).log(...), which the page's SLF4J 2.0.17 declares. Other Logger
 methods (isErrorEnabled, makeLoggingEventBuilder, markers) are "not supported here", never "cannot find symbol"
 (lib.x = ExcExpr in exc-shell.js). Stage RC: a call to a method the editor cannot see (it shows only main's body) is a
 limit, not "cannot find symbol" ($hidden). exc-shell.js runs it for javac Checkout.java and shows what the lines write. */
var LG_CHECK = (function () {
'use strict';
/* Bounded checker for one logging statement: SLF4J placeholder and throwable rules, a simple backend at INFO */
var VALS={orderId:'A-1001',cardNumber:'1234-5678-9012-3456'};
var LEVELS={trace:0,debug:1,info:2,warn:3,error:4};
var FLUENT={atTrace:'trace',atDebug:'debug',atInfo:'info',atWarn:'warn',atError:'error'};
/* Logger methods SLF4J 2.0.17 declares that this checker does not model: valid Java, so a limit. */
var OTHER=/^(?:is(?:Trace|Debug|Info|Warn|Error)Enabled|isEnabledForLevel|atLevel|makeLoggingEventBuilder|getName)$/;
var EXC={name:'PaymentException',msg:'card declined'};
var TRACE='PaymentException: card declined\n\tat Checkout.charge(Checkout.java:12)\n\tat Checkout.pay(Checkout.java:20)';
function check(src,lib){var Tk=lib.lex(src),i=0,X=lib.x;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?lib.lineOf(src,Tk[i].p):lib.lineOf(src,src.length);}
  function F(kind,msg,l){var e=new Error(msg);e.pr={kind:kind,msg:msg,line:l||ln()};throw e;}
  function eat(v){if(pk()===v){i++;return;}F('error',"error: '"+v+"' expected");}
  var P=X.cursor(Tk,function(){return i;},function(v){i=v;},ln,F);
  var env={vars:Object.create(null),$F:F,$methods:{},$hidden:true,$fq:function(t){return t;},$sig:'main(String[])'};
  env.vars.orderId={t:'String',v:VALS.orderId};env.vars.cardNumber={t:'String',v:VALS.cardNumber};env.vars.e={t:'exc:PaymentException',v:EXC};
  /* One argument: {k:'str', s, t} or {k:'exc'} for the exception itself. */
  function arg(){var l=ln();
    if(pk()==='log'&&pk(1)==='.')F('limit','not supported in this practice editor: a logger call inside the arguments',l);
    if(pk()==='MarkerFactory'||pk()==='Marker')F('limit','not supported in this practice editor: markers',l);
    var n=X.expr(P),r=X.ev(n,env);
    if(/^exc:/.test(r.t)&&n.k==='name')return {k:'exc',l:l};
    if(r.t==='int')return {k:'str',s:String(r.v),t:'int',l:l};
    if(r.t==='null')return {k:'str',s:'null',t:'null',l:l};
    return {k:'str',s:X.sv(r,env),t:r.t,l:l};}
  function argList(){eat('(');var a=[];if(pk()!==')'){a.push(arg());while(pk()===','){i++;a.push(arg());}}eat(')');return a;}
  try{
    if(!Tk.length)F('error','error: the editor is empty; write one statement',1);
    while(X.isLocal(P)){var d=X.parseLocal(P);X.local(d,env);}
    var level=null,l0=ln(),args=null,cause=false;
    if(pk()==='System'){i++;eat('.');var stream=pk();if(stream!=='out'&&stream!=='err')F('error','error: cannot find symbol: variable '+stream);i++;eat('.');if(pk()!=='println')F('limit','not supported in this practice editor: use println');i++;level='none';}
    else if(pk()==='log'){i++;eat('.');var lv=pk();
      if(FLUENT[lv]){level=FLUENT[lv];i++;eat('(');eat(')');var fmsg=null,fargs=[];
        /* SLF4J 2 fluent API: setCause, addArgument, setMessage, then log(...) */
        while(pk()==='.'){i++;var bm=pk(),bl=ln();i++;
          if(bm==='setCause'){var ca=argList();if(ca.length!==1||ca[0].k!=='exc')F('limit','not supported in this practice editor: setCause with something other than the caught exception e',bl);cause=true;continue;}
          if(bm==='addArgument'){var aa=argList();if(aa.length!==1)F('error','error: no suitable method found for addArgument',bl);fargs.push(aa[0]);continue;}
          if(bm==='setMessage'){var ma=argList();if(ma.length!==1||ma[0].k!=='str'||ma[0].t!=='String')F('limit','not supported in this practice editor: setMessage with something other than a String',bl);fmsg=ma[0];continue;}
          if(bm==='log'){var la=argList();
            if(la.length&&la[la.length-1].k==='exc')F('limit','not supported in this practice editor: the exception as a log() argument of the fluent API; pass it with setCause(e)',bl);
            if(la.length){if(la[0].k!=='str'||la[0].t!=='String')F('error','error: incompatible types: '+(la[0].k==='exc'?'PaymentException':la[0].t)+' cannot be converted to String',bl);args=[la[0]].concat(fargs,la.slice(1));}
            else{if(!fmsg)F('limit','not supported in this practice editor: log() without setMessage(...)',bl);args=[fmsg].concat(fargs);}
            break;}
          F('limit','not supported in this practice editor: the fluent method '+bm+'(...)',bl);}
        if(!args)F('limit','not supported in this practice editor: a fluent call that does not end with .log(...)');}
      else if(lv in LEVELS){i++;level=lv;}
      else if(OTHER.test(lv))F('limit','not supported in this practice editor: the Logger method '+lv+'(...); use '+'trace, debug, info, warn, error or the fluent atError() form',l0);
      else F('error','error: cannot find symbol: method '+lv+'(String,...) in interface Logger'+(lv==='warning'?'; SLF4J calls this level warn':''),l0);}
    else F('limit','not supported in this practice editor: write one log call or the starter println');
    if(!args){if(pk()!=='(')F('error',"error: '(' expected");if(pk(1)===')')F('error','error: no suitable method found for '+(level==='none'?'println':level)+'(no arguments)');
      args=argList();}
    eat(';');
    if(i<Tk.length)F('limit','not supported in this practice editor: write only one statement after any String locals');
    var lines=[],stack=false,text;
    function shown(a){return a.k==='exc'?'PaymentException: card declined':a.s;}
    if(level==='none'){if(args.length>1)F('error','error: no suitable method found for println with '+args.length+' arguments');
      text=shown(args[0]);lines.push(text);}
    else{if(args[0].k!=='str'||args[0].t!=='String'&&args[0].t!=='null')F('error','error: incompatible types: '+(args[0].k==='exc'?'PaymentException':args[0].t)+' cannot be converted to String');
      var rest=args.slice(1),thr=cause||(rest.length&&rest[rest.length-1].k==='exc');if(!cause&&thr)rest=rest.slice(0,-1);
      var j=0;text=args[0].s.replace(/\{\}/g,function(){if(j<rest.length){return shown(rest[j++]);}return '{}';});
      if(LEVELS[level]>=LEVELS.info){lines.push('[main] '+level.toUpperCase()+' Checkout - '+text);if(thr){lines.push(TRACE);stack=true;}}}
    var all=lines.join('\n');
    var outs=[level==='none'?'none: println has no level':level.toUpperCase(),
      all.indexOf('A-1001')>=0?'yes':(lines.length?'no':'no: nothing was written'),
      all.indexOf(VALS.cardNumber)>=0?'yes':'no',
      stack?'yes':'no',
      /\{\}/.test(all)?'no: a {} was left unfilled':'yes'];
    var hint;
    if(!lines.length)hint='Nothing was written: '+level.toUpperCase()+' is below the INFO threshold.';
    else if(outs[2]==='yes')hint='The card number is in the log. Name the order with its safe id instead.';
    else if(outs[0]!=='ERROR')hint='The payment failed and the order was not placed: which level means an operation failed?';
    else if(outs[1]!=='yes')hint='The log line does not say which order failed.';
    else if(outs[4]!=='yes')hint='A `{}` has no argument left to fill it, so it is printed as typed. Match each `{}` to one argument before the exception.';
    else if(!stack)hint='No stack trace: pass the exception variable itself as the last argument, not its message.';
    else hint='Compare each check with its target.';
    return {outs:outs,print:all||'(nothing written)',hint:hint};
  }catch(e){if(e&&e.pr)return {problem:e.pr};throw e;}}
return check;
})();
MJ.use('Checkout.java', { check: LG_CHECK });
var LG_LANES = {
 name: 'ln',
 lanes: [{ id: 'debug', label: 'DEBUG' }, { id: 'info', label: 'INFO' }, { id: 'warn', label: 'WARN' }, { id: 'error', label: 'ERROR' }],
 done: 'Ask who needs the message: developers tracing code (DEBUG), people watching normal operation (INFO), someone who should know a problem was handled (WARN), or someone who must act because something failed (ERROR).',
 items: [
  { n: 'Server started and listening on port 7070.', lane: 'info', ok: 'A normal milestone that anyone operating the service wants to see.', w: { debug: 'Operators want to see this in production, where DEBUG is usually off.', warn: 'Nothing unexpected happened.', error: 'Nothing failed.' } },
  { n: 'Computed discount 0.10 for cart 98 from 3 rules.', lane: 'debug', ok: 'An internal detail that helps a developer follow the calculation.', w: { info: 'This detail would flood a production log; it is for developers.', warn: 'Nothing unexpected happened.', error: 'Nothing failed.' } },
  { n: 'Payment service timed out; retrying, attempt 2 of 3.', lane: 'warn', ok: 'Unexpected, but the program is handling it with a retry.', w: { debug: 'Operators should notice repeated timeouts, so it should be visible at the INFO threshold.', info: 'A timeout is not normal operation.', error: 'The operation has not failed yet: a retry is under way.' } },
  { n: 'Could not save order A-1001; the customer saw an error page.', lane: 'error', ok: 'An operation failed and someone needs to act.', w: { debug: 'A failure must be visible in production.', info: 'This is not a normal milestone.', warn: 'Nothing handled it: the order was lost.' } },
  { n: 'User 1042 signed in.', lane: 'info', ok: 'Normal operation worth recording.', w: { debug: 'Sign-ins are normal milestones that operators may need.', warn: 'Nothing unexpected happened.', error: 'Nothing failed.' } },
  { n: 'Configured <code>theme</code> value is invalid; using the default.', lane: 'warn', ok: 'Invalid configuration is unexpected, but the program handled it with a safe default.', w: { debug: 'Someone should fix the invalid configuration, so make it visible.', info: 'Invalid configuration is not a normal milestone.', error: 'The service kept working with a safe default.' } },
  { n: 'The two values compared on each pass of a matching loop.', lane: 'debug', ok: 'Fine-grained tracing for a developer.', w: { info: 'Per-pass detail would flood a production log.', warn: 'Nothing unexpected happened.', error: 'Nothing failed.' } }
 ]};
var LG_MCQ = { goal: 'adds', n1: 'a1', n2: 'a2', q1: 'mcq-3-1', q2: 'mcq-3-2',
 r1: { ok: 'right', expl: {
   fast: 'Messages that are written are still formatted; the gain is control, not speed.',
   same: '<code>println</code> lines carry no level, so there is nothing to filter on without changing code.',
   secret: 'A logger writes whatever it is given; keeping secrets out is your job.',
   right: 'Levels in the code, and threshold, format and destination in configuration.' },
   mis: { fast: 'The gain is control, not speed.', same: '<code>println</code> has no levels.', secret: 'Loggers do not remove secrets.' } },
 r2: { ok: 'right', answer: 'keep the debug calls in the code; run production at INFO and switch to DEBUG when investigating.', expl: {
   right: 'The threshold is configuration, so debug detail can be switched on without editing code.',
   error: 'Everything at ERROR makes real failures impossible to find.',
   del: 'A logger exists precisely to avoid editing code to change what is shown.',
   err: '<code>System.err</code> still has no levels and cannot be switched off by configuration.' },
   mis: { error: 'Levels must mean something.', del: 'Configuration replaces editing.', err: '<code>System.err</code> has no threshold.' } } };
var TOPIC = {
acts: ['context', 'levels', 'why', 'failure'],
predict: { correct: 'two',
 why: {
  all: 'DEBUG is below the INFO threshold, so that line is dropped.',
  two: 'The threshold is INFO, so the INFO and WARN messages are written and the DEBUG message is dropped. Each <code>{}</code> is replaced by the next argument.',
  warn: 'INFO is at the threshold, so it is written too.',
  raw: 'Each <code>{}</code> is replaced by the next argument.' } },
plain: function (msg) {
 if (/in interface Logger/.test(msg)) { return 'An SLF4J logger has no method with that name: its level methods are <code>trace</code>, <code>debug</code>, <code>info</code>, <code>warn</code> and <code>error</code>, plus the fluent forms <code>atTrace()</code> to <code>atError()</code>.'; }
 if (/PaymentException cannot be converted to String/.test(msg)) { return 'The first argument of a log call is the message text; the exception goes last.'; }
 if (/no suitable method found/.test(msg)) { return 'No method takes these arguments.'; }
 if (/cannot find symbol: variable/.test(msg)) { return 'No variable with that name exists here: the comments list the ones you can use.'; }
 return '';
},
code: {
 2: { goals: ['debug', 'info', 'warn', 'error'], init: function () { MJ.clearMarks(2); return {}; }, apply: function (x) { return x.MJ.lanes(x, LG_LANES); } },
 3: { goals: ['adds'], init: function () { MJ.clearMarks(3); document.getElementById('mcq-3-1').hidden = false; document.getElementById('mcq-3-2').hidden = true; return {}; }, apply: function (x) { return x.MJ.mcq(x, LG_MCQ); } },
 4: { file: 'Checkout.java', cls: 'Checkout', goals: ['level', 'safe', 'trace'], idle: 'Press Run to check your statement and see what it writes.', ranMsg: 'Compiled; the statement ran',
  limitMsg: 'The practice checker cannot read part of this statement (see Problems). That is its limit, not your mistake: use the forms the reading shows.',
  check: function (x) { var C = x.C, g = x.g, o = x.outs || [], ran = x.stage === 'ran';
   g.level = ran && o[0] === 'ERROR' ? 1 : 0;
   g.safe = ran && o[1] === 'yes' && o[2] === 'no' && o[4] === 'yes' ? 1 : 0;
   g.trace = ran && o[3] === 'yes' ? 1 : 0;
   if (!ran) { return null; }
   if (!(g.level && g.safe && g.trace)) { return 'It compiles. ' + x.res.hint.replace(/`([^`]+)`/g, function (m, c) { return C(c); }); }
   return 'All checks pass: an ' + C('ERROR') + ' line names the order by its safe id with every placeholder filled, the card number stays out, and the stack trace follows because the exception is the last argument.'; } }
}
};
