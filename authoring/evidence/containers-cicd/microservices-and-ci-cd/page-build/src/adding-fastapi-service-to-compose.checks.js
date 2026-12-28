/* Checks for the two compose.yaml editors (A2 add the service, A4 fix a teammate's copy). They enforce only what the
   TODOs and the checklist state. Passwords are ${NAME} references; the practice .env sets whatever name the file uses. */
var F_REF=/^\$(?:\{[A-Za-z_][A-Za-z0-9_]*(?::?[?-][^}]*)?\}|[A-Za-z_][A-Za-z0-9_]*)$/;
function fUrl(url){var u=String(url||'').replace(/\$\{[^}]*\}/g,'$P'),m=u.match(/^postgres(?:ql)?(?:\+\w+)?:\/\/([^\/@]*)@([^\/:?#]+)(?::(\d+))?\/([^?#]*)/);
  if(!m){return null;}var up=m[1].split(':');return {user:up[0],pw:up.length>1?up.slice(1).join(':'):null,host:m[2],port:m[3]||'5432',db:m[4],raw:String(url)};}
function fName(v){var m=String(v||'').match(/^\$\{?([A-Za-z_][A-Za-z0-9_]*)/);return m?m[1]:null;}
function fPw(url){var m=String(url||'').match(/^[a-z+]+:\/\/[^:\/@]*:([^@]*)@/);return m?m[1]:null;}
function fHostProblem(P,line,host,k){
  if(host==='reports-db'){return true;}
  if(host==='localhost'||host==='127.0.0.1'||host==='::1'){P.push({line:line,kind:'error',msg:'This host does not reach reports\u2019 own database: inside the reports container, localhost is reports itself.',k:k});}
  else if(host==='db'){P.push({line:line,kind:'error',msg:'This host does not reach reports\u2019 own database: db is the Spring service\u2019s database.',k:k});}
  else{P.push({line:line,kind:'error',msg:'This host does not reach reports\u2019 own database: use the service name of its database.',k:k});}
  return false;}
function fMounts(svc){return (svc&&svc.volumes||[]).map(function(v){return typeof v==='string'?{s:v.split(':')[0],t:v.split(':')[1],b:/^[.\/~]/.test(v.split(':')[0])}:{s:v&&v.source,t:v&&v.target,b:!!(v&&v.type==='bind')};});}
function f2Check(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),sv=d.services||{},api=sv.api,db=sv.db,r=sv.reports,rdb=sv['reports-db'],K={url:0,vol:0,dbenv:0,decl:0},have={};
  function bad(k,line,msg){P.push({line:line,kind:'error',msg:msg,k:k});}
  if(!api||!db){P.push({line:1,kind:'error',msg:'Keep the existing api and db services in the file.'});}
  if(!r){bad('url',1,'Add a reports service under services.');}
  else if(!/(^|\/)reports\/?$/.test(String(typeof r.build==='string'?r.build:(r.build&&r.build.context)||''))){bad('url',cLine(sv,'reports'),'reports is built from its own folder: build: ./reports.');}
  if(!rdb){bad('vol',1,'Add a reports-db service for the database.');}
  else if(!/^postgres(:|$)/.test(String(rdb.image||''))){bad('dbenv',cLine(sv,'reports-db'),'reports-db runs a PostgreSQL image: image: postgres:18.');}
  var re=cEnv(r),de=cEnv(rdb),url=String(re.DATABASE_URL||''),u=null;
  if(r){if(!url){bad('url',cLine(r,'environment',cLine(sv,'reports')),'Give reports a DATABASE_URL under environment.');}
    else{u=fUrl(url);if(!u){bad('url',cLine(re,'DATABASE_URL'),'Write DATABASE_URL in the postgresql://USER:PASSWORD@HOST:PORT/DATABASE form.');}
      else{have.url=fHostProblem(P,cLine(re,'DATABASE_URL'),u.host,'url');var pw=fPw(url);
        if(pw!==null&&!/^\$/.test(pw)){bad('dbenv',cLine(re,'DATABASE_URL'),'Read the password from ${REPORTS_DB_PASSWORD}, not a literal value, so it never sits in this file.');}
        /* The rest of the URL must match what reports-db creates, or the login fails. */
        if(have.url&&rdb){var ul=cLine(re,'DATABASE_URL'),du=de.POSTGRES_USER===undefined?'reports':String(de.POSTGRES_USER),dn=de.POSTGRES_DB===undefined?'reports':String(de.POSTGRES_DB);
          if(u.port!=='5432'){bad('url',ul,'Services reach PostgreSQL on its container port, 5432.');}
          if(!/\$/.test(u.user)&&u.user!==du){bad('url',ul,'The user in the URL must be the user reports-db creates: POSTGRES_USER.');}
          if(!/\$/.test(u.db)&&u.db!==dn){bad('url',ul,'The database name at the end of the URL must be the one reports-db creates: POSTGRES_DB.');}
          if(!pw&&re.PGPASSWORD===undefined){bad('url',ul,'The URL has no password, and reports-db asks for one.');}
          else if(fName(pw)&&fName(de.POSTGRES_PASSWORD)&&fName(pw)!==fName(de.POSTGRES_PASSWORD)){bad('url',ul,'The URL and POSTGRES_PASSWORD read different variables, so the two passwords would not match.');}}}}}
  if(rdb){var ok=true;
    if(String(de.POSTGRES_DB)!=='reports'||String(de.POSTGRES_USER)!=='reports'){bad('dbenv',cLine(rdb,'environment',cLine(sv,'reports-db')),'Set POSTGRES_DB and POSTGRES_USER on reports-db to reports.');ok=false;}
    var pv=de.POSTGRES_PASSWORD;
    if(pv===undefined||pv===null){bad('dbenv',cLine(rdb,'environment',cLine(sv,'reports-db')),'Set POSTGRES_PASSWORD on reports-db from ${REPORTS_DB_PASSWORD}.');ok=false;}
    else if(!F_REF.test(String(pv))){bad('dbenv',cLine(de,'POSTGRES_PASSWORD'),'Read the password from ${REPORTS_DB_PASSWORD}, not a literal value, so it never sits in this file.');ok=false;}
    have.dbenv=ok;
    var declared=d.volumes&&typeof d.volumes==='object'?Object.keys(d.volumes).filter(function(k){return k!=='__line';}):[];
    var ms=fMounts(rdb),good=ms.filter(function(m){return /^\/var\/lib\/postgresql\/?$/.test(m.t||'');})[0];
    if(!good){var old=ms.filter(function(m){return /^\/var\/lib\/postgresql\//.test(m.t||'');})[0];
      bad('vol',cLine(rdb,'volumes',cLine(sv,'reports-db')),old?'PostgreSQL 18 images keep their data under /var/lib/postgresql: mount the volume there, not at '+old.t+'.':'Mount a named volume at /var/lib/postgresql on reports-db.');}
    else if(good.b){bad('vol',cLine(rdb,'volumes'),'That is a bind mount of a folder. Database data belongs in a named volume.');}
    else if(good.s==='pgdata'){bad('vol',cLine(rdb,'volumes'),'reports-db must not share db\u2019s volume: give it its own named volume.');}
    else{have.vol=true;if(declared.indexOf(good.s)<0){bad('decl',cLine(rdb,'volumes'),'Declare the volume '+good.s+' under a top-level volumes: key.');}else{have.decl=true;}}}
  var o=['docker compose config (simulated, shortened)'];
  o.push('services: '+Object.keys(sv).filter(function(k){return k!=='__line';}).join(', '));
  if(u){o.push('reports -> '+u.host+' : '+(u.host==='reports-db'?'its own database, reached by service name':'not its own database'));}
  o.push('volumes: '+(declared?declared.join(', '):'')||'(none)');
  var ok2=!P.length;
  return {problems:P,output:o,ok:ok2,summary:'reports has its own build, database and volume.',note:ok2?'The URL works because Compose resolves the service name reports-db to the database container, which listens on 5432 and created the database reports.':'',
    k:{url:have.url&&!P.some(function(p){return p.k==='url';}),vol:!!have.vol&&!P.some(function(p){return p.k==='vol';}),dbenv:!!have.dbenv&&!P.some(function(p){return p.k==='dbenv';}),decl:!!have.decl}};}
function f2Ticks(text,r){return r.k||{};}

/* A4: the start command decides which address the server listens on. */
function fWords(c){if(Array.isArray(c)){return c.map(String);}return String(c==null?'':c).match(/"[^"]*"|'[^']*'|\S+/g)||[];}
function f4Check(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),sv=d.services||{},r=sv.reports;
  function bad(k,line,msg,kind){P.push({line:line,kind:kind||'error',msg:msg,k:k});}
  if(!r){bad('listen',1,'Keep the reports service under services.');return {problems:P,output:[],ok:false,k:{}};}
  var listen=true,hasCmd=r.command!==undefined&&r.command!==null&&r.command!=='',w=fWords(r.command).map(function(x){return x.replace(/^["']|["']$/g,'');});
  if(hasCmd){var host=null;w.forEach(function(x,i){if(x==='--host'){host=w[i+1];}else if(x.indexOf('--host=')===0){host=x.slice(7);}});
    var prog=w[0]==='python'||w[0]==='python3'?'python':w[0],all=host==='0.0.0.0'||host==='::';
    if(prog==='fastapi'&&w[1]==='run'){listen=host===null||all;}
    else if(prog==='fastapi'&&w[1]==='dev'){listen=all;}
    else if(prog==='uvicorn'||(prog==='python'&&w[1]==='-m'&&w[2]==='uvicorn')){listen=all;}
    else{listen=false;bad('listen',cLine(r,'command'),'This practice check reads fastapi and uvicorn commands only.','limit');}
    /* api calls http://reports:8000, so the server must stay on 8000; uvicorn needs module:app, not a file path. */
    var port=null;w.forEach(function(x,i){if(x==='--port'){port=w[i+1];}else if(x.indexOf('--port=')===0){port=x.slice(7);}});
    if(port!==null&&String(port)!=='8000'){bad('listen',cLine(r,'command'),'api calls reports on port 8000, and this command moves the server to another port.');}
    if((prog==='uvicorn'||(prog==='python'&&w[2]==='uvicorn'))&&!w.some(function(x){return /^[A-Za-z_][\w.]*:[A-Za-z_][\w.]*$/.test(x);})){bad('listen',cLine(r,'command'),'uvicorn does not start from a file path: name the module and the app object, as in package.module:app.');}
    if(!listen&&prog!==null&&!P.some(function(p){return p.k==='listen';})){bad('listen',cLine(r,'command'),'reports still listens on 127.0.0.1 inside its container, so api’s calls are refused; publishing a port does not change that.');}}
  var re=cEnv(r),url=String(re.DATABASE_URL||''),u=fUrl(url),urlOk=false;
  if(!url){bad('dburl',cLine(r,'environment',cLine(sv,'reports')),'Give reports a DATABASE_URL under environment.');}
  else if(!u){bad('dburl',cLine(re,'DATABASE_URL'),'Write DATABASE_URL in the postgresql://USER:PASSWORD@HOST:PORT/DATABASE form.');}
  else{urlOk=fHostProblem(P,cLine(re,'DATABASE_URL'),u.host,'dburl');
    if(urlOk&&u.port!=='5432'){urlOk=false;bad('dburl',cLine(re,'DATABASE_URL'),'Services reach PostgreSQL on its container port, 5432.');}}
  var ok=!P.length;
  return {problems:P,output:['docker compose config (simulated, shortened)','reports: '+(hasCmd?'command '+w.join(' '):'image default command'),'reports -> '+(u?u.host:'?')+' : '+(urlOk?'its own database':'not its own database')],ok:ok,
    summary:'api can reach reports, and reports reaches its own database.',note:ok?'Compose resolves reports-db to the database container, and the server now accepts calls that arrive from other containers.':'',
    k:{listen:listen&&!P.some(function(p){return p.k==='listen';}),dburl:urlOk}};}
