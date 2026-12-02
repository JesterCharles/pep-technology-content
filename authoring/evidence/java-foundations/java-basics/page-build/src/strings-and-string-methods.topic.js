var TOPIC={
acts:['warmup','build','methods','email'],
predict:{correct:'a',
 why:{
 a:'Positions in a <code>String</code> count from 0, so <code>J</code> is at 0 and <code>a</code> is at 1.',
 j:'<code>J</code> is at position 0. Position 1 is the second character.',
 v:'<code>v</code> is the third character, at position 2.',
 err:'Position 1 exists in a 4-letter word. Only a position of 4 or more, or a negative one, would stop the program.'}},
plain:function(msg){
 if(/^unclosed text block/.test(msg))return 'A text block needs a closing <code>"""</code>.';
 if(/cannot be converted to/.test(msg))return 'The value is a different kind from the variable\'s type: a <code>String</code> method may return a number or a character instead of text.';
 return '';},
code:{
 2:{file:'Label.java',cls:'Label',goals:['label','notice'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var want0='Hopper, Grace - seat 12',p=x.probe({first:'Ada',last:'King',seat:3}),probeOk=!!(p&&p.got[0]==='King, Ada - seat 3');
  g.label=got[0]===want0&&probeOk?1:0;
  g.notice=/"""/.test(x.src.replace(/\/\/[^\n]*/g,''))&&got[1]==='Gate 7'&&got[2]==='Boarding now'&&got.length===3?1:0;
  if(!g.label){if(got[0]===want0){return 'The label reads right, but it does not change when '+C('first')+', '+C('last')+' or '+C('seat')+' change. Build it from the three variables.';}
   if(got[0]==='Hopper, Grace - seat '){return 'The seat number is missing at the end of the label.';}
   return 'The first line reads '+(got[0]?C(got[0]):'nothing')+'. It should read '+C(want0)+'.';}
  if(!g.notice){if(!/"""/.test(x.src.replace(/\/\/[^\n]*/g,''))){return 'The label is right. Now write '+C('notice')+' as a text block, between '+C('"""')+' marks.';}
   if(got.length===3&&/^\s/.test(got[1])&&/^\s/.test(got[2])&&got[1].trim()==='Gate 7'&&got[2].trim()==='Boarding now'){return 'Each line starts with spaces: the closing '+C('"""')+' sits left of the text, and its position sets the indentation. Line it up with the text.';}
   return 'The notice prints '+(got.length>1?C(got.slice(1).join(' / ')):'nothing')+'. It should print '+C('Gate 7')+' on one line and '+C('Boarding now')+' on the next.';}
  return 'Both match: the label comes from the variables, and the notice is a text block.';}},
 3:{file:'Username.java',cls:'Username',goals:['name','initials'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage!=='ran'){return null;}
  var p=x.probe({raw:'  bob.smith '}),pg=p?p.got:[];
  g.name=got[0]==='[ada.lovelace]'&&pg[0]==='[bob.smith]'?1:0;
  g.initials=got[1]==='ADA'&&pg[1]==='BOB'&&got.length===2?1:0;
  if(!g.name){if(/^\[\s/.test(got[0]||'')||/\s\]$/.test(got[0]||'')){return C('name')+' still has its spaces: '+C('name.strip()')+' makes a new, clean '+C('String')+', but nothing keeps it. Keep the result in '+C('name')+'.';}
   return 'The first line reads '+(got[0]?C(got[0]):'nothing')+'. It should read '+C('[ada.lovelace]')+'.';}
  if(!g.initials){if(got[1]==='ADA'){return C('initials')+' prints '+C('ADA')+', but it does not come from '+C('name')+'. Take the first three letters of '+C('name')+'.';}
   if(got[1]==='ada'){return 'The letters are right but not in capitals. Change their case, and keep the result.';}
   if(/^[A-Za-z.]{1,2}$/.test(got[1]||'')||/^[A-Za-z.]{4}$/.test(got[1]||'')){return C('initials')+' has '+(got[1]||'').length+' letters. '+C('substring')+' stops before its second number, so count from 0.';}
   return 'The second line reads '+(got[1]?C(got[1]):'nothing')+'. It should read '+C('ADA')+'.';}
  return 'Both match: the cleanup is kept, and the initials come from '+C('name')+'.';}},
 4:{file:'Email.java',cls:'Email',goals:['at','user','domain'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='norun'&&x.r2&&x.r2.thrown){return 'The program stopped with an exception, an error while it runs (see Output): a position is past the end of the text, or negative. Check the numbers you give '+C('substring')+'.';}
  if(x.stage!=='ran'){return null;}
  var p=x.probe({email:'Ada.King@uni.ac.uk'}),pg=p?p.got:[];
  g.at=got[0]==='12'&&pg[0]==='8'?1:0;
  g.user=got[1]==='grace.hopper'&&pg[1]==='ada.king'?1:0;
  g.domain=got[2]==='navy.mil'&&pg[2]==='uni.ac.uk'&&got.length===3?1:0;
  if(!g.at){return got[0]==='12'?C('at')+' prints 12, but it does not change for another address. Find the '+C('@')+' in '+C('email')+'.':C('at')+' prints '+(got[0]?C(got[0]):'nothing')+'. It should be the position of the '+C('@')+', 12.';}
  if(!g.user){if(got[1]==='Grace.Hopper'){return C('user')+' still has capitals. '+C('toLowerCase()')+' gives a new '+C('String')+': keep that one in '+C('user')+'.';}
   if(got[1]==='grace.hoppe'||got[1]==='Grace.Hoppe'){return C('user')+' is one letter short: '+C('substring')+' already stops before the position you give it.';}
   return C('user')+' prints '+(got[1]?C(got[1]):'nothing')+'. It should print '+C('grace.hopper')+', worked out from '+C('email')+'.';}
  if(!g.domain){if(got[2]==='@navy.mil'){return C('domain')+' starts with the '+C('@')+'. Start one position after it.';}
   return C('domain')+' prints '+(got[2]?C(got[2]):'nothing')+'. It should print '+C('navy.mil')+', worked out from '+C('email')+'.';}
  return 'All three parts match, for this address and for another one.';}}}
};
