/* Checks for the port-change task: ports as "HOST:CONTAINER" strings and the api datasource URL (yamlLite is shared). */
function snMap(p){var s=String(p).trim().replace(/\/(tcp|udp)$/i,''),w=s.split(':');if(w.length===3){w.shift();}
  if(w.length!==2||!/^\d+$/.test(w[0])||!/^\d+$/.test(w[1])){return null;}return {h:w[0],c:w[1]};}
function snLine(text,needle,def){var L=text.split('\n');for(var i=0;i<L.length;i++){if(L[i].indexOf(needle)>=0&&L[i].trim().charAt(0)!=='#'){return i+1;}}return def;}
function snCheck(text){var y=yamlLite(text),d=y.doc,P=y.problems.slice(),sv=d.services||{},api=sv.api,db=sv.db,bad={};
  function add(k,line,msg,kind){P.push({line:line,kind:kind||'error',msg:msg});if((kind||'error')==='error'){bad[k]=1;}}
  if(!api){add('b',1,'Keep the api service under services.');}
  if(!db){add('t',1,'Keep the db service under services.');}
  if(api&&String(api.build||'').replace(/^\.\//,'')!=='backend'){add('x',cLine(sv,'api'),'api builds from its Dockerfile: build: ./backend.');}
  if(db&&!/^postgres:18\b/.test(String(db.image||''))){add('x',cLine(sv,'db'),'db uses the ready-made image: image: postgres:18.');}
  function mappings(svc,k,name){var ps=svc&&svc.ports,line=cLine(svc,'ports',1);
    if(!Array.isArray(ps)||!ps.length){add(k,line,name+' needs a published port: add a mapping under ports.');return null;}
    var out=[],lim=false;ps.forEach(function(p){if(p&&typeof p==='object'){lim=true;return;}var m=snMap(p);if(!m){add(k,snLine(text,String(p),line),'Write each mapping as "HOST:CONTAINER", for example "127.0.0.1:3000:3000".');return;}m.line=snLine(text,String(p),line);out.push(m);});
    if(lim){add(k,line,'Write each mapping as "HOST:CONTAINER" in this practice editor.','limit');}
    if(lim&&!out.length){return null;}
    return out;}
  var okB=false,okT=false,okU=false;
  if(api){var mb=mappings(api,'b','The API');
    if(mb){var g=mb.filter(function(m){return m.h==='9090'&&m.c==='8080';})[0];
      if(g){okB=!bad.b;}else{var w=mb.filter(function(m){return m.h==='9090';})[0];
        if(w){add('b',w.line,'The right side is the container port, and the API listens on 8080 in its container.');}
        else{add('b',mb[0]?mb[0].line:cLine(api,'ports'),'The browser opens the API at localhost:9090, so 9090 is the host side, on the left.');}}}}
  if(db){var mt=mappings(db,'t','The database');
    if(mt){var g2=mt.filter(function(m){return m.h==='6543'&&m.c==='5432';})[0];
      if(g2){okT=!bad.t;}else{var w2=mt.filter(function(m){return m.h==='6543';})[0];
        if(w2){add('t',w2.line,'The right side is the container port, and PostgreSQL listens on 5432 in its container.');}
        else{add('t',mt[0]?mt[0].line:cLine(db,'ports'),'Laptop tools connect at localhost:6543, so 6543 is the host side, on the left.');}}}}
  var url='';
  if(api){var ae=cEnv(api);url=String(ae.SPRING_DATASOURCE_URL||'');var m=url.match(/^jdbc:postgresql:\/\/([^:\/]+)(?::(\d+))?\/(\w+)$/),ul=cLine(ae,'SPRING_DATASOURCE_URL',snLine(text,'SPRING_DATASOURCE_URL',cLine(api,'environment',1)));
    if(!url){add('u',cLine(api,'environment',cLine(sv,'api')),'Give api SPRING_DATASOURCE_URL under environment.');}
    else if(!m){add('u',ul,'Write the URL as jdbc:postgresql://HOST:PORT/DATABASE.');}
    else{var n0=P.length;
      if(m[1]==='localhost'||m[1]==='127.0.0.1'){add('u',ul,'Inside the api container, localhost is api itself. Use the database service name, db.');}
      else if(m[1]!=='db'){add('u',ul,'The host must be the database service name in this file: db.');}
      if(m[2]&&m[2]!=='5432'){add('u',ul,m[2]==='6543'?'6543 is the laptop side of the mapping. Inside the network, db listens on its container port.':'Services reach PostgreSQL on its container port, not a published port.');}
      if(m[3]!=='shop'){add('u',ul,'The database name stays shop.');}
      okU=P.length===n0;}}
  var out=['Callers and targets (simulated)',
    '  browser on the laptop: localhost:9090 -> '+(okB?'api, container port 8080: reached':'not reached'),
    '  tool on the laptop: localhost:6543 -> '+(okT?'db, container port 5432: reached':'not reached'),
    '  api container: '+(url||'(no URL)')+' -> '+(okU?'db, container port 5432: reached':'not reached')];
  var ok=!P.length;
  return {problems:P,output:out,ok:ok,ticks:{browser:okB,tool:okT,url:okU},summary:'Each caller reaches its target.',note:ok?'The laptop uses the new host ports; the API still reaches PostgreSQL by service name and container port, which the mapping change never touched.':''};}
