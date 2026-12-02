/* predict-choice: a plain guess before teaching. No button of its own: the activity's Continue button
   (button[data-pep-next]) reads Continue while nothing is picked, Check once an option is picked, and
   Continue again after feedback. data-pep-next-mode says which press does what. Call pMode() whenever the
   guess activity becomes current; on other activities the page sets Continue back to "continue". */
var pf=$('#predict'),nx=$('button[data-pep-next]');
function pMode(){var check=!S.done.predict&&!!$('input[name="predict"]:checked');nx.dataset.pepNextMode=check?'check':'continue';nx.textContent=check?'Check':'Continue';}
pf.addEventListener('change',pMode);
function badges(l,arr){var b=l.querySelector('.badges');if(!b){b=el('span','badges');l.appendChild(b);}arr.forEach(function(x){b.appendChild(el('span','badge '+x[1],x[0]));});}
nx.addEventListener('click',function(e){var c=$('input[name="predict"]:checked');
  if(nx.dataset.pepNextMode!=='check'||!c||pf.closest('[data-pep-activity]').hidden)return;
  e.preventDefault();e.stopImmediatePropagation();var okv=P.predict.ok,match=c.value===okv;
  $$('input',pf).forEach(function(i){i.disabled=true;});
  $$('input[name="predict"]',pf).forEach(function(i){var l=i.closest('label');if(i===c){l.classList.add('mine');badges(l,[['Your guess','mine-b'],[match?'Correct':'Not correct',match?'ok-b':'no-b']]);}else if(i.value===okv){badges(l,[[P.predict.okLabel||'Correct answer','ok-b']]);}if(i.value===okv)l.classList.add('right');l.appendChild(el('span','oexp',P.predict.expl[i.value]));});
  pf.querySelector('.opts').classList.add('explained');
  if(P.onPredict)P.onPredict();
  say([{c:'verdict info',s:match?'You guessed it.':'Good guess. Here is the answer.'},{s:P.predict.lead}],true);
  complete('predict');pMode();},true);
