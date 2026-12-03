/* Checklist ticks for the practice editor: which part of compose.yaml is in place. Whether the file passes is
   decided by t5Check alone. */
function cTicks(text,r){var y=yamlLite(text),d=y.doc||{},sv=d.services||{},api=sv.api,db=sv.db,ae=cEnv(api),de=cEnv(db),P=r.problems||[];
  function none(re){return !P.some(function(p){return re.test(p.msg);});}
  function pwOK(v){if(v===undefined||v===null){return false;}var m=String(v).match(C_INTERP);return !!m&&!!C_DOTENV[m[1]||m[2]];}
  var mount=!!(db&&db.volumes)&&none(/Mount a named volume|bind mount/);
  return {env:!!(ae.SPRING_DATASOURCE_URL&&ae.SPRING_DATASOURCE_USERNAME)&&none(/URL|localhost|host must|container port|database name|USERNAME/)&&pwOK(ae.SPRING_DATASOURCE_PASSWORD),
    dbpw:pwOK(de.POSTGRES_PASSWORD)&&none(/same variable/),
    mount:mount,decl:mount&&!!(d.volumes&&typeof d.volumes==='object')&&none(/Declare the volume/)};}
var TOPIC={
acts:['warmup','file','lifecycle','reset'],
prompt:function(){return 'shop$';},
complete:function(v){var c=['docker compose up -d','docker compose ps','docker compose down','docker compose down -v','docker volume ls'];var m=c.filter(function(x){return x.indexOf(v)===0&&x!==v;});return m.length===1?m[0]:null;},
/* Activity 3 starts with nothing created; activity 4 starts with the stack running and its rows in shop_pgdata. */
init:function(step){return step===4?{g:{},up:true,vol:true,net:true,built:true,downOnce:false}:{g:{},up:false,vol:false,net:false,built:false,downOnce:false};},
/* Look-ups never count as a miss, even where this terminal does not support them (_module.spec.md §1). */
neutral:(function(){var L=['^docker compose (ps|logs|images|top|config|ls)( |$)','^docker (ps|images|logs|inspect|top)( |$)','^docker (container|volume|network|image) (ls|list|inspect)( |$)','^(ls|pwd|cat|clear|help)( |$)'];return {3:L,4:L};})(),
goals:{2:['env','dbpw','mount','decl'],3:['up','keep','gone'],4:['wipe','fresh','check']},
predict:{correct:'a',why:{
 a:'named volumes outlive <code>down</code>, so PostgreSQL finds its data again on the next <code>up</code>.',
 b:'deleting named volumes takes <code>down -v</code>.',
 c:'the rows live in the database volume, not in the API container.',
 d:'rebuilding the API image has nothing to do with the database data.'}},
editors:{2:{file:"compose.yaml",starter:"services:\n  api:\n    build: ./backend\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    # TODO: give api its datasource URL, username\n    # and the password from .env\n  db:\n    image: postgres:18\n    environment:\n      POSTGRES_DB: shop\n      POSTGRES_USER: shop\n      # TODO: give db the same password from .env\n    # TODO: keep db's data in a named volume\n# TODO: declare that volume at the top level\n",check:t5Check,ticks:cTicks}},
run:function(line,term,S,api){
 var t=S.t,out=[],msg='',step=+term,volBefore=t.vol;function o(c,s){out.push([c,s]);}
 /* A command that changes the stack is progress for the attempt rule, even when it ticks no checklist item yet. */
 function sig(){return [t.up,t.vol,t.built,t.downOnce,t.downV].join();}var s0=sig();
 var miss=false,g0=t.g||{};
 var w=line.trim().split(/\s+/).filter(Boolean),cmd=w.join(' ');o('c',line);
 cmd=(function(c){var m;if(c==='docker volume list'){return 'docker volume ls';}
  m=/^docker compose up((?: (?:-d|--detach|--build))+)$/.exec(c);if(m&&/ (?:-d|--detach)(?= |$)/.test(m[1])){return 'docker compose up -d';}
  m=/^docker compose down((?: (?:-v|--volumes))*)$/.exec(c);if(m){return m[1]?'docker compose down -v':'docker compose down';}
  if(/^docker compose ps(?: (?:-a|--all))?$/.test(c)||/^docker (?:ps|container ls|container list)(?: (?:-a|--all))?$/.test(c)){return 'docker compose ps';}
  return c;})(cmd);
 if(!w.length){o('h','(nothing to run)');}
 else if(w[0]==='docker-compose'){o('e','docker-compose: not available in this practice terminal. Compose is now the docker compose plugin: type docker compose.');}
 else if(cmd==='docker compose up -d'){if(t.up){o('o','[+] Running 2/2');o('o',' ✔ Container shop-db-1   Running');o('o',' ✔ Container shop-api-1  Running');msg='Already running: nothing changed.';}
  else{if(!t.built){o('o','[+] Building 41.2s (17/17) FINISHED (shortened)');o('o',' => [api] exporting to image');t.built=true;}
   o('o','[+] Running 4/4');o('o',' ✔ Network shop_default   Created');o('o',' ✔ Volume shop_pgdata     '+(t.vol?'Found':'Created'));o('o',' ✔ Container shop-db-1    Started');o('o',' ✔ Container shop-api-1   Started');
   msg=t.vol?'The volume already existed, so PostgreSQL finds its old data.':'Compose created the network, the volume and both containers.';t.up=true;t.vol=true;t.net=true;}}
 else if(cmd==='docker compose ps'){o('o tbl','NAME         IMAGE         SERVICE   STATUS          PORTS');if(t.up){o('o tbl','shop-api-1   shop-api      api       Up 9 seconds    127.0.0.1:8080->8080/tcp');o('o tbl','shop-db-1    postgres:18   db        Up 10 seconds   5432/tcp');api.goal('up');msg='Both services are Up. Only the API is published, on 127.0.0.1.';}else{o('h','(no rows: the stack is not running)');}}
 else if(cmd==='docker compose down'||cmd==='docker compose down -v'){var V=cmd.slice(-2)==='-v';if(!t.up&&!(V&&t.vol)){o('h','(nothing to remove)');}else{o('o','[+] Running '+(V?4:3)+'/'+(V?4:3));if(t.up){o('o',' ✔ Container shop-api-1  Removed');o('o',' ✔ Container shop-db-1   Removed');o('o',' ✔ Network shop_default  Removed');}if(V&&t.vol){o('o',' ✔ Volume shop_pgdata     Removed');t.vol=false;t.downV=true;t.downOnce=false;}else{t.downOnce=true;}t.up=false;t.net=false;
   msg=V?'Containers, network and the named volume are gone: the data too.':'Containers and network are gone. Check whether the volume survived.';}}
 else if(cmd==='docker volume ls'){o('o tbl','DRIVER    VOLUME NAME');if(t.vol){o('o tbl','local     shop_pgdata');}else{o('h','(no volumes)');}
  if(t.vol&&t.downOnce&&!t.up){api.goal('keep');msg='shop_pgdata survived down: the rows are safe.';}
  else if(!t.vol&&t.downV){api.goal('gone');msg='down -v removed shop_pgdata: the next up starts with an empty database.';}}
 else if(w[0]==='docker'){o('e',cmd+': not available in this practice terminal (compose up -d, ps, down, down -v and volume ls are)');}
 else{o('e',w[0]+': not available in this practice terminal');}
 /* Activity 4: the reset is done when the volume was removed, a later up created a new one, and ps shows the stack. */
 /* Misconception and wrong-target actions count as a miss (A3: down -v before you checked the data survives down;
    A4: plain down, as if it reset the data). */
 if(step===3&&cmd==='docker compose down -v'&&volBefore&&!g0.keep){miss=true;}
 if(step===4&&cmd==='docker compose down'&&volBefore&&!g0.wipe){miss=true;}
 if(step===4){var g=t.g;
  if(cmd==='docker compose down -v'&&volBefore&&!t.vol){g.wipe=1;}
  if(cmd==='docker compose up -d'&&t.up&&!volBefore){if(g.wipe){g.fresh=1;msg='Compose created a new, empty shop_pgdata, so PostgreSQL starts with no rows. Check the stack.';}}
  else if(cmd==='docker compose up -d'&&volBefore&&!g.wipe&&/Found/.test(out.map(function(x){return x[1];}).join(' '))){msg='The volume already existed, so PostgreSQL finds its old rows: your teammate would not get an empty database.';}
  if(cmd==='docker compose ps'&&t.up&&g.fresh){g.check=1;msg='Both services are Up on the new, empty volume.';}}
 var log=api.$('log-'+term);out.forEach(function(x){var dv=document.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
 if(!msg&&out.length&&out[out.length-1][0]==='e'){msg='That command did not run, so nothing changed.';}
 api.say('<p>'+api.esc(msg||'Command run.')+'</p>'+api.goalStatus());
 return {progress:sig()!==s0,miss:miss,error:!!out.length&&out[out.length-1][0]==='e'};
},
render:function(S,api){if(S.step<3){return;}var t=S.t;function li(a){return a.map(function(x){return '<li>'+x+'</li>';}).join('');}
 api.$('m-ctr').innerHTML=t.up?li(['<code>shop-api-1</code> (service api)','<code>shop-db-1</code> (service db)']):'<li>None</li>';
 api.$('m-res').innerHTML=li([t.net?'Network <code>shop_default</code>':'No network',t.vol?'Volume <code>shop_pgdata</code> '+(S.step===4&&t.g.wipe?'(new, empty)':'<span class="chip">data</span>'):'No volume: data deleted']);
 api.$('m-note').textContent=t.up?'Running.':t.vol?'Stopped; the volume keeps the data.':'Nothing running, no data.';}
};
