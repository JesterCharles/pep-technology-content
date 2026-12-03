var TOPIC={
acts:['context','count','pick','inline'],
predict:{correct:'err',
 why:{
 ok:'The compiler checks the annotation and reports an error.',
 err:'<code>@FunctionalInterface</code> makes the compiler check that the interface has exactly one abstract method. <code>Shout</code> has two, so compilation fails with <code>Unexpected @FunctionalInterface annotation</code>.',
 warn:'It is an error, not a warning.',
 first:'Both methods are abstract; neither is preferred.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'yes',label:'Functional interface'},{id:'no',label:'Not functional'}],
  done:'Exactly one abstract method, after ignoring defaults, statics and methods <code>Object</code> already provides, and counting inherited abstract methods.',
  items:[
   {n:'<code>interface Check { boolean test(String s); }</code>',lane:'yes',ok:'One abstract method: functional.',w:{no:'It has exactly one abstract method.'}},
   {n:'<code>interface Pair { int first(); int second(); }</code>',lane:'no',ok:'Two abstract methods, so it is not functional.',w:{yes:'Both <code>first()</code> and <code>second()</code> are abstract.'}},
   {n:'<code>interface Named { String name(); default String hello() { ... } }</code>',lane:'yes',ok:'The default method has a body and does not count: one abstract method remains.',w:{no:'Default methods do not count toward the abstract methods.'}},
   {n:'<code>interface Rule { boolean ok(int x); boolean equals(Object o); }</code>',lane:'yes',ok:'<code>equals(Object)</code> matches a public method of <code>Object</code>, so only <code>ok</code> counts.',w:{no:'<code>equals(Object)</code> is already provided by <code>Object</code> and is not counted.'}},
   {n:'<code>interface Marker { }</code>',lane:'no',ok:'No abstract method at all, so it is not functional.',w:{yes:'A functional interface needs exactly one abstract method; this has none.'}},
   {n:'<code>interface Task extends Runnable { }</code>',lane:'yes',ok:'It inherits <code>Runnable</code>\'s one abstract method, <code>run()</code>.',w:{no:'Inherited abstract methods count, and <code>run()</code> is inherited.'}}]}),
 3:JT.mcq(3,{goal:'pick',
  reveal:'<code>Integer apply(String s)</code> takes the word and returns its length.',
  qs:[{name:'q-3',ok:'right',retry:'Read the need again and choose once more.',
   why:{
   pred:'<code>Predicate&lt;String&gt;</code> answers <code>true</code> or <code>false</code>, not a number.',
   sup:'<code>Supplier&lt;Integer&gt;</code> takes no input, so it cannot receive the string.',
   right:'The input type comes first and the result type second: <code>Integer apply(String s)</code>.',
   fn2:'The type arguments are reversed: this takes an <code>Integer</code> and returns a <code>String</code>.'}}]}),
 /* Main's practice editor task (statement mode): one Supplier<String> statement in main, compiled with Supplier (ctx), then System.out.println(status.get()), under main's page rules. */
 4:{file:'Main.java',cls:'Main',javac:'Main.java',hidden:['Supplier.java'],goals:['anon','ready'],
  ji:{"target":"Ready","vocab":["Supplier","status","get"],"vocabHint":"Use only the names Supplier, status and get.","emptyHint":"Reset code to get the starter back.","mode":"stmt","ctx":"interface Supplier<T> {\n    T get();\n}","main":"System.out.println(status.get());","keep":[{"of":"status","msg":"keep the declaration Supplier<String> status = ... .","note":"Keep the variable declaration Supplier<String> status = ...; this practice editor runs it inside main, followed by System.out.println(status.get());."}],"need":[{"if":{"anon":"status"},"note":"The output matches, but the task asks you to replace `null` with an anonymous class: `new`, the interface, `()`, then a class body in braces."}],"notes":{"inst:Supplier":"An interface cannot be created with `new` alone. Add a class body in braces after the parentheses to make an anonymous class.","notabs":"The anonymous class must implement the interface's one abstract method, `get()`.","ovr-acc":"Interface methods are `public`, so the method that implements `get()` must be declared `public` too.","expect:;":"The whole statement, anonymous class included, still ends with a semicolon after the closing brace."},"explain":[{"if":{"starts":"Exception in thread \"main\" java.lang.NullPointerException"},"note":"It compiles, but `status` is `null`, so calling `status.get()` stops with a `NullPointerException`. Replace `null` with an anonymous class."},{"if":{"diamond":true},"note":"The empty `<>` lets Java infer `String` for the anonymous class, which is allowed since Java 9."}]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.anon=0;g.ready=0;if(x.stage==='norun'){var R0=x.ji();if(R0&&R0.note){return (/^It compiles/.test(R0.note)?'':'It compiled, but stopped with an error while running (see Output). ')+R0.note;}}return null;}
   var R=x.ji();if(!R){return null;}
   g.anon=R.holds({anon:'status'})?1:0;
   g.ready=R.match?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('`status` holds an object of an unnamed class that implements `Supplier<String>`; calling `get()` runs your method.')+(R.note?' '+R.note:'');}
   if(R.note){return R.note;}
   return 'It ran, but the output differs from the expected line. Compare Output with it.';}}}
};
