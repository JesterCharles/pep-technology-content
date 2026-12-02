/* method-references: the guess and each editor's checklist.
   The value checks start from main's (f74decd9, activity 2) and differ as recorded in tools/cases: label replaces
   parse (main's static Integer::parseInt task is the frozen GIFT's keyed answer), size uses Function instead of
   ToIntFunction, unique (a constructor reference with an argument) replaces make (main's ArrayList::new Supplier is
   another GIFT key). Main's four mref structure rules are kept as R.shape rules; print must not reference print, which
   drops the line break (m2l1). Activity 3 is new; its reference item is graded on blank and show (m2l1). */
var TOPIC=(function(){
function decl(R,name){var d=null;R.P.walk(R.program,function(n){if(!d&&n.k==='Local'){n.decls.forEach(function(x){if(x.name===name){d={type:n.type&&n.type.name,init:x.init};}});}});return d;}
function isRef(R,name){var d=decl(R,name);return !!(d&&d.init&&d.init.k==='MRef');}
function callsIn(node,R){var out=[];R.P.walk(node,function(n){if(n.k==='Call'){out.push(n);}});return out;}
function namesIn(node,R){var out=[];R.P.walk(node,function(n){if(n.k==='Name'){out.push(n.name);}});return out;}
/* Why a rule that works is not a reference yet: only a lambda whose body is one call that just passes its parameter on
   gets "only passes t to one method"; a lambda that calls more than one method, or does more, cannot become one as written. */
function refMsg(R,name,tip){var d=decl(R,name),l=d&&d.init;
 if(!l||l.k!=='Lambda'){return C(name)+' works; write it as a method reference.';}
 var p=l.params.length===1?l.params[0].name:null,b=l.body;
 if(b&&b.k==='Block'&&b.body.length===1){b=b.body[0].k==='Return'?b.body[0].value:(b.body[0].k==='Expr'?b.body[0].expr:b);}
 var n=callsIn(b,R).length;
 var one=!!p&&n===1&&b.k==='Call'&&((b.obj&&b.obj.k==='Name'&&b.obj.name===p&&b.args.length===0)||(b.args.length===1&&b.args[0].k==='Name'&&b.args[0].name===p&&namesIn(b.obj,R).indexOf(p)<0));
 if(one){return C(name)+' works, but its lambda only passes '+C(p)+' to one method. Name that method with a reference instead.';}
 if(n>=2){return 'This lambda calls '+(n===2?'two':'more than two')+' methods, so it cannot become one reference as written. '+tip;}
 return C(name)+' works, but its lambda does more than pass '+C(p||'its parameter')+' to one method, so it cannot become a reference as written. '+tip;}
/* m2l2 (nf2-edu-mref-02): hashed forced into a reference (String::startsWith, "#"::startsWith) is told to keep the lambda;
   a reference to the learner's own helper (Tags::isHashed) is a fair way to name it, so it gets no such nudge.
   m2l3 (nf2-l2-edu-mref-01): the interpreter renames the learner's class to Practice, so ownRef accepts both names. */
var KEEP='<code>hashed</code> adds its own value, <code>"#"</code>, so it cannot become a reference: keep the lambda.';
function ownRef(R,name){var d=decl(R,name),q=d&&d.init&&d.init.k==='MRef'&&d.init.qual;return !!(q&&q.k==='Name'&&(q.name==='Practice'||q.name==='Tags'));}
function isLambda(R,name){var d=decl(R,name);return !!(d&&d.init&&d.init.k==='Lambda');}
function all(R,list){var bad=null;list.forEach(function(c){if(bad){return;}var o=R.check(c);if(!o.ok){bad={c:c,o:o};}});return bad;}
function say(bad){return C(bad.c.label)+': '+bad.o.detail+'.';}
var C=function(s){return '<code>'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code>';};
var KIND={static:'a static method reference: a class name, <code>::</code>, then its static method',
 bound:'a bound method reference: the one object the lambda always uses, <code>::</code>, then the method',
 unbound:'an unbound method reference: the type of the lambda\'s parameter, <code>::</code>, then the method',
 constructor:'a constructor reference: the class the lambda creates, then <code>::new</code>'};
function kindMsg(R,name,kind){
 if(isLambda(R,name)){return C(name)+' still does its job, but it is still a lambda. Rewrite it as '+KIND[kind]+'.';}
 if(isRef(R,name)){return C(name)+' is a method reference, but not the kind its TODO names. Make it '+KIND[kind]+'.';}
 return C(name)+' does its job, but write it as '+KIND[kind]+'.';}
return {
guess:{correct:'removed',
 why:{
 removed:'<code>removeIf</code> calls <code>isEmpty</code> on each element in turn, so only the empty string goes, and <code>[db, ui]</code> prints. <code>String::isEmpty</code> does the same as <code>s -&gt; s.isEmpty()</code>.',
 kept:'The reference is not called where it is written, but <code>removeIf</code> calls it for every element, so the empty string is removed.',
 list:'<code>String::isEmpty</code> runs on each element, a <code>String</code>, not on the list. Only the empty string is removed.',
 error:'<code>::</code> names a method without calling it, so it takes no parentheses. <code>removeIf</code> supplies each element when it calls it.'}},
choice:{},
code:{
 2:{file:'Intake.java',cls:'Intake',
  errorTip:function(p){var m=String(p.message),k=/in (Integer|Long|Double) and/.exec(m);if(/reference to toString is ambiguous/.test(m)){var c=k?k[1]:'Integer';return C(c)+' has both a static '+C('toString('+(c==='Integer'?'int':c.toLowerCase())+')')+' and an instance '+C('toString()')+', so Java cannot tell which you mean. Every '+C('String.valueOf')+' is static, so '+C('String::valueOf')+' has no such clash.';}if(/startsWith/.test(m)&&/unbound lookup/.test(m)){return 'startsWith needs a String argument, but a Predicate gives it only the tag.';}return '';},goals:['label','print','size','unique'],
  check:function(R,g){
   var l=all(R,[{label:'label.apply(42)',expr:'label.apply(42)',expect:'"42"',needs:['label']},{label:'label.apply(-7)',expr:'label.apply(-7)',expect:'"-7"',needs:['label']}]);
   var p=all(R,[{label:'print.accept("hi")',do:'print.accept("hi");',stdout:'hi',needs:['print']}]);
   var s=all(R,[{label:'size.apply("db")',expr:'size.apply("db")',expect:'2',needs:['size']},{label:'size.apply("abc")',expr:'size.apply("abc")',expect:'3',needs:['size']}]);
   var u=all(R,[{label:'unique.apply(List.of("ui", "db", "ui"))',expr:'unique.apply(List.of("ui", "db", "ui")).toString()',expect:'"[db, ui]"',needs:['unique']}]);
   var ls=R.shape({kind:'decl',name:'label',mref:'static'}),ps=R.shape({kind:'decl',name:'print',mref:'bound'}),
       ss=R.shape({kind:'decl',name:'size',mref:'unbound'}),us=R.shape({kind:'decl',name:'unique',mref:'constructor'});
   var pd=decl(R,'print'),noLine=!!(pd&&pd.init&&pd.init.k==='MRef'&&pd.init.name==='print');
   g.label=!l&&ls?1:0;g.print=!p&&ps&&!noLine?1:0;g.size=!s&&ss?1:0;g.unique=!u&&us?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(l){return say(l)+' It should turn a number into its text, as '+C('String.valueOf')+' does.';}
   if(!ls){return kindMsg(R,'label','static');}
   if(p){return say(p)+' It should print the text it is given, on its own line.';}
   if(noLine){return C('print')+' references '+C('print')+', which does not end the line, so the three lines run together. The lambda called '+C('println')+': reference that.';}
   if(!ps){return kindMsg(R,'print','bound');}
   if(s){return say(s)+' It should give the length of the text.';}
   if(!ss){return kindMsg(R,'size','unbound');}
   if(u){return say(u)+' It should keep one copy of each tag, sorted, as a '+C('TreeSet')+' does.';}
   if(!us){return kindMsg(R,'unique','constructor');}
   return 'All four are method references now, one of each kind, and each does the same job as its lambda.';}},
 3:{file:'Tags.java',cls:'Tags',
  errorTip:function(p,src){var m=String(p.message),k=/in (Integer|Long|Double) and/.exec(m);if(/reference to toString is ambiguous/.test(m)){var c=k?k[1]:'Integer';return C(c)+' has both a static '+C('toString('+(c==='Integer'?'int':c.toLowerCase())+')')+' and an instance '+C('toString()')+', so Java cannot tell which you mean. Every '+C('String.valueOf')+' is static, so '+C('String::valueOf')+' has no such clash.';}if(/startsWith/.test(m)&&/unbound lookup/.test(m)){return C('startsWith')+' needs a '+C('String')+' argument, but a '+C('Predicate')+' gives it only the tag.'+(/\bhashed\s*=[^;]*::\s*startsWith\b/.test(String(src||''))?' '+KEEP:'');}return '';},goals:['refs','blank','hashed','show'],
  check:function(R,g){var L=R.out;
   var b=all(R,[{label:'blank.test(" ")',expr:'blank.test(" ")',expect:'true',needs:['blank']},{label:'blank.test("")',expr:'blank.test("")',expect:'true',needs:['blank']},{label:'blank.test("db")',expr:'blank.test("db")',expect:'false',needs:['blank']}]);
   var h=all(R,[{label:'hashed.test("#ui")',expr:'hashed.test("#ui")',expect:'true',needs:['hashed']},{label:'hashed.test("db")',expr:'hashed.test("db")',expect:'false',needs:['hashed']},{label:'hashed.test("a#b")',expr:'hashed.test("a#b")',expect:'false',needs:['hashed']}]);
   var s=all(R,[{label:'show.accept("ok")',do:'show.accept("ok");',stdout:'ok',needs:['show']}]);
   var bRef=isRef(R,'blank'),sRef=isRef(R,'show'),printed=L.join('\n')==='db\napi';
   g.blank=!b?1:0;g.hashed=!h?1:0;g.show=!s&&printed?1:0;g.refs=bRef&&sRef?1:0;
   if(R.threw){return 'It stopped with '+C(R.threw.cls)+'.';}
   if(b){return say(b)+' It should be true for an empty or all-space tag, and false for one with text.';}
   if(h){return say(h)+' It should be true only when the tag starts with '+C('#')+'.'+(ownRef(R,'hashed')?'':isRef(R,'hashed')?' '+KEEP:'');}
   if(s){return say(s)+' It should print the tag it is given, on its own line.';}
   if(!printed){return 'It prints '+C(L.join(' / ')||'nothing')+'. It should print '+C('db')+', then '+C('api')+': keep the three lines that use the rules.';}
   if(!bRef){return refMsg(R,'blank','String has one method that tests for an empty or all-space tag: reference that.');}
   if(!sRef){return refMsg(R,'show','One method prints a tag on its own line: reference that.');}
   if(isLambda(R,'hashed')){return 'Two rules became references, and '+C('hashed')+' stays a lambda because it adds its own value, '+C('"#"')+'.';}
   return 'All three rules work, and '+C('blank')+' and '+C('show')+' are references.';}}
}};
})();
