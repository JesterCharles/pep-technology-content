/* Checks for the two main.py editors (A2 forward the token and set limits, A5 fix a handler that hangs). Regex checks on
   the Python text with comments removed: a practice check, not a Python parser. */
function pyStrip(line){var q='',i,c;for(i=0;i<line.length;i++){c=line.charAt(i);if(q){if(c===q){q='';}}else if(c==='"'||c==="'"){q=c;}else if(c==='#'){return line.slice(0,i);}}return line;}
function pyClean(text){return text.split('\n').map(pyStrip).join('\n');}
function pyLine(text,re){var L=text.split('\n');for(var i=0;i<L.length;i++){if(re.test(pyStrip(L[i]))){return i+1;}}return 1;}
function pyBase(text,P){var c=pyClean(text),flat=c.replace(/\s+/g,' ');
  if(/\b(?:eval|exec)\(/.test(flat)){P.push({line:1,kind:'limit',msg:'Not supported in this practice editor: eval and exec.'});}
  if((c.match(/\(/g)||[]).length!==(c.match(/\)/g)||[]).length){P.push({line:1,kind:'error',msg:'The parentheses do not balance, so Python would reject this file.'});}
  return {c:c,flat:flat};}
function pyNum(v){if(v===null||v===undefined){return null;}var m=String(v).trim().match(/^(\d+(?:\.\d*)?)$/);return m?parseFloat(m[1]):NaN;}
function pyTimeouts(flat){var out=[],re=/Timeout\s*\(([^()]*)\)/g,m;
  while((m=re.exec(flat))){var a=m[1].split(','),o={first:null,kw:{}};a.forEach(function(x,i){x=x.trim();if(!x){return;}var k=x.match(/^(\w+)\s*=\s*(.*)$/);if(k){if(k[1]==='timeout'){o.first=k[2];}else{o.kw[k[1]]=k[2];}}else if(i===0){o.first=x;}});
    o.valid=o.first!==null||['connect','read','write','pool'].every(function(k){return o.kw[k]!==undefined;});
    var f=pyNum(o.first),cn=o.kw.connect!==undefined?pyNum(o.kw.connect):f,rd=o.kw.read!==undefined?pyNum(o.kw.read):f;
    o.conn=cn===2;o.read=rd===3;o.none=/^None$/.test(String(o.first));out.push(o);}
  return out;}
var PY_NONE=/timeout\s*=\s*None\b|Timeout\s*\(\s*None\b/;
function s2Check(text){var P=[],b=pyBase(text,P),flat=b.flat,T=pyTimeouts(flat);
  var fv='(\\{[^=]*?["\'][Aa]uthorization["\']\\s*:\\s*authorization\\s*[,}]|dict\\(([^)]*,)?\\s*Authorization\\s*=\\s*authorization\\s*[,)])';
  var fwd=new RegExp('headers\\s*=\\s*'+fv).test(flat)||(new RegExp('\\w+\\s*=\\s*'+fv).test(flat)&&/headers\s*=\s*\w+/.test(flat));
  var dbl=/Bearer\s*\{\s*authorization\s*\}|["']Bearer\s*["']\s*\+\s*authorization/.test(flat),lit=/Bearer\s+[A-Za-z0-9_\-.]{4,}["']/.test(flat);
  var none=PY_NONE.test(flat),good=T.filter(function(t){return t.valid&&t.conn&&t.read;}).length>0,anyT=/timeout\s*=\s*\S/.test(flat)&&!none,tl=pyLine(text,/AsyncClient|timeout\s*=/),gl=pyLine(text,/client\.get/);
  if(!fwd){P.push({line:gl,kind:'error',msg:dbl?'The incoming value already starts with Bearer: send authorization unchanged.':'The call to api does not yet send the caller\u2019s token in an Authorization header.',k:'tok'});}
  if(lit){P.push({line:gl,kind:'error',msg:'A token value appears in the code. It must come from the request or from configuration.',k:'tok'});}
  if(none){P.push({line:tl,kind:'error',msg:'The call must not turn timeouts off: remove timeout=None and set the limits the checklist names.',k:'lim'});}
  else if(!anyT){P.push({line:tl,kind:'error',msg:'The call needs an explicit timeout: pass a timeout object to the client or the call.',k:'lim'});}
  else if(T.some(function(t){return !t.valid;})){P.push({line:tl,kind:'error',msg:'httpx.Timeout needs a first value, or all four limits.',k:'lim'});}
  else if(!good){P.push({line:tl,kind:'error',msg:'Set the connect and read limits the checklist names.',k:'lim'});}
  var ok=!P.length;
  return {problems:P,output:['Simulated call, nothing was executed:','GET http://api:8080/users/me','Authorization: Bearer ***','limits: connect 2s, read 3s'],ok:ok,summary:'The downstream service sees the caller\u2019s identity, and the wait now has limits.',
    k:{tok:fwd&&!dbl&&!lit,lim:good&&!none&&!T.some(function(t){return !t.valid;})}};}
function s5Check(text){var P=[],b=pyBase(text,P),flat=b.flat,T=pyTimeouts(flat),none=PY_NONE.test(flat);
  var L=pyClean(text).split('\n').map(function(l,i){return {n:i+1,ind:l.length-l.replace(/^ +/,'').length,t:l.trim()};}).filter(function(x){return x.t;}),caught=false,statusOk=false,wrong=false,empty=false,anyExc=false,exl=1;
  L.forEach(function(x,i){var m=x.t.match(/^except\b(.*?):\s*(.*)$/);if(!m){return;}anyExc=true;exl=x.n;var body=m[2];for(var j=i+1;j<L.length&&L[j].ind>x.ind;j++){body+=' '+L[j].t;}
    if(/\b(TimeoutException|ReadTimeout|ConnectTimeout|PoolTimeout|WriteTimeout|TransportError|RequestError)\b/.test(m[1])){caught=true;exl=x.n;
      if(/\b504\b|HTTP_504/.test(body)&&/\braise\b|Response\(|\breturn\b/.test(body)){statusOk=true;}
      else if(/\b[45]\d\d\b|HTTP_[45]\d\d/.test(body)){wrong=true;}else{empty=true;}}});
  var wl=pyLine(text,/AsyncClient|timeout\s*=/),gl=pyLine(text,/client\.get/);
  if(none){P.push({line:wl,kind:'error',msg:'The call still waits without limit: a retry never starts while the first attempt waits.',k:'wait'});}
  else if(T.some(function(t){return !t.valid;})){P.push({line:wl,kind:'error',msg:'httpx.Timeout needs a first value, or all four limits.',k:'wait'});}
  if(!caught){P.push({line:anyExc?exl:gl,kind:'error',msg:'A timeout must reach the caller as a clear status: catch the httpx timeout error and answer it.',k:'status'});}
  else if(!statusOk){P.push({line:exl,kind:'error',msg:wrong?'Pick the status that says no timely response arrived.':'A failure must reach the caller as an error status, not an empty 200.',k:'status'});}
  var ok=!P.length;
  return {problems:P,output:['Simulated call, nothing was executed:','api hangs: the wait ends, the handler answers with an error status'],ok:ok,summary:'The wait ends and the caller learns why.',
    k:{wait:!none&&!T.some(function(t){return !t.valid;}),status:statusOk}};}
function s2Ticks(text,r){return r.k||{};}
