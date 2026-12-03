/* Aliasing in main, wherever it is written, whatever else the checker could not follow (F3d, review r5 COE-R5-CLS-01/02):
   one Book variable assigned to another (`b = a;`, `Book c = a;`) or from a Book field of Shelf, or a Book from a helper of this file that hands back an
   object it did not create on that call (a parameter, a field, `this`, or a local set from one of those). A helper that
   creates the object with new and returns it is not judged here. Returns {msg, copy: a variable copy}, or null. */
function jcAlias(m,J,v){var ID=/^[A-Za-z_$][\w$]*$/,bk={},k;
  for(k=0;k+2<v.length;k++){if(v[k]==='Book'&&v[k-1]!=='.'&&ID.test(v[k+1])&&['=',';',','].indexOf(v[k+2])>=0)bk[v[k+1]]=1;if(v[k]==='var'&&ID.test(v[k+1])&&v[k+2]==='='&&v[k+3]==='new'&&v[k+4]==='Book')bk[v[k+1]]=1;}
  /* follow-up F1: every name of a declarator list (`Book a = new Book(), b = a;`) is a Book variable too */
  Object.keys(jcBooks(v).decl).forEach(function(n){bk[n]=1;});
  var sh=J.type(m,'Shelf'),fb=function(w){var f=sh&&J.field(sh,w);return !!f&&f.type==='Book';};
  for(k=1;k+3<v.length;k++){if(v[k+1]==='='&&(bk[v[k+2]]||fb(v[k+2]))&&[';',')',','].indexOf(v[k+3])>=0&&v[k-1]!=='.'&&(bk[v[k]]||v[k-1]==='var'))return {copy:1,msg:'`'+v[k]+' = '+v[k+2]+';` copies the reference, so `'+v[k]+'` and `'+v[k+2]+'` point to the same object and one title replaces the other. Give each variable its own `new Book()`.'};}
  var ts=m.types;function meth(nm){var r=null;ts.forEach(function(u){u.methods.forEach(function(h){if(!r&&h.name===nm&&h.type==='Book'&&h.body)r=h;});});return r;}
  function stale(h){var hv=J.vals(h.body),ps=h.params.map(function(p){return p.name;});
    function old(n,d){if(n==='this'||ps.indexOf(n)>=0)return true;for(var j=1;j<hv.length;j++){if(hv[j]===n&&hv[j+1]==='='&&(hv[j-1]==='Book'||hv[j-1]==='var')){var e=hv.indexOf(';',j),val=hv.slice(j+2,e);return val.length===1&&d<4?old(val[0],d+1):false;}}return ts.some(function(u){return !!J.field(u,n);});}
    for(var j=0;j<hv.length;j++){if(hv[j]!=='return')continue;var e=hv.indexOf(';',j),ex=hv.slice(j+1,e);if(ex.length===1&&ID.test(ex[0])&&old(ex[0],0))return ex[0];if(ex.length===3&&ex[1]==='.'&&ts.some(function(u){return u.name===ex[0]&&J.field(u,ex[2]);}))return ex.join('');}return null;}
  for(k=0;k+2<v.length;k++){if(v[k]!=='=')continue;var q=k+1;if((v[q]==='Shelf'||v[q]==='Book')&&v[q+1]==='.')q+=2;if(!ID.test(v[q]||'')||v[q+1]!=='(')continue;var h=meth(v[q]),w=h&&stale(h);if(w)return {msg:'`'+h.name+'` hands back an object that already exists (`'+w+'`), not a new one, so two variables can point to the same `Book`. Create each book with `new Book()`.'};}
  return null;}
/* Book objects made with new in main, each bound to its own name (follow-up F1, COE-CLS-02/COS-CLS-02/COE-R5-CLS-03):
   `Book a = new Book();`, `var a = new Book();`, a declarator list `Book a = new Book(), b = new Book();`, a declaration
   given its object later (`Book a; a = new Book();`), and array creation (`Book[] s = { new Book(), new Book() };`, also
   `new Book[] { ... }` or `s[0] = new Book();`). One variable given new twice is still one object. Returns {names: each
   object's reference as tokens (`a`, `s [ 0 ]`), decl: every declared Book name, alias: an array slot given another
   slot's or variable's reference}. */
