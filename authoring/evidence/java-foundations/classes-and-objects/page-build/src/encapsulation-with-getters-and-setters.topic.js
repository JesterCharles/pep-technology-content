var TOPIC={
acts:['guess','setters','decision','guard'],
predict:{correct:'a',
 why:{
 a:'Nothing in <code>Player</code> protects <code>lives</code>: the field is open to direct assignment, so any <code>int</code> is accepted, even one that makes no sense for a game. Encapsulation moves that control into the class.',
 b:'The initial value 3 is replaced by the assignment.',
 c:'Java does not clamp or reset negative values for you.',
 d:'A plain field assignment never checks the value.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'set',label:'Validating setter'},{id:'ctor',label:'No setter: set once in the constructor'},{id:'action',label:'No setter: changed by action methods'}],
  items:[
   {n:'A `Member` stores the `memberId` that identifies them.',lane:'ctor',ok:'A member ID identifies the member for their whole membership, so it is set once.',w:{set:'Letting callers change an identifier would make the object a different member.',action:'No action should change an identifier.'}},
   {n:'A `LoyaltyCard` stores its `points`.',lane:'action',ok:'Points move only by `earn` and `redeem`, which can apply their rules.',w:{set:'A setter would let a caller jump the points to any value, skipping the earn and redeem rules.',ctor:'The points do change after creation.'}},
   {n:'A `Customer` stores their `email` address.',lane:'set',ok:'A customer may change email, and a setter can reject a value with no `@`.',w:{ctor:'Customers do change their email address.',action:'There is no rule-based step here; the caller picks a new address, which the setter validates.'}},
   {n:'A `Thermostat` stores its `targetTemperature`.',lane:'set',ok:'Users choose any target inside the allowed range, so a validating setter fits.',w:{ctor:'The target changes whenever someone adjusts it.',action:'The caller chooses the exact new value; the setter checks the range.'}},
   {n:'An `Order` stores `createdAt`, the moment it was placed.',lane:'ctor',ok:'When the order was created is a fact that never changes.',w:{set:'Changing the creation time would falsify the record.',action:'No action changes when the order was created.'}},
   {n:'A `ClickCounter` stores its `count` of clicks.',lane:'action',ok:'It changes only by `click()` adding 1 or `reset()` returning to 0.',w:{set:'A setter would let a caller jump to any number, skipping the counting rule.',ctor:'The count changes after creation.'}}],
  done:'Offer a setter only when callers may freely choose a new valid value; otherwise set it once or change it through methods that apply the rule.'}),
 /* main's reviewer MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'num',expl:{branch:'The borrower may choose a different branch, so a validating setter fits.',note:'A free-text note may be edited, so a setter fits.',ren:'It changes by a rule (`renew()` adds 1), so an action method fits rather than a setter.',num:'The loan number identifies the loan and never changes after creation.'},mis:{branch:'Callers may choose a new branch, so a setter fits it.',note:'A note is the kind of value callers update.',ren:'`renewals` changes by a rule, after creation.'}},
  r2:{ok:'status',expl:{code:'It never changes, so it is set once in the constructor, not changed by actions.',instr:'The customer may replace the instructions with any new text, so a validating setter fits.',status:'Its values follow a fixed order, so action methods enforce the order.'},mis:{code:'The tracking code does not change at all.',instr:'Callers may freely choose new instructions.'},answer:'`status`: it moves only forward, packed then shipped then delivered, so methods such as `ship()` and `deliver()` should apply that rule.'}}),
 /* main's Thermostat task (Activity 3 there): its five checks, grouped by the three TODOs */
 4:{file:'Thermostat.java',cls:'Thermostat',goals:['field','get','set'],
  /* the getter and setter are read through their declared names: a local copy, a named bound, a private helper */
  norm:[{type:'Thermostat',method:'getTarget'},{type:'Thermostat',method:'setTarget'}],
  done:'No caller can now store a target outside 10 to 30: every change passes through your check, and a refused value leaves the old target in place.',
  checks:[
  {goal:'field',label:'Field `target` is `private`.',fail:'Add `private` to the field.',test:function(m,J){var t=J.type(m,'Thermostat');if(!t)return 'Keep the class named `Thermostat`.';var f=J.field(t,'target');if(!f)return 'Keep the field `target`.';return J.access(f)==='private'||'Add `private` so other classes cannot assign `target` directly.';}},
  {goal:'get',label:'A public getter `int getTarget()` returns `target`.',fail:'Add the getter.',test:function(m,J){var x=J.methods(J.type(m,'Thermostat'),'getTarget')[0];if(!x)return 'Add a method named `getTarget`.';if(J.access(x)!=='public')return 'Make `getTarget` public so other classes can read the value.';if(x.type!=='int')return 'Its return type should match the field: `int`.';if(x.params.length)return 'A getter takes no parameters.';if(!x.body||J.has(x.body,['return'])<0||J.vals(x.body).indexOf('target')<0)return 'Return the field `target`.';var gv=J.vals(x.body).join(' ');if(gv!=='return target ;'&&gv!=='return this . target ;')return 'Return the field itself and nothing else, as `getLives()` does in the `Player` example.';return true;}},
  {goal:'set',label:'A public setter `void setTarget(int target)` exists.',fail:'Add the setter.',test:function(m,J){var x=J.methods(J.type(m,'Thermostat'),'setTarget')[0];if(!x)return 'Add a method named `setTarget`.';if(J.access(x)!=='public')return 'Make `setTarget` public.';if(x.type!=='void')return 'A setter returns nothing: `void`.';if(x.params.length!==1||x.params[0].type!=='int')return 'It takes one `int` parameter.';var rv=J.vals(x.body||[]),ri=rv.indexOf('return');if(ri>=0&&rv[ri+1]!==';')return 'A `void` method cannot return a value; remove the value after `return`.';return true;}},
  {goal:'set',label:'The setter throws `IllegalArgumentException` for values below 10 and above 30.',fail:'Check both ends of the range and throw.',test:function(m,J){var x=J.methods(J.type(m,'Thermostat'),'setTarget')[0];if(!x||!x.body)return false;var p=x.params[0].name,b=x.body;if(J.has(b,['if','('])<0)return 'Add an `if` that tests the parameter.';if(J.has(b,['throw','new','IllegalArgumentException','('])<0)return 'Inside the `if`, throw `new IllegalArgumentException("...")`.';
    function any(ts,ps){return ps.some(function(q){return J.has(ts,q)>=0;});}
    function split(ts,op){var out=[[]],d=0;ts.forEach(function(k){if(k.v==='('||k.v==='[')d++;else if(k.v===')'||k.v===']')d--;if(d===0&&k.v===op)out.push([]);else out[out.length-1].push(k);});return out;}
    function throws(st){if(!st)return false;if(st.kind==='block')return J.top(st.body).some(throws);return st.kind==='stmt'&&J.vals(st.toks)[0]==='throw';}
    var LO=[[p,'<','10'],['10','>',p],[p,'<=','9']],HI=[[p,'>','30'],['30','<',p],[p,'>=','31']],LOK=[[p,'>=','10'],['10','<=',p],[p,'>','9']],HOK=[[p,'<=','30'],['30','>=',p],[p,'<','31']];
    var S=J.top(b),low=false,high=false,why=null;
    S.forEach(function(st){if(st.kind==='stmt'&&J.vals(st.toks)[0]==='throw')why=why||'A `throw` outside any `if` refuses every value; put it inside the `if` that tests `'+p+'`.';});
    /* A bad-value test governs a throw in its then branch; an in-range test joined with && governs a throw in its else branch */
    function walk(st){if(!st||st.kind!=='if')return;var ors=split(st.cond,'||');
      var cv=J.vals(st.cond);
      if(throws(st.then)&&cv[0]==='!'&&cv[1]==='('&&cv[cv.length-1]===')'){var inner=st.cond.slice(2,-1);if(split(inner,'||').length===1&&any(inner,LOK)&&any(inner,HOK)){low=true;high=true;}walk(st.els);return;}
      if(throws(st.then))ors.forEach(function(d){if(split(d,'&&').length>1){if(any(d,LO)&&any(d,HI))why=why||'Joined with `&&`, the test needs a value below 10 and above 30 at once, which never happens; join the two tests with `||`.';return;}if(any(d,LO))low=true;if(any(d,HI))high=true;});
      else if(throws(st.els)){if(ors.length>1){if(any(st.cond,LOK)&&any(st.cond,HOK))why=why||'Joined with `||`, every `int` passes this test; a value in range is 10 or more and 30 or less, so join the two tests with `&&`.';}
        else split(st.cond,'&&').forEach(function(c){if(any(c,LOK))low=true;if(any(c,HOK))high=true;});}
      walk(st.els);}
    S.forEach(function(st){if(st.kind==='if'&&p==='target'&&J.has(st.cond,['this','.','target'])>=0)why=why||'The test reads `this.target`, the value already stored; test the parameter `target`, the new value, instead.';});
    S.forEach(function(st){if(st.kind!=='if')return;if(any(st.cond,[[p,'<=','10'],['10','>=',p]]))why=why||'This test also refuses 10, which is allowed: below 10 means less than 10.';if(any(st.cond,[[p,'>=','30'],['30','<=',p]]))why=why||'This test also refuses 30, which is allowed: above 30 means more than 30.';});
    S.forEach(walk);if(why)return why;
    /* a helper the reader cannot follow (more than one return statement) is not a try */
    /* bounds computed with arithmetic are not evaluated here: not supported, never a wrong-bound diagnosis */
    if(!(low&&high)&&S.some(function(st){return st.kind==='if'&&J.vals(st.cond).some(function(v){return v==='+'||v==='-'||v==='*'||v==='/'||v==='%';});}))return J.limit('bounds computed with arithmetic. Compare `'+p+'` with 10 and 30 written as numbers or as constants.',x.body[0].p);
    if(x.opaque&&!(low&&high))return J.limit('a helper method with more than one statement. Test `'+p+'` in the setter, or in a helper that is one `return` statement.',x.body[0].p);
    if(!low&&!high)return 'Compare the parameter `'+p+'` with 10 and with 30 in the `if` that throws; 10 and 30 themselves are allowed.';if(!low)return 'Values below 10 still get through.';if(!high)return 'Values above 30 still get through.';return true;}},
  {goal:'set',label:'The setter stores the value only after the check.',fail:'Assign the field after the `if`.',test:function(m,J){var x=J.methods(J.type(m,'Thermostat'),'setTarget')[0];if(!x||!x.body)return false;var p=x.params[0].name,set=J.has(x.body,['this','.','target','=',p]);if(set<0&&p!=='target')set=J.has(x.body,['target','=',p]);var sv=J.vals(x.body);if(set>=0){var after=sv[set+(sv[set]==='this'?5:3)];if(after!==';')return 'Store the parameter itself, unchanged, as `setLives` does in the `Player` example.';}if(set<0){if(p==='target'&&J.has(x.body,['target','=','target'])>=0)return 'Without `this.` the parameter is assigned to itself; write `this.target`.';return 'Store the parameter in the field.';}
    function throws(st){if(!st)return false;if(st.kind==='block')return J.top(st.body).some(throws);return st.kind==='stmt'&&J.vals(st.toks)[0]==='throw';}
    function stores(st){return !!st&&(J.has(st.toks,['this','.','target','=',p])>=0||(p!=='target'&&J.has(st.toks,['target','=',p])>=0));}
    /* An in-range test may store in its then branch when its else branch throws, if nothing before it and nothing in that else branch stores the value */
    var S=J.top(x.body),g=-1;for(var k=0;k<S.length&&g<0;k++)if(S[k].kind==='if'&&stores(S[k].then)&&throws(S[k].els))g=k;
    if(g>=0)return S.slice(0,g).some(stores)||stores(S[g].els)?'Store the value after the check, so a refused value never reaches the field.':true;
    var th=J.vals(x.body).lastIndexOf('throw');if(th<0||set<th)return 'Store the value after the check, so a refused value never reaches the field.';return true;}}]}}
};
