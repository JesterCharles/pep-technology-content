/* Two simulated machines. Each folder lists the tools it holds; the shell runs the first PATH folder that holds a command. */
var MACHINES={
 ana:{user:'ana',home:'/home/ana',path:['/usr/lib/jvm/java-17/bin','/opt/jdk-25/bin','/usr/bin','/bin'],
  LOC:{'/usr/lib/jvm/java-17/bin':['java','javac','jshell'],'/opt/jdk-25/bin':['java','javac','jshell'],'/usr/bin':['bash','ls','echo','which'],'/bin':['bash','ls'],'/home/ana/tools/apache-maven-3.10.0/bin':['mvn','mvn.cmd']},
  VER:{'/usr/lib/jvm/java-17/bin':'17','/opt/jdk-25/bin':'25'},
  JDK:{'/usr/lib/jvm/java-17':1,'/opt/jdk-25':1},
  DIRS:{'/home/ana':['tools'],'/home/ana/tools':['apache-maven-3.10.0'],'/home/ana/tools/apache-maven-3.10.0':['bin'],'/opt':['jdk-25'],'/opt/jdk-25':['bin'],'/usr/lib/jvm':['java-17'],'/usr/lib/jvm/java-17':['bin']},
  runtime:{'/usr/lib/jvm/java-17/bin':'/usr/lib/jvm/java-17','/opt/jdk-25/bin':'/opt/jdk-25'}},
 raj:{user:'raj',home:'/home/raj',path:['/opt/jre-25/bin','/usr/bin','/bin'],
  LOC:{'/opt/jre-25/bin':['java'],'/usr/lib/jvm/jdk-25/bin':['java','javac','jshell'],'/usr/bin':['bash','ls','echo','which'],'/bin':['bash','ls'],'/home/raj/tools/apache-maven-3.10.0/bin':['mvn','mvn.cmd']},
  VER:{'/opt/jre-25/bin':'25','/usr/lib/jvm/jdk-25/bin':'25'},
  JDK:{'/usr/lib/jvm/jdk-25':1,'/opt/jre-25':1},
  DIRS:{'/home/raj':['tools'],'/home/raj/tools':['apache-maven-3.10.0'],'/home/raj/tools/apache-maven-3.10.0':['bin'],'/opt':['jre-25'],'/opt/jre-25':['bin'],'/usr/lib/jvm':['jdk-25'],'/usr/lib/jvm/jdk-25':['bin']},
  runtime:{'/opt/jre-25/bin':'/opt/jre-25','/usr/lib/jvm/jdk-25/bin':'/usr/lib/jvm/jdk-25'}}};
