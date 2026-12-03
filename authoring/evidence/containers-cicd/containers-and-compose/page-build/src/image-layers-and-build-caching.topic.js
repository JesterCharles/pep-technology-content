/* Checklist ticks for the editors. They read the same problems as the checks and only say which part is in place;
   whether the file passes is decided by the check alone. */
function ordTicks(text,r){return {order:!!r.ok};}
function ignTicks(text,r){return {ign:!!r.ok};}
var IL_FILE='FROM node:24-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nRUN npm run build';
var TOPIC={
acts:['warmup','cache','order','ignore','fix'],
init:function(){return {g:{},built:0,srcChanged:false,out:[]};},
goals:{2:['same','src'],3:['order'],4:['ign'],5:['lock','cache']},
predict:{correct:'b',why:{
 a:'COPY . . is the first step whose input changed, so it and every later step run again, not just the last.',
 b:'the changed file invalidates COPY . ., and every later step rebuilds, including the slow npm ci.',
 c:'FROM and WORKDIR did not change and come before the change, so they stay CACHED.',
 d:'a copied file changed, so the cache for COPY . . no longer matches.'}},
editors:{
 3:{file:'Dockerfile',starter:"FROM node:24-alpine\nWORKDIR /app\n# TODO: keep a source-only change from rerunning npm ci\nCOPY . .\nRUN npm ci\nRUN npm run build\n",check:t2Check3,ticks:ordTicks},
 4:{file:'.dockerignore',starter:"# TODO: one pattern per line: what the\n# build context must leave out\n",check:t2Check4,ticks:ignTicks},
 5:{file:'Dockerfile',starter:"FROM node:24-alpine\nWORKDIR /app\n# TODO: give npm ci every file it reads\nCOPY package.json ./\n# TODO: a change in src must not rerun npm ci\nCOPY src ./src\nRUN npm ci\nCOPY . .\nRUN npm run build\n",check:t2Check3,ticks:ilTicks}
},
act:function(a,b,S,api){var t=S.t;
 function head(n){return ['[+] Building (simulated, shortened)',' => [internal] load build definition from Dockerfile',' => [internal] load .dockerignore',' => [1/'+n+'] FROM docker.io/library/node:24-alpine'];}
 if(a==='src'){t.srcChanged=true;api.say('<p>You changed <code>src/App.jsx</code>. Nothing is rebuilt until you run the build.</p>'+api.goalStatus());}
 if(a==='build'){var L=head(5),msg;L.push(t.built?' => CACHED [2/5] WORKDIR /app':' => [2/5] WORKDIR /app');
  if(!t.built){L.push(' => [3/5] COPY . .',' => [4/5] RUN npm ci',' => [5/5] RUN npm run build');msg='First build: nothing was stored yet, so every step ran.';t.built=1;}
  else if(!t.srcChanged){L.push(' => CACHED [3/5] COPY . .',' => CACHED [4/5] RUN npm ci',' => CACHED [5/5] RUN npm run build');msg='Nothing changed, so every step reused its stored layer: CACHED.';api.goal('same');}
  else{L.push(' => [3/5] COPY . .',' => [4/5] RUN npm ci',' => [5/5] RUN npm run build');msg='src/App.jsx changed, so COPY . . ran again, and so did every step after it, including the slow npm ci, although the dependencies did not change.';t.srcChanged=false;api.goal('src');}
  L.push(' => exporting to image');t.out=L;api.say('<p>'+msg+'</p>'+api.goalStatus());}
 this.render(S,api);
},
render:function(S,api){var t=S.t,f=api.$('m-file'),st=api.$('m-state'),o=api.$('m-out');
 if(f){f.textContent=IL_FILE;}
 if(o){o.innerHTML='';if(S.step===2&&t.out&&t.out.length){o.hidden=false;t.out.forEach(function(l){var d=document.createElement('div');d.textContent=l;o.appendChild(d);});}else{o.hidden=true;}}
 if(st){st.textContent=(S.step===2&&t.built)?'Build output below.':'Nothing built yet.';}
}
};
