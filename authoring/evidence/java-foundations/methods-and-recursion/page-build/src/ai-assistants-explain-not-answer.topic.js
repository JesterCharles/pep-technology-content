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
  var typed=args.some(function(a){return /^\s*"?-?[\d.]+[dDfF]?"?\s*$/.test(a);});
  var has3=got.some(function(l){return /(^|[^\d.])3$/.test(l);}),has35=got.some(function(l){return /3\.5$/.test(l);});
  g.run=has3&&has35&&!typed?1:0;
  if(typed){return 'Print the expressions themselves, such as '+C('7 / 2')+': the run is the evidence, not a number you type.';}
  if(!got.length||got.every(function(l){return l==='';})){return 'Nothing printed yet. Under the '+C('TODO')+', print '+C('7 / 2')+', then '+C('7 / 2.0')+', and run again.';}
  if(!has3){return 'Your run prints '+C(got.join(' / '))+'. Also print '+C('7 / 2')+', two '+C('int')+' values, on its own line.';}
  if(!has35){return 'Your run prints '+C(got.join(' / '))+'. Now also print '+C('7 / 2.0')+' and compare the two lines.';}
  return 'Your run prints both. Compare the two lines with the claim, then answer the question below.';},
  apply:function(x){
   var m=x.mcq('a2','b',{
    a:'Not quite. Run the experiment again and read Output: the first line is 3, not 3.5.',
    b:'When both operands are <code>int</code>, <code>/</code> is integer division and discards the remainder; the Java Language Specification says integer division rounds toward zero. With a <code>double</code> operand the result is 3.5.',
    c:'Not quite. Integer division in Java rounds toward zero, so 3.5 becomes 3, never 4.',
    d:'Not quite. Running the smallest example is exactly how to check a claim about behavior, and the official specification confirms the result.'});
   x.g.answer=m.state==='right'?1:0;
   var more=x.g.run?'':'Then run an experiment that prints '+x.C('7 / 2')+' and '+x.C('7 / 2.0')+'.';
   return m.html+(more?'<p>'+more+'</p>':'');}},
 3:{file:'Main.java',cls:'Main',goals:['int','dbl','verdict'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){g.int=g.dbl=g.verdict=0;return null;}
  g.int=got[0]==='3'?1:0;g.dbl=got[1]==='3.5'?1:0;g.verdict=got[2]==='false'&&got.length===3?1:0;
  if(!g.int){if(got[0]==='0'){return C('intRun')+' still holds 0. Record what '+C('7 / 2')+' printed in your Activity 2 run.';}
   if(got[0]==='4'){return 'Integer division drops the remainder; it never rounds up. Your run printed 3 for '+C('7 / 2')+'.';}
   return 'The first line reads '+(got[0]?C(got[0]):'nothing')+'. It should be what '+C('7 / 2')+' printed in your run.';}
  if(!g.dbl){if(got[1]==='0.0'){return C('doubleRun')+' still holds 0. Record what '+C('7 / 2.0')+' printed.';}
   if(got[1]==='3.0'){return 'With a '+C('double')+' operand, '+C('/')+' keeps the fraction: '+C('7 / 2.0')+' printed 3.5, not 3.0.';}
   return 'The second line reads '+(got[1]?C(got[1]):'nothing')+'. It should be what '+C('7 / 2.0')+' printed in your run.';}
  if(!g.verdict){if(got[2]==='true'){return 'Your record shows that '+C('7 / 2')+' printed 3, not 3.5, so the run contradicts the claim. Record that in '+C('supported')+'.';}
   return 'The third line reads '+(got[2]?C(got[2]):'nothing')+'. It should be '+C('supported')+', and only those three lines should print.';}
  return 'Your record now shows what you asked, what the assistant claimed and what your run showed: the claim does not hold for two '+C('int')+' values.';}}}
};
