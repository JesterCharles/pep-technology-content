var TOPIC={
acts:['warmup','hello','badge','report','banner'],
predict:{correct:'nothing',
 why:{
 nothing:'When <code>javac</code> succeeds it prints nothing and quietly writes <code>Hello.class</code>. Silence means it worked: you see messages only when something is wrong.',
 out:'<code>javac</code> only compiles. Nothing runs, so nothing prints, until you use the <code>java</code> command.',
 msg:'<code>javac</code> has no success message. If it prints anything, it is an error or a warning.',
 list:'It writes <code>Hello.class</code> without listing it. <code>ls</code> shows the new file.'}},
/* Each code activity: its file, the goals its checklist ticks, and how a run moves them. */
code:{
 2:{file:'Hello.java',cls:'Hello',goals:['out','two','one'],want:'Hello, Java!',term:function(x){var r=x.r,E=x.E,C=x.C,w=x.cfg.want,cmd=x.cmd,msg='';
  if(r.empty){msg='Nothing to run: type a command, then press <kbd>Enter</kbd>.';}
  else if(r.unsupported){msg='That was not run. This terminal runs '+C('javac')+', '+C('java')+' and '+C('ls')+'.';}
  else if(r.limit){msg='The practice compiler cannot read part of '+C(x.cfg.file)+' (see the terminal). This is its limit, not a mistake in your code. Write it the way the example on the left does.';}
  else if(r.ls){msg=Object.keys(E.fs.classes).length?C('Hello.class')+' is the compiled file '+C('javac')+' wrote.':'Only the source file so far. '+C('javac')+' adds a '+C('.class')+' file when it compiles.';}
  else if(r.javacClassName){msg=C('javac')+' takes the file name, with '+C('.java')+' at the end.';}
  else if(r.missing&&cmd[0]==='javac'){msg='There is no file by that name here. Names are case-sensitive: the file is '+C(x.cfg.file)+'.';}
  else if(r.dotClass){msg=C('java')+' takes the class name, without '+C('.class')+': '+C('java Hello')+'.';}
  else if(r.missing){msg=Object.keys(E.fs.classes).length?'There is no class by that name. Names are case-sensitive: the class is '+C('Hello')+'.':'There is no '+C('Hello.class')+' yet: compile first with '+C('javac Hello.java')+'.';}
  else if(r.compile&&!r.compile.ok){var dg=r.compile.diags[0];msg='It did not compile, so nothing ran. Line '+x.lineOf(dg.pos)+': '+C(dg.msg)+'. '+x.esc(x.plain(dg.msg));}
  else if(r.compiled){msg=C('javac')+' printed nothing, so it worked: it wrote '+C('Hello.class')+'. Now run the class.';x.g.compiled=1;}
  else if(r.launch&&r.launch.nomain){msg='It compiled, but there is no '+C('main')+' method to start from. Write '+C('main')+' inside the class, as in '+C('Welcome')+' on the left'+(r.sourceMode?'.':', then compile again.');}
  else if(r.ran){var ok=r.out===w+'\n'||r.out===w;
   if(!ok){msg='It ran and printed '+(r.out?C(r.out.replace(/\n$/,'')):'nothing')+'. The task asks for exactly '+C(w)+'.'+(r.stale?' You changed '+C('Hello.java')+' after compiling: '+C('java')+' runs the last compiled '+C('Hello.class')+', so compile again.':'');}
   else{x.g.out=1;
    if(r.sourceMode){x.g.one=1;msg=C('java Hello.java')+' compiled it in memory and ran it, in one step. No '+C('.class')+' file was written.';}
    else{x.g.two=1;msg=C('java Hello')+' ran the compiled class.'+(r.stale?' (It ran the version you last compiled.)':'');}
    var l=x.left();if(l.length){msg+=' Next: '+(l[0]==='one'?'run the source file in one step.':'compile with '+C('javac')+', then run the class with '+C('java')+'.');}}}
  return msg;}},
 3:{file:'Badge.java',cls:'Badge',goals:['l1','l2'],lines:['Name: Ana','Team: Payments'],check:function(x){return x.stage==='ran'?twoLines(x,'the table on the left says which statement ends the line.'):null;}},
 4:{file:'Report.java',cls:'Report',goals:['first','next','both'],lines:['Report ready','Report sent'],plain:false,check:function(x){var C=x.C,g=x.g,want=x.cfg.lines,got=x.got;
  if(x.stage==='error'){if(!g.first&&!x.parse){g.first=1;}
   return g.first?'One error fixed. '+C('javac')+' found the next one: read its first line in Output, then fix that line.':'Read the first line of the error in Output: the file, the line number, then the cause. The table on the left says what the cause means.';}
  if(x.stage==='norun'||x.stage==='ran'){g.first=1;g.next=1;}
  if(x.stage!=='ran'){return null;}
  g.both=(got.length===2&&got[0]===want[0]&&got[1]===want[1])?1:0;
  return g.both?'It compiles and prints both lines.':'It compiles now, but it prints '+(got.length?C(got.join(' / ')):'nothing')+'. The program should still print '+C(want[0])+' and then '+C(want[1])+'.';}},
 5:{file:'Banner.java',cls:'Banner',goals:['runs','l1','l2'],lines:['== Payments build ==','Status: passing'],check:function(x){
  if(x.stage==='norun'){x.g.runs=0;return null;}
  if(x.stage!=='ran'){return null;}
  x.g.runs=1;return twoLines(x,'use the print statement that ends the line.');}}}
};
/* Two exact output lines: ticks l1 and l2 from what ran, and names the first difference. */
function twoLines(x,oneLineTip){var C=x.C,g=x.g,got=x.got,want=x.cfg.lines;
 g.l1=got[0]===want[0]?1:0;g.l2=(got[1]===want[1]&&got.length===2)?1:0;
 if(g.l1&&g.l2){return 'Output matches: two lines, exactly as asked.';}
 if(got.length===1&&got[0]===want[0]+want[1]){return 'Both texts came out on one line: '+C(got[0])+'. The first print left the next one on the same line; '+oneLineTip;}
 if(!g.l1){return 'The first line reads '+(got.length?C(got[0]):'nothing')+'. It should read '+C(want[0])+'.';}
 if(got.length>2||(got.length===2&&got[1]!==want[1])){return got.length>2?'There is more output than the two lines: line '+(got[1]===''?'2 is empty':'3 reads '+C(got[2]))+'. Print exactly two lines.':'The second line reads '+C(got[1])+'. It should read '+C(want[1])+'.';}
 return 'Only one line printed. Print '+C(want[1])+' on the second line.';}
