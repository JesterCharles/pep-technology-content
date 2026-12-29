var FIRST=/assert[E]quals\s*\(\s*1L?\s*,\s*[^;]*\.size\s*\(\s*\)/;
var REVERSED=/assert[E]quals\s*\(\s*[^;,]*\.size\s*\(\s*\)\s*,\s*1L?\s*[,)]/;
var COUNT='assert[E]quals\\s*\\(\\s*1L?\\s*,\\s*[^;]*\\.size\\s*\\(\\s*\\)\\s*(,[^;]*)?\\)\\s*;|assert[E]quals\\s*\\(\\s*[^;,]*\\.size\\s*\\(\\s*\\)\\s*,\\s*1L?\\s*(,[^;]*)?\\)\\s*;|assertThat\\s*\\([^;]*\\)\\s*\\.\\s*(hasSize\\s*\\(\\s*1\\s*\\)|isEqualTo\\s*\\(\\s*1L?\\s*\\))|assertTrue\\s*\\([^;]*\\.size\\s*\\(\\s*\\)\\s*==\\s*1\\s*\\)|assert[E]quals\\s*\\(\\s*1L?\\s*,\\s*[^;]*\\.size\\s*\\(\\s*\\)';
var TOPIC={
acts:['context','wire','check','test'],
predict:{correct:'repo',
 why:{
 repo:'A constructor runs only once its arguments exist, so Spring finishes the repository first, then the service, then the controller.',
 ctl:'Requests arrive at the controller, but Spring may start there and still finish it last: it needs the service first.',
 svc:'The service waits for the repository, because its constructor cannot run without one.',
 scan:'Scan order decides where Spring starts, not what it finishes first: each class waits for the objects its constructor needs.'}},
mcq:{
 3:{correct:'a',why:{
  a:'Right. The service only knows the interface, so the storage choice stays outside it.',
  b:'The change is right but the reason is not: Spring never rewrites your class. The service is untouched because it depends only on the interface.',
  c:'Spring injects by the declared interface type. Naming the JPA class would undo the benefit of depending on the interface.',
  d:'Queries belong in the repository. The service keeps calling the same interface.'}}},
code:{
 /* Activity 2: constructor injection in two layers; diag rules name the true gap before the strict rules decide the tick. */
 2:{mode:'rules',file:'PetClinic.java',goals:['ctl','svc'],flags:'',
  limits:[{re:'@RequiredArgsConstructor',msg:'Lombok-generated constructors, which this checker cannot see. Write the constructor out.'}],
  success:'Done: both layers get what they need through a constructor.',
  rules:[
   {goal:'ctl',diag:true,re:'@Autowired\\s+(private\\s+)?(final\\s+)?PetService\\s+\\w+\\s*;',no:true,msg:'The controller still gets its service through an <code>@Autowired</code> field.'},
   {goal:'ctl',diag:true,re:'@Autowired\\s+(public\\s+)?void\\s+set\\w+\\s*\\(\\s*PetService',no:true,msg:'The service arrives through a setter; pass it through the constructor.'},
   {goal:'ctl',re:'(private\\s+)?final\\s+(private\\s+)?PetService\\s+\\w+\\s*;',msg:'The controller\'s service field is not <code>final</code> yet, so it could be replaced after construction.'},
   {goal:"ctl",no:true,re:"\\bPetController\\s*\\(\\s*(?:final\\s+)?PetService\\s+(\\w+)\\s*\\)\\s*\\{\\s*\\1\\s*=\\s*\\1\\s*;",msg:"The constructor assigns its parameter to itself, so the field is never set: say which of the two equal names is the field."},
   {goal:'ctl',re:'\\bPetController\\s*\\(\\s*(final\\s+)?PetService\\s+(\\w+)\\s*\\)\\s*\\{\\s*(this\\s*\\.\\s*)?\\w+\\s*=\\s*\\2\\s*;',msg:'The controller has no constructor that takes the service and stores it in the field yet.'},
   {goal:'svc',diag:true,re:'@Autowired\\s+(private\\s+)?(final\\s+)?(Pet|InMemoryPet)Repository\\s+\\w+\\s*;',no:true,msg:'The service still gets its repository through an <code>@Autowired</code> field.'},
   {goal:'svc',diag:true,re:'@Autowired\\s+(public\\s+)?void\\s+set\\w+\\s*\\(\\s*(Pet|InMemoryPet)Repository',no:true,msg:'The repository arrives through a setter; pass it through the constructor.'},
   {goal:'svc',diag:true,re:'InMemoryPetRepository\\s+\\w+\\s*[;)]',no:true,msg:'The service still names <code>InMemoryPetRepository</code>; depend on the <code>PetRepository</code> interface.'},
   {goal:'svc',re:'(private\\s+)?final\\s+(private\\s+)?PetRepository\\s+\\w+\\s*;',msg:'The service\'s repository field is not a <code>final</code> field of the interface type yet.'},
   {goal:"svc",no:true,re:"\\bPetService\\s*\\(\\s*(?:final\\s+)?PetRepository\\s+(\\w+)\\s*\\)\\s*\\{\\s*\\1\\s*=\\s*\\1\\s*;",msg:"The constructor assigns its parameter to itself, so the field is never set: say which of the two equal names is the field."},
   {goal:'svc',re:'\\bPetService\\s*\\(\\s*(final\\s+)?PetRepository\\s+(\\w+)\\s*\\)\\s*\\{\\s*(this\\s*\\.\\s*)?\\w+\\s*=\\s*\\2\\s*;',msg:'The service has no constructor that takes the repository and stores it in the field yet.'}],
  example:{title:'An example once the app runs, not run here: at startup Spring builds the repository, then the service, then the controller.',
   lines:['GET /pets/checkup-due   200']}},
 /* Activity 3, the final: a fake, a plain build and a count. The assertion's name stays out of the page bytes (assert[E]quals). */
 4:{mode:'rules',file:'PetServiceTest.java',goals:['fake','build','check'],flags:'',
  success:'Done: a plain test checks the service with your own fake.',
  rules:[
   {goal:'fake',diag:true,re:'return\\s+List\\s*\\.\\s*of\\s*\\(\\s*\\)\\s*;',no:true,msg:'The fake still returns an empty list.'},
   {goal:'fake',diag:true,re:'findAll\\s*\\(\\s*\\)\\s*\\{[^}]*\\bfalse\\s*\\)',msg:'The fake holds no pet without a due checkup, so the test cannot show that <code>checkupDue()</code> leaves one out.'},
   {goal:'fake',diag:true,re:'findAll\\s*\\(\\s*\\)\\s*\\{[^}]*\\btrue\\s*\\)',msg:'The fake holds no pet that is due a checkup.'},
   {goal:'fake',re:'findAll\\s*\\(\\s*\\)\\s*\\{(?=[^}]*\\breturn\\b)([^}]*new\\s+Pet\\s*\\([^)]*\\btrue\\s*\\)[^}]*new\\s+Pet\\s*\\([^)]*\\bfalse\\s*\\)|[^}]*new\\s+Pet\\s*\\([^)]*\\bfalse\\s*\\)[^}]*new\\s+Pet\\s*\\([^)]*\\btrue\\s*\\))',msg:'The fake does not return both pets from <code>findAll()</code> yet.'},
   {goal:'build',re:'@SpringBootTest|@Autowired',no:true,msg:'This test starts Spring; build the service yourself with <code>new</code>.'},
   {goal:'build',diag:true,re:'new\\s+InMemoryPetRepository\\s*\\(',no:true,msg:'The test passes the real in-memory repository, so it does not control the data; pass your fake.'},
   {goal:'build',diag:true,re:'\\bmock\\s*\\(|@Mock\\b',no:true,msg:'The test passes a Mockito mock; this task uses your hand-written fake.'},
   {goal:'build',re:'(PetService|var)\\s+\\w+\\s*=\\s*new\\s+PetService\\s*\\(\\s*(new\\s+FakePets\\s*\\(\\s*\\)|\\w+)\\s*\\)',msg:'The test does not build the service with <code>new</code> and the fake yet.'},
   {goal:'build',re:'class\\s+PetServiceTest\\b[\\s\\S]*new\\s+FakePets\\s*\\(',msg:'The test never creates your <code>FakePets</code> with <code>new</code>.'},
   {goal:'check',diag:true,re:'^(?![\\s\\S]*(\\.size\\s*\\(\\s*\\)|hasSize))[\\s\\S]*\\.get\\s*\\(\\s*0\\s*\\)',no:true,msg:'The test checks which pet, not how many; check that exactly one is due.'},
   {goal:'check',diag:true,re:'\\.size\\s*\\(\\s*\\)|hasSize',msg:'The test does not check how many pets <code>checkupDue()</code> finds yet.'},
   {goal:'check',re:COUNT,msg:'The test does not compare that count with exactly one yet.'}],
  /* Reversed arguments still pass, with a note; the detection avoids the assertion's name so the page bytes stay clean. */
  check:function(x){if(x.stage==='checked'&&x.g.check&&REVERSED.test(x.clean)&&!FIRST.test(x.clean)&&Object.keys(x.g).every(function(k){return x.g[k];})){
    return 'Done: a plain test checks the service with your own fake. One note: JUnit reads the first argument as the expected value; swap them so a failure message reads right.';}return null;},
  example:{title:'An example of the Maven test run, not run here: no Spring context started.',
   lines:['Tests run: 1, Failures: 0, Errors: 0, Skipped: 0','BUILD SUCCESS']}}
}
};
