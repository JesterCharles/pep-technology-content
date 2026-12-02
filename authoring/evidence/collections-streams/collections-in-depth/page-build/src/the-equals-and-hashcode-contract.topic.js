/* the-equals-and-hashcode-contract: the guess, two choice checks, and the Activity 4 editor.
   The Course equals/hashCode checker below is carried over verbatim from the page before the re-author (main f74decd9), so its E7 verdicts are unchanged. */
/* tokenizer shared by the bounded checkers: identifiers, numbers, strings, two-char operators, single symbols; line numbers kept */
function edLex(src){var t=[],re=/[ \t\r]+|\n|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|==|!=|<=|>=|&&|\|\||\+\+|\+=|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|.)/g,m,line=1;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],line:line});line+=(m[0].match(/\n/g)||[]).length;}return t;}

/* equals/hashCode practice editor: a bounded checker for the class Course(code, term). It accepts the usual guard
   statements, field comparisons with Objects.equals, equals or ==, and hash codes from Objects.hash, Objects.hashCode,
   hashCode calls, int literals, + * and ^. Strings are separate objects, so == compares identity as in Java. */
var EQ_STARTER='final class Course {\n    private final String code;\n    private final String term;\n    Course(String code, String term) { this.code = code; this.term = term; }\n\n    @Override public boolean equals(Object o) {\n        return false; // compare code and term\n    }\n\n    @Override public int hashCode() {\n        return 0; // combine the same fields\n    }\n}';
function eqCheck(src){
  var Tk=edLex(src),i=0;
  function pk(o){var x=Tk[i+(o||0)];return x?x.v:'';}
  function ln(){return Tk[i]?Tk[i].line:(Tk.length?Tk[Tk.length-1].line:1);}
  function Lim(m){var e=new Error(m);e.limit=true;e.line=ln();return e;}
  function Err(m){var e=new Error(m);e.line=ln();return e;}
  function eat(v){if(pk()===v){i++;return;}throw Lim("expected '"+v+"'");}
  function eatAll(ws,lim){for(var k=0;k<ws.length;k++){if(pk()!==ws[k])throw Lim(lim||("expected '"+ws[k]+"'"));i++;}}
  function ident(){var v=pk();if(!/^[A-Za-z_$][\w$]*$/.test(v))throw Lim('expected an identifier');i++;return v;}
  var JAVA_WORD={true:1,false:1,null:1,class:1,interface:1,record:1,enum:1,extends:1,super:1,new:1,this:1,return:1,if:1,else:1,for:1,while:1,do:1,switch:1,case:1,default:1,break:1,continue:1,try:1,catch:1,finally:1,throw:1,throws:1,public:1,private:1,protected:1,static:1,final:1,abstract:1,void:1,boolean:1,byte:1,short:1,int:1,long:1,float:1,double:1,char:1,var:1,instanceof:1,package:1,import:1,assert:1,goto:1,const:1,synchronized:1,native:1,transient:1,volatile:1,strictfp:1,_:1};
  function unknownVar(v,qualified,known){if(!known&&!qualified&&!JAVA_WORD[v]&&pk()!=='.'&&pk()!=='(')throw Err('cannot find symbol: variable '+v);throw Lim('this Java form is not supported in this practice editor');}
  var FIELDS=['code','term'],bound={};
  function field(){ /* code, this.code or c.code for a bound Course variable */
    if(pk()==='this'&&pk(1)==='.'){i+=2;var f=ident();if(FIELDS.indexOf(f)<0)unknownVar(f,true);return {k:'f',on:'this',f:f};}
    var v=ident();if(pk()==='.'&&bound[v]){i++;var g=ident();if(FIELDS.indexOf(g)<0)unknownVar(g,true);return {k:'f',on:v,f:g};}
    if(FIELDS.indexOf(v)>=0)return {k:'f',on:'this',f:v};
    if(v==='o'&&pk()==='.')unknownVar(v,true,true);
    unknownVar(v,false,v==='o'||!!bound[v]);}
  function cond(){ /* guard conditions */
    if(pk()==='this'&&pk(1)==='=='&&pk(2)==='o'){i+=3;return {k:'same'};}
    if(pk()==='o'&&pk(1)==='=='&&pk(2)==='null'){i+=3;if(pk()==='||'){i++;var g=cond();return {k:'or',a:{k:'null'},b:g};}return {k:'null'};}
    if(pk()==='getClass'){eatAll(['getClass','(',')','!=','o','.','getClass','(',')']);return {k:'otherClass'};}
    if(pk()==='!'&&pk(1)==='('&&pk(2)==='o'&&pk(3)==='instanceof'){i+=4;eat('Course');var v=null;if(pk()!==')'){v=ident();bound[v]=true;}eat(')');return {k:'notInst',v:v};}
    throw Lim('guard with this == o, o == null, getClass() or !(o instanceof Course ...)');}
  function term(){
    if(pk()==='this'&&pk(1)==='=='&&pk(2)==='o'){i+=3;return {k:'same'};}
    if(pk()==='true'||pk()==='false'){var b=pk()==='true';i++;return {k:'lit',v:b};}
    if(pk()==='o'&&pk(1)==='instanceof'){i+=2;eat('Course');var v=ident();bound[v]=true;return {k:'inst',v:v};}
    if(pk()==='Objects'&&pk(1)==='.'&&pk(2)==='equals'){i+=3;eat('(');var a=field();eat(',');var b=field();eat(')');return {k:'oeq',a:a,b:b};}
    var a2=field();
    if(pk()==='.'&&pk(1)==='equals'){i+=2;eat('(');var b2=field();eat(')');return {k:'meq',a:a2,b:b2};}
    if(pk()==='=='){i++;return {k:'ideq',a:a2,b:field()};}
    throw Lim('compare fields with Objects.equals, equals or ==');}
  function conj(){var ts=[term()];while(pk()==='&&'){i++;ts.push(term());}return ts;}
  function hexpr(){ /* Java precedence: * then + then ^ */
    function prim(){if(/^\d+$/.test(pk())){var n=Number(pk());i++;return {k:'int',v:n};}
      if(pk()==='('){i++;var e=hexpr();eat(')');return e;}
      if(pk()==='Objects'&&pk(1)==='.'&&pk(2)==='hash'){i+=3;eat('(');var args=[field()];while(pk()===','){i++;args.push(field());}eat(')');return {k:'ohash',args:args};}
      if(pk()==='Objects'&&pk(1)==='.'&&pk(2)==='hashCode'){i+=3;eat('(');var f=field();eat(')');return {k:'ohc',f:f};}
      var g=field();eatAll(['.','hashCode','(',')'],'call hashCode() on a field, or use Objects.hash');return {k:'mhc',f:g};}
    function mul(){var e=prim();while(pk()==='*'){i++;e={k:'*',a:e,b:prim()};}return e;}
    function add(){var e=mul();while(pk()==='+'){i++;e={k:'+',a:e,b:mul()};}return e;}
    var e=add();while(pk()==='^'){i++;e={k:'^',a:e,b:add()};}return e;}
  function retBool(){if(pk()==='true'||pk()==='false'){var b=pk()==='true';i++;return b;}throw Lim('return true or false after a guard');}
  var eqBody=null,hcBody=null,cast=null;
  try{
    if(/@(?:SuppressWarnings|Deprecated|SafeVarargs)\b/.test(src))throw Lim('class-level annotations are legal Java but are not supported in this practice editor');
    if(pk()==='record'||pk()==='public'&&pk(1)==='record')throw Lim('a record would provide equals and hashCode for you, but this activity asks you to write both in the class');
    if(pk()==='final')i++;eat('class');if(ident()!=='Course')throw Lim('keep the class Course');eat('{');
    eatAll(['private','final','String','code',';','private','final','String','term',';','Course','(','String','code',',','String','term',')','{','this','.','code','=','code',';','this','.','term','=','term',';','}'],'keep the fields and the constructor as given');
    while(pk()!=='}'){if(i>=Tk.length)throw Err("'}' expected");
      if(pk()==='@'){i++;eat('Override');}
      if(pk()==='public')i++;
      if(pk()==='boolean'){i++;if(ident()!=='equals')throw Lim('write equals and hashCode only');eat('(');eat('Object');if(ident()!=='o')throw Lim('keep the parameter name o');eat(')');eat('{');eqBody=[];
        while(pk()!=='}'){if(i>=Tk.length)throw Err("'}' expected");var line=ln();
          if(pk()==='if'){i++;eat('(');var c=cond();eat(')');var br=pk()==='{';if(br)i++;eat('return');var rb=retBool();eat(';');if(br)eat('}');eqBody.push({k:'if',c:c,r:rb,line:line});}
          else if(pk()==='Course'&&pk(2)==='='){i++;var cv=ident();eatAll(['=','(','Course',')','o',';']);bound[cv]=true;eqBody.push({k:'cast',v:cv,line:line});}
          else if(pk()==='return'){i++;var ts=conj();eat(';');eqBody.push({k:'ret',ts:ts,line:line});if(pk()!=='}')throw Err('unreachable statement');}
          else throw Lim('equals here may hold guards, one cast and one return');}
        eat('}');}
      else if(pk()==='int'){i++;if(ident()!=='hashCode')throw Lim('write equals and hashCode only');eat('(');eat(')');eat('{');eat('return');hcBody=hexpr();eat(';');eat('}');}
      else throw Lim('the class holds its fields, the constructor, equals and hashCode');}
    eat('}');if(i<Tk.length)throw Lim('only the class Course belongs here');
    if(!eqBody)throw Lim('write the method equals');if(!hcBody)throw Lim('write the method hashCode');
    if(!eqBody.length||eqBody[eqBody.length-1].k!=='ret')throw Err('missing return statement');
  }catch(e){if(!(e instanceof Error))throw e;
    if(!e.limit)return {problems:[{kind:'error',file:'Course.java',line:e.line,msg:'error: '+e.message}],status:'1 compiler diagnostic: not assessed',output:null,unassessed:true,
      msg:[{c:'verdict info',s:'Not assessed: the Java source has a compiler diagnostic. Read the Error problem under the editor.'}]};
    return {problems:[{kind:'limit',file:'Course.java',line:e.line,msg:'not supported in this practice editor: '+e.message}],status:'1 problem: outside what this practice editor checks',output:null,unsupported:true,
      msg:[{c:'verdict info',s:'Not assessed: this shape is outside the editor’s bounded Java subset. Read the Not supported problem under the editor.'}]};}
  /* run: strings are separate objects, null is null; hash arithmetic is Java int arithmetic */
  var uid=0;function S(t){return t==null?null:{s:t,id:++uid};}
  function C(a,b){return {cls:'Course',code:S(a),term:S(b)};}
  function shash(x){var h=0;for(var k=0;k<x.s.length;k++)h=(Math.imul(31,h)+x.s.charCodeAt(k))|0;return h;}
  function NPE(){var e=new Error('NullPointerException');e.npe=true;return e;}
  function get(env,f){var obj=env[f.on];if(obj==null)throw NPE();return obj[f.f];}
  function equalsRun(self,o){var env={'this':self};
    for(var k=0;k<eqBody.length;k++){var s=eqBody[k];
      if(s.k==='if'){var t=(function test(c){if(c.k==='same')return self===o;if(c.k==='null')return o==null;if(c.k==='or')return test(c.a)||test(c.b);
          if(c.k==='otherClass'){if(o==null)throw NPE();return o.cls!=='Course';}
          if(c.k==='notInst'){var is=o!=null&&o.cls==='Course';if(is&&c.v)env[c.v]=o;return !is;}})(s.c);if(t)return s.r;}
      else if(s.k==='cast'){if(o!=null&&o.cls!=='Course'){var e=new Error('ClassCastException');e.cce=true;throw e;}env[s.v]=o;}
      else{var all=true;for(var j=0;j<s.ts.length;j++){var T=s.ts[j],v;
          if(T.k==='lit')v=T.v;else if(T.k==='same')v=self===o;else if(T.k==='inst'){v=o!=null&&o.cls==='Course';if(v)env[T.v]=o;}
          else{var a=get(env,T.a),b=get(env,T.b);
            if(T.k==='oeq')v=a===b||(a!=null&&b!=null&&a.s===b.s);else if(T.k==='ideq')v=a===b;else{if(a==null)throw NPE();v=b!=null&&a.s===b.s;}}
          if(!v){all=false;break;}}return all;}}
    return false;}
  function hashRun(self){var env={'this':self};return (function ev(h){
    if(h.k==='int')return h.v|0;
    if(h.k==='ohash'){var r=1;h.args.forEach(function(f){var x=get(env,f);r=(Math.imul(31,r)+(x==null?0:shash(x)))|0;});return r;}
    if(h.k==='ohc'){var y=get(env,h.f);return y==null?0:shash(y);}
    if(h.k==='mhc'){var z=get(env,h.f);if(z==null)throw NPE();return shash(z);}
    var a=ev(h.a),b=ev(h.b);return h.k==='*'?Math.imul(a,b):(h.k==='+'?(a+b)|0:(a^b));})(hcBody);}
  function safe(fn){try{return {v:fn()};}catch(e){if(e.npe||e.cce)return {x:e.message};throw e;}}
  var lines=[],fails=[];
  function check(label,got,want,why){var shown=got.x?'throws '+got.x:String(got.v);lines.push(label+' = '+shown+(got.x||got.v!==want?'   expected '+want:''));if(got.x||got.v!==want)fails.push(why+(got.x?' ('+got.x+')':''));}
  var a=C('CS101','fall'),b=C('CS101','fall'),n1=C('CS101',null),n2=C('CS101',null),z1=C(null,'fall'),z2=C(null,'fall');
  check('a.equals(b), same code and term',safe(function(){return equalsRun(a,b);}),true,'two courses with the same code and term must be equal');
  check('a.equals(Course("CS101", "spring"))',safe(function(){return equalsRun(a,C('CS101','spring'));}),false,'a different term must make courses unequal');
  check('a.equals(Course("CS102", "fall"))',safe(function(){return equalsRun(a,C('CS102','fall'));}),false,'a different code must make courses unequal');
  check('a.equals(a)',safe(function(){return equalsRun(a,a);}),true,'equals must be reflexive');
  check('a.equals(null)',safe(function(){return equalsRun(a,null);}),false,'equals(null) must return false');
  check('a.equals("CS101")',safe(function(){return equalsRun(a,{cls:'String',s:'CS101'});}),false,'an object of another class must not be equal');
  check('Course("CS101", null).equals(a copy)',safe(function(){return equalsRun(n1,n2);}),true,'a null term must be compared without an exception');
  check('Course(null, "fall").equals(a copy)',safe(function(){return equalsRun(z1,z2);}),true,'a null code must be compared without an exception');
  var ha=safe(function(){return hashRun(a);}),hb=safe(function(){return hashRun(b);});
  check('a.hashCode() == b.hashCode()',ha.x||hb.x?{x:ha.x||hb.x}:{v:ha.v===hb.v},true,'equal courses must have equal hash codes');
  var hn1=safe(function(){return hashRun(n1);}),hn2=safe(function(){return hashRun(n2);});
  check('hash codes of the two null-term copies match',hn1.x||hn2.x?{x:hn1.x||hn2.x}:{v:hn1.v===hn2.v},true,'hashCode must handle a null term and stay equal for equal courses');
  var hz1=safe(function(){return hashRun(z1);}),hz2=safe(function(){return hashRun(z2);});
  check('hash codes of the two null-code copies match',hz1.x||hz2.x?{x:hz1.x||hz2.x}:{v:hz1.v===hz2.v},true,'hashCode must handle a null code and stay equal for equal courses');
  var four=[a,C('CS101','spring'),C('CS102','fall'),C('CS102','spring')].map(function(c){return safe(function(){return hashRun(c);});});
  var distinct={};four.forEach(function(h){if(!h.x)distinct[h.v]=true;});var spread=Object.keys(distinct).length;
  lines.push('distinct hash codes among four different courses: '+spread+' of 4');if(spread<3)fails.push('every course gets nearly the same hash code: combine code and term');
  var set=fails.length?null:'true';if(set)lines.push('HashSet with a; contains(b) = true');
  var out=lines.join('\n');
  if(fails.length)return {problems:[],status:'Ran: '+fails.length+' check'+(fails.length>1?'s fail':' fails'),output:out,
    msg:[{c:'verdict no',s:'Not yet: '+fails[0]+'.'},{s:/==/.test(src)&&fails[0].indexOf('must be equal')===0?'`==` asks whether two String references are the very same object; separate strings with the same text need `equals` or `Objects.equals`.':'Read the Output tab: each line shows a check and what it expected.'}]};
  return {problems:[],status:'Ran: every check passes',output:out,ok:true,msg:[{c:'verdict info',s:'Every check passes, and a HashSet finds an equal copy.'}],done:'equals compares code and term null-safely, and hashCode combines the same two fields.'};}

