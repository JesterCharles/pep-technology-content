var TOPIC={
acts:['warmup','counted','while','queue'],
predict:{correct:'b',
 why:{
 b:'<code>i</code> starts at 0, and <code>i &lt;= 3</code> is still true when <code>i</code> is 3, so the loop runs for 0, 1, 2 and 3. Then <code>i</code> becomes 4 and the condition is false.',
 a:'That would need <code>i &lt; 3</code>. With <code>&lt;=</code>, 3 itself still passes the test.',
 c:'The start, <code>int i = 0</code>, means the first round prints 0.',
 d:'The loop starts at 0, not 1, and stops after 3, because 4 fails <code>i &lt;= 3</code>.'}},
plain:function(msg){
 if(/^unreachable statement/.test(msg))return 'Nothing after <code>break</code> or <code>continue</code> in the same block can ever run. Move this line before it.';
 if(/cannot be converted to boolean/.test(msg))return 'A loop condition must be true or false. Compare with <code>==</code> or <code>&lt;</code>, not assign with <code>=</code>.';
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
  /* Right for 100 but not for the probes: report the probe run, not the default run. */
  if(!g.repeat&&got[0]==='4 months, -20 left'&&got.length===1){var z=p0&&p0.got[0]!=='0 months, 0 left';
   return z?'With '+C('balance')+' 0 it prints '+(p0.got[0]?C(p0.got[0]):'nothing')+'. A loan of 0 should take no payment: repeat only while '+C('balance')+' is above 0.':
    'With '+C('balance')+' 60 it prints '+(p60&&p60.got[0]?C(p60.got[0]):'nothing')+'. It should print '+C('2 months, 0 left')+': repeat only while '+C('balance')+' is above 0.';}
  if(!g.repeat){return got[0]==='1 months, 70 left'?'Only one payment: '+C('if')+' runs its block once at most. The block needs to repeat while its test holds.':'Output reads '+(got[0]?C(got[0]):'nothing')+'. It should read '+C('4 months, -20 left')+'.';}
  if(!g.zero){return 'A loan of 0 prints '+(p0&&p0.got[0]?C(p0.got[0]):'nothing')+': the loop ran once before testing. Use the loop that checks its condition first, so a loan of 0 takes no payment.';}
  return 'It pays until nothing is owed, and a loan of 0 takes no payment.';}},
 4:{file:'Queue.java',cls:'Queue',goals:['range','skip','jam'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='norun'&&x.r2&&x.r2.stopped){return 'The loop never ended. Check its condition and update.';}
  if(x.stage!=='ran'){return null;}
  function want(last,skip,jam){var o=[];for(var t=1;t<=last;t++){if(t===jam)break;if(t%skip===0)continue;o.push(String(t));}o.push('Done');return o.join('|');}
  /* Probes: no jam at all (range), another skip value with no jam (skip), another jam value (jam). */
  var lines=function(p){return p&&p.ran?p.got:[];};
  var a=got.join('|'),noJam=lines(x.probe({jam:99})),short=lines(x.probe({last:7,jam:99})),skip3=lines(x.probe({skip:3,jam:99})),jam10=lines(x.probe({skip:3,jam:10}));
  var nums=got.filter(function(l){return /^\d+$/.test(l);}).map(Number),nj=noJam.filter(function(l){return /^\d+$/.test(l);}).map(Number);
  g.range=nums[0]===1&&got[got.length-1]==='Done'&&noJam.join('|')===want(20,5,99)&&short.join('|')===want(7,5,99)?1:0;
  g.skip=skip3.join('|')===want(20,3,99)&&nums.indexOf(5)<0&&nums.indexOf(10)<0?1:0;
  g.jam=a===want(20,5,14)&&jam10.join('|')===want(20,3,10)?1:0;
  if(nums[0]!==1){return 'The first line should be ticket 1.';}
  if(got[got.length-1]!=='Done'){return C('Done')+' should print once, after the loop.';}
  if(nums.indexOf(14)>=0){return 'Ticket 14 printed. Leave the loop as soon as you reach ticket '+C('jam')+', before its print, as the example does.';}
  if(!g.range){var stopAt=nj.length?nj[nj.length-1]+1:1;return nj.length&&stopAt%5===0?'With no jam the loop stops at ticket '+stopAt+', which it should only skip: a skipped ticket goes on with the next round instead of leaving the loop.':'With no jam, tickets should run all the way up to '+C('last')+'; check the loop condition.';}
  if(!g.skip){return nums.indexOf(5)>=0?'Ticket 5 printed. Skip tickets divisible by '+C('skip')+' before the print.':'Skipping works for 5, but not for other values of '+C('skip')+': test with the variable, not a number.';}
  if(!g.jam){return 'The loop should stop before ticket '+C('jam')+' for any value of it, not only 14. Test with the variable.';}
  return 'The queue prints as it should, and it still does with other values of '+C('skip')+' and '+C('jam')+'.';}}}
};
