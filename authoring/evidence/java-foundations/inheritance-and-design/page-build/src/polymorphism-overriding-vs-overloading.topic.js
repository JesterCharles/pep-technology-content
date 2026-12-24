var TOPIC={
acts:['context','sort','which','override'],
predict:{correct:'ring',
 why:{
 dots:'The variable is a <code>Vehicle</code>, but the object is a <code>Bike</code>, and the <code>Bike</code> override runs.',
 ring:'Java picks an overridden method from the object\'s runtime type, and the object is a <code>Bike</code>. The declared type <code>Vehicle</code> only decides that <code>horn()</code> may be called.',
 err:'<code>Vehicle</code> declares <code>horn()</code>, so calling it through a <code>Vehicle</code> variable compiles.',
 cce:'Nothing is cast; a <code>Bike</code> already is a <code>Vehicle</code>.'}},
code:{
 2:JT.lanes(2,{goal:'sorted',
  lanes:[{id:'ovr',label:'Overriding'},{id:'ovl',label:'Overloading'},{id:'err',label:'Compile error'}],
  done:'Same name and parameters in a subclass overrides; a different parameter list overloads; an illegal return type or a false <code>@Override</code> stops compilation.',
  items:[
   {n:'In <code>Photo extends Image</code>: <code>double area() { ... }</code>',lane:'ovr',ok:'Same name, same empty parameter list, same return type, in a subclass: an override.',w:{ovl:'The parameter list is the same, so this is not an overload.',err:'The return type and access match, so it compiles.'}},
   {n:'In <code>Photo extends Image</code>: <code>void scale(int f) { ... }</code>',lane:'ovl',ok:'<code>int</code> is a different parameter type from <code>double</code>, so <code>Photo</code> now has two <code>scale</code> methods: an overload.',w:{ovr:'The parameter type differs, so the inherited <code>scale(double)</code> is not replaced.',err:'A different parameter list is legal: it adds an overload.'}},
   {n:'In <code>Image</code> itself: <code>void scale(double f, double g) { ... }</code>',lane:'ovl',ok:'Same class, same name, two parameters instead of one: an overload.',w:{ovr:'Overriding needs a subclass and the same parameters.',err:'Different parameter lists may share a name.'}},
   {n:'In <code>Photo extends Image</code>: <code>@Override void scale(int f) { ... }</code>',lane:'err',ok:'<code>scale(int)</code> overrides nothing, so <code>@Override</code> makes the compiler report an error.',w:{ovr:'No inherited method takes an <code>int</code>, so nothing is overridden.',ovl:'Without the annotation it would be an overload, but <code>@Override</code> turns the mismatch into an error.'}},
   {n:'In <code>Photo extends Image</code>: <code>int area() { ... }</code>',lane:'err',ok:'Same signature but the return type <code>int</code> is not compatible with <code>double</code>, so it cannot override and does not compile.',w:{ovr:'An override must keep a compatible return type.',ovl:'The parameter list matches, so this cannot be an overload.'}},
   {n:'In <code>Photo extends Image</code>: <code>@Override public double area() { ... }</code>',lane:'ovr',ok:'Widening access to <code>public</code> is allowed in an override.',w:{ovl:'The parameters match, so it replaces the inherited method.',err:'Wider access is legal; only narrower access is rejected.'}}]}),
 3:JT.mcq(3,{goal:'pick',
  reveal:'The declared type picks <code>show(Animal)</code>, and the <code>Cat</code> object\'s override answers <code>sound()</code>.',
  qs:[{name:'q1-3',ok:'right',
    why:{
    dog:'Overloads are picked at compile time from the declared type, <code>Animal</code>, not from the object.',
    right:'<code>show(Animal)</code> is chosen from the declared type; inside it, <code>a.sound()</code> runs <code>Dog</code>\'s override.',
    dots:'Inside <code>show(Animal)</code>, <code>sound()</code> still runs the override of the actual object, a <code>Dog</code>.',
    amb:'Only <code>show(Animal)</code> accepts an argument declared as <code>Animal</code>, so nothing is ambiguous.'}},
   {name:'q2-3',ok:'right',retry:'Try the retry question.',
    why:{
    cat:'<code>pet</code> is declared as <code>Animal</code>, so <code>show(Animal)</code> is the overload chosen.',
    dots:'<code>sound()</code> runs <code>Cat</code>\'s override, because the object is a <code>Cat</code>.',
    right:'The declared type picks the overload; the object\'s class picks the override.',
    cce:'No cast happens anywhere in this code.'}}]}),
 /* Main's practice editor task: Cat.java compiled with Animal and Dog (ctx) and the loop in main, under main's page rules. */
 4:{file:'Cat.java',cls:'Main',javac:'Main.java',hidden:['Animal.java','Dog.java'],goals:['ovr','meow'],
  ji:{mode:'types',target:'Woof\nMeow',
   vocab:['Cat','Animal','sound','s'],
   vocabHint:'Use the names already in the starter; a parameter, if you add one, is called s.',
   emptyHint:'Reset code to get the starter back.',
   ctx:'class Animal {\n    String sound() { return "..."; }\n}\nclass Dog extends Animal {\n    @Override\n    String sound() { return "Woof"; }\n}',
   main:'Animal[] pets = { new Dog(), new Cat() };\nfor (Animal p : pets) {\n    System.out.println(p.sound());\n}',
   keep:[{of:'Cat{',msg:'keep the class header class Cat extends Animal.',note:'Keep the class header from the starter; this practice editor runs your Cat with the Animal and Dog classes and the main loop shown beside the task.'}],
   need:[{if:{annot:['Cat.sound()','Override']},note:'This overrides `sound()` even without the annotation. Add `@Override` above it so the compiler checks that it really overrides something.'}],
   notes:{'ovr-static:sound':'`sound()` in `Animal` is an instance method, so a `static` method with the same signature in `Cat` cannot replace it. Leave out `static`: an override is an instance method too.',
    'noovr:sound':'Your `sound` takes a parameter, so it is a new overload, not an override of `sound()`, which takes none. `@Override` makes the compiler say so.',
    'ovr-ret:sound':'An override must return the same type, or a subtype, as the method it replaces.',
    'ovr-acc:Cat:sound':'An override cannot narrow access: `Animal`\'s `sound()` is visible in the package, so `Cat`\'s cannot be `private`.',
    'dup-method:sound':'A class can declare a method with a given name and parameter list only once.'},
   explain:[{if:{all:[{out:'Woof\n...'},{has:'Cat.sound'},{not:{has:'Cat.sound()'}}]},note:'This compiles, but your `sound` takes a parameter, so it is an overload with a different parameter list. The loop calls `sound()` with no argument, so `Cat` still uses `Animal`\'s version.'},
    {if:{all:[{out:'Woof\n...'},{not:{has:'Cat.sound'}}]},note:'`Cat` declares nothing, so it inherits `Animal`\'s `sound()`, which returns `...`.'}]},
  check:function(x){var g=x.g;
   if(x.stage!=='ran'){g.ovr=0;g.meow=0;return null;}
   var R=x.ji();if(!R){return null;}
   g.meow=R.match?1:0;
   g.ovr=R.holds({annot:['Cat.sound()','Override']})?1:0;
   if(R.pass){return x.left().length?x.todo():'It matches: '+x.MJ.html('`Cat` now overrides `sound()`, so the same `p.sound()` call in the loop runs each object\'s own version.');}
   if(R.note){return R.note;}
   return 'It ran, but the loop prints '+x.C(x.got.join(' / ')||'nothing')+'. It should print '+x.C('Woof')+', then '+x.C('Meow')+'.';}}}
};
