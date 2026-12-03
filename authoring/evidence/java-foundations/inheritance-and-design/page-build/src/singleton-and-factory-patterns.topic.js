var TOPIC={
acts:['context','spot','decide','factory'],
predict:{correct:'right',
 why:{
 oneone:'Both calls return the same single <code>Counter</code>, so the second call sees the first call&#39;s change.',
 right:'One shared object: the first <code>next()</code> returns 1, the second returns 2. Neither part can see that the other exists.',
 twotwo:'<code>a</code> stores 1 before the second call happens.',
 err:'Only <code>Counter</code> itself calls its private constructor, which is allowed.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{"id":"single","label":"Singleton"},{"id":"factory","label":"Static factory method"},{"id":"neither","label":"Neither"}],
  done:"One enforced instance is a singleton; a static method that returns an object is a factory; a plain <code>new</code> call is neither, even when it passes a dependency in.",
  items:[
   {"n":"A class with a <code>private</code> constructor, <code>private static final Logger INSTANCE = new Logger();</code> and <code>static Logger getInstance()</code>","lane":"single","ok":"The classic singleton shape: no outside <code>new</code>, one stored instance, one static accessor.","w":{"factory":"<code>getInstance()</code> is a static method, but it always returns the one stored object: that is the singleton pattern.","neither":"The private constructor and stored instance enforce exactly one object."}},
   {"n":"<code>enum Registry { INSTANCE; }</code>","lane":"single","ok":"An enum constant is created exactly once, so a one-constant enum is a single-instance type.","w":{"factory":"Nothing is built on request; the one constant always exists.","neither":"The enum guarantees exactly one instance."}},
   {"n":"<code>List.of(1, 2, 3)</code>","lane":"factory","ok":"A static method that returns a new unmodifiable list; the caller does not see which class it is.","w":{"single":"Each call can return a different list.","neither":"It is a static method returning an object: a factory."}},
   {"n":"<code>Integer.valueOf(42)</code>","lane":"factory","ok":"A static factory that may return a cached <code>Integer</code> instead of a new one.","w":{"single":"Different values give different objects.","neither":"It is a static method returning an object, not <code>new</code>."}},
   {"n":"<code>Money.ofDollars(3)</code>","lane":"factory","ok":"A named static method that builds <code>Money</code> and hides the cents representation.","w":{"single":"Every call can build a new amount.","neither":"It replaces <code>new</code>, which is private."}},
   {"n":"<code>new ArrayList&lt;>()</code>","lane":"neither","ok":"A direct constructor call.","w":{"single":"Each <code>new</code> makes another object.","factory":"No static method is involved."}},
   {"n":"<code>new Greeter(new SystemClock())</code>","lane":"neither","ok":"Two constructor calls: the clock is passed in, which is dependency injection, not a creational pattern here.","w":{"single":"Nothing limits these classes to one instance.","factory":"No static method returns the objects."}}]}),
 3:JT.mcq(3,{goal:'pick',
  reveal:'Passing the object in makes the dependency visible and replaceable, with no global state.',
  qs:[{name:'q1-3',ok:'right',
    why:{"setter":"A test setter keeps hidden global state that every test must remember to reset.","right":"The dependency becomes visible and replaceable, with no global state.","second":"A second singleton and an if add more global state and test logic to real code.","real":"Tests against the real database are slow, fragile and can damage real data."}},
   {name:'q2-3',ok:'right',retry:'Try the retry question.',
    why:{"branch":"<code>ShippingRates</code> would need to know about every store, and still be one global object.","reset":"Resetting shared state between sales is fragile and breaks if two sales overlap.","right":"Each checkout receives its own rates, so the two stores cannot interfere.","static":"Static methods are still one global set of rates."}}]}),
 /* Main's practice editor task: Money.java with two lines of main, under main's page rules. */
 4:{file:'Money.java',cls:'Main',javac:'Main.java',goals:['sig','cents'],
  ji:{"target":"300 cents","vocab":["Money","cents","ofDollars","dollars","toString"],"vocabHint":"Use only the names already in the starter, plus ofDollars and dollars.","emptyHint":"Reset code to get the starter back.","mode":"types","ctx":"","main":"Money m = Money.ofDollars(3);\nSystem.out.println(m);","keep":[{"of":"Money.cents","msg":"keep the field, the private constructor and toString() from the starter.","note":"Keep the field, the private constructor and toString() from the starter; this practice editor runs Money with the two lines of main shown beside the task."},{"of":"Money.<init>","msg":"keep the field, the private constructor and toString() from the starter.","note":"Keep the field, the private constructor and toString() from the starter; this practice editor runs Money with the two lines of main shown beside the task."},{"of":"Money.toString","msg":"keep the field, the private constructor and toString() from the starter.","note":"Keep the field, the private constructor and toString() from the starter; this practice editor runs Money with the two lines of main shown beside the task."}],"need":[{"if":{"has":"Money.ofDollars(long)"},"note":"This compiles and prints the target, because the `int` result is widened to `long` when it is passed to the constructor. The task asks for a `long` parameter, matching the `long` field: with an `int`, the multiplication is done in `int` and overflows for large amounts."}],"probe":[{"main":"System.out.println(Money.ofDollars(7));","out":"700 cents","note":"This prints the target for 3 dollars only: `Money.ofDollars(7)` should hold 700 cents. Convert the dollars you are given into cents."}],"notes":{"sym:method:ofDollars":"`main` calls `Money.ofDollars(3)`, so `Money` needs a method with that name that accepts the number.","static:ofDollars":"`main` calls the method on the class, `Money.ofDollars(3)`, without an object, so the method must be `static`."},"explain":[{"if":{"out":"3 cents"},"note":"It compiles, but it stores the dollars as if they were cents. Convert to cents before calling the constructor."},{"if":{"out":"0 cents"},"note":"Dividing converts the wrong way: whole-number division of 3 by 100 gives 0."}]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.sig=0;g.cents=0;if(x.stage==='norun'){var R0=x.ji();if(R0&&R0.note){return (/^It compiles/.test(R0.note)?'':'It compiled, but stopped with an error while running (see Output). ')+R0.note;}}return null;}
   var R=x.ji();if(!R){return null;}
   g.sig=R.holds({has:'Money.ofDollars(long)'})?1:0;
   g.cents=R.pass?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html("`main` now asks for `Money.ofDollars(3)` and never sees how `Money` stores its amount; the private constructor stays hidden.");}
   if(R.note){return R.note;}
   return 'It ran, but the output differs from the expected line. Compare Output with it.';}}}
};
