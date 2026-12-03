var TOPIC={
acts:['context','rules','design','declare'],
predict:{correct:'err',
 why:{
 zero:'<code>area()</code> has no body, so nothing could return 0.',
 err:'The compiler rejects <code>new</code> on an abstract class: <code>Plot is abstract; cannot be instantiated</code>.',
 rt:'The compiler stops this before the program can run.',
 null:'The program never compiles, so nothing prints.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'ok',label:'Compiles'},{id:'err',label:'Compile error'}],
  done:'Abstract types can be used for variables and arrays, but never created with <code>new</code>; abstract methods have no body; a concrete subclass must implement them all.',
  items:[
   {n:'<code>Plot p = new RectPlot(3, 4);</code>',lane:'ok',ok:'A variable of an abstract type may hold an object of a concrete subclass.',w:{err:'Only <code>Plot</code> itself cannot be created; <code>RectPlot</code> is concrete.'}},
   {n:'<code>Plot p = new Plot("x");</code>',lane:'err',ok:'<code>Plot is abstract; cannot be instantiated</code>.',w:{ok:'<code>new</code> on an abstract class is always rejected.'}},
   {n:'<code>Plot[] all = new Plot[3];</code>',lane:'ok',ok:'This creates an array of three empty <code>Plot</code> references, not three <code>Plot</code> objects.',w:{err:'No <code>Plot</code> object is created; the array only holds references.'}},
   {n:'An <code>abstract class</code> that declares a constructor',lane:'ok',ok:'Abstract classes have constructors; subclasses call them with <code>super(...)</code>.',w:{err:'Constructors are allowed; they run when a subclass object is built.'}},
   {n:'<code>abstract int area() { return 0; }</code>',lane:'err',ok:'An abstract method has no body; it ends with a semicolon.',w:{ok:'A body contradicts <code>abstract</code>; the compiler rejects it.'}},
   {n:'<code>class SquarePlot extends Plot { SquarePlot() { super("square"); } }</code>',lane:'err',ok:'<code>SquarePlot</code> is concrete but never implements <code>area()</code>, so it does not compile.',w:{ok:'A concrete subclass must implement every inherited abstract method.'}},
   {n:'<code>abstract class Raised extends Plot { Raised() { super("raised"); } }</code>',lane:'ok',ok:'An abstract subclass may leave <code>area()</code> for its own subclasses.',w:{err:'Because <code>Raised</code> is abstract too, it does not have to implement <code>area()</code>.'}}]}),
 3:JT.mcq(3,{goal:'design',
  reveal:'Shared <code>amount</code> and <code>receipt()</code> live in <code>Payment</code>; an abstract <code>fee()</code> forces each kind to supply its own.',
  qs:[{name:'q-3',ok:'right',retry:'Read the scenario again and choose once more.',
   why:{
   right:'Shared <code>amount</code> and <code>receipt()</code> live in <code>Payment</code>; abstract <code>fee()</code> forces each kind to supply its own.',
   copy:'<code>amount</code> and <code>receipt()</code> would be duplicated in every class.',
   plain:'A <code>Payment</code> of no particular kind could be created, and a <code>fee()</code> of 0 could silently be inherited.',
   iface:'An interface alone would not share the <code>amount</code> field or the <code>receipt()</code> code.'}}]}),
 /* Main's practice editor task: Drink.java (Drink with Tea) and two lines of main, under main's page rules. */
 4:{file:'Drink.java',cls:'Main',javac:'Main.java',hidden:[],goals:['cls','price','receipt'],
  ji:{mode:'types',target:'tea costs 3',
   vocab:['Drink','Tea','name','price','receipt'],
   vocabHint:'Use only the names already in the starter.',
   emptyHint:'Reset code to get the starter back.',
   ctx:'',
   main:'Drink d = new Tea();\nSystem.out.println(d.receipt());',
   keep:[{of:'Tea',msg:'keep the class Tea exactly as in the starter.',note:'Keep the field, the constructor and the class Tea as they are; this practice editor runs your Drink with Tea and the two lines of main shown beside the task.'},
    {of:'Drink.name',msg:'keep the field private final String name.',note:'Keep the field, the constructor and the class Tea as they are; this practice editor runs your Drink with Tea and the two lines of main shown beside the task.'},
    {of:'Drink.<init>',msg:'keep the Drink constructor from the starter.',note:'Keep the field, the constructor and the class Tea as they are; this practice editor runs your Drink with Tea and the two lines of main shown beside the task.'}],
   need:[{if:{all:[{mod:['Drink','abstract']},{mod:['Drink.price()','abstract']}]},note:'This runs, because `Tea` overrides `price()`, but `price()` in `Drink` has a body, so it is a concrete method, not an abstract one. Make it an abstract signature ending in `;` and mark `Drink` abstract.'}],
   probe:[{ctx:'class Coffee extends Drink {\n    Coffee() {\n        super("coffee");\n    }\n    @Override\n    int price() {\n        return 4;\n    }\n}',main:'System.out.println(new Coffee().receipt());',out:'coffee costs 4',note:'This prints the target for `Tea`, but not for every drink: a `Coffee` named `coffee` with price 4 should print `coffee costs 4`. Build the receipt from `name`, the text and `price()`.'}],
   notes:{'noovr:price':'`Tea` marks its `price()` with `@Override`, but `Drink` does not declare a `price()` yet. Declare it in `Drink` as an abstract method.',
    'sym:method:receipt':'`main` calls `d.receipt()`, so `Drink` needs a concrete `receipt()` method.',
    'nobody':'A method without a body must be marked `abstract`.',
    'priv:receipt':'`main` calls `receipt()` from outside `Drink`, so it cannot be `private`.',
    'notabs:Tea:receipt':'Making `receipt()` abstract too leaves `Drink` with no finished method, and `Tea` would have to write it. The task asks for one concrete `receipt()` in `Drink`.',
    'absbody:price':'An abstract method is only a signature: end it with `;` and leave the body to each subclass.',
    'ovr-acc:Tea:price:protected':'`Tea` declares `price()` with package access, so the abstract method in `Drink` cannot be `protected` here. Leave out the access modifier.',
    'ovr-acc:Tea:price:public':'`Tea` declares `price()` with package access, so the abstract method in `Drink` cannot be `public` here. Leave out the access modifier.',
    'notabs:Drink':'A class that declares an abstract method must itself be marked `abstract`.',
    'sym:method:price':'`receipt()` calls `price()`, so `Drink` must declare that method, even if only as an abstract signature.'}},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.cls=0;g.price=0;g.receipt=0;return null;}
   var R=x.ji();if(!R){return null;}
   g.cls=R.holds({mod:['Drink','abstract']})?1:0;
   g.price=R.holds({mod:['Drink.price()','abstract']})?1:0;
   g.receipt=R.pass?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('`Drink` is now an abstract class with one abstract step, `price()`, and one finished method, `receipt()`, that calls it. `Tea` supplies the step, so `new Tea()` compiles while `new Drink(...)` would not.');}
   if(R.note){return R.note;}
   return 'It ran, but the output differs from the expected line. Compare Output with it.';}}}
};
