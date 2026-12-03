var TOPIC={
acts:['guess','sort','coins','menu'],
predict:{correct:'b',
 why:{
 a:'The characters match, but <code>==</code> compares references, and these are two objects.',
 b:'For references, <code>==</code> asks whether both sides refer to the same object. <code>new String("hi")</code> always makes a new object, so <code>a</code> and <code>b</code> are different objects that hold the same characters.',
 c:'<code>==</code> between two <code>String</code> references is legal.',
 d:'<code>==</code> produces a <code>boolean</code>, not one of the strings.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'t',label:'true'},{id:'f',label:'false'}],
  items:[
   {n:'`5 == 5`',lane:'t',ok:'For primitives, `==` compares values.',w:{f:'Two equal `int` values are `==`.'}},
   {n:'`a == b`',lane:'f',ok:'`b` is a separate object made by `new`.',w:{t:'Same characters, different objects: `==` compares the references.'}},
   {n:'`a.equals(b)`',lane:'t',ok:'`String.equals` compares the characters.',w:{f:'`String` overrides `equals` to compare content.'}},
   {n:'`p1 == p2`',lane:'f',ok:'Two `new` expressions make two objects.',w:{t:'Equal fields do not make the references equal.'}},
   {n:'`p1.equals(p2)`',lane:'f',ok:'`Pixel` inherits `Object.equals`, which compares identity like `==`.',w:{t:'Without an override, `equals` behaves like `==`.'}},
   {n:'`p1 == p3`',lane:'t',ok:'`p3 = p1` copied the reference, so both refer to one object.',w:{f:'Both variables hold the same reference.'}}],
  done:'`==` compares primitive values or object identity; `equals` compares content only when the class overrides it, as `String` does.'}),
 /* main's Coin MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'f',expl:{t:'`Coin` does not override `equals`, so the inherited `Object.equals` compares identity, and these are two objects.',f:'The inherited `Object.equals` acts like `==`, and `x` and `y` are separate objects.',err:'Every class inherits `equals` from `Object`, so the call compiles.',five:'`equals` returns a `boolean`.'},mis:{t:'Without an override, `equals` compares identity.',err:'Every class has an `equals` method from `Object`.',five:'`equals` returns a `boolean`.'}},
  r2:{ok:'tf',expl:{tt:'Overriding `equals` does not change `==`, which still compares references.',tf:'Content is equal by the override, but they are still two objects.',ff:'The override returns `true` when both coins have the same `cents`.',ft:'Two `new` expressions make two different objects.'},mis:{tt:'`==` always compares references for objects.',ff:'The override compares `cents`, which match.',ft:'Two `new` expressions mean two objects.'},answer:'`true false`: the override compares `cents`, so `equals` is true, while `==` still compares the two separate references.'}}),
 /* main's Menu task (Activity 3 there): its five checks, grouped by the three TODOs. main's "no string compared with ==" check
    is split per literal so each goal ticks on its own; a leftover == on any other string goes with the help goal. */
 4:{file:'Menu.java',cls:'Menu',goals:['stop','count','help'],
  /* choose is read through its declared names: a helper such as isStop(command), a boolean local, a STOP constant */
  norm:[{type:'Menu',method:'choose',arith:true,reads:[1,2,3,4,5]}],
  done:'Both word checks now compare characters, so typed input such as `stop` matches even when it is a different `String` object, while the `int` check still compares values.',
  checks:[
  {goal:'count',label:'`static String choose(String command, int count)` is still declared.',fail:'Keep the signature.',test:function(m,J){var x=J.methods(J.type(m,'Menu'),'choose')[0];if(!x||!x.body)return 'Keep the method `choose` in class `Menu`.';if(x.params.length!==2||x.params[0].type!=='String'||x.params[1].type!=='int')return 'Keep the parameters `String command, int count`.';return true;}},
  {goal:'stop',label:'`command` is compared with `"stop"` using `equals`.',fail:'Use `equals` for the stop test.',test:function(m,J){return eqTest(m,J,'stop');}},
  {goal:'stop',label:'`"stop"` is not compared with `==` or `!=`.',fail:'Replace `==` on strings.',test:function(m,J){return noEq(m,J,true);}},
  {goal:'count',label:'`count` is still compared with `==`.',fail:'Keep `count == 0`.',test:function(m,J){var x=J.methods(J.type(m,'Menu'),'choose')[0];if(!x||!x.body)return false;var c=x.params[1].name;if(J.has(x.body,[c,'.','equals'])>=0)return J.sure('`'+c+'` is an `int`, a primitive, so it has no `equals` method; keep `==`.');if(J.has(x.body,[c,'==','0'])>=0||J.has(x.body,['0','==',c])>=0)return true;/* a valid other form is named, and still not this task's == (follow-up F1, COE-R5-DEQ-02) */var al=[[c,'<=','0'],[c,'<','1'],['0','>=',c],['1','>',c]].filter(function(q){return J.has(x.body,q)>=0;})[0];if(al)return '`'+al.join(' ')+'` is valid Java, but this task asks for `==`: keep the comparison `'+c+' == 0`.';return 'Keep the comparison `'+c+' == 0`.';}},
  {goal:'help',label:'`command` is compared with `"help"` using `equals`.',fail:'Use `equals` for the help test.',test:function(m,J){return eqTest(m,J,'help');}},
  {goal:'help',label:'No string is compared with `==` or `!=`.',fail:'Replace `==` on strings.',test:function(m,J){return noEq(m,J,false);}}]}}
};
/* follow-up F2 (C9S-EQ-01): an equals call that compares the word with command changed by String methods first, such as
   `"stop".equals(command.trim())`, `command.toLowerCase().equals("stop")` or `Objects.equals(command.strip(), "stop")`,
   still calls equals and compares the command's text with the word, so it counts. Returns [start, end] token pairs. */
