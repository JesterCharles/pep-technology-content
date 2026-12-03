var TOPIC={
acts:['why','check','record'],
predict:{correct:'b',
 why:{
 b:'javac needs a <code>return</code> on every path through the method. When <code>stock</code> is 10, neither branch runs, so the method would end with nothing to return.',
 a:'Returning from inside an <code>if</code> is fine. The problem is the path that has no <code>return</code> at all.',
 c:'javac does not work out which values <code>stock</code> can take, so with <code>&gt;=</code> an <code>if</code> / <code>else if</code> with no <code>else</code> still has a path with no <code>return</code>.',
 d:'Returning and printing are separate: the method gives a value back, and the caller decides whether to print it.'}},
plain:function(msg){
 if(/^possible lossy conversion|lossy conversion from double to int/.test(msg))return 'An '+'<code>int</code>'+' holds only whole numbers, so it cannot hold a value with a fractional part.';
 return '';},
code:{
 2:{file:'Main.java',cls:'Main',goals:['run','answer'],
  check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){g.run=0;return null;}
  var src=x.src.replace(/\/\/[^\n]*/g,''),args=[],m,re=/System\.out\.println\s*\(([^;]*)\)\s*;/g;
  while((m=re.exec(src))){args.push(m[1]);}
  /* A typed answer: a bare number, or a string literal holding only numbers ("3 3.5"). */
  var typed=args.some(function(a){return /^\s*"?-?[\d.]+[dDfF]?"?\s*$/.test(a)||/^\s*"[\d.\s-]*"\s*$/.test(a);});
  /* MRS-AI-01: both results may share one line ("3 3.5", "int: 3 and double: 3.5"): each is found as a whole number anywhere in Output. */
  var has3=got.some(function(l){return /(^|[^\d.])3(?![\d.])/.test(l);}),has35=got.some(function(l){return /(^|[^\d.])3\.5(?!\d)/.test(l);});
  g.run=has3&&has35&&!typed?1:0;
  if(typed){return 'Print the expressions themselves, such as '+C('7 / 2')+': the run is the evidence, not a number you type.';}
  if(!got.length||got.every(function(l){return l==='';})){return 'Nothing printed yet. Under the '+C('TODO')+', print '+C('7 / 2')+', then '+C('7 / 2.0')+', and run again.';}
  if(!has3){return 'Your run prints '+C(got.join(' / '))+'. Also print '+C('7 / 2')+', two '+C('int')+' values.';}
  if(!has35){return 'Your run prints '+C(got.join(' / '))+'. Now also print '+C('7 / 2.0')+' and compare the two results.';}
  return 'Your run prints both. Compare the two results with the claim, then answer the question below.';},
  apply:function(x){
   var m=x.mcq('a2','b',{
    a:'Not quite. Run the experiment again and read Output: the first line is 3, not 3.5.',
    b:'When both operands are <code>int</code>, <code>/</code> is integer division and discards the remainder; the Java Language Specification says integer division rounds toward zero. With a <code>double</code> operand the result is 3.5.',
    c:'Not quite. Integer division in Java rounds toward zero, so 3.5 becomes 3, never 4.',
    d:'Not quite. Running the smallest example is exactly how to check a claim about behavior, and the official specification confirms the result.'});
   x.g.answer=m.state==='right'?1:0;
   var more=x.g.run?'':'Then run an experiment that prints '+x.C('7 / 2')+' and '+x.C('7 / 2.0')+'.';
   return m.html+(more?'<p>'+more+'</p>':'');}},
 3:{goals:['ask','said','verified'],
  /* Main's structured record form: no editor; Restart (init) clears the selections. */
  init:function(){Array.prototype.forEach.call(document.querySelectorAll('#activity-3 select'),function(s){s.value='';});return {};},
  apply:function(x){var get=function(id){var e=document.getElementById(id);return e?e.value:'';},g=x.g,notes=[];
  g.ask=get('rec-ask')==='explain-no-code'?1:0;
  notes.push((g.ask?'<strong>Done:</strong> ':'<strong>Missing:</strong> ')+'the recorded request asks for an explanation without finished code.');
  g.said=get('rec-said')==='always-exact'?1:0;
  notes.push((g.said?'<strong>Done:</strong> ':'<strong>Missing:</strong> ')+'the record identifies the concrete claim made by the sample assistant reply.');
  var method=get('rec-method')==='run'||get('rec-method')==='jls';
  notes.push((method?'<strong>Done:</strong> ':'<strong>Missing:</strong> ')+'the verification method is a run or the official specification, not another unchecked assistant response.');
  var outputs=get('rec-int-result')==='3'&&get('rec-decimal-result')==='3.5';
  notes.push((outputs?'<strong>Done:</strong> ':'<strong>Missing:</strong> ')+'the record contains both observed results from the bounded experiment.');
  var comparison=get('rec-verdict')==='contradicted';
  notes.push((comparison?'<strong>Done:</strong> ':'<strong>Missing:</strong> ')+'the comparison matches the recorded claim and observations.');
  g.verified=method&&outputs&&comparison?1:0;
  return '<ul>'+notes.map(function(n){return '<li>'+n+'</li>';}).join('')+'</ul>';}}}
};
