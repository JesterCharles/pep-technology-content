/* Practice terminals for ports-volumes-and-environment-variables: publish a port (2), pass settings (4) and the lock-down final (5).
   Activity 3 is a choice check (TOPIC.choice, engine choiceCheck). */
var TOPIC={
acts:['warmup','ports','storage','config','lockdown'],
prompt:function(){return 'laptop$';},
complete:function(v){var c=['docker run ','docker ps','docker rm -f ','docker stop ','curl http://localhost:8080','cat .env'];var m=c.filter(function(x){return x.indexOf(v)===0&&x!==v;});return m.length===1?m[0]:null;},
/* Activity 5 starts with the front-end preview published on every address. */
init:function(step){return {g:{},ctr:step===5?[{name:'preview',img:'nginx:alpine',up:true,lo:false,hp:'8080',ports:'0.0.0.0:8080->80/tcp, [::]:8080->80/tcp'}]:[],env:null,removed:false};},
/* Look-ups never count as a miss, even where this terminal does not support them (_module.spec.md §1). */
neutral:(function(){var L=['^docker compose (ps|logs|images|top|config|ls)( |$)','^docker (ps|images|logs|inspect|top|port)( |$)','^docker (container|volume|network|image) (ls|list|inspect)( |$)','^(ls|pwd|cat|clear|help)( |$)'];return {2:L,4:L,5:L};})(),
goals:{2:['lo','curl'],3:['st'],4:['e','file'],5:['gone','lo','curl']},
predict:{correct:'a',why:{
 a:'<code>-p</code> without an address listens on every host address, so the café network can reach it.',
 b:'only <code>-p 127.0.0.1:8080:80</code> limits it to this machine; plain <code>-p</code> does not.',
 c:'the request goes to the laptop address, so it reaches your published port.',
 d:'publishing exists to let connections in; without an address they come from anywhere.'}},
choice:{3:{goal:['st'],retry:'For each row ask: must it outlive the container, and do you edit it yourself?',groups:[
 {name:'st-photos',label:'Photos customers upload to the shop',want:'named',why:{
  named:'Docker manages that storage and it outlives <code>docker rm -f</code>, so the uploads survive a recreated container.',
  bind:'Nobody edits uploads by hand, and a bind mount ties them to one folder on one machine.',
  none:'Without a mount they live in the container\'s own layer, which <code>docker rm -f</code> deletes.'}},
 {name:'st-seed',label:'SQL seed scripts you are still editing',want:'bind',why:{
  named:'Docker manages that storage, so your edits on the laptop would not appear in it.',
  bind:'You edit them on your machine and the container sees each change; the folder is yours, so it survives <code>docker rm -f</code>.',
  none:'They would exist only in the container\'s layer: you could not edit them from your laptop, and <code>docker rm -f</code> deletes them.'}},
 {name:'st-tmp',label:'Temporary files a build step writes and nobody reads again',want:'none',why:{
  named:'A volume would keep files nobody reads again, long after the container is gone.',
  bind:'It would fill a folder on your machine with files nobody needs.',
  none:'Nothing needs them later: the container\'s own layer holds them, and <code>docker rm -f</code> cleans them up.'}}]}},
run:function(line,term,S,api){
 var t=S.t,out=[],msg='',step=+term,miss=false;function o(c,s){out.push([c,s]);}
 var w=[],qs=false,qc='',qq='',qh=false;for(var qi=0;qi<line.length;qi++){var ch=line.charAt(qi);if(qq){if(ch===qq){qq='';}else{if(/\s/.test(ch)){qs=true;}qc+=ch;}}else if(ch==='"'||ch==="'"){qq=ch;qh=true;}else if(/\s/.test(ch)){if(qc||qh){w.push(qc);}qc='';qh=false;}else{qc+=ch;}}if(qc||qh){w.push(qc);}o('c',line);
 var showAll=false;
 if(w[0]==='docker'&&w[1]==='container'&&w[2]){w.splice(1,1);if(w[1]==='ls'||w[1]==='list'){w[1]='ps';}}
 if(w[0]==='docker'&&w[1]==='ps'&&(w[2]==='-a'||w[2]==='--all')&&w.length===3){w.pop();showAll=true;}
 if(w[0]==='docker'&&w[1]==='rm'&&w.length===4){var fi=w.indexOf('--force')>1?w.indexOf('--force'):w.indexOf('-f');if(fi===3){w[3]=w[2];w[2]='-f';}else if(fi===2){w[2]='-f';}}
 function pad(s,n){s=String(s);while(s.length<n){s+=' ';}return s;}
 function exposed(){return t.ctr.some(function(c){return c.up&&!c.lo;});}
 if(qs){o('e','Quoted values with spaces are not available in this practice terminal; write NAME=value without spaces.');}else if(!w.length){o('h','(nothing to run)');}
 else if(w[0]==='curl'){var cw=w.slice(1).filter(function(x){return !/^-[a-zA-Z]+$/.test(x);});var u=cw[0]||'';if(cw.length!==1){o('e','curl options other than -s, -i and -v are not available in this practice terminal; use curl URL.');}
  else if(/^(http:\/\/)?(localhost|127\.0\.0\.1):8080\/?$/.test(u)){if(t.ctr.some(function(c){return c.up;})){o('o','<!DOCTYPE html>');o('o','<html>');o('o','<head>');o('o','<title>Welcome to nginx!</title>');o('o','(output shortened)');
    if(t.ctr.some(function(c){return c.up&&c.lo;})&&!exposed()){api.goal('curl');msg='nginx answered through the published port, from this machine.';}else{msg='The page opens, but the port is on every host address, so other machines can open it too.';}}
   else{o('e','curl: (7) Failed to connect to localhost port 8080: Connection refused');msg='Nothing is published on port 8080 right now.';}}
  else{o('e','Other addresses are not available in this practice terminal: curl opens http://localhost:8080.');}}
 else if(w[0]==='cat'){if(w[1]==='.env'&&w.length===2){o('o','LOG_LEVEL=debug');o('o','# disposable local-development value, never a real secret');o('o','DB_PASSWORD=dev-only-1');msg='.env holds NAME=value lines. It is listed in .gitignore and .dockerignore, so it never reaches Git or an image.';t.sawEnv=1;}else{o('e','In this practice terminal, cat only shows .env.');}}
 else if(w[0]==='docker'){var sub=w[1];
  if(sub==='ps'&&w.length===2){var rows=t.ctr.filter(function(c){return showAll||c.up;});
   o('o','CONTAINER ID   '+pad('IMAGE',14)+pad('STATUS',26)+pad('PORTS',48)+'NAMES');rows.forEach(function(c,i){o('o','5f2c8e1a9b'+(10+i)+'   '+pad(c.img,14)+pad(c.up?'Up 8 seconds':'Exited (0) 1 second ago',26)+pad(c.up?c.ports:'',48)+c.name);});
   if(!rows.length){o('h','(no rows: nothing '+(showAll?'exists':'is running')+')');}
   var upLo=t.ctr.some(function(c){return c.up&&c.lo&&c.hp==='8080';});
   if((step===2||step===5)&&upLo&&!exposed()){api.goal('lo');msg='PORTS 127.0.0.1:8080->80/tcp: only this machine can connect.';}
   else if((step===2||step===5)&&exposed()){msg='0.0.0.0 and [::] mean every host address: other machines on your network may connect.'+(step===2?' Remove it with docker rm -f '+t.ctr.filter(function(c){return c.up&&!c.lo;})[0].name+' and use 127.0.0.1.':'');}}
  else if(sub==='stop'&&w.length===3){var si=-1;t.ctr.forEach(function(c,i){if(c.name===w[2]){si=i;}});if(si<0){o('e','Error response from daemon: No such container: '+w[2]);}else{t.ctr[si].up=false;o('o',w[2]);msg='Stopped, but the container still exists and keeps its name. Remove it to free the name.';}}
  else if(sub==='rm'&&(w.length===4&&w[2]==='-f'||w.length===3&&w[2]!=='-f')){var f=w.length===4,rn=f?w[3]:w[2],ix=-1;t.ctr.forEach(function(c,i){if(c.name===rn){ix=i;}});
   if(ix<0){o('e','Error response from daemon: No such container: '+rn);}
   else if(t.ctr[ix].up&&!f){o('e','Error response from daemon: cannot remove container "'+rn+'": container is running: stop the container before removing or force remove');msg='A running container cannot be removed with plain rm. Stop it first, or use rm -f.';}
   else{var gone=t.ctr.splice(ix,1)[0];o('o',rn);msg='Container removed; its published port is free again.';if(step===5&&!gone.lo){api.goal('gone');}}}
  else if(sub==='rm'){o('e','docker rm: give a container name, or -f and a name; other forms are not available in this practice terminal.');}
  else if(sub==='run'){var d=false,rm=false,name=null,img=null,p=null,envs=[],ef=null,cmd=[],bad=null;
   for(var i=2;i<w.length;i++){var x=w[i];if(img){cmd.push(x);continue;}if(/^-[dit]+[pe]?$/.test(x)&&x.length>2){w.splice.apply(w,[i,1].concat(x.slice(1).split('').map(function(z){return '-'+z;})));x=w[i];}var eq=/^(--name|--publish|--env|--env-file)=(.*)$/.exec(x);if(eq){w.splice(i,1,eq[1],eq[2]);x=eq[1];}if(x==='--detach'){x='-d';}if(x==='--publish'){x='-p';}
    if(x==='-i'||x==='-t'){}else if(x==='-d'){d=true;}else if(x==='--rm'){rm=true;}else if(x==='--name'){name=w[++i];}else if(x==='-p'){p=w[++i]||'';}else if(x==='-e'||x==='--env'){envs.push(w[++i]||'');}else if(x==='--env-file'){ef=w[++i]||'';}else if(x.charAt(0)==='-'){bad=x;break;}else{img=x;}}
   if(bad){o('e','option '+bad+' is not available in this practice terminal (-d, --rm, --name, -p, -e and --env-file are)');}
   else if(step===2||step===5){
    if(img!=='nginx:alpine'){o('e',img?'The image '+img+' is not available in this practice terminal; use nginx:alpine.':'"docker run" requires at least 1 argument: the image');}
    else if(!d){o('e','The practice terminal stops here: without -d, nginx would hold your terminal. Add -d.');}
    else if(!p){o('e','No -p: the container runs, but nothing on your laptop forwards to it. Add -p.');}
    else if(!/^((127\.0\.0\.1):)?\d+:80(\/tcp)?$/.test(p)){o('e','In this practice terminal, publish container port 80 as HOST:80 or 127.0.0.1:HOST:80.');}
    else{var hp=p.split(':').slice(-2)[0],lo=p.indexOf('127.0.0.1:')===0;
     if(t.ctr.some(function(c){return c.name===(name||'');})){o('e','docker: Error response from daemon: Conflict. The container name "/'+name+'" is already in use. Remove it with docker rm -f '+name+'.');}
     else if(t.ctr.some(function(c){return c.up&&c.hp===hp;})){o('e','docker: Error response from daemon: driver failed programming external connectivity on endpoint '+(name||'container')+': Bind for '+(lo?'127.0.0.1':'0.0.0.0')+':'+hp+' failed: port is already allocated (shortened)');msg='Only one container can hold a host port. Remove the old one or choose another host port.';}
     else{t.ctr.push({name:name||'eager_hopper',img:img,up:true,lo:lo,hp:hp,ports:lo?'127.0.0.1:'+hp+'->80/tcp':'0.0.0.0:'+hp+'->80/tcp, [::]:'+hp+'->80/tcp'});o('o','5f2c8e1a9b'+(9+t.ctr.length)+'d0c4e7a1f3b2c5d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1');msg='Started. Check the PORTS column with docker ps.';if(hp!=='8080'){msg+=' The task asks for host port 8080.';}
      if(!lo){miss=true;msg+=' Without 127.0.0.1 in front, this binding is open to every host address.';}}}}
   else if(step===4){
    var dash=cmd.filter(function(x){return x.charAt(0)==='-';})[0],efn=ef===null?null:ef.replace(/^\.\//,'');
    if(img!=='alpine'||!cmd.length){o('e','In this step, run the alpine image with the env command: docker run --rm ... alpine env');}
    else if(dash&&/^(env|printenv)$/.test(cmd[0])){o('e',cmd[0]+': unrecognized option '+dash+'. Everything after the image name goes to the command inside the container, not to Docker: put -e or --env-file before alpine.');}
    else if(!(/^(env|printenv)$/.test(cmd[0])&&(cmd.length===1||(cmd[0]==='printenv'&&cmd.slice(1).every(function(x){return /^[A-Za-z_][A-Za-z0-9_]*$/.test(x);}))))){o('e','In this practice terminal, the container runs env or printenv NAME; '+cmd[0]+' with these words is not available in this practice terminal.');}
    else{var E=[['PATH','/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin'],['HOSTNAME','3c1e5a7b9d2f']],from={};var okE=true;
     envs.forEach(function(e){var m=e.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);if(m){E.push([m[1],m[2]]);from[m[1]]='e';}else{okE=false;}});
     if(efn!==null){if(efn!=='.env'){o('e','--env-file '+ef+' is not available in this practice terminal: this folder has only .env.');okE=false;}else{E.push(['LOG_LEVEL','debug']);E.push(['DB_PASSWORD','dev-only-1']);from.LOG_LEVEL='file';from.DB_PASSWORD='file';}}
     if(okE){E.push(['HOME','/root']);
      if(cmd.length===1){E.forEach(function(x){o('o',x[0]+'='+x[1]);});
       if(envs.length&&efn===null){api.goal('e');msg='Your -e value is inside the container. The image did not change.';}
       if(efn==='.env'){api.goal('file');msg='Both lines from .env are now environment variables in the container.';}
       if(!envs.length&&efn===null){msg='These are the image defaults. Add -e NAME=value.';}}
      else{var shown=[];cmd.slice(1).forEach(function(n){var hit=null;E.forEach(function(x){if(x[0]===n){hit=x;}});if(hit){o('o',hit[1]);shown.push(n);}});
       if(!shown.length){msg='printenv printed nothing: that name is not set in the container.';}
       else{if(efn===null&&shown.some(function(n){return from[n]==='e';})){api.goal('e');msg='Your -e value is inside the container. The image did not change.';}
        if(efn==='.env'&&shown.some(function(n){return from[n]==='file';})){api.goal('file');msg='The values from .env are now environment variables in the container.';}
        if(!msg){msg='printenv printed the values the container sees.';}}}
      if(!rm){msg+=' Tip: --rm cleans up this short-lived container.';}}
     else if(!out.some(function(x){return x[0]==='e';})){o('e','-e needs NAME=value');}}}}
  else{o('e','docker '+(sub||'')+': not available in this practice terminal (run, ps, stop and rm are)');}}
 else{o('e',w[0]+': not available in this practice terminal');}
 var log=api.$('log-'+term);out.forEach(function(x){var dv=document.createElement('div');dv.className=x[0];dv.textContent=x[1];log.appendChild(dv);});log.scrollTop=log.scrollHeight;
 if(!msg&&out.length&&out[out.length-1][0]==='e'){msg='That command did not run, so nothing changed. Read the last terminal line, fix the command and run it again.';}
 api.say('<p>'+api.esc(msg||'Command run.')+'</p>'+api.goalStatus());
 return {miss:miss,error:!!out.length&&out[out.length-1][0]==='e'};
},
render:function(S,api){var t=S.t;function li(a){return a.map(function(x){return '<li>'+x+'</li>';}).join('');}
 var up=t.ctr.filter(function(c){return c.up;});
 if(S.step===2||S.step===5){api.$('m-ports').innerHTML=up.length?li(up.map(function(c){return '<code>'+api.esc(c.ports)+'</code>';})):'<li>None</li>';
  var any=up.some(function(c){return !c.lo;});api.$('m-reach').innerHTML=!up.length?'<li>Nobody yet: nothing is published</li>':li(['This machine: yes',any?'Other machines on the network: yes <span class="chip no">exposed</span>':'Other machines on the network: no <span class="chip ok">loopback only</span>']);
  api.$('m-store').innerHTML='<li>Only the container\'s own writable layer</li>';api.$('m-env').innerHTML='<li>Image defaults only</li>';}
 if(S.step===4){api.$('m-ports').innerHTML='<li>None</li>';api.$('m-reach').innerHTML='<li>Nobody yet: nothing is published</li>';api.$('m-store').innerHTML='<li>Only the container\'s own writable layer</li>';
  api.$('m-env').innerHTML=t.g.file?li(['<code>LOG_LEVEL=debug</code> (from .env)','<code>DB_PASSWORD</code> (from .env, disposable local value)']):t.g.e?li(['Your <code>-e</code> value']):'<li>Image defaults only</li>';}
}
};
