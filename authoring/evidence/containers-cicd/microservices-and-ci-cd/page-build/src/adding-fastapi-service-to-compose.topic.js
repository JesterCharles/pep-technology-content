/* A3 is a state finder (M2-E1): model and goal are main's PEP_CONFIG functions, verbatim. A2 and A4 are file editors. */
var TOPIC={
acts:['warmup','file','listen','fix'],
init:function(){return {g:{}};},
goals:{2:['url','vol','dbenv','decl'],3:['tried','state'],4:['listen','dburl']},
predict:{correct:'a',why:{
 a:'Traffic arrives on the container\u2019s network address, where the server is not listening.',
 b:'Privileges change nothing here.',
 c:'The two <code>127.0.0.1</code> addresses name different places: your laptop, and the container\u2019s own loopback.',
 d:'A published port goes to one service; file order does not choose it.'}},
choice:{3:{nudge:'This state does not show a call from api succeeding. Check both controls.',
 settled:'The state to find is <code>0.0.0.0</code> with the api service as the caller.',
 groups:[
  {name:'a3-bind',label:'Server listens on',want:'all',why:{loop:'Only callers inside the same container can connect.',all:'Callers on every network address can connect, including other containers.'}},
  {name:'a3-who',label:'Caller',want:'api',why:{inside:'A shell inside connects either way: the call stays in the container.',laptop:'Through a published port it arrives on the container\u2019s network address, so the server must listen there too.',api:'The call arrives from another container, so the server must listen on the network address.'}}],
 ticks:function(s,t){t.b=t.b||{};t.w=t.w||{};t.b[s.bind]=1;t.w[s.who]=1;return {tried:!!(t.b.loop&&t.b.all&&t.w.inside&&t.w.laptop&&t.w.api)};},
 model:function(s){
  var ok=s.bind==='all'||s.who==='inside';
  var path={inside:'localhost:8000, from inside the reports container',laptop:'127.0.0.1:8000 on the laptop, through the published port',api:'http://reports:8000, over the Compose network'}[s.who];
  var why=s.who==='inside'?'The call stays inside the container, so even the loopback address accepts it.':(ok?'The call arrives on the container\u2019s network address, and the server listens there.':'The call arrives on the container\u2019s network address, and the server is not listening there.');
  return '<p><strong>'+(ok?'Connected.':'Connection fails.')+'</strong> Path: '+path+'.</p><p>'+why+'</p>';},
 goal:function(s){return s.bind==='all'&&s.who==='api';}}},
editors:{2:{file:'compose.yaml',starter:"services:\n  api:\n    build: ./backend\n    ports:\n      - \"127.0.0.1:8080:8080\"\n  db:\n    image: postgres:18\n    volumes:\n      - pgdata:/var/lib/postgresql\n  reports:\n    build: ./reports\n    environment:\n      # TODO: point DATABASE_URL at reports' own database\n  reports-db:\n    image: postgres:18\n    # TODO: keep its data in its own named volume\n    environment:\n      # TODO: database and user reports, password from .env\nvolumes:\n  pgdata:\n  # TODO: declare that volume\n",check:f2Check,ticks:f2Ticks},
 4:{file:'compose.yaml',starter:"services:\n  # api, db and reports-db: unchanged, not shown\n  reports:\n    build: ./reports\n    # TODO: api's calls are refused: fix how reports starts\n    command: fastapi dev app/main.py --port 8000\n    environment:\n      # TODO: reach reports' own database from this container\n      DATABASE_URL: postgresql://reports:${REPORTS_DB_PASSWORD}@localhost:5432/reports\n",check:f4Check,ticks:f2Ticks}}
};
