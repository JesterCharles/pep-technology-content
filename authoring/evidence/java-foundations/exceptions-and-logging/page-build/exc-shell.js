/* jx-shell: the shared engine's MJ interface over the module's own runner (exc-runner.js) and each topic's bounded
   checker, ported from main's page data. Main's practice editors never compiled or ran real Java: each page supplies a
   checker for one method that applies javac's rules for a small set of exception types and models what that method
   gives for a fixed set of cases. This adapter keeps exactly that and says so:
   - Cases editors, MJ.use(file, {check: fn(src, lib)}): "javac F.java" runs the checker; its compile problems keep
     javac's wording, and its limits are "not supported here". "java" is not a real launch: Run calls the method on
     the page's cases, and the transcript shows each call ("> ratio("4")") and what it gave.
   - Construction editors, MJ.use(file, {construct: fn(src)}): a Check button, no compile and no run; the checker
     reads how the method is built (main's try-with-resources checker).
   Widgets ported from main's shared runtime for the module's non-editor tasks: MJ.lanes (sort each item into a
   lane; one retry per item, then its lane is shown and the row locks) and MJ.mcq (one question, a retry in a second
   form, then the answer is shown, the question locks and x.settled tells the engine to settle the activity as done
   without credit). Topics reach them as x.MJ in apply(x). */
/* ExcExpr (review r1, stage F1): the small expression and statement reader the module's checkers share, so that common
   valid Java inside a handler or a log call (a message built with +, e.getMessage(), a String local, String.valueOf or
   String.format, a static helper method that returns a String) is read and evaluated instead of being reported as the
   learner's syntax error. Anything outside it is a limit ("not supported in this practice editor"), never a javac error.
   Cursor P = {pk(o), adv(), ln(), F(kind, msg, line)} over the checker's tokens. Types: 'String', 'int', 'Path', 'null',
   or 'exc:<Name>' for an exception. Values: strings, numbers, a Path's text, or {name, msg} for an exception; undefined
   while a checker only type-checks a handler that its case does not run. */
