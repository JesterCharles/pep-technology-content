var TOPIC={
acts:['context','sort','versions','jar'],
predict:{correct:'embedded',
 why:{
 embedded:'Boot adds managed dependency versions, auto-configuration and an embedded server on top of the same Spring MVC, so <code>main</code> is enough to start the app.',
 rewrite:'Boot does not replace Spring MVC. The same annotated controllers keep working; Boot configures the framework around them.',
 skeleton:'Generating a skeleton is a separate tool, Spring Initializr. Boot also acts at runtime, by auto-configuring beans and starting the embedded server.',
 tomcat:'It is the other way round: the server is embedded in the application, so no separate install is needed.'}},
/* Activity 3: main's version MCQ (stem, options, explanations). Activity 2 is main's classify rows as an Apply task. */
mcq:{
 3:{correct:'bom',why:{
  bom:'Declaring a managed dependency without a version picks up the curated, tested one.',
  mvc:'Spring MVC uses a JSON library at runtime, but it does not manage your build versions.',
  server:'The server handles HTTP. Dependency versions are a build concern that the BOM handles.',
  auto:'Auto-configuration creates beans at startup from what is already on the classpath. It never downloads libraries.'}}},
code:{
 2:{goals:['rows'],apply:function(x){var K={row0:'Spring Framework',row1:'Spring Framework',row2:'Spring Boot',row3:'Spring Boot',row4:'Spring Boot'},bad=0,none=0;
  Object.keys(K).forEach(function(k){var v=x.val(k);if(!v){none++;}else if(v!==K[k]){bad++;}});
  if(none){return 'Choose a project for every row first.';}
  if(bad){return 'Not yet: '+bad+(bad===1?' row names':' rows name')+' the wrong project. Compare each row with the table.';}
  x.g.rows=1;return 'Applied: every row names the project that provides that capability.';}},
 /* Activity 4, the final: the practice terminal of the old page, as canned answers. */
 4:{goals:['pkg','list','manifest','run'],canned:{
  supported:'This practice terminal packages the demo service, lists and reads its jar, and starts it with java -jar.',
  next:{pkg:'The jar does not exist until you package the project.',list:'Look at what the jar contains.',manifest:'Print the manifest inside the jar.',run:'The jar is built and inspected. Now start it.'},
  commands:[
   {re:'^(mvn|\./mvnw)( -q)?( clean)? package( -q)?$',goal:'pkg',
    out:function(l){return / -q/.test(l)?{text:'',msg:'Built <code>target/demo-0.0.1-SNAPSHOT.jar</code>. Quiet mode (<code>-q</code>) prints nothing when the build succeeds.'}:'[INFO] Building jar: /home/dev/demo/target/demo-0.0.1-SNAPSHOT.jar\n[INFO] BUILD SUCCESS';},
    msg:'Built <code>target/demo-0.0.1-SNAPSHOT.jar</code>.'},
   {re:'^jar -?tf (\./)?target/demo-0\.0\.1-SNAPSHOT\.jar$',goal:'list',
    out:'META-INF/MANIFEST.MF\norg/springframework/boot/loader/launch/JarLauncher.class\nBOOT-INF/classes/com/example/DemoApplication.class\nBOOT-INF/classes/application.properties\nBOOT-INF/lib/spring-boot-4.1.2.jar\nBOOT-INF/lib/spring-boot-autoconfigure-4.1.2.jar\nBOOT-INF/lib/tomcat-embed-core-11.0.27.jar\n(more entries)',
    msg:'The server library ships inside the jar, in <code>BOOT-INF/lib</code>.'},
   {re:'^unzip -p (\./)?target/demo-0\.0\.1-SNAPSHOT\.jar META-INF/MANIFEST\.MF$',goal:'manifest',
    out:'Manifest-Version: 1.0\nMain-Class: org.springframework.boot.loader.launch.JarLauncher\nStart-Class: com.example.DemoApplication\nSpring-Boot-Version: 4.1.2\nSpring-Boot-Classes: BOOT-INF/classes/\nSpring-Boot-Lib: BOOT-INF/lib/',
    msg:'<code>Main-Class</code> is Boot\'s launcher; <code>Start-Class</code> is your own class.'},
   {re:'^\./target/demo-0\.0\.1-SNAPSHOT\.jar$',cls:'e',
    out:'bash: ./target/demo-0.0.1-SNAPSHOT.jar: Permission denied',
    msg:'A jar is not a program: Java has to run it.'},
   {re:'^java -jar (\./)?target/demo-0\.0\.1-SNAPSHOT\.jar$',goal:'run',
    out:'Starting DemoApplication using Java 25\nTomcat initialized with port 8080 (http)\nTomcat started on port 8080 (http) with context path \'/\'\nStarted DemoApplication in 1.4 seconds',
    msg:'Java started the app from the jar alone: the server travels inside it.'},
   {re:'^java -jar demo-0\.0\.1-SNAPSHOT\.jar$',cls:'e',
    out:'Error: Unable to access jarfile demo-0.0.1-SNAPSHOT.jar',
    msg:'That jar is not there. Maven writes it to <code>target/</code>.'},
   {re:'^(mvn|\./mvnw) spring-boot:run$',
    out:'Starting DemoApplication using Java 25\nTomcat started on port 8080 (http) with context path \'/\'\nStarted DemoApplication in 1.7 seconds',
    msg:'That is the development route. This task asks for the packaged jar.'},
   {re:'^curl (http://)?localhost:8080/hello$',
    out:'Hello from the embedded server',
    msg:'The app answers on port 8080.'}]}}}
};
