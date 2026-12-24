var TOPIC={
acts:['warmup','types','surprises','tickets'],
predict:{correct:'wrap',
 why:{
 wrap:'An <code>int</code> holds whole numbers only up to 2147483647, which is <code>Integer.MAX_VALUE</code>. Adding 1 goes past the top, and the value wraps around to the most negative <code>int</code>, with no error or warning.',
 big:'2147483648 does not fit in an <code>int</code>. The sum is worked out as an <code>int</code>, so it wraps around instead.',
 compile:'<code>javac</code> does not treat overflow as an error: <code>big + 1</code> is an <code>int</code> plus an <code>int</code>, which is allowed.',
 crash:'Java does not check <code>int</code> arithmetic for overflow while it runs. It wraps silently, which is why it surprises people.'}},
plain:function(msg){
 if(/^integer number too large/.test(msg))return 'This whole number is too big for an <code>int</code>. A bigger whole number needs a <code>long</code>, with an <code>L</code> after the number.';
 if(/possible lossy conversion from double to int/.test(msg))return 'A <code>double</code> does not fit in an <code>int</code> without losing its fraction. A cast says you mean to drop it.';
 if(/possible lossy conversion/.test(msg))return 'This value does not fit in the variable\'s type without losing part of it.';
 if(/^variable (\w+) is already defined/.test(msg))return 'This name is declared twice. To change an existing variable, assign it without a type in front.';
 if(/cannot be converted to/.test(msg))return 'The value is a different kind from the variable\'s type, such as text in double quotes for a <code>char</code> or a <code>boolean</code>.';
 if(/might not have been initialized/.test(msg))return 'The variable has no value yet. Give it a starting value when you declare it.';
 if(/^cannot find symbol/.test(msg))return 'Java does not know this name yet: declare it first, or check its spelling and capitals.';
 return '';},
code:{
 2:{file:'Booking.java',cls:'Booking',goals:['seats','views','kilos','paid','row'],check:function(x){
  if(x.stage==='error'){return undeclared(x,['seats','views','kilos','paid','row']);}
  if(x.stage!=='ran'){return null;}
  var C=x.C,g=x.g,got=x.got,vars=(x.r2&&x.r2.vars)||{},
   want=[['seats','int','28'],['views','long','8100000000'],['kilos','double','19.99'],['paid','boolean','true'],['row','char','B']],
   tips={seats:{'double':'is a <code>double</code>, so it prints '+C('28.0')+'. A count of seats is a whole number.','long':'works as a <code>long</code>, but a count this small fits an <code>int</code>, the usual type for counts.'},
    views:{'double':'is a <code>double</code>, so it prints as '+C('8.1E9')+', the way Java shows a large <code>double</code>. A count of views is a whole number.'},
    paid:{'String':'holds the text '+C('"true"')+'. A yes-or-no value is a <code>boolean</code>, written without quotes.'},
    row:{'String':'is a <code>String</code>: '+C('"B"')+' in double quotes is text. One character goes in single quotes.','int':'holds a number, not a letter.'}},first='';
  want.forEach(function(w,k){var v=vars[w[0]],ty=v?v.type:null,ok=got[k]===w[2]&&(!v||ty===w[1]);g[w[0]]=ok?1:0;
   if(!ok&&!first){first=v&&tips[w[0]]&&tips[w[0]][ty]?C(w[0])+' '+tips[w[0]][ty]:'Line '+(k+1)+' of Output reads '+(got[k]===undefined?'nothing':C(got[k]))+'. Check the type and value of '+C(w[0])+'.';}});
  return first||'All five values have the type that fits them.';}},
 3:{file:'Stats.java',cls:'Stats',goals:['avg','yearly','euros'],check:function(x){var C=x.C,g=x.g,got=x.got;
  if(x.stage==='error'&&/possible lossy conversion from double to int/.test(x.first.msg)){return 'It did not compile. Line '+x.lineOf(x.first.pos)+': '+C(x.first.msg)+'. A <code>double</code> does not go into an <code>int</code> by itself: the table shows how to say you mean to drop the fraction.';}
  if(x.stage!=='ran'){return null;}
  g.avg=got[0]==='87.5'?1:0;g.yearly=got[1]==='7300000000'?1:0;g.euros=got[2]==='19'?1:0;
  if(got.length>3){g.euros=0;}
  if(!g.avg){return got[0]==='87.0'?C('avg')+' prints '+C('87.0')+': the division still happened between two <code>int</code> values, and the fraction was gone before it became a <code>double</code>. Make one side of the division a <code>double</code>.':C('avg')+' prints '+(got[0]?C(got[0]):'nothing')+'. It should print '+C('87.5')+'.';}
  if(!g.yearly){if(/\bint\s+yearly\b/.test(x.src.replace(/\/\/[^\n]*/g,''))){return C('yearly')+' is declared as an <code>int</code>, whose largest value is 2147483647, so 7300000000 does not fit. Declare it as a <code>long</code>, and make one of the two numbers a <code>long</code> as well.';}
   return /^-/.test(got[1]||'')&&!/\blong\s+yearly\b/.test(x.src.replace(/\/\/[^\n]*/g,''))?C('20000000 * 365')+' is worked out in <code>int</code> and wraps. Declare '+C('yearly')+' as a <code>long</code>, and make one of the two numbers a <code>long</code> as well.':/^-/.test(got[1]||'')?C('yearly')+' is a <code>long</code>, but '+C('20000000 * 365')+' is still worked out in <code>int</code> and wraps before it is stored. Make one of the two numbers a <code>long</code>.':C('yearly')+' prints '+(got[1]?C(got[1]):'nothing')+'. It should print '+C('7300000000')+'.';}
  if(!g.euros){return C('wholeKm')+' prints '+(got[2]?C(got[2]):'nothing')+'. It should print '+C('19')+', the whole kilometres with the fraction cut off.'+(got.length>3?' Print only the three lines.':'');}
  return 'The report prints 87.5, 7300000000 and 19.';}},
 4:{file:'Tickets.java',cls:'Tickets',goals:['decl','assign','share'],check:function(x){var C=x.C,g=x.g,got=x.got,src=x.src.replace(/\/\/[^\n]*/g,'');
  if(x.stage==='error'&&/variable sold is already defined/.test(x.first.msg)){g.assign=0;return C('sold')+' is declared twice (line '+x.lineOf(x.first.pos)+'). It already exists, so give it its new total with an assignment: no type in front.';}
  if(x.stage==='error'){return undeclared(x,['sold','share']);}
  if(x.stage!=='ran'){return null;}
  var line=got[0]||'';
  g.decl=/\b(?:int|long|var)\s+sold\s*=\s*120\s*;/.test(src)?1:0;
  g.assign=g.decl&&/(^|[;{}\s])sold\s*(?:=\s*(?:150|sold\s*\+\s*30|30\s*\+\s*sold)|\+=\s*30)\s*;/.test(src.replace(/\b(?:int|long|var)\s+sold\s*=/g,'#'))&&/^150 sold/.test(line)?1:0;
  g.share=line==='150 sold, 0.75 full'&&got.length===1?1:0;
  var dot=/^(\d+\.0) sold/.exec(line);
  if(dot){return C('sold')+' prints '+C(dot[1])+': a count of tickets is a whole number, so declare it as '+C('int')+'.';}
  if(!g.decl){return 'Declare '+C('sold')+' with its starting value, 120, first.';}
  if(!g.assign){return /^120 sold/.test(line)?C('sold')+' still prints 120. Give it its new total, 150, on a second line.':'Then give '+C('sold')+' its new total, 150, with an assignment on its own line.';}
  if(!g.share){return / 0(\.0)? full$/.test(line)?C('share')+' comes out as 0: '+C('sold')+' and 200 are both whole numbers, so the division drops the fraction. Make one side a <code>double</code>.':'Output reads '+(line?C(line):'nothing')+'. It should read '+C('150 sold, 0.75 full')+'.';}
  return 'Output matches: 150 sold, 0.75 full.';}}}
};
/* A starter variable used before any declaration: javac says cannot find symbol; name it and point at its TODO. */
function undeclared(x,names){var f=x.first,m=f&&/^cannot find symbol/.test(f.msg)&&/^\s*symbol:\s+variable (\w+)$/.exec(f.extra[0]||''),src=x.src.replace(/\/\/[^\n]*/g,'');
 if(!m||names.indexOf(m[1])<0||new RegExp('\\b(?:int|long|double|boolean|char|String|var)\\s+'+m[1]+'\\b').test(src)){return null;}
 return x.C(m[1])+' is not declared yet: declare it under its TODO.';}