var TOPIC={
guess:{correct:'false',
 why:{
 'false':'The two seats are equal, but without its own <code>hashCode</code> each one keeps the inherited hash code, and those usually differ. The set looks in the place the second seat\'s hash code points to, never reaches <code>equals</code>, and answers <code>false</code>. OpenJDK 25 printed <code>false</code> in 10,000 of 10,000 runs, though Java does not promise it.',
 'true':'It would, if <code>Seat</code> also overrode <code>hashCode</code> from the same fields. Without it, the two seats usually get different inherited hash codes, so the set looks in the wrong place and never calls <code>equals</code>.',
 'compile':'This compiles. Overriding <code>equals</code> without <code>hashCode</code> is legal Java; it only breaks the contract that hash-based collections rely on.',
 'exception':'Nothing throws. The lookup simply looks in the wrong place and reports that the seat is not there.'}},
choice:{
 2:{correct:'idonly',
  why:{
  idonly:'Two objects with the same <code>id</code> but different names are equal, yet <code>Objects.hash(name, id)</code> gives them different hash codes. That breaks the rule that equal objects must have equal hash codes.',
  both:'<code>equals</code> and <code>hashCode</code> use the same fields, so equal objects always get equal hash codes. It keeps the contract.',
  zero:'A constant hash code keeps the rule: equal objects do get equal hash codes. It is allowed, but every object lands in one bucket, so lookups get slow.',
  record:'A record provides <code>equals</code> and <code>hashCode</code> over all its components, so they always agree. It keeps the contract.'},
  nudge:{both:'Compare the fields each method uses. Which class uses a different set of fields in each?',zero:'A constant hash code is slow, but do equal objects still get equal hash codes?',record:'What does a record provide for you, and from which fields?'}},
 3:{correct:'note',
  why:{
  note:'<code>note</code> is not used by <code>equals</code> or <code>hashCode</code>, so the seat\'s hash code and equality stay the same, and the lookup still finds it.',
  row:'<code>row</code> is used by <code>hashCode</code>, so the stored seat\'s hash code changes. The Map and Set documentation leaves the behaviour unspecified from then on; on OpenJDK 25 <code>contains(seat)</code> printed <code>false</code>.',
  drop:'Without its own <code>hashCode</code>, equal seats usually get different inherited hash codes, so lookups with an equal copy fail.',
  random:'A hash code that changes from call to call breaks the rule that the same object gives the same hash code while its fields do not change, so lookups fail at random.'},
  nudge:{row:'Is row one of the fields hashCode uses?',drop:'Without hashCode, what hash code does an equal copy get?',random:'Would the same seat give the same hash code twice?'}}},
code:{
 4:{file:'Course.java',cls:'Course',goals:['eq','hash'],limit:3,
  runner:function(src){return eqCheck(src);},
  goalsFrom:function(r,g){var L=r.output==null||r.unassessed||r.unsupported?[]:String(r.output).split('\n');
   function ok(x){return !/expected|throws/.test(x);}
   var eq=L.filter(function(x){return /^(a\.equals|Course\()/.test(x);}),hs=L.filter(function(x){return /^(a\.hashCode|hash codes)/.test(x);});
   var sp=L.filter(function(x){return /^distinct hash codes/.test(x);})[0],spread=sp?+(/: (\d) of 4/.exec(sp)||[0,0])[1]:0;
   g.eq=eq.length===8&&eq.every(ok)?1:0;
   g.hash=hs.length===3&&hs.every(ok)&&spread>=3?1:0;}}}
};
