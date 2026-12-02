var TOPIC={
acts:['warmup','order','conditions','seats'],
predict:{correct:'a',
 why:{
 a:'<code>items / 2</code> divides two <code>int</code> values, so it keeps only the whole part, 3, and <code>items % 2</code> gives the remainder, 1.',
 b:'Two <code>int</code> values divide as whole numbers, so there is no <code>.5</code>, and <code>%</code> gives the remainder, which is 1 here.',
 c:'<code>%</code> gives a whole-number remainder for <code>int</code> values, and <code>/</code> drops the fraction.',
 d:'Joining numbers with text using <code>+</code> is allowed, so it compiles.'}},
plain:function(msg){
 if(/^bad operand types for binary operator '(&&|\|\|)'/.test(msg))return '<code>&amp;&amp;</code> and <code>||</code> join two <code>boolean</code> values. Each side needs to be a comparison or another true-or-false value.';
 if(/^bad operand type/.test(msg))return '<code>!</code> flips a <code>boolean</code> value; it does not work on a number.';
 if(/cannot be converted to boolean/.test(msg))return 'A condition must be true or false. Compare with <code>==</code> rather than assign with <code>=</code>.';
 return '';},
code:{
 2:{file:'Packing.java',cls:'Packing',goals:['total','boxes','left','points'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var p=x.probe({cups:10}),pg=p?p.got:[],noComments=x.src.replace(/\/\/[^\n]*/g,'');
  g.total=got[0]==='76'&&pg[0]==='37'?1:0;
  var bl=/^(-?\d+) boxes, (-?\d+) left$/.exec(got[1]||''),pb=/^(-?\d+) boxes, (-?\d+) left$/.exec(pg[1]||'');
  g.boxes=bl&&bl[1]==='5'&&pb&&pb[1]==='2'?1:0;g.left=bl&&bl[2]==='3'&&pb&&pb[2]==='2'?1:0;
  g.points=/\bpoints\s*\+=/.test(noComments)&&got[2]==='176'&&pg[2]==='137'?1:0;
  /* Right for the default run but not for the probe's 10 cups: say so instead of quoting the default value back. */
  function fixed(name,v,from){return C(name)+' reads '+v+' here, but not when the number of cups changes. Work it out from '+from+'.';}
  if(!g.total&&got[0]==='76'){return fixed('total','76',C('cups')+', '+C('price')+' and '+C('fee'));}
  if(!g.total){return got[0]==='44'?C('total')+' prints 44: '+C('price * fee')+' was worked out first, so the fee was multiplied. Write the total so the cups are multiplied by the price, and the fee is added once.':C('total')+' prints '+(got[0]?C(got[0]):'nothing')+'. It should print 76, worked out from the variables.';}
  if(!g.boxes&&bl&&bl[1]==='5'){return fixed('boxes','5',C('cups')+' and '+C('perBox'));}
  if(!g.left&&g.boxes&&bl&&bl[2]==='3'){return fixed('left','3',C('cups')+' and '+C('perBox'));}
  if(!g.boxes){return 'The boxes read '+(bl?C(bl[1]):'nothing')+'. 23 cups at 4 to a box fill 5 whole boxes: which operator gives the whole fours?';}
  if(!g.left){return 'The cups left read '+(bl?C(bl[2]):'nothing')+'. After 5 full boxes, 3 cups are left: which operator gives what is left over?';}
  if(!g.points){return /\bpoints\s*\+=/.test(noComments)?C('points')+' prints '+(got[2]?C(got[2]):'nothing')+'. Add '+C('total')+' to it, so it reads 176.':'Add '+C('total')+' to '+C('points')+' with a compound assignment, where the TODO is.';}
  return 'All four values match, and they still match for another number of cups.';}},
 3:{file:'Discount.java',cls:'Discount',goals:['free','big'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='norun'&&x.r2&&x.r2.thrown){g.big=0;return 'It stopped with '+C('ArithmeticException: / by zero')+': '+C('total / count')+' ran while '+C('count')+' was 0. A check placed before it, on the left of '+C('&&')+', can stop it from running.';}
  if(x.stage!=='ran'){return null;}
  var parts=(got[0]||'').split(' '),cases=[[{total:40},'false'],[{member:false},'false'],[{total:50},'true']],okFree=parts[0]==='true',bigOk=parts[1]==='false'&&got.length===1;
  cases.forEach(function(c){var p=x.probe(c[0]);if(!p||!p.ran||(p.got[0]||'').split(' ')[0]!==c[1]){okFree=false;}});
  var p4=x.probe({count:4});if(!p4||!p4.ran||(p4.got[0]||'').split(' ')[1]!=='true'){bigOk=false;}
  var p0=x.probe({count:0,total:0});if(!p0||!p0.ran){bigOk=false;}
  g.free=okFree?1:0;g.big=bigOk?1:0;
  if(!g.free){return parts[0]!=='true'?C('free')+' prints '+(parts[0]?C(parts[0]):'nothing')+'. With a total of 76 and a member, it should be true.':C('free')+' is true here, but the check found an order where it is wrong: it must need both a total of at least 50 and a member.';}
  if(!g.big){return p4&&p4.ran&&(p4.got[0]||'').split(' ')[1]!=='true'?'The guard now stops '+C('big')+' even when there are items: with 4 items and a total of 76 it should be true. Keep the comparison after the guard.':C('big')+' should print false when '+C('count')+' is 0, and still compare the average when there are items.';}
  return 'Both match: '+C('free')+' needs both rules, and the guard runs first, so nothing divides by 0.';}},
 4:{file:'Seats.java',cls:'Seats',goals:['aisle','allowed'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  function val(p,k){var m=p&&p.got[k]?/ (true|false)$/.exec(p.got[k]):null;return m?m[1]:null;}
  var me={got:got},aisleCases=[[{seat:18},'false'],[{seat:20},'true'],[{seat:21},'true'],[{seat:23},'false']],allowCases=[[{age:20,guardian:false},'true'],[{age:15,guardian:false},'false'],[{age:18,guardian:false},'true']];
  var aOk=val(me,0)==='true',lOk=val(me,1)==='true'&&got.length===2,aBad=null,lBad=null;
  aisleCases.forEach(function(c){if(val(x.probe(c[0]),0)!==c[1]){aOk=false;if(!aBad)aBad=c;}});
  allowCases.forEach(function(c){if(val(x.probe(c[0]),1)!==c[1]){lOk=false;if(!lBad)lBad=c;}});
  g.aisle=aOk?1:0;g.allowed=lOk?1:0;
  if(!g.aisle){return aBad?'For seat '+aBad[0].seat+', '+C('aisle')+' should be '+aBad[1]+' ('+C(aBad[0].seat+' % 4')+' is '+(aBad[0].seat%4)+'). Test the remainder for both 0 and 1.':C('aisle')+' should be true for seat 17, which leaves 1.';}
  if(!g.allowed){return lBad?'For age '+lBad[0].age+(lBad[0].guardian?' with':' without')+' a guardian, '+C('allowed')+' should be '+lBad[1]+'. Either rule on its own is enough.':C('allowed')+' should be true for age 16 with a guardian.';}
  return 'Both rules hold for this seat and age, and for the other seats and ages the check tried.';}}}
};