var ExcExpr = (function () {
  'use strict';
  var KEYWORD = /^(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|true|false|null|_)$/;
  var OPS = /^(?:-|\*|\/|%|\?|==|!=|<|>|<=|>=|&&|\|\||instanceof|&|\^)$/;
  var LIM = 'not supported in this practice editor: ';
  function decode(token) { var out = '', i = 1, end = token.length - 1, map = { b: '\b', t: '\t', n: '\n', f: '\f', r: '\r', s: ' ', '"': '"', "'": "'", '\\': '\\' }; while (i < end) { var c = token.charAt(i++); if (c !== '\\') { out += c; continue; } if (i >= end) return { error: 'illegal escape character' }; c = token.charAt(i++); if (c === 'u') { while (token.charAt(i) === 'u') i++; var hex = token.slice(i, i + 4); if (!/^[0-9a-fA-F]{4}$/.test(hex)) return { error: 'illegal Unicode escape' }; var cp = parseInt(hex, 16); if ([10, 13, 34, 92].indexOf(cp) >= 0) return { unsupported: 'Unicode escape changes Java tokenization' }; out += String.fromCodePoint(cp); i += 4; continue; } if (/[0-7]/.test(c)) { var oct = c, max = c <= '3' ? 3 : 2; while (oct.length < max && /[0-7]/.test(token.charAt(i))) oct += token.charAt(i++); out += String.fromCodePoint(parseInt(oct, 8)); continue; } if (Object.prototype.hasOwnProperty.call(map, c)) { out += map[c]; continue; } return { error: 'illegal escape character' }; } return { value: out }; }
  function isIdent(v) { return /^[A-Za-z_$][\w$]*$/.test(v || '') && !KEYWORD.test(v); }
  function eat(P, v) { if (P.pk() === v) { P.adv(); return; } P.F('error', "error: '" + v + "' expected"); }
  function ident(P) { var v = P.pk(); if (!isIdent(v)) P.F('error', 'error: <identifier> expected'); P.adv(); return v; }
  function args(P) { eat(P, '('); var a = []; if (P.pk() !== ')') { a.push(expr(P)); while (P.pk() === ',') { P.adv(); a.push(expr(P)); } } eat(P, ')'); return a; }
  function primary(P) {
    var t = P.pk(), l = P.ln(), n;
    if (/^"/.test(t)) { var d = decode(t); if (d.unsupported) P.F('limit', LIM + d.unsupported, l); if (d.error) P.F('error', 'error: ' + d.error, l); P.adv(); n = { k: 'str', v: d.value, l: l }; }
    else if (/^\d+$/.test(t)) { if (/^0\d/.test(t) || /^[A-Za-z_.]/.test(P.pk(1)) && P.tight && P.tight()) P.F('limit', LIM + 'this number literal', l); P.adv(); n = { k: 'int', v: Number(t), l: l }; }
    else if (t === 'null') { P.adv(); n = { k: 'null', l: l }; }
    else if (t === '(') { if (/^[A-Z]/.test(P.pk(1)) && P.pk(2) === ')') P.F('limit', LIM + 'a cast', l); P.adv(); n = expr(P); eat(P, ')'); n = { k: 'paren', e: n, l: l }; }
    else if (t === 'new') { P.F('limit', LIM + 'creating an object inside this expression', l); }
    else if (t === 'this' || t === 'super') { P.F('limit', LIM + t + ' inside this expression', l); }
    else if (isIdent(t)) {
      P.adv();
      if (P.pk() === '(') { n = { k: 'call', m: t, args: args(P), l: l }; }
      else if (/^[A-Z]/.test(t) && P.pk() === '.') { P.adv(); var sm = P.pk(); if (!isIdent(sm) || P.pk(1) !== '(') P.F('limit', LIM + t + '.' + sm, l); P.adv(); n = { k: 'static', cls: t, m: sm, args: args(P), l: l }; }
      else { n = { k: 'name', n: t, l: l }; }
    }
    else if (/^'/.test(t)) { P.F('limit', LIM + 'a char literal', l); }
    else { P.F('error', 'error: illegal start of expression', l); }
    while (P.pk() === '.') { var ml = P.ln(); P.adv(); var m = P.pk(); if (!isIdent(m)) P.F('limit', LIM + 'this member access', ml); P.adv(); if (P.pk() !== '(') P.F('limit', LIM + 'the field ' + m, ml); n = { k: 'call', recv: n, m: m, args: args(P), l: ml }; }
    return n;
  }
  /* expr: primary (+ primary)*, left to right. Other operators are outside this reader: a limit, not "';' expected". */
  function expr(P) { var n = primary(P); while (P.pk() === '+') { var l = P.ln(); P.adv(); n = { k: 'add', a: n, b: primary(P), l: l }; } if (OPS.test(P.pk())) P.F('limit', LIM + "the '" + P.pk() + "' operator here", P.ln()); return n; }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function fq(name, env) { return env.$fq ? env.$fq(name) : name; }
  function excStr(v, env) { return fq(v.name, env) + (v.msg != null ? ': ' + v.msg : ''); }
  function show(t) { return t === 'null' ? '<null>' : String(t).replace(/^exc:/, ''); }
  function assignable(from, to, env) { if (from === to) return true; if (from === 'null') return to !== 'int'; if (/^exc:/.test(from) && /^exc:/.test(to)) return env.$isA ? env.$isA(from.slice(4), to.slice(4)) : false; return false; }
  /* eval: type-checks and, when the inputs are known, computes. Unknown names are javac's "cannot find symbol". */
  function ev(n, env, depth) {
    var F = env.$F, r, a, b;
    switch (n.k) {
      case 'str': return { t: 'String', v: n.v };
      case 'int': return { t: 'int', v: n.v };
      case 'null': return { t: 'null', v: null };
      case 'paren': return ev(n.e, env, depth);
      case 'name': r = has(env.vars, n.n) ? env.vars[n.n] : null; if (!r) F('error', 'error: cannot find symbol: variable ' + n.n, n.l); return r;
      case 'add':
        a = ev(n.a, env, depth); b = ev(n.b, env, depth);
        if (a.t === 'String' || b.t === 'String') { var sa = sv(a, env), sb = sv(b, env); return { t: 'String', v: sa === undefined || sb === undefined ? undefined : sa + sb }; }
        if (a.t === 'int' && b.t === 'int') { return { t: 'int', v: a.v === undefined || b.v === undefined ? undefined : a.v + b.v }; }
        F('error', "error: bad operand types for binary operator '+'", n.l); break;
      case 'static':
        var sargs = n.args.map(function (x) { return ev(x, env, depth); });
        if (n.cls === 'String' && n.m === 'valueOf' && sargs.length === 1) { return { t: 'String', v: sv(sargs[0], env) }; }
        if (n.cls === 'String' && n.m === 'format' && sargs.length >= 1 && sargs[0].t === 'String') {
          var fmt = sargs[0].v, rest = sargs.slice(1); if (fmt === undefined) return { t: 'String', v: undefined };
          if (/%(?![%nsd])/.test(fmt)) F('limit', LIM + 'this String.format pattern', n.l);
          var k = 0, bad = false, out = fmt.replace(/%(%|n|s|d)/g, function (m0, c) { if (c === '%') return '%'; if (c === 'n') return '\n'; var x = rest[k++]; if (!x) { bad = true; return ''; } if (c === 'd' && x.t !== 'int') { bad = true; return ''; } return sv(x, env); });
          if (bad) F('limit', LIM + 'this String.format call', n.l);
          return { t: 'String', v: rest.some(function (x) { return x.v === undefined; }) ? undefined : out };
        }
        if (n.cls === 'Integer' && n.m === 'toString' && sargs.length === 1 && sargs[0].t === 'int') { return { t: 'String', v: sargs[0].v === undefined ? undefined : String(sargs[0].v) }; }
        F('limit', LIM + n.cls + '.' + n.m + '(...)', n.l); break;
      case 'call':
        if (!n.recv) { return callHelper(n, env, depth); }
        r = ev(n.recv, env, depth); var cargs = n.args.map(function (x) { return ev(x, env, depth); }), m = n.m, u = r.v === undefined;
        if (r.t === 'int') F('error', 'error: int cannot be dereferenced', n.l);
        if (r.t === 'null') F('limit', LIM + 'a method call on null', n.l);
        if (/^exc:/.test(r.t)) {
          if (m === 'getMessage' && !cargs.length) return { t: 'String', v: u ? undefined : r.v.msg == null ? null : r.v.msg };
          if (m === 'toString' && !cargs.length) return { t: 'String', v: u ? undefined : excStr(r.v, env) };
          F('limit', LIM + 'the method ' + m + ' here; use getMessage() or the exception itself', n.l);
        }
        if (r.t === 'Path') {
          if (m === 'toString' && !cargs.length) return { t: 'String', v: r.v };
          if (m === 'getFileName' && !cargs.length) return { t: 'Path', v: r.v };
          F('limit', LIM + 'the Path method ' + m + ' here', n.l);
        }
        if (r.t === 'String') {
          if (u || r.v === null) { if (r.v === null) F('limit', LIM + 'a method call on a null String', n.l); }
          if (!cargs.length && { toString: 1, trim: 1, strip: 1, toUpperCase: 1, toLowerCase: 1 }[m]) { return { t: 'String', v: u ? undefined : m === 'toString' ? r.v : m === 'trim' || m === 'strip' ? r.v.trim() : m === 'toUpperCase' ? r.v.toUpperCase() : r.v.toLowerCase() }; }
          if (m === 'length' && !cargs.length) return { t: 'int', v: u ? undefined : r.v.length };
          if (m === 'substring' && (cargs.length === 1 || cargs.length === 2) && cargs.every(function (x) { return x.t === 'int'; })) {
            if (u || cargs.some(function (x) { return x.v === undefined; })) return { t: 'String', v: undefined };
            var s0 = cargs[0].v, s1 = cargs.length === 2 ? cargs[1].v : r.v.length;
            if (s0 < 0 || s1 > r.v.length || s0 > s1) F('limit', LIM + 'a substring index outside the text', n.l);
            return { t: 'String', v: r.v.substring(s0, s1) };
          }
          F('limit', LIM + 'the String method ' + m + ' here', n.l);
        }
        F('limit', LIM + 'the method ' + m + ' here', n.l); break;
    }
    F('limit', LIM + 'this expression', n.l);
  }
  /* The text a value gives in string concatenation (String.valueOf). */
  function sv(x, env) { if (x.v === undefined) return undefined; if (x.t === 'null' || x.v === null) return 'null'; if (/^exc:/.test(x.t)) return excStr(x.v, env); return String(x.v); }
  function callHelper(n, env, depth) {
    var F = env.$F, h = env.$methods && has(env.$methods, n.m) ? env.$methods[n.m] : null;
    /* An editor that shows only statements (logging: the body of main) cannot see the class's other methods: a limit. */
    if (!h) { if (env.$hidden) F('limit', LIM + 'a call to ' + n.m + '(...), a method this editor cannot see; it reads statements inside main only', n.l); F('error', 'error: cannot find symbol: method ' + n.m, n.l); }
    if ((depth || 0) > 20) F('limit', LIM + 'deep recursion', n.l);
    var as = n.args.map(function (x) { return ev(x, env, depth); });
    if (as.length !== h.params.length) F('error', 'error: method ' + n.m + ' cannot be applied to given types', n.l);
    var inner = { vars: {}, $F: F, $methods: env.$methods, $isA: env.$isA, $fq: env.$fq, $hidden: env.$hidden };
    h.params.forEach(function (p, k) { if (!assignable(as[k].t, p.t, env)) F('error', 'error: incompatible types: ' + show(as[k].t) + ' cannot be converted to ' + show(p.t), n.l); inner.vars[p.n] = { t: p.t, v: as[k].v }; });
    return runBody(h, inner, (depth || 0) + 1);
  }
  function runBody(h, env, depth) {
    h.locals.forEach(function (d) { local(d, env, depth); });
    var r = ev(h.ret, env, depth);
    if (!assignable(r.t, h.rt, env)) env.$F('error', 'error: incompatible types: ' + show(r.t) + ' cannot be converted to ' + show(h.rt), h.ret.l);
    return { t: h.rt, v: r.v };
  }
  /* A local declaration: [final] (String | int | var) name = expr; */
  function isLocal(P) { var k = P.pk() === 'final' ? 1 : 0, t = P.pk(k); return (t === 'String' || t === 'int' || t === 'var') && isIdent(P.pk(k + 1)) && P.pk(k + 2) === '='; }
  function parseLocal(P) { var l = P.ln(); if (P.pk() === 'final') P.adv(); var t = P.pk(); P.adv(); var nm = ident(P); eat(P, '='); var e = expr(P); eat(P, ';'); return { k: 'local', t: t, n: nm, e: e, l: l }; }
  function local(d, env, depth) {
    var F = env.$F;
    if (has(env.vars, d.n)) F('error', 'error: variable ' + d.n + ' is already defined in method ' + (env.$sig || 'here'), d.l);
    var r = ev(d.e, env, depth), t = d.t === 'var' ? r.t : d.t;
    if (d.t === 'var' && r.t === 'null') F('error', "error: cannot infer type for local variable " + d.n, d.l);
    if (!assignable(r.t, t, env)) F('error', 'error: incompatible types: ' + show(r.t) + ' cannot be converted to ' + show(t), d.l);
    env.vars[d.n] = { t: t, v: r.v };
  }
  /* A print statement: System.out|err.println(expr?); returns {k:'print', e, err}. */
  function isPrint(P) { return P.pk() === 'System' && P.pk(1) === '.' && (P.pk(2) === 'out' || P.pk(2) === 'err') && P.pk(3) === '.'; }
  function parsePrint(P) { var l = P.ln(); P.adv(); P.adv(); var s = P.pk(); P.adv(); P.adv(); if (P.pk() !== 'println' && P.pk() !== 'print') P.F('limit', LIM + 'System.' + s + '.' + P.pk() + '; use println', l); var nl = P.pk() === 'println'; P.adv(); var a = args(P); eat(P, ';'); if (a.length > 1) P.F('error', 'error: no suitable method found for println', l); return { k: 'print', e: a[0] || null, err: s === 'err', nl: nl, l: l }; }
  function runPrint(st, env, out) { var x = st.e ? ev(st.e, env) : { t: 'String', v: '' }; var v = sv(x, env); if (out && v !== undefined) out.push(v); }
  /* A helper method after its header: params already read; body { locals; return expr; }. Types String and int. */
  function typeName(P, ok) { var t = P.pk(), l = P.ln(); if (/^[A-Za-z_$][\w$]*$/.test(t) && P.pk(1) === '.') P.F('limit', LIM + 'a qualified type name', l); if (t === 'String' || t === 'int' || t === 'Path') { P.adv(); return t; } if (ok && ok(t)) { P.adv(); return 'exc:' + t; } P.F('limit', LIM + 'the type ' + t + ' here', l); }
  function parseParams(P, ok) { eat(P, '('); var ps = []; if (P.pk() !== ')') { do { if (ps.length) P.adv(); if (P.pk() === 'final') P.adv(); var t = typeName(P, ok), nm = ident(P); ps.forEach(function (q) { if (q.n === nm) P.F('error', 'error: variable ' + nm + ' is already defined'); }); ps.push({ t: t, n: nm }); } while (P.pk() === ','); } eat(P, ')'); return ps; }
  function parseHelperBody(P) { eat(P, '{'); var locals = []; while (isLocal(P)) locals.push(parseLocal(P)); if (P.pk() !== 'return') P.F('limit', LIM + 'a helper method here holds String locals and one return statement'); var rl = P.ln(); P.adv(); var e = expr(P); e.l = e.l || rl; eat(P, ';'); eat(P, '}'); return { locals: locals, ret: e }; }
  /* Modifiers before a method: access, static, final, in any order. */
  function modifiers(P) { var m = {}; while (/^(public|private|protected|static|final)$/.test(P.pk())) { var v = P.pk(); if (m[v]) P.F('error', 'error: repeated modifier'); m[v] = 1; P.adv(); } if ((m['public'] ? 1 : 0) + (m['private'] ? 1 : 0) + (m['protected'] ? 1 : 0) > 1) P.F('error', 'error: illegal combination of modifiers'); return m; }
  /* Leading import lines are read and ignored (the checkers use simple names). */
  function imports(P) { while (P.pk() === 'import') { var l = P.ln(); P.adv(); if (P.pk() === 'static') P.F('limit', LIM + 'a static import', l); ident(P); while (P.pk() === '.') { P.adv(); if (P.pk() === '*') { P.adv(); break; } ident(P); } eat(P, ';'); } }
  /* A helper declared in the file: checks its body once with unknown parameter values. */
  function helper(P, mods, env) {
    var l = P.ln(), rt = P.pk(); if (rt === 'void' || !(rt === 'String' || rt === 'int')) P.F('limit', LIM + 'a helper method here returns String or int', l); P.adv();
    var nm = ident(P), ps = parseParams(P, env.$excType), b = parseHelperBody(P);
    if (!mods['static']) P.F('limit', LIM + 'a helper method here must be static, like the method that calls it', l);
    if (has(env.$methods, nm)) P.F('error', 'error: method ' + nm + ' is already defined', l);
    return { name: nm, rt: rt, params: ps, locals: b.locals, ret: b.ret, l: l };
  }
  function checkHelper(h, env) { var inner = { vars: {}, $F: env.$F, $methods: env.$methods, $isA: env.$isA, $fq: env.$fq, $sig: h.name + '(' + h.params.map(function (p) { return show(p.t); }).join(',') + ')' }; h.params.forEach(function (p) { inner.vars[p.n] = { t: p.t, v: undefined }; }); runBody(h, inner, 0); }
  /* A cursor over a checker's tokens; i is read and written through get/set. */
  function cursor(Tk, get, set, ln, F) { return { pk: function (o) { var x = Tk[get() + (o || 0)]; return x ? x.v : ''; }, adv: function () { set(get() + 1); }, ln: ln, F: F, tight: function () { var a = Tk[get()], b = Tk[get() + 1]; return !!(a && b && b.p === a.p + a.v.length); } }; }
  return { cursor: cursor, has: has, decode: decode, isIdent: isIdent, expr: expr, ev: ev, sv: sv, show: show, assignable: assignable, isLocal: isLocal, parseLocal: parseLocal, local: local, isPrint: isPrint, parsePrint: parsePrint, runPrint: runPrint, modifiers: modifiers, imports: imports, helper: helper, checkHelper: checkHelper, parseParams: parseParams, args: args, eat: eat, ident: ident, KEYWORD: KEYWORD };
})();
var MJ = (function () {
  'use strict';
  var SPEC = {};
  function use(file, spec) { SPEC[file] = spec; }
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function posOfLine(src, line) { var ls = String(src).split('\n'), p = 0; for (var i = 0; i < Math.min(line - 1, ls.length); i++) { p += ls[i].length + 1; } var lead = (ls[line - 1] || '').match(/^\s*/)[0].length; return p + lead; }
  function srcLine(src, line) { return (String(src).split('\n')[line - 1] || '').replace(/\s+$/, ''); }
  var LIMIT = /^not supported in this practice editor:\s*/;
  /* A fully qualified name outside an import line (java.lang.System.out) is valid Java the checkers do not read: a limit
     worded as in the course's other modules (review r1 XS-TCF-04; methods-and-recursion pj-shell). */
  function blankOut(t) { return t.replace(/[^\n]/g, ' '); }
  function qualified(src) {
    var code = String(src).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, blankOut).replace(/^[ \t]*import[^\n]*$/gm, blankOut);
    var x = /\bjava\s*\.\s*([a-z]\w*)\s*\.\s*([A-Za-z_$][\w$]*)/.exec(code);
    return x ? { line: lineCol(src, x.index).line, msg: 'A fully qualified name such as java.' + x[1] + '.' + x[2] + ' is not supported in this practice editor' } : null;
  }
  /* Class-level fields (stage RC fix: XS-RC-CHK-01, XE-RC-CHK-01, XS-RC-CUS-01, XS-RC-TCF-01). A topic that registers
     fields: true has every field written outside a method (above or below it) read here, before its checker parses:
     - a static constant whose value works out to one String or int literal (a final field, or a static field the file
       never assigns again; its value is literals, earlier constants and +) is resolved: the declaration is blanked, lines
       kept, and each use of its simple name is replaced by that literal, so the checker reads the value the name has;
     - any other field (an instance field, another type, no value, a value built some other way, a name used through a
       class or shadowed by a local or parameter, a static field the code changes) is a limit, never a javac-style error.
     Only what javac itself rejects is an error: var on a field, a value of the wrong type, assigning a final field. */
  var FMODS = /^(?:public|private|protected|static|final|transient|volatile)$/, PRIMS = /^(?:int|long|short|byte|char|boolean|double|float)$/;
  function fieldProblem(kind, line, msg) { return { problem: { kind: kind, line: line, msg: (kind === 'limit' ? 'not supported in this practice editor: ' : 'error: ') + msg } }; }
  function javaText(s) { return '"' + s.replace(/[\\"]/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t').replace(/[\u0000-\u001f]/g, function (c) { return '\\' + c.charCodeAt(0).toString(8); }) + '"'; }
  function fields(src) {
    var Tk = ExcRunner.lex(src), n = Tk.length, consts = {}, decls = [], depth = 0, start = 0, k;
    function lineAt(q) { return ExcRunner.lineOf(src, Tk[q] ? Tk[q].p : src.length); }
    function val(a, b, L) {
      var q = a, bad = null, LV = 'this constant value; a constant here is a String or int literal, or earlier constants and literals joined with +';
      function stop() { bad = bad || fieldProblem('limit', L, LV); return null; }
      function term() {
        var w = q < b ? Tk[q].v : '';
        if (/^"/.test(w)) { var d = ExcExpr.decode(w); if (d.unsupported || d.error) { return stop(); } q++; return { t: 'String', v: d.value }; }
        if (/^\d+$/.test(w)) { if (/^0\d/.test(w) || Number(w) > 2147483647) { return stop(); } q++; return { t: 'int', v: Number(w) }; }
        if (w === '(') { q++; var r = sum(); if (!r || q >= b || Tk[q].v !== ')') { return stop(); } q++; return r; }
        if (ExcExpr.isIdent(w) && consts[w]) { q++; return { t: consts[w].t, v: consts[w].v }; }
        return stop();
      }
      function sum() { var r = term(); while (r && q < b && Tk[q].v === '+') { q++; var s = term(); if (!s) { return null; } r = r.t === 'String' || s.t === 'String' ? { t: 'String', v: String(r.v) + String(s.v) } : { t: 'int', v: r.v + s.v }; if (r.t === 'int' && r.v > 2147483647) { return stop(); } } return r; }
      var r = sum(); if (!r || q !== b) { return bad || fieldProblem('limit', L, LV); } return r;
    }
    function fieldAt(k0) {
      var q = k0, mods = {};
      while (q < n && FMODS.test(Tk[q].v)) { mods[Tk[q].v] = 1; q++; }
      var t = q < n ? Tk[q].v : '';
      if (!(ExcExpr.isIdent(t) || PRIMS.test(t))) { return null; }
      var q1 = q + 1, complex = false;
      if (q1 < n && Tk[q1].v === '<') { var dg = 0; for (; q1 < n; q1++) { if (Tk[q1].v === '<') { dg++; } else if (Tk[q1].v === '>') { dg--; if (!dg) { q1++; break; } } } complex = true; }
      while (q1 + 1 < n && (Tk[q1].v === '.' || Tk[q1].v === '[')) { complex = true; q1 += 2; }
      var nm = q1 < n ? Tk[q1].v : '', nx = q1 + 1 < n ? Tk[q1 + 1].v : '';
      if (!ExcExpr.isIdent(nm) || ['=', ';', ',', '['].indexOf(nx) < 0) { return null; }
      var e = q1 + 1, d2 = 0, L = lineAt(k0);
      for (; e < n; e++) { var w = Tk[e].v; if (w === '(' || w === '{' || w === '[') { d2++; } else if (w === ')' || w === '}' || w === ']') { if (!d2) { break; } d2--; } else if (!d2 && (w === ';' || w === ',')) { break; } }
      if (e >= n || (Tk[e].v !== ';' && Tk[e].v !== ',')) { return fieldProblem('error', lineAt(Math.min(e, n - 1)), "';' expected"); }
      if (Tk[e].v === ',') { return fieldProblem('limit', L, 'several fields in one declaration; declare one constant per line'); }
      if (t === 'var') { return fieldProblem('error', L, "'var' is not allowed here"); }
      if (!mods['static']) { return fieldProblem('limit', L, 'an instance field; this practice editor reads static String or int constants'); }
      if (complex || (t !== 'String' && t !== 'int')) { return fieldProblem('limit', L, 'a field of type ' + t + '; this practice editor reads static String or int constants'); }
      if (nx !== '=') { return fieldProblem('limit', L, 'a field without a value; give the constant a String or int literal'); }
      var v = val(q1 + 2, e, L); if (v.problem) { return v; }
      if (v.t !== t) { return fieldProblem('error', L, 'incompatible types: ' + v.t + ' cannot be converted to ' + t); }
      if (consts[nm]) { return fieldProblem('error', L, 'variable ' + nm + ' is already defined in this class'); }
      var f = { name: nm, t: t, v: v.v, fin: !!mods['final'], from: Tk[k0].p, to: Tk[e].p + 1, at: q1, end: e };
      consts[nm] = f; return f;
    }
    for (k = 0; k < n; k++) {
      if (depth === 0 && k === start) { var f = fieldAt(k); if (f && f.problem) { return f; } if (f) { decls.push(f); k = f.end; start = k + 1; continue; } }
      var v = Tk[k].v;
      if (v === '{' || v === '(' || v === '[') { depth++; } else if (v === '}' || v === ')' || v === ']') { depth--; if (depth === 0 && v === '}') { start = k + 1; } } else if (v === ';' && depth === 0) { start = k + 1; }
    }
    if (!decls.length) { return { src: src }; }
    var edits = decls.map(function (d) { return { from: d.from, to: d.to, text: blankOut(src.slice(d.from, d.to)) }; });
    function inDecl(p) { return decls.some(function (d) { return p >= d.from && p < d.to; }); }
    function adj(a, b) { return Tk[a] && Tk[b] && Tk[b].p === Tk[a].p + Tk[a].v.length; }
    for (k = 0; k < n; k++) {
      var w = Tk[k].v, c = ExcExpr.has(consts, w) ? consts[w] : null;
      if (!c || inDecl(Tk[k].p)) { continue; }
      var pv = k ? Tk[k - 1].v : '', nv = k + 1 < n ? Tk[k + 1].v : '', L = lineAt(k);
      if (nv === '(') { continue; }
      if (pv === '.') { return fieldProblem('limit', L, 'the constant ' + w + ' named through a class or an object; use its simple name'); }
      if (ExcExpr.isIdent(pv) || PRIMS.test(pv) || pv === ']') { return fieldProblem('limit', L, 'a local or parameter with the same name as the constant ' + w); }
      var assigned = nv === '=' || (/^[-+*\/%&|^]$/.test(nv) && k + 2 < n && Tk[k + 2].v === '=' && adj(k + 1, k + 2)) || ((nv === '+' || nv === '-') && k + 2 < n && Tk[k + 2].v === nv && adj(k + 1, k + 2)) || ((pv === '+' || pv === '-') && k > 1 && Tk[k - 2].v === pv && adj(k - 2, k - 1));
      if (assigned) { return c.fin ? fieldProblem('error', L, 'cannot assign a value to final variable ' + w) : fieldProblem('limit', L, 'a static field that the code changes; this practice editor reads constants'); }
      edits.push({ from: Tk[k].p, to: Tk[k].p + w.length, text: c.t === 'String' ? javaText(c.v) : String(c.v) });
    }
    edits.sort(function (a, b) { return b.from - a.from; });
    var out = src; edits.forEach(function (ed) { out = out.slice(0, ed.from) + ed.text + out.slice(ed.to); });
    return { src: out };
  }
  function javac(file, fs) {
    var src = fs.files[file], spec = SPEC[file], lines = [];
    if (src == null) { return { missing: true, compiled: false, lines: [['e', 'error: file not found: ' + file]], compile: { ok: false, diags: [] } }; }
    if (!spec || !spec.check) { var m0 = 'this file is outside the practice checker'; lines.push(['w', file + ':1: not supported in this practice editor: ' + m0]); return { compiled: false, limit: { pos: 0, msg: m0 }, lines: lines, compile: { ok: false, diags: [], limit: { pos: 0, msg: m0 } } }; }
    var fqn = qualified(src);
    if (fqn) { var fp = posOfLine(src, fqn.line); lines.push(['w', file + ':' + fqn.line + ': ' + fqn.msg]); return { compiled: false, limit: { pos: fp, msg: fqn.msg }, lines: lines, compile: { ok: false, diags: [], limit: { pos: fp, msg: fqn.msg } } }; }
    var fr = spec.fields ? fields(src) : { src: src };
    var r = fr.problem ? { problem: fr.problem } : spec.check(fr.src, { lex: ExcRunner.lex, lineOf: ExcRunner.lineOf, x: ExcExpr }), cls = file.replace(/\.java$/, '');
    if (r.problem) {
      var pr = r.problem, ln = pr.line || 1, pos = posOfLine(src, ln);
      if (pr.kind === 'limit') {
        var lm = String(pr.msg).replace(LIMIT, '');
        lines.push(['w', file + ':' + ln + ': not supported in this practice editor: ' + lm]);
        return { compiled: false, limit: { pos: pos, msg: lm }, lines: lines, compile: { ok: false, diags: [], limit: { pos: pos, msg: lm } } };
      }
      var msg = String(pr.msg).replace(/^error:\s*/, '').replace(/\.$/, '');
      lines.push(['e', file + ':' + ln + ': error: ' + msg]); lines.push(['e', srcLine(src, ln)]);
      /* The checker stops at its first problem, so it cannot know javac's full count: no count is given. */
      return { compiled: false, lines: lines, compile: { ok: false, diags: [{ pos: pos, line: ln, msg: msg }], partial: true } };
    }
    fs.res = r; fs.classes = {}; fs.classes[cls] = { src: src, file: file };
    return { compiled: true, lines: [], compile: { ok: true, diags: [], unit: { classes: [{ name: cls }] } } };
  }
  /* "Run": the method called on the page's cases. Each "> call" line is shown as a call, an uncaught exception as the JVM prints it. */
  function java(cls, fs) {
    var k = fs.classes && fs.classes[cls], res = fs.res, lines = [];
    if (!k || !res) { return { missing: true, ran: false, lines: [['e', 'Error: Could not find or load main class ' + cls]], out: '' }; }
    String(res.print || '').split('\n').forEach(function (l) {
      if (/^> /.test(l)) { lines.push(['k', l.slice(2)]); } else if (/^Exception in thread /.test(l)) { lines.push(['e', l]); } else { lines.push(['o', l]); }
    });
    return { ran: true, thrown: null, stopped: null, out: String(res.print || '') + '\n', outs: res.outs || [], res: res, lines: lines };
  }
  function shell(cmd, fs) {
    var w = String(cmd || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) { return { empty: true, lines: [] }; }
    if (w[0] === 'javac' && w[1]) { return javac(w[1], fs); }
    if (w[0] === 'java' && w[1]) { return java(w[1], fs); }
    return { unsupported: true, lines: [['e', w[0] + ': not available in this practice editor']] };
  }
  /* The transcript line for the run step: none for a cases editor, whose calls are listed instead. */
  function runLine(cfg) { return SPEC[cfg.file] && SPEC[cfg.file].check ? null : 'java ' + cfg.cls; }
  /* Construction check: stage blank | starter | invalid | limit | ok, with the checker's own message. */
  function construct(file, src, starter) {
    var spec = SPEC[file];
    if (!String(src).trim()) { return { stage: 'blank', message: 'The editor is blank. Start from the method shell and compose the statement.' }; }
    if (ExcRunner.sameTokens(src, starter)) { return { stage: 'starter', message: 'The starter has only comments inside the method so far. Compose the statement, then press Check.' }; }
    var fqn = qualified(src);
    if (fqn) { return { stage: 'limit', message: fqn.msg + '.' }; }
    var fr = spec.fields ? fields(src) : { src: src };
    if (fr.problem) { var fm = String(fr.problem.msg), lim = fr.problem.kind === 'limit'; fm = fm.replace(LIMIT, '').replace(/^error:\s*/, ''); return lim ? { stage: 'limit', message: fm.charAt(0).toUpperCase() + fm.slice(1) + '.' } : { stage: 'invalid', message: 'Compile error: ' + fm + '.' }; }
    var r = spec.construct(fr.src);
    if (r.ok) { return { stage: 'ok', message: 'Your method is built the way the task asks.' }; }
    return { stage: r.kind === 'unsupported' ? 'limit' : 'invalid', message: String(r.message).replace(/^Not supported in this practice editor:\s*/, ''), raw: r };
  }

  /* Lanes, ported from main's lane sort. o: {name, items:[{n, lane, ok, w:{lane: why}}], lanes:[{id, label}], done}.
     Radios are named <name>-<i> in rows #<name>-row-<i>. Goals: one per lane id, ticked when the learner placed every
     item of that lane; an item shown after two tries keeps its lane's goal open until Restart activity. */
  function lanes(x, o) {
    var st = x.E.st, g = x.g, d = document, label = {}, notes = [], blank = 0, fresh = 0;
    o.lanes.forEach(function (l) { label[l.id] = l.label; });
    st.tries = st.tries || {}; st.ok = st.ok || {}; st.shown = st.shown || {};
    function lock(i, reveal) {
      var row = d.getElementById(o.name + '-row-' + i);
      Array.prototype.forEach.call(row.querySelectorAll('input'), function (inp) { inp.disabled = true; if (reveal) { inp.checked = inp.value === reveal; } if (inp.checked && inp.closest('label')) { inp.closest('label').classList.add('right'); } });
      row.classList.add(reveal ? 'is-shown' : 'is-placed');
    }
    o.items.forEach(function (it, i) {
      if (st.ok[i] || st.shown[i]) { return; }
      var v = x.val(o.name + '-' + i);
      if (!v) { blank++; return; }
      if (v === it.lane) { st.ok[i] = 1; fresh++; lock(i); return; }
      st.tries[i] = (st.tries[i] || 0) + 1;
      if (st.tries[i] >= 2) { st.shown[i] = 1; lock(i, it.lane); notes.push(it.n + ': shown after two tries, <strong>' + label[it.lane] + '</strong>. ' + it.ok); }
      else { notes.push(it.n + ': not <strong>' + label[v] + '</strong>. ' + it.w[v] + ' Choose another option for it.'); }
    });
    o.lanes.forEach(function (l) { g[l.id] = o.items.every(function (it, i) { return it.lane !== l.id || !!st.ok[i]; }) ? 1 : 0; });
    var shown = Object.keys(st.shown).length, placed = Object.keys(st.ok).length, all = placed + shown === o.items.length;
    var head = all ? (shown ? 'All sorted, but ' + shown + (shown > 1 ? ' items were' : ' item was') + ' shown after two tries, so this activity stays open. Restart activity to sort them again.' : 'All sorted. ' + o.done)
      : placed + ' of ' + o.items.length + ' placed' + (fresh ? ' (' + fresh + ' new)' : '') + '.' + (blank ? ' Choose an option for every row that is still open.' : '');
    return head + (notes.length ? '</p><ul><li>' + notes.join('</li><li>') + '</li></ul><p>' : '');
  }
  /* One multiple-choice check with main's retry in a second form. o: {goal, n1, n2, q1, q2, r1, r2} where q1/q2 are the
     ids of the two question blocks and r = {ok, expl:{value: why}, mis:{value: short reason}, answer}. */
  function mcq(x, o) {
    var st = x.E.st, d = document, second = st.retry === 1, r = second ? o.r2 : o.r1, v = x.val(second ? o.n2 : o.n1);
    if (st.locked) { return 'This check is settled: the answer is shown above. Restart activity to try it again.'; }
    if (!v) { return 'Choose an answer first.'; }
    if (v === r.ok) { x.g[o.goal] = 1; return (second ? 'Correct on your second try. ' : 'Correct. ') + r.expl[v]; }
    if (!second) {
      st.retry = 1; d.getElementById(o.q1).hidden = true; d.getElementById(o.q2).hidden = false;
      return 'Not yet. ' + r.mis[v] + ' Now answer the new question above: same idea, different form.';
    }
    st.locked = 1; x.settled = true;
    Array.prototype.forEach.call(d.querySelectorAll('input[name="' + o.n2 + '"]'), function (inp) { inp.disabled = true; if (inp.value === r.ok) { inp.closest('label').classList.add('right'); } });
    return 'Not this time. ' + r.mis[v] + ' The answer: ' + r.answer;
  }
  /* For a topic's init(): clear the marks lanes() and mcq() left in one activity, so Restart shows it as authored. */
  function clearMarks(n) { Array.prototype.forEach.call(document.querySelectorAll('#activity-' + n + ' .right, #activity-' + n + ' .wrong, #activity-' + n + ' .is-shown, #activity-' + n + ' .is-placed'), function (e) { e.classList.remove('right', 'wrong', 'is-shown', 'is-placed'); }); }
  return { clearMarks: clearMarks, use: use, shell: shell, lineCol: lineCol, runLine: runLine, construct: construct, lanes: lanes, mcq: mcq };
})();
