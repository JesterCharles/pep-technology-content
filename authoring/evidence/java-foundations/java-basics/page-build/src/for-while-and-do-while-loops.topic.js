var TOPIC={
acts:['warmup','counted','while','queue'],
predict:{correct:'b',
 why:{
 b:'<code>i</code> starts at 0, and <code>i &lt;= 3</code> is still true when <code>i</code> is 3, so the loop runs for 0, 1, 2 and 3. Then <code>i</code> becomes 4 and the condition is false.',
 a:'That would need <code>i &lt; 3</code>. With <code>&lt;=</code>, 3 itself still passes the test.',
 c:'The start, <code>int i = 0</code>, means the first round prints 0.',
 d:'The loop starts at 0, not 1, and stops after 3, because 4 fails <code>i &lt;= 3</code>.'}},
plain:function(msg){
 if(/^unreachable statement/.test(msg))return 'Nothing after break or continue in the same block can ever run. Move this line before it.';
 if(/cannot be converted to boolean/.test(msg))return 'A loop condition must be true or false. Compare with == or <, not assign with =.';
 return '';},
code:{
 2:{file:'Reminders.java',cls:'Reminders',goals:['start','stop','step'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='norun'&&x.r2&&x.r2.stopped){return 'The loop ran too long and was stopped: its condition never became false. Check that the update moves '+C('day')+' toward the end.';}
  if(x.stage!=='ran'){return null;}
  var days=got.map(function(l){var m=/^Reminder on day (-?\d+)$/.exec(l);return m?+m[1]:null;});
  var clean=days.every(function(d){return d!==null;});
  g.start=clean&&days[0]===7?1:0;g.stop=clean&&days[days.length-1]===28&&days.every(function(d){return d<=28;})?1:0;
  g.step=clean&&days.length>1&&days.every(function(d,k){return k===0||d-days[k-1]===7;})&&days.every(function(d){return d%7===0;})?1:0;
  if(!clean){return 'Output has lines that are not reminders. Change only the '+C('for')+' line.';}
  if(!g.start){return 'The first reminder is on day '+days[0]+'. It should be on day 7.';}
  if(!g.step){return 'The reminders come on days '+C(days.slice(0,6).join(', ')+(days.length>6?', …':''))+'. They should come every 7 days.';}
  if(!g.stop){return days[days.length-1]===21?'The last reminder is on day 21: day 28 fails the condition, so the loop stops before it. Make the condition still true for 28.':'The last reminder is on day '+days[days.length-1]+'. It should be on day 28.';}
  return 'Reminders on days 7, 14, 21 and 28, and on no other day.';}},
 3:{file:'Loan.java',cls:'Loan',goals:['repeat','zero'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='norun'&&x.r2&&x.r2.stopped){return 'The loop never ended: '+C('balance')+' has to go down each round so the condition becomes false.';}
  if(x.stage!=='ran'){return null;}
  var p0=x.probe({balance:0}),p60=x.probe({balance:60});
  g.repeat=got[0]==='4 months, -20 left'&&p60&&p60.got[0]==='2 months, 0 left'&&got.length===1?1:0;
  g.zero=g.repeat&&p0&&p0.got[0]==='0 months, 0 left'?1:0;
  if(!g.repeat){return got[0]==='1 months, 70 left'?'Only one payment: '+C('if')+' runs its block once at most. The block needs to repeat while its test holds.':'Output reads '+(got[0]?C(got[0]):'nothing')+'. It should read '+C('4 months, -20 left')+'.';}
  if(!g.zero){return 'A loan of 0 prints '+(p0&&p0.got[0]?C(p0.got[0]):'nothing')+': the loop ran once before testing. Use the loop that checks its condition first, so a loan of 0 takes no payment.';}
  return 'It pays until nothing is owed, and a loan of 0 takes no payment.';}},
 4:{file:'Queue.java',cls:'Queue',goals:['range','skip','jam'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='norun'&&x.r2&&x.r2.stopped){return 'The loop never ended. Check its condition and update.';}
  if(x.stage!=='ran'){return null;}
  function want(last,skip,jam){var o=[];for(var t=1;t<=last;t++){if(t===jam)break;if(t%skip===0)continue;o.push(String(t));}o.push('Done');return o.join('|');}
  var a=got.join('|'),pA=x.probe({skip:3,jam:10}),pB=x.probe({jam:99}),pC=x.probe({last:7,jam:99});
  var okA=a===want(20,5,14),okB=pB&&pB.got.join('|')===want(20,5,99),okC=pC&&pC.got.join('|')===want(7,5,99),okP=pA&&pA.got.join('|')===want(20,3,10);
  var nums=got.filter(function(l){return /^\d+$/.test(l);}).map(Number);
  g.range=nums[0]===1&&okB&&okC&&got[got.length-1]==='Done'?1:0;
  g.skip=g.range&&nums.indexOf(5)<0&&nums.indexOf(10)<0&&okP?1:0;
  g.jam=g.range&&okA&&okP&&nums.indexOf(14)<0?1:0;
  if(!g.range){return nums[0]!==1?'The first line should be ticket 1.':got[got.length-1]!=='Done'?C('Done')+' should print once, after the loop.':'With no jam, tickets should run all the way up to '+C('last')+'; check the loop condition.';}
  if(!g.skip){return nums.indexOf(5)>=0?'Ticket 5 printed. Skip tickets divisible by '+C('skip')+' before the print.':'Skipping works for 5, but not for other values of '+C('skip')+': use the variable, not a number.';}
  if(!g.jam){return nums.indexOf(14)>=0?'Ticket 14 printed, or tickets after it did. Leave the loop as soon as you reach ticket '+C('jam')+', before printing it.':'The loop should stop before ticket '+C('jam')+'. With the values given, the last ticket is 13.';}
  return 'The queue prints as it should, and it still does with other values of '+C('skip')+' and '+C('jam')+'.';}}}
};
