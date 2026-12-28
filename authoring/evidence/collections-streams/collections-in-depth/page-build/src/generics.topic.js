/* generics: the guess, two choice checks, and the Activity 4 editor.
   ATTEMPT RULE (user decision 2026-12-02): the editor limit is 2, not main's 3. This editor is the final activity, so no next activity opens; after two failed checks the task stays open, never settled, with no credit and no solution shown, until a run passes.
   The Crate and middle checker below is carried over from the page before the re-author (main f74decd9). Item 5 lists the changes to its body.
   Port note: the other deliberate changes sit in the runner wrapper at the end of this file (code[4].runner):
   1. Line mapping (nf-edu-gen-07, nf-sme-gen-03): the checker numbers main's problems for main's old 4-line excerpt; the wrapper
      maps them to the 9-line excerpt on the page by the message: old line 1 -> 1 (type-argument count), 2 (fill) or 3 (take);
      old line 2 -> 5 (fill) or 6 (take); old line 3 -> 7 (the Integer call) or 8 (the String call).
   2. File labels (nf-sme-gen-09, CC8): Crate, middle and main share one compact source file, Main.java. Problems in the
      editor's code carry no file, so they keep the editor's line and Problems moves the caret there; main's problems carry
      the label 'main excerpt' and Problems only focuses the editor.
   3. Marked string edits: the 'Main.java: ' prefix is dropped; 'the fixed Main', 'Main writes' and 'Main supplies' read as
      `main`.
   4. Wildcard line (nf-l1-sme-gen-02): the wildcard limit is reported on the wildcard's own line, by the checker itself.
   5. B4 (e2e findings): a missing ; or closing bracket is an error in javac's words; final parameters, more modifiers, two type
      parameters on middle and an unbounded or extends wildcard in middle are read; an abstract Crate is refused. Method bodies
      still have to stay as given. Known limit (nf-sme-gen-06, reject-with-evidence): a final field
   (private final T item;) passes here, though javac rejects the assignment in fill. */
/* tokenizer shared by the bounded checkers: identifiers, numbers, strings, two-char operators, single symbols; line numbers kept */
function edLex(src){var t=[],re=/[ \t\r]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|==|!=|<=|>=|&&|\|\||\+\+|\+=|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}
/* Unbalanced brackets are an error in any Java, also around a form the reader does not know. Returns {line,msg} or null. */
function edBrackets(T){var st=[],k,v,top;
  for(k=0;k<T.length;k++){v=T[k].v;top=st.length?st[st.length-1]:null;
    if(v==='('||v==='{')st.push({v:v,free:v==='('&&k>0&&/^(for|try)$/.test(T[k-1].v)});
    else if(top&&top.v==='('&&(v==='}'||v===';'&&!top.free))return {line:T[k-1].line,msg:"')' expected"};
    else if(v===')'){if(!top||top.v!=='(')return {line:T[k].line,msg:'illegal start of expression'};st.pop();}
    else if(v==='}'){if(!top)return {line:T[k].line,msg:'class, interface, enum, or record expected: this } has no opening {'};st.pop();}}
  return st.length?{line:T[T.length-1].line,msg:'reached end of file while parsing: a closing } or ) is missing'}:null;}

/* Generics practice editor: a bounded checker for one class Crate and one method middle, then the fixed Main below it.
   It accepts only these two declarations with the given bodies; only the types and type parameters may change.
   A missing ; or closing bracket is an error in javac's words; a legal form outside these shapes stays "not supported". */
