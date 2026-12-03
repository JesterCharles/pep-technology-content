var TOPIC={
acts:['context','lazy','late','fix'],
predict:{correct:'workshops',
 why:{"workshops":"<code>@OneToMany</code> defaults to LAZY, so the sessions load only when your code first reads them. Loading the workshop runs one select on <code>workshops</code>.",
  "both":"That would be eager behavior, which is not the default for a collection.",
  "join":"A join happens only if you ask for one in the query, or the association is eager.",
  "none":"The workshop itself must be loaded, because you asked for it. Only its lazy collection waits."}},
mcq:{
 2:{correct:'lazy',why:{"lazy":"A lazy collection runs its own select the first time the code reads it, after the select that loaded the workshop.",
  "join":"A join before the read is eager behavior, and a collection defaults to LAZY.",
  "none":"Nothing loaded the sessions yet. Reading <code>getSessions().size()</code> is what triggers their select.",
  "order":"The workshop has to load first: the sessions query needs the workshop it belongs to."}},
 3:{correct:'read',why:{"read":"The controller reads the lazy collection after the service has returned and its transaction has committed, so the context is already closed.",
  "start":"The transaction starts here, which is normal. Nothing has been read late yet.",
  "commit":"The commit ends the persistence context, which is what makes the later read fail. It is the cause, but the read on the next line is what throws.",
  "boot":"A startup line, unrelated to this request."}},
 4:{correct:'service',why:{"service":"Only this use case pays for the data, and the mapping stays lazy for every other caller.",
  "eager":"Every workshop load now pays for sessions, including where they are unused.",
  "catch":"That reports false data to the client.",
  "tx":"It stretches a transaction across the web layer, and it hides where data access happens."}}},
code:{}
};
