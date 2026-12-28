/* Shared by the Compose topics (meta.shared: ["compose-lite.js"]); build.mjs prepends it before <topic>.checks.js. */
/* A small YAML reader for the Compose subset used in this practice editor:
   block maps and lists, inline [a, b] lists and { a: b } maps, | and > text blocks, quoted or plain scalars and comments.
   A key written twice in one block is an error. Anchors, aliases and tags are reported as not supported. */
function yamlLite(text){
  var lines=text.split('\n'),rows=[],P=[];
  function strip(s){var out='',q=null;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(q){out+=c;if(c===q){q=null;}continue;}if(c==='"'||c==="'"){q=c;out+=c;continue;}if(c==='#'&&(i===0||/\s/.test(s.charAt(i-1)))){break;}out+=c;}return out.replace(/\s+$/,'');}
  var skip=0;lines.forEach(function(raw,i){if(i<skip){return;}if(/\t/.test(raw.match(/^\s*/)[0])){P.push({line:i+1,kind:'error',msg:'Indent with spaces, not tabs.'});}
    var t=strip(raw);if(!t.trim()){return;}var ind=t.match(/^ */)[0].length;var row={ind:ind,txt:t.trim(),line:i+1};rows.push(row);
    /* A | or > block: every following line that is blank or indented more than the key belongs to its text. */
    var bm=row.txt.match(/^((?:-\s+)*)(?:[^\s"'#][^:]*:\s+)?([|>])[+-]?$/);if(!bm){return;}
    var key=ind+(/:\s/.test(row.txt)?bm[1].length:0),body=[],j=i+1,own=null;
    for(;j<lines.length;j++){var l=lines[j],li=l.match(/^ */)[0].length;if(l.trim()&&li<=key){break;}if(l.trim()&&own===null){own=li;}body.push(l.trim()?l.slice(Math.min(own,li)):'');}
    skip=j;row.block=body.join(bm[2]==='|'?'\n':' ').replace(/\s+$/,'');});
  function scalar(v,line){v=v.trim();if(v===''){return null;}
    if(/^[&*!|>]/.test(v)){P.push({line:line,kind:'limit',msg:'Anchors, aliases and tags are not supported in this practice editor.'});return v;}
    if(v.charAt(0)==='{'&&v!=='{}'){return flow(v,line);}
    if(v.charAt(0)==='['){var inner=v.replace(/^\[|\]$/g,'');var parts=[],cur='',q=null;for(var i=0;i<inner.length;i++){var c=inner.charAt(i);if(q){if(c===q){q=null;}else{cur+=c;}continue;}if(c==='"'||c==="'"){q=c;continue;}if(c===','){parts.push(cur.trim());cur='';continue;}cur+=c;}if(cur.trim()){parts.push(cur.trim());}return parts;}
    if(v==='{}'){return {};}
    var m=v.match(/^"(.*)"$/)||v.match(/^'(.*)'$/);if(!m&&!/^["']/.test(v)&&/:(\s|$)/.test(v)){P.push({line:line,kind:'error',msg:'A colon followed by a space starts a new key, so YAML refuses this line. Put quotes around the whole value, or use a | block.'});}
    return m?m[1]:v;}
  /* An inline { a: b } map on one line. */
  function flow(v,line){var o={},parts=[],cur='',q=null,deep=0,inner=v.slice(1,-1);
    if(v.charAt(v.length-1)!=='}'){P.push({line:line,kind:'limit',msg:'Not supported here: write this { ... } map on one line, or as a block of keys.'});return o;}
    for(var i=0;i<inner.length;i++){var c=inner.charAt(i);if(q){if(c===q){q=null;}}else if(c==='"'||c==="'"){q=c;}else if(c==='{'||c==='['){deep++;}else if(c==='}'||c===']'){deep--;}
      if(c===','&&!q&&!deep){parts.push(cur);cur='';}else{cur+=c;}}
    if(cur.trim()){parts.push(cur);}
    parts.forEach(function(p){var m=p.trim().match(/^("[^"]*"|'[^']*'|[^:\s][^:]*?):(?:\s+(.*))?$/);
      if(!m){P.push({line:line,kind:'error',msg:'Inside { ... }, write each entry as key: value, with a space after the colon.'});return;}
      put(o,m[1].replace(/^["']|["']$/g,''),scalar(m[2]||'',line),line);});
    return o;}
  /* Stores one key. A second copy is an error; both blocks are kept together so the other checks still make sense. */
  function put(o,key,val,line){var had=Object.prototype.hasOwnProperty.call(o,key),old=o[key];
    if(had){P.push({line:line,kind:'error',msg:'The key '+key+' appears twice in the same block. Keep one, with everything under it.'});
      if(Array.isArray(old)&&Array.isArray(val)){val=old.concat(val);}
      else if(old&&val&&typeof old==='object'&&typeof val==='object'&&!Array.isArray(old)&&!Array.isArray(val)){
        Object.keys(val).forEach(function(k){if(k!=='__line'){old[k]=val[k];}});old.__line=Object.assign(old.__line||{},val.__line||{});val=old;}
      else if(val===null){val=old;}}
    o[key]=val;o.__line=o.__line||{};if(!had){o.__line[key]=line;}}
  var pos=0;
  function block(ind){if(pos>=rows.length){return null;}var r=rows[pos];
    if(r.txt.indexOf('- ')===0||r.txt==='-'){var arr=[];while(pos<rows.length&&rows[pos].ind===ind&&(rows[pos].txt.indexOf('- ')===0||rows[pos].txt==='-')){var it=rows[pos],body=it.txt.replace(/^-\s*/,'');
        if(/^[A-Za-z0-9_.-]+:(\s|$)/.test(body)){rows[pos]={ind:ind+2,txt:body,line:it.line,block:it.block};arr.push(block(ind+2));}
        else{pos++;arr.push(it.block!==undefined?it.block:scalar(body,it.line));}}
      return arr;}
    var obj={};while(pos<rows.length&&rows[pos].ind===ind){var row=rows[pos],m=row.txt.match(/^("[^"]*"|'[^']*'|[^:\s][^:]*?):(?:\s+(.*))?$/);
      if(!m){P.push({line:row.line,kind:'error',msg:'Expected "key: value" here.'});pos++;continue;}
      var key=m[1].replace(/^["']|["']$/g,'');pos++;var val=null;
      if(row.block!==undefined){val=row.block;}
      else if(m[2]!==undefined&&m[2]!==''){val=scalar(m[2],row.line);}
      else if(pos<rows.length&&rows[pos].ind>ind){val=block(rows[pos].ind);}
      else if(pos<rows.length&&rows[pos].ind===ind&&rows[pos].txt.indexOf('- ')===0){val=block(ind);}
      put(obj,key,val,row.line);}
    if(pos<rows.length&&rows[pos].ind>ind){P.push({line:rows[pos].line,kind:'error',msg:'This line is indented more than the lines around it.'});pos++;}
    return obj;}
  var doc=rows.length?block(rows[0].ind):{};
  while(pos<rows.length){P.push({line:rows[pos].line,kind:'error',msg:'Indentation does not line up with the lines above.'});pos++;}
  return {doc:doc||{},problems:P};}
function cLine(o,k,def){return (o&&o.__line&&o.__line[k])||def||1;}
function cEnv(svc){var e=svc&&svc.environment;if(Array.isArray(e)){var o={};e.forEach(function(x){var s=String(x),i=s.indexOf('=');if(i>0){o[s.slice(0,i)]=s.slice(i+1);}});return o;}return e&&typeof e==='object'?e:{};}
