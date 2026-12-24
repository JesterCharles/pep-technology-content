var TOPIC=(function(){
var d=document;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* Activity 2 tracer: main's trace view of sum(3), ported (non-debug branch of setupTrace and drawTrace). */
var SRC2=['public class Main {','    static int sum(int n) {','        if (n == 0) {','            return 0;','        }','        return n + sum(n - 1);','    }','','    public static void main(String[] args) {','        System.out.println(sum(3));','    }','}'].join('\n');
var TR={events:null,st:null};
function $(id){return d.getElementById(id);}
function traceStatus(t){var s=$('trstatus-2');if(s){s.textContent=t;}}
function drawTrace(){if(!TR.events||!TR.st){return;}var ev=TR.events[TR.st.k];
 [].slice.call(d.querySelectorAll('#listing-2 > li')).forEach(function(li){var on=ev&&Number(li.getAttribute('data-line'))===ev.line;li.classList.toggle('is-current',!!on);li.querySelector('.mark').textContent=on?'▶':'';if(on){li.setAttribute('aria-current','step');}else{li.removeAttribute('aria-current');}});
 var fs=ev.frames.slice().reverse(),top=ev.frames[ev.frames.length-1],vs=top?top.vars.filter(function(v){return v.name!=='args';}):[];
 $('trframes-2').innerHTML=fs.map(function(f,k){return '<li'+(k===0?' class="is-top"':'')+'>'+esc(f.name.replace(/^Main\./,''))+(k===0?' (top)':'')+'</li>';}).join('');
 $('trvars-2').innerHTML=vs.length?vs.map(function(v){return '<dt>'+esc(v.name)+'</dt><dd>'+esc(v.value)+'</dd>';}).join(''):'<dt>—</dt><dd>'+(ev.kind==='return'?'none left: this method has finished':'no local variables yet')+'</dd>';
 $('trout-2').textContent=ev.out;$('trcount-2').textContent='Step '+(TR.st.k+1)+' of '+TR.events.length;
 var nm=top.name.replace(/^Main\./,''),what=ev.kind==='call'?'Entered '+nm+' — a new frame was pushed.':ev.kind==='return'?nm+(ev.ret?' returns '+ev.ret:' finishes')+' — its frame is popped next.':ev.kind==='exception'?'An exception was thrown on line '+ev.line+'.':'About to run line '+ev.line+'.';
 traceStatus(what+' '+vs.map(function(v){return v.name+' = '+v.value;}).join(', '));}
function setup(){if(TR.events){return;}
 TR.events=PepJava.run(SRC2,{trace:true,maxTrace:4000}).trace||[];
 $('listing-2').innerHTML=SRC2.split('\n').map(function(l,i){return '<li data-line="'+(i+1)+'"><span class="ln">'+(i+1)+'</span><span class="mark" aria-hidden="true"></span><span>'+(esc(l)||' ')+'</span></li>';}).join('');
 function on(id,fn){$(id).addEventListener('click',function(){if(TR.st){fn();}});}
 on('trback-2',function(){if(TR.st.k>0){TR.st.k--;drawTrace();}});
 on('trstep-2',function(){if(TR.st.k<TR.events.length-1){TR.st.k++;TR.st.seen=Math.max(TR.st.seen,TR.st.k);drawTrace();d.dispatchEvent(new CustomEvent('pep-traced',{detail:2}));}else{traceStatus('End of the program: there are no more steps.');}});
 on('trstart-2',function(){TR.st.k=0;drawTrace();});}
/* The step where sum(1) is about to return 1. */
function stopIndex(){for(var k=0;k<TR.events.length;k++){var ev=TR.events[k],t=ev.frames[ev.frames.length-1];if(ev.kind==='return'&&t.name==='Main.sum'&&t.vars[0]&&t.vars[0].value==='1'){return k;}}return -1;}
var WHY={'3':'<code>sum(3)</code>, <code>sum(2)</code> and <code>sum(1)</code> are on the stack; <code>sum(0)</code> already returned 0 and its frame was popped.',
 '1':'<code>sum(3)</code> and <code>sum(2)</code> are still waiting below <code>sum(1)</code> for their calls to return.',
 '2':'Count <code>sum(1)</code> itself as well: it is still on the stack until its return finishes.',
 '4':'The <code>sum(0)</code> frame was popped when it returned 0, just before this step.'};
var NUM=/^(int|long|short|byte)$/;
function selfCalls(m){var out=[];PepJava.walk(m.node.body,function(n){if(n.k==='call'&&n.name===m.name&&(!n.obj||n.obj.typeRef)){out.push(n);}});return out;}
return {
acts:['context','trace','write'],
predict:{correct:'a',
 why:{
 a:'<code>sum(0)</code> returns 0, so <code>sum(1)</code> is 1 + 0, <code>sum(2)</code> is 2 + 1 and <code>sum(3)</code> is 3 + 3 = 6.',
 b:'3 is only the <code>n</code> of the first call; that call also adds whatever <code>sum(2)</code> returns.',
 c:'0 is returned by the innermost call only; each waiting call adds its own <code>n</code> on the way back.',
 d:'Each call passes <code>n - 1</code>, so the argument reaches 0, where the <code>if</code> returns without calling again.'}},
code:{
 2:{goals:['traced','frames'],
  init:function(){setup();TR.st={k:0,seen:0};return TR.st;},
  render:function(){drawTrace();},
  apply:function(x){var g=x.g,s=stopIndex();
   g.traced=TR.st.seen>=s?1:0;
   var m=x.mcq('frames','3',WHY);g.frames=m.state==='right'?1:0;
   var more=g.frames&&!g.traced?'Now step the tracer to where <code>sum</code> returns 1 and read the three <code>sum</code> rows in Call stack.':'';
   return m.html+(more?'<p>'+more+'</p>':'');}},
 3:{file:'Main.java',cls:'Main',goals:['method','call'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='error'||x.stage==='limit'||!x.r2||!x.r2.res){return null;}
  g.method=g.call=0;
  var res=x.r2.res,an=res.analysis,ones=an.methods.filter(function(m){return m.cls==='Main'&&m.name!=='main'&&m.stat&&m.params.length===1&&NUM.test(m.params[0]);});
  var rec=ones.filter(function(m){return selfCalls(m).length;}),m=rec[0];
  if(!ones.length){return 'Above '+C('main')+', declare a '+C('static')+' method with one '+C('int n')+' parameter.';}
  if(!m){return 'Your method does not call itself yet: after the base case, call it with '+C('n - 1')+'.';}
  /* LC-EDU-001: a parameter lowered before the self-call (n--; f(n); n = n - 1; n -= 1) is a changed argument: only a never-reassigned parameter passed back as-is counts as "the same n". */
  var pname=m.node.params[0].name,calls=selfCalls(m),reassigned=false;
  PepJava.walk(m.node.body,function(n){if((n.k==='assign'||n.k==='incdec')&&n.target&&n.target.k==='name'&&n.target.name===pname){reassigned=true;}});
  var same=!reassigned&&calls.every(function(c){var a=c.args[0];return a&&a.k==='name'&&a.name===pname;});
  if(same){return 'It calls itself with the same '+C(pname)+', so it never gets closer to the base case: pass '+C(pname+' - 1')+'.';}
  g.method=1;
  var bigger=calls.some(function(c){var a=c.args[0];return a&&a.k==='bin'&&a.op==='+';});
  if(x.stage==='norun'&&x.r2.thrown&&x.r2.thrown.cls==='StackOverflowError'){
   /* The practice runner stops near 1000 frames (sooner when the browser's own stack runs out); a JDK goes far deeper. If the method returns for a small n and main does not pass a negative n, the depth is the runner's limit, not a bug. */
   var mainM=an.methods.filter(function(k){return k.cls==='Main'&&k.name==='main';})[0],neg=false;
   if(mainM){PepJava.walk(mainM.node.body,function(n){if(n.k==='call'&&n.name===m.name){var a=n.args[0];if(a&&((a.k==='unary'&&a.op==='-')||(a.k==='lit'&&Number(a.v)<0))){neg=true;}}});}
   var small=!bigger&&!neg?x.probe('class PepProbe { public static void main(String[] a) { Main.'+m.name+'(5); } }'):null;
   if(small&&small.ran){return 'It ended in '+C('StackOverflowError')+', but '+C(m.name+'(5)')+' returns normally, so your base case works. This practice runner stops after about 1000 nested calls (sooner in some browsers), far fewer than a full JDK, so a call this deep is not supported here: call it with a smaller value, such as 10.';}
   return bigger?'It ended in '+C('StackOverflowError')+' (see Output): each call passes a bigger '+C(pname)+', so it moves away from the base case and never reaches it.':'It ended in '+C('StackOverflowError')+' (see Output): nothing stopped the calls. Check that the base case returns for '+C(pname+' == 0')+' and that each call moves toward it.';}
  if(x.stage!=='ran'){return null;}
  var fromMain=an.calls.some(function(c){return c.fromCls==='Main'&&c.from==='main'&&c.to===m.name;}),depth=res.depthMax['Main.'+m.name]||0;
  if(!fromMain){return C('main')+' does not call '+C(m.name)+' yet: call it with 3 or more and print the result.';}
  if(depth<3){return 'The call from '+C('main')+' goes only '+depth+' call'+(depth===1?'':'s')+' deep: call it with 3 or more.';}
  if(!got.length){return 'It runs, but nothing is printed: print the result in '+C('main')+', or print inside the method.';}
  g.call=1;
  return 'It goes '+depth+' calls deep, stops at the base case and prints its output.';}}}
};})();
