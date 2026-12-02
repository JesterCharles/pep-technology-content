/* exc-runner: the exceptions-and-logging practice-editor runner, extracted byte-for-byte from main's pages (the
   shared "Java practice editor shell" in every topic of the module, identical in all five; sha256 of the extracted
   text c42e3bba0918256a9ee368de21d2fe4a3821297b0fd74fe6b4be85632c5dbfd7). It tokenizes Java and maps positions to lines; each topic's bounded checker reads those tokens.
   Nothing here compiles or runs real Java. */
var ExcRunner = (function () {
'use strict';
function lex(src){var t=[],re=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(::|->|\|\||&&|[<>=!]=|[A-Za-z_$][\w$]*|\d+|"(?:[^"\\\n]|\\.)*"|.)/g,m;
  while((m=re.exec(src))){if(m[1]!==undefined)t.push({v:m[1],p:m.index});}return t;}
function lineOf(src,pos){return src.slice(0,pos).split('\n').length;}
function sameTokens(a,b){var x=lex(a),y=lex(b);if(x.length!==y.length)return false;for(var i=0;i<x.length;i++)if(x[i].v!==y[i].v)return false;return true;}
return { lex: lex, lineOf: lineOf, sameTokens: sameTokens };
})();