var V25=['openjdk version "25.0.4.1" 2026-08-18 LTS','OpenJDK Runtime Environment Temurin-25.0.4.1+1 (build 25.0.4.1+1-LTS)','OpenJDK 64-Bit Server VM Temurin-25.0.4.1+1 (build 25.0.4.1+1-LTS, mixed mode, sharing)'];
var V17=['openjdk version "17.0.12" 2024-07-16 LTS','OpenJDK Runtime Environment Corretto-17.0.12.7.1 (build 17.0.12+7-LTS)','OpenJDK 64-Bit Server VM Corretto-17.0.12.7.1 (build 17.0.12+7-LTS, mixed mode, sharing)'];
function machineState(id){var M=MACHINES[id];return {m:id,path:M.path.slice(),jhome:null,look:null};}
/* A PATH entry kept as typed, such as a quoted ~/tools/...: bash expands a leading ~ when it searches PATH, which(1) does not. */
function home(st,p){return p.replace(/^~(?=\/|$)/,function(){return MACHINES[st.m].home;});}
function findCmd(st,cmd,asWhich){var M=MACHINES[st.m];for(var i=0;i<st.path.length;i++){var l=M.LOC[asWhich?st.path[i]:home(st,st.path[i])];if(l&&l.indexOf(cmd)>=0){return st.path[i];}}return null;}
/* Runs one command line on a simulated machine: returns {lines:[[cls,text]], msg}. Unsupported commands say so plainly. */
function shellRun(x){var st=x.E.st,M=MACHINES[st.m],g=x.g,C=x.C,out=[],msg='',s=x.line.trim(),m;function o(c,t){out.push([c,t]);}
 /* bash expands an unquoted ~ in the typed text (after = and :), never a ~ that arrives inside $PATH's value */
 function expand(v,quoted){var bad=null;if(!quoted){v=v.replace(/(^|:)~(?=\/|:|$)/g,function(mm,p){return p+M.home;});}var r=v.replace(/\$\{?([A-Za-z_]+)\}?/g,function(mm,n){if(n==='PATH'){return st.path.join(':');}if(n==='HOME'){return M.home;}if(n==='JAVA_HOME'){return st.jhome||'';}bad=n;return '';});
  if(bad){return {err:'$'+bad+' is not available in this practice terminal (only $PATH, $HOME and $JAVA_HOME are).'};}return {v:r};}
 if(!s){return {lines:[],msg:'Nothing to run: type a command, then press <kbd>Enter</kbd>.'};}
 if(/[;|&<>`]/.test(s)){o('e','Operators such as ; | & and redirection are not available in this practice terminal.');}
 else if((m=s.match(/^export\s+(PATH|JAVA_HOME)=(.*)$/))){var raw=m[2].trim(),single=false;
  var dq=false;if(/^"[^"]*"$/.test(raw)){raw=raw.slice(1,-1);dq=true;}else if(/^'[^']*'$/.test(raw)){raw=raw.slice(1,-1);single=true;}
  else if(/\s/.test(raw)){o('e','Spaces split the value here; quote it, for example export PATH="/opt/tool/bin:$PATH".');raw=null;}
  if(raw!==null){if(single&&raw.indexOf('$')>=0){o('e','Single quotes keep $PATH as plain text, so the old folders would be lost. Use double quotes so $PATH expands.');}
   else{var ex=expand(raw,dq);if(ex.err){o('e',ex.err);}
    else if(m[1]==='PATH'){var parts=ex.v.split(':').filter(function(p){return p;}).map(function(p){return p.replace(/\/+$/,'');});
     if(parts.indexOf('/usr/bin')<0){o('e','That PATH would drop /usr/bin and /bin, the folders that hold ls and echo. Include $PATH to keep the old folders.');}
     else{var had=st.path;st.path=parts;msg='PATH updated for this terminal session. The panel shows the new order.';
      if(parts.some(function(p){return /^~(\/|$)/.test(p);})){o('w','Note: inside quotes ~ stays as text; bash still searches it, but write $HOME.');}
      parts.forEach(function(p,k){var tl=M.LOC[home(st,p)+'/bin'],sub=tl&&home(st,findCmd(st,tl[0])||'')!==home(st,p)+'/bin';if(M.LOC[home(st,p)]||parts.indexOf(p)!==k||(had.indexOf(p)>=0&&!sub)){return;}
       if(sub){o('w','Note: '+p+' holds no commands itself. They are in '+p+'/bin, so PATH needs that folder.');msg='The shell looks only inside the folders '+C('PATH')+' lists, not in their subfolders. Run '+C('export')+' again with '+C(p+'/bin')+'.';}
       else{o('w','Note: '+p+' itself holds no tools on this machine, so it adds nothing.');}});}}
    else{st.jhome=ex.v.replace(/\/+$/,'');msg=C('JAVA_HOME')+' set. Maven uses the Java in '+C('$JAVA_HOME/bin')+'.';if(!M.JDK[st.jhome]){o('w','Note: '+st.jhome+' is not a Java folder on this machine.'+(M.JDK[st.jhome.replace(/\/bin$/,'')]?' JAVA_HOME takes the folder above bin: '+st.jhome.replace(/\/bin$/,'')+'.':''));}}}}}
 else if(/^export\s+\S+/.test(s)){o('e','Only PATH and JAVA_HOME can be set in this practice terminal.');}
 else if((m=s.match(/^echo\s+(.+)$/))){var e2=expand(m[1].replace(/^"|"$/g,''),/^".*"$/.test(m[1]));if(e2.err){o('e',e2.err);}else{o('o',e2.v);}}
 else if((m=s.match(/^which\s+(\S+)$/))){var w=findCmd(st,m[1],true);st.look={cmd:m[1],dir:w};st.look.tilde=!w&&!!findCmd(st,m[1],false);if(w){o('o',w+'/'+m[1]);}else if(st.look.tilde){o('w','(which prints nothing: which does not expand ~ in PATH)');}else{o('w','(which prints nothing: '+m[1]+' is not in any PATH folder)');}}
 else if(/^(java|javac|mvn|jshell)(\s|$)/.test(s)){var cmd=s.split(/\s+/)[0],arg=s.slice(cmd.length).trim(),dir=findCmd(st,cmd);st.look={cmd:cmd,dir:dir};
  if(!dir){o('e','bash: '+cmd+': command not found');msg=cmd==='mvn'?'No '+C('PATH')+' folder holds '+C('mvn')+'. Maven\'s '+C('bin')+' folder needs to be on '+C('PATH')+'.':'No '+C('PATH')+' folder holds '+C(cmd)+'.';}
  else if(cmd==='java'&&arg==='-version'){var v=M.VER[home(st,dir)];(v==='25'?V25:V17).forEach(function(l){o('o',l);});
   if(v==='25'){g.java=1;x.ok=1;msg='Java 25 runs: '+C(dir)+' is the first '+C('PATH')+' folder that holds '+C('java')+'.';}else{msg='That is Java 17: '+C(dir)+' comes before '+C('/opt/jdk-25/bin')+' in '+C('PATH')+'.';}}
  else if(cmd==='javac'&&arg==='-version'){var v2=M.VER[home(st,dir)];o('o','javac '+(v2==='25'?'25.0.4.1':'17.0.12'));if(v2==='25'){g.javac=1;x.ok=1;msg='The JDK 25 compiler is found first.';}else{msg='That is the JDK 17 compiler. The JDK 25 '+C('bin')+' folder must come first.';}}
  else if(cmd==='mvn'&&(arg==='-v'||arg==='--version'||arg==='-version')){var jdir=st.jhome?st.jhome+'/bin':findCmd(st,'java'),jv=jdir?M.VER[home(st,jdir)]:null,rt=jdir?M.runtime[home(st,jdir)]:null;
   if(!jv){o('e','The JAVA_HOME environment variable is not defined correctly,');o('e','this environment variable is needed to run this program.');msg=C('JAVA_HOME')+' points to a folder without Java. Point it at a JDK folder.';}
   else{o('o','Apache Maven 3.10.0 (c43a36b8d67be7e0805a411bc0898af1a51f5472)');o('o','Maven home: '+M.home+'/tools/apache-maven-3.10.0');o('o','Java version: '+(jv==='25'?'25.0.4.1, vendor: Eclipse Adoptium':'17.0.12, vendor: Amazon.com Inc.')+', runtime: '+rt);o('o','Default locale: en_US, platform encoding: UTF-8, time zone: Etc/UTC');o('o','OS name: "linux", version: "6.8.0", arch: "amd64", family: "unix"');
    if(jv==='25'){g.mvn=1;x.ok=1;msg='Maven runs, using Java 25 from '+C(rt)+'.';}else{msg='Maven runs, but with Java 17: it uses '+(st.jhome?C('JAVA_HOME'):'the first '+C('java')+' on '+C('PATH'))+'.';}}}
  else{o('e','Only java -version, javac -version and mvn -v are available for '+cmd+' in this practice terminal.');}}
 else if(/^ls(\s|$)/.test(s)){var la=s.slice(2).trim(),lq=/^"[^"]*"$/.test(la),le=expand(lq?la.slice(1,-1):la,lq),dd=(le.v||'').replace(/\/+$/,'');if(!la){dd=M.home;}
  if(le.err){o('e',le.err);}else if(M.LOC[dd]){o('o',M.LOC[dd].join('  '));o('w','(The real folder holds more files; this practice terminal lists only the tools this topic uses.)');}else if(M.DIRS[dd]){o('o',M.DIRS[dd].join('  '));}else{o('e','ls: '+dd+': not available in this practice terminal');}}
 else{o('e',s.split(/\s+/)[0]+': not available in this practice terminal');msg='Here you can use '+C('which')+', '+C('echo')+', '+C('export')+', '+C('ls')+', '+C('java')+', '+C('javac')+' and '+C('mvn')+'.';}
 /* A correct step that is not a check (export, echo, which, ls with no error line) is neutral, not a failed attempt. */
 if(!/^(java|javac|mvn|jshell)(\s|$)/.test(s)&&!out.some(function(l){return l[0]==='e';})){x.ok=1;}
 if(!msg){msg=out.length&&out[out.length-1][0]==='e'?'That did not run, so nothing changed.':'Command run.';}
 return {lines:out,msg:msg};}
/* The panel: PATH folders in order, the tools each holds, the last lookup and JAVA_HOME. */
function drawModel(x){var n=x.E.n,st=x.E.st,M=MACHINES[st.m],l=document.getElementById('pathlist-'+n);if(!l){return;}while(l.firstChild){l.removeChild(l.firstChild);}
 st.path.forEach(function(p){var li=document.createElement('li'),a=document.createElement('code'),h=document.createElement('span');a.textContent=p;h.className='has';
  h.textContent=(M.LOC[home(st,p)]||[]).filter(function(c){return /^(java|javac|jshell|mvn)$/.test(c);}).join(', ')||(M.LOC[home(st,p)]?'other tools':'no commands here');
  if(st.look&&st.look.dir===p){li.className='hit';h.textContent+=' (used for '+st.look.cmd+')';}li.appendChild(a);li.appendChild(document.createTextNode(' '));li.appendChild(h);l.appendChild(li);});
 document.getElementById('lookup-'+n).textContent=st.look?(st.look.dir?st.look.cmd+' found in '+st.look.dir:st.look.tilde?st.look.cmd+': which does not expand ~ in PATH':st.look.cmd+': not in any PATH folder'):'None yet.';
 document.getElementById('jhome-'+n).textContent=st.jhome||'(not set)';}
var TOPIC={
acts:['warmup','path','ide','repair'],
predict:{correct:'a',
 why:{
 a:'The shell runs the first <code>java</code> it finds in <code>PATH</code> order, so an older Java folder listed first wins. It cannot find <code>mvn</code> at all until Maven\'s <code>bin</code> folder is on <code>PATH</code>.',
 b:'A runtime-only download would lack <code>javac</code>, but it could not explain <code>mvn</code> being missing or <code>java</code> reporting 17.',
 c:'Maven is a command-line tool; the shell must find <code>mvn</code> on <code>PATH</code>, the same as any other command.',
 d:'<code>JAVA_HOME</code> tells Maven which Java to use, but the shell still needs <code>mvn</code> on <code>PATH</code> to start it, and <code>java</code> still follows <code>PATH</code>.'}},
code:{
 2:{goals:['java','javac','mvn'],sim:shellRun,render:drawModel,init:function(){return machineState('ana');}},
 3:{goals:['open','sdk'],apply:function(x){var C=x.C,g=x.g,op=x.val('ide-open'),sdk=x.val('ide-sdk'),p=[];
  var om={'':'Choose how to open the project.',src:'Opening only '+C('src')+' skips '+C('pom.xml')+', so the IDE does not import it as a Maven project.',file:'Opening one '+C('.java')+' file does not import the Maven project or its settings.'};
  var sm={'':'Choose a project SDK.',none:'With no SDK, the IDE cannot compile or check the code.',j17:'JDK 17 is older than the Java 25 the lab needs.'};
  g.open=op==='pom'?1:0;g.sdk=sdk==='j25'?1:0;
  if(!g.open){p.push(om[op]);}if(!g.sdk){p.push(sm[sdk]);}
  if(p.length){return 'Not yet: '+p.join(' ')+' Change it and Apply again.';}
  return 'Project set up. The IDE imports the project from '+C('pom.xml')+' and compiles it with JDK 25 from '+C('/opt/jdk-25')+'. Its JDK list is separate from your terminal\'s '+C('PATH')+'.';}},
 4:{goals:['javac','home','mvn'],init:function(){return machineState('raj');},render:drawModel,sim:function(x){var r=shellRun(x),st=x.E.st,g=x.g;
  g.home=st.jhome==='/usr/lib/jvm/jdk-25'?1:0;
  if(g.mvn&&st.jhome!=='/usr/lib/jvm/jdk-25'){g.mvn=0;x.ok=0;r.msg='Maven runs, but the team build needs '+x.C('JAVA_HOME')+' set to the full JDK folder, so Maven uses that JDK.';}
  if(g.java&&!g.javac){g.java=0;}
  if(/^java\s+-version$/.test(x.line.trim())&&findCmd(st,'java')==='/opt/jre-25/bin'){r.msg='Java 25 runs, but from '+x.C('/opt/jre-25/bin')+'. Check what else that folder holds.';}
  return r;}}}
};
