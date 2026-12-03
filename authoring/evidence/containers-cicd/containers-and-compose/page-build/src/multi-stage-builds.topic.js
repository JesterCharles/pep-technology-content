/* Checklist ticks for the practice editor. They read the same stages as the checks above and only say which part
   of the file is in place; whether the file passes is decided by the check alone. */
function dfLines(xs){return xs.map(function(x){return x.line;});}
function dfClean(P,lines){return !P.some(function(p){return lines.indexOf(p.line)>=0;});}
function beTicks(text,r){var x=dfStages(text),st=x.st,P=r.problems||[];if(st.length<2){return {};}var last=st[st.length-1];
  var copies=last.steps.filter(function(s){return s.op==='COPY'||s.op==='ADD';}),starts=last.steps.filter(function(s){return s.op==='ENTRYPOINT'||s.op==='CMD';}),runs=last.steps.filter(function(s){return s.op==='RUN'&&/java\b.*-jar/.test(s.args);});
  var copy=copies.length>0&&dfClean(P,dfLines(copies));
  return {stage:/jre/.test(last.image)&&!/jdk/.test(last.image),copy:copy,start:copy&&starts.length>0&&dfClean(P,dfLines(starts).concat(dfLines(runs)))};}
function feTicks(text,r){var x=dfStages(text),st=x.st,P=r.problems||[];if(st.length<2){return {};}var last=st[st.length-1];
  var copies=last.steps.filter(function(s){return s.op==='COPY'||s.op==='ADD';});
  return {stage:/^(docker\.io\/)?(library\/)?nginx(:|@|$)/.test(last.image),copy:copies.length>0&&dfClean(P,dfLines(copies))};}
var TOPIC={
acts:['warmup','backend','frontend','contents','fix'],
init:function(){return {g:{},inn:{}};},
goals:{2:['stage','copy','start'],3:['stage','copy'],4:['inside'],5:['copy','start']},
predict:{correct:'b',why:{
 a:'one stage ships everything it created, not just the jar.',
 b:'A single stage keeps everything it created: the JDK base, the downloaded dependencies, the source and the jar. The next activity moves the jar into a second, smaller stage.',
 c:'a runtime-only image needs a second stage that copies just the jar.',
 d:'the build also added the JDK, the Maven cache and the jar.'}},
editors:{
 2:{file:'backend/Dockerfile',starter:"FROM eclipse-temurin:25-jdk AS build\nWORKDIR /app\nCOPY mvnw pom.xml ./\nCOPY .mvn .mvn\nRUN ./mvnw -q dependency:go-offline\nCOPY src ./src\nRUN ./mvnw -q package -DskipTests\n\n# TODO: start a second stage on a JRE image\n\n# TODO: copy in only the jar, from the build stage\n\n# TODO: start the jar you copied\n\n",check:t3Check2,ticks:beTicks},
 3:{file:'frontend/Dockerfile',starter:"FROM node:24-alpine AS ui\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\n# TODO: start a second stage on an nginx image\n\n# TODO: copy in only dist, from the Node stage,\n# to where nginx serves files\n\n",check:t3Check3,ticks:feTicks},
 5:{file:'backend/Dockerfile',starter:"FROM eclipse-temurin:25-jdk AS build\nWORKDIR /app\nCOPY mvnw pom.xml ./\nCOPY .mvn .mvn\nRUN ./mvnw -q dependency:go-offline\nCOPY src ./src\nRUN ./mvnw -q package -DskipTests\n\nFROM eclipse-temurin:25-jre\n# TODO: copy in only the jar, not the whole build folder\nCOPY --from=build /app /app\n# TODO: start the jar you copied\nENTRYPOINT [\"java\", \"-jar\", \"/app/target/app.jar\"]\n",check:t3Check2,ticks:beTicks}},
/* Activity 4 is a choice check (engine choiceCheck): one retry, then every item shows where it belongs and why. */
choice:{4:{goal:['inside'],retry:'Look at the diagram again: only what crosses into the last stage ships.',toggles:[
 {id:'in-jdk',want:false,why:'The JDK compiles the code in the build stage, and no line copies it out.'},
 {id:'in-m2',want:false,why:'Maven downloads it in the build stage; it stays there.'},
 {id:'in-src',want:false,why:'The source is copied into the build stage only.'},
 {id:'in-jar',want:true,why:'Its <code>COPY --from</code> line carries it across.'},
 {id:'in-jre',want:true,why:'It is the base image of the final stage, so it ships.'}]}},
act:function(a,b,S,api){var t=S.t;
 if(a==='in'){var k=b.getAttribute('data-k');t.inn[k]=!t.inn[k];b.setAttribute('aria-pressed',t.inn[k]?'true':'false');}
}
};
