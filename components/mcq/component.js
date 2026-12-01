/* graded checks: no confidence step, retry in a second representation, reveal after two misses; every settled answer shows the correct option first, then why each other option is wrong */
var checks={};
function check(o){var st={att:0,result:null,step:{x1:2,x2:3,apply:4}[o.key]},btn=$(o.btn),fs=$(o.fs);checks[o.key]=st;
  function grp(){return st.att===0?o.g1:o.g2;}
  function ready(){btn.disabled=!!st.result||!$('input[name="'+grp()+'"]:checked');}
  function done(){S.results[o.key]=st.result;if(P.onCheck)P.onCheck(o.key,st.result);complete(o.key,o.label);}
  function why(g,r,c){var ins=$$('input[name="'+g+'"]'),right=ins.filter(function(i){return i.value===r.ok;})[0];
    return [{s:'Correct answer: '+optText(right)+(right===c?' (your answer). ':'. ')+r.expl[r.ok]},{s:'Why each other option is wrong:'},
      {list:ins.filter(function(i){return i!==right;}).map(function(i){return [optText(i)+(i===c?' (your answer):':':'),r.expl[i.value]];})}];}
  fs.addEventListener('change',ready);
  btn.addEventListener('click',function(){var g=grp(),r=st.att===0?o.data.r1:o.data.r2,c=$('input[name="'+g+'"]:checked');
    if(!c||st.result)return;var ok=c.value===r.ok;
    var expl=$$('input[name="'+g+'"]').map(function(i){return [optText(i)+(i===c?' (your answer):':':'),r.expl[i.value]];});
    $$('input[name="'+g+'"]').forEach(function(i){i.disabled=true;});c.closest('label').classList.add(ok?'right':'wrong');badges(c.closest('label'),[['Your answer','mine-b'],[ok?'Correct':'Not correct',ok?'ok-b':'no-b']]);
    if(ok){st.result=st.att===0?'correct':'correct-retry';btn.disabled=true;
      say([{c:'verdict ok',s:st.att===0?'Correct.':'Correct on your second try.'}].concat(why(g,r,c)),true);done();}
    else if(st.att===0){st.att=1;$('#'+o.g1).hidden=true;$('#'+o.g2).hidden=false;$(o.t1).hidden=true;$(o.t2).hidden=false;
      say([{c:'verdict no',s:'Not yet. '+r.mis[c.value]+' Try again below: same idea, different form.'},{list:expl}]);
      ready();$(o.t2).focus();}
    else{st.result='settled';btn.disabled=true;$$('input[name="'+o.g2+'"]').forEach(function(i){if(i.value===r.ok){i.closest('label').classList.add('right');badges(i.closest('label'),[['Correct answer','ok-b']]);}});
      say([{c:'verdict set',s:'Not this time. '+r.mis[c.value]},{s:'The answer: '+r.answer}].concat(why(g,r,c)),true);done();}});
  st.reset=function(){st.att=0;st.result=null;$('#'+o.g1).hidden=false;$('#'+o.g2).hidden=true;$(o.t1).hidden=false;$(o.t2).hidden=true;btn.disabled=true;};
  return st;}
