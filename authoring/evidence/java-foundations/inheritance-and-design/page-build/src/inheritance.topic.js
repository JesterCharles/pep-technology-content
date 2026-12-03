var TOPIC={
acts:['context','isa','chain','extend'],
predict:{correct:'both',
 why:{
 dog:'Every <code>Dog</code> is also an <code>Animal</code>, so the <code>Animal</code> constructor runs too.',
 both:'The <code>Dog</code> constructor first calls <code>super()</code>, which Java inserts for you, so the <code>Animal</code> part is built first, then the rest of <code>Dog()</code> runs.',
 rev:'The superclass constructor finishes before the rest of the subclass constructor runs.',
 err:'When a constructor does not call <code>super(...)</code> itself, Java inserts a call to the no-argument <code>super()</code>, and <code>Animal()</code> exists, so this compiles.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'is',label:'Inheritance fits'},{id:'has',label:'Use a field instead'}],
  done:'Use <code>extends</code> only when "every B is an A" is always true. Has-a and uses-a links become fields.',
  items:[
   {n:'<code>Dog</code> and <code>Animal</code>',lane:'is',ok:'Every dog is an animal, so a <code>Dog</code> can stand in wherever an <code>Animal</code> is expected.',w:{has:'A dog does not have an animal inside it; it is one.'}},
   {n:'<code>Bike</code> and <code>Wheel</code>',lane:'has',ok:'A bike has a wheel. Give <code>Bike</code> a <code>Wheel</code> field.',w:{is:'A bike is not a kind of wheel; it has one.'}},
   {n:'<code>Truck</code> and <code>Vehicle</code>',lane:'is',ok:'Every truck is a vehicle, with everything a vehicle can do.',w:{has:'A truck is itself a vehicle, not something that holds one.'}},
   {n:'<code>Order</code> and <code>Customer</code>',lane:'has',ok:'An order has a customer. Store the <code>Customer</code> in a field.',w:{is:'An order is not a kind of customer.'}},
   {n:'<code>Teacher</code> and <code>StaffMember</code>, where every teacher is on the staff list',lane:'is',ok:'Every teacher is a staff member here, so a <code>Teacher</code> can be used wherever a <code>StaffMember</code> is.',w:{has:'A teacher does not hold a staff member; in this design every teacher is one.'}},
   {n:'<code>Playlist</code> and <code>ArrayList&lt;Song&gt;</code>',lane:'has',ok:'A playlist uses a list of songs. Extending <code>ArrayList</code> would expose every list method, such as <code>clear()</code> and <code>set()</code>, as part of <code>Playlist</code>.',w:{is:'A playlist is not a general-purpose list; extending one exposes every list method.'}}]}),
 3:JT.mcq(3,{goal:'order',
  reveal:'<code>Smart()</code> calls <code>Phone("!")</code>, which first calls <code>Device()</code>.',
  qs:[{name:'q-3',ok:'right',retry:'Read the chain again and choose once more.',
   why:{
   err:'<code>Smart()</code> calls <code>super("!")</code>, which matches <code>Phone(String)</code>, so <code>Phone()</code> is not needed.',
   right:'<code>Device()</code> runs first, then <code>Phone(String)</code> prints <code>P!</code>, then <code>Smart()</code> prints <code>S</code>.',
   bc:'<code>Phone(String)</code> still calls <code>Device()</code> first, through the inserted <code>super()</code>.',
   cb:'The superclass parts finish first, so the output starts with <code>D</code>.'}}]}),
 /* Main's practice editor task: Dog.java compiled with Animal (ctx) and three lines of main, under main's page rules. */
 4:{file:'Dog.java',cls:'Main',javac:'Main.java',hidden:['Animal.java'],goals:['ext','up'],
  ji:{mode:'types',target:'Animal constructor\nDog constructor\nRex the animal\nRex says woof',
   vocab:['Dog','Animal','name','bark','describe','System','out','println'],
   vocabHint:'Use only the names already in the starter and in Animal.',
   emptyHint:'Reset code to get the starter back.',
   ctx:'class Animal {\n    protected String name;\n    Animal(String name) {\n        this.name = name;\n        System.out.println("Animal constructor");\n    }\n    String describe() { return name + " the animal"; }\n}',
   main:'Dog d = new Dog("Rex");\nSystem.out.println(d.describe());\nSystem.out.println(d.bark());',
   keep:[{of:'Dog.bark',msg:'keep the bark() method exactly as in the starter.',note:'Keep the rest of the starter as it is; this practice editor runs the Dog class with the Animal class and the three lines of main shown beside the task.'}],
   need:[{if:{ext:['Dog','Animal']},note:'This prints the target, but `Dog` copies what `Animal` already has instead of inheriting it. The task asks `Dog` to extend `Animal` and pass `name` up to the `Animal` constructor.'},
    {if:{not:{declares:'Dog.name'}},note:'The output matches, but `Dog` declares a second `name` field that hides the one it inherits from `Animal`, so `bark()` and `describe()` read different fields that only happen to hold the same text. Remove the field from `Dog`: it already inherits `name`.'}],
   probe:[{main:'Dog d = new Dog("Max");\nSystem.out.println(d.describe());\nSystem.out.println(d.bark());',out:'Animal constructor\nDog constructor\nMax the animal\nMax says woof',note:'This compiles, but the text you passed becomes every dog\'s name. Pass the constructor\'s own parameter so each `Dog` keeps the name it was given.'}],
   notes:{'ctor:Object':'Without `extends`, the superclass of `Dog` is `Object`, whose only constructor takes no arguments, so there is no constructor to pass `name` to.',
    'sym:variable:name':'`Dog` does not extend `Animal` yet, so it has no `name` field, and `main` cannot call `describe()` on a `Dog`.',
    'sym:method:describe':'`Dog` does not extend `Animal` yet, so it has no `name` field, and `main` cannot call `describe()` on a `Dog`.',
    'ctor:Animal':'`super()` asks for an `Animal` constructor with no parameters, and `Animal` has only `Animal(String name)`.',
    'ctor-implicit:Animal':'No `super(...)` call is written, so Java inserts `super()`. `Animal` has no constructor without parameters, so the compiler rejects it.',
    'early':'Since Java 25, a few statements may come before `super(...)`, but they cannot use the object being built, such as its inherited field `name`.'},
   explain:[{if:{out:'Dog constructor\nAnimal constructor\nRex the animal\nRex says woof'},note:'This compiles in Java 25, which allows statements that do not use the new object before `super(...)`. But `Dog constructor` now prints first: put the `super(name)` call before it to build the `Animal` part first.'}]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.ext=0;g.up=0;return null;}
   var R=x.ji();if(!R){return null;}
   g.ext=R.holds({ext:['Dog','Animal']})?1:0;
   g.up=R.pass?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('`Dog` now inherits the `name` field and `describe()`, and its constructor passes the name to `Animal` before printing its own line.');}
   if(R.note){return R.note;}
   return 'It ran, but the output differs from the expected lines. Compare Output with them.';}}}
};
