/* containers-cicd-review-images-and-compose has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","dockerfile","compose","predict"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"a","why":{"a":"The Dockerfile lists the steps that build the image; compose.yaml only points at it with build:.","b":"compose.yaml says which services run and can point at a Dockerfile, but it holds no build steps.","c":"pom.xml tells Maven how to build the jar, not how to build the image.","d":".env holds values Compose fills into compose.yaml; it builds nothing."}},
choice:{
 "2": {
  "goal": [
   "picked"
  ],
  "retry": "Look at what each option copies before the download, and what its last stage starts from and copies.",
  "groups": [
   {
    "name": "a2-choice",
    "label": "Best Dockerfile",
    "want": "b",
    "why": {
     "a": "<code>COPY --from=build /app /app</code> copies the whole build folder, so the source and the Maven wrapper files ship with the jar.",
     "b": "The build stage copies only the dependency files before <code>dependency:go-offline</code>, so a source-only edit first changes <code>COPY src ./src</code> and the download stays <code>CACHED</code>. The last stage starts from the JRE and copies only the jar, leaving the JDK, the Maven cache and the source behind.",
     "c": "<code>COPY . .</code> comes before the download. Editing any source file changes that step, which invalidates it and every later step, so the dependencies download again.",
     "d": "The last stage is the image, and it starts from the JDK, so the compiler and tools still ship with the app."
    }
   }
  ]
 },
 "3": {
  "goal": [
   "picked"
  ],
  "retry": "Check the host and port in the URL as the api container sees them, then what the start order waits for.",
  "groups": [
   {
    "name": "a3-choice",
    "label": "Best change",
    "want": "c",
    "why": {
     "a": "Inside the api container, <code>localhost</code> is the api container itself, and nothing listens there on 15432. The laptop reaches 15432 only because Compose publishes that port on the host.",
     "b": "15432 is the host port that Compose publishes for your laptop. Other containers on the Compose network use the container port instead.",
     "c": "Services reach each other by service name and container port, so the URL names <code>db:5432</code>. The healthcheck passes once PostgreSQL accepts connections, and <code>condition: service_healthy</code> makes Compose wait for that before it starts api.",
     "d": "A plain <code>depends_on</code> only waits until the db container is running. PostgreSQL can still be initialising when the API connects, so on some starts the API hits a refused connection and exits."
    }
   }
  ]
 },
 "4": {
  "goal": [
   "picked"
  ],
  "retry": "Check which addresses <code>127.0.0.1</code> allows, then where the orders live and what each <code>down</code> removes.",
  "groups": [
   {
    "name": "a4-choice",
    "label": "Right prediction",
    "want": "a",
    "why": {
     "a": "Publishing on <code>127.0.0.1</code> makes the port reachable from this machine only, the safe choice for development. <code>down</code> removes the containers and the network but keeps named volumes, so the data stays. <code>down -v</code> also deletes <code>pgdata</code>, so PostgreSQL starts empty.",
     "b": "<code>8080:8080</code> without an address would listen on every host address, but <code>127.0.0.1:8080:8080</code> listens only on this machine, so other machines cannot connect.",
     "c": "The data lives in the named volume <code>pgdata</code>, not in the container. <code>down</code> removes containers and the network but keeps named volumes.",
     "d": "For <code>docker compose down</code>, <code>-v</code> means also remove the named volumes, so <code>pgdata</code> and the orders are deleted."
    }
   }
  ]
 }
}
};
