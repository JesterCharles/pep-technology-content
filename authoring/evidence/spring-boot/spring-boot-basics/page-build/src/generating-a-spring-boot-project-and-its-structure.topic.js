/* The generated files, defined before TOPIC reads them. */
var POM='<project>\n  <parent>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-parent</artifactId>\n    <version>4.1.2</version>\n  </parent>\n  <groupId>com.acme</groupId>\n  <artifactId>workshops</artifactId>\n  <version>0.0.1-SNAPSHOT</version>\n  <properties>\n    <java.version>25</java.version>\n  </properties>\n  <dependencies>\n    <dependency>\n      <groupId>org.springframework.boot</groupId>\n      <artifactId>spring-boot-starter-webmvc</artifactId>\n    </dependency>\n    <dependency>\n      <groupId>org.springframework.boot</groupId>\n      <artifactId>spring-boot-starter-webmvc-test</artifactId>\n      <scope>test</scope>\n    </dependency>\n  </dependencies>\n</project>';
var TEST='package com.acme.workshops;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.boot.test.context.SpringBootTest;\n\n@SpringBootTest\nclass WorkshopsApplicationTests {\n\n  @Test\n  void contextLoads() {\n  }\n}';
/* find . and find src: every folder and file, or files only with -type f. */
function tree(l){var all=['src','src/main','src/main/java','src/main/java/com','src/main/java/com/acme','src/main/java/com/acme/workshops','src/main/java/com/acme/workshops/WorkshopsApplication.java','src/main/resources','src/main/resources/application.properties','src/test','src/test/java','src/test/java/com','src/test/java/com/acme','src/test/java/com/acme/workshops','src/test/java/com/acme/workshops/WorkshopsApplicationTests.java'];
 if(!/^find src/.test(l)){all=['.','./HELP.md','./mvnw','./mvnw.cmd','./pom.xml'].concat(all.map(function(f){return './'+f;}));}
 return (/ -type f/.test(l)?all.filter(function(f){return /\.\w+$|mvnw$/.test(f);}):all).join('\n');}
