/* Shared by the Compose topics (meta.shared: ["compose-lite.js"]); build.mjs prepends it before <topic>.checks.js. */
/* A small YAML reader for the Compose subset used in this practice editor:
   block maps and lists, inline [a, b] lists, quoted or plain scalars and comments.
   Anchors, aliases, tags and multi-line scalars are reported as not supported. */
function yamlLite(text){
  var lines=text.split('\n'),rows=[],P=[];
  function strip(s){var out='',q=null;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(q){out+=c;if(c===q){q=null;}continue;}if(c==='"'||c==="'"){q=c;out+=c;continue;}if(c==='#'&&(i===0||/\s/.test(s.charAt(i-1)))){break;}out+=c;}return out.replace(/\s+$/,'');}
  lines.forEach(function(raw,i){if(/\t/.test(raw.match(/^\s*/)[0])){P.push({line:i+1,kind:'error',msg:'Indent with spaces, not tabs.'});}
    var t=strip(raw);if(!t.trim()){return;}var ind=t.match(/^ */)[0].length;rows.push({ind:ind,txt:t.trim(),line:i+1});});
  function scalar(v,line){v=v.trim();if(v===''){return null;}
    if(/^[&*!|>]/.test(v)){P.push({line:line,kind:'limit',msg:'Anchors, aliases, tags and multi-line scalars are not supported in this practice editor.'});return v;}
    if(v.charAt(0)==='['){var inner=v.replace(/^\[|\]$/g,'');var parts=[],cur='',q=null;for(var i=0;i<inner.length;i++){var c=inner.charAt(i);if(q){if(c===q){q=null;}else{cur+=c;}continue;}if(c==='"'||c==="'"){q=c;continue;}if(c===','){parts.push(cur.trim());cur='';continue;}cur+=c;}if(cur.trim()){parts.push(cur.trim());}return parts;}
    if(v==='{}'){return {};}
    var m=v.match(/^"(.*)"$/)||v.match(/^'(.*)'$/);return m?m[1]:v;}
  var pos=0;
  function block(ind){if(pos>=rows.length){return null;}var r=rows[pos];
    if(r.txt.indexOf('- ')===0||r.txt==='-'){var arr=[];while(pos<rows.length&&rows[pos].ind===ind&&(rows[pos].txt.indexOf('- ')===0||rows[pos].txt==='-')){var it=rows[pos],body=it.txt.replace(/^-\s*/,'');
        if(/^[A-Za-z0-9_.-]+:(\s|$)/.test(body)){rows[pos]={ind:ind+2,txt:body,line:it.line};arr.push(block(ind+2));}
        else{pos++;arr.push(scalar(body,it.line));}}
      return arr;}
    var obj={};while(pos<rows.length&&rows[pos].ind===ind){var row=rows[pos],m=row.txt.match(/^("[^"]*"|'[^']*'|[^:\s][^:]*?):(?:\s+(.*))?$/);
      if(!m){P.push({line:row.line,kind:'error',msg:'Expected "key: value" here.'});pos++;continue;}
      var key=m[1].replace(/^["']|["']$/g,'');pos++;
      if(m[2]!==undefined&&m[2]!==''){obj[key]=scalar(m[2],row.line);}
      else if(pos<rows.length&&rows[pos].ind>ind){obj[key]=block(rows[pos].ind);}
      else if(pos<rows.length&&rows[pos].ind===ind&&rows[pos].txt.indexOf('- ')===0){obj[key]=block(ind);}
      else{obj[key]=null;}
      obj.__line=obj.__line||{};obj.__line[key]=row.line;}
    if(pos<rows.length&&rows[pos].ind>ind){P.push({line:rows[pos].line,kind:'error',msg:'This line is indented more than the lines around it.'});pos++;}
    return obj;}
  var doc=rows.length?block(rows[0].ind):{};
  while(pos<rows.length){P.push({line:rows[pos].line,kind:'error',msg:'Indentation does not line up with the lines above.'});pos++;}
  return {doc:doc||{},problems:P};}
function cLine(o,k,def){return (o&&o.__line&&o.__line[k])||def||1;}
function cEnv(svc){var e=svc&&svc.environment;if(Array.isArray(e)){var o={};e.forEach(function(x){var s=String(x),i=s.indexOf('=');if(i>0){o[s.slice(0,i)]=s.slice(i+1);}});return o;}return e&&typeof e==='object'?e:{};}
