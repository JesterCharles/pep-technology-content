var TOPIC={
acts:['context','split','test','inject'],
predict:{correct:'three',
 why:{
 one:'Working on the same <code>Order</code> type does not make tax, email and storage one responsibility.',
 three:'Finance can require a change for tax, marketing for the email, and the database team for storage: three reasons to change in one class.',
 zero:'Working code still changes when the rules it serves change.',
 many:'Reasons to change are the rules and people a class answers to, not its lines.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'price',label:'OrderPricing'},{id:'email',label:'OrderEmail'},{id:'store',label:'OrderStore'}],
  done:'Each new class now changes for one reason: pricing rules, email wording or storage.',
  items:[
   {n:'<code>double total(Order o)</code>',lane:'price',ok:'Totals follow the tax and discount rules: pricing.',w:{email:'The email shows the total, but the rules for computing it belong to pricing.',store:'Storing the order does not decide its total.'}},
   {n:'<code>String toEmailText(Order o)</code>',lane:'email',ok:'Wording and layout of the customer email change for marketing reasons.',w:{price:'No price rule decides the email\'s wording.',store:'The email text is not saved or loaded here.'}},
   {n:'<code>void save(Order o)</code>',lane:'store',ok:'Saving follows the database tables and columns.',w:{price:'Saving does not compute any price.',email:'Saving does not write customer text.'}},
   {n:'<code>double applyDiscount(Order o, String code)</code>',lane:'price',ok:'Discount codes are a pricing rule.',w:{email:'The email may mention the discount, but the rule lives with pricing.',store:'The code changes the price, not how orders are stored.'}},
   {n:'<code>Order findById(long id)</code>',lane:'store',ok:'Loading an order is storage.',w:{price:'Finding an order computes nothing.',email:'Finding an order writes no text.'}},
   {n:'<code>String subjectLine(Order o)</code>',lane:'email',ok:'The subject line is part of the email\'s wording.',w:{price:'It is text, not a price rule.',store:'It is not stored or loaded.'}}]}),
 3:JT.mcq(3,{goal:'pick',
  reveal:'Depending on a <code>Siren</code> interface passed in lets the test supply a fake that records the call.',
  qs:[{name:'q1-3',ok:'right',
    why:{
    clock:'Changing the system clock is slow, fragile and affects everything else on the machine.',
    right:'The test supplies its own <code>Clock</code>, so the result is the same at any time of day.',
    loop:'The test could wait for hours.',
    skip:'A test must pass whenever it runs, not only in the afternoon.'}},
   {name:'q2-3',ok:'right',retry:'Try the retry question.',
    why:{
    flag:'A <code>testMode</code> flag mixes test logic into the real class and still names <code>LoudSiren</code>.',
    stat:'A static <code>LoudSiren</code> is still the real siren, now shared everywhere.',
    right:'Depending on a <code>Siren</code> interface passed in lets the test supply a fake implementation.',
    cat:'Catching the exception hides failures and may still sound the real siren when one is connected.'}}]}),
 /* Main's practice editor task: Greeter.java compiled with Clock, SystemClock and FixedClock (ctx) and two lines of main, under main's page rules. */
 4:{file:'Greeter.java',cls:'Main',javac:'Main.java',hidden:['Clock.java'],goals:['field','ctor'],
  ji:{"target":"Good morning\nGood afternoon","vocab":["Greeter","Clock","SystemClock","FixedClock","clock","c","hour","greet"],"vocabHint":"Use only the names already in the starter and the Clock classes; call the constructor parameter clock or c.","emptyHint":"Reset code to get the starter back.","mode":"types","ctx":"interface Clock { int hour(); }\nclass SystemClock implements Clock {\n    public int hour() { return 0; }\n}\nclass FixedClock implements Clock {\n    private final int h;\n    FixedClock(int h) { this.h = h; }\n    public int hour() { return h; }\n}","opaque":{"SystemClock.hour()":{"msg":"a Greeter that creates its own clock reads the real time, which this offline editor cannot show.","note":"The task is to store the clock you are given, not to create one."}},"main":"System.out.println(new Greeter(new FixedClock(9)).greet());\nSystem.out.println(new Greeter(new FixedClock(15)).greet());","keep":[{"of":"Greeter.greet","msg":"keep the class name and the greet() method from the starter.","note":"Keep the class name and the greet() method as they are; this practice editor runs Greeter with Clock, SystemClock, FixedClock and the two lines of main shown beside the task."}],"need":[{"if":{"not":{"init":"Greeter.clock"}},"note":"The output matches, but every `Greeter` still creates a `SystemClock` that is then thrown away, and `Greeter` still names the concrete class. Remove `= new SystemClock()`."},{"if":{"all":[{"field":["Greeter","Clock"]},{"ctorParam":["Greeter","Clock"]}]},"note":"The output matches, but `Greeter` now depends on the concrete `FixedClock`. Declare the field and the constructor parameter with the `Clock` interface so any clock fits."}],"notes":{"ctor:Greeter":"`main` passes a clock to `new Greeter(...)`, but `Greeter` has only the default constructor with no parameters.","incompat:FixedClock:SystemClock":"A `SystemClock` parameter accepts only `SystemClock` objects. Depend on the `Clock` interface so any implementation fits.","final:clock":"The final field is already given a `SystemClock` where it is declared, so the constructor cannot assign it again. Remove `= new SystemClock()`.","uninit:clock:self":"Inside this constructor, `clock` names the parameter, so `clock = clock;` assigns the parameter to itself and the final field stays unassigned. Write `this.clock = clock;`, or give the parameter another name.","uninit:clock":"A `final` field must be given a value in every constructor. Store the parameter in it."},"explain":[{"if":{"all":[{"starts":"Exception in thread \"main\" java.lang.NullPointerException"},{"setsParam":"Greeter"}]},"note":"Inside this constructor, `clock` names the parameter, so `clock = clock;` assigns the parameter to itself and the field stays `null`. Write `this.clock = clock;`, or give the parameter another name."},{"if":{"all":[{"out":"Good morning\nGood afternoon"},{"not":{"mod":["Greeter.clock","final"]}}]},"note":"This works. Making the field `final` as well guarantees the clock cannot be swapped after construction."}]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.field=0;g.ctor=0;if(x.stage==='norun'){var R0=x.ji();if(R0&&R0.note){return (/^It compiles/.test(R0.note)?'':'It compiled, but stopped with an error while running (see Output). ')+R0.note;}}return null;}
   var R=x.ji();if(!R){return null;}
   var code=x.src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'');
   g.field=R.holds({field:['Greeter','Clock']})&&!/\bSystemClock\b/.test(code)?1:0;
   g.ctor=R.pass?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('`Greeter` now depends only on the `Clock` interface. `main` decides which clock to pass, so a fixed 9 o\'clock and 3 o\'clock clock give a predictable greeting each.')+(R.note?' '+R.note:'');}
   if(R.note){return R.note;}
   return 'It ran, but the output differs from the expected lines. Compare Output with them.';}}}
};
