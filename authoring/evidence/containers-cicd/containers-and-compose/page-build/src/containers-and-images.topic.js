/* Practice terminals for containers-and-images: Docker (activities 2, 3 and 5) and Podman on a simulated Mac (activity 4). */
function ciHex(n,len){var s='',x=(n*2654435761+12345)>>>0;while(s.length<len){x=(x*1103515245+12345)>>>0;s+=('00000000'+x.toString(16)).slice(-8);}return s.slice(0,len);}
var TOPIC={
acts:['warmup','instances','flags','podman','tidy'],
prompt:function(S){return S.step===4?'mac$':'$';},
complete:function(v){var c=['docker run -d --name ','docker ps','docker ps -a','docker stop ','docker rm ','podman machine init','podman machine start','podman run -d ','podman ps'];var m=c.filter(function(x){return x.indexOf(v)===0&&x!==v;});return m.length===1?m[0]:null;},
/* Activity 5 starts with the demo server running and last night's smoke-test container left behind. */
init:function(step){var t={g:{},ctr:[],n:0,vm:0,pctr:[]};
 if(step===5){t.ctr=[{id:ciHex(901,64),img:'nginx:alpine',nm:true,name:'storefront',st:'up',cmd:'"/docker-entrypoint.…"',rm:false,age:'Up 2 days'},
  {id:ciHex(902,64),img:'hello-world',nm:false,name:'sleepy_lamport',st:'exited',cmd:'"/hello"',rm:false,age:'Exited (0) 14 hours ago',old:true}];}
 return t;},
/* Look-ups never count as a miss, even where this terminal does not support them (_module.spec.md §1). */
neutral:(function(){var L=['^docker compose (ps|logs|images|top|config|ls)( |$)','^docker (ps|images|logs|inspect|top)( |$)','^docker (container|volume|network|image) (ls|list|inspect)( |$)','^(ls|pwd|cat|clear|help)( |$)'];
 var P=L.concat(['^podman (ps|images|inspect|logs|info|version)( |$)','^podman machine (list|ls|inspect|info)( |$)']);return {2:L,3:L,4:P,5:L};})(),
goals:{2:['two','ps'],3:['left','gone'],4:['vm','prun','pps'],5:['found','removed','kept']},
predict:{correct:'a',why:{
 a:'each <code>docker run</code> creates a new container from the same image, and the image is not copied.',
 b:'the image is a shared read-only template; running it again does not copy it.',
 c:'<code>docker run</code> never restarts an old container; it creates a new one each time.',
 d:'three runs make three containers, not one.'}},
run:function(line,term,S,api){
 var t=S.t,out=[],msg='',step=+term,miss=false;function o(c,s){out.push([c,s]);}
 function pad(s,n){s=String(s);while(s.length<n){s+=' ';}return s;}
 function table(list,all){var rows=list.filter(function(c){return all||c.st==='up';}),wide=rows.reduce(function(n,c){return Math.max(n,c.img.length+3);},15);o('o','CONTAINER ID   '+pad('IMAGE',wide)+pad('COMMAND',26)+pad('STATUS',26)+'NAMES');
  rows.forEach(function(c){o('o',c.id.slice(0,12)+'   '+pad(c.img,wide)+pad(c.cmd,26)+pad(c.age||(c.st==='up'?'Up 12 seconds':'Exited (0) 9 seconds ago'),26)+c.name);});
  if(!rows.length){o('h','(no rows: nothing '+(all?'exists':'is running')+')');}return rows;}
 var w=line.trim().split(/\s+/).filter(Boolean);o('c',line);if((w[0]==='docker'||w[0]==='podman')&&w[1]==='container'&&w[2]){w.splice(1,1);if(w[1]==='ls'||w[1]==='list'){w[1]='ps';}}
 if(!w.length){o('h','(nothing to run)');}
 else if(/&&|\|\||;|\|/.test(line)){o('e','This practice terminal runs one command at a time.');msg='Nothing ran. Type the first command, press Enter, then type the next one.';}
 else if(step===4&&w[0]==='docker'){o('e','docker: command not found');msg='This Mac has Podman, not Docker. Use podman with the same subcommands.';}
 else if(step!==4&&w[0]==='podman'){o('e','podman: not available in this practice terminal');msg='This activity uses Docker. Podman comes in Activity 4.';}
 else if(w[0]==='docker'||w[0]==='podman'){var P=w[0]==='podman',list=P?t.pctr:t.ctr,sub=w[1]||'';
  if(P&&sub==='machine'){var a=w[2];
   if(a==='init'&&w.length===3){if(t.vm){o('e','Error: podman-machine-default: VM already exists');}else{t.vm=1;o('o','Looking up Podman Machine image ... (shortened)');o('o','Machine init complete');o('o','To start your machine run:');o('o','');o('o','\tpodman machine start');msg='The VM exists but is not running yet.';}}
   else if(a==='start'&&w.length===3){if(!t.vm){o('e','Error: podman-machine-default: VM does not exist');msg='Create it first with podman machine init.';}else if(t.vm===2){o('e','Error: unable to start "podman-machine-default": already running');}else{t.vm=2;o('o','Starting machine "podman-machine-default" (shortened)');o('o','Machine "podman-machine-default" started successfully');msg='The Linux VM is running; Podman commands now reach it.';api.goal('vm');}}
   else if(a==='init'||a==='start'){o('e','podman machine '+a+' with extra options or a machine name is not available in this practice terminal: type podman machine '+a+' on its own.');}else{o('e','podman machine '+(a||'')+' is not available in this practice terminal (init and start are).');}}
  else if(P&&t.vm!==2&&(sub==='run'||sub==='ps'||sub==='images'||sub==='build')){o('e','Cannot connect to Podman. Please verify your connection to the Linux system using \x60podman system connection list\x60, or try \x60podman machine init\x60 and \x60podman machine start\x60 to manage a new Linux VM (shortened)');msg='On a Mac, containers run inside the Linux VM, so it must exist and be running first.';}
  else if(sub==='run'){var d=false,rm=false,name=null,img=null,bad=null;
   for(var i=2;i<w.length;i++){var x=w[i];if(!img&&/^-[dit]{2,}$/.test(x)){w.splice.apply(w,[i,1].concat(x.slice(1).split('').map(function(z){return '-'+z;})));x=w[i];}if(x==='-i'||x==='-t'){}else if(x==='-d'||x==='--detach'){d=true;}else if(x==='--rm'){rm=true;}else if(x==='--name'){name=w[++i]||'';}else if(x.indexOf('--name=')===0){name=x.slice(7);}else if(x.charAt(0)==='-'){bad=x;break;}else if(!img){img=x;}else{bad=x;break;}}
   if(!P&&img){img=img.replace(/^docker\.io\/(library\/)?/,'');}var known=P?{'docker.io/library/nginx:alpine':'nginx'}:{'nginx:alpine':'nginx','nginx':'nginx','hello-world':'hello','hello-world:latest':'hello'};
   if(bad){o('e',bad.charAt(0)==='-'?'option '+bad+' is not available in this practice terminal (-d, --rm and --name are)':'extra word '+bad+': a command after the image is not available in this practice terminal');}
   else if(!img){o('e','"'+w[0]+' run" requires at least 1 argument: the image');}
   else if(P&&(img==='nginx:alpine'||img==='nginx')){o('e','Short image names are not available in this practice terminal: on a real machine a short name can make Podman ask which registry to search. Use the full name docker.io/library/nginx:alpine.');}
   else if(!known[img]){o('e','The image '+img+' is not on this simulated machine. Available: '+(P?'docker.io/library/nginx:alpine':'nginx:alpine, hello-world')+'.');}
   else if(name===''){o('e','--name needs a value');}
   else if(name&&list.some(function(c){return c.name===name;})){var ex=list.filter(function(c){return c.name===name;})[0];o('e','docker: Error response from daemon: Conflict. The container name "/'+name+'" is already in use by container "'+ex.id+'". You have to remove (or rename) that container to be able to reuse that name.');msg='Names are unique. Pick a new name, or remove the old container first.';}
   else if(known[img]==='nginx'&&!d){o('e','The practice terminal stops here: nginx keeps running, so without -d it would hold your terminal until you pressed Ctrl+C. Add -d to run it in the background.');}
   else{t.n++;var c={id:ciHex(t.n+(P?50:0),64),img:img==='nginx'?'nginx':img,nm:!!name,name:name||(['quirky_turing','eager_hopper','calm_lovelace','brave_noether','keen_babbage'][t.n%5]),st:'up',cmd:known[img]==='nginx'?'"/docker-entrypoint.…"':'"/hello"',rm:rm};
    if(known[img]==='hello'){c.st='exited';if(d){o('o',c.id);}else{o('o','');o('o','Hello from Docker!');o('o','This message shows that your installation appears to be working correctly.');o('o','(output shortened)');}
     if(rm){t.rmRun=1;msg='hello-world printed its message and exited. --rm deleted the container as it exited. Check docker ps -a.';}else{list.push(c);t.leftRun=1;msg='hello-world printed its message and exited. The container stays behind. Check docker ps -a.';}}
    else{list.push(c);o('o',c.id);msg='Detached: Docker printed the new container\'s full ID and gave you the prompt back.'+(name?'':' No --name, so it got an invented name.');if(P){msg='Podman printed the container ID: the same run command, the same image, now inside the Linux VM.';api.goal('prun');}}}}
  else if(sub==='ps'){var all=w[2]==='-a'||w[2]==='--all';if(w.length>(all?3:2)){o('e','only ps and ps -a are available in this practice terminal');}else{var rows=table(list,all);
   if(P){if(rows.some(function(c){return c.name==='web';})){api.goal('pps');msg='web is listed from Podman, just as docker ps would list it.';}}
   else if(step===2){var named=t.ctr.filter(function(c){return c.st==='up'&&c.img.indexOf('nginx')===0&&c.nm;});if(named.length>=2){api.goal('two');api.goal('ps');msg='Two containers, one image. Each row is its own instance with its own name.';}else{msg='docker ps lists '+rows.length+' running container'+(rows.length===1?'':'s')+'. You need two named ones from nginx:alpine.';}}
   else if(step===3){if(all&&t.leftRun&&rows.some(function(c){return c.img.indexOf('hello')===0;})){api.goal('left');msg='There it is: the hello-world container stays as Exited until you remove it.';}
    if(all&&t.rmRun){api.goal('gone');msg=(t.leftRun?'Only the run without --rm left a row. ':'')+'The --rm run left no container behind; the image is still there.';}
    if(!all){msg='Plain docker ps shows only running containers. hello-world has already exited, so add -a.';}}
   else if(step===5){var left=t.ctr.some(function(c){return c.st!=='up'&&c.name!=='storefront';}),demo=t.ctr.some(function(c){return c.name==='storefront'&&c.st==='up';});
    if(all){api.goal('found');msg=left?'The Exited row is what the smoke test left behind.':'Every container is listed, and no leftover is among them.';}
    else if(left){msg='docker ps lists running containers only, so stopped ones do not show here.';}
    if(t.g.removed&&demo&&!left){api.goal('kept');msg='storefront is still running and nothing is left over.';}}}}
  else if(sub==='stop'||sub==='rm'){var fr=false;if(sub==='rm'){w=w.filter(function(x,j){if(j>1&&(x==='-f'||x==='--force')){fr=true;return false;}return true;});}var nm=w[2],ix=-1;list.forEach(function(c,j){if(c.name===nm||c.id.indexOf(nm||'#')===0){ix=j;}});
   if(!nm||w.length>3){o('e',w[0]+' '+sub+': give exactly one container name');}
   else if(ix<0){o('e','Error response from daemon: No such container: '+nm);if(sub==='rm'&&/^(hello-world|nginx)(:[a-z0-9.-]+)?$/.test(nm)){msg=nm+' is an image; rm takes a container\'s name or ID.';}}
   else if(sub==='stop'){var wasDemo=step===5&&list[ix].name==='storefront';if(list[ix].rm){list.splice(ix,1);}else{list[ix].st='exited';list[ix].age='Exited (0) 1 second ago';}o('o',nm);msg='Stopped. '+(ix<list.length&&list[ix]&&list[ix].name===nm?'It still exists as Exited until you remove it.':'It had --rm, so it was removed as it stopped.');
    if(wasDemo){miss=true;}}
   else if(list[ix].st==='up'&&(!fr||step===5&&list[ix].name==='storefront')){o('e',fr?'The practice terminal keeps '+nm+' running: it is the demo server.':'Error response from daemon: cannot remove container "'+nm+'": container is running: stop the container before removing or force remove');if(step===5&&list[ix].name==='storefront'){miss=true;msg='storefront is the demo server: the task keeps it running.';}}
   else{var was=list[ix];list.splice(ix,1);o('o',nm);msg='Removed the container. Its image is still on the machine.';
    if(step===5&&was.old&&t.ctr.some(function(c){return c.name==='storefront'&&c.st==='up';})){api.goal('removed');msg='The leftover container is gone and its image is untouched. List the containers once more to confirm.';}}}
  else if(sub==='images'||sub==='build'){o('h',w[0]+' '+sub+' is not available in this practice terminal. The Your machine panel above lists the images.');}
  else{o('e',w[0]+' '+sub+': not available in this practice terminal (run, ps, stop and rm are)');}}
 else{o('e',w[0]+': not available in this practice terminal');}
 if(step===5&&!t.ctr.some(function(c){return c.name==='storefront'&&c.st==='up';})){msg='storefront is stopped, but it is the demo server that has to keep running. Press Restart activity to start this task again.';}
 var log=api.$('log-'+term);out.forEach(function(x){var dv=document.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
 if(!msg&&out.length&&out[out.length-1][0]==='e'){msg='That command did not run, so nothing changed. Read the last terminal line, fix the command and run it again.';}
 api.say('<p>'+api.esc(msg||'Command run.')+'</p>'+api.goalStatus());
 return {miss:miss,error:!!out.length&&out[out.length-1][0]==='e'};
},
render:function(S,api){var t=S.t,P=S.step===4,list=P?t.pctr:t.ctr;
 api.$('m-img-h').textContent=P?'Images in the Podman VM':'Images: read-only templates';
 api.$('m-images').innerHTML=P?'<li><code>docker.io/library/nginx:alpine</code></li>':'<li><code>nginx:alpine</code></li><li><code>hello-world:latest</code></li>';
 var ul=api.$('m-ctrs');ul.innerHTML='';
 if(S.step===5){ul.innerHTML='<li>Not shown here: list them in the terminal.</li>';}
 else if(!list.length){ul.innerHTML='<li>None yet.</li>';}
 else{list.forEach(function(c){var li=document.createElement('li');li.innerHTML='<code>'+api.esc(c.name)+'</code> from <code>'+api.esc(c.img)+'</code> <span class="chip '+(c.st==='up'?'ok':'wait')+'">'+(c.st==='up'?'running':'exited')+'</span>';ul.appendChild(li);});}
 api.$('m-ctr-h').textContent=P?'Containers inside the Linux VM':'Containers: instances';
 api.$('m-note').textContent=P?(t.vm===2?'Podman machine: running. Containers live inside this Linux VM.':t.vm?'Podman machine: created, not started.':'Podman machine: none yet. On a Mac, containers need this Linux VM.'):'Both images are already downloaded, so nothing is pulled in this practice.';
}
};
