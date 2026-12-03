var TOPIC={
acts:['guess','default','match','chain'],
predict:{correct:'b',
 why:{
 a:'The assignments never reach the fields: <code>x = x;</code> assigns the parameter to itself.',
 b:'Inside the constructor, the plain name <code>x</code> means the parameter, because a parameter shadows a field with the same name. So <code>x = x;</code> copies the parameter into itself, and the fields keep their default value 0.',
 c:'<code>x = x;</code> is legal Java. It compiles but does nothing useful; some tools warn about it.',
 d:'<code>int</code> fields default to 0; only reference fields default to <code>null</code>.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'yes',label:'Compiles'},{id:'no',label:'Does not compile'}],
  items:[
   {n:'The pull request adds `class Cup { int ml; }` and calls `new Cup()`.',lane:'yes',ok:'`Cup` declares no constructor, so the compiler supplies a default one with no parameters.',w:{no:'No constructor is declared, so a default no-argument constructor exists.'}},
   {n:'Someone adds `Mug(int ml) { this.ml = ml; }` to `class Mug`; an older line still calls `new Mug()`.',lane:'no',ok:'`Mug` declares a constructor, so there is no default; no constructor takes zero arguments.',w:{yes:'Declaring `Mug(int ml)` means the compiler supplies no default constructor.'}},
   {n:'`class Mug` has only `Mug(int ml) { this.ml = ml; }`, and the new code calls `new Mug(250)`.',lane:'yes',ok:'One `int` argument matches `Mug(int ml)`.',w:{no:'The argument list matches the declared constructor.'}},
   {n:'`class Jar` declares both `Jar() { }` and `Jar(int ml)`, and a test calls `new Jar()`.',lane:'yes',ok:'`Jar` declares its own no-argument constructor alongside the other one.',w:{no:'A no-argument constructor is declared explicitly here.'}},
   {n:'`class Cup { int ml; }` has no constructor, and a new line calls `new Cup(250)`.',lane:'no',ok:'The default constructor takes no arguments, so there is nothing that accepts an `int`.',w:{yes:'The supplied default constructor has no parameters.'}},
   {n:'`class Pot` has only `Pot(int ml) { this.ml = ml; }`, and new code calls `new Pot("big")`.',lane:'no',ok:'A `String` argument does not match the `int` parameter.',w:{yes:'The argument type must match the parameter type `int`.'}}],
  done:'A class with no constructor gets a default no-argument constructor; declaring any constructor removes that default.'}),
 /* main's reviewer MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'b',expl:{a:'`Heater` declares a constructor, so no default no-argument constructor exists.',b:'One `boolean` argument matches `Heater(boolean on)`.',c:'`"on"` is a `String`, and a `String` is not a `boolean`, so it does not match.',d:'Without `new`, Java looks for a method named `Heater`; a constructor runs only through `new`.'},mis:{a:'Declaring `Heater(boolean on)` removes the default constructor.',c:'Java does not turn the text `"on"` into `true`.',d:'A constructor is reached only through `new`.'}},
  r2:{ok:'a',expl:{a:'No constructor is declared, so the default no-argument constructor exists.',b:'The default constructor takes no arguments.',c:'The default constructor takes no arguments, and there is no variable `speed` here.',d:'A constructor runs only through `new`.'},mis:{b:'The supplied default constructor has no parameters.',c:'The default constructor takes no arguments.',d:'A constructor runs only through `new`.'},answer:'`Fan f = new Fan();`: `Fan` declares no constructor, so the compiler supplies a default one with no parameters.'}}),
 /* main's Ticket task (Activity 3 there): its five checks, grouped by the two TODOs */
 4:{file:'Ticket.java',cls:'Ticket',goals:['full','chain'],
  /* the full constructor is read through its declared names (a local alias, renamed parameters mapped back by position); the
     shortcut through named constants and helpers in its this(...) arguments, its prologue locals left as written */
  norm:[{type:'Ticket',ctor:2,params:['event','seat']},{type:'Ticket',ctor:1,locals:false}],
  done:'Both constructors give every new `Ticket` a complete starting state, and the shortcut reuses the full constructor instead of repeating its assignments.',
  checks:[
  {goal:'full',label:'A constructor `Ticket(String event, int seat)` exists.',fail:'Declare it inside `class Ticket`.',test:function(m,J){var t=J.type(m,'Ticket');if(!t)return 'Keep the class named `Ticket`.';var bad=J.methods(t,'Ticket')[0];if(bad)return 'Remove the return type: a constructor declared with `void` is an ordinary method.';var c=t.ctors.filter(function(x){return x.params.length===2;})[0];if(!c)return 'Declare a constructor with two parameters.';if(c.params[0].type!=='String'||c.params[1].type!=='int')return 'The parameters should be `String event`, then `int seat`.';if(c.params[0].name!=='event'||c.params[1].name!=='seat')return 'Name the parameters `event` and `seat`, like the fields.';return true;}},
  {goal:'full',label:'The two-parameter constructor sets `this.event` and `this.seat` from its parameters.',fail:'Assign each field through `this.`.',test:function(m,J){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===2;})[0];if(!c)return false;var e=J.has(c.body,['this','.','event','=','event',';'])>=0,s=J.has(c.body,['this','.','seat','=','seat',';'])>=0;if(!e&&!s){if(J.has(c.body,['event','=','event'])>=0||J.has(c.body,['seat','=','seat'])>=0)return 'Without `this.` the parameter is assigned to itself, as in Activity 1.';return 'Assign each field from the parameter with the same name.';}if(!e)return '`event` is not set from its parameter yet.';if(!s)return '`seat` is not set from its parameter yet.';return true;}},
  {goal:'chain',label:'A constructor `Ticket(String event)` exists.',fail:'Declare the one-parameter constructor.',test:function(m,J){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c)return 'Declare a constructor with one parameter.';if(c.params[0].type!=='String')return 'Its parameter should be a `String`.';return true;}},
  {goal:'chain',label:'The one-parameter constructor calls the first constructor with `this(...)` as its first statement.',fail:'Call the other constructor with `this(...)`.',test:function(m,J){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c)return false;var v=J.vals(c.body);if(J.has(c.body,['this','('])<0)return 'Call the two-parameter constructor with `this( ... )`.';
    if(v[0]!=='this'||v[1]!=='('){var S=J.top(c.body),k=-1;for(var q=0;q<S.length;q++){var w=J.vals(S[q].toks);if(w[0]==='this'&&w[1]==='('){k=q;break;}}
      if(k<0)return 'Make `this(...)` the first statement in the constructor.';
      /* A Java 25 prologue may not read the object being built, but may assign a field that has no initializer; other valid prologues are not checked here */
      var pro=[].concat.apply([],S.slice(0,k).map(function(st){return st.toks;})),pv=J.vals(pro),own=c.params.map(function(x){return x.name;});
      for(var z=0;z<pv.length;z++){var fd=pv[z]==='this'&&pv[z+1]==='.'?J.field(t,pv[z+2]):(pv[z-1]!=='.'&&own.indexOf(pv[z])<0?J.field(t,pv[z]):null),at=pv[z]==='this'?z+3:z+1;
        if(pv[z]==='this'&&!fd)return 'Statements before `this(...)` cannot read fields, call methods or otherwise use the object being built; make `this(...)` the first statement.';
        if(fd&&/^[A-Za-z_$][\w$]*$/.test(pv[z-1]||'')&&pv[z-1]!=='return')return J.limit('a local variable before `this(...)` that shares a field name',c.body[0].p);
        if(fd){if(pv[at]!=='='||fd.init)return 'Statements before `this(...)` cannot read fields, call methods or otherwise use the object being built; they may only initialize a field declared without an initializer, with a simple `=`.';z=at;}}
      return J.limit('statements before `this(...)`. They are not checked here; this task checks a body that starts with `this(...)`',c.body[0].p);}
    if(J.has(c.body,['new','Ticket'])>=0)return '`new Ticket(...)` would build a second object; `this(...)` runs the other constructor on the same one.';return true;}},
  {goal:'chain',label:'The `this(...)` call passes the event, then seat 0.',fail:'Pass two arguments that match the first constructor.',test:function(m,J){var t=J.type(m,'Ticket'),c=t&&t.ctors.filter(function(x){return x.params.length===1;})[0];if(!c)return false;var p=c.params[0].name;if(J.has(c.body,['this','(',p,',','0',')'])>=0)return true;if(J.has(c.body,['this','(','0'])>=0)return 'The order matters: the event comes first, then the seat.';return 'Pass the parameter `'+p+'` and then the seat number 0.';}}]}}
};