function jcBooks(v){var ID=/^[A-Za-z_$][\w$]*$/,NUM=/^\d+$/,decl={},arr={},out=[],seen={},alias=null,k,i;
  function add(t){var s=t.join(' ');if(!seen[s]){seen[s]=1;out.push(t);}}
  function isNew(i){return v[i]==='new'&&v[i+1]==='Book'&&v[i+2]==='(';}
  function end(i){var d=0;for(;i<v.length;i++){var t=v[i];if(t==='('||t==='['||t==='{')d++;else if(t===')'||t===']'||t==='}'){if(!d)return i;d--;}else if(!d&&(t===','||t===';'))return i;}return i;}
  function start(i){return [';','{','}'].indexOf(v[i-1])>=0;}
  function elems(s,i){if(v[i]==='new'&&v[i+1]==='Book'&&v[i+2]==='['&&v[i+3]===']')i+=4;if(v[i]!=='{')return;var j=0;i++;while(i<v.length&&v[i]!=='}'){if(isNew(i))add([s,'[',String(j),']']);i=end(i);j++;if(v[i]===',')i++;}}
  for(k=0;k<v.length;k++){
    if(v[k]==='Book'&&v[k-1]!=='.'&&v[k-1]!=='new'&&v[k-1]!=='('&&v[k-1]!==','){
      if(v[k+1]==='['&&v[k+2]===']'&&ID.test(v[k+3]||'')){arr[v[k+3]]=1;decl[v[k+3]]=1;if(v[k+4]==='=')elems(v[k+3],k+5);continue;}
      i=k+1;while(ID.test(v[i]||'')){decl[v[i]]=1;if(v[i+1]==='='){if(isNew(i+2))add([v[i]]);i=end(i+2);}else{i++;}if(v[i]===','&&ID.test(v[i+1]||'')){i++;}else{break;}}
    }else if(v[k]==='var'&&ID.test(v[k+1]||'')&&v[k+2]==='='&&isNew(k+3)){decl[v[k+1]]=1;add([v[k+1]]);}
    else if(ID.test(v[k])&&decl[v[k]]&&v[k+1]==='='&&isNew(k+2)&&start(k))add([v[k]]);
    else if(arr[v[k]]&&v[k+1]==='['&&NUM.test(v[k+2]||'')&&v[k+3]===']'&&v[k+4]==='='&&start(k)){
      if(isNew(k+5))add([v[k],'[',v[k+2],']']);
      else if(!alias&&ID.test(v[k+5]||'')&&(decl[v[k+5]]||arr[v[k+5]])){var r=v.slice(k+5,end(k+5)).join('');alias={msg:'`'+v[k]+'['+v[k+2]+'] = '+r+';` copies a reference, so two slots point to the same object and one title replaces the other. Give each slot its own `new Book()`.'};}}
  }
  return {names:out,decl:decl,alias:alias};}
/* A private field of Book used from another class (follow-up F1, COE-CLS-03): javac rejects it ("title has private access
   in Book"), so it fails whatever else the checker could not follow. Returns the reason, or null. */
function jcPrivate(m,J){var bk=J.type(m,'Book');if(!bk)return null;var pf={},r=null,names={};bk.fields.forEach(function(f){if(f.mods.indexOf('private')>=0)pf[f.name]=1;});m.types.forEach(function(t){names[t.name]=1;});
  m.types.forEach(function(t){if(r||t.name==='Book')return;t.methods.concat(t.ctors||[]).forEach(function(h){if(r||!h.body)return;var w=J.vals(h.body);
    for(var k=1;k+1<w.length;k++){if(w[k]==='.'&&pf[w[k+1]]&&w[k+2]!=='('&&w[k-1]!=='this'&&w[k-1]!=='super'&&!(names[w[k-1]]&&w[k-1]!=='Book')){r='`'+w[k+1]+'` is `private` in `Book`, so `'+t.name+'` cannot use it: javac stops with "'+w[k+1]+' has private access in Book". Leave out `private` for this task; the access-modifiers topic shows how a class keeps a field private and offers methods instead.';break;}}});});
  return r;}
