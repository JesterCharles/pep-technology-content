var TOPIC={
acts:['context','expose','probes','components'],
predict:{correct:'agg',
 why:{
 agg:'Component and detail visibility default to <code>never</code>, so the default response is the aggregate status and the group names.',
 all:'Showing components needs <code>show-components</code> (or <code>show-details</code>) to be set, and connection details need more care still.',
 list:'Only <code>health</code> is exposed over HTTP by default, and it shows a summary, not a list of endpoints.',
 nf:'The health endpoint is exposed by default, so it answers.'}},
mcq:{
 2:{correct:'risk',
  why:{
  risk:'Endpoints such as <code>env</code>, <code>threaddump</code> and <code>loggers</code> can reveal internals or change log levels. Keep the list minimal, and put it behind authentication.',
  safe:'Values are masked by default, but other endpoints still reveal internals, and <code>loggers</code> can change log levels.',
  slow:'The problem here is exposure, not speed.',
  nostart:'It starts normally, which is why the risk is easy to miss.'}},
 3:{correct:'ready',
  why:{
  ready:'A failing readiness probe removes the instance from routing until the database returns, and nothing restarts it. A restart could not fix a database outage anyway.',
  both:'A failing liveness probe makes the platform restart the process, repeatedly, without fixing the database.',
  live:'A failing liveness probe restarts the process, which cannot fix the database, while readiness stays <code>UP</code> and traffic keeps arriving.',
  neither:'With no probe watching the database, traffic keeps arriving and requests fail.'}}},
code:{
 /* Activity 4, the final: a simulated app.jar. A start replaces the running app; curl reads whichever start is running. */
 4:{goals:['def','vis'],
  init:function(){return {mode:null};},
  sim:function(x){var line=x.line.trim(),st=x.E.st;
   var NEXT={def:'Start the app with its default settings, then read /actuator/health.',vis:'Now start it with component visibility on and read the health endpoint again.'};
   var nudge=function(){var l=x.left();return st.mode&&l.indexOf(st.mode)>=0?' Now read /actuator/health.':l.length&&NEXT[l[0]]?' '+NEXT[l[0]]:'';};
   if(!line){return {lines:[],msg:'Nothing to run: type a command, then press <kbd>Enter</kbd>.'};}
   if(/^java -jar (\.\/)?app\.jar$/.test(line)){st.mode='def';
    return {lines:[['','Started app.jar on port 8080 with the default health settings.']],msg:'The app is running with its default health settings. In a real terminal you would stop a running copy (Ctrl+C) first; here a new start replaces the old one.'+nudge()};}
   if(/^java (-Dmanagement\.endpoint\.health\.show-components=always -jar (\.\/)?app\.jar|-jar (\.\/)?app\.jar --management\.endpoint\.health\.show-components=always)$/.test(line)){st.mode='vis';
    return {lines:[['','Started app.jar on port 8080 with component visibility on.']],msg:'The app is running with component visibility on. In a real terminal you would stop a running copy (Ctrl+C) first; here a new start replaces the old one.'+nudge()};}
   var m=/^curl( -s| -sS| -i| -si| -is| --include| -X GET)* ['"]?(http:\/\/)?(localhost|127\.0\.0\.1):8080\/actuator\/health['"]?( -s| -sS| -i| -si| -is| --include| -X GET)*$/.exec(line);
   if(m){
    if(!st.mode){return {lines:[['e','curl: (7) Failed to connect to localhost port 8080: Connection refused']],msg:'Nothing is listening on port 8080 yet: start the app first.'};}
    var inc=/(^| )(-i|-si|-is|--include)( |$)/.test(line),head=inc?'HTTP/1.1 200\n\n':'';
    if(st.mode==='def'){x.g.def=1;return {lines:(head+'{"groups":["liveness","readiness"],"status":"UP"}').split('\n').map(function(t){return ['',t];}),msg:'The default response shows only the aggregate status and the group names: no components.'+nudge()};}
    x.g.vis=1;return {lines:(head+'{"components":{"db":{"status":"UP"},"diskSpace":{"status":"UP"},"livenessState":{"status":"UP"},"ping":{"status":"UP"},"readinessState":{"status":"UP"},"ssl":{"status":"UP"}},"groups":["liveness","readiness"],"status":"UP"}').split('\n').map(function(t){return ['',t];}),msg:'With component visibility on, the response lists each component, including <code>db</code>.'+nudge()};}
   return {lines:[['w','Not supported here. This practice terminal runs java -jar app.jar, with or without a management property, and answers curl requests to localhost:8080/actuator/health.']],msg:'That command is not supported in this practice terminal.'+nudge()};}}}
};
