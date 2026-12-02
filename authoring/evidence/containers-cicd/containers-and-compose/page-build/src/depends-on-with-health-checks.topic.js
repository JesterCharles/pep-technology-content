var TOPIC={
acts:['warmup','order','file','read','fix'],
init:function(){return {g:{},cfg:null,lines:null};},
goals:{2:['short','healthy'],3:['hc','wait'],4:['read'],5:['hc','wait']},
predict:{correct:'b',why:{
 a:'<code>db</code> starting first only means its container exists; PostgreSQL may still be initialising.',
 b:'<code>depends_on</code> alone waits only until the <code>db</code> container is running, so <code>api</code> can try to connect before PostgreSQL answers.',
 c:'a health check is optional; without one, Compose just cannot know when <code>db</code> is ready.',
 d:'waiting for PostgreSQL to answer takes a health check; <code>depends_on</code> alone cannot know.'}},
/* Activity 4 is a choice check (engine choiceCheck): one retry, then every row shows its answer and why. */
choice:{4:{goal:['read'],retry:'Read the words in brackets, then ask whether the wait of api is over.',groups:[
 {name:'p1',label:'<code>shop-db-1   Up 3 seconds (health: starting)</code>',want:'wait',why:{
  wait:'No check has passed yet, so the wait is not over.',
  start:'<code>api</code> starts only after a passing check, and none has passed yet.',
  stop:'Compose gives up only when <code>db</code> turns unhealthy, and starting is not that.'}},
 {name:'p2',label:'<code>shop-db-1   Up 25 seconds (healthy)</code>',want:'start',why:{
  start:'A check passed, so the wait is over and Compose starts <code>api</code>.',
  wait:'A check already passed; there is nothing left to wait for.',
  stop:'Healthy is the good state; nothing has failed.'}},
 {name:'p3',label:'<code>shop-db-1   Up 70 seconds (unhealthy)</code>',want:'stop',why:{
  stop:'The checks failed in a row, so <code>api</code> never starts and <code>up</code> stops with dependency failed to start.',
  start:'<code>api</code> waits for a healthy <code>db</code>, and this one is not.',
  wait:'Unhealthy is final: Compose stops instead of waiting any longer.'}}]}},
editors:{
 3:{file:'compose.yaml',starter:"services:\n  api:\n    build: ./backend\n    # TODO: start api only once db is healthy\n  db:\n    image: postgres:18\n    environment:\n      POSTGRES_DB: shop\n      POSTGRES_USER: shop\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n    # TODO: a health check for db\n",check:dwApi,ticks:dTicks},
 5:{file:'compose.yaml',starter:"services:\n  worker:\n    build: ./worker\n    # TODO: start worker only once db is healthy\n    depends_on: [db]\n  db:\n    image: postgres:18\n    environment:\n      POSTGRES_DB: shop\n      POSTGRES_USER: shop\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n    healthcheck:\n      # TODO: make this test able to pass\n      test: [\"CMD\", \"pg_isready -U shop\"]\n      interval: 10s\n      retries: 5\n",check:dwWorker,ticks:dTicks}},
act:function(a,b,S,api){var t=S.t;
 if(a==='cfg'){t.cfg=b.getAttribute('data-c');api.say('<p>Configuration chosen. Now start the stack.</p>'+api.goalStatus());}
 if(a==='up'){var lines;
  if(!t.cfg){api.say('<p>Choose a configuration first.</p>'+api.goalStatus());return;}
  if(t.cfg==='short'){lines=['0 s   db    container started; PostgreSQL initialising','1 s   api   container started (db is running, not ready)','4 s   api   Connection to db:5432 refused (shortened)','4 s   api   exited with code 1','6 s   db    database system is ready to accept connections'];api.goal('short');api.say('<p>Compose started api once db was running. PostgreSQL was still initialising, so the API failed and exited.</p>'+api.goalStatus());}
  else{lines=['0 s   db    container started (health: starting)','0 s   api   waiting: db must be healthy','6 s   db    pg_isready: accepting connections','6 s   db    healthy','7 s   api   container started','12 s  api   connected to db:5432, started'];api.goal('healthy');api.say('<p>Compose held api back until the health check passed, then started it. The connection worked first time.</p>'+api.goalStatus());}
  t.lines=lines;}
 this.render(S,api);
},
render:function(S,api){var t=S.t,L=api.$('m-log'),c=api.$('m-cfg');
 api.qa('#x2 [data-c]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-c')===t.cfg?'true':'false');});
 if(c){c.textContent=S.step===2?(t.cfg==='short'?'Configuration: depends_on: [db] only.':t.cfg==='healthy'?'Configuration: a health check and condition: service_healthy.':'Configuration: not chosen.'):(S.step===3?'Your file decides which timeline you get.':'Configuration: not chosen.');}
 if(L){L.textContent='';if(S.step===2&&t.lines){t.lines.forEach(function(l){var d=document.createElement('div');d.textContent=l;L.appendChild(d);});}else{L.textContent=S.step===3?'Timeline appears when the stack starts.':'Not started yet.';}}}
};
