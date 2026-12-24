var TOPIC={
acts:['context','isa','chain','delegate'],
predict:{correct:'four',
 why:{
 two:'<code>Logger</code>\'s <code>logAll</code> calls <code>log</code>, which for this object is the counting override.',
 four:'2 from the <code>logAll</code> override, plus 1 for each of the two <code>log</code> calls <code>Logger</code>\'s loop makes.',
 zero:'Both overrides add to <code>count</code>.',
 err:'This is valid Java; the problem only shows when it runs.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'is',label:'is-a: extend or implement'},{id:'has',label:'has-a: hold a field'}],
  done:'Use <code>extends</code> or <code>implements</code> only for a true is-a. Parts, collaborators and tools are has-a: hold them in fields and delegate.',
  items:[
   {n:'<code>Thermostat</code> and <code>Sensor</code>',lane:'has',ok:'A thermostat has a sensor it reads. Hold it in a field.',w:{is:'A thermostat is not a kind of sensor.'}},
   {n:'<code>Oak</code> and <code>Tree</code>',lane:'is',ok:'Every oak is a tree.',w:{has:'An oak does not contain a tree; it is one.'}},
   {n:'<code>Invoice</code> and <code>List&lt;LineItem&gt;</code>',lane:'has',ok:'An invoice has a list of line items; extending a list would expose <code>clear()</code>, <code>remove()</code> and every other list method.',w:{is:'An invoice is not a general-purpose list.'}},
   {n:'<code>EmailNotifier</code> and the <code>Notifier</code> interface',lane:'is',ok:'An email notifier is a notifier: implement the interface.',w:{has:'It does not hold a notifier; it is one.'}},
   {n:'<code>Bike</code> and <code>Wheel</code>',lane:'has',ok:'A bike has two wheels: fields.',w:{is:'A bike is not a kind of wheel.'}},
   {n:'<code>Scheduler</code> and <code>Clock</code>',lane:'has',ok:'A scheduler uses a clock to read the time; holding one lets you swap it for a different clock later.',w:{is:'A scheduler is not a kind of clock; it uses one.'}}]}),
 3:JT.mcq(3,{goal:'reach',
  reveal:'All four classes: each inherits <code>total()</code> or calls it through <code>super</code>.',
  qs:[{name:'q-3',ok:'right',retry:'Read the chain again and choose once more.',
   why:{
   none:'Inherited methods are not copied; every subclass runs <code>Payment</code>\'s current <code>total()</code>.',
   one:'The three subclasses inherit <code>total()</code> too.',
   two:'<code>CreditCardPayment</code> and <code>RewardsCreditCardPayment</code> inherit it as well.',
   right:'The change reaches every class below <code>Payment</code>.'}}]}),
 /* Main's practice editor task: CountingLogger.java compiled with Logger (ctx) and three lines of main, under main's page rules. */
 4:{file:'CountingLogger.java',cls:'Main',javac:'Main.java',hidden:['Logger.java'],goals:['noext','field','once'],
  ji:{mode:'types',target:'log: a\nlog: b\ncount = 2',
   vocab:['CountingLogger','Logger','inner','count','log','logAll','m','ms','length'],
   vocabHint:'Use only the names already in the starter, in Logger, and the field name inner.',
   emptyHint:'Reset code to get the starter back.',
   ctx:'class Logger {\n    void log(String m) { System.out.println("log: " + m); }\n    void logAll(String... ms) { for (String m : ms) log(m); }\n}',
   main:'CountingLogger c = new CountingLogger();\nc.logAll("a", "b");\nSystem.out.println("count = " + c.count);',
   need:[{if:{not:{all:[{ext:['CountingLogger','Logger']},{field:['CountingLogger','Logger']}]}},note:'The count is right, and `CountingLogger` already holds a `Logger`, so it no longer needs to extend one. Remove `extends Logger`, and the `@Override` lines with it.'},
    {if:{not:{ext:['CountingLogger','Logger']}},note:'The count is right, but only because you now know that `Logger.logAll` calls `log`. If `Logger` ever stops doing that, the count silently breaks. The task asks you to hold a `Logger` instead of extending it.'},
    {if:{field:['CountingLogger','Logger']},note:'The count is right, but the task asks you to hold a `Logger` in a field and pass each message on to it.'}],
   probe:[{main:'CountingLogger c = new CountingLogger();\nc.log("x");\nc.logAll("y", "z");\nSystem.out.println("count = " + c.count);',out:'log: x\nlog: y\nlog: z\ncount = 3',note:'This prints the target for `logAll`, but `CountingLogger` must count each message once through `log` as well: one `log("x")` call and a `logAll` with two messages should log three lines and count 3.'}],
   notes:{'noovr':'Without `extends Logger`, nothing is inherited, so `@Override` on `log` and `logAll` has nothing to override. Remove those lines.',
    'sym:method:log':'Without `extends Logger`, `super` refers to `Object`, which has no `log` method. Call the `Logger` you hold in a field instead.',
    'priv:count':'`main` reads `c.count` from outside `CountingLogger`, so `count` cannot be `private` in this exercise. In a real class you would keep it private and add a method that returns it.',
    'sym:variable:inner':'Declare the field `inner` before you call it.'},
   explain:[{if:{all:[{out:'log: a\nlog: b\ncount = 4'},{ext:['CountingLogger','Logger']}]},note:'This is still the starter\'s design: `super.logAll` runs `Logger`\'s loop, which calls your overriding `log`, so each message is counted twice.'},
    {if:{out:'log: a\nlog: b\ncount = 4'},note:'This counts twice again: `logAll` adds 2, and then your own `log` adds 1 per message. Let `logAll` delegate to `inner.logAll`, or count only in one place.'},
    {if:{starts:'Exception in thread "main" java.lang.NullPointerException'},note:'The field `inner` holds `null`, so calling a method on it stops with a `NullPointerException`. Give the field a `new Logger()`.'},
    {if:{all:[{out:'log: a\nlog: b\ncount = 2'},{loop:'CountingLogger.logAll'}]},note:'This works too: your own `logAll` loops over your own `log`, which counts and delegates each message.'}]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.noext=0;g.field=0;g.once=0;
    /* a run-time error, such as a field left null: main's explain rules still name it */
    if(x.stage==='norun'){var Q=x.ji();if(Q&&Q.note){return Q.note;}}
    return null;}
   var R=x.ji();if(!R){return null;}
   g.noext=R.holds({ext:['CountingLogger','Logger']})?0:1;
   g.field=R.holds({field:['CountingLogger','Logger']})?1:0;
   g.once=R.pass?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('`CountingLogger` now holds a `Logger` and delegates to it. `Logger`\'s loop calls its own `log`, so each message is counted once, and your class no longer depends on how `Logger` works inside.')+(R.note?' '+R.note:'');}
   if(R.note){return R.note;}
   return 'It ran, but the output differs from the expected lines. Compare Output with them.';}}}
};
