/* Checks for the two main.py editors (A2 forward the token and set limits, A5 fix a handler that hangs). Regex checks on
   the Python text with comments removed: a practice check, not a Python parser. */
function pyStrip(line){var q='',i,c;for(i=0;i<line.length;i++){c=line.charAt(i);if(q){if(c===q){q='';}}else if(c==='"'||c==="'"){q=c;}else if(c==='#'){return line.slice(0,i);}}return line;}
function pyClean(text){return text.split('\n').map(pyStrip).join('\n');}
function pyLine(text,re){var L=text.split('\n');for(var i=0;i<L.length;i++){if(re.test(pyStrip(L[i]))){return i+1;}}return 1;}
/* Common slips that Python refuses: an open quote or bracket, a missing colon or comma, indentation, try without except.
   One problem per line of code; anything else is left to the checks below. */
function pySyntax(text){var P=[],L=[],cur=null,st=[],i=0,n=1,N=text.length,m;
  function bad(line,msg){if(!P.some(function(p){return p.line===line;})){P.push({line:line,kind:'error',msg:msg});}}
  function tok(t,v){if(!cur){var ls=text.lastIndexOf('\n',i-1)+1;cur={line:n,ind:text.slice(ls,i).replace(/\t/g,'        ').length,t:[]};L.push(cur);}cur.t.push({t:t,v:v,d:st.length,n:n});}
  function str(p){var q=text.charAt(p),s=p,tri=text.substr(p,3)===q+q+q,f=/f/i.test((text.slice(0,p).match(/[A-Za-z]*$/)||[''])[0]),deep=0;p+=tri?3:1;
    for(;p<N;p++){var c=text.charAt(p);if(c==='\\'){p++;continue;}if(c==='\n'&&!tri){return -1;}
      if(f&&c==='{'){if(text.charAt(p+1)==='{'){p++;}else{deep++;}continue;}if(f&&c==='}'){if(deep){deep--;}continue;}
      if(deep&&(c==='"'||c==="'")){var e=text.indexOf(c,p+1),nl=text.indexOf('\n',p),close=text.indexOf('}',p);if(e>0&&close>e&&(nl<0||e<nl)){p=e;continue;}}
      if(tri?text.substr(p,3)===q+q+q:c===q){return p+(tri?3:1);}}
    return -1;}
  while(i<N){var c=text.charAt(i);
    if(c==='\n'){n++;i++;if(!st.length){cur=null;}continue;}
    if(/\s/.test(c)){i++;continue;}
    if(c==='#'){while(i<N&&text.charAt(i)!=='\n'){i++;}continue;}
    if(c==='\\'&&text.charAt(i+1)==='\n'){n++;i+=2;continue;}
    m=/^(?:[rRbBfFuUtT]{0,2})(?=["'])/.exec(text.substr(i,3));
    if(m){var e=str(i+m[0].length);if(e<0){bad(n,'A quote opened on this line is never closed.');return P;}tok('v',text.slice(i,e));n+=text.slice(i,e).split('\n').length-1;i=e;continue;}
    m=/^(?:[A-Za-z_]\w*|\d[\w.]*)/.exec(text.slice(i,i+80));if(m){tok(/^\d/.test(m[0])?'v':'w',m[0]);i+=m[0].length;continue;}
    if('([{'.indexOf(c)>=0){tok('o',c);st.push({c:c,n:n});i++;continue;}
    if(')]}'.indexOf(c)>=0){var top=st.pop();if(!top||'([{'.indexOf(top.c)!==')]}'.indexOf(c)){bad(n,top?'The '+top.c+' opened on line '+top.n+' is not closed before this '+c+'.':'This '+c+' closes nothing: its opening bracket is missing.');return P;}tok('c',c);i++;continue;}
    m=/^(?::=|->|==|!=|<=|>=|\*\*|\/\/)/.exec(text.substr(i,2));tok('p',m?m[0]:c);i+=m?2:1;}
  if(st.length){bad(st[st.length-1].n,'The '+st[st.length-1].c+' opened on this line is never closed.');return P;}
  var KW=/^(and|or|not|in|is|if|else|for|async|await|lambda|as|from|import|return|raise|yield|assert|del|global|nonlocal)$/;
  function val(t){return t.t==='v'||t.t==='c'||(t.t==='w'&&!KW.test(t.v));}
  L.forEach(function(l){for(var k=1;k<l.t.length;k++){var a=l.t[k-1],b=l.t[k];if(!b.d||a.d!==b.d&&a.t!=='c'){continue;}
      if(val(a)&&(b.t==='v'||(b.t==='w'&&!KW.test(b.v)))&&!(a.t==='v'&&b.t==='v'&&/["']$/.test(a.v)&&/["']$/.test(b.v))){bad(a.n,'A comma is missing after '+(a.v.length>24?'the value':a.v)+' on this line.');}}
    var w=l.t[0].v,w2=w==='async'&&l.t[1]?l.t[1].v:w;l.word=w2;l.open=/^(def|with|for|while|if|elif|else|try|except|finally|class)$/.test(w2)&&l.t[0].t==='w'||/^(match|case)$/.test(w)&&l.t[l.t.length-1].v===':';
    if(l.open){var at=-1,lam=0;l.t.forEach(function(t,k){if(t.d||at>=0){return;}if(t.v==='lambda'){lam++;}else if(t.v===':'){if(lam){lam--;}else{at=k;}}});
      if(at<0){l.open=false;l.lost=true;bad(l.t[l.t.length-1].n,'This '+w2+' line needs a colon at its end.');}else if(at<l.t.length-1){l.open=false;}}});
  var levels=[L.length?L[0].ind:0];
  L.forEach(function(l,k){var p=L[k-1],top=levels[levels.length-1];if(!p){return;}
    if(p.open){if(l.ind<=p.ind){bad(l.line,'Indent this line: it belongs inside the '+p.word+' block above.');}else{levels.push(l.ind);}return;}
    if(l.ind>top){if(!p.lost){bad(l.line,'This line is indented more than the lines around it.');}levels.push(l.ind);return;}
    while(levels.length>1&&l.ind<levels[levels.length-1]){levels.pop();}
    if(l.ind!==levels[levels.length-1]){bad(l.line,'This indentation matches none of the blocks above.');}});
  if(L.length&&L[L.length-1].open){bad(L[L.length-1].line,'This '+L[L.length-1].word+' block is empty: add an indented line under it.');}
  if(!P.length){L.forEach(function(l,k){var j;
    if(l.word==='try'){for(j=k+1;j<L.length&&L[j].ind>l.ind;j++){}if(!L[j]||L[j].ind!==l.ind||!/^(except|finally)$/.test(L[j].word)){bad(l.line,'This try has no except at the same indentation.');}}
    if(l.word==='except'||l.word==='finally'){for(j=k-1;j>=0&&L[j].ind>l.ind;j--){}if(!L[j]||L[j].ind!==l.ind||!/^(try|except|else)$/.test(L[j].word)){bad(l.line,'This '+l.word+' has no try above it at the same indentation.');}}});}
  return P;}
function pyBase(text,P){var c=pyClean(text),flat=c.replace(/\s+/g,' ');
  if(/\b(?:eval|exec)\(/.test(flat)){P.push({line:1,kind:'limit',msg:'Not supported in this practice editor: eval and exec.'});}
  pySyntax(text).forEach(function(p){P.push(p);});
  return {c:c,flat:flat};}
function pyNum(v){if(v===null||v===undefined){return null;}var m=String(v).trim().match(/^(\d+(?:\.\d*)?)$/);return m?parseFloat(m[1]):NaN;}
function pyTimeouts(flat){var out=[],re=/Timeout\s*\(([^()]*)\)/g,m;
  while((m=re.exec(flat))){var a=m[1].split(','),o={first:null,kw:{}};a.forEach(function(x,i){x=x.trim();if(!x){return;}var k=x.match(/^(\w+)\s*=\s*(.*)$/);if(k){if(k[1]==='timeout'){o.first=k[2];}else{o.kw[k[1]]=k[2];}}else if(i===0){o.first=x;}});
    o.valid=o.first!==null||['connect','read','write','pool'].every(function(k){return o.kw[k]!==undefined;});
    var f=pyNum(o.first),cn=o.kw.connect!==undefined?pyNum(o.kw.connect):f,rd=o.kw.read!==undefined?pyNum(o.kw.read):f;
    o.conn=cn===2;o.read=rd===3;o.none=/^None$/.test(String(o.first));out.push(o);}
  return out;}
var PY_NONE=/timeout\s*=\s*None\b|Timeout\s*\(\s*None\b/;
/* The arguments of every call whose text before the bracket matches re. */
function pyArgs(flat,re){var out=[],m;while((m=re.exec(flat))){var i=m.index+m[0].length,s=i,deep=1;for(;i<flat.length&&deep;i++){var c=flat.charAt(i);if('([{'.indexOf(c)>=0){deep++;}else if(')]}'.indexOf(c)>=0){deep--;}}out.push(flat.slice(s,i));}return out;}
function s2Check(text){var P=[],b=pyBase(text,P),flat=b.flat,T=pyTimeouts(flat);
  if(P.length){return {problems:P,output:[],ok:false,k:{}};}
  flat=flat.replace(/f(["'])\{\s*authorization\s*\}\1/g,'authorization');
  var fv='(\\{[^=]*?["\'][Aa]uthorization["\']\\s*:\\s*authorization\\s*[,}]|dict\\(([^)]*,)?\\s*Authorization\\s*=\\s*authorization\\s*[,)])';
  /* The headers must travel with the call: given to the request, or to the client that makes it. The same goes for the limits. */
  var sent=pyArgs(flat,/(?:\.(?:get|request|build_request|stream)|\bAsyncClient)\s*\(/g),built=new RegExp('\\w+\\s*(?::[^=]*)?=\\s*'+fv).test(flat)||/\w+\[\s*["'][Aa]uthorization["']\s*\]\s*=\s*authorization\b/.test(flat),lost='';
  var given=sent.join(' ').match(/\btimeout\s*=\s*[\w.]+/g)||[],unused=given.length>0&&given.every(function(x){return /=\s*[\d.]+$/.test(x);}),handed=given.length>0||/\.timeout\s*=[^=]/.test(flat);
  var onClient=/\.headers\[\s*["'][Aa]uthorization["']\s*\]\s*=\s*authorization\b/.test(flat)||new RegExp('\\.headers\\.update\\(\\s*'+fv).test(flat);
  var fwd=onClient||sent.some(function(a){if(new RegExp('headers\\s*=\\s*'+fv).test(a)){return true;}
    var v=(a.match(/headers\s*=\s*([A-Za-z_]\w*)\s*[,)]/)||[])[1];if(!v){return false;}
    if(new RegExp('\\b'+v+'\\s*(?::[^=]*)?=\\s*'+fv).test(flat)||new RegExp('\\b'+v+'\\[\\s*["\'][Aa]uthorization["\']\\s*\\]\\s*=\\s*authorization\\b').test(flat)){return true;}
    if(!new RegExp('\\b'+v+'\\s*(?::[^=(]*)?=[^=]').test(flat.replace(/headers\s*=\s*\w+\s*[,)]/g,''))){lost=v;}return false;});
  var dbl=/Bearer\s*\{\s*authorization\s*\}|["']Bearer\s*["']\s*\+\s*authorization/.test(flat),lit=/Bearer\s+[A-Za-z0-9_\-.]{4,}["']/.test(flat);
  var none=PY_NONE.test(flat),good=T.filter(function(t){return t.valid&&t.conn&&t.read;}).length>0&&!unused&&handed,anyT=handed&&!none,tl=pyLine(text,/AsyncClient|timeout\s*=/),gl=pyLine(text,/client\.get/);
  if(!fwd){P.push({line:gl,kind:'error',msg:dbl?'The incoming value already starts with Bearer: send authorization unchanged.':lost?'headers='+lost+' names a variable that this code never sets.':built?'The header is built but never sent: give it to the client.get(...) call.':'The call to api does not yet send the caller\u2019s token in an Authorization header.',k:'tok'});}
  if(lit){P.push({line:gl,kind:'error',msg:'A token value appears in the code. It must come from the request or from configuration.',k:'tok'});}
  if(none){P.push({line:tl,kind:'error',msg:'The call must not turn timeouts off: remove timeout=None and set the limits the checklist names.',k:'lim'});}
  else if(!anyT){P.push({line:tl,kind:'error',msg:T.length?'The limits are built but never used: give them to the client or to the call as timeout=.':'The call needs an explicit timeout: pass a timeout object to the client or the call.',k:'lim'});}
  else if(T.some(function(t){return !t.valid;})){P.push({line:tl,kind:'error',msg:'httpx.Timeout needs a first value, or all four limits.',k:'lim'});}
  else if(!good){P.push({line:tl,kind:'error',msg:'Set the connect and read limits the checklist names.',k:'lim'});}
  var ok=!P.length;
  return {problems:P,output:['Simulated call, nothing was executed:','GET http://api:8080/users/me','Authorization: Bearer ***','limits: connect 2s, read 3s'],ok:ok,summary:'The downstream service sees the caller\u2019s identity, and the wait now has limits.',
    k:{tok:fwd&&!dbl&&!lit,lim:good&&!none&&!T.some(function(t){return !t.valid;})}};}
function s5Check(text){var P=[],b=pyBase(text,P),flat=b.flat,T=pyTimeouts(flat),none=PY_NONE.test(flat);
  if(P.length){return {problems:P,output:[],ok:false,k:{}};}
  /* The caller sees an error only when the response status is set: a number in a returned body is still a 200. */
  function sets(body,code){return new RegExp('\\braise\\s+(?:\\w+\\.)*HTTPException\\s*\\(.*'+code).test(body)||new RegExp('Response\\s*\\(.*'+code).test(body)||((!/HTTPException/.test(body)||/\braise\b/.test(body))&&new RegExp('status_code\\s*=\\s*[\\w.]*'+code).test(body));}
  var L=pyClean(text).split('\n').map(function(l,i){return {n:i+1,ind:l.length-l.replace(/^ +/,'').length,t:l.trim()};}).filter(function(x){return x.t;}),caught=false,statusOk=false,wrong=false,empty=false,inBody=false,noRaise=false,anyExc=false,exl=1;
  L.forEach(function(x,i){var m=x.t.match(/^except\b(.*?):\s*(.*)$/);if(!m){return;}anyExc=true;exl=x.n;var body=m[2];for(var j=i+1;j<L.length&&L[j].ind>x.ind;j++){body+=' '+L[j].t;}
    if(/\b(TimeoutException|ReadTimeout|ConnectTimeout|PoolTimeout|WriteTimeout|TransportError|RequestError|HTTPError|Exception)\b/.test(m[1])||!m[1].trim()){caught=true;exl=x.n;
      if(sets(body,'(?:\\b504\\b|HTTP_504|GATEWAY_TIMEOUT)')){statusOk=true;}
      else if(sets(body,'(?:\\b[45]\\d\\d\\b|HTTP_[45]\\d\\d|HTTPStatus)')){wrong=true;}else if(/HTTPException/.test(body)&&!/\braise\b/.test(body)){noRaise=true;}else if(/\b[45]\d\d\b/.test(body)){inBody=true;}else{empty=true;}}});
  var wl=pyLine(text,/AsyncClient|timeout\s*=/),gl=pyLine(text,/client\.get/);
  if(none){P.push({line:wl,kind:'error',msg:'The call still waits without limit: a retry never starts while the first attempt waits.',k:'wait'});}
  else if(T.some(function(t){return !t.valid;})){P.push({line:wl,kind:'error',msg:'httpx.Timeout needs a first value, or all four limits.',k:'wait'});}
  if(!caught){P.push({line:anyExc?exl:gl,kind:'error',msg:'A timeout must reach the caller as a clear status: catch the httpx timeout error and answer it.',k:'status'});}
  else if(!statusOk){P.push({line:exl,kind:'error',msg:wrong?'Pick the status that says no timely response arrived.':noRaise?'HTTPException only reaches the caller when it is raised: write raise in front of it.':inBody?'The number is only text in the reply, so the caller still gets a 200. Set it as the response status, as HTTPException does.':'A failure must reach the caller as an error status, not an empty 200.',k:'status'});}
  var ok=!P.length;
  return {problems:P,output:['Simulated call, nothing was executed:','api hangs: the wait ends, the handler answers with an error status'],ok:ok,summary:'The wait ends and the caller learns why.',
    k:{wait:!none&&!T.some(function(t){return !t.valid;}),status:statusOk}};}
function s2Ticks(text,r){return r.k||{};}
