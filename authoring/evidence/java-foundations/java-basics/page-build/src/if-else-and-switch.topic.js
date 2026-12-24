var TOPIC={
acts:['warmup','chain','fallthrough','region'],
predict:{correct:'both',
 why:{
 both:'These are two separate <code>if</code> statements, so Java tests both. 30 is over 25, so <code>hot</code> prints; 30 is over 15, so <code>warm</code> prints. The <code>else</code> belongs only to the second <code>if</code>.',
 hot:'That would be true of one chain, <code>if</code> … <code>else if</code>. Here the second <code>if</code> starts a new statement, so it is tested too.',
 warm:'The first <code>if</code> is tested on its own, and 30 is over 25, so <code>hot</code> prints first.',
 hotcold:'The <code>else</code> belongs to the second <code>if</code>, and it runs only when that test is false. 30 is over 15, so <code>cold</code> does not print.'}},
plain:function(msg){
 if(/does not cover all possible input values/.test(msg))return 'A <code>switch</code> expression must give a value for every input. Add a <code>default</code> case.';
 if(/^'else' without 'if'/.test(msg))return 'This <code>else</code> has no <code>if</code> just before it. With more than one statement in a branch, wrap them in <code>{ }</code>.';
 if(/might not have been initialized/.test(msg))return 'On some path through the branches this variable never gets a value.';
 return '';},
code:{
 2:{file:'Parcel.java',cls:'Parcel',goals:['heavy','light'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  function cost(p){var m=p&&p.got[0]?/costs (-?\d+)$/.exec(p.got[0]):null;return m?+m[1]:null;}
  var c25=cost({got:got}),c21=cost(x.probe({kg:21})),c20=cost(x.probe({kg:20})),c10=cost(x.probe({kg:10})),c6=cost(x.probe({kg:6})),c5=cost(x.probe({kg:5})),c3=cost(x.probe({kg:3}));
  var mid=c20===8&&c10===8&&c6===8;
  g.heavy=c25===15&&c21===15&&mid&&got.length===1?1:0;g.light=c5===4&&c3===4&&mid?1:0;
  var bare=x.src.replace(/\/\/[^\n]*/g,''),low=bare.search(/kg\s*>=?\s*[56]\b/),high=bare.search(/kg\s*>=?\s*[12]\d\b/);
  if(c25!==15){return c25===8&&low>=0&&(high<0||low<high)?'25 kg still costs 8: it passes '+C('kg > 5')+' first, and the chain stops at the first true test. Test the heaviest band first.':'25 kg costs '+(c25===null?'nothing':c25)+'. It should cost 15.';}
  /* Name only the weights that are wrong (e2e D1). */
  function wrong(ws,want){return ws.filter(function(w){return w[1]!==want;}).map(function(w){return w[0]+' kg costs '+(w[1]===null?'nothing':w[1]);}).join(' and one of ');}
  if(c21!==15){return 'A parcel of '+wrong([[21,c21]],15)+'. Every parcel over 20 kg should cost 15.';}
  if(!mid){return 'Over 20 kg is right now, but a parcel of '+wrong([[6,c6],[10,c10],[20,c20]],8)+'. Every parcel over 5 kg and up to 20 kg should cost 8.';}
  if(!g.light){return 'A parcel of '+wrong([[5,c5],[3,c3]],4)+'. Every parcel of 5 kg or less should cost 4.';}
  if(!g.heavy){return 'The costs are right. Print only the one line about the parcel.';}
  return 'Every band costs the right amount: the check tried 25, 21, 20, 10, 6, 5 and 3 kg.';}},
 3:{file:'Medal.java',cls:'Medal',goals:['p1','p2','p3'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var a=got.join('|'),b=(x.probe({place:2})||{got:[]}).got.join('|'),c=(x.probe({place:3})||{got:[]}).got.join('|'),o=(x.probe({place:7})||{got:[]}).got.join('|');
  g.p1=a==='Gold'?1:0;g.p2=b==='Silver'?1:0;g.p3=c==='Bronze'&&o==='Thanks for racing'?1:0;
  if(!g.p1){return got.length>1?'Place 1 prints '+C(got.join(' / '))+': after '+C('Gold')+' it runs on into the next case. End '+C('case 1')+' so it stops after its own line.':'Place 1 prints '+(a?C(a):'nothing')+'. It should print only '+C('Gold')+'.';}
  if(!g.p2){return 'Place 2 prints '+(b?C(b.replace(/\|/g,' / ')):'nothing')+'. It should print only '+C('Silver')+'.';}
  if(!g.p3){return c!=='Bronze'?'Place 3 prints '+(c?C(c.replace(/\|/g,' / ')):'nothing')+'. It should print only '+C('Bronze')+'.':'Place 7 prints '+(o?C(o.replace(/\|/g,' / ')):'nothing')+'. Any other place should print only '+C('Thanks for racing')+'.';}
  return 'Each place prints only its own line: the check tried places 1, 2, 3 and 7.';}},
 4:{file:'Region.java',cls:'Region',goals:['expr','map'],check:function(x){var C=x.C,g=x.g,got=x.got,src=x.src.replace(/\/\/[^\n]*/g,'');
  if(x.stage!=='ran'){return null;}
  g.expr=/\bregion\s*=\s*switch\s*\(\s*country\s*\)/.test(src)?1:0;
  var want={SE:'Nordic',NO:'Nordic',DK:'Nordic',DE:'EU',FR:'EU',US:'World',JP:'World'},bad=null;
  Object.keys(want).forEach(function(k){var p=k==='SE'?{got:got}:x.probe({country:k}),line=p&&p.got[0];if(!bad&&line!==k+' ships to '+want[k]){bad=[k,line];}});
  g.map=!bad&&got.length===1?1:0;
  if(!g.expr){return C('region')+' should be set by a '+C('switch')+' expression on '+C('country')+', written after '+C('region =')+'.';}
  if(bad){return 'For '+C(bad[0])+' it prints '+(bad[1]?C(bad[1]):'nothing')+'. It should print '+C(bad[0]+' ships to '+want[bad[0]])+'.';}
  return 'Every country gets its region: the check tried SE, NO, DK, DE, FR, US and JP.';}}}
};
