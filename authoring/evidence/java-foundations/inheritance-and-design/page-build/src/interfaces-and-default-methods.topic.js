var TOPIC={
acts:['context','choose','which','implement'],
predict:{correct:'right',
 why:{
 hh:'<code>Alarm</code> declares its own <code>beep()</code>, which replaces the default.',
 right:'The class\'s own method wins, and <code>Timer</code> falls back to the default.',
 err:'A default method has a body, so <code>Timer</code> has nothing it must implement.',
 null:'<code>Timer</code> runs the default body, which returns <code>beep</code>.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'if',label:'Interface'},{id:'abs',label:'Abstract class'}],
  done:'Interfaces describe capabilities that any class can add, many at once; abstract classes share fields, constructors and code among closely related classes.',
  items:[
   {n:'<code>Shareable</code> for <code>Recipe</code> and <code>Video</code>, which already extend <code>Document</code> and <code>Media</code>',lane:'if',ok:'A class can implement extra interfaces even when it already extends a class.',w:{abs:'Both classes already have a superclass, and Java allows only one.'}},
   {n:'<code>Vehicle</code> subclasses that all store <code>wheels</code> and share a constructor',lane:'abs',ok:'Instance fields and constructors live in classes, not interfaces.',w:{if:'An interface cannot hold an instance field or a constructor.'}},
   {n:'One class that must be both <code>Comparable</code> and <code>Shareable</code>',lane:'if',ok:'A class may implement both interfaces at once.',w:{abs:'A class can extend only one class, so two roles need interfaces.'}},
   {n:'<code>Account</code> kinds sharing a <code>balance</code> field and <code>deposit()</code> code, each computing <code>interest()</code>',lane:'abs',ok:'Shared state plus finished code plus one abstract step is the abstract-class shape.',w:{if:'The <code>balance</code> field must be shared, which an interface cannot hold.'}},
   {n:'A capability with one abstract method and a convenience default built on it',lane:'if',ok:'Exactly the <code>Priced</code> shape: <code>price()</code> plus a default <code>label()</code>.',w:{abs:'No shared state is needed, and an interface leaves classes free to extend something else.'}},
   {n:'Subclasses that update shared <code>protected</code> helper state',lane:'abs',ok:'Interfaces cannot declare instance fields, <code>protected</code> or otherwise.',w:{if:'The subclasses update this state, so it belongs in a superclass they extend.'}}]}),
 3:JT.mcq(3,{goal:'pick',
  reveal:'<code>Polly wants a cracker</code>: the object is a <code>Parrot</code>, so its own <code>intro()</code> runs even through a <code>Speaker</code> variable.',
  qs:[{name:'q1-3',ok:'right',
    why:{
    both:'<code>Parrot</code> declares its own <code>intro()</code>, which replaces the default.',
    right:'<code>Robot</code> uses the default <code>intro()</code> with its <code>name()</code>; <code>Parrot</code>\'s own <code>intro()</code> wins.',
    err:'<code>Robot</code> inherits the default <code>intro()</code>; it only has to define <code>name()</code>.',
    null:'The default calls <code>Robot</code>\'s <code>name()</code>, which returns <code>R2</code>.'}},
   {name:'q2-3',ok:'right',retry:'Try the retry question.',
    why:{
    def:'The object is a <code>Parrot</code>, and its own <code>intro()</code> replaces the default.',
    err:'<code>intro()</code> is declared in <code>Speaker</code>, so the call compiles.',
    right:'The object\'s class decides: <code>Parrot</code>\'s <code>intro()</code> runs.',
    both:'Only one <code>intro()</code> runs, and <code>Parrot</code>\'s version does not start with <code>I am</code>.'}}]}),
 /* Main's practice editor task: Sized.java (Sized, Box and Tube) and the loop in main, under main's page rules. */
 4:{file:'Sized.java',cls:'Main',javac:'Main.java',hidden:[],goals:['decl','box','tube'],
  ji:{mode:'types',target:'30 cm\n50 cm',
   vocab:['Sized','size','tag','Box','Tube'],
   vocabHint:'Use only the names already in the starter and the task.',
   emptyHint:'Reset code to get the starter back.',
   ctx:'',
   main:'Sized[] items = { new Box(), new Tube() };\nfor (Sized s : items) {\n    System.out.println(s.tag());\n}',
   need:[{if:{mod:['Sized.size()','abstract']},note:'The output matches, but `size()` in `Sized` has a body, so a class could leave it out and silently inherit one size. The task asks for an abstract `int size();` that every class must supply.'},
    {if:{all:[{has:'Sized.tag()'},{mod:['Sized.tag()','default']}]},note:'The task asks for one shared `tag()` with a body in the interface, which both classes inherit.'},
    {if:{not:{has:'Box.tag'}},note:'This runs, but `Box` replaces the default `tag()` with its own version. The task asks both classes to inherit the default from `Sized`, so remove that method.'},
    {if:{not:{has:'Tube.tag'}},note:'This runs, but `Tube` replaces the default `tag()` with its own version. The task asks both classes to inherit the default from `Sized`, so remove that method.'}],
   notes:{'sym:class:Sized':'`main` and your classes use the type `Sized`, so the interface must be declared first.',
    'ifbody:size':'`size()` is the abstract method each class must supply, so in the interface it ends with `;`.',
    'ifbody:tag':'An interface method with a body needs the keyword `default`.',
    'sym:method:size':'Declare the abstract method `int size();` in `Sized` so `tag()` can call it and every class must supply it.',
    'noif':'A class `extends` a class but `implements` an interface.',
    'incompat:Box:Sized':'`Box` does not implement `Sized` yet, so a `Box` cannot be stored in the `Sized[]` array.',
    'incompat:Tube:Sized':'`Tube` does not implement `Sized` yet, so a `Tube` cannot be stored in the `Sized[]` array.',
    'sym:method:tag':'The loop calls `tag()` on a `Sized`, so the interface needs a `default` method `tag()` with a body.',
    'notabs:Box:tag':'Without `default` and a body, `tag()` is abstract, so each class would have to write it. Give it a body and the keyword `default`.',
    'notabs:Tube:tag':'Without `default` and a body, `tag()` is abstract, so each class would have to write it. Give it a body and the keyword `default`.',
    'notabs:Box:size':'Implementing `Sized` is a promise to define its abstract method `size()`.',
    'notabs:Tube:size':'Implementing `Sized` is a promise to define its abstract method `size()`.',
    'ovr-acc':'Interface methods are implicitly `public`, so the method that implements one must be declared `public` too.',
    'nobody':'A method in a class needs a body in braces.'},
   explain:[]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.decl=0;g.box=0;g.tube=0;return null;}
   var R=x.ji();if(!R){return null;}
   var dec=R.holds({all:[{mod:['Sized.size()','abstract']},{has:'Sized.tag()'},{mod:['Sized.tag()','default']}]});
   g.decl=dec?1:0;
   /* a class keeps Sized's promise when it implements Sized directly or through a superclass (abstract class Base
      implements Sized; class Box extends Base), and inherits the default tag(): neither it nor a superclass replaces it */
   var keeps=function(c){return R.isa(c,'Sized')&&R.chain(c).every(function(k){return !R.holds({has:k+'.tag'});});};
   g.box=(dec&&keeps('Box')&&x.got[0]==='30 cm')?1:0;
   g.tube=(dec&&keeps('Tube')&&x.got[1]==='50 cm'&&R.pass)?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('You declared `Sized` and two classes that keep its promise. Both fit in the `Sized[]` array, and both inherit the default `tag()`, which calls each object\'s own `size()`.');}
   if(R.note){return R.note;}
   return 'It ran, but the loop prints '+x.C(x.got.join(' / ')||'nothing')+'. It should print '+x.C('30 cm')+', then '+x.C('50 cm')+'.';}}}
};
