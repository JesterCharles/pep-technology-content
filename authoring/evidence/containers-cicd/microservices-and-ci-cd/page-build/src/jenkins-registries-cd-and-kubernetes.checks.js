/* Deployment check for the practice editor (yamlLite from compose-lite.js; rules only, nothing is applied to a cluster). */
function jkObj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
/* An image reference as registry / repository / tag / digest, the way main's parser split it. */
function jkRef(ref){var s=String(ref==null?'':ref).trim(),dg='',i=s.indexOf('@');if(i>=0){dg=s.slice(i+1);s=s.slice(0,i);}
  var parts=s.split('/'),reg='';if(parts.length>1&&/[.:]|^localhost$/.test(parts[0])){reg=parts.shift().toLowerCase();}
  var rest=parts.join('/'),tag='',k=rest.lastIndexOf(':');if(k>=0){tag=rest.slice(k+1);rest=rest.slice(0,k);}
  return {reg:reg,repo:rest,tag:tag,digest:dg};}
function jkCheck(text){var y=yamlLite(text),P=y.problems.slice(),d=jkObj(y.doc),sp=jkObj(d.spec),out=[];
  if(P.length){return {problems:P,output:out,ok:false,ticks:{},summary:''};}
  var tp=jkObj(jkObj(sp.template).spec),cs=Array.isArray(tp.containers)?tp.containers.map(jkObj):[],c=null;
  cs.forEach(function(x){if(String(x.name)==='orders'){c=x;}});c=c||cs[0]||null;
  var rl=cLine(sp,'replicas',cLine(d,'spec',1)),rep=sp.replicas,repOk=rep!=null&&/^\d+$/.test(String(rep))&&Number(rep)===3;
  var il=c?cLine(c,'image',1):1,r=c&&c.image!=null?jkRef(c.image):null,imgOk=false;
  if(!c){P.push({line:cLine(sp,'template',1),kind:'error',msg:'Keep the orders container under containers.'});}
  else if(!r||!r.repo){P.push({line:il,kind:'error',msg:'The container needs an image: registry/repository:tag.'});}
  else if(r.reg===''){P.push({line:il,kind:'error',core:true,msg:'This reference has no registry, so Docker Hub (docker.io) is assumed. The release is on another registry.'});}
  else if(r.reg!=='ghcr.io'){P.push({line:il,kind:'error',msg:'This registry is not the one the release names.'});}
  else if(r.repo!=='acme/orders'){P.push({line:il,kind:'error',msg:'The repository part is not the release\'s image.'});}
  else if(r.tag===''){P.push({line:il,kind:'error',msg:'No tag, so latest is assumed. latest is a name, not a promise of newest: name the release\'s tag.'});}
  else if(r.tag!=='2.0.0'){P.push({line:il,kind:'error',msg:'This tag is not the release\'s tag.'});}
  else{imgOk=true;}
  if(!repOk){P.push({line:rl,kind:'error',msg:rep==null?'Add replicas under spec.':(!/^\d+$/.test(String(rep))?'replicas takes a whole number.':(Number(rep)<3?'The Deployment still runs fewer copies than the release asks.':'The Deployment runs more copies than the release asks.'))});}
  if(r){out.push('Simulated, no cluster was contacted:','Registry:   '+(r.reg||'docker.io (assumed)'),'Repository: '+(r.repo||'-'),'Tag:        '+(r.tag||(r.digest?'(the digest picks the image)':'latest (assumed)')),(r.digest?'Digest:     '+r.digest:'Digest:     none'),'Copies:     '+(rep==null?'-':rep));}
  return {problems:P,output:out,ok:!P.length,summary:'The Deployment keeps 3 copies of the approved image.',note:!P.length?'The Deployment will roll out 3 Pods running the approved image, replacing the old ones at a controlled rate.':'',ticks:{replicas:repOk,image:imgOk}};}
