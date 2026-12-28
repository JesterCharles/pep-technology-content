var C_INTERP=/^\$(?:\{([A-Za-z_][A-Za-z0-9_]*)(?::?\?[^}]*)?\}|([A-Za-z_][A-Za-z0-9_]*))$/;
var C_DOTENV={DB_PASSWORD:'dev-only-1'};
function t5Check(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),out=[];
  var sv=d.services||{},api=sv.api,db=sv.db;
  if(!api){P.push({line:1,kind:'error',msg:'Keep the api service under services.'});}
  if(!db){P.push({line:1,kind:'error',msg:'Keep the db service under services.'});}
  if(api&&String(api.build||'').replace(/^\.\//,'')!=='backend'){P.push({line:cLine(sv,'api'),kind:'error',msg:'api builds from its Dockerfile: build: ./backend.'});}
  if(db&&!/^postgres:18\b/.test(String(db.image||''))){P.push({line:cLine(sv,'db'),kind:'error',msg:'db uses the ready-made image: image: postgres:18.'});}
  var ae=cEnv(api),de=cEnv(db);
  if(api){var url=String(ae.SPRING_DATASOURCE_URL||''),m=url.match(/^jdbc:postgresql:\/\/([^:\/]+)(?::(\d+))?\/(\w+)$/);
    if(!url){P.push({line:cLine(api,'environment',cLine(sv,'api')),kind:'error',msg:'Give api SPRING_DATASOURCE_URL under environment.'});}
    else if(!m){P.push({line:cLine(ae,'SPRING_DATASOURCE_URL'),kind:'error',msg:'Write the URL as jdbc:postgresql://HOST:PORT/DATABASE.'});}
    else{if(m[1]==='localhost'||m[1]==='127.0.0.1'){P.push({line:cLine(ae,'SPRING_DATASOURCE_URL'),kind:'error',msg:'Inside the api container, localhost is api itself. Use the database service name, db.'});}
      else if(m[1]!=='db'){P.push({line:cLine(ae,'SPRING_DATASOURCE_URL'),kind:'error',msg:'The host must be the database service name in this file: db.'});}
      if((m[2]||'5432')!=='5432'){P.push({line:cLine(ae,'SPRING_DATASOURCE_URL'),kind:'error',msg:'Services reach PostgreSQL on its container port, 5432.'});}
      if(de.POSTGRES_DB===undefined){P.push({line:cLine(db,'environment',cLine(sv,'db')),kind:'error',msg:'Keep POSTGRES_DB on db: it names the database the URL uses.'});}
      else if(m[3]!==String(de.POSTGRES_DB)){P.push({line:cLine(ae,'SPRING_DATASOURCE_URL'),kind:'error',msg:'The database name must match POSTGRES_DB ('+de.POSTGRES_DB+').'});}}
    if(de.POSTGRES_USER===undefined){P.push({line:cLine(db,'environment',cLine(sv,'db')),kind:'error',msg:'Keep POSTGRES_USER on db: it names the user the API logs in as.'});}
    else if(String(ae.SPRING_DATASOURCE_USERNAME||'')!==String(de.POSTGRES_USER)){P.push({line:cLine(ae,'SPRING_DATASOURCE_USERNAME',cLine(api,'environment',1)),kind:'error',msg:'SPRING_DATASOURCE_USERNAME must match POSTGRES_USER ('+de.POSTGRES_USER+').'});}
    var ports=api.ports||[];if(!ports.length||!ports.every(function(p){return /^127\.0\.0\.1:\d+:\d+$/.test(String(p));})){P.push({line:cLine(api,'ports',cLine(sv,'api')),kind:'error',msg:'Publish the API on this machine only: "127.0.0.1:8080:8080".'});}}
  var pv=[[api,ae,'SPRING_DATASOURCE_PASSWORD'],[db,de,'POSTGRES_PASSWORD']].map(function(x){if(!x[0]){return null;}var v=x[1][x[2]];
    if(v===undefined||v===null){P.push({line:cLine(x[0],'environment',1),kind:'error',msg:'Set '+x[2]+' under environment, as ${DB_PASSWORD}.'});return null;}
    var mm=String(v).match(C_INTERP);if(mm&&!mm[1]){mm[1]=mm[2];}if(!mm){P.push({line:cLine(x[1],x[2]),kind:'error',msg:x[2]+' is written as a literal value. Use ${DB_PASSWORD}, filled from .env, so the password never sits in this file.'});return null;}
    if(!C_DOTENV[mm[1]]){P.push({line:cLine(x[1],x[2]),kind:'error',msg:'The practice .env sets DB_PASSWORD only; ${'+mm[1]+'} would be empty.'});return null;}return mm[1];});
  if(pv[0]&&pv[1]&&pv[0]!==pv[1]){P.push({line:cLine(ae,'SPRING_DATASOURCE_PASSWORD'),kind:'error',msg:'Both services must get the same variable, so they share one password.'});}
  var declared=d.volumes&&typeof d.volumes==='object'?Object.keys(d.volumes).filter(function(k){return k!=='__line';}):[];
  if(db){var mounts=(db.volumes||[]).map(function(v){return typeof v==='string'?{s:v.split(':')[0],t:v.split(':')[1]}:{s:v&&v.source,t:v&&v.target};});
    var good=mounts.filter(function(m){return /^\/var\/lib\/postgresql\/?$/.test(m.t||'');})[0];
    if(!good){P.push({line:cLine(db,'volumes',cLine(sv,'db')),kind:'error',msg:'Mount a named volume at /var/lib/postgresql on db, for example pgdata:/var/lib/postgresql.'});}
    else if(/^[.\/~]/.test(good.s||'')){P.push({line:cLine(db,'volumes'),kind:'error',msg:'That is a bind mount of a folder. Database data belongs in a named volume, such as pgdata.'});}
    else if(declared.indexOf(good.s)<0){P.push({line:cLine(db,'volumes'),kind:'error',msg:'Declare the volume '+good.s+' under a top-level volumes: key.'});}}
  out.push('docker compose config (simulated, shortened)');
  if(api){out.push('services.api: build ./backend, ports '+(api.ports||[]).join(', '));out.push('  SPRING_DATASOURCE_URL='+(ae.SPRING_DATASOURCE_URL||'(missing)'));out.push('  SPRING_DATASOURCE_PASSWORD='+(pv[0]?'(value from .env, not shown)':'(problem)'));}
  if(db){out.push('services.db: image '+(db.image||'?')+', volumes '+((db.volumes||[]).join? (db.volumes||[]).map(String).join(', '):'?'));out.push('  POSTGRES_PASSWORD='+(pv[1]?'(value from .env, not shown)':'(problem)'));}
  out.push('volumes: '+(declared.join(', ')||'(none)'));
  return {problems:P,output:out,ok:!P.length,summary:'Two services, one named volume, a loopback port and no password in the file.',note:!P.length?'The URL works because Compose resolves the service name db to the database container, which listens on 5432 and created the database shop.':''};}