var GEN_STARTER='// Make Crate and middle generic, so Main compiles with no casts.\nclass Crate {\n    private Object item;\n    void fill(Object item) { this.item = item; }\n    Object take() { return item; }\n}\n\nstatic Object middle(List<Object> list) {\n    return list.get(list.size() / 2);\n}';
var GEN_TARGET='ana 7 5 y';
function genUnsafeCastMiss(src){
  var s=String(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim(),c=s.match(/^class Crate\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*\{\s*private Object item\s*;\s*void fill\s*\(\s*Object item\s*\)\s*\{\s*this\s*\.\s*item\s*=\s*item\s*;\s*\}\s*([A-Za-z_$][\w$]*) take\s*\(\s*\)\s*\{\s*return\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*item\s*;\s*\}\s*\}\s*static\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*([A-Za-z_$][\w$]*) middle\s*\(\s*List list\s*\)\s*\{\s*return\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*list\s*\.\s*get\s*\(\s*list\s*\.\s*size\s*\(\s*\)\s*\/\s*2\s*\)\s*;\s*\}$/);
  return !!(c&&c[1]===c[2]&&c[2]===c[3]&&c[4]===c[5]&&c[5]===c[6]);}
function genCheck(src){
  if(genUnsafeCastMiss(src))return {problems:[],status:'Ran with unchecked warnings, but the generic relationships do not meet the task',output:GEN_TARGET,ok:false,
    msg:[{c:'verdict no',s:'Not yet: this source compiles with unchecked warnings, but Object storage, a raw List and casts bypass the type relationships the task asks you to declare.'},{s:'Keep the given bodies. Use each declaration’s type parameter consistently in its field, parameter, return type and List element type.'}]};
  var Tk=edLex(src),i=0,probs=[],decl={cls:null,mid:null},wild=[],ACCESS=['public','protected','private'],GIVEN='keep this method body exactly as given; change only the types';
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?Tk[i].line:(Tk.length?Tk[Tk.length-1].line:1);}
  function Lim(msg){var e=new Error(msg);e.limit=true;e.line=ln();return e;}
  function Err(msg,line){var e=new Error(msg);e.line=line||ln();return e;}
  /* a <...> in the wrong place, the typical slip here: an error in javac's words, with where it belongs */
  function Misplaced(msg){var e=Err(msg);e.hint='A class declares its type parameter right after its name. A method declares its own right before its return type.';return e;}
  function lastLn(){return Tk.length?Tk[Tk.length-1].line:1;}
  /* eat: the absence of v is an error only where no Java could go on with the token that stands there */
  function eat(v,words,lim){var n=pk();if(n===v){i++;return;}
    if(n==='')throw Err('reached end of file while parsing',lastLn());
    if(/^[\w$"'@{}]/.test(n)&&!/^(instanceof|extends|super|implements|permits|throws)$/.test(n)&&v!=='('||v===')'&&n===';'||v===';'&&n===')')throw Err(words||(v==='>'?'> expected':"'"+v+"' expected"),Tk[i-1]?Tk[i-1].line:1);
    throw Lim(lim||'this shape is not one of the given declarations');}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw Lim('expected an identifier');i++;return v;}
  function tparams(){if(pk()!=='<')return [];i++;var ps=[ident()];while(pk()===','){i++;if(ps.indexOf(pk())>=0)throw Err('type variable '+pk()+' is already defined');ps.push(ident());}eat('>');return ps;}
  function type(){var line=ln(),n=ident();if(pk()==='<')throw Lim('a parameterized type here is outside this practice: use a type parameter, Object, String or Integer');return {n:n,line:line};}
  function mods(allowed){var had=[],v;while(allowed.indexOf(v=pk())>=0){if(had.indexOf(v)>=0)throw Err('repeated modifier');
      var other=ACCESS.indexOf(v)<0?null:had.filter(function(x){return ACCESS.indexOf(x)>=0;})[0];if(other)throw Err('illegal combination of modifiers: '+other+' and '+v);had.push(v);i++;}return had;}
  /* middle's List<...>: a type, or ? or ? extends a type (reading an element then gives that type) */
  function elType(){if(pk()!=='?')return type();var line=ln();if(pk(1)==='super')throw Lim('');wild.push(i);i++;if(pk()!=='extends')return {n:'Object',line:line,wild:'?'};i++;var t=type();t.wild='? extends '+t.n;return t;}
  function body(words){var line=ln();for(var k=0;k<words.length;k++){if(pk()!==words[k]){var w=words[k],n=pk(),at=i;
        if(w==='{'||n===''||w===';'||w===')'&&(n===';'||n==='}'))eat(w,w==='{'?"'{' or ';' expected":w===')'?"')' or ',' expected":0,GIVEN);
        /* a method that starts here: the brace that should close this one is missing */
        if(w==='}'){var hint=': check for a missing } above this line';if(ACCESS.indexOf(n)>=0||n==='void'||n==='static')throw Err('illegal start of expression'+hint);
          if(n==='final')at++;if(/^\w+$/.test(n)&&Tk[at+2]&&Tk[at+2].v==='('&&/^\w+$/.test(Tk[at+1].v))throw Err("';' expected"+hint,Tk[at+1].line);}
        throw Lim(GIVEN);}i++;}return line;}
  try{
    while(i<Tk.length){
      if(pk()===';'){i++;continue;}
      var hm=mods(['public','protected','private','final','abstract','static']);
      if(pk()==='class'){i++;if(pk()==='<')throw Misplaced('<identifier> expected');if(ident()!=='Crate')throw Lim('declare the class Crate');if(decl.cls)throw Err('class Crate is already defined');
        var c={line:Tk[i-1].line,ps:tparams(),abs:hm.indexOf('abstract')>=0};if(c.abs&&hm.indexOf('final')>=0)throw Err('illegal combination of modifiers: abstract and final');eat('{');
        while(pk()!=='}'&&i<Tk.length){if(pk()===';'){i++;continue;}mods(['private','protected','public','final']);
          if(pk()==='void'){i++;if(ident()!=='fill')throw Lim('the class has fill and take only');if(c.fillT)throw Lim('declare fill once');eat('(');mods(['final']);c.fillT=type();if(ident()!=='item')throw Lim("keep the parameter name item");eat(')',"',', ')', or '[' expected");body(['{','this','.','item','=','item',';','}']);}
          else{var t=type();var name=ident();
            if(name==='item'&&pk()!=='('){if(c.fieldT)throw Err('variable item is already defined in class Crate',Tk[i-1].line);c.fieldT=t;eat(';');}
            else if(name==='take'){if(c.takeT)throw Lim('declare take once');c.takeT=t;eat('(');if(/^\w/.test(pk()))throw Lim('take has no parameters');eat(')');body(['{','return','item',';','}']);}
            else throw Lim('the class has one field item and the methods fill and take');}}
        eat('}');
        if(!c.fieldT||!c.fillT||!c.takeT)throw Lim('keep the field item and both methods fill and take');
        decl.cls=c;continue;}
      if(hm.indexOf('static')>=0){if(hm.indexOf('abstract')>=0)throw Err('illegal combination of modifiers: abstract and static');if(decl.mid)throw Lim('declare middle once');
        var m={line:ln(),ps:tparams()};if(/^\w+$/.test(pk())&&pk(1)==='<'&&pk(2)===pk()&&pk(3)==='>'&&m.ps.indexOf(pk())<0)throw Misplaced('cannot find symbol: class '+pk());m.retT=type();if(ident()!=='middle')throw Lim('declare the method middle');if(pk()==='<')throw Misplaced("';' expected");eat('(');mods(['final']);
        if(pk()==='java'&&pk(1)==='.'&&pk(2)==='util'&&pk(3)==='.')i+=4;
        if(pk()!=='List')throw Lim('keep the parameter type List<...>');i++;if(pk()!=='<')throw Lim('keep the parameter type List<...>');i++;m.elT=elType();eat('>',"> or ',' expected");if(ident()!=='list')throw Lim('keep the parameter name list');eat(')',"',', ')', or '[' expected");
        body(['{','return','list','.','get','(','list','.','size','(',')','/','2',')',';','}']);decl.mid=m;continue;}
      if(pk()==='<'){for(var z=1;pk(z)&&!/^[>{(;]$/.test(pk(z));)z++;if(pk(z)==='>'&&/^(static|class|public|protected|private|final|abstract)$/.test(pk(z+1)))throw Misplaced('illegal start of type');}
      throw Lim('only the class Crate and the static method middle belong here');}
    if(!decl.cls)throw Lim('declare the class Crate');if(!decl.mid)throw Lim('declare the static method middle');
  }catch(e){if(!(e instanceof Error)||e.line===undefined)throw e;
    if(e.limit){var br=edBrackets(Tk),q=Tk.map(function(t,k){return t.v==='?'&&wild.indexOf(k)<0?t:null;}).filter(Boolean)[0];
      if(br)e=Err(br.msg,br.line);else if(q){e=Lim('wildcards are valid Java, but this practice editor does not check this one');e.line=q.line;}}
    if(!e.limit)return {problems:[{kind:'error',file:'Crate.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}].concat(e.hint?[{s:e.hint}]:[])};
    return {problems:[{kind:'limit',file:'Crate.java',line:e.line,msg:'not supported in this practice editor: '+e.message}],status:'1 problem: outside what this practice editor checks',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded subset. Read the Not supported problem under the editor.'}]};}
  var c=decl.cls,m=decl.mid,KNOWN=['Object','String','Integer'];
  function resolve(t,ps,file){if(ps.indexOf(t.n)>=0)return {v:t.n};if(KNOWN.indexOf(t.n)>=0)return {c:t.n};
    probs.push({kind:'error',file:file,line:t.line,msg:'error: cannot find symbol: class '+t.n});return null;}
  function tn(x){return x.v||x.c;}
  function el(t,r){return t.wild?'capture of '+t.wild:tn(r);}
  function assignable(from,to){if(!from||!to)return true;if(to.c==='Object')return true;return tn(from)===tn(to)&&!!from.v===!!to.v;}
  if(c.abs)probs.push({kind:'error',file:'Main.java',line:1,msg:'error: Crate is abstract; cannot be instantiated'});
  if(c.ps.length>1)probs.push({kind:'error',file:'Main.java',line:1,msg:'error: wrong number of type arguments; required '+c.ps.length});
  var fT=resolve(c.fieldT,c.ps,'Crate.java'),pT=resolve(c.fillT,c.ps,'Crate.java'),tT=resolve(c.takeT,c.ps,'Crate.java');
  if(pT&&fT&&!assignable(pT,fT))probs.push({kind:'error',file:'Crate.java',line:c.fillT.line,msg:'error: incompatible types: '+tn(pT)+' cannot be converted to '+tn(fT)});
  if(fT&&tT&&!assignable(fT,tT))probs.push({kind:'error',file:'Crate.java',line:c.takeT.line,msg:'error: incompatible types: '+tn(fT)+' cannot be converted to '+tn(tT)});
  var classErrs=probs.length,rT=resolve(m.retT,m.ps,'Crate.java'),eT=resolve(m.elT,m.ps,'Crate.java');
  if(eT&&rT&&!assignable(eT,rT))probs.push({kind:'error',file:'Crate.java',line:m.retT.line,msg:'error: incompatible types: '+el(m.elT,eT)+' cannot be converted to '+tn(rT)});
  var crateDeclErrs=probs.length;
  /* Main.java: two Crates, two calls of middle, no casts */
  function sub(t,arg){return t&&t.v?{c:arg}:t;}
  if(c.ps.length===0)probs.push({kind:'error',file:'Main.java',line:1,msg:'error: type Crate does not take parameters'});
  else if(c.ps.length===1)[['String','"ana"',1],['Integer','7',2]].forEach(function(u){var a=u[0],pt=sub(pT,a),rt=sub(tT,a);
      if(pt&&pt.c!=='Object'&&pt.c!==a)probs.push({kind:'error',file:'Main.java',line:u[2],msg:'error: incompatible types: '+(a==='Integer'?'int':'String')+' cannot be converted to '+pt.c});
      if(rt&&rt.c!==a)probs.push({kind:'error',file:'Main.java',line:u[2],msg:'error: incompatible types: '+rt.c+' cannot be converted to '+a});});
  [['Integer',3],['String',3]].forEach(function(u){var a=u[0];
    /* the list argument: a type variable is inferred, List<Object> is target-typed, any other element type must match */
    if(eT&&!eT.v&&eT.c!=='Object'&&eT.c!==a)probs.push({kind:'error',file:'Main.java',line:u[1],msg:'error: incompatible types: List<'+a+'> cannot be converted to List<'+(m.elT.wild||eT.c)+'>'});
    /* the result: a type variable is inferred from the argument or, if absent there, from the assignment target */
    else if(rT&&!rT.v&&rT.c!==a)probs.push({kind:'error',file:'Main.java',line:u[1],msg:'error: incompatible types: '+rT.c+' cannot be converted to '+a});});
  var seen={},list=probs.filter(function(p){var k=p.file+p.line+p.msg;if(seen[k])return false;seen[k]=true;return true;});
  if(list.length){
    var genericClass=c.ps.length===1,genericMethod=m.ps.length>=1&&eT&&eT.v&&rT&&rT.v===eT.v;
    var why=c.abs?'Main creates two `Crate` objects, so Crate cannot be `abstract`.':!genericClass?'Main writes `Crate<String>` and `Crate<Integer>`, so Crate must declare one type parameter after its name.':
      crateDeclErrs&&!(!classErrs&&!m.ps.length)?'Inside Crate and middle, every type that holds the item must be the type parameter, or the compiler cannot match them.':
      !genericMethod?'`middle` is called with a list of `Integer` and a list of `String`; only a method that declares its own type parameter before the return type fits both.':
      'Every `T` in Crate must stand for the type argument Main supplies.';
    return {problems:list,status:list.length+(list.length>1?' compiler diagnostics':' compiler diagnostic')+': not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the fixed Main would not compile with these type declarations.'},{s:why}]};}
  return {problems:[],status:'Compiled and ran: output matches the target',output:GEN_TARGET,ok:true,
    msg:[{c:'verdict info',s:'Compiled with no casts and printed `'+GEN_TARGET+'`.'}],done:'One generic class served two type arguments, and one generic method served two element types.'};}

var TOPIC=(function(){
function norm(src){return String(src).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'').replace(/\b(?:final|public|protected)\s+/g,'').replace(/\s+/g,' ');}
/* Checklist ticks only: read the declarations' shape. The checker above decides pass, miss and settling. */
function clsOk(src){var m=/class Crate\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*\{\s*(?:private\s+)?([A-Za-z_$][\w$]*)\s+item\s*;\s*void fill\s*\(\s*([A-Za-z_$][\w$]*)\s+item\s*\)\s*\{\s*this\s*\.\s*item\s*=\s*item\s*;\s*\}\s*([A-Za-z_$][\w$]*)\s+take\s*\(\s*\)\s*\{\s*return\s+item\s*;\s*\}\s*\}/.exec(norm(src));
  return !!(m&&m[1]===m[2]&&m[1]===m[3]&&m[1]===m[4]);}
function midOk(src){var m=/static\s*<\s*([A-Za-z_$][\w$]*)\s*>\s*([A-Za-z_$][\w$]*)\s+middle\s*\(\s*(?:java\.util\.)?List\s*<\s*(?:\?\s*extends\s+)?([A-Za-z_$][\w$]*)\s*>\s*list\s*\)\s*\{\s*return\s+list\s*\.\s*get\s*\(/.exec(norm(src));
  return !!(m&&m[1]===m[2]&&m[1]===m[3]);}
/* main's old 4-line excerpt -> the page's 9-line excerpt (port note, item 1) */
function mainLine(old,msg){var m=String(msg);
  if(old===1){return /does not take parameters|wrong number of type arguments|is abstract/.test(m)?1:/to String$/.test(m)?3:2;}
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
  /* Runner wrapper: the port note at the top lists each change. Verdicts come from genCheck. */
  runner:function(src){var r=genCheck(src);
   if(r.problems){r.problems=r.problems.map(function(p){var msg=p.msg,line=p.line;
     if(p.file==='Main.java'){return {kind:p.kind,line:mainLine(p.line,msg),file:'main excerpt',msg:msg};}
     return {kind:p.kind,line:line,msg:msg};});}
   /* string edits (nf-sme-gen-09): main is a method in the same file, not a class Main */
   if(r.msg){r.msg=r.msg.map(function(m){return {c:m.c,s:String(m.s).replace('the fixed Main would not compile','`main` would not compile').replace(/^Main (writes|creates) /,'`main` $1 ').replace('type argument Main supplies','type argument `main` supplies')};});}
   return r;},
  goalsFrom:function(r,g,src){g.cls=clsOk(src)?1:0;g.mid=midOk(src)?1:0;}}}
};
})();
