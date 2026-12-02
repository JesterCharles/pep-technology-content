/* generics: the guess, two choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   The Crate and middle checker below is carried over verbatim from the page before the re-author (main f74decd9), so its E7 verdicts are unchanged.
   Port note: every deliberate change sits in the runner wrapper at the end of this file (code[4].runner), never in the checker body:
   1. Line mapping (nf-edu-gen-07, nf-sme-gen-03): the checker numbers main's problems for main's old 4-line excerpt; the wrapper
      maps them to the 9-line excerpt on the page by the message: old line 1 -> 1 (type-argument count), 2 (fill) or 3 (take);
      old line 2 -> 5 (fill) or 6 (take); old line 3 -> 7 (the Integer call) or 8 (the String call).
   2. File labels (nf-sme-gen-09, CC8): Crate, middle and main share one compact source file, Main.java. Problems in the
      editor's code carry no file, so they keep the editor's line and Problems moves the caret there; main's problems carry
      the label 'main excerpt' and Problems only focuses the editor.
   3. Marked string edits: the 'Main.java: ' prefix is dropped; 'the fixed Main', 'Main writes' and 'Main supplies' read as
      `main`; the wildcard limit reads 'Wildcards are valid here, but this practice editor checks List<T> only' (nf-edu-gen-12).
   4. Wildcard line (nf-l1-sme-gen-02): the checker reports its wildcard limit at line 1; the wrapper moves it to the first source
      line where its own test (? extends / ? super) matches, so Problems selects that line. Only the line changes.
   Verdicts are unchanged (tools/e7-ported.mjs generics 4). Known limit (nf-sme-gen-06, reject-with-evidence): a final field
   (private final T item;) passes here, though javac rejects the assignment in fill. */
/* tokenizer shared by the bounded checkers: identifiers, numbers, strings, two-char operators, single symbols; line numbers kept */
function edLex(src){var t=[],re=/[ \t\r]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|==|!=|<=|>=|&&|\|\||\+\+|\+=|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}

/* Generics practice editor: a bounded checker for one class Crate and one method middle, then the fixed Main below it.
   It accepts only these two declarations with the given bodies; only the types and type parameters may change. */
