var TOPIC={
acts:['guess','sort','share','report'],
predict:{correct:'b',
 why:{
 a:'<code>toUpperCase()</code> does not change the string <code>s</code> refers to; it returns the result.',
 b:'A <code>String</code> can never change. <code>toUpperCase()</code> returns the upper-case result as its value, and this code throws that result away, so <code>s</code> still refers to <code>"java"</code>.',
 c:'Java lets you call a method and ignore what it returns.',
 d:'Nothing empties <code>s</code>; it still refers to <code>"java"</code>.'}},
code:{
 /* main's lane sort, Activity 2 there too */
 2:MJ.lanes(2,{lanes:[{id:'same',label:'Original unchanged; result returned'},{id:'mut',label:'Changes the object itself'}],
  items:[
   {n:'`s.toUpperCase()`',lane:'same',ok:'It returns the upper-case result; `s` is unchanged.',w:{mut:'A `String` cannot change; the result is returned instead.'}},
   {n:'`sb.append("!")`',lane:'mut',ok:'`append` adds to the builder itself and returns that same builder.',w:{same:'`StringBuilder` is mutable: `append` changes the builder.'}},
   {n:'`sb.toString()`',lane:'same',ok:'`toString` only reads the builder and returns a new `String`; `sb` is unchanged.',w:{mut:'Not every `StringBuilder` method edits the builder: `toString` only reads it.'}},
   {n:'`sb.reverse()`',lane:'mut',ok:'`reverse` reorders the characters inside the builder.',w:{same:'On a `StringBuilder`, `reverse` changes the builder\'s own contents.'}},
   {n:'`s.concat("!")`',lane:'same',ok:'It returns the joined string; `s` is unchanged.',w:{mut:'Even joining returns a result: `s` itself stays as it was.'}},
   {n:'`s.trim()`',lane:'same',ok:'It returns the string without leading and trailing spaces, possibly the same string when there are none; `s` is never altered.',w:{mut:'`trim` cannot remove anything from `s` itself; it returns a result.'}},
   {n:'`sb.insert(0, "x")`',lane:'mut',ok:'`insert` puts characters into the builder itself.',w:{same:'`insert` edits the builder in place.'}}],
  done:'No `String` method changes the string it is called on; `StringBuilder` methods such as `append` change the builder.'}),
 /* main's interview MCQ, Activity 4 there */
 3:MJ.mcq(3,{
  r1:{ok:'hi',expl:{hi:'`a + "!"` made a new string and moved only `a`; `b` still refers to the unchanged `"hi"`.',hibang:'That would need the shared string to change, which a `String` never does.','null':'`b` was given the reference to `"hi"` and never changed.',err:'Every line is legal Java.'},mis:{hibang:'`a + "!"` creates a new string; it does not edit the shared one.','null':'`b` still refers to `"hi"`.',err:'Every line here compiles.'}},
  r2:{ok:'hibang',expl:{hi:'`append` changed the one builder that both variables refer to.',hibang:'Both variables refer to the same builder, and `append` changed it in place.','null':'`b` refers to the builder created on the first line.',err:'`println` accepts a `StringBuilder` and prints its contents.'},mis:{hi:'`append` changes the shared builder itself.','null':'`b` refers to the same builder as `a`.',err:'Every line here compiles.'},answer:'`hi!`: `a` and `b` refer to one mutable builder, and `append` changed it.'}}),
 /* main's Report task (Activity 3 there): its five checks, grouped by the three TODOs (the signature check goes with the return) */
 4:{file:'Report.java',cls:'Report',goals:['builder','append','ret'],
  /* numbers is read through its declared names: a renamed parameter (mapped back to n), a helper that appends, a local */
  norm:[{type:'Report',method:'numbers',params:['n'],reads:[1,2,3,4]}],
  done:'One builder now grows in place on every pass, and a single `toString()` at the end produces the finished `String`.',
  checks:[
  {goal:'ret',label:'`static String numbers(int n)` is still declared.',fail:'Keep the method\'s signature.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x)return 'Keep the method `numbers` in class `Report`.';if(x.type!=='String'||x.mods.indexOf('static')<0||x.params.length!==1||x.params[0].type!=='int')return 'Keep the signature `static String numbers(int n)`.';if(!x.body)return 'Keep the method body.';return true;}},
  {goal:'builder',label:'A `StringBuilder` is created with `new` before the loop.',fail:'Create the builder before `for`.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;/* no builder created anywhere in the class: the text is still rebuilt as Strings, whatever else is unresolved (F3d, COS-R5-STR-01) */if(J.anywhere&&!J.anywhere(m,['new','StringBuilder']))return J.sure('Create a builder with `new StringBuilder()`: nothing in the class creates one, so the text is still rebuilt as a new `String` each time.');var nb=J.has(x.body,['new','StringBuilder','(']),f=J.has(x.body,['for','(']);if(f<0)return 'Keep the `for` loop.';if(nb<0)return 'Create a builder with `new StringBuilder()`.';if(nb>f)return J.sure('Create the builder once, before the loop, not on every pass.');
    /* A new builder inside the loop starts empty on every pass, which is the mistake this activity is about */
    var d=J.has(x.body,['=','new','StringBuilder']),bn=d>0?J.vals(x.body)[d-1]:null;if(bn&&J.has(J.block(x.body,'for'),[bn,'=','new','StringBuilder'])>=0)return J.sure('Create the builder once, before the loop: a new builder inside the loop starts empty on every pass, so the earlier numbers are lost.');return true;}},
  {goal:'append',label:'The loop body calls `append` on the builder.',fail:'Append each piece inside the loop.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;var f=J.has(x.body,['for','(']);if(f<0)return 'Keep the `for` loop.';if(J.vals(x.body).slice(f,f+15).join(' ')!=='for ( int i = 1 ; i <= n ; i ++ ) {'){
      /* A counting header the checker can work out, `for (int i = A; i < or <= n, n + k, n - k or a fixed number; i++)`, whose body adds `i` unchanged, must still add 1 to n */
      var hv=J.vals(x.body).slice(f),V=hv[3],A=+hv[5],z=9,c=0;if(hv[2]==='int'&&/^[A-Za-z_$][\w$]*$/.test(V)&&hv[4]==='='&&/^-?\d+$/.test(hv[5])&&hv[6]===';'&&hv[7]===V&&(hv[8]==='<'||hv[8]==='<=')&&(hv[z]==='n'||/^\d+$/.test(hv[z]))){var lit=hv[z]!=='n';z++;if((hv[z]==='+'||hv[z]==='-')&&/^\d+$/.test(hv[z+1])){c=(hv[z]==='+'?1:-1)*hv[z+1];z+=2;}if(hv[8]==='<')c--;
        var bw=J.vals(J.block(x.body,'for')||[]),adj=bw.some(function(w,k){return w===V&&(/^[-+*\/%]$/.test(bw[k+1]||'')&&/^\d/.test(bw[k+2]||'')||/^[-+*\/%]$/.test(bw[k-1]||'')&&/^\d/.test(bw[k-2]||''));});
        if(hv[z]===';'&&hv[z+1]===V&&hv[z+2]==='++'&&hv[z+3]===')'&&!adj&&(lit||A!==1||c!==0))return J.sure('This loop header changes which numbers are added: the loop must still add each number from 1 to `n`, so `numbers(3)` returns `"1,2,3,"`.');}
      return J.limit('a changed loop header. Keep the loop exactly as it was: `for (int i = 1; i <= n; i++)` with its body in braces.',x.body[f].p);}
    var b=J.block(x.body,'for');if(J.has(b,['.','append','('])<0)return 'Inside the loop, add each piece with `append`.';
    var nb=J.has(x.body,['=','new','StringBuilder']),name=nb>0?J.vals(x.body)[nb-1]:null;if(name&&J.has(b,[name,'.','append','('])<0)return J.sure('Append to the builder you created before the loop, `'+name+'`, so every pass adds to the same text.');
    var w=J.vals(b);if(w.indexOf('i')<0||!(w.indexOf('","')>=0||w.indexOf("','")>=0))return 'Each pass must add the number and then a comma, as the old line did, so `numbers(3)` still returns `"1,2,3,"`.';return true;}},
  {goal:'append',label:'The loop no longer rebuilds a `String`.',fail:'Remove the string reassignment from the loop.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;var b=J.block(x.body,'for');if(!b)return false;
    /* Any reassignment of a String local inside the loop makes a new String each pass, whatever builds the right-hand side */
    var v=J.vals(x.body),names=[];for(var k=0;k+2<v.length;k++)if(v[k]==='String'&&/^[A-Za-z_$][\w$]*$/.test(v[k+1])&&(v[k+2]==='='||v[k+2]===';'||v[k+2]===','))names.push(v[k+1]);
    var w=J.vals(b);for(var q=0;q+1<w.length;q++)if(names.indexOf(w[q])>=0&&(w[q+1]==='='||w[q+1]==='+=')&&w[q-1]!=='String'&&w[q-1]!=='.')return J.sure('Reassigning `'+w[q]+'` inside the loop still builds a new `String` each pass; append to the builder instead.');
    return true;}},
  {goal:'ret',label:'The method returns the builder\'s contents with `toString()`.',fail:'Return a `String` made from the builder.',test:function(m,J){var x=J.methods(J.type(m,'Report'),'numbers')[0];if(!x||!x.body)return false;var v=J.vals(x.body),nb=J.has(x.body,['StringBuilder','*','=','new','StringBuilder']);if(nb<0)nb=J.has(x.body,['var','*','=','new','StringBuilder']);if(nb<0)return 'Declare the builder as `StringBuilder name = new StringBuilder();`';var name=v[nb+1],ret=['return',name,'.','toString','(',')'];
    /* The return must be its own statement after the loop, so the loop finishes and the method always returns */
    var S=J.top(x.body),f=-1;for(var k=0;k<S.length;k++)if(S[k].kind==='for')f=k;
    if(J.has(J.block(x.body,'for'),['return'])>=0)return J.sure('Return `'+name+'.toString()` after the loop ends, as a statement of its own; a `return` inside the loop stops after one pass.');
    if(f>=0)for(var q=f+1;q<S.length;q++){var sv=J.vals(S[q].toks);if(J.has(S[q].toks,ret)===0)return true;
      /* Other valid ways to make the String from the builder (follow-up F1, COE-R5-STR-01, COS-STR-01) */
      if(['return String . valueOf ( '+name+' ) ;','return new String ( '+name+' ) ;','return "" + '+name+' ;','return '+name+' + "" ;'].indexOf(sv.join(' '))>=0)return true;
      /* The result may go into a String local declared here or earlier (String or var), never back into the builder itself */
      var s0=sv[0]==='final'?1:0,o=(sv[s0]==='String'||sv[s0]==='var')?s0+1:s0,tg=sv[o],decl=o>s0;for(var e=0;!decl&&e+2<v.length;e++)if((v[e]==='String'||v[e]==='var')&&v[e+1]===tg&&(v[e+2]==='='||v[e+2]===';'||v[e+2]===','))decl=true;
      if(decl&&tg!==name&&sv[o+1]==='='&&sv[o+2]===name&&sv[o+3]==='.'&&sv[o+4]==='toString'){for(var r=q+1;r<S.length;r++)if(J.vals(S[r].toks).join(' ')==='return '+sv[o]+' ;')return true;}
      if(sv.join(' ')==='return '+name+' ;')return J.sure('The method promises a `String`, but `'+name+'` is a `StringBuilder`. Turn its contents into a `String` before you return them.');}
    if(J.has(x.body,ret)>=0)return J.sure('Return `'+name+'.toString()` after the loop ends, as a statement of its own; a `return` inside the loop stops after one pass.');return 'After the loop, return the builder\'s contents as a `String`, using the method from the teaching.';}}]}}
};