var TOPIC={
acts:['guess','parts','count','book'],
predict:{correct:'b',
 why:{
 a:'That would need one shared counter. Each object has its own <code>count</code>.',
 b:'Each <code>new Counter()</code> makes a separate object with its own <code>count</code> field, and <code>a.add()</code> changes only the object <code>a</code> points to: <code>a</code> was added to twice and <code>b</code> once.',
 c:'<code>add()</code> really changes the field; <code>count</code> starts at 0 and then grows.',
 d:'The calls on <code>a</code> and on <code>b</code> are swapped here.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'cls',label:'Class'},{id:'obj',label:'Object creation'},{id:'ref',label:'Reference variable'}],
  items:[
   {n:'They highlight `class Lamp { ... }` and ask what it declares.',lane:'cls',ok:'This declares the blueprint: the fields and methods every `Lamp` object will have.',w:{obj:'Declaring a class creates no object; `new` does that.',ref:'This declares a class, not a variable that points to an object.'}},
   {n:'They highlight `new Lamp()` in `Lamp desk = new Lamp();`.',lane:'obj',ok:'`new` creates a fresh `Lamp` object with its own `on` field.',w:{cls:'The class already exists; `new` uses it to build an object.',ref:'`new Lamp()` produces an object; a variable can then point to it.'}},
   {n:'They highlight `desk` in `Lamp desk = new Lamp();`.',lane:'ref',ok:'`desk` is a variable that holds a reference: it points to the new object.',w:{cls:'`Lamp` is the class; `desk` is the name of a variable.',obj:'The object is made by `new`; `desk` only points to it.'}},
   {n:'They ask where the lines `boolean on;` and `void toggle()` are written.',lane:'cls',ok:'Fields and methods are written once, in the class; every `Lamp` object then gets its own `on`.',w:{obj:'Writing a field creates nothing yet; each `new Lamp()` later gets its own copy.',ref:'These lines declare a field and a method of the class, not a variable that points to a `Lamp`.'}},
   {n:'They highlight `hall` in `Lamp hall = desk;`.',lane:'ref',ok:'`hall` gets a copy of the reference in `desk`, so both point to the same object.',w:{cls:'`hall` is the name of a variable, not a class.',obj:'There is no `new` here, so no object is created; `hall` points to the existing one.'}},
   {n:'They point at `new Lamp()` inside a loop body.',lane:'obj',ok:'Each time the loop body runs, `new` creates one more object.',w:{cls:'The class is written once; `new` in the loop builds objects from it.',ref:'`new Lamp()` creates an object each time it runs; it is not a variable.'}}],
  done:'The class is written once in code; `new` makes objects while the program runs; reference variables point to those objects. This is the vocabulary reviewers use: "this creates a new object on every call".'}),
 /* main's interview MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'two',expl:{one:'Two `new` expressions run, so there are two objects.',two:'Two `new` expressions make two objects; `c` points to the same object as `a`.',three:'Three variables, but `c = a` copies a reference and creates nothing.',zero:'`new Order()` really creates objects while the program runs.'},mis:{one:'Count the `new` expressions.',three:'A variable is not an object; `c = a` creates nothing.',zero:'Each `new Order()` creates an object.'}},
  r2:{ok:'one',expl:{one:'One `new`, one object; all three variables point to it.',two:'Only one `new` appears.',three:'Three variables, but assignments copy references.',zero:'`new Order()` creates one object.'},mis:{two:'Only one `new` appears.',three:'Assignments between variables copy references, not objects.',zero:'`new Order()` creates an object.'},answer:'`1`: only one `new` runs; `y` and `z` copy the reference that started in `x`.'}}),
 /* main's Book task (Activity 3 there): its six checks, grouped by the three TODOs */
 4:{file:'Shelf.java',cls:'Shelf',goals:['fields','islong','objects'],
  /* isLong is read through its declared names: a returned local, a helper method, a named constant; main through its
     constants and helpers, its locals left as written */
  norm:[{type:'Book',method:'isLong',keep:['title','pages'],reads:[3]},{type:'Shelf',method:'main',locals:false,reads:[4,5]}],
  done:'Your `Book` class declares the data and the behavior once; each `new Book()` in `main` made a separate object with its own `title`.',
  checks:[
  {goal:'fields',label:'`Book` has a `String` field named `title`.',fail:'Add the field inside `class Book`.',test:function(m,J){var t=J.type(m,'Book'),f=J.field(t,'title');if(!t)return 'Keep the class named `Book`.';if(!f)return 'Add a field named `title` inside `class Book`.';if(f.type!=='String')return 'Give `title` the type `String`.';if(f.mods.indexOf('static')>=0)return 'Leave out `static`: each book needs its own `title`.';return true;}},
  {goal:'fields',label:'`Book` has an `int` field named `pages`.',fail:'Add the field inside `class Book`.',test:function(m,J){var f=J.field(J.type(m,'Book'),'pages');if(!f)return 'Add a field named `pages` inside `class Book`.';if(f.type!=='int')return 'Give `pages` the type `int`.';if(f.mods.indexOf('static')>=0)return 'Leave out `static`: each book needs its own page count.';return true;}},
  {goal:'islong',label:'`isLong()` is an instance method that takes no parameters and returns `boolean`.',fail:'Declare the method inside `class Book`.',test:function(m,J){var ms=J.methods(J.type(m,'Book'),'isLong');if(!ms.length)return 'Add a method named `isLong` inside `class Book`.';var x=ms[0];if(x.mods.indexOf('static')>=0)return 'Leave out `static`: `isLong` answers for one book.';if(x.params.length)return '`isLong` takes no parameters; it reads the field.';if(x.type!=='boolean')return 'The return type should be `boolean`.';if(!x.body)return 'Give the method a body in braces.';return true;}},
  {goal:'islong',label:'`isLong()` returns a comparison of `pages` with 300.',fail:'Return the result of comparing `pages` with 300.',test:function(m,J){var r=(function(){var x=J.methods(J.type(m,'Book'),'isLong')[0];if(!x||!x.body)return false;var v=J.vals(x.body);if(v.indexOf('return')<0)return J.sure('The method needs a `return` statement.');if(v.indexOf('pages')<0){if(x.opaque)return J.limit('a helper method with more than one statement. Compare `pages` in `isLong`, or in a helper that is one `return` statement.',x.body[0].p);return J.sure('The answer depends on the `pages` field.');}var END=[';',')','?'],gt=[['pages','>','300'],['pages','>=','301']].some(function(q){var a=J.has(x.body,q);return a>=0&&END.indexOf(v[a+3])>=0;})||J.has(x.body,['300','<','pages'])>=0||J.has(x.body,['301','<=','pages'])>=0;if(!gt)return 'Compare `pages` with 300 so that a book over 300 pages is long and a book of exactly 300 is not.';
    /* The comparison must decide the returned boolean the right way round */
    var GT=[['pages','>','300'],['300','<','pages'],['pages','>=','301'],['301','<=','pages']],inv='This returns `false` for a long book; return `true` when `pages` is over 300.';
    function isGt(ts){return GT.some(function(q){return J.has(ts,q)>=0;});}
    function lit(st){if(!st)return null;if(st.kind==='block'){var k=J.top(st.body);return k.length===1?lit(k[0]):null;}var w=J.vals(st.toks);return w[0]==='return'&&(w[1]==='true'||w[1]==='false')&&w[2]===';'?w[1]:null;}
    var S=J.top(x.body);for(var k=0;k<S.length;k++){var st=S[k],w=J.vals(st.toks);
      if(st.kind==='stmt'&&w[0]==='return'&&isGt(st.toks)){if(w.indexOf('!')>=0)return J.sure(inv);var q=w.indexOf('?');if(q>=0)return (w[q+1]==='true'&&w[q+2]===':'&&w[q+3]==='false')||J.sure(inv);return true;}
      /* A negated test is not evaluated here: it is not supported rather than credited or counted */
      if(st.kind==='if'&&J.vals(st.cond).indexOf('!')>=0)return J.limit('a negated test in `isLong`. Return the comparison itself, the way `isEmpty()` returns `count == 0`.',x.body[0].p);
      if(st.kind==='if'&&isGt(st.cond)){var a=lit(st.then),z=st.els?lit(st.els):lit(S[k+1]);if(a==='true'&&z==='false')return true;if(a==='false'&&z==='true')return J.sure(inv);break;}}
    /* Only the inverted forms above are refused; another valid way to return the answer is not checked here and is not a try */
    return J.limit('this way of returning the answer. Return the comparison itself, the way `isEmpty()` returns `count == 0`.',x.body[0].p);})();/* settled by working isLong out for several page counts, so another correct form passes and a wrong one fails (F3c) */var x=J.methods(J.type(m,'Book'),'isLong')[0];return x&&x.body?J.settle(r,x.body,[0,1,299,300,301,302,1000].map(function(p){return [{fields:{pages:p}},function(o){return o.ret===(p>300);}];}),'This does not return `true` exactly when `pages` is over 300: a book of 301 pages or more is long, and one of 300 or fewer is not.'):r;}},
  {goal:'objects',label:'`main` creates two `Book` objects with `new`, each in its own variable.',fail:'Create the objects in `main`.',test:function(m,J){var mn=J.methods(J.type(m,'Shelf'),'main')[0];if(!mn||!mn.body)return 'Keep the `main` method in `class Shelf`.';var v=J.vals(mn.body),bs=jcBooks(v),al=jcAlias(m,J,v)||bs.alias;/* `Book a = new Book();` or `var a = new Book();` (review r1 COS-CLS-01); a declarator list, a later assignment and array creation (follow-up F1) */var c=bs.names.length,cm=c<2?(c?'The checker looks for a second line of the form `Book name = new Book();` with its own variable.':'The checker looks for lines of the form `Book name = new Book();`, one per book.'):null;/* aliasing fails whatever else is unresolved, with the line-form reason while fewer than two books are made with new (F3d) */if(al)return J.sure(al.copy&&cm||al.msg);return cm||true;}},
  {goal:'objects',label:'Each of those objects gets a different `title`.',fail:'Set the `title` field through each variable.',test:function(m,J){var pv=jcPrivate(m,J);if(pv)return J.sure(pv);var mn=J.methods(J.type(m,'Shelf'),'main')[0];if(!mn||!mn.body)return false;var v=J.vals(mn.body),names=jcBooks(v).names;if(names.length<2)return 'Create the two objects first.';var vals=[];for(var a=0;a<names.length;a++){var nm=names[a].join(''),at=J.has(mn.body,names[a].concat(['.','title','=']));if(at<0)return 'Set the `title` on `'+nm+'` with `'+nm+'.title = ...`';at+=names[a].length-1;var val=v[at+4]||'';/* A double-quoted literal, or a String or var local set from a double-quoted literal, is text */var si=J.has(mn.body,['String',val,'=']),vi=J.has(mn.body,['var',val,'=']);if(!/^"/.test(val)&&!(/^[A-Za-z_$][\w$]*$/.test(val)&&v[at+5]===';'&&((si>=0&&/^"/.test(v[si+3]||''))||(vi>=0&&/^"/.test(v[vi+3]||'')))))return 'A title is text: write it in double quotes, like `"Dune"`, or use a `String` variable.';vals.push(v[at+4]);}var uniq={};vals.forEach(function(x){uniq[x]=1;});if(Object.keys(uniq).length<2)return 'Give the two books different titles.';return true;}}]}}
};
