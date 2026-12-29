var TOPIC={
 "acts": [
  "context",
  "controller",
  "startup",
  "test"
 ],
 "predict": {
  "correct": "repo",
  "why": {
   "repo": "A constructor can only finish once every parameter exists. The repository asks for nothing, so Spring builds it first, then the service that needs it, then the controller.",
   "ctrl": "Handling requests does not decide the order. The controller's constructor asks for a service, and the service's asks for a repository, so both must exist first.",
   "src": "Spring does not follow the order of the source file. It orders construction by what each constructor asks for.",
   "none": "With constructor parameters there is nothing to fill in afterwards: each object receives its dependencies as it is created."
  }
 },
 "code": {
  "2": {
   "mode": "rules",
   "file": "WorkshopController.java",
   "goals": [
    "rest",
    "field",
    "ctor"
   ],
   "flags": "",
   "success": "Done: Spring now supplies the service through the constructor.",
   "rules": [
    {
     "goal": "rest",
     "re": "@RestController\\s+(?:@\\w+(?:\\s*\\([^)]*\\))?\\s+)*(?:public\\s+)?(?:final\\s+)?class WorkshopController",
     "msg": "The class is not a Spring-managed REST controller yet."
    },
    {
     "goal": "field",
     "diag": true,
     "no": true,
     "re": "@(?:Autowired|Inject|Resource)\\s+(?:private\\s+|protected\\s+|public\\s+|final\\s+)*WorkshopService\\s+\\w+",
     "msg": "The service is injected into a field after construction, so it cannot be final and no constructor receives it."
    },
    {
     "goal": "field",
     "no": true,
     "re": "new\\s+WorkshopService",
     "msg": "The service is still built here instead of being passed in."
    },
    {
     "goal": "field",
     "re": "(?:private\\s+final|final\\s+private)\\s+WorkshopService\\s+\\w+\\s*;",
     "msg": "The service is not kept in a private final field yet."
    },
    {goal:"ctor",no:true,re:"WorkshopController\\s*\\(\\s*(?:final\\s+)?WorkshopService\\s+(\\w+)\\s*\\)\\s*\\{\\s*\\1\\s*=\\s*\\1\\s*;",msg:"The constructor assigns its parameter to itself, so the field is never set: say which of the two equal names is the field."},
   {
     "goal": "ctor",
     "re": "WorkshopController\\s*\\(\\s*(?:final\\s+)?WorkshopService\\s+(\\w+)\\s*\\)\\s*\\{[^}]*=[^;]*\\b\\1\\b[^;]*;",
     "msg": "No constructor receives the service and stores it yet."
    }
   ],
   "example": {
    "title": "Once this runs in a Spring Boot app, Spring would create the objects in this order (an example, not run here):",
    "lines": [
     "InMemoryWorkshopRepository  created first: it asks for nothing",
     "WorkshopService            created next, receiving the repository",
     "WorkshopController         created last, receiving the service"
    ]
   }
  },
  "3": {goals:['rows'],apply:function(x){var b=x.val('row0'),f=x.val('row1');
   if(!b||!f){return 'Choose beans and a resolution first.';}
   if(b==='none'||(f==='qualifier'&&b!=='jpa'&&b!=='both')){return 'Startup fails: required a bean of type WorkshopRepository that could not be found.';}
   if(b==='both'&&f==='nothing'){return 'Startup fails: required a single bean, but 2 were found. Two repositories match, so something must pick one.';}
   var inj=b==='mem'?'InMemoryWorkshopRepository':b==='jpa'?'JpaWorkshopRepository':f==='primarymem'?'InMemoryWorkshopRepository':'JpaWorkshopRepository';
   if(inj!=='JpaWorkshopRepository'){return 'Startup succeeds, but WorkshopService received '+inj+', not the JPA repository.';}
   x.g.rows=1;return 'Started WorkshopsApplication. WorkshopService received JpaWorkshopRepository.';}},
  "4": {
   "mode": "rules",
   "file": "WorkshopControllerTest.java",
   "goals": [
    "plain"
   ],
   "flags": "",
   "success": "Done: the controller is tested with no Spring.",
   "rules": [
    {
     "goal": "plain",
     "diag": true,
     "no": true,
     "re": "@SpringBootTest|@Autowired|ApplicationContext|ReflectionTestUtils|setAccessible|@MockitoBean|@InjectMocks",
     "msg": "This test starts Spring to get the controller; a plain unit test builds it itself."
    },
    {
     "goal": "plain",
     "no": true,
     "re": "___",
     "msg": "The test does not build the controller itself yet."
    },
    {
     "goal": "plain",
     "re": "class\\s+WorkshopControllerTest\\s*\\{[\\s\\S]*@Test\\s+(?:public\\s+)?void\\s+listsWorkshopsWithoutSpring\\s*\\(\\s*\\)\\s*\\{",
     "msg": "The starter's test method is missing; keep it."
    },
    {
     "goal": "plain",
     "re": "assertEquals\\s*\\(\\s*1\\s*,\\s*controller\\s*\\.\\s*list\\s*\\(\\s*\\)\\s*\\.\\s*size\\s*\\(\\s*\\)\\s*\\)\\s*;",
     "msg": "The starter's assertion is missing; keep it."
    },
    {
     "goal": "plain",
     "re": "\\bcontroller\\s*=\\s*new\\s+WorkshopController\\s*\\(",
     "msg": "The test does not build the controller itself yet."
    },
    {goal:"plain",no:true,re:"new\\s+WorkshopService\\s*\\(\\s*(?:\\)\\s*[;)]|[^;{]*\\bInMemory\\w*Repository\\b)",msg:"The test builds the real service with its real repository; pass a fake service instead."},
   {
     "goal": "plain",
     "re": "\\bWorkshopController\\s*\\(\\s*(?!null\\b)(?:new\\s+\\w+\\s*\\(|[a-z_$]\\w*\\s*\\))",
     "msg": "The controller does not get the fake service yet."
    },
    {
     "goal": "plain",
     "no": true,
     "re": "@SpringBootTest|@Autowired|ApplicationContext|ReflectionTestUtils|setAccessible|@MockitoBean|@InjectMocks",
     "msg": "This test starts Spring to get the controller; a plain unit test builds it itself."
    }
   ],
   "example": {
    "title": "Once this runs as a JUnit test, the result would look like this (an example, not run here):",
    "lines": [
     "WorkshopControllerTest > listsWorkshopsWithoutSpring PASSED",
     "No Spring context was started"
    ]
   }
  }
 }
};
