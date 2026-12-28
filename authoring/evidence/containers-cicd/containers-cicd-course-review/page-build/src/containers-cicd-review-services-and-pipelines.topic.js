/* containers-cicd-review-services-and-pipelines has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","service","secret","predict"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"a","why":{"a":"GitHub reads workflow files only from the .github/workflows folder of the repository.","b":"A file in the root is never read as a workflow.","c":"That folder holds reusable actions, not workflows.","d":"The file extension does not matter; only the .github/workflows folder does."}},
choice:{
 "2": {
  "goal": [
   "picked"
  ],
  "retry": "Check whose database each URL reaches, then which address each <code>CMD</code> listens on.",
  "groups": [
   {
    "name": "a2-choice",
    "label": "Best setup",
    "want": "d",
    "why": {
     "a": "It connects, but database per service means one service never reads another's tables. If reviews needs orders, it calls the API that owns them.",
     "b": "<code>fastapi dev</code> listens on 127.0.0.1, which accepts connections only from inside the reviews container, so the api service cannot reach it.",
     "c": "Inside the reviews container, <code>localhost</code> is the reviews container itself, not <code>reviews-db</code>.",
     "d": "The reviews service owns its data in its own database service and volume, and its URL reaches that database by service name and container port. <code>fastapi run</code> listens on 0.0.0.0, so the api container can reach port 8000."
    }
   }
  ]
 },
 "3": {
  "goal": [
   "picked"
  ],
  "retry": "Check where each option stores the value and whether it prints it, then whether a <code>permissions</code> block limits the token.",
  "groups": [
   {
    "name": "a3-choice",
    "label": "Best change",
    "want": "b",
    "why": {
     "a": "GitHub says automatic redaction is not guaranteed, and a value it misses stays in the log until you delete the log and rotate the secret. Never print a secret.",
     "b": "The secrets context fills the value at run time, so the file holds only the reference, and nothing prints it. The <code>permissions</code> block grants <code>contents: read</code>, and every permission it does not list becomes <code>none</code>.",
     "c": "The value is still written in the workflow file, where anyone who can read the repository can see it.",
     "d": "Without a <code>permissions</code> block nothing in the file limits the token to reading contents, so the team's second wish is not met, even if your own steps never use it."
    }
   }
  ]
 },
 "4": {
  "goal": [
   "picked"
  ],
  "retry": "Check what <code>needs: test</code> does when test fails, then evaluate the <code>push</code> expression for each event.",
  "groups": [
   {
    "name": "a4-choice",
    "label": "Right prediction",
    "want": "c",
    "why": {
     "a": "<code>needs: test</code> makes image wait for test, and when test fails, image is skipped. Only without <code>needs</code> would the two jobs run in parallel.",
     "b": "On a pull request run, <code>github.event_name</code> is <code>pull_request</code>, so the push expression is false: the image is built but not pushed.",
     "c": "Test fails in run 1, so the job that needs it is skipped. In run 2 the event is <code>pull_request</code>, so <code>push</code> is false and the image is only built. In run 3 the event is <code>push</code>, so the expression is true and the image is pushed.",
     "d": "On a push run, <code>github.event_name</code> is <code>push</code>, which is not <code>pull_request</code>, so the expression is true and the image is pushed."
    }
   }
  ]
 }
}
};