function eqCalls(v,p,L){var out=[],k;
  function close(i){var d=0;for(;i<v.length;i++){if(v[i]==='(')d++;else if(v[i]===')'){d--;if(!d)return i;}}return -1;}
  function open(i){var d=0;for(;i>=0;i--){if(v[i]===')')d++;else if(v[i]==='('){d--;if(!d)return i;}}return -1;}
  /* p followed by one or more method calls, as tokens a..b-1 */
  function chain(a,b){if(v[a]!==p||v[a-1]==='.')return false;var i=a+1,n=0;while(i<b){if(v[i]!=='.'||!/^[A-Za-z_$][\w$]*$/.test(v[i+1]||'')||v[i+2]!=='(')return false;var c=close(i+2);if(c<0||c>=b)return false;i=c+1;n++;}return n>0&&i===b;}
  /* the start of the receiver chain that ends at token b-1 */
  function recv(b){var j=b-1;for(;;){if(v[j]===')'){var o=open(j);if(o<2||v[o-2]!=='.')return -1;j=o-3;continue;}return j;}}
  for(k=1;k+1<v.length;k++){if(v[k]!=='equals'||v[k-1]!=='.'||v[k+1]!=='(')continue;var c=close(k+1);if(c<0)continue;
    if(v[k-2]==='Objects'){var parts=[],d=0,st=k+2;for(var q=k+2;q<c;q++){if(v[q]==='(')d++;else if(v[q]===')')d--;else if(!d&&v[q]===','){parts.push([st,q]);st=q+1;}}parts.push([st,c]);
      if(parts.length===2&&parts.some(function(r){return r[1]-r[0]===1&&v[r[0]]===L;})&&parts.some(function(r){return chain(r[0],r[1]);}))out.push([k-2,c+1]);continue;}
    var rs=recv(k-1);if(rs<0)continue;
    if((chain(rs,k-1)&&c===k+3&&v[k+2]===L)||(rs===k-2&&v[rs]===L&&chain(k+2,c)))out.push([rs,c+1]);}
  return out;}
/* main's test for one word: the equals call may be the test of any if, else if or ternary; a negated call tests the opposite,
   and plain Objects needs its import */