var MAIN='package com.acme.workshops;\n\nimport org.springframework.boot.SpringApplication;\nimport org.springframework.boot.autoconfigure.SpringBootApplication;\n\n@SpringBootApplication\npublic class WorkshopsApplication {\n\n  public static void main(String[] args) {\n    SpringApplication.run(WorkshopsApplication.class, args);\n  }\n}';
var TOPIC={
acts:['context','files','scan','build'],
predict:{correct:'ok',
 why:{
 ok:'Right. The group and artifact join to make the base package, <code>com.acme.workshops</code>, and Spring Web brings Spring MVC and an embedded server.',
 swap:'The group comes first in the package name, so this would put the code under <code>workshops.com.acme</code>.',
 reactive:'Spring Reactive Web is the separate WebFlux stack, not the Spring MVC this course uses.',
 none:'With no web dependency, nothing in the project serves HTTP requests.'}},
/* Activity 3: graded MCQ (one retry, then every option is explained and the activity locks). */
mcq:{
 3:{correct:'scan',why:{
  scan:'Right. Component scanning starts at the main class package, so a controller moved outside it is never registered and its requests find no handler.',
  res:'<code>src/main/resources</code> holds settings and static files, not compiled Java.',
  pom:'Maven never lists individual application classes.',
  port:'A port is not tied to Java packages. The handler was never registered.'}}},
code:{
 /* Activity 2: print the three generated files from the project folder. */
 2:{goals:['pom','main','props'],canned:{
  supported:'This practice terminal prints the workshops project: try cat with a path from the project folder, or ls.',
  next:{pom:'The build file is still to open.',main:'The main application class is still to open.',props:'The settings file is still to open.'},
  commands:[
   {re:'^(cat|head|less|more) (\\./)?pom\\.xml$',goal:'pom',out:POM,msg:'That is the whole build file: the Boot parent, the Java version and the starters.'},
   {re:'^(cat|head|less|more) (\\./)?src/main/java/com/acme/workshops/WorkshopsApplication\\.java$',goal:'main',out:MAIN,msg:'The main class carries <code>@SpringBootApplication</code> and starts the app.'},
   {re:'^(cat|head|less|more) (\\./)?src/main/resources/application\\.properties$',goal:'props',out:'spring.application.name=workshops',msg:'Settings sit with the other non-code files.'},
   {re:'^(cat|head|less|more) (\\./)?(src/main/java/com/acme/workshops/)?application\\.properties$',cls:'e',out:'cat: application.properties: No such file or directory',
    msg:'The settings file is not at the project root or among the Java sources.'},
   {re:'^grep \\S+ (\\./)?pom\\.xml$',
    out:function(l){var t=l.split(/\s+/)[1].replace(/^["\']|["\']$/g,'');return POM.split('\n').filter(function(x){return x.indexOf(t)>=0;}).join('\n');},
    msg:'<code>grep</code> printed only the matching lines. Open the whole file to read the parent and the Java version.'},
   {re:'^ls$',out:'HELP.md  mvnw  mvnw.cmd  pom.xml  src',msg:'The project folder holds the build files and <code>src</code>.'},
   {re:'^find (\\.|src) -name ["\']\\*\\.java["\']$',
    out:function(l){var p=/^find \./.test(l)?'./':'';return p+'src/main/java/com/acme/workshops/WorkshopsApplication.java\n'+p+'src/test/java/com/acme/workshops/WorkshopsApplicationTests.java';},
    msg:'Two Java files: the main class and its test.'},
   {re:'^(cat|head|less|more) (\\./)?src/test/java/com/acme/workshops/WorkshopsApplicationTests\\.java$',out:TEST,msg:'The generated test starts the whole application once and fails if it cannot start.'},
   {re:'^(cat|head|less|more) (\\./)?mvnw$',out:'#!/bin/sh\n(the Maven wrapper script, not shown in full)',msg:'<code>mvnw</code> is the Maven wrapper: a script that fetches the right Maven version and runs it.'},
   {re:'^find (\\.|src)/?( -type f)?$',out:tree,msg:'The settings file sits under <code>src/main/resources</code>, the Java code under <code>src/main/java</code>.'},
   {re:'^cd( |$)',cls:'e',out:'bash: cd: not supported in this practice terminal',msg:'Not supported here: use paths from the project folder.'}]}},
 /* Activity 4, the final: the old test and run terminal, with the port changed to 8081 and a request to it. */
 4:{goals:['test','run','call'],canned:{
  supported:'This practice terminal runs ./mvnw test, ./mvnw spring-boot:run (or java -jar on the packaged jar) and curl for the workshops project.',
  next:{test:'Check the project with its tests first.',run:'The tests ran. Now start the application.',call:'The app is running. Call it on the port its log shows.'},
  commands:[
   {re:'^(\\./mvnw|mvn)( -q)?( clean)? (test|package|verify)( -q)?$',goal:'test',
    out:function(l){if(/ -q/.test(l)){return {text:'',msg:'The generated test passed. Quiet mode (<code>-q</code>) prints nothing when the build succeeds.'};}return '[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0\n'+(/ package/.test(l)?'[INFO] Building jar: /home/dev/workshops/target/workshops-0.0.1-SNAPSHOT.jar\n':'')+'[INFO] BUILD SUCCESS';},
    msg:'The generated test passed.'},
   {re:'^((\\./mvnw|mvn)( -q)? spring-boot:run( -q)?|java -jar (\\./)?target/workshops-0\\.0\\.1-SNAPSHOT\\.jar)$',goal:'run',
    out:'Starting WorkshopsApplication using Java 25\nTomcat started on port 8081 (http) with context path \'/\'\nStarted WorkshopsApplication in 1.6 seconds',
    msg:'The app is running. Read its port from the Tomcat line of the log.'},
   {re:'^curl( -s| -i)* [\'"]?(http://)?localhost:8081(/\\S*?)?[\'"]?( -s| -i)*$',goal:'call',
    out:function(l){var m=/localhost:8081(\/[^\s'"]*)?/.exec(l);return head(l,'404')+errBody(404,'Not Found',(m&&m[1])||'/');},
    msg:'The app answered on 8081. The 404 is Spring Boot\'s own reply: no controller maps that path yet.'},
   {re:'^curl\\b.*localhost:8080',cls:'e',out:'curl: (7) Failed to connect to localhost port 8080 after 0 ms: Couldn\'t connect to server',
    msg:'Nothing listens on 8080 now. The startup log names the port the app actually uses.'},
   {re:'^cat (\\./)?src/main/resources/application\\.properties$',out:'spring.application.name=workshops\nserver.port=8081',msg:'The settings file sets the port the log reports.'}]}}}
};
/* Boot's default error body (DefaultErrorAttributes): timestamp, status, error and path, with one fixed example timestamp. */
function errBody(code,error,path){return JSON.stringify({timestamp:'2026-12-02T10:15:30.123+00:00',status:code,error:error,path:path});}
/* The status line for curl -i (or --include): the status, the JSON content type, then a blank line. */
function head(l,code){return / -i( |$)/.test(l)?'HTTP/1.1 '+code+'\nContent-Type: application/json\n\n':'';}
