/* The tokens of the returned text, from `return` on. `return text;` where `text` is a local declared earlier in the
   method (`String text = ...;` or `var text = ...;`, never assigned again) is followed back to that declaration's
   value (review r1 COS-FIN-01). A local that is built up in further steps returns null: not supported here. */
function jcReturned(body,J){var v=J.vals(body),r=J.has(body,['return']);if(r<0)return [];
  var nm=v[r+1];if(v[r+2]!==';'||!/^[A-Za-z_$][\w$]*$/.test(nm)||nm==='rank'||nm==='suit'||nm==='this')return body.slice(r);
  var at=-1;for(var k=1;k<r;k++){if(v[k]===nm&&v[k+1]==='='&&(v[k-1]==='String'||v[k-1]==='var')){at=k;break;}}if(at<0)return body.slice(r);
  for(var j=at+2;j<r;j++){if(v[j]===nm&&/^(=|\+=)$/.test(v[j+1]||''))return null;}
  var e=at+2,d=0;while(e<r){var w=v[e];if(w==='('||w==='['||w==='{')d++;else if(w===')'||w===']'||w==='}')d--;else if(d===0&&w===';')break;e++;}
  return [body[r]].concat(body.slice(at+2,e),[body[r+2]]);}
var TOPIC={
acts:['guess','final','logged','override'],
predict:{correct:'a',
 why:{
 a:'<code>sb</code> is never reassigned; the builder it refers to changes. <code>final</code> on a variable forbids assigning the variable again. It says nothing about the object the variable refers to, so changing that object through <code>append</code> is allowed.',
 b:'<code>append</code> really changes the builder, and <code>final</code> does not block that.',
 c:'Calling a method is not an assignment to <code>sb</code>.',
 d:'<code>final</code> is checked by the compiler, and nothing here breaks its rule.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'yes',label:'Compiles'},{id:'no',label:'Does not compile'}],
  items:[
   {n:'`final int max = 10;` then `max = 20;`',lane:'no',ok:'A final variable cannot be assigned a second time.',w:{yes:'`max = 20` is a second assignment to a final variable.'}},
   {n:'`final StringBuilder sb = new StringBuilder();` then `sb.append("x");`',lane:'yes',ok:'Calling a method changes the object, not the variable.',w:{no:'`append` changes the builder; `sb` is not reassigned.'}},
   {n:'`final StringBuilder sb = new StringBuilder();` then `sb = new StringBuilder();`',lane:'no',ok:'This assigns `sb` again, which `final` forbids.',w:{yes:'Pointing `sb` at a new builder is a reassignment.'}},
   {n:'`final int[] scores = {70, 85};` then `scores[1] = 90;`',lane:'yes',ok:'The array object changes; `scores` still refers to the same array.',w:{no:'Changing an element is not reassigning `scores`.'}},
   {n:'`private final String id;` assigned once in the constructor',lane:'yes',ok:'A final field must be assigned exactly once, by the end of each constructor.',w:{no:'Assigning a final field once in the constructor is exactly what is required.'}},
   {n:'`private final String id;` assigned in a `setId` method',lane:'no',ok:'A final field cannot be assigned in an ordinary method; only in its declaration or a constructor.',w:{yes:'A setter could run many times, so the compiler rejects it for a final field.'}},
   {n:'`final void ring()` in `class Bell`, then `class LoudBell extends Bell` declares `void ring()`',lane:'no',ok:'A final method cannot be overridden: a subclass may not declare the same method again.',w:{yes:'Declaring `ring()` again in the subclass overrides it, and `final` on a method forbids that.'}},
   {n:'`final class Coin { }` then `class RareCoin extends Coin { }`',lane:'no',ok:'A final class cannot have subclasses.',w:{yes:'`extends` makes a subclass, and a final class forbids that.'}}],
  done:'`final` blocks a second assignment, an override or a subclass; it never blocks changes inside the object a final variable refers to.'}),
 /* main's log MCQ, Activity 4 there; the retry no longer points back to the editor, which now comes after it */
 3:MJ.mcq(3,{
  r1:{ok:'hash',expl:{gala:'Java does not guess which field to show; that needs an override.',hash:'That is the form `Object.toString` produces: class name, `@`, then a hex number.',null:'The object exists, so its `toString` runs; `null` prints only for a `null` reference.',err:'Every object has `toString` from `Object`, so printing it compiles.'},mis:{gala:'Without an override, Java does not show any field.',null:'A real object is printed, not `null`.',err:'Every class inherits `toString`.'}},
  r2:{ok:'card',expl:{card:'String joining calls `c.toString()`, which is the override.',hash:'`Card` overrides `toString`, so the inherited form is not used.',err:'Reading a final variable is fine; only reassigning it is forbidden.',name:'The variable\'s name is never part of the text; its object\'s `toString` is.'},mis:{hash:'The override replaces the inherited form.',err:'`final` forbids reassignment, not use.',name:'Java uses the object\'s text, not the variable name.'},answer:'`Card: Q of hearts`: joining with `+` calls the `toString` override, and `final` only stops `c` being reassigned.'}}),
 /* main's Card task (Activity 3 there): its five checks, grouped by the two TODOs; identifiers in messages now in backticks */
 4:{file:'Card.java',cls:'Card',goals:['override','text'],
  /* toString is read through its declared names: a helper such as describe(), a local, a named constant */
  norm:[{type:'Card',method:'toString'}],
  done:'Printing a `Card` now calls your override and shows its rank and suit instead of the class name and a number.',
  checks:[
  {goal:'override',label:'A method `public String toString()` with no parameters exists.',fail:'Add the method inside `class Card`.',test:function(m,J){var t=J.type(m,'Card');if(!t)return 'Keep the class named `Card`.';var x=J.methods(t,'toString')[0];if(!x)return 'Add a method named `toString`.';if(J.access(x)!=='public')return 'Make it `public`: the inherited `toString` is `public`, and an override cannot be narrower.';if(x.type!=='String')return 'It returns a `String`.';if(x.params.length)return '`toString` takes no parameters.';if(!x.body)return 'Give it a body in braces.';return true;}},
  {goal:'override',label:'The method is marked `@Override`.',fail:'Add the annotation above the method.',test:function(m,J){var x=J.methods(J.type(m,'Card'),'toString')[0];if(!x)return false;return x.annos.indexOf('Override')>=0||'Put `@Override` on the line above the method.';}},
  {goal:'text',label:'It returns text built from both `rank` and `suit`.',fail:'Use both fields in the returned text.',test:function(m,J){var x=J.methods(J.type(m,'Card'),'toString')[0];if(!x||!x.body)return false;var r=J.has(x.body,['return']);if(r<0)return 'Return the text.';var rt=jcReturned(x.body,J);if(!rt)return J.limit('building the text in several steps. Return it from one expression, or from one `String` variable set once.',x.body[0].p);var v=J.vals(rt);if((v.indexOf('rank')<0||v.indexOf('suit')<0)&&x.opaque)return J.limit('a helper method with more than one statement. Build the text in `toString`, or in a helper that is one `return` statement.',x.body[0].p);if(v.indexOf('rank')<0||v.indexOf('suit')<0)return 'The text needs both `rank` and `suit`.';if(v.indexOf('rank')>v.indexOf('suit'))return 'The rank comes first: `Q of hearts`.';
    /* The pieces must form one expression: two operands side by side, or a comma outside brackets, does not compile */
    var d=0,ID=/^([A-Za-z_$][\w$]*|".*"|\d+)$/;for(var k=1;k+1<v.length&&v[k]!==';';k++){if(v[k]==='(')d++;else if(v[k]===')')d--;else if(d===0&&v[k]===',')return 'Join the pieces into one `String`, with `+` between each piece.';if((ID.test(v[k])||v[k]===')')&&v[k]!=='new'&&ID.test(v[k+1]))return 'Join the pieces into one `String`, with `+` between each piece.';}return true;}},
  {goal:'text',label:'The word `of`, with a space on each side, joins rank and suit.',fail:'Join the fields with the word `of`.',test:function(m,J){var x=J.methods(J.type(m,'Card'),'toString')[0];if(!x||!x.body)return false;var v=J.vals(x.body),ok=v.some(function(s){return /^".* of .*"$/.test(s);});if(!ok)return 'Between the fields, add a string literal holding the word `of` with a space on each side.';
    /* When the returned text joins the pieces with +, " of " must sit between the two fields */
    var w=J.vals(jcReturned(x.body,J)||[]),i=w.indexOf('" of "'),ra=w.indexOf('rank'),sa=w.indexOf('suit');if(i>=0&&w.indexOf('+')>=0&&!(Math.min(ra,sa)<i&&i<Math.max(ra,sa)))return 'Put the `" of "` text between the two fields, so the card reads `Q of hearts`.';return true;}},
  {goal:'text',label:'Both fields are still `final`.',fail:'Keep `final` on the fields.',test:function(m,J){var t=J.type(m,'Card'),a=J.field(t,'rank'),b=J.field(t,'suit');if(!a||!b)return 'Keep the fields `rank` and `suit`.';if(!(a.mods.indexOf('final')>=0&&b.mods.indexOf('final')>=0))return 'Keep `final` on both fields: a card never changes.';var bad=t.methods.some(function(x){return x.body&&['rank','suit'].some(function(f){return J.has(x.body,[f,'='])>=0||J.has(x.body,['this','.',f,'='])>=0;});});return bad?'A final field is assigned only in the constructor; remove the assignment from the method.':true;}}]}}
};