function eqTest(m,J,w){var x=J.methods(J.type(m,'Menu'),'choose')[0];if(!x||!x.body)return false;var p=x.params[0].name,L='"'+w+'"';
  var v=J.vals(x.body),F=[[p,'.','equals','(',L,')'],[L,'.','equals','(',p,')'],['Objects','.','equals','(',p,',',L,')'],['Objects','.','equals','(',L,',',p,')']];
  var hits=[];F.forEach(function(f){var at=J.has(x.body,f);if(at>=0)hits.push([at,at+f.length]);});hits=hits.concat(eqCalls(v,p,L));
  for(var a=0;a<hits.length;a++){var at=hits[a][0],e=hits[a][1];
    if(v[at-1]==='!'||(v[at-1]==='('&&v[at-2]==='!')||(v[e]==='=='&&v[e+1]==='false')||(v[e]==='!='&&v[e+1]==='true'))return J.sure('The '+w+' test is negated, so its branch runs for every input except `'+w+'`; test for `'+w+'` itself, as the starter does.');
    if(v[at]==='Objects'&&v[at-1]!=='.'&&!(m.imports||[]).some(function(s){return s==='java.util.Objects'||s==='java.util.*';}))return J.sure('`Objects` is in `java.util`: add `import java.util.Objects;` above the class, or write `java.util.Objects.equals`.');
    var b=at;while(b>0&&[';','{','}'].indexOf(v[b-1])<0)b--;var q=e;while(q<v.length&&v[q]!==';'&&v[q]!=='{')q++;
    if(v.slice(b,at).indexOf('if')<0&&v.slice(e,q).indexOf('?')<0)return 'Use the `equals` call as the test of an `if`, `else if` or ternary that picks the '+w+' result.';return true;}
  /* a helper the reader cannot follow (more than one statement) is not a try */
  if(x.opaque)return J.limit('a helper method with more than one statement. Call `equals` in `choose`, or in a helper that is one `return` statement.',x.body[0].p);
  /* valid Java that compares the text another way is named, and still not this task's equals (follow-up F1, COE-DEQ-02,
     COS-DEQ-02, COE-R5-DEQ-02): equalsIgnoreCase, compareTo(..) == 0 (a chained call such as trim().equals counts since F2) */
  var ALT=[[p,'.','equalsIgnoreCase','(',L,')'],[L,'.','equalsIgnoreCase','(',p,')'],[p,'.','*','(',')','.','equalsIgnoreCase','(',L,')'],
    [p,'.','compareTo','(',L,')','==','0'],[L,'.','compareTo','(',p,')','==','0'],[p,'.','compareToIgnoreCase','(',L,')','==','0'],['0','==',p,'.','compareTo','(',L,')'],['0','==',L,'.','compareTo','(',p,')']];
  for(var k=0;k<ALT.length;k++){var ai=J.has(x.body,ALT[k]);if(ai>=0)return '`'+v.slice(ai,ai+ALT[k].length).join('').replace('==',' == ')+'` is valid Java, but this task asks for `equals`: write `'+p+'.equals('+L+')`.';}
  return 'Compare the text of `'+p+'` with `"'+w+'"` by calling `equals`.';}
/* main's "no string compared with ==" check, over every method of the class (F3d, COS-R5-EQ-01, COE-R5-DEQ-01): a String
   operand is a literal, a String parameter, local or field, or a String-returning call (J.strEq). The stop goal takes a
   comparison with "stop" (also through a constant), the help goal any other; a null check compares the reference on purpose */
function noEq(m,J,stop){var t=J.type(m,'Menu'),x=J.methods(t,'choose')[0];if(!x||!x.body)return false;
  var hit=J.strEq(t).filter(function(c){return stop?c.text==='stop':c.text!=='stop';})[0];
  return hit?J.sure('A `String` is still compared with `'+hit.op+'`'+(hit.member!=='choose'?' in `'+hit.member+'`':'')+'; that tests identity, not text.'):true;}
