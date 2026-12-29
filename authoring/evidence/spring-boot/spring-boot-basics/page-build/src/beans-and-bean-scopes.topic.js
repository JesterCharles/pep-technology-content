var TOPIC={
 "acts": [
  "context",
  "register",
  "scopes",
  "service"
 ],
 "predict": {
  "correct": "diff",
  "why": {
   "diff": "A prototype bean is created for each injection point, so each controller holds its own instance and the two identity numbers differ.",
   "same": "That would be a singleton. This bean is marked as a prototype, so every injection gets a new instance.",
   "perreq": "Each controller receives its instance once, when the controller is built, not again on every request.",
   "zero": "A live object always has an identity hash, and the two instances have different ones."
  }
 },
 "code": {
  "3": {goals:['rows'],apply:function(x){var sc=x.val('row0'),da=x.val('row1');
   if(!sc||!da){return 'Choose a scope and where the username lives first.';}
   var l1=sc==='singleton'?'Injection A id 41, Injection B id 41 (one instance)':'Injection A id 41, Injection B id 57 (two instances)';
   var l2=da==='field'?'Request 1 set "ana", request 2 set "bo", request 1 reads "bo" (overwritten)':'Request 1 reads "ana", request 2 reads "bo"';
   if(sc==='singleton'&&da==='local'){x.g.rows=1;return 'Applied. '+l1+'. '+l2+'.';}
   return 'Not yet. '+l1+'. '+l2+'.';}},
  "2": {
   "mode": "rules",
   "file": "TimeConfig.java",
   "goals": [
    "config",
    "clock",
    "fmt"
   ],
   "flags": "",
   "success": "Done: the clock and the formatter are both registered.",
   "rules": [
    {
     "goal": "config",
     "diag": true,
     "no": true,
     "re": "@(?:Component|Service|Repository|Controller|RestController)(?:\\s*\\([^)]*\\))?\\s+(?:public\\s+)?(?:final\\s+)?class\\s+TimeConfig\\b",
     "msg": "Spring does read bean methods here, but only in lite mode; a class that exists to declare beans is marked as a configuration class."
    },
    {
     "goal": "config",
     "re": "@Configuration(?:\\s*\\([^)]*\\))?\\s+(?:public\\s+)?class\\s+TimeConfig\\b",
     "msg": "<code>TimeConfig</code> is not marked as a configuration class yet."
    },
    {
     "goal": "clock",
     "re": "@Bean(?:\\s*\\([^)]*\\))?\\s+(?:public\\s+)?(?:java\\.time\\.)?Clock\\s+\\w+\\s*\\(\\s*\\)",
     "msg": "No bean method provides a <code>Clock</code> yet."
    },
    {
     "goal": "clock",
     "re": "(?:return\\s+(?:java\\.time\\.)?Clock\\s*\\.\\s*(?:systemUTC\\s*\\(\\s*\\)|system\\s*\\(\\s*(?:java\\.time\\.)?ZoneOffset\\s*\\.\\s*UTC\\s*\\)|system\\s*\\(\\s*(?:java\\.time\\.)?ZoneId\\s*\\.\\s*of\\s*\\(\\s*\"(?:UTC|Z)\"\\s*\\)\\s*\\))|(?:final\\s+)?(?:Clock|var)\\s+(\\w+)\\s*=\\s*(?:java\\.time\\.)?Clock\\s*\\.\\s*(?:systemUTC\\s*\\(\\s*\\)|system\\s*\\(\\s*(?:java\\.time\\.)?ZoneOffset\\s*\\.\\s*UTC\\s*\\)|system\\s*\\(\\s*(?:java\\.time\\.)?ZoneId\\s*\\.\\s*of\\s*\\(\\s*\"(?:UTC|Z)\"\\s*\\)\\s*\\))\\s*;\\s*return\\s+\\1\\s*;)",
     "msg": "The bean method's clock is not set to UTC yet."
    },
    {
     "goal": "fmt",
     "no": true,
     "re": "@Bean(?:\\s*\\([^)]*\\))?\\s+(?:public\\s+)?PriceFormatter\\s+\\w+\\s*\\(",
     "msg": "A bean method registers <code>PriceFormatter</code>, but it is your class: annotate the class itself."
    },
    {
     "goal": "fmt",
     "re": "@(?:Component|Service|Repository|Controller|RestController)(?:\\s*\\([^)]*\\))?\\s+(?:public\\s+)?(?:final\\s+)?class\\s+PriceFormatter\\b",
     "msg": "<code>PriceFormatter</code> is not registered yet."
    }
   ],
   "example": {
    "title": "Once this runs in a Spring Boot app, other beans could inject both (an example, not run here):",
    "lines": [
     "Clock           bean from TimeConfig, UTC",
     "PriceFormatter  bean found by component scanning"
    ]
   }
  },
  "4": {norm:function(s,H){return s.replace(/String ?\. ?format ?\( ?"Hello %s" ?, ?(\w+) ?\)|"Hello %s" ?\. ?formatted ?\( ?(\w+) ?\)|"Hello " ?\. ?concat ?\( ?(\w+) ?\)/g,function(m,a,b,c){return '"Hello " + '+(a||b||c);});},
   "mode": "rules",
   "file": "CartService.java",
   "goals": [
    "state",
    "param"
   ],
   "flags": "",
   "success": "Done: each request keeps its own user.",
   "rules": [
    {
     "goal": "state",
     "no": true,
     "re": "@Scope|ThreadLocal|\\bsynchronized\\b|\\bvolatile\\b|\\bstatic\\b",
     "msg": "The fix changes the scope, locks, or moves the user into shared storage instead of removing the stored user."
    },
    {
     "goal": "state",
     "re": "@Service\\s+(?:public\\s+)?class\\s+CartService\\s*\\{",
     "msg": "<code>CartService</code> is no longer a Spring service."
    },
    {
     "goal": "state",
     "no": true,
     "re": "\\b(?:private|protected|public)\\s+(?:volatile\\s+)?String\\s+\\w+\\s*[;=]",
     "msg": "The class still stores a user in a field."
    },
    {
     "goal": "state",
     "no": true,
     "re": "\\bthis\\s*\\.\\s*\\w+\\s*=",
     "msg": "A method still writes a field of the shared bean."
    },
    {
     "goal": "param",
     "re": "\\bString\\s+greeting\\s*\\(\\s*(?:final\\s+)?String\\s+\\w+\\s*\\)",
     "msg": "<code>greeting</code> does not take the user as a parameter yet."
    },
    {
     "goal": "param",
     "re": "(?:return\\s+\"Hello \"\\s*\\+\\s*\\w+\\s*;|(?:final\\s+)?(?:String|var)\\s+(\\w+)\\s*=\\s*\"Hello \"\\s*\\+\\s*\\w+\\s*;\\s*return\\s+\\1\\s*;)",
     "msg": "<code>greeting</code> no longer greets the user it is given."
    }
   ],
   "example": {
    "title": "Once this runs in a Spring Boot app, two overlapping requests would be greeted correctly (an example, not run here):",
    "lines": [
     "Request A (alice): Hello alice",
     "Request B (bob):   Hello bob"
    ]
   }
  }
 }
};
