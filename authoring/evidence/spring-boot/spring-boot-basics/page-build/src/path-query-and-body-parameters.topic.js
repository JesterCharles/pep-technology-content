var TOPIC={
 "acts": [
  "context",
  "bind",
  "place",
  "events"
 ],
 "predict": {
  "correct": "400",
  "why": {
   "400": "Spring converts the query value before the handler runs. <code>ten</code> cannot become an <code>int</code>, so the handler never runs and the client gets a 400.",
   "500": "The handler never runs. Spring treats a value that cannot be converted as a bad request, which is a client error, not a server failure.",
   "zero": "Spring never invents a default for a value it cannot convert. A default only happens when you ask for one.",
   "all": "A declared parameter is never ignored: the request is rejected before the handler could use or skip <code>limit</code>."
  }
 },
 "code": {
  "3": {goals:['rows'],apply:function(x){var K={row0:'Path',row1:'Query string',row2:'Body',row3:'Query string'},bad=0,none=0;
   Object.keys(K).forEach(function(k){var v=x.val(k);if(!v){none++;}else if(v!==K[k]){bad++;}});
   if(none){return 'Choose where every value goes first.';}
   if(bad){return 'Not yet: '+bad+(bad===1?' value is':' values are')+' not where its role suggests. Compare each row with the table.';}
   x.g.rows=1;return 'Applied: every value is where its role suggests.';}},
  "2": {
   "mode": "rules",
   "file": "SeatController.java",
   "goals": [
    "id",
    "min",
    "sort",
    "seat"
   ],
   "flags": "",
   "success": "Done: every value is read from the right part of the request.",
   "rules": [
    {
     "goal": "id",
     "re": "\\bseats\\s*\\([^{]*@PathVariable(?:\\s*\\(\\s*(?:\"id\"|(?:name|value)\\s*=\\s*\"id\")\\s*\\))?\\s+(?:final\\s+)?(?:long|Long)\\s+id\\b",
     "msg": "<code>id</code> is not bound from the path as a number yet."
    },
    {
     "goal": "min",
     "re": "\\bseats\\s*\\([^{]*@RequestParam(?:\\s*\\((?![^)]*(?:required\\s*=\\s*false|defaultValue))[^)]*\\))?\\s+(?:final\\s+)?(?:int|Integer)\\s+min\\b",
     "msg": "<code>min</code> is not a required query parameter of a whole-number type yet."
    },
    {
     "goal": "sort",
     "diag": true,
     "no": true,
     "re": "\\bseats\\s*\\([^{]*@RequestParam(?:\\s*\\((?![^)]*(?:required\\s*=\\s*false|defaultValue))[^)]*\\))?\\s+(?:final\\s+)?String\\s+sort\\b",
     "msg": "<code>sort</code> is still required: a request without it would fail."
    },
    {
     "goal": "sort",
     "re": "\\bseats\\s*\\([^{]*@RequestParam\\s*(?:\\([^)]*(?:required\\s*=\\s*false|defaultValue\\s*=)[^)]*\\)\\s+(?:final\\s+)?String|(?:\\([^)]*\\))?\\s*(?:final\\s+)?Optional\\s*<\\s*String\\s*>)\\s+sort\\b",
     "msg": "<code>sort</code> is not optional yet."
    },
    {
     "goal": "seat",
     "re": "\\bcreate\\s*\\([^{]*@RequestBody\\s+(?:final\\s+)?NewSeat\\s+seat\\b",
     "msg": "<code>seat</code> is not read from the JSON body yet."
    }
   ],
   "example": {
    "title": "Once this runs in a Spring Boot app, a client would see (an example, not run here):",
    "lines": [
     "GET /workshops/7/seats?min=2&sort=name   200  [{\"id\":1,\"row\":\"A\"}]",
     "GET /workshops/7/seats                    400  min is missing"
    ]
   }
  },
  "4": {norm:function(s,H){
    /* The names of the parameters are free: rename them to the names the rules read, when the request still matches. */
    var r=function(a,b){s=s.replace(new RegExp('\\b'+a+'\\b','g'),b);},q=/@PathVariable ?\( ?(?:(?:name|value) ?= ?)?"(\w+)" ?\)/.exec(s);
    if(q&&q[1]!=='id'&&!/\bid\b/.test(s)&&s.indexOf('{'+q[1]+'}/events')>=0){r(q[1],'id');}
    var v=/\bevents ?\([^{]*?@PathVariable( ?\( ?(?:(?:name|value) ?= ?)?"id" ?\))? (?:final )?[lL]ong (\w+)/.exec(s),e,p;
    if(v&&v[2]!=='id'&&!/\bid\b/.test(s.slice(s.indexOf('events'),s.indexOf('@PostMapping')>0?s.indexOf('@PostMapping'):s.length).replace(/"id"/g,''))&&(v[1]||s.indexOf('{'+v[2]+'}/events')>=0)){r(v[2],'id');}
    p=/@RequestParam ?\((?=[^)]*(?:name|value) ?= ?"page")[^)]*\) (?:final )?(?:int|Integer) (\w+)/.exec(s);if(p&&p[1]!=='page'&&new RegExp('service ?\\. ?events ?\\([^)]*, ?'+p[1]+' ?\\)').test(s)){r(p[1],'page');}
    e=/@RequestBody (?:final )?NewEvent (\w+)/.exec(s);if(e&&e[1]!=='event'&&new RegExp('service ?\\. ?add ?\\([^)]*, ?'+e[1]+' ?\\)').test(s)){r(e[1],'event');}
    return s;},
   "mode": "rules",
   "file": "EventController.java",
   "goals": [
    "venue",
    "page",
    "body"
   ],
   "flags": "",
   "success": "Done: the events endpoint binds every input.",
   "rules": [
    {
     "goal": "venue",
     "re": "\\bevents\\s*\\([^{]*@PathVariable(?:\\s*\\(\\s*(?:\"id\"|(?:name|value)\\s*=\\s*\"id\")\\s*\\))?\\s+(?:final\\s+)?(?:long|Long)\\s+id\\b",
     "msg": "<code>id</code> is not bound from the path as a number yet."
    },
    {
     "goal": "page",
     "diag": true,
     "no": true,
     "re": "\\bevents\\s*\\([^{]*@RequestParam(?:\\s*\\((?![^)]*defaultValue)[^)]*\\))?\\s+(?:final\\s+)?(?:int|Integer)\\s+page\\b",
     "msg": "A request that leaves <code>page</code> out would fail or have no page; it should get page 1."
    },
    {
     "goal": "page",
     "re": "\\bevents\\s*\\([^{]*@RequestParam\\s*\\([^)]*defaultValue\\s*=\\s*\"1\"[^)]*\\)\\s+(?:final\\s+)?(?:int|Integer)\\s+page\\b",
     "msg": "<code>page</code> is not an optional parameter that defaults to page 1 yet."
    },
    {
     "goal": "body",
     "re": "\\badd\\s*\\([^{]*@RequestBody\\s+(?:final\\s+)?NewEvent\\s+event\\b",
     "msg": "<code>add</code> does not read the new event from the JSON body yet."
    }
   ],
   "example": {
    "title": "Once this runs in a Spring Boot app, a client would see (an example, not run here):",
    "lines": [
     "GET /venues/4/events          200  page 1",
     "GET /venues/4/events?page=3   200  page 3",
     "POST /venues/4/events         200  the saved event"
    ]
   }
  }
 }
};
