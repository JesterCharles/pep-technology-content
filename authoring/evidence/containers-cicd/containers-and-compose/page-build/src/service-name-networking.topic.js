/* Checklist ticks for the compose editor: which caller is already right. Whether the file passes is decided by snCheck. */
function snTicks(text,r){return r.ticks||{};}
var TOPIC={
acts:['warmup','reach','addresses','fix'],
init:function(){return {g:{},last:null};},
goals:{2:['self','name'],3:['addr'],4:['browser','tool','url']},
predict:{correct:'a',why:{
 a:'inside api, localhost is api itself, and nothing listens on 5432 there.',
 b:'each container has its own network stack, so sharing a laptop does not share localhost.',
 c:'publishing a db port only opens it on the laptop; api still looks inside itself.',
 d:'Compose resolves service names; it never rewrites localhost.'}},
/* Activity 3 is a choice check (engine choiceCheck): one retry, then every row shows its answer and why. */
choice:{3:{goal:['addr'],retry:'For each caller, ask first whether it runs on the laptop or inside the Compose network.',groups:[
 {name:'r-browser',label:'A browser on your laptop opens the API',want:'a',why:{
  a:'The laptop is outside the Compose network, so it uses the published host port.',
  b:'The laptop cannot resolve the service name <code>api</code>; that name works only inside the network.'}},
 {name:'r-api',label:'The api container connects to PostgreSQL',want:'b',why:{
  a:'Inside <code>api</code>, <code>localhost</code> is <code>api</code> itself.',
  b:'The service name plus the container port; traffic between services never uses a published port.',
  c:'5433 is the host port. Inside the network, <code>db</code> listens on its container port, 5432.'}},
 {name:'r-tool',label:'A database tool on your laptop connects',want:'a',why:{
  a:'The published host port is the laptop\'s way in.',
  b:'The laptop cannot resolve the service name <code>db</code>; use the published host port instead.'}}]}},
editors:{4:{file:'compose.yaml',starter:"services:\n  api:\n    build: ./backend\n    ports:\n      # TODO: the browser opens the API at localhost:9090\n      - \"127.0.0.1:9090:9090\"\n    environment:\n      # TODO: api must still reach the database\n      SPRING_DATASOURCE_URL: jdbc:postgresql://localhost:6543/shop\n  db:\n    image: postgres:18\n    ports:\n      # TODO: laptop tools connect at localhost:6543\n      - \"127.0.0.1:6543:6543\"\n",check:snCheck,ticks:snTicks}},
act:function(a,b,S,api){var t=S.t;
 if(a==='try'){var k=b.getAttribute('data-k'),M={
  self5432:['refused','Connection to localhost:5432 refused. Inside api, localhost is api itself, and nothing listens on 5432 there.'],
  self8080:['self','Connected, but to api itself: its own web server on 8080. localhost never leaves the container.'],
  db5432:['ok','Connected to PostgreSQL. The name db resolved on shop_default to the db container, which listens on container port 5432.'],
  db5433:['refused','Connection to db:5433 refused. 5433 is the host port on your laptop; inside the network, db listens on 5432.']}[k];
  t.last=k;if(k==='self5432'){api.goal('self');}if(k==='db5432'){api.goal('name');}
  api.say('<p>'+(M[0]==='ok'?'<span class="chip ok">connected</span> ':M[0]==='self'?'<span class="chip wait">reached itself</span> ':'<span class="chip no">refused</span> ')+api.esc(M[1])+'</p>'+api.goalStatus());}
 this.render(S,api);
},
render:function(S,api){var t=S.t,L={self5432:'Last test: api to localhost:5432, stayed inside api, refused.',self8080:'Last test: api to localhost:8080, reached api itself.',db5432:'Last test: api to db:5432 over shop_default, connected.',db5433:'Last test: api to db:5433, refused: wrong side of the mapping.'},m=api.$('m-last');
 if(m){m.textContent=S.step===2&&t.last?L[t.last]:(S.step===3?'The mappings: api "127.0.0.1:8080:8080", db "127.0.0.1:5433:5432".':'No connection tried yet.');}
 [].forEach.call(document.querySelectorAll('[data-m-own]'),function(n){n.hidden=S.step<2;});}
};
