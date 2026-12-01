/* lesson-editor scaffold adapter, version 3. This is a deterministic, bounded structural validator for four
   supplied Python lesson scaffolds. It never executes learner code and is not a general Python parser. It strips
   comments and string bodies before matching a fixed, line-by-line shape, then checks placeholders, delimiters,
   indentation, order and nesting so required words in inert text or the wrong context cannot earn completion. */
var LESSON_EDITOR_SCAFFOLD=(function(){
function problem(line,kind,msg){return {line:line||1,col:1,kind:kind,msg:msg};}
function scan(src){
  var raw=String(src).replace(/\r\n?/g,'\n').split('\n'),lines=[],errors=[],stack=[],triple=null,triplePrefix='',pend=null;
  for(var n=0;n<raw.length;n++){
    var text=raw[n],i=0,out='',strings=[];strings.prefixes=[];
    if(!pend){text=text.replace(/^[ \t]+/,function(w){return w.replace(/\t/g,'    ');});}
    var indent=(/^ */.exec(text)||[''])[0].length;
    if(!pend&&indent%4&&text.trim()&&!/^\s*#/.test(text)){errors.push(problem(n+1,'limit','This practice editor reads indentation in steps of four spaces; indent this line by a multiple of four.'));}
    while(i<text.length){
      if(triple){
        var end=text.indexOf(triple,i);
        if(end<0){i=text.length;continue;}
        strings.push('');strings.prefixes.push(triplePrefix);out+='S';i=end+3;triple=null;continue;
      }
      var ch=text[i];
      if(ch==='#')break;
      var q=null,prefix=0;
      if((ch==='"'||ch==="'")){q=ch;}
      else if(/[rRuUbBfF]/.test(ch)){
        var j=i;while(j<text.length&&/[rRuUbBfF]/.test(text[j])&&j-i<2)j++;
        if(text[j]==='"'||text[j]==="'"){q=text[j];prefix=j-i;}
      }
      if(q){
        var lit=text.slice(i,i+prefix).toLowerCase();i+=prefix;
        if(text.slice(i,i+3)===q+q+q){triple=q+q+q;triplePrefix=lit;i+=3;continue;}
        i++;var value='',closed=false;
        while(i<text.length){
          if(text[i]==='\\'&&i+1<text.length){value+=text.slice(i,i+2);i+=2;continue;}
          if(text[i]===q){i++;closed=true;break;}
          value+=text[i++];
        }
        if(!closed){errors.push(problem(n+1,'error','Close the string literal before the end of the line.'));break;}
        strings.push(value);strings.prefixes.push(lit);out+='S';continue;
      }
      if('([{'.indexOf(ch)>=0)stack.push({ch:ch,line:n+1});
      else if(')]}'.indexOf(ch)>=0){
        var want={')':'(',']':'[','}':'{'}[ch],open=stack.pop();
        if(!open||open.ch!==want)errors.push(problem(n+1,'error','Close each bracket and parenthesis you open.'));
      }
      out+=ch;i++;
    }
    var code=out.trim();
    if(pend){if(code){pend.code+=' '+code;for(var si=0;si<strings.length;si++){pend.strings.push(strings[si]);pend.strings.prefixes.push(strings.prefixes[si]);}}}
    else if(code){pend={line:n+1,indent:indent,code:code,strings:strings};}
    if(pend&&!stack.length&&!triple){lines.push(pend);pend=null;}
  }
  if(pend)lines.push(pend);
  if(triple)errors.push(problem(raw.length,'error','Close the triple-quoted string.'));
  if(stack.length)errors.push(problem(stack[stack.length-1].line,'error','Close each bracket and parenthesis you open.'));
  return {lines:lines,errors:errors};
}
function rule(indent,re,label,strings,nudge){return {indent:indent,re:re,label:label,strings:strings,nudge:nudge};}
var SHAPES={
  functions:[
    rule(0,/^def\s+describe\s*\(\s*room\s*:\s*str\s*,\s*nights\s*:\s*int\s*=\s*1\s*,\s*\*parts(?:\s*:\s*[^,()]+)?\s*,\s*\*\*fields(?:\s*:\s*[^,()]+)?\s*,?\s*\)\s*->\s*(?:tuple|Tuple)(?:\[[^:]*\])?\s*:$/,'the annotated describe signature at top level',null,function(c){if(!/->/.test(c)){return 'Add a return type hint after the closing parenthesis, before the colon.';}if(!/\*\s*parts/.test(c)||!/\*\*\s*fields/.test(c)){return 'Add the two collecting parameters that the return line names.';}if(!/room\s*:/.test(c)||!/nights\s*:/.test(c)){return 'Add a type hint on room and on nights; for nights, the hint goes before its default.';}return null;}),
    rule(4,/^return\s+room\s*,\s*nights\s*,\s*parts\s*,\s*fields$/,'the supplied return inside describe'),
    rule(0,/^values\s*=\s*\[[^\]]+\]$/,'the supplied values list at top level'),
    rule(0,/^options\s*=\s*\{[^}]+\}$/,'the supplied options dict at top level'),
    rule(0,/^result\s*=\s*describe\s*\(\s*\*values\s*,\s*\*\*options\s*\)$/,'the unpacked describe call at top level'),
    rule(0,/^booking\s*=\s*describe\s*\(\s*nights\s*=\s*[^,()=]+?\s*,\s*room\s*=\s*S\s*,?\s*\)$/,'a describe call by keyword at top level, naming nights before room',function(s){return s.length===1&&s[0].trim().length>0;},function(c){if(!/^booking\s*=\s*describe\s*\(/.test(c)){return null;}if(/^booking\s*=\s*describe\s*\(\s*room\s*=/.test(c)){return 'Name nights first, then room: keyword arguments can come in any order, and this call shows it.';}if(!/\bnights\s*=/.test(c)||!/\broom\s*=/.test(c)){return 'Pass both arguments by name, nights first: nights=... then room=....';}return null;})
  ],
  exceptions:[
    rule(0,/^import\s+logging$/,'the logging import'),
    rule(0,/^logger\s*=\s*logging\.getLogger\s*\(\s*__name__\s*\)$/,'the module logger at top level'),
    rule(0,/^class\s+OutOfStock\s*\(\s*Exception\s*\)\s*:$/,'the supplied OutOfStock class'),
    rule(4,/^pass$/,'the OutOfStock class body'),
    rule(0,/^def\s+reserve\s*\(\s*requested\s*,\s*left\s*\)\s*:$/,'the supplied reserve function'),
    rule(4,/^try\s*:$/,'try inside reserve'),
    rule(8,/^if\s+requested\s*>\s*left\s*:$/,'the stock check inside try'),
    rule(12,/^raise\s+OutOfStock\s*\(.*S.*\)$/,'raise OutOfStock with a message',function(s){return s.length>=1&&s.some(function(x){return x.trim().length>0;});}),
    rule(4,/^except\s+OutOfStock(?:\s+as\s+[A-Za-z_]\w*)?\s*:$/,'except OutOfStock aligned with try',null,function(c){if(/^except\s*(?:\(?\s*(?:Exception|BaseException)\b[^:]*)?:$/.test(c)){return 'Catch OutOfStock by name here: a bare except or except Exception would also hide unrelated bugs.';}return null;}),
    rule(8,/^logger\.(?:exception\s*\(\s*S(?:\s*,\s*[^=]+?)*\s*\)|error\s*\(\s*S(?:\s*,\s*[^=]+?)*\s*,\s*exc_info\s*=\s*True\s*\))$/,'logger.exception inside the handler',function(s){return s.length>=1&&s[0].length>0;},function(c){if(/^logger\.error\s*\(/.test(c)&&!/exc_info/.test(c)){return 'logger.error on its own leaves out the traceback: use logger.exception here, or pass exc_info=True.';}return null;}),
    rule(4,/^else\s*:$/,'else aligned with try'),
    rule(8,/^logger\.info\s*\(\s*S(?:\s*,\s*.+?)?\s*\)$/,'the supplied success action inside else'),
    rule(4,/^finally\s*:$/,'finally aligned with try'),
    rule(8,/^logger\.debug\s*\(\s*S(?:\s*,\s*.+?)?\s*\)$/,'the supplied cleanup action inside finally')
  ],
  scripts:[
    rule(0,/^import\s+sys$/,'the sys import'),
    rule(0,/^def\s+main\s*\(\s*argv\s*\)\s*:$/,'main at top level'),
    rule(4,/^if\s+len\s*\(\s*(?:sys\.)?argv\s*\)\s*(?:<\s*2|<=\s*1|==\s*1|!=\s*2)\s*:$/,'the missing-argument guard inside main'),
    rule(8,/^(?:print\s*\(\s*(?:[^=]*?,\s*)?file\s*=\s*sys\.stderr\s*\)|sys\.stderr\.write\s*\(.*S.*\))$/,'a usage message printed to sys.stderr inside the guard',function(s){return s.some(function(x){return x.trim().length>0;});}),
    rule(8,/^(?:return\s+[1-9][0-9]*|(?:sys\.exit|raise\s+SystemExit)\s*\(\s*[1-9][0-9]*\s*\))$/,'a non-zero result inside the missing-argument guard'),
    rule(4,/^print\s*\(\s*S\s*,\s*argv\s*\[\s*1\s*\]\s*\)$/,'the supplied success output inside main'),
    rule(4,/^return\s+0$/,'the supplied success result inside main'),
    rule(0,/^if\s+__name__\s*==\s*S\s*:$/,'the __name__ guard at top level',function(s){return s.length===1&&s[0]==='__main__';},function(c,ind){if(!ind&&/^(?:(?:sys\.exit|raise\s+SystemExit)\s*\(\s*)?main\s*\(/.test(c)){return 'At top level this call also runs main when another file imports summary.py: put it inside the __name__ guard.';}return null;}),
    rule(4,/^(?:sys\.exit|raise\s+SystemExit)\s*\(\s*main\s*\(\s*sys\.argv\s*\)\s*\)$/,'sys.exit(main(sys.argv)) inside the __name__ guard')
  ],
  pytest:[
    rule(0,/^import\s+pytest$/,'the pytest import'),
    rule(0,/^from\s+seats\s+import\s+seats_left$/,'the supplied seats_left import'),
    rule(0,/^def\s+test_some_taken\s*\(\s*\)\s*:$/,'test_some_taken at top level'),
    {indent:4,re:/^assert\s+(?:seats_left\s*\([^)]*\)\s*==\s*[^=]+|[^=]+==\s*seats_left\s*\([^)]*\))$/,label:'a plain assert inside test_some_taken',block:/^(?:assert\s+[^=]+==[^=]+|[A-Za-z_]\w*\s*=\s*seats_left\s*\([^)]*\))$/},
    rule(0,/^def\s+test_bad_input\s*\(\s*\)\s*:$/,'test_bad_input at top level'),
    rule(4,/^with\s+pytest\.raises\s*\(\s*ValueError\s*(?:,\s*match\s*=\s*S\s*)?\)\s*:$/,'pytest.raises(ValueError) inside test_bad_input'),
    rule(8,/^seats_left\s*\([^)]*\)$/,'the supplied bad-input call inside pytest.raises'),
    rule(0,/^@pytest\.fixture(?:\s*\(\s*\))?$/,'@pytest.fixture directly above capacity'),
    rule(0,/^def\s+capacity\s*\(\s*\)\s*:$/,'the capacity fixture function at top level'),
    rule(4,/^return\s+10$/,'the supplied fixture value'),
    rule(0,/^@pytest\.mark\.parametrize\s*\(\s*(?:S|[\(\[]\s*S\s*,\s*S\s*,?\s*[\)\]])\s*,\s*[\[\(][\s\S]+[\]\)]\s*,?\s*\)$/,'@pytest.mark.parametrize directly above test_left',function(s){return (s.length===1&&s[0].replace(/\s/g,'')==='taken,left')||(s.length===2&&s[0]==='taken'&&s[1]==='left');}),
    rule(0,/^def\s+test_left\s*\(\s*capacity\s*,\s*taken\s*,\s*left\s*\)\s*:$/,'the parametrized test signature'),
    rule(4,/^assert\s+seats_left\s*\(\s*capacity\s*,\s*taken\s*\)\s*==\s*left$/,'the supplied assertion inside test_left')
  ]
};
function validate(src,lesson){
  var result=scan(src),problems=result.errors.slice(),lines=result.lines,shape=SHAPES[lesson];
  if(!shape)return [problem(1,'limit','This practice editor does not recognise this exercise.')];
  for(var p=0;p<lines.length;p++)if(/\b___\b/.test(lines[p].code))problems.push(problem(lines[p].line,'limit','Replace every ___ placeholder.'));
  if(problems.length)return problems;
  var file={functions:'functions.py',exceptions:'inventory.py',scripts:'summary.py',pytest:'test_seats.py'}[lesson];
  lines=lines.reduce(function(a,l){var d=0,c,ch;if((lesson==='scripts'&&!l.indent&&/^if\s+__name__\s*==\s*S\s*:/.test(l.code)))for(c=0;c<l.code.length;c++){ch=l.code[c];if('([{'.indexOf(ch)>=0)d++;else if(')]}'.indexOf(ch)>=0)d--;else if(ch===':'&&!d)break;}
    var rest=((lesson==='scripts'&&!l.indent&&/^if\s+__name__\s*==\s*S\s*:/.test(l.code))&&c<l.code.length)?l.code.slice(c+1).trim():'';
    if(!rest){a.push(l);return a;}var head=l.code.slice(0,c+1),n=(head.match(/\bS\b/g)||[]).length;
    a.push({line:l.line,indent:l.indent,code:head,strings:l.strings.slice(0,n)},{line:l.line,indent:l.indent+4,code:rest,strings:l.strings.slice(n)});return a;},[]);
  var j=0;
  for(var i=0;i<shape.length;i++){
    var got=lines[j],want=shape[i];
    if(!got)return [problem(lines.length?lines[lines.length-1].line:1,'limit','Still needed after this line: '+want.label+'.')];
    if(want.block){var k=j,as=0,calls=0;while(k<lines.length&&lines[k].indent===want.indent&&want.block.test(lines[k].code)){if(/^assert\s/.test(lines[k].code))as++;if(/\bseats_left\s*\(/.test(lines[k].code))calls++;k++;}
      if(k>j&&as&&calls){j=k;continue;}}
    if(got.indent!==want.indent||!want.re.test(got.code)||(want.strings&&!want.strings(got.strings))){
      var nd=want.nudge?want.nudge(got.code,got.indent):null;
      return [problem(got.line,'limit',nd||('Expected here: '+want.label+'. If this line already does that another valid way, this practice editor does not recognise that form.'))];
    }
    j++;
  }
  if(j<lines.length)return [problem(lines[j].line,'limit','This practice editor reads '+file+' as the supplied lines only and does not recognise this extra line.')];
  return [];
}
function make(spec){
  var lesson=spec.lesson;
  return {
    id:'python-scaffold',version:'3',language:'Python',
    kindLabels:{error:'Error',limit:'Still needed',hint:'Hint'},
    check:function(src){var problems=validate(src,lesson);return {problems:problems,program:String(src)};},
    notRun:function(problems){return {status:problems.some(function(p){return p.kind==='error';})?'syntax':'limit',lines:['Not run: '+problems.length+(problems.length===1?' thing to fix.':' things to fix.'),'This practice editor checks the structure of '+({functions:'functions.py',exceptions:'inventory.py',scripts:'summary.py',pytest:'test_seats.py'}[lesson]||'this file')+'; it does not run it.'],summary:'Not run. '+problems.length+(problems.length===1?' thing to fix.':' things to fix.')};},
    run:function(program,calls){var lines=['Your file has every required part, in the right place.','This practice editor checks the structure of your file; it does not run it.'].concat((calls&&calls.successLines)||[]);return {status:'pass',lines:lines,results:[],summary:'File complete. '+((calls&&calls.summary)||'Required Python structures found.')};}
  };
}
return {id:'python-scaffold',version:'3',make:make,validate:validate};
})();
