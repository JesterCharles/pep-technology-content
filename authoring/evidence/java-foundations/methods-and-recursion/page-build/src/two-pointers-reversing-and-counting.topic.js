var TOPIC=(function(){
var d=document;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* Activity 2 tracer: main's trace view of reverse("drawer"), ported (non-debug branch of setupTrace and drawTrace). */
var SRC2=['public class Main {','    static String reverse(String s) {','        char[] chars = s.toCharArray();','        int i = 0;','        int j = chars.length - 1;','        while (i < j) {','            char tmp = chars[i];','            chars[i] = chars[j];','            chars[j] = tmp;','            i++;','            j--;','        }','        return new String(chars);','    }','','    public static void main(String[] args) {','        System.out.println(reverse("drawer"));','    }','}'].join('\n');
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
/* The step where reverse is about to run its return on line 13. */
function returnIndex(){for(var k=0;k<TR.events.length;k++){var ev=TR.events[k],t=ev.frames[ev.frames.length-1];if(t.name==='Main.reverse'&&ev.line===13){return k;}}return -1;}
var WHY={b:'The swaps use (0, 5), (1, 4) and (2, 3). Then <code>i</code> becomes 3 and <code>j</code> becomes 2; they have crossed, so <code>i &lt; j</code> is false.',
 a:'With an even length the indexes never sit on the same character: after (2, 3) they move to (3, 2).',
 c:'That is where indexes would end if each walked the whole word; this loop stops in the middle.',
 d:'At (2, 3) the condition is still true, so that pair is swapped and both indexes move once more.'};
/* Practice-run helpers for Activity 3. */
function methodsOf(an,ret){return an.methods.filter(function(m){return m.cls==='Main'&&m.name!=='main'&&m.stat&&m.type===ret&&m.params.length===1&&m.params[0]==='String';});}
function fromMain(an,name){return an.calls.some(function(c){return c.fromCls==='Main'&&c.from==='main'&&c.to===name;});}
function pickM(an,ret){var ms=methodsOf(an,ret);return ms.filter(function(m){return fromMain(an,m.name);})[0]||ms[0]||null;}
/* Two indexes: a loop whose condition compares two different variables, or a front index i that stops at the half (i < length / 2) with its back index as the mirror (length - 1 - i). */
function isN(e,v){return !!e&&e.k==='name'&&e.name===v;}
function mirror(loop,v){var hit=false;PepJava.walk(loop,function(e){if(e&&e.k==='bin'&&e.op==='-'&&(isN(e.b,v)||(e.a&&e.a.k==='bin'&&e.a.op==='-'&&isN(e.a.b,v)))){hit=true;}});return hit;}
function half(e){var hit=false;PepJava.walk(e,function(k){if(k&&k.k==='bin'&&k.op==='/'&&k.b&&k.b.k==='lit'&&Number(k.b.v)===2){hit=true;}});return hit;}
function twoIdx(m){var ok=false;PepJava.walk(m.node.body,function(n){if((n.k==='while'||n.k==='for'||n.k==='dowhile')&&n.cond&&n.cond.k==='bin'&&/^(<|<=|>|>=)$/.test(n.cond.op)){var a=n.cond.a,b=n.cond.b;
 if(a.k==='name'&&b.k==='name'&&a.name!==b.name){ok=true;}else if((a.k==='name'&&half(b)&&mirror(n,a.name))||(b.k==='name'&&half(a)&&mirror(n,b.name))){ok=true;}}});return ok;}
function nested(m){var hit=false;
 PepJava.walk(m.node.body,function(n){if(n.k==='while'||n.k==='for'||n.k==='dowhile'){PepJava.walk(n.body,function(k){if(k.k==='while'||k.k==='for'||k.k==='dowhile'){hit=true;}});}});return hit;}
function q(s){return '"'+s+'"';}
function probe(x,name,words){var p=x.probe('class PepProbe { public static void main(String[] a) { '+words.map(function(w){return 'System.out.println("[" + Main.'+name+'('+q(w)+') + "]");';}).join(' ')+' } }');
 if(!p){return null;}p.vals=p.got.map(function(l){return l.replace(/^\[|\]$/g,'');});return p;}
function sorted(s){return s.split('').sort().join('');}
/* FUS-TWP-03: why a reverse gives the word back unchanged: it returns its own parameter, or no loop assigns an array
   element (a call of a method of its own inside the loop, such as swap(chars, i, j), counts as a possible swap). */
function isLoop(n){return n.k==='while'||n.k==='for'||n.k==='do'||n.k==='dowhile'||n.k==='foreach';}
function loops(m){var hit=false;PepJava.walk(m.node.body,function(n){if(isLoop(n)){hit=true;}});return hit;}
function swaps(m){var hit=false;PepJava.walk(m.node.body,function(n){if(isLoop(n)){PepJava.walk(n.body,function(e){if((e.k==='assign'&&e.target&&e.target.k==='index')||(e.k==='call'&&!e.obj)){hit=true;}});}});return hit;}
function same(m){var p=m.node.params[0]&&m.node.params[0].name,rs=[];PepJava.walk(m.node.body,function(n){if(n.k==='return'){rs.push(n.e);}});
 return !!p&&rs.length>0&&rs.every(function(e){while(e&&e.k==='paren'){e=e.e;}return isN(e,p);});}
/* MRS-TWP-01: the count diagnosis reads the loop: the two-index loop, whether each index moves, a loop over the whole word. */
function idxLoop(m){var L=null;PepJava.walk(m.node.body,function(n){var c=n.cond;if(!L&&(n.k==='while'||n.k==='for'||n.k==='do')&&c&&c.k==='bin'&&/^(<|<=|>|>=)$/.test(c.op)&&c.a.k==='name'&&c.b.k==='name'&&c.a.name!==c.b.name){L=n;}});return L;}
function moved(L,v){var hit=false;PepJava.walk(L,function(e){if((e.k==='incdec'||e.k==='assign')&&isN(e.target,v)){hit=true;}});return hit;}
function whole(m){var hit=false;PepJava.walk(m.node.body,function(n){if((n.k==='while'||n.k==='for'||n.k==='do')&&n.cond&&!half(n.cond)){PepJava.walk(n.cond,function(e){if((e.k==='call'||e.k==='field')&&e.name==='length'){hit=true;}});}});return hit;}
/* MRS-TWP-02: name the first probe word that came out wrong, with what it gave and what it should give. */
function wrongWord(x,name,words,want,vals,thrown,odd){var C=x.C,k=0;while(k<words.length-1&&vals[k]===want[k]){k++;}
 var w=words[k],str=want.some(function(v){return isNaN(Number(v));}),show=function(v){return C(str?q(v):v);};
 var call=C(name+'('+q(w)+')'),gave=vals[k]===undefined?(thrown?' stops with '+C(thrown):' gives nothing'):' gives '+show(vals[k]);
 var why=w===''?' The empty word has no characters, so the loop body must not run at all.':odd&&w.length%2?' With an odd length the two indexes meet on the middle character, which has no other character to pair with.':'';
 return call+gave+'; it should give '+show(want[k])+'.'+why;}
return {
acts:['context','trace','write'],
predict:{correct:'c',
 why:{
 a:'Each pass moves both indexes, so they cover the word from both ends at once and meet after far fewer passes.',
 b:'That is one pass too many. List the (<code>i</code>, <code>j</code>) pairs from (0, 4) and stop at the first pair where <code>i &lt; j</code> is false.',
 c:'The loop runs for (0, 4) and (1, 3). Then <code>i</code> and <code>j</code> are both 2, <code>i &lt; j</code> is false, and the loop stops.',
 d:'4 is the starting value of <code>j</code>, not the number of passes.'}},
code:{
 2:{goals:['traced','pick'],
  init:function(){setup();TR.st={k:0,seen:0};return TR.st;},
  render:function(){drawTrace();},
  apply:function(x){var g=x.g;
   g.traced=TR.st.seen>=returnIndex()?1:0;
   var m=x.mcq('ij','b',WHY);g.pick=m.state==='right'?1:0;
   var more=g.pick&&!g.traced?'Now step the tracer to line 13 and read <code>i</code> and <code>j</code> in the Variables pane.':'';
   return m.html+(more?'<p>'+more+'</p>':'');}},
 3:{file:'Main.java',cls:'Main',goals:['reverse','count','calls'],check:function(x){var C=x.C,g=x.g,got=x.got;
  /* MRS-TWP-03: .length() on an array is javac's "cannot find symbol"; say what to write instead. */
  var al=x.stage==='error'&&(x.diags||[]).filter(function(dg){return dg.arrLen;})[0];
  if(al){return 'It did not compile. Line '+al.line+': '+C('cannot find symbol')+'. '+C(al.arrLen.name)+' is a '+C(al.arrLen.type)+', and an array has a '+C('length')+' field, not a '+C('length()')+' method: write '+C(al.arrLen.name+'.length')+', without parentheses.';}
  if(x.stage==='error'||x.stage==='limit'||!x.r2||!x.r2.res){return null;}
  g.reverse=g.count=g.calls=0;
  var an=x.r2.res.analysis,rv=pickM(an,'String'),ct=pickM(an,'int'),msgs=[];
  /* Reversal: main's two words plus an even pair, one letter and the empty word. */
  var RW=['drawer','level','ab','a',''],RX=['reward','level','ba','a',''];
  if(!rv){msgs.push('Add a '+C('static String')+' method that takes a '+C('String')+' and returns it reversed.');}
  else{var pr=probe(x,rv.name,RW),rOk=pr&&pr.ran&&RX.every(function(w,k){return pr.vals[k]===w;}),r2=twoIdx(rv);
   g.reverse=rOk&&r2?1:0;
   if(!g.reverse){var t=pr&&pr.thrown,v=pr?pr.vals[0]:null;
    msgs.push(!pr?C(rv.name)+' could not be called with a word: keep one '+C('String')+' parameter.':
     /IndexOutOfBounds/.test(t||'')?C(rv.name)+' stopped with '+C(t)+': an index went outside the word. With an even length '+C('i')+' and '+C('j')+' cross without ever being equal, so loop while '+C('i < j')+'.':
     pr.stopped?'The loop in '+C(rv.name)+' never ends: move '+C('i')+' up and '+C('j')+' down on each pass.':
     rOk?'That reverses the word, but this task asks for two indexes, one starting at each end: loop while the front index is below the back one, and swap '+C('chars[i]')+' and '+C('chars[j]')+'.':
     /* FUS-TWP-03: an unchanged word is "swapped twice" only when a loop does swap array elements and the method returns
        the array, not the parameter it was given. */
     v==='drawer'&&same(rv)?C(rv.name+'("drawer")')+' returns the word unchanged: '+C('return '+rv.node.params[0].name)+' gives back the '+C('String')+' it was given. Swap the characters in '+C('chars')+' and return '+C('new String(chars)')+'.':
     v==='drawer'&&!swaps(rv)?C(rv.name+'("drawer")')+' comes back unchanged: '+(loops(rv)?'nothing in the loop swaps':'there is no loop, so nothing swaps')+' '+C('chars[i]')+' and '+C('chars[j]')+'. Keep '+C('chars[i]')+' in a temporary variable, copy '+C('chars[j]')+' into '+C('chars[i]')+', then put the temporary into '+C('chars[j]')+'.':
     v==='drawer'?C(rv.name+'("drawer")')+' comes back unchanged: the loop runs past the middle, so every pair is swapped twice. Stop when '+C('i')+' and '+C('j')+' meet or cross.':
     v!==null&&sorted(v)!==sorted('drawer')?'Some letters are lost: '+C(rv.name+'("drawer")')+' gives '+C(v)+'. A character was overwritten before it was copied: keep one in a temporary variable first.':
     wrongWord(x,rv.name,RW,RX,pr.vals,pr.thrown,true));}}
  /* Count: main's two words plus words that catch the middle letter, every-pair counting and an empty word. */
  var CW=['drawer','level','abba','aaa','abcda',''],CX=['0','2','2','1','1','0'];
  if(!ct){msgs.push('Add a '+C('static int')+' method that takes a '+C('String')+' and returns the number of equal mirrored pairs.');}
  else{var pc=probe(x,ct.name,CW),cOk=pc&&pc.ran&&CX.every(function(w,k){return pc.vals[k]===w;}),c2=twoIdx(ct);
   g.count=cOk&&c2&&!nested(ct)?1:0;
   if(!g.count){var tc=pc&&pc.thrown,cv=pc?pc.vals:[],L=idxLoop(ct),still=L?[L.cond.a.name,L.cond.b.name].filter(function(v){return !moved(L,v);}):[];
    msgs.push(!pc?C(ct.name)+' could not be called with a word: keep one '+C('String')+' parameter.':
     /IndexOutOfBounds/.test(tc||'')?C(ct.name)+' stopped with '+C(tc)+': an index went outside the word, so the loop kept going after '+C('i')+' and '+C('j')+' crossed. Loop while '+C('i < j')+'.':
     pc.stopped?'The loop in '+C(ct.name)+' never ends: move '+C('i')+' up and '+C('j')+' down on each pass.':
     /* MRS-TWP-01: each diagnosis below reads the method's own loop, never the probe values. */
     nested(ct)?C(ct.name)+' compares characters that are not mirrors: compare each character only with its mirror, one pair per pass, in one loop.':
     L&&/^(<=|>=)$/.test(L.cond.op)?'Your loop runs while '+C(L.cond.a.name+' '+L.cond.op+' '+L.cond.b.name)+', so in an odd-length word such as '+C('"level"')+' it also runs with both indexes on the middle character, which pairs it with itself. Loop while '+C(L.cond.a.name+' '+L.cond.op.charAt(0)+' '+L.cond.b.name)+'.':
     L&&still.length?'The loop never changes '+still.map(function(v){return C(v);}).join(' or ')+': move both indexes on each pass, the front one up and the back one down.':
     cOk?'That counts the pairs, but this task asks for two indexes, one starting at each end: loop while the front index is below the back one.':
     !L&&whole(ct)?'The loop walks the whole word, so it compares each mirrored pair twice, once from each end. Use two indexes, one starting at each end, and loop while the front index is below the back one.':
     wrongWord(x,ct.name,CW,CX,cv,pc.thrown));}}
  /* main: both methods called, and the last value on each Output line reads reward, 0, level, 2. */
  var last=got.map(function(l){var w=l.trim().split(/\s+/);return w[w.length-1];}),want=['reward','0','level','2'];
  var called=rv&&ct&&fromMain(an,rv.name)&&fromMain(an,ct.name);
  g.calls=x.stage==='ran'&&called&&last.length===4&&want.every(function(w,k){return last[k]===w;})?1:0;
  if(!g.calls&&!msgs.length){msgs.push(!called?C('main')+' does not call both methods yet: print both results for '+C('"drawer"')+', then for '+C('"level"')+'.':
   x.stage!=='ran'?'It compiled, but stopped while running (see Output).':
   'Output reads '+(got.length?C(got.join(' / ')):'nothing')+'; it should print '+C('reward')+', '+C('0')+', '+C('level')+' and '+C('2')+', one per line.');}
  return msgs.length?msgs[0]:'Both methods work with two indexes, for these words and for others the check tried.';}}}
};})();