var GEN_STARTER='// Make Crate and middle generic, so Main compiles with no casts.\nclass Crate {\n    private Object item;\n    void fill(Object item) { this.item = item; }\n    Object take() { return item; }\n}\n\nstatic Object middle(List<Object> list) {\n    return list.get(list.size() / 2);\n}';
var GEN_TARGET='ana 7 5 y';
function genUnsafeCastMiss(src){
  var s=String(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim(),c=s.match(/^class Crate\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*\{\s*private Object item\s*;\s*void fill\s*\(\s*Object item\s*\)\s*\{\s*this\s*\.\s*item\s*=\s*item\s*;\s*\}\s*([A-Za-z_$][\w$]*) take\s*\(\s*\)\s*\{\s*return\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*item\s*;\s*\}\s*\}\s*static\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*([A-Za-z_$][\w$]*) middle\s*\(\s*List list\s*\)\s*\{\s*return\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*list\s*\.\s*get\s*\(\s*list\s*\.\s*size\s*\(\s*\)\s*\/\s*2\s*\)\s*;\s*\}$/);
  return !!(c&&c[1]===c[2]&&c[2]===c[3]&&c[4]===c[5]&&c[5]===c[6]);}
function genCheck(src){
  if(genUnsafeCastMiss(src))return {problems:[],status:'Ran with unchecked warnings, but the generic relationships do not meet the task',output:GEN_TARGET,ok:false,
    msg:[{c:'verdict no',s:'Not yet: this source compiles with unchecked warnings, but Object storage, a raw List and casts bypass the type relationships the task asks you to declare.'},{s:'Keep the given bodies. Use each declaration’s type parameter consistently in its field, parameter, return type and List element type.'}]};
  var Tk=edLex(src),i=0,probs=[],decl={cls:null,mid:null};
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?Tk[i].line:(Tk.length?Tk[Tk.length-1].line:1);}
  function Lim(msg){var e=new Error(msg);e.limit=true;e.line=ln();return e;}
  function Err(msg){var e=new Error(msg);e.line=ln();return e;}
  function eat(v){if(pk()===v){i++;return;}throw Lim("expected '"+v+"'");}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw Lim('expected an identifier');i++;return v;}
  function tparams(){if(pk()!=='<')return [];i++;var ps=[ident()];while(pk()===','){i++;ps.push(ident());}eat('>');return ps;}
  function type(){var line=ln(),n=ident();if(pk()==='<')throw Lim('a parameterized type here is outside this practice: use a type parameter, Object, String or Integer');return {n:n,line:line};}
  function mods(allowed){while(allowed.indexOf(pk())>=0)i++;}
  function body(words){var line=ln();for(var k=0;k<words.length;k++){if(pk()!==words[k])throw Lim('keep this method body exactly as given; change only the types');i++;}return line;}
  try{
    if(/\?\s*(?:extends|super)\b/.test(src))throw Lim('wildcard bounds are legal Java but are not supported in this practice editor');
    while(i<Tk.length){
      mods(['public','final','abstract']);
      if(pk()==='class'){i++;if(ident()!=='Crate')throw Lim('declare the class Crate');if(decl.cls)throw Lim('declare Crate once');
        var c={line:Tk[i-1].line,ps:tparams()};eat('{');
        while(pk()!=='}'&&i<Tk.length){mods(['private','public','final']);
          if(pk()==='void'){i++;if(ident()!=='fill')throw Lim('the class has fill and take only');eat('(');c.fillT=type();if(ident()!=='item')throw Lim("keep the parameter name item");eat(')');body(['{','this','.','item','=','item',';','}']);}
          else{var t=type();var name=ident();
            if(name==='item'){c.fieldT=t;eat(';');}
            else if(name==='take'){c.takeT=t;eat('(');eat(')');body(['{','return','item',';','}']);}
            else throw Lim('the class has one field item and the methods fill and take');}}
        eat('}');
        if(!c.fieldT||!c.fillT||!c.takeT)throw Lim('keep the field item and both methods fill and take');
        decl.cls=c;continue;}
      if(pk()==='static'){i++;mods(['public','final']);if(decl.mid)throw Lim('declare middle once');
        var m={line:ln(),ps:tparams()};m.retT=type();if(ident()!=='middle')throw Lim('declare the method middle');eat('(');
        if(pk()!=='List')throw Lim('keep the parameter type List<...>');i++;eat('<');m.elT=type();eat('>');if(ident()!=='list')throw Lim('keep the parameter name list');eat(')');
        body(['{','return','list','.','get','(','list','.','size','(',')','/','2',')',';','}']);decl.mid=m;continue;}
      throw Lim('only the class Crate and the static method middle belong here');}
    if(!decl.cls)throw Lim('declare the class Crate');if(!decl.mid)throw Lim('declare the static method middle');
  }catch(e){if(!(e instanceof Error))throw e;
    if(!e.limit)return {problems:[{kind:'error',file:'Crate.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};
    return {problems:[{kind:'limit',file:'Crate.java',line:e.line,msg:'not supported in this practice editor: '+e.message}],status:'1 problem: outside what this practice editor checks',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded subset. Read the Not supported problem under the editor.'}]};}
  var c=decl.cls,m=decl.mid,KNOWN=['Object','String','Integer'];
  function resolve(t,ps,file){if(ps.indexOf(t.n)>=0)return {v:t.n};if(KNOWN.indexOf(t.n)>=0)return {c:t.n};
    probs.push({kind:'error',file:file,line:t.line,msg:'error: cannot find symbol: class '+t.n});return null;}
  function tn(x){return x.v||x.c;}
  function assignable(from,to){if(!from||!to)return true;if(to.c==='Object')return true;return tn(from)===tn(to)&&!!from.v===!!to.v;}
  if(c.ps.length>1)probs.push({kind:'error',file:'Main.java',line:1,msg:'error: wrong number of type arguments; required '+c.ps.length});
  var fT=resolve(c.fieldT,c.ps,'Crate.java'),pT=resolve(c.fillT,c.ps,'Crate.java'),tT=resolve(c.takeT,c.ps,'Crate.java');
  if(pT&&fT&&!assignable(pT,fT))probs.push({kind:'error',file:'Crate.java',line:c.fillT.line,msg:'error: incompatible types: '+tn(pT)+' cannot be converted to '+tn(fT)});
  if(fT&&tT&&!assignable(fT,tT))probs.push({kind:'error',file:'Crate.java',line:c.takeT.line,msg:'error: incompatible types: '+tn(fT)+' cannot be converted to '+tn(tT)});
  var rT=resolve(m.retT,m.ps,'Crate.java'),eT=resolve(m.elT,m.ps,'Crate.java');
  if(m.ps.length>1)probs.push({kind:'error',file:'Crate.java',line:m.line,msg:'error: middle needs one type parameter here'});
  if(eT&&rT&&!assignable(eT,rT))probs.push({kind:'error',file:'Crate.java',line:m.retT.line,msg:'error: incompatible types: '+tn(eT)+' cannot be converted to '+tn(rT)});
  var crateDeclErrs=probs.length;
  /* Main.java: two Crates, two calls of middle, no casts */
  function sub(t,arg){return t&&t.v?{c:arg}:t;}
  if(c.ps.length===0)probs.push({kind:'error',file:'Main.java',line:1,msg:'error: type Crate does not take parameters'});
  else if(c.ps.length===1)[['String','"ana"',1],['Integer','7',2]].forEach(function(u){var a=u[0],pt=sub(pT,a),rt=sub(tT,a);
      if(pt&&pt.c!=='Object'&&pt.c!==a)probs.push({kind:'error',file:'Main.java',line:u[2],msg:'error: incompatible types: '+(a==='Integer'?'int':'String')+' cannot be converted to '+pt.c});
      if(rt&&rt.c!==a)probs.push({kind:'error',file:'Main.java',line:u[2],msg:'error: incompatible types: '+rt.c+' cannot be converted to '+a});});
  [['Integer',3],['String',3]].forEach(function(u){var a=u[0];
    /* the list argument: a type variable is inferred, List<Object> is target-typed, any other element type must match */
    if(eT&&!eT.v&&eT.c!=='Object'&&eT.c!==a)probs.push({kind:'error',file:'Main.java',line:u[1],msg:'error: incompatible types: List<'+a+'> cannot be converted to List<'+eT.c+'>'});
    /* the result: a type variable is inferred from the argument or, if absent there, from the assignment target */
    else if(rT&&!rT.v&&rT.c!==a)probs.push({kind:'error',file:'Main.java',line:u[1],msg:'error: incompatible types: '+rT.c+' cannot be converted to '+a});});
  var seen={},list=probs.filter(function(p){var k=p.file+p.line+p.msg;if(seen[k])return false;seen[k]=true;return true;});
  if(list.length){
    var genericClass=c.ps.length===1,genericMethod=m.ps.length===1&&eT&&eT.v&&rT&&rT.v===eT.v;
    var why=!genericClass?'Main writes `Crate<String>` and `Crate<Integer>`, so Crate must declare one type parameter after its name.':
      crateDeclErrs?'Inside Crate and middle, every type that holds the item must be the type parameter, or the compiler cannot match them.':
      !genericMethod?'`middle` is called with a list of `Integer` and a list of `String`; only a method that declares its own type parameter before the return type fits both.':
      'Every `T` in Crate must stand for the type argument Main supplies.';
    return {problems:list,status:list.length+(list.length>1?' compiler diagnostics':' compiler diagnostic')+': not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the fixed Main would not compile with these type declarations.'},{s:why}]};}
  return {problems:[],status:'Compiled and ran: output matches the target',output:GEN_TARGET,ok:true,
    msg:[{c:'verdict info',s:'Compiled with no casts and printed `'+GEN_TARGET+'`.'}],done:'One generic class served two type arguments, and one generic method served two element types.'};}

var TOPIC=(function(){
function norm(src){return String(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ');}
/* Checklist ticks only: read the declarations' shape. The checker above decides pass, miss and settling. */
function clsOk(src){var m=/class Crate\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*\{\s*(?:private\s+)?([A-Za-z_$][\w$]*)\s+item\s*;\s*void fill\s*\(\s*([A-Za-z_$][\w$]*)\s+item\s*\)\s*\{\s*this\s*\.\s*item\s*=\s*item\s*;\s*\}\s*([A-Za-z_$][\w$]*)\s+take\s*\(\s*\)\s*\{\s*return\s+item\s*;\s*\}\s*\}/.exec(norm(src));
  return !!(m&&m[1]===m[2]&&m[1]===m[3]&&m[1]===m[4]);}
function midOk(src){var m=/static\s*(?:(?:public|final)\s+)*<\s*([A-Za-z_$][\w$]*)\s*>\s*([A-Za-z_$][\w$]*)\s+middle\s*\(\s*List\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*list\s*\)\s*\{\s*return\s+list\s*\.\s*get\s*\(/.exec(norm(src));
  return !!(m&&m[1]===m[2]&&m[1]===m[3]);}
/* main's old 4-line excerpt -> the page's 9-line excerpt (port note, item 1) */
function mainLine(old,msg){var m=String(msg);
  if(old===1){return /does not take parameters|wrong number of type arguments/.test(m)?1:/to String$/.test(m)?3:2;}
  if(old===2){return /to Integer$/.test(m)?6:5;}
  if(old===3){return /List<Integer> cannot|to Integer$/.test(m)?7:8;}
  return old;}
return {
guess:{correct:'kiwi',
 why:{
 kiwi:'The type arguments say every value is an <code>Integer</code>. <code>"ten"</code> is a <code>String</code>, so <code>javac</code> rejects this <code>put</code> with an "incompatible types" error, before anything runs.',
 diamond:'The diamond <code>&lt;&gt;</code> takes its type arguments from the declared type, so this line compiles.',
 fig:'<code>4</code> fits: the map holds <code>Integer</code> values, and Java stores the whole number <code>4</code> as one.',
 plum:'Asking for a key the map does not hold compiles: <code>get</code> returns <code>null</code> when it runs.'}},
choice:{
 2:{correct:'second',
  why:{
  second:'Element 1 is the <code>String</code> <code>"4"</code>. Reading it into <code>int second</code> treats it as an <code>Integer</code>, so this line throws <code>ClassCastException</code>: the wrong element got in unchecked and fails only when it is read.',
  add:'A raw list stores any object: nothing checks <code>"4"</code> when it is added.',
  assign:'Assigning a raw list to a <code>List&lt;Integer&gt;</code> variable is an unchecked conversion: <code>javac</code> notes it, and nothing is checked when it runs.',
  first:'Element 0 is <code>3</code>, an <code>Integer</code>, so this read works.'},
  nudge:{add:'A raw list checks nothing when an element goes in. When does the wrong element finally cause trouble?',assign:'Nothing is checked when that line runs. What does each read expect, and what does it get?',first:'Element 0 is <code>3</code>. Which element is the wrong one, and which line reads it?'}},
 3:{correct:'super',
  why:{
  super:'<code>fillBlanks</code> only puts <code>String</code> values in, so any list that can hold a <code>String</code> works: <code>List&lt;? super String&gt;</code> accepts both <code>List&lt;String&gt;</code> and <code>List&lt;Object&gt;</code>.',
  exact:'<code>List&lt;String&gt;</code> works for the first caller, but a <code>List&lt;Object&gt;</code> is not a <code>List&lt;String&gt;</code>, so the second caller does not compile.',
  extends:'With <code>? extends String</code> the method could read elements but could not add a <code>String</code> to the list.',
  object:'<code>List&lt;Object&gt;</code> rejects a <code>List&lt;String&gt;</code> argument: a list of a subtype is not a list of its supertype.'},
  nudge:{exact:'Which of the two callers would that reject?',extends:'This method puts values into the list. Which wildcard is for a list you write into?',object:'Can a <code>List&lt;String&gt;</code> be passed where a <code>List&lt;Object&gt;</code> is expected?'}}},
code:{
 4:{file:'Main.java',cls:'Main',goals:['cls','mid'],limit:2,
  /* Runner wrapper: the port note at the top lists each change. Verdicts come from genCheck unchanged. */
  runner:function(src){var r=genCheck(src);
   if(r.problems){r.problems=r.problems.map(function(p){var msg=p.msg,line=p.line;
     /* string edit (nf-edu-gen-12): one clause for the wildcard limit;
        line (nf-l1-sme-gen-02): the first source line where the checker's own wildcard test matches */
     if(p.kind==='limit'&&/wildcard bounds are legal Java/.test(msg)){msg='not supported in this practice editor: Wildcards are valid here, but this practice editor checks List<T> only';
       var w=/\?\s*(?:extends|super)\b/.exec(src);if(w){line=src.slice(0,w.index).split('\n').length;}}
     if(p.file==='Main.java'){return {kind:p.kind,line:mainLine(p.line,msg),file:'main excerpt',msg:msg};}
     return {kind:p.kind,line:line,msg:msg};});}
   /* string edits (nf-sme-gen-09): main is a method in the same file, not a class Main */
   if(r.msg){r.msg=r.msg.map(function(m){return {c:m.c,s:String(m.s).replace('the fixed Main would not compile','`main` would not compile').replace(/^Main writes /,'`main` writes ').replace('type argument Main supplies','type argument `main` supplies')};});}
   return r;},
  goalsFrom:function(r,g,src){g.cls=clsOk(src)?1:0;g.mid=midOk(src)?1:0;}}}
};
})();
