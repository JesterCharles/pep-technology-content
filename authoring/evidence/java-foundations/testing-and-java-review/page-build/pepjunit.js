
/* PEP practice JUnit runner: a bounded, offline Java subset with JUnit Jupiter assertions and basic Mockito.
   Lexer, parser, symbol check and tree-walking interpreter in one file; no network, storage or timers.
   It reads small classes and interfaces (fields, constructors, methods, if/else, for-each, return, throw),
   JUnit @Test and @BeforeEach methods, the Assertions methods listed in LIMITS, and mock/when/thenReturn/verify.
   Anything else is reported as a practice-editor limit, never as invalid Java. "Error" is used only where
   javac or JUnit certainly rejects the code. Messages imitate JUnit 6 and Mockito 5 wording, shortened.
   Executed call and new nodes are marked (node.ran) so page checks can require evidence that code ran, and each test
   result counts the JUnit assertions it executed (test.assertions), helpers included.
   Problem kinds: 'error' (javac certainly rejects it), 'limit' (outside this subset) and 'junit' (legal Java that the
   JUnit Platform would not run as a test).
   jt-engine changes (testing-and-java-review review r1, 2026-12-02; main's runner otherwise): the class imports
   org.junit.jupiter.api.Assertions and org.mockito.Mockito, so Assertions.assertEquals(..) and Mockito.mock(..) run as
   their static imports do; an unqualified call to a static method of the enclosing class from a static method or a
   lambda runs instead of stopping. Review RC (2026-12-03): final lambda parameters, (final String a, final String b) -> ..,
   parse; a lambda cast to its interface, (Comparator<String>) (a, b) -> .., runs as the lambda; any other cast to a generic
   type is a limit, not "illegal start of expression"; a static or instance initializer block is a limit, not "<identifier>
   expected"; var with a lambda initialiser is javac's "cannot infer type" error. */
var PepTest = (function () {
  'use strict';
  var KW = ['class', 'interface', 'implements', 'extends', 'public', 'private', 'protected', 'static', 'final', 'abstract', 'void', 'int', 'long', 'double', 'boolean', 'char', 'new', 'return', 'if', 'else', 'throw', 'true', 'false', 'null', 'this', 'import', 'package', 'for', 'while', 'do', 'switch', 'case', 'default', 'try', 'catch', 'finally', 'break', 'continue', 'super', 'enum', 'synchronized', 'instanceof', 'throws', 'byte', 'short', 'float', 'assert', 'transient', 'volatile', 'native', 'strictfp', 'goto', 'const'];
  var PRIM = { int: 1, long: 1, double: 1, boolean: 1, char: 1, void: 1 };
  var NOT_HERE = { while: 'while loops', do: 'do-while loops', switch: 'switch', try: 'try/catch', catch: 'try/catch', finally: 'try/catch', break: 'break', continue: 'continue', super: 'super', enum: 'enums', synchronized: 'synchronized', instanceof: 'instanceof', byte: 'the byte type', short: 'the short type', float: 'the float type', assert: 'the assert statement', package: 'package declarations', extends: 'extends (class inheritance)', abstract: 'abstract', throws: 'throws clauses', transient: 'transient', volatile: 'volatile', native: 'native', strictfp: 'strictfp', goto: 'goto', const: 'const' };
  var EXC = { Throwable: null, Exception: 'Throwable', RuntimeException: 'Exception', IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException', ArithmeticException: 'RuntimeException', NullPointerException: 'RuntimeException', UnsupportedOperationException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException', Error: 'Throwable', AssertionError: 'Error', StackOverflowError: 'Error' };
  var EXC_PKG = { AssertionError: 'java.lang' };
  function fqcn(t) { return (EXC_PKG[t] || 'java.lang') + '.' + t; }
  function isSub(t, of) { while (t) { if (t === of) return true; t = EXC[t]; } return false; }

  function Problem(line, col, message, kind) { this.line = line; this.col = col || 1; this.message = message; this.kind = kind || 'error'; }
  function err(tok, msg) { return new Problem(tok ? tok.line : 1, tok ? tok.col : 1, msg, 'error'); }
  function limit(tok, msg) { return new Problem(tok ? tok.line : 1, tok ? tok.col : 1, msg, 'limit'); }

  /* ---------- lexer ---------- */
  /* Escapes: \n \t \' \" \\ are modelled; the other legal Java escapes are limits; anything else is javac's error. */
  function escape(e, l, c) {
    if (e === 'n') return '\n'; if (e === 't') return '\t'; if (e === '"' || e === "'" || e === '\\') return e;
    if (e !== undefined && /[bfrsu0-7]/.test(e)) throw limit({ line: l, col: c }, 'the escape \\' + e + ' is outside this practice editor; it models \\n, \\t, \\\', \\" and \\\\.');
    throw err({ line: l, col: c }, 'illegal escape character');
  }
  /* Java translates every eligible Unicode escape (a backslash preceded by an even number of backslashes, then one or
     more u and four hex digits) before it reads anything else, comments and strings included. That translation is not
     modelled, so such an escape anywhere in the raw text is a limit, found before comments are skipped, tokens are
     compared or code runs. */
  function unicodeEscapeAt(src) {
    var run = 0, line = 1, col = 1;
    for (var i = 0; i < src.length; i++) {
      var ch = src[i];
      if (ch === '\\') {
        if (run % 2 === 0 && src[i + 1] === 'u') { var j = i + 1; while (src[j] === 'u') j++; if (/^[0-9A-Fa-f]{4}$/.test(src.substr(j, 4))) return { line: line, col: col }; }
        run++;
      } else run = 0;
      if (ch === '\n') { line++; col = 1; } else col++;
    }
    return null;
  }
  function lex(src) {
    var ue = unicodeEscapeAt(src);
    if (ue) throw limit(ue, 'Java translates Unicode escapes such as \\u0041 before it reads the code, even inside comments and strings. This practice editor does not model that, so this code is not checked here; type the character itself.');
    var out = [], i = 0, line = 1, col = 1, n = src.length;
    function adv(k) { for (var q = 0; q < k; q++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } }
    function push(t, v, l, c) { out.push({ t: t, v: v, line: l, col: c }); }
    while (i < n) {
      var ch = src[i], l = line, c = col;
      if (ch === '\n' || ch === ' ' || ch === '\t' || ch === '\r') { adv(1); continue; }
      if (ch === '\\' && src[i + 1] === 'u') throw limit({ line: l, col: c }, 'Unicode escapes such as \\u0041 are outside this practice editor; type the character itself.');
      if (ch === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') adv(1); continue; }
      if (ch === '/' && src[i + 1] === '*') { adv(2); while (i < n && !(src[i] === '*' && src[i + 1] === '/')) adv(1); if (i >= n) throw err({ line: l, col: c }, 'unclosed comment'); adv(2); continue; }
      if (/[A-Za-z_$]/.test(ch)) { var j = i; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++; var w = src.slice(i, j); adv(j - i); push(KW.indexOf(w) >= 0 ? 'kw' : 'id', w, l, c); continue; }
      if (/[0-9]/.test(ch)) {
        if (ch === '0' && /[xXbB]/.test(src[i + 1] || '')) throw limit({ line: l, col: c }, 'hexadecimal and binary literals are outside this practice editor; write the number in decimal.');
        var k = i; while (k < n && /[0-9_]/.test(src[k])) k++;
        var isD = false;
        if (src[k] === '.' && /[0-9]/.test(src[k + 1] || '')) { isD = true; k++; while (k < n && /[0-9_]/.test(src[k])) k++; }
        if (/[eE]/.test(src[k] || '') && /[0-9+-]/.test(src[k + 1] || '')) throw limit({ line: l, col: c }, 'exponent literals such as 1.5e3 are outside this practice editor; write the number out in full.');
        var txt = src.slice(i, k).replace(/_/g, ''), t = isD ? 'double' : 'int';
        if (src[k] === 'L' || src[k] === 'l') { t = 'long'; k++; } else if (src[k] === 'd' || src[k] === 'D') { t = 'double'; k++; } else if (src[k] === 'f' || src[k] === 'F') { throw limit({ line: l, col: c }, 'float literals are outside this practice editor; use double.'); }
        if (/[A-Za-z_]/.test(src[k] || '')) throw err({ line: l, col: c }, 'malformed number ' + src.slice(i, k + 1));
        if (t !== 'double' && txt.length > 1 && txt[0] === '0') throw limit({ line: l, col: c }, 'octal and leading-zero numbers are outside this practice editor.');
        adv(k - i); push(t, txt, l, c); continue;
      }
      if (ch === '"') {
        if (src.slice(i, i + 3) === '"""') throw limit({ line: l, col: c }, 'text blocks are outside this practice editor; use an ordinary "string".');
        var s = '', p = i + 1;
        while (p < n && src[p] !== '"') {
          if (src[p] === '\n') throw err({ line: l, col: c }, 'unclosed string literal');
          if (src[p] === '\\') { s += escape(src[p + 1], l, c); p += 2; continue; }
          s += src[p]; p++;
        }
        if (p >= n) throw err({ line: l, col: c }, 'unclosed string literal');
        adv(p + 1 - i); push('str', s, l, c); continue;
      }
      if (ch === "'") {
        var cv = src[i + 1], len = 3;
        if (cv === "'") throw err({ line: l, col: c }, 'empty character literal');
        if (cv === '\\') { cv = escape(src[i + 2], l, c); len = 4; }
        if (src[i + len - 1] !== "'") throw err({ line: l, col: c }, 'unclosed character literal');
        adv(len); push('char', cv, l, c); continue;
      }
      if (ch === '@') { var a = i + 1; while (a < n && /[A-Za-z0-9_.]/.test(src[a])) a++; push('ann', src.slice(i + 1, a), l, c); adv(a - i); continue; }
      var ops = ['->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '...'];
      var two = src.slice(i, i + 3) === '...' ? '...' : src.slice(i, i + 2);
      if (ops.indexOf(two) >= 0) { adv(two.length); push('op', two, l, c); continue; }
      if ('{}()[];,.=<>+-*/%!?:&|^~'.indexOf(ch) >= 0) { adv(1); push('op', ch, l, c); continue; }
      throw err({ line: l, col: c }, "illegal character: '" + ch + "'");
    }
    out.push({ t: 'eof', v: '', line: line, col: col });
    return out;
  }

  /* ---------- parser ---------- */
  function parse(src, fileName) {
    var toks = lex(src), p = 0;
    function peek(k) { return toks[p + (k || 0)]; }
    function next() { return toks[p++]; }
    function is(v, k) { var t = peek(k); return (t.t === 'op' || t.t === 'kw') && t.v === v; }
    function eat(v) { if (is(v)) { p++; return true; } return false; }
    function want(v, what) { if (!is(v)) { var t = peek(); if (t.t === 'eof') throw err(t, 'reached end of file while parsing (missing ' + (what || "'" + v + "'") + ')'); throw err(t, (what || "'" + v + "'") + ' expected'); } return next(); }
    function ident(what) { var t = peek(); if (t.t !== 'id') { if (t.t === 'kw' && NOT_HERE[t.v]) throw limit(t, NOT_HERE[t.v] + ' are outside this practice editor.'); throw err(t, '<identifier> expected' + (what ? ' (' + what + ')' : '')); } return next(); }
    function notHere(t) { if (t.t === 'kw' && NOT_HERE[t.v]) throw limit(t, NOT_HERE[t.v] + (/s$/.test(NOT_HERE[t.v]) ? ' are' : ' is') + ' outside this practice editor.'); }

    var unit = { imports: [], types: [], file: fileName };
    while (is('import') || is('package')) {
      var it = next(); if (it.v === 'package') throw limit(it, 'package declarations are outside this practice editor; leave them out.');
      var stat = eat('static'), name = ident('import name').v, star = false;
      while (eat('.')) { if (eat('*')) { star = true; break; } name += '.' + ident('import name').v; }
      want(';', "';'");
      unit.imports.push({ name: name, isStatic: stat, star: star, line: it.line, col: it.col });
    }
    while (peek().t !== 'eof') unit.types.push(typeDecl());
    return unit;

    function annotations() { var list = []; while (peek().t === 'ann') { var a = next(); if (is('(')) throw limit(a, 'annotation arguments are outside this practice editor.'); list.push({ name: a.v, line: a.line, col: a.col }); } return list; }
    function modifiers() { var m = {}; for (;;) { var t = peek(); if (t.t === 'kw' && /^(public|private|protected|static|final|default)$/.test(t.v)) { if (t.v === 'default') throw limit(t, 'default methods are outside this practice editor.'); m[t.v] = true; next(); } else if (t.t === 'kw' && NOT_HERE[t.v]) { notHere(t); } else return m; } }
    function type(allowVar) {
      var t = peek();
      if (t.t === 'kw' && PRIM[t.v]) { next(); var d = 0; while (is('[')) throw limit(peek(), 'arrays are outside this practice editor; use a List.'); return { name: t.v, args: [], line: t.line }; }
      notHere(t);
      var id = ident('type').v, args = [];
      while (is('.') && peek(1).t === 'id') { next(); id += '.' + next().v; }
      if (is('<')) { next(); if (is('>')) { next(); args = null; } else { do { if (is('?')) throw limit(peek(), 'wildcard types are outside this practice editor.'); args.push(type()); } while (eat(',')); closeAngle(); } }
      if (is('[')) throw limit(peek(), 'arrays are outside this practice editor; use a List.');
      return { name: id, args: args, line: t.line, isVar: allowVar && id === 'var' };
    }
    function closeAngle() { var t = peek(); if (t.t === 'op' && t.v === '>') { next(); return; } if (t.t === 'op' && t.v === '>=') throw err(t, "'>' expected"); throw err(t, "'>' expected"); }
    function typeDecl() {
      var annos = annotations(), mods = modifiers(), t = peek();
      if (t.t === 'kw' && t.v === 'enum') throw limit(t, 'enums are outside this practice editor.');
      if (t.t === 'id' && t.v === 'record') throw limit(t, 'records are outside this practice editor.');
      if (!(is('class') || is('interface'))) throw err(t, 'class, interface, enum, or record expected');
      var kind = next().v, name = ident('type name'), impl = [];
      if (is('<')) throw limit(peek(), 'generic class declarations are outside this practice editor.');
      if (is('extends')) throw limit(peek(), 'extends (class inheritance) is outside this practice editor; implement an interface instead.');
      if (eat('implements')) { if (kind === 'interface') throw err(peek(), "'{' expected"); do { impl.push(type()); } while (eat(',')); }
      want('{', "'{'");
      var decl = { kind: kind, name: name.v, impl: impl, fields: [], methods: [], ctors: [], line: name.line, col: name.col, mods: mods, file: fileName, annos: annos };
      while (!is('}')) { if (peek().t === 'eof') throw err(peek(), "reached end of file while parsing (missing '}')"); member(decl); }
      next();
      return decl;
    }
    function member(decl) {
      if (eat(';')) return;
      var annos = annotations(), mods = modifiers(), start = peek();
      if (is('class') || is('interface')) throw limit(start, 'nested classes are outside this practice editor; declare each class at the top level.');
      if (is('{')) throw limit(start, 'initializer blocks are outside this practice editor; give a field its value where it is declared.');
      if (start.t === 'id' && start.v === 'record' && peek(1).t === 'id') throw limit(start, 'records are outside this practice editor.');
      if (start.t === 'id' && start.v === decl.name && is('(', 1)) {
        next(); var ps = params(); var body = block();
        decl.ctors.push({ params: ps, body: body, line: start.line, mods: mods });
        return;
      }
      if (is('<')) throw limit(start, 'generic methods are outside this practice editor.');
      var ty = type(), nm = ident('member name');
      if (is('(')) {
        var pr = params(), bd = null;
        if (decl.kind === 'interface' && !mods.static && !mods.default) { want(';', "';'"); }
        else if (is(';')) { throw err(peek(), 'missing method body, or declare abstract'); }
        else bd = block();
        decl.methods.push({ name: nm.v, type: ty, params: pr, body: bd, annos: annos, mods: mods, line: nm.line, col: nm.col, cls: decl.name });
        return;
      }
      if (decl.kind === 'interface') throw limit(nm, 'fields in interfaces are outside this practice editor.');
      do {
        var init = null; if (eat('=')) init = expr();
        decl.fields.push({ name: nm.v, type: ty, init: init, mods: mods, line: nm.line });
        if (eat(',')) { nm = ident('field name'); continue; } break;
      } while (true);
      want(';', "';'");
    }
    function params() {
      want('('); var ps = [];
      if (!is(')')) { do { annotations(); eat('final'); var ty = type(); if (is('...')) throw limit(peek(), 'varargs are outside this practice editor.'); ps.push({ type: ty, name: ident('parameter name').v }); } while (eat(',')); }
      want(')', "')'");
      return ps;
    }
    function block() { var t = want('{', "'{'"), body = []; while (!is('}')) { if (peek().t === 'eof') throw err(peek(), "reached end of file while parsing (missing '}')"); body.push(stmt()); } next(); return { k: 'block', body: body, line: t.line }; }
    function looksLikeDecl() {
      var mark = p, ok = false;
      try { var t = peek(); if (t.t === 'kw' && PRIM[t.v] && t.v !== 'void') ok = true; else if (t.t === 'id' || (t.t === 'kw' && t.v === 'final')) { eat('final'); type(true); ok = peek().t === 'id' && (is('=', 1) || is(';', 1) || is(',', 1)); } }
      catch (e) { ok = false; }
      p = mark; return ok;
    }
    function stmt() {
      var t = peek();
      if (is('{')) return block();
      if (eat(';')) return { k: 'empty', line: t.line };
      if (t.t === 'ann') throw limit(t, 'annotations on statements are outside this practice editor.');
      if (t.t === 'id' && is(':', 1)) throw limit(t, 'labeled statements are outside this practice editor.');
      if (t.t === 'id' && t.v === 'record' && peek(1).t === 'id') throw limit(t, 'records are outside this practice editor.');
      if (t.t === 'kw') {
        if (t.v === 'return') { next(); var e = is(';') ? null : expr(); want(';', "';'"); return { k: 'return', e: e, line: t.line, col: t.col }; }
        if (t.v === 'if') { next(); want('(', "'('"); var c = expr(); want(')', "')'"); var th = stmt(), el = null; if (eat('else')) el = stmt(); return { k: 'if', c: c, th: th, el: el, line: t.line, col: t.col }; }
        if (t.v === 'throw') { next(); var te = expr(); want(';', "';'"); return { k: 'throw', e: te, line: t.line, col: t.col }; }
        if (t.v === 'for') {
          next(); want('(', "'('");
          var mark = p;
          try { eat('final'); var fty = type(true); var fv = ident(); if (eat(':')) { var src2 = expr(); want(')', "')'"); var fb = stmt(); return { k: 'foreach', ty: fty, name: fv.v, src: src2, body: fb, line: t.line, col: t.col }; } } catch (ex) { if (ex instanceof Problem && ex.kind === 'limit') throw ex; }
          p = mark; throw limit(t, 'only the for-each form, for (Type x : list), is inside this practice editor.');
        }
        if (t.v === 'else') throw err(t, "'else' without 'if'");
        notHere(t);
      }
      if (looksLikeDecl()) {
        eat('final'); var ty = type(true), decls = [];
        do { var nm = ident('variable name'), init = null; if (eat('=')) init = expr(); else if (ty.isVar) throw err(nm, "cannot infer type for local variable " + nm.v + " (variable initializer is required)");
          if (ty.isVar && init && init.k === 'lambda' && !init.cast) throw err(nm, "cannot infer type for local variable " + nm.v + " (lambda expression needs an explicit target-type)"); decls.push({ name: nm.v, init: init, line: nm.line, col: nm.col }); } while (eat(','));
        want(';', "';'");
        return { k: 'decl', ty: ty, decls: decls, line: t.line, col: t.col };
      }
      var ex2 = expr();
      if (!/^(assign|call|new|incdec)$/.test(ex2.k)) throw err(t, 'not a statement');
      want(';', "';'");
      return { k: 'expr', e: ex2, line: t.line, col: t.col };
    }
    /* expressions */
    function expr() { return assign(); }
    function assign() {
      var left = ternary(), t = peek();
      if (t.t === 'op' && /^(=|\+=|-=|\*=|\/=|%=)$/.test(t.v)) {
        if (left.k !== 'name' && left.k !== 'field') throw err(t, 'unexpected type (required: variable)');
        next(); var right = assign();
        return { k: 'assign', op: t.v, target: left, e: right, line: t.line, col: t.col };
      }
      return left;
    }
    function ternary() { var c = or(); if (is('?')) { var t = next(); var a = ternary(); want(':', "':'"); var b = ternary(); return { k: 'cond', c: c, a: a, b: b, line: t.line }; } return c; }
    function bin(nextFn, opsList) { return function () { var l = nextFn(); for (;;) { var t = peek(); if (t.t === 'op' && opsList.indexOf(t.v) >= 0) { next(); l = { k: 'bin', op: t.v, a: l, b: nextFn(), line: t.line, col: t.col }; } else return l; } }; }
    function or() { return bin(and, ['||'])(); }
    function and() { return bin(eq, ['&&'])(); }
    function eq() { var l = bin(rel, ['==', '!='])(), t = peek(); if (t.t === 'op' && (t.v === '&' || t.v === '|' || t.v === '^')) throw limit(t, 'bitwise operators are outside this practice editor.'); return l; }
    function rel() { var l = add(); for (;;) { var t = peek(); if (t.t === 'op' && (t.v === '<' || t.v === '>') && peek(1).t === 'op' && /^(<|>|<=|>=)$/.test(peek(1).v) && peek(1).line === t.line && peek(1).col === t.col + 1) throw limit(t, 'shift operators are outside this practice editor.'); if (t.t === 'op' && /^(<|>|<=|>=)$/.test(t.v)) { next(); l = { k: 'bin', op: t.v, a: l, b: add(), line: t.line, col: t.col }; } else if (t.t === 'kw' && t.v === 'instanceof') { throw limit(t, 'instanceof is outside this practice editor.'); } else return l; } }
    function add() { return bin(mul, ['+', '-'])(); }
    function mul() { return bin(unary, ['*', '/', '%'])(); }
    function unary() {
      var t = peek();
      if (t.t === 'op' && (t.v === '!' || t.v === '-' || t.v === '+')) { next(); return { k: 'un', op: t.v, a: unary(), line: t.line }; }
      if (t.t === 'op' && (t.v === '++' || t.v === '--')) { next(); var tg = unary(); return { k: 'incdec', op: t.v, target: tg, pre: true, line: t.line }; }
      if (t.t === 'op' && (t.v === '&' || t.v === '|' || t.v === '^' || t.v === '~')) throw limit(t, 'bitwise operators are outside this practice editor.');
      /* A lambda cast to its interface, (Comparator<String>) (a, b) -> ..., gives the lambda a target type and runs as the
         lambda itself; any other cast to a generic type is a limit (review RC, TS-RC-ROJ-02). */
      var ck = castClose();
      if (ck && lambdaAhead(ck + 1)) { next(); var cty = type(); if (is('&')) throw limit(peek(), 'intersection casts are outside this practice editor.'); want(')', "')'"); var cl = lambda(); cl.cast = cty; return cl; }
      if (ck && castOperand(peek(ck + 1))) throw limit(t, 'casts are outside this practice editor.');
      if (t.t === 'op' && t.v === '(' && peek(1).t === 'kw' && PRIM[peek(1).v] && is(')', 2)) throw limit(t, 'casts are outside this practice editor.');
      if (t.t === 'op' && t.v === '(' && peek(1).t === 'id' && is(')', 2)) { var af = peek(3); if (castOperand(af)) throw limit(t, 'casts are outside this practice editor.'); }
      return postfix(primary());
    }
    function castOperand(af) { return af.t === 'id' || af.t === 'str' || af.t === 'char' || af.t === 'int' || af.t === 'long' || af.t === 'double' || (af.t === 'kw' && /^(this|new|true|false|null)$/.test(af.v)) || (af.t === 'op' && af.v === '('); }
    /* The offset of the ')' that closes a parenthesised reference type, (Name) or (Name<..>), or 0. A sequence with no
       type argument counts only as (Name), so (a < b) and (x) + y keep their meaning. */
    function castClose() {
      if (!is('(') || peek(1).t !== 'id') return 0;
      var k = 2, depth = 0, generic = false;
      for (;;) {
        var t = peek(k);
        if (t.t === 'op' && t.v === ')') return depth === 0 && (generic || k === 2) ? k : 0;
        if (t.t === 'op' && t.v === '<') { depth++; generic = true; }
        else if (t.t === 'op' && t.v === '>') { if (--depth < 0) return 0; }
        else if (!(t.t === 'id' || (t.t === 'op' && /^[.,?&]$/.test(t.v)) || (t.t === 'kw' && /^(extends|super)$/.test(t.v)))) return 0;
        k++;
      }
    }
    function args() { want('(', "'('"); var a = []; if (!is(')')) { do { a.push(expr()); } while (eat(',')); } want(')', "')'"); return a; }
    function postfix(e) {
      for (;;) {
        var t = peek();
        if (is('.')) {
          next(); var nm = peek();
          if (nm.t === 'kw' && nm.v === 'class') throw err(nm, '<identifier> expected');
          if (is('<')) throw limit(nm, 'explicit type arguments are outside this practice editor.');
          nm = ident('member name');
          if (is('(')) e = { k: 'call', recv: e, name: nm.v, args: args(), line: nm.line, col: nm.col };
          else if (nm.v === 'class' ) e = { k: 'classlit', name: e.name, line: nm.line };
          else e = { k: 'field', recv: e, name: nm.v, line: nm.line, col: nm.col };
          continue;
        }
        if (is('::')) throw limit(t, 'method references such as String::length are outside this practice editor; write a lambda instead.');
        if (is('[')) throw limit(t, 'arrays are outside this practice editor; use a List.');
        if (t.t === 'op' && (t.v === '++' || t.v === '--')) { next(); e = { k: 'incdec', op: t.v, target: e, pre: false, line: t.line }; continue; }
        return e;
      }
    }
    function lambdaAhead(at) {
      at = at || 0;
      if (peek(at).t === 'id' && is('->', at + 1)) return true;
      if (!is('(', at)) return false;
      var depth = 0, k = at;
      for (;;) { var t = peek(k); if (t.t === 'eof') return false; if (t.t === 'op' && t.v === '(') depth++; if (t.t === 'op' && t.v === ')') { depth--; if (depth === 0) return is('->', k + 1); } k++; }
    }
    function lambda() {
      var t = peek(), ps = [];
      if (t.t === 'id') { next(); ps.push(t.v); }
      else { next(); if (!is(')')) { do { if (eat('final')) { type(true); ps.push(ident('lambda parameter').v); } else if (peek().t === 'id' && (is(',', 1) || is(')', 1))) ps.push(next().v); else { type(true); ps.push(ident('lambda parameter').v); } } while (eat(',')); } want(')', "')'"); }
      want('->');
      var body = is('{') ? block() : expr();
      return { k: 'lambda', params: ps, body: body, line: t.line, col: t.col };
    }
    function primary() {
      var t = peek();
      if (lambdaAhead()) return lambda();
      if (t.t === 'int' || t.t === 'long' || t.t === 'double') {
        next(); var v = Number(t.v);
        if (t.t === 'int' && v > 2147483648) throw err(t, 'integer number too large');
        return { k: 'lit', v: { k: t.t, v: v }, line: t.line, col: t.col };
      }
      if (t.t === 'str') { next(); return { k: 'lit', v: t.v, line: t.line }; }
      if (t.t === 'char') { next(); return { k: 'lit', v: { k: 'char', v: t.v.charCodeAt(0) }, line: t.line }; }
      if (t.t === 'kw') {
        if (t.v === 'true' || t.v === 'false') { next(); return { k: 'lit', v: t.v === 'true', line: t.line }; }
        if (t.v === 'null') { next(); return { k: 'lit', v: null, line: t.line }; }
        if (t.v === 'this') { next(); return { k: 'this', line: t.line, col: t.col }; }
        if (t.v === 'new') {
          next(); var ty = type();
          var a = args(), body = null;
          if (is('{')) { body = { kind: 'class', name: ty.name + ' (anonymous)', impl: [ty], fields: [], methods: [], ctors: [], line: t.line, anon: true, file: fileName }; next(); while (!is('}')) { if (peek().t === 'eof') throw err(peek(), "reached end of file while parsing (missing '}')"); member(body); } next(); }
          return { k: 'new', ty: ty, args: a, body: body, line: t.line, col: t.col };
        }
        if (PRIM[t.v] && is('.', 1) && peek(2).v === 'class') { next(); next(); next(); return { k: 'classlit', name: t.v, line: t.line }; }
        notHere(t);
        throw err(t, 'illegal start of expression');
      }
      if (t.t === 'id') {
        next();
        if (is('(')) return { k: 'call', recv: null, name: t.v, args: args(), line: t.line, col: t.col };
        if (is('.') && peek(1).t === 'kw' && peek(1).v === 'class') { next(); next(); return { k: 'classlit', name: t.v, line: t.line, col: t.col }; }
        return { k: 'name', name: t.v, line: t.line, col: t.col };
      }
      if (eat('(')) { var e = expr(); want(')', "')'"); return e; }
      if (t.t === 'eof') throw err(t, 'reached end of file while parsing');
      throw err(t, 'illegal start of expression');
    }
  }

  /* ---------- values ---------- */
  function num(k, v) { if (k === 'int') v = v | 0; return { k: k, v: v }; }
  /* A number stored in a List or Map is an Integer/Long/Double object in Java: it keeps its value but is marked boxed. */
  function box(x) { return isNum(x) && !x.boxed ? { k: x.k, v: x.v, boxed: true } : x; }
  var UNBOX = { int: 'java.lang.Integer.intValue()', long: 'java.lang.Long.longValue()', double: 'java.lang.Double.doubleValue()', boolean: 'java.lang.Boolean.booleanValue()', char: 'java.lang.Character.charValue()' };
  function unboxNull(kind) { return new JThrow(exc('NullPointerException', 'Cannot invoke "' + UNBOX[kind] + '" because value is null')); }
  function isNum(x) { return x !== null && typeof x === 'object' && (x.k === 'int' || x.k === 'long' || x.k === 'double' || x.k === 'char'); }
  function wider(a, b) { if (a.k === 'double' || b.k === 'double') return 'double'; if (a.k === 'long' || b.k === 'long') return 'long'; return 'int'; }
  function showDouble(v) {
    if (v !== v) return 'NaN';
    if (!isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity';
    if (v === 0) return 1 / v < 0 ? '-0.0' : '0.0';
    var a = Math.abs(v);
    if (a >= 1e-3 && a < 1e7) { var s = String(v); return s.indexOf('.') < 0 ? s + '.0' : s; }
    var e = v.toExponential().split('e'), m = e[0];
    if (m.indexOf('.') < 0) m += '.0';
    return m + 'E' + parseInt(e[1], 10);
  }
  function show(x) {
    if (x === null || x === undefined) return 'null';
    if (typeof x === 'string') return x;
    if (typeof x === 'boolean') return String(x);
    if (isNum(x)) { if (x.k === 'char') return String.fromCodePoint(x.v); if (x.k === 'double') return showDouble(x.v); return String(x.v); }
    if (x.jt === 'list') return '[' + x.items.map(show).join(', ') + ']';
    if (x.jt === 'map' && x.keys.length > 1) throw new Stop('printing a Map with more than one entry is outside this practice editor, because it does not model HashMap order; check each key with get instead');
    if (x.jt === 'map') return '{' + x.keys.map(function (k, i) { return show(k) + '=' + show(x.vals[i]); }).join(', ') + '}';
    if (x.jt === 'mock') return 'Mock for ' + x.iface.name + ', hashCode: ' + x.id;
    if (x.jt === 'exc') return fqcn(x.type) + (x.message !== null ? ': ' + x.message : '');
    if (x.jt === 'lambda') return 'lambda';
    if (x.jt === 'obj') return x.cls.name + '@' + x.id.toString(16);
    if (x.jt === 'classlit') return 'class ' + x.name;
    return String(x);
  }
  function jEquals(a, b) {
    if (a === b) return true;
    if (a === null || b === null || a === undefined || b === undefined) return false;
    if (isNum(a) && isNum(b)) return a.v === b.v;
    if (typeof a === 'string' && typeof b === 'string') return a === b;
    if (a.jt === 'list' && b.jt === 'list') return a.items.length === b.items.length && a.items.every(function (x, i) { return jEquals(x, b.items[i]); });
    if (a.jt === 'map' && b.jt === 'map') return a.keys.length === b.keys.length && a.keys.every(function (k, i) { var j = mapIndex(b, k); return j >= 0 && jEquals(a.vals[i], b.vals[j]); });
    return false;
  }
  function mapIndex(m, k) { for (var i = 0; i < m.keys.length; i++) if (jEquals(m.keys[i], k)) return i; return -1; }

  function JThrow(exc) { this.exc = exc; }
  function Stop(msg) { this.msg = msg; }
  function exc(type, message) { return { jt: 'exc', type: type, message: message === undefined ? null : message }; }
  function AssertFail(message, type) { this.message = message; this.type = type || 'org.opentest4j.AssertionFailedError'; }

  /* ---------- program ---------- */
  var ASSERTS = ['assertEquals', 'assertNotEquals', 'assertTrue', 'assertFalse', 'assertNull', 'assertNotNull', 'assertThrows', 'assertSame', 'fail'];
  var MOCKITO = ['mock', 'when', 'verify', 'times', 'never', 'atLeastOnce', 'any', 'anyInt', 'anyString', 'eq'];
  var UTIL = ['List', 'ArrayList', 'Map', 'HashMap'];
  /* Legal names this subset does not model: reported as limits, never as compile errors. */
  var BOXED = { Integer: 'int', Long: 'long', Double: 'double', Boolean: 'boolean' };
  var JDK_LANG = ['StringBuilder', 'StringBuffer', 'Character', 'Byte', 'Short', 'Float', 'Number', 'CharSequence', 'Iterable', 'Comparable', 'Class', 'Thread', 'Void', 'Enum', 'Record', 'Runtime', 'Process', 'ClassCastException', 'StringIndexOutOfBoundsException', 'ArrayIndexOutOfBoundsException', 'NegativeArraySizeException', 'InterruptedException', 'CloneNotSupportedException', 'SecurityException', 'ArrayStoreException', 'OutOfMemoryError'];
  var JDK_UTIL = ['Objects', 'Arrays', 'Collections', 'Set', 'HashSet', 'LinkedHashSet', 'TreeSet', 'SortedSet', 'LinkedList', 'LinkedHashMap', 'TreeMap', 'SortedMap', 'Optional', 'Iterator', 'ListIterator', 'Collection', 'Deque', 'ArrayDeque', 'Queue', 'PriorityQueue', 'Stack', 'Vector', 'Scanner', 'Random', 'StringJoiner', 'UUID', 'NoSuchElementException', 'ConcurrentModificationException', 'Locale', 'EnumMap', 'EnumSet', 'BitSet'];
  var JUNIT_MORE = ['assertAll', 'assertArrayEquals', 'assertIterableEquals', 'assertLinesMatch', 'assertDoesNotThrow', 'assertThrowsExactly', 'assertTimeout', 'assertTimeoutPreemptively', 'assertInstanceOf', 'assertNotSame'];
  var MOCKITO_MORE = ['verifyNoInteractions', 'verifyNoMoreInteractions', 'doReturn', 'doThrow', 'doNothing', 'doAnswer', 'doCallRealMethod', 'spy', 'reset', 'inOrder', 'atLeast', 'atMost', 'only', 'timeout', 'after', 'lenient', 'mockStatic', 'mockConstruction', 'clearInvocations', 'anyLong', 'anyDouble', 'anyBoolean', 'anyChar', 'anyList', 'anyMap', 'anySet', 'anyCollection', 'anyIterable', 'argThat', 'intThat', 'isNull', 'notNull', 'isNotNull', 'isA', 'same', 'refEq', 'nullable', 'startsWith', 'endsWith', 'contains', 'matches'];

  function compile(sources) {
    var problems = [], units = [], classes = {}, statics = {}, typesIn = {}, starImports = { junit: false, mockito: false }, condDepth = 0;
    sources.forEach(function (s) {
      try { var u = parse(s.code, s.file); u.editable = s.editable; units.push(u); }
      catch (e) { if (e instanceof Problem) { e.file = s.file; problems.push(e); } else throw e; }
    });
    if (problems.length) return { problems: problems };
    units.forEach(function (u) {
      var imp = { test: false, junitStar: false, util: {}, utilStar: false };
      u.imports.forEach(function (im) {
        var bad = function (msg) { var pr = limit(im, msg); pr.file = u.file; problems.push(pr); };
        if (im.isStatic) {
          if (im.name === 'org.junit.jupiter.api.Assertions' && im.star) { starImports.junit = true; ASSERTS.forEach(function (a) { statics[a] = 'junit'; }); }
          else if (/^org\.junit\.jupiter\.api\.Assertions\.[A-Za-z]+$/.test(im.name)) { var nm = im.name.split('.').pop(); if (ASSERTS.indexOf(nm) < 0) bad('this practice editor knows only these assertions: ' + ASSERTS.join(', ') + '.'); else statics[nm] = 'junit'; }
          else if ((im.name === 'org.mockito.Mockito' || im.name === 'org.mockito.ArgumentMatchers') && im.star) starImports.mockito = true, MOCKITO.forEach(function (a) { if (im.name === 'org.mockito.Mockito' || /^(any|anyInt|anyString|eq)$/.test(a)) statics[a] = 'mockito'; });
          else if (/^org\.mockito\.(Mockito|ArgumentMatchers)\.[A-Za-z]+$/.test(im.name)) { var mn = im.name.split('.').pop(); if (MOCKITO.indexOf(mn) < 0) bad('this practice editor knows only these Mockito methods: ' + MOCKITO.join(', ') + '.'); else statics[mn] = 'mockito'; }
          else bad('this practice editor knows only static imports from org.junit.jupiter.api.Assertions and org.mockito.Mockito.');
        } else {
          if (im.name === 'org.junit.jupiter.api.Test' || im.name === 'org.junit.jupiter.api.BeforeEach') imp.test = true;
          /* jt-engine (review r1 TS-COV-02): the class imports behind Assertions.assertEquals(..) and Mockito.mock(..). */
          else if (im.name === 'org.junit.jupiter.api.Assertions') imp.assertions = true;
          else if (im.name === 'org.mockito.Mockito') imp.mockito = true;
          else if (im.name === 'org.junit.jupiter.api' && im.star) { imp.test = true; imp.junitStar = true; }
          else if (im.name === 'java.util' && im.star) imp.utilStar = true;
          else if (/^java\.util\.(List|ArrayList|Map|HashMap|Comparator)$/.test(im.name)) imp.util[im.name.split('.').pop()] = true;
          else bad('this practice editor knows only JUnit Jupiter, Mockito and java.util List, ArrayList, Map, HashMap and Comparator imports.');
        }
      });
      u.imp = imp;
      u.types.forEach(function (t) {
        if (classes[t.name]) { var pr = err(t, 'duplicate class: ' + t.name); pr.file = u.file; problems.push(pr); }
        classes[t.name] = t; typesIn[t.name] = u;
      });
    });
    if (problems.length) return { problems: problems };
    /* symbol check: unknown names, methods and types, javac-certain errors */
    var analysis = { methods: [] };
    units.forEach(function (u) { u.types.forEach(function (t) { checkType(t, u); }); });
    return { problems: problems, units: units, classes: classes, statics: statics, analysis: analysis };

    function report(node, msg, kind) { var pr = new Problem(node.line, node.col || 1, msg, kind || 'error'); pr.file = currentFile; problems.push(pr); }
    var currentFile = null;
    function jdkName(n, u) { return JDK_LANG.indexOf(n) >= 0 || (JDK_UTIL.indexOf(n) >= 0 && u.imp.utilStar); }
    function knownType(ty, u) {
      if (!ty) return true;
      if (BOXED[ty.name]) { report(ty, 'the boxed type ' + ty.name + ' is outside this practice editor as a variable, field, parameter or return type; use ' + BOXED[ty.name] + ' (List<' + ty.name + '> and Map<String, ' + ty.name + '> type arguments are fine).', 'limit'); return true; }
      if (PRIM[ty.name] || ty.name === 'String' || ty.name === 'Object' || EXC.hasOwnProperty(ty.name) || classes[ty.name] || ty.isVar) return true;
      if (ty.name === 'Comparator' || ty.name === 'Runnable' || ty.name === 'Supplier' || ty.name === 'Predicate' || ty.name === 'Function') {
        if (ty.name !== 'Comparator' && ty.name !== 'Runnable') { report(ty, ty.name + ' is outside this practice editor; declare your own interface.', 'limit'); return true; }
        if (ty.name === 'Comparator' && !(u.imp.utilStar || u.imp.util.Comparator)) { if (!u.imp.utilStar) { report(ty, 'cannot find symbol\n  symbol: class Comparator (add import java.util.Comparator; or import java.util.*;)'); return true; } }
        return true;
      }
      if (UTIL.indexOf(ty.name) >= 0) { if (!(u.imp.utilStar || u.imp.util[ty.name])) report(ty, 'cannot find symbol\n  symbol: class ' + ty.name + ' (add import java.util.' + ty.name + ';)'); return true; }
      if (jdkName(ty.name, u)) { report(ty, ty.name + ' is outside this practice editor.', 'limit'); return true; }
      report(ty, 'cannot find symbol\n  symbol: class ' + ty.name, 'error');
      return false;
    }
    function checkType(t, u) {
      currentFile = u.file;
      t.impl.forEach(function (it) { if (it.name === 'Comparator' || it.name === 'Runnable') return; if (!classes[it.name]) report(it, 'cannot find symbol\n  symbol: class ' + it.name); else if (classes[it.name].kind !== 'interface') report(it, 'interface expected here'); });
      if (t.kind === 'class') {
        t.impl.forEach(function (it) {
          var iface = classes[it.name]; if (!iface || iface.kind !== 'interface') return;
          iface.methods.forEach(function (im) { var mine = t.methods.filter(function (m) { return m.name === im.name && m.params.length === im.params.length; })[0];
            if (!mine) report(t, t.name + ' is not abstract and does not override abstract method ' + im.name + '(' + im.params.map(function (pp) { return pp.type.name; }).join(',') + ') in ' + iface.name);
            else if (!mine.mods.public) report(mine, im.name + '(' + im.params.map(function (pp) { return pp.type.name; }).join(',') + ') in ' + t.name + ' cannot implement ' + im.name + '(' + im.params.map(function (pp) { return pp.type.name; }).join(',') + ') in ' + iface.name + '\n  attempting to assign weaker access privileges; was public'); });
        });
      }
      t.fields.forEach(function (f) { knownType(f.type, u); if (f.init) walkExpr(f.init, scopeFor(t, null), u, t); });
      t.ctors.forEach(function (c) { var sc = scopeFor(t, c.params, c.body); c.params.forEach(function (pp) { knownType(pp.type, u); }); walkBlock(c.body, sc, u, t, { type: { name: 'void' } }); });
      t.methods.forEach(function (m) {
        m.annos.forEach(function (a) {
          if (a.name === 'Test' || a.name === 'BeforeEach') { if (!u.imp.test) report(a, 'cannot find symbol\n  symbol: class ' + a.name + ' (add import org.junit.jupiter.api.' + a.name + ';)'); }
          else if (a.name === 'Override') { var found = t.impl.some(function (it) { var ifc = classes[it.name]; return (ifc && ifc.methods.some(function (im) { return im.name === m.name; })) || (it.name === 'Comparator' && m.name === 'compare') || (it.name === 'Runnable' && m.name === 'run'); }); if (!found) report(a, 'method does not override or implement a method from a supertype'); }
          else if (a.name.indexOf('.') >= 0) report(a, 'qualified annotations are outside this practice editor; import the annotation and write @' + a.name.split('.').pop() + '.', 'limit');
          else report(a, '@' + a.name + ' is outside this practice editor; it knows @Test, @BeforeEach and @Override.', 'limit');
        });
        if (m.annos.some(function (a) { return a.name === 'Test' || a.name === 'BeforeEach'; })) {
          var what = m.annos.some(function (a) { return a.name === 'Test'; }) ? 'this test method: a @Test method' : 'the tests in this class: a @BeforeEach method';
          if (m.type.name !== 'void') report(m, 'JUnit would not run ' + what + ' must return void, and this one returns ' + m.type.name + '. The Java compiles; leave out the return type and write void.', 'junit');
          if (m.params.length) report(m, 'parameters on a @Test method are outside this practice editor.', 'limit');
          if (m.mods.private && !m.annos.some(function (a) { return a.name === 'Test'; })) report(m, 'The JUnit User Guide says a @BeforeEach method must not be private. JUnit 6.1.3 still runs the tests in this class, but warns that this will be disallowed in a future release. This practice editor does not check this case; leave out private.', 'limit');
          else if (m.mods.private) report(m, 'JUnit would not run ' + what + ' must not be private. The Java compiles; leave out private.', 'junit');
          if (m.mods.static) report(m, 'JUnit would not run ' + what + ' must not be static. The Java compiles; leave out static.', 'junit');
        }
        knownType(m.type, u);
        m.params.forEach(function (pp) { knownType(pp.type, u); });
        if (m.body) walkBlock(m.body, scopeFor(t, m.params, m.body), u, t, m);
        if (m.body && m.type.name !== 'void' && completesNormally(m.body)) report({ line: lastLine(m.body), col: 1 }, 'missing return statement');
        if (m.annos.some(function (a) { return a.name === 'Test'; })) analysis.methods.push(summarize(t, m, u));
      });
    }
    function lastLine(b) { return b.body.length ? b.body[b.body.length - 1].line : b.line; }
    function completesNormally(s) {
      if (!s) return true;
      if (s.k === 'return' || s.k === 'throw') return false;
      if (s.k === 'block') { for (var i = 0; i < s.body.length; i++) if (!completesNormally(s.body[i])) return false; return true; }
      if (s.k === 'if') return !s.el || completesNormally(s.th) || completesNormally(s.el);
      return true;
    }
    /* Per body: how often each local name is declared and assigned, for the bounded effectively-final model. */
    function census(node, acc) {
      if (!node || typeof node !== 'object') return acc;
      if (Array.isArray(node)) { node.forEach(function (x) { census(x, acc); }); return acc; }
      var bump = function (map, n) { map[n] = (map[n] || 0) + 1; };
      if (node.k === 'decl') node.decls.forEach(function (d) { bump(acc.decl, d.name); });
      if (node.k === 'foreach') bump(acc.decl, node.name);
      if (node.k === 'lambda') node.params.forEach(function (pn) { bump(acc.decl, pn); });
      if ((node.k === 'assign' || node.k === 'incdec') && node.target && node.target.k === 'name') bump(acc.asg, node.target.name);
      if (node.methods) node.methods.forEach(function (m) { m.params.forEach(function (pp) { bump(acc.decl, pp.name); }); census(m.body, acc); });
      Object.keys(node).forEach(function (key) { if (key !== 'ty' && key !== 'type' && key !== 'impl' && key !== 'methods' && node[key] && typeof node[key] === 'object') census(node[key], acc); });
      return acc;
    }
    function scopeFor(t, ps, body) { var sc = { vars: {}, parent: null, cls: t, fx: census(body || null, { decl: {}, asg: {} }) }; (ps || []).forEach(function (pp) { sc.vars[pp.name] = pp.type; sc.fx.decl[pp.name] = (sc.fx.decl[pp.name] || 0) + 1; }); return sc; }
    function lookup(sc, n) { for (var s = sc; s; s = s.parent) if (Object.prototype.hasOwnProperty.call(s.vars, n)) return s.vars[n]; return undefined; }
    function holder(sc, n) { for (var s = sc; s; s = s.parent) if (Object.prototype.hasOwnProperty.call(s.vars, n)) return s; return null; }
    /* A local captured by a lambda or an anonymous class must be effectively final. Proven only when the name is declared once,
       with a value, and assigned somewhere; a capture the bounded model cannot decide is a limit. */
    function capture(e, sc, s) {
      var crossed = null, fx = null;
      for (var q = sc; q && q !== s; q = q.parent) if (q.boundary) crossed = q.boundary;
      if (!crossed) return;
      for (var r = s; r; r = r.parent) if (r.fx) { fx = r.fx; break; }
      if (!fx) return;
      var where = crossed === 'lambda' ? 'a lambda expression' : 'an inner class';
      if ((fx.decl[e.name] || 0) === 1 && s.da && s.da[e.name] === 'yes' && fx.asg[e.name] === 1) return;
      if ((fx.decl[e.name] || 0) !== 1 || (s.da && s.da[e.name] !== undefined)) { if (fx.asg[e.name]) report(e, 'the practice editor cannot tell whether ' + e.name + ' is effectively final, which Java requires for a local used inside ' + where + '.', 'limit'); return; }
      if (fx.asg[e.name]) report(e, 'local variables referenced from ' + where + ' must be final or effectively final');
    }
    /* Definite assignment, same-block model: a read with no assignment before it is javac's error; a read after an
       assignment inside a branch, loop or lambda cannot be decided here and is a limit. */
    function readLocal(e, sc, s) {
      if (!s.da || s.da[e.name] === undefined) return;
      if (s.da[e.name] === 'no') report(e, 'variable ' + e.name + ' might not have been initialized');
      else if (s.da[e.name] === 'maybe') report(e, 'the practice editor cannot prove that ' + e.name + ' is assigned on every path before this line; give it a value where it is declared.', 'limit');
    }
    function assignLocal(e, sc, s) {
      if (!s.da || s.da[e.name] === undefined || s.da[e.name] === 'yes') return;
      var sure = condDepth === 0;
      for (var q = sc; q && q !== s; q = q.parent) if (q.uncertain) sure = false;
      s.da[e.name] = sure ? 'yes' : 'maybe';
    }
    function fieldOf(t, n) { for (var i = 0; i < t.fields.length; i++) if (t.fields[i].name === n) return t.fields[i]; return null; }
    function walkBlock(b, sc, u, t, m) { var inner = { vars: {}, parent: sc, cls: t }, dead = false, told = false; b.body.forEach(function (s) { if (dead && !told) { report(s, 'unreachable statement'); told = true; } walkStmt(s, inner, u, t, m); if (!completesNormally(s)) dead = true; }); }
    function walkStmt(s, sc, u, t, m) {
      if (s.k === 'block') return walkBlock(s, sc, u, t, m);
      if (s.k === 'decl') { knownType(s.ty, u); s.decls.forEach(function (d) { if (lookup(sc, d.name) !== undefined) report(d, 'variable ' + d.name + ' is already defined in method ' + (m.name || t.name)); var it = d.init ? walkExpr(d.init, sc, u, t) : null; if (d.init && !s.ty.isVar) typeCompat(s.ty, it, d.init); sc.vars[d.name] = s.ty.isVar ? (it || { name: 'Object' }) : s.ty; if (!d.init) (sc.da = sc.da || {})[d.name] = 'no'; }); return; }
      if (s.k === 'expr') { walkExpr(s.e, sc, u, t); return; }
      if (s.k === 'return') { if (s.e && m.type && m.type.name === 'void') report(s, 'incompatible types: unexpected return value'); else if (!s.e && m.type && m.type.name !== 'void') report(s, 'incompatible types: missing return value'); if (s.e) { var rt = walkExpr(s.e, sc, u, t); if (m.type) typeCompat(m.type, rt, s.e); } return; }
      if (s.k === 'if') { var ct = walkExpr(s.c, sc, u, t); if (ct && ct.name !== 'boolean' && ct.name !== 'Boolean') report(s.c, 'incompatible types: ' + ct.name + ' cannot be converted to boolean'); walkStmt(s.th, { vars: {}, parent: sc, cls: t, uncertain: true }, u, t, m); if (s.el) walkStmt(s.el, { vars: {}, parent: sc, cls: t, uncertain: true }, u, t, m); return; }
      if (s.k === 'throw') { walkExpr(s.e, sc, u, t); return; }
      if (s.k === 'foreach') { knownType(s.ty, u); walkExpr(s.src, sc, u, t); var fs = { vars: {}, parent: sc, cls: t, uncertain: true }; fs.vars[s.name] = s.ty; walkStmt(s.body, fs, u, t, m); return; }
    }
    function isLocal(sc, n) { for (var s = sc; s && s.parent; s = s.parent) if (Object.prototype.hasOwnProperty.call(s.vars, n)) return true; return false; }
    function typeCompat(want, got, node) {
      if (!want || !got) return;
      var w = want.name, g = got.name;
      if (g === 'null' && PRIM[w]) { report(node, 'incompatible types: <null> cannot be converted to ' + w); return; }
      if (w === g || g === 'null' && !PRIM[w] || w === 'Object' && g !== 'void') return;
      var nums = { char: 1, int: 2, long: 3, double: 4 };
      if (nums[w] && nums[g]) { if (nums[g] > nums[w]) report(node, 'incompatible types: possible lossy conversion from ' + g + ' to ' + w); return; }
      var box = { Integer: 'int', Long: 'long', Double: 'double', Boolean: 'boolean' };
      if (box[w] === g || box[g] === w) return;
      if ((PRIM[w] || w === 'String') && (PRIM[g] || g === 'String')) { report(node, 'incompatible types: ' + g + ' cannot be converted to ' + w); return; }
      if (g === 'void') report(node, "incompatible types: void cannot be converted to " + w);
    }
    function isNullLit(x) { return !!x && x.k === 'lit' && x.v === null; }
    /* A literal null argument where every resolved candidate of that arity declares the same primitive parameter type:
       javac rejects it. Anything less certain is left as before. */
    function nullArgs(cands, args) {
      args.forEach(function (a, i) {
        if (!isNullLit(a) || !cands.length) return;
        var pt = cands[0].params[i].type;
        if (PRIM[pt.name] && cands.every(function (x) { return x.params[i].type.name === pt.name; })) typeCompat(pt, { name: 'null' }, a);
      });
    }
    function isArith(op) { return op === '+' || op === '-' || op === '*' || op === '/' || op === '%'; }
    /* A literal null as an arithmetic operand: legal only for + with a String; javac rejects every other case. */
    function nullArith(e, op, other) {
      if (op === '+' && other && other.name === 'String') return { name: 'String' };
      if (op === '+' && !other) { report(e, 'adding the literal null to a value whose type this practice editor cannot work out is outside it; Java allows it only when the other side is a String.', 'limit'); return null; }
      report(e, "bad operand types for binary operator '" + op + "'"); return null;
    }
    function isRef(ty) { return !!ty && !!ty.name && !PRIM[ty.name] && ty.name !== 'null' && !ty.isClassRef; }
    function methodsNamed(t, n) { return t.methods.filter(function (m) { return m.name === n; }); }
    function walkExpr(e, sc, u, t) {
      if (!e) return null;
      switch (e.k) {
        case 'lit': return { name: e.v === null ? 'null' : typeof e.v === 'string' ? 'String' : typeof e.v === 'boolean' ? 'boolean' : e.v.k };
        case 'this': return { name: t.name };
        case 'name': {
          var hs = holder(sc, e.name); if (hs) { readLocal(e, sc, hs); capture(e, sc, hs); return hs.vars[e.name]; }
          var f = fieldOf(t, e.name); if (f) return f.type;
          if (classes[e.name] || EXC.hasOwnProperty(e.name) || /^(Integer|Math|String|System|Long|Double)$/.test(e.name)) return { name: e.name, isClassRef: true };
          if ((UTIL.indexOf(e.name) >= 0 || e.name === 'Comparator') && (u.imp.utilStar || u.imp.util[e.name])) return { name: e.name, isClassRef: true };
          if (jdkName(e.name, u)) return { name: e.name, isClassRef: true };
          report(e, 'cannot find symbol\n  symbol: variable ' + e.name); return null;
        }
        case 'field': {
          var rt = walkExpr(e.recv, sc, u, t);
          if (e.recv.k === 'name' && e.recv.name === 'System' && e.name === 'out') return { name: 'PrintStream' };
          if (rt && classes[rt.name]) { var ff = fieldOf(classes[rt.name], e.name); if (!ff) { report(e, 'cannot find symbol\n  symbol: variable ' + e.name); return null; } if (ff.mods.private && classes[rt.name] !== t) report(e, e.name + ' has private access in ' + rt.name); return ff.type; }
          if (rt && rt.isClassRef && classes[rt.name]) { var sf = fieldOf(classes[rt.name], e.name); if (!sf) { report(e, 'cannot find symbol\n  symbol: variable ' + e.name + '\n  location: class ' + rt.name); return null; } if (!sf.mods.static) report(e, 'non-static variable ' + e.name + ' cannot be referenced from a static context'); return sf.type; }
          if (rt && rt.isClassRef) { report(e, 'static fields such as ' + rt.name + '.' + e.name + ' are outside this practice editor.', 'limit'); return null; }
          return null;
        }
        case 'assign': {
          if (e.op === '=' && e.target.k === 'name' && holder(sc, e.target.name)) { var vt0 = walkExpr(e.e, sc, u, t), hs2 = holder(sc, e.target.name); capture(e.target, sc, hs2); assignLocal(e.target, sc, hs2); typeCompat(hs2.vars[e.target.name], vt0, e.e); return hs2.vars[e.target.name]; }
          var tt = walkExpr(e.target, sc, u, t), vt = walkExpr(e.e, sc, u, t); if (e.op === '=') typeCompat(tt, vt, e.e); else if (isNullLit(e.e)) nullArith(e, e.op.charAt(0), tt); return tt;
        }
        case 'incdec': return walkExpr(e.target, sc, u, t);
        case 'un': { var at = walkExpr(e.a, sc, u, t); if (e.op !== '!' && isNullLit(e.a)) { report(e, "bad operand type <null> for unary operator '" + e.op + "'"); return null; } return e.op === '!' ? { name: 'boolean' } : at; }
        case 'cond': walkExpr(e.c, sc, u, t); condDepth++; var a1 = walkExpr(e.a, sc, u, t); walkExpr(e.b, sc, u, t); condDepth--; return a1;
        case 'bin': {
          var l = walkExpr(e.a, sc, u, t); if (e.op === '&&' || e.op === '||') condDepth++; var r = walkExpr(e.b, sc, u, t); if (e.op === '&&' || e.op === '||') condDepth--;
          e.lt = l ? l.name : null; e.rt = r ? r.name : null;
          if (e.op === '==' || e.op === '!=') {
            var nl = isNullLit(e.a), nr = isNullLit(e.b);
            if ((nl && r && PRIM[r.name]) || (nr && l && PRIM[l.name])) report(e, "bad operand types for binary operator '" + e.op + "'");
            else if (!nl && !nr && isRef(l) && isRef(r)) report(e, 'comparing two object references with ' + e.op + ' is outside this practice editor: it tests whether they are the same object, not equal values. Use .equals(...) to compare values.', 'limit');
          }
          if (/^(==|!=|<|>|<=|>=|&&|\|\|)$/.test(e.op)) {
            if ((e.op === '&&' || e.op === '||') && ((l && l.name !== 'boolean' && l.name !== 'Boolean') || (r && r.name !== 'boolean' && r.name !== 'Boolean'))) report(e, "bad operand types for binary operator '" + e.op + "'");
            return { name: 'boolean' };
          }
          if (isArith(e.op) && (isNullLit(e.a) || isNullLit(e.b))) return nullArith(e, e.op, isNullLit(e.a) ? (isNullLit(e.b) ? { name: 'null' } : r) : l);
          if (e.op === '+' && ((l && l.name === 'String') || (r && r.name === 'String'))) return { name: 'String' };
          if (l && r && (l.name === 'boolean' || r.name === 'boolean')) report(e, "bad operand types for binary operator '" + e.op + "'");
          if (l && r && l.name === 'String' || r && r.name === 'String') { if (e.op !== '+') report(e, "bad operand types for binary operator '" + e.op + "'"); }
          var order = ['char', 'int', 'long', 'double'];
          if (l && r && order.indexOf(l.name) >= 0 && order.indexOf(r.name) >= 0) return { name: order[Math.max(1, order.indexOf(l.name), order.indexOf(r.name))] };
          return l || r;
        }
        case 'classlit': if (!(classes[e.name] || EXC.hasOwnProperty(e.name) || PRIM[e.name] || e.name === 'String')) { if (jdkName(e.name, u)) report(e, e.name + '.class is outside this practice editor.', 'limit'); else report(e, 'cannot find symbol\n  symbol: class ' + e.name); } return { name: 'Class' };
        case 'lambda': { var ls = { vars: {}, parent: sc, cls: t, uncertain: true, boundary: 'lambda' }; e.params.forEach(function (pn) { ls.vars[pn] = null; }); if (e.body.k === 'block') walkBlock(e.body, ls, u, t, { name: 'lambda', type: null }); else walkExpr(e.body, ls, u, t); return { name: 'lambda' }; }
        case 'new': {
          knownType(e.ty, u); e.args.forEach(function (a) { walkExpr(a, sc, u, t); });
          var c = classes[e.ty.name];
          if (c && c.kind === 'interface' && !e.body) report(e, c.name + ' is abstract; cannot be instantiated');
          if (c && c.kind === 'class') { var arity = e.args.length; nullArgs(c.ctors.filter(function (k) { return k.params.length === arity; }), e.args); if (c.ctors.length ? !c.ctors.some(function (k) { return k.params.length === arity; }) : arity !== 0) report(e, 'constructor ' + c.name + ' in class ' + c.name + ' cannot be applied to given types;\n  found: ' + arity + ' argument' + (arity === 1 ? '' : 's')); }
          if (e.body) { var anonScope = { vars: {}, parent: sc, cls: e.body, uncertain: true, boundary: 'inner' }; e.body.methods.forEach(function (m) { var ms = { vars: {}, parent: anonScope, cls: e.body }; m.params.forEach(function (pp) { ms.vars[pp.name] = pp.type; }); if (m.body) walkBlock(m.body, ms, u, e.body, m); }); }
          return { name: e.ty.name, args: e.ty.args };
        }
        case 'call': {
          /* jt-engine: Assertions.x(..) / Mockito.x(..) through a class import run as the static-imported method (e.q). */
          if (e.recv && e.recv.k === 'name' && ((e.recv.name === 'Assertions' && u.imp.assertions) || (e.recv.name === 'Mockito' && u.imp.mockito))) {
            var qn = e.recv.name, ql = qn === 'Assertions' ? ASSERTS : MOCKITO;
            if (ql.indexOf(e.name) < 0) { e.args.forEach(function (a) { walkExpr(a, sc, u, t); }); report(e, qn + '.' + e.name + ' is outside this practice editor; it knows these ' + (qn === 'Assertions' ? 'assertions' : 'Mockito methods') + ': ' + ql.join(', ') + '.', 'limit'); return null; }
            e.recv = null; e.q = qn === 'Assertions' ? 'junit' : 'mockito';
          }
          var ats = e.args.map(function (a) { return walkExpr(a, sc, u, t); });
          if (!e.recv) {
            if ((statics[e.name] === 'junit' || e.q === 'junit') && (e.q || !methodsNamed(t, e.name).length)) {
              var numT = function (x) { return !!x && /^(int|long|double|char)$/.test(x.name); };
              if ((e.name === 'assertEquals' || e.name === 'assertNotEquals') && (e.args.length > 3 || (e.args.length === 3 && numT(ats[2])))) report(e, e.name + ' with a third number (a delta for comparing decimals) is outside this practice editor; compare whole numbers, or give the message as a "string".', 'limit');
              if (e.name === 'assertSame' && (numT(ats[0]) || numT(ats[1]) || (ats[0] && ats[0].name === 'String') || (ats[1] && ats[1].name === 'String'))) report(e, 'assertSame on numbers or strings tests object identity, which is outside this practice editor; use assertEquals.', 'limit');
            }
            if (!e.q && methodsNamed(t, e.name).length) { var mm = methodsNamed(t, e.name).filter(function (x) { return x.params.length === e.args.length; })[0]; if (!mm) report(e, 'method ' + e.name + ' in class ' + t.name + ' cannot be applied to given types'); else nullArgs(methodsNamed(t, e.name).filter(function (x) { return x.params.length === e.args.length; }), e.args); return mm ? mm.type : null; }
            if (statics[e.name] || e.q) return builtinStaticType(e.name);
            if (starImports.junit && JUNIT_MORE.indexOf(e.name) >= 0) { report(e, e.name + ' is outside this practice editor; it knows these assertions: ' + ASSERTS.join(', ') + '.', 'limit'); return null; }
            if (starImports.mockito && MOCKITO_MORE.indexOf(e.name) >= 0) { report(e, e.name + ' is outside this practice editor; it knows these Mockito methods: ' + MOCKITO.join(', ') + '.', 'limit'); return null; }
            if (ASSERTS.indexOf(e.name) >= 0) { report(e, 'cannot find symbol\n  symbol: method ' + e.name + ' (add import static org.junit.jupiter.api.Assertions.*;)'); return null; }
            if (MOCKITO.indexOf(e.name) >= 0) { report(e, 'cannot find symbol\n  symbol: method ' + e.name + ' (add import static org.mockito.Mockito.*;)'); return null; }
            report(e, 'cannot find symbol\n  symbol: method ' + e.name); return null;
          }
          var rt2 = walkExpr(e.recv, sc, u, t);
          if (!rt2) return null;
          if (rt2.name === 'PrintStream') { if (e.name !== 'println' && e.name !== 'print') report(e, 'System.out.' + e.name + ' is outside this practice editor; use println.', 'limit'); return { name: 'void' }; }
          if (rt2.isClassRef) {
            var key = rt2.name + '.' + e.name;
            if (/^(Integer\.compare|Integer\.parseInt|Math\.max|Math\.min|Math\.abs|String\.valueOf)$/.test(key)) return { name: key === 'String.valueOf' ? 'String' : 'int' };
            if (classes[rt2.name]) { var sm = methodsNamed(classes[rt2.name], e.name)[0]; if (!sm) { report(e, 'cannot find symbol\n  symbol: method ' + e.name); return null; } if (!sm.mods.static) report(e, 'non-static method ' + e.name + '() cannot be referenced from a static context'); nullArgs(methodsNamed(classes[rt2.name], e.name).filter(function (x) { return x.params.length === e.args.length; }), e.args); return sm.type; }
            report(e, key + ' is outside this practice editor.', 'limit'); return null;
          }
          var rc = classes[rt2.name];
          if (rc) {
            var cands = methodsNamed(rc, e.name);
            rc.impl.forEach(function (it) { if (classes[it.name]) cands = cands.concat(methodsNamed(classes[it.name], e.name)); });
            if (!cands.length) { report(e, 'cannot find symbol\n  symbol: method ' + e.name + '\n  location: ' + (rc.kind === 'interface' ? 'interface ' : 'class ') + rc.name); return null; }
            var fit = cands.filter(function (x) { return x.params.length === e.args.length; })[0];
            if (!fit) { report(e, 'method ' + e.name + ' in ' + (rc.kind === 'interface' ? 'interface ' : 'class ') + rc.name + ' cannot be applied to given types;\n  required: ' + cands[0].params.map(function (pp) { return pp.type.name; }).join(',') + '\n  found: ' + e.args.length + ' argument' + (e.args.length === 1 ? '' : 's')); return null; }
            nullArgs(cands.filter(function (x) { return x.params.length === e.args.length; }), e.args);
            if (fit.mods.private && rc !== t) report(e, e.name + '(' + fit.params.map(function (pp) { return pp.type.name; }).join(',') + ') has private access in ' + rc.name);
            return fit.type;
          }
          var B = { String: { length: 'int', equals: 'boolean', isEmpty: 'boolean', toUpperCase: 'String', toLowerCase: 'String', charAt: 'char', contains: 'boolean', compareTo: 'int', startsWith: 'boolean', trim: 'String', substring: 'String' },
            List: { add: 'boolean', get: 'Object', size: 'int', contains: 'boolean', isEmpty: 'boolean', remove: 'Object', clear: 'void' },
            Map: { put: 'Object', get: 'Object', containsKey: 'boolean', size: 'int', getOrDefault: 'Object', remove: 'Object', isEmpty: 'boolean' },
            Comparator: { compare: 'int' }, Runnable: { run: 'void' }, Integer: { equals: 'boolean', intValue: 'int' } };
          var bn = rt2.name === 'ArrayList' ? 'List' : rt2.name === 'HashMap' ? 'Map' : rt2.name;
          if (B[bn]) {
            if (!B[bn][e.name]) { report(e, bn + '.' + e.name + ' is outside this practice editor.', 'limit'); return null; }
            var r0 = B[bn][e.name];
            if (r0 === 'Object' && rt2.args && rt2.args.length) r0 = bn === 'Map' ? (rt2.args[1] || {}).name : rt2.args[0].name;
            return { name: r0 };
          }
          if (rt2.name === 'lambda' || rt2.name === 'Object' || rt2.name === 'Class' || EXC.hasOwnProperty(rt2.name)) {
            if (EXC.hasOwnProperty(rt2.name) && e.name === 'getMessage') return { name: 'String' };
            return null;
          }
          if (rt2.name === 'int' || rt2.name === 'long' || rt2.name === 'double' || rt2.name === 'boolean' || rt2.name === 'char') { report(e, rt2.name + ' cannot be dereferenced'); return null; }
          return null;
        }
      }
      return null;
    }
    function builtinStaticType(n) { if (n === 'mock') return null; if (n === 'assertThrows') return { name: 'Throwable' }; return { name: 'void' }; }
    function summarize(t, m, u) {
      var out = { cls: t.name, name: m.name, line: m.line, stmts: [] };
      function calls(e, acc) {
        if (!e || typeof e !== 'object') return acc;
        if (e.k === 'call') acc.push({ name: e.name, recv: e.recv && e.recv.k === 'name' ? e.recv.name : e.recv && e.recv.k === 'call' ? '(' + e.recv.name + ')' : e.recv ? '?' : null, args: e.args.length, node: e });
        if (e.k === 'new') acc.push({ name: 'new ' + e.ty.name, isNew: true, cls: e.ty.name, node: e });
        ['recv', 'a', 'b', 'c', 'e', 'target'].forEach(function (k) { if (e[k] && typeof e[k] === 'object' && e[k].k) calls(e[k], acc); });
        if (e.args) e.args.forEach(function (a) { calls(a, acc); });
        if (e.k === 'lambda') { if (e.body.k === 'block') e.body.body.forEach(function (s) { stmtCalls(s, acc); }); else calls(e.body, acc); }
        return acc;
      }
      function stmtCalls(s, acc) { if (s.k === 'expr' || s.k === 'return' || s.k === 'throw') calls(s.e, acc); if (s.k === 'decl') s.decls.forEach(function (d) { calls(d.init, acc); }); if (s.k === 'block') s.body.forEach(function (x) { stmtCalls(x, acc); }); if (s.k === 'if') { calls(s.c, acc); stmtCalls(s.th, acc); if (s.el) stmtCalls(s.el, acc); } return acc; }
      (m.body ? m.body.body : []).forEach(function (s) {
        var cs = stmtCalls(s, []);
        var top = s.k === 'expr' && s.e.k === 'call' ? s.e : s.k === 'decl' && s.decls[0].init && s.decls[0].init.k === 'call' ? s.decls[0].init : null;
        out.stmts.push({ k: s.k, line: s.line, calls: cs, top: top ? top.name : null, decl: s.k === 'decl' ? s.decls.map(function (d) { return d.name; }) : [], declType: s.k === 'decl' ? s.ty.name : null, node: s });
      });
      return out;
    }
  }

  /* ---------- interpreter ---------- */
  function Runner(prog, opts) {
    var classes = prog.classes, statics = prog.statics, steps = 0, ids = 1, out = [];
    var maxSteps = opts.maxSteps || 20000, cov = opts.cover ? {} : null, blank = opts.blank || {};
    var lastInvocation = null, verifying = null, staticStore = {}, asserted = 0;
    function staticsOf(cls) {
      if (!staticStore[cls.name]) { var st = staticStore[cls.name] = {}; cls.fields.forEach(function (fd) { if (fd.mods.static) st[fd.name] = defaultOf(fd.type); }); cls.fields.forEach(function (fd) { if (fd.mods.static && fd.init) st[fd.name] = coerce(fd.type, evalE(fd.init, { vars: {}, parent: null, cls: cls })); }); }
      return staticStore[cls.name];
    }
    function staticHolder(sc, n) { for (var s = sc; s; s = s.parent) if (s.cls && classes[s.cls.name] && classes[s.cls.name].fields.some(function (f) { return f.name === n && f.mods.static; })) return staticsOf(classes[s.cls.name]); return null; }
    function tick(node) { if (++steps > maxSteps) throw new Stop('more than ' + maxSteps + ' steps; is there a loop that never ends?'); if (cov && node && node.cls && opts.cover[node.cls]) { var c = cov[node.cls] || (cov[node.cls] = { lines: {}, branches: {} }); c.lines[node.line] = (c.lines[node.line] || 0) + 1; } }
    function npe(what) { throw new JThrow(exc('NullPointerException', 'Cannot invoke "' + what + '" because value is null')); }
    function newObj(cls, args, env) {
      if (cls.kind === 'interface') throw new Stop('cannot instantiate ' + cls.name);
      var o = { jt: 'obj', cls: cls, f: {}, id: 0x1b6d3586 + (ids++ * 97), env: env || null };
      cls.fields.forEach(function (fd) { if (!fd.mods.static) o.f[fd.name] = defaultOf(fd.type); });
      cls.fields.forEach(function (fd) { if (fd.init && !fd.mods.static) o.f[fd.name] = coerce(fd.type, evalE(fd.init, { vars: {}, parent: null, self: o, cls: cls, outer: env })); });
      var ctor = cls.ctors.filter(function (c) { return c.params.length === args.length; })[0];
      if (ctor) { var sc = { vars: {}, parent: null, self: o, cls: cls }; ctor.params.forEach(function (pp, i) { sc.vars[pp.name] = { v: coerce(pp.type, args[i]), ty: pp.type }; }); execBlock(ctor.body, sc, cls); }
      return o;
    }
    function defaultOf(ty) { if (!ty) return null; if (ty.name === 'int' || ty.name === 'char') return num('int', 0); if (ty.name === 'long') return num('long', 0); if (ty.name === 'double') return num('double', 0); if (ty.name === 'boolean') return false; return null; }
    function coerce(ty, v) {
      if (ty && v === null && UNBOX[ty.name]) throw unboxNull(ty.name);
      if (!ty || !isNum(v)) { if (ty && ty.name === 'char' && isNum(v)) return num('char', v.v); return v; }
      if (ty.name === 'long') return num('long', v.v); if (ty.name === 'double' || ty.name === 'Double') return num('double', v.v); if (ty.name === 'int' || ty.name === 'Integer') return num('int', v.v); if (ty.name === 'char') return { k: 'char', v: v.v };
      return v;
    }
    function lookupVar(sc, n) { for (var s = sc; s; s = s.parent) if (Object.prototype.hasOwnProperty.call(s.vars, n)) return s.vars[n]; return null; }
    function selfOf(sc) { for (var s = sc; s; s = s.parent) if (s.self) return s; return null; }
    function execBlock(b, sc, cls) { var inner = { vars: {}, parent: sc, cls: cls }; for (var i = 0; i < b.body.length; i++) { var r = exec(b.body[i], inner, cls); if (r) return r; } return null; }
    function exec(s, sc, cls) {
      s.cls = s.cls || cls.name; tick(s);
      switch (s.k) {
        case 'block': return execBlock(s, sc, cls);
        case 'empty': return null;
        case 'decl': s.decls.forEach(function (d) { var v = d.init ? evalE(d.init, sc) : undefined; sc.vars[d.name] = { v: s.ty.isVar ? v : coerce(s.ty, v), ty: s.ty }; }); return null;
        case 'expr': evalE(s.e, sc); return null;
        case 'return': return { ret: s.e ? evalE(s.e, sc) : undefined };
        case 'if': {
          var c = bool(evalE(s.c, sc));
          if (cov && opts.cover[s.cls]) { var cv = cov[s.cls] || (cov[s.cls] = { lines: {}, branches: {} }); var br = cv.branches[s.line] || (cv.branches[s.line] = { t: 0, f: 0 }); if (c) br.t++; else br.f++; }
          if (c) return exec(s.th, { vars: {}, parent: sc, cls: cls }, cls);
          if (s.el) return exec(s.el, { vars: {}, parent: sc, cls: cls }, cls);
          return null;
        }
        case 'throw': { var ev = evalE(s.e, sc); if (ev === null) npe('throw'); if (!ev || ev.jt !== 'exc') throw new Stop('only exceptions can be thrown'); throw new JThrow(ev); }
        case 'foreach': {
          var src = evalE(s.src, sc); if (src === null) npe('java.util.List.iterator()');
          if (!src || src.jt !== 'list') throw new Stop('for-each here works only over a List');
          var items = src.items.slice();
          for (var i = 0; i < items.length; i++) { var fs = { vars: {}, parent: sc, cls: cls }; fs.vars[s.name] = { v: s.ty.isVar ? items[i] : coerce(s.ty, items[i]), ty: s.ty }; var r = exec(s.body, fs, cls); if (r) return r; }
          return null;
        }
      }
      throw new Stop('unsupported statement');
    }
    function setVar(target, sc, v) {
      if (target.k === 'name') { var slot = lookupVar(sc, target.name); if (slot) { slot.v = coerce(slot.ty, v); return; } var self = selfOf(sc); if (self && Object.prototype.hasOwnProperty.call(self.self.f, target.name)) { var fd = self.cls.fields.filter(function (f) { return f.name === target.name; })[0]; self.self.f[target.name] = coerce(fd && fd.type, v); return; } var sh2 = staticHolder(sc, target.name); if (sh2) { sh2[target.name] = v; return; } throw new Stop('cannot assign ' + target.name); }
      if (target.k === 'field') { var o = evalE(target.recv, sc); if (o === null) npe(target.name); var fd2 = o.cls.fields.filter(function (f) { return f.name === target.name; })[0]; o.f[target.name] = coerce(fd2 && fd2.type, v); return; }
      throw new Stop('cannot assign');
    }
    function arith(op, a, b, node) {
      if (op === '+' && (typeof a === 'string' || typeof b === 'string')) return show(a) + show(b);
      if (!isNum(a) || !isNum(b)) { if (a === null || b === null) throw new JThrow(exc('NullPointerException', null)); throw new Stop('cannot apply ' + op); }
      var k = wider(a, b), x = a.v, y = b.v, r;
      if (op === '+') r = x + y; else if (op === '-') r = x - y;
      else if (op === '*') r = k === 'int' ? Math.imul(x, y) : x * y;
      else if (op === '/') { if (k !== 'double' && y === 0) throw new JThrow(exc('ArithmeticException', '/ by zero')); r = k === 'double' ? x / y : Math.trunc(x / y); }
      else if (op === '%') { if (k !== 'double' && y === 0) throw new JThrow(exc('ArithmeticException', '/ by zero')); r = x % y; }
      if (k === 'long' && !Number.isSafeInteger(r)) throw new Stop('long overflow is outside this practice editor');
      return num(k, r);
    }
    function bool(v) { if (v === null) throw unboxNull('boolean'); return v; }
    function cmp(op, a, b, e) {
      if (op === '==' || op === '!=') {
        var an = a === null || a === undefined, bn = b === null || b === undefined, same;
        if (an && bn) same = true;
        else if (an || bn) {
          var other = an ? b : a, otherT = an ? e.rt : e.lt, lit = an ? (e.a.k === 'lit' && e.a.v === null) : (e.b.k === 'lit' && e.b.v === null);
          if (lit) same = false;
          else if ((otherT && UNBOX[otherT]) || (isNum(other) && !other.boxed)) throw unboxNull(otherT && UNBOX[otherT] ? otherT : other.k === 'char' ? 'char' : other.k);
          else if (typeof other === 'boolean') throw new Stop('a Boolean that may be null was compared with ' + op + '; this practice editor cannot tell whether Java would unbox it');
          else same = false;
        }
        else if (isNum(a) && isNum(b)) { if (a.boxed && b.boxed) throw new Stop('two boxed numbers were compared with ' + op + ', which tests object identity in Java; use .equals(...) or compare int values'); same = a.v === b.v; }
        else if (typeof a === 'boolean' && typeof b === 'boolean') same = a === b;
        else throw new Stop('two object references were compared with ' + op + ', which tests identity in Java; use .equals(...) to compare values');
        return op === '==' ? same : !same;
      }
      if (!isNum(a) || !isNum(b)) throw new Stop('cannot compare');
      return op === '<' ? a.v < b.v : op === '>' ? a.v > b.v : op === '<=' ? a.v <= b.v : a.v >= b.v;
    }
    function evalE(e, sc) {
      tick(null);
      switch (e.k) {
        case 'lit': return e.v;
        case 'this': { var s0 = selfOf(sc); return s0 ? s0.self : null; }
        case 'name': {
          var slot = lookupVar(sc, e.name); if (slot) return slot.v;
          var self = selfOf(sc); if (self && Object.prototype.hasOwnProperty.call(self.self.f, e.name)) return self.self.f[e.name];
          if (self && self.self.env) { var outer = lookupVar(self.self.env, e.name); if (outer) return outer.v; }
          if (sc.outer) { var o2 = lookupVar(sc.outer, e.name); if (o2) return o2.v; }
          var sh = staticHolder(sc, e.name); if (sh) return sh[e.name];
          return { jt: 'classref', name: e.name };
        }
        case 'field': { var o = evalE(e.recv, sc); if (o && o.jt === 'classref' && o.name === 'System' && e.name === 'out') return { jt: 'out' }; if (o && o.jt === 'classref' && classes[o.name]) return staticsOf(classes[o.name])[e.name]; if (o === null) npe(e.name); return o.f[e.name]; }
        case 'classlit': return { jt: 'classlit', name: e.name };
        case 'assign': {
          var v = evalE(e.e, sc);
          if (e.op !== '=') { var cur = evalE(e.target, sc); v = arith(e.op[0], cur, v, e); if (isNum(cur) && isNum(v)) v = num(cur.k, cur.k === 'int' ? v.v | 0 : v.v); }
          setVar(e.target, sc, v); return v;
        }
        case 'incdec': { var c0 = evalE(e.target, sc); if (c0 === null) throw unboxNull('int'); var nv = num(c0.k, c0.v + (e.op === '++' ? 1 : -1)); setVar(e.target, sc, nv); return e.pre ? nv : c0; }
        case 'un': { var a = evalE(e.a, sc); if (e.op === '!') return !bool(a); if (a === null) throw unboxNull('int'); if (e.op === '-') return num(a.k === 'char' ? 'int' : a.k, -a.v); return a; }
        case 'cond': return bool(evalE(e.c, sc)) ? evalE(e.a, sc) : evalE(e.b, sc);
        case 'bin': {
          if (e.op === '&&') return bool(evalE(e.a, sc)) && bool(evalE(e.b, sc));
          if (e.op === '||') return bool(evalE(e.a, sc)) || bool(evalE(e.b, sc));
          var l = evalE(e.a, sc), r = evalE(e.b, sc);
          if (/^(==|!=|<|>|<=|>=)$/.test(e.op)) return cmp(e.op, l, r, e);
          return arith(e.op, l, r, e);
        }
        case 'lambda': return { jt: 'lambda', params: e.params, body: e.body, sc: sc };
        case 'new': {
          e.ran = true;
          var args = e.args.map(function (x) { return evalE(x, sc); });
          if (EXC.hasOwnProperty(e.ty.name)) return exc(e.ty.name, args.length ? (args[0] === null ? null : show(args[0])) : null);
          if (e.ty.name === 'ArrayList') { if (args.length && isNum(args[0])) throw new Stop('new ArrayList<>(capacity) is outside this practice editor'); return { jt: 'list', items: args.length && args[0] && args[0].jt === 'list' ? args[0].items.slice() : [] }; }
          if (e.ty.name === 'HashMap') return { jt: 'map', keys: [], vals: [] };
          if (e.body) { e.body.name = e.body.name || 'anonymous'; return newObj(e.body, [], sc); }
          var cls = classes[e.ty.name]; if (!cls) throw new Stop('cannot create ' + e.ty.name);
          return newObj(cls, args);
        }
        case 'call': e.ran = true; return call(e, sc);
      }
      throw new Stop('unsupported expression');
    }
    var depth = 0;
    function invoke(obj, m, args) {
      if (depth > 400) throw new JThrow(exc('StackOverflowError', null));
      depth++;
      try { return invoke0(obj, m, args); } finally { depth--; }
    }
    function invoke0(obj, m, args) {
      if (blank[obj.cls.name + '.' + m.name]) return m.type.name === 'void' ? undefined : defaultOf(m.type);
      var sc = { vars: {}, parent: null, self: obj, cls: obj.cls };
      if (obj.env) sc.parent = obj.env;
      m.params.forEach(function (pp, i) { sc.vars[pp.name] = { v: coerce(pp.type, args[i]), ty: pp.type }; });
      var r = execBlock(m.body, sc, obj.cls);
      return r ? coerce(m.type, r.ret) : undefined;
    }
    function callLambda(fn, args) {
      var sc = { vars: {}, parent: fn.sc, cls: fn.sc.cls };
      fn.params.forEach(function (pn, i) { sc.vars[pn] = { v: args[i], ty: null }; });
      if (fn.body.k === 'block') { var r = execBlock(fn.body, sc, fn.sc.cls || { name: 'lambda' }); return r ? r.ret : undefined; }
      return evalE(fn.body, sc);
    }
    function findMethod(cls, name, n) { var ms = cls.methods.filter(function (m) { return m.name === name && m.params.length === n && m.body; }); return ms[0] || null; }
    function ifaceMethod(iface, name) { var ms = iface.methods.filter(function (m) { return m.name === name; }); return ms[0] || null; }
    function describeCall(mockName, name, args) { return mockName + '.' + name + '(' + args.map(function (a) { return a && a.jt === 'matcher' ? a.label : typeof a === 'string' ? '"' + a + '"' : show(a); }).join(', ') + ');'; }
    function argsMatch(pattern, args) { if (pattern.length !== args.length) return false; return pattern.every(function (p, i) { return p && p.jt === 'matcher' ? p.test(args[i]) : jEquals(p, args[i]); }); }
    function mockCall(mk, name, args, node) {
      var hasMatcher = args.some(function (a) { return a && a.jt === 'matcher'; });
      if (hasMatcher && !args.every(function (a) { return a && a.jt === 'matcher'; })) throw new JThrow(exc('InvalidUseOfMatchersException', 'Invalid use of argument matchers! ' + args.length + ' matchers expected, ' + args.filter(function (a) { return a && a.jt === 'matcher'; }).length + ' recorded. When using matchers, all arguments have to be provided by matchers.'));
      var im = ifaceMethod(mk.iface, name);
      if (verifying) {
        var vf = verifying; verifying = null;
        var count = mk.calls.filter(function (c) { return c.name === name && argsMatch(args, c.args); }).length;
        var desc = describeCall(mk.name, name, args);
        if (vf.mode === 'times' && count !== vf.n) {
          if (vf.n === 0) throw new AssertFail('Never wanted here:\n' + desc + '\nBut invoked ' + count + ' time' + (count === 1 ? '' : 's') + '.', 'org.mockito.exceptions.verification.NeverWantedButInvoked');
          if (count === 0) {
            var others = mk.calls.filter(function (c) { return c.name === name; });
            if (others.length) throw new AssertFail('Argument(s) are different! Wanted:\n' + desc + '\nActual invocation has different arguments:\n' + describeCall(mk.name, name, others[0].args), 'org.mockito.exceptions.verification.opentest4j.ArgumentsAreDifferent');
            throw new AssertFail('Wanted but not invoked:\n' + desc + (mk.calls.length ? '\nHowever, there ' + (mk.calls.length === 1 ? 'was exactly 1 interaction' : 'were exactly ' + mk.calls.length + ' interactions') + ' with this mock.' : '\nActually, there were zero interactions with this mock.'), 'org.mockito.exceptions.verification.WantedButNotInvoked');
          }
          throw new AssertFail(desc + '\nWanted ' + vf.n + ' time' + (vf.n === 1 ? '' : 's') + ' but was ' + count + '.', count < vf.n ? 'org.mockito.exceptions.verification.TooFewActualInvocations' : 'org.mockito.exceptions.verification.TooManyActualInvocations');
        }
        if (vf.mode === 'atLeastOnce' && count < 1) throw new AssertFail('Wanted but not invoked:\n' + desc, 'org.mockito.exceptions.verification.WantedButNotInvoked');
        return defaultOf(im.type);
      }
      if (!hasMatcher) mk.calls.push({ name: name, args: args, line: node.line });
      lastInvocation = { mock: mk, name: name, args: args, im: im, matchers: hasMatcher };
      var st = mk.stubs.filter(function (s) { return s.name === name && argsMatch(s.args, args); }).pop();
      if (st && !hasMatcher) { if (st.throwExc) throw new JThrow(st.throwExc); return st.value; }
      var rt = im.type.name;
      if (rt === 'List' || rt === 'ArrayList') return { jt: 'list', items: [] };
      if (rt === 'Map' || rt === 'HashMap') return { jt: 'map', keys: [], vals: [] };
      if (rt === 'String') return null;
      if (rt === 'Integer' || rt === 'Long' || rt === 'Double') return defaultOf({ name: rt === 'Integer' ? 'int' : rt === 'Long' ? 'long' : 'double' });
      if (rt === 'Boolean') return false;
      return defaultOf(im.type);
    }
    function call(e, sc) {
      var name = e.name;
      if (!e.recv) {
        if (e.q === 'junit') return assertion(name, e, sc);
        if (e.q === 'mockito') return mockito(name, e, sc);
        var self = selfOf(sc);
        if (self) { var own = findMethod(self.cls, name, e.args.length); if (own) { var a0 = e.args.map(function (x) { return evalE(x, sc); }); return invoke(self.self, own, a0); } }
        /* jt-engine (review r1 TS-ROJC-03): an unqualified call to a static method of the enclosing class, from a static
           method or a lambda, runs it as ClassName.method(..) would. */
        for (var hs = sc; hs; hs = hs.parent) {
          if (hs.cls && hs.cls.methods && classes[hs.cls.name] === hs.cls) {
            if (hs.cls.methods.some(function (x) { return x.name === name && x.mods.static && x.body && x.params.length === e.args.length; })) return staticCall(hs.cls.name, name, e.args.map(function (x) { return evalE(x, sc); }), e);
            break;
          }
        }
        if (statics[name] === 'junit') return assertion(name, e, sc);
        if (statics[name] === 'mockito') return mockito(name, e, sc);
        throw new Stop('an unqualified call to ' + name + '() from a static method or a lambda is outside this practice editor; write ClassName.' + name + '() instead');
      }
      var recv = evalE(e.recv, sc);
      var args = e.args.map(function (x) { return evalE(x, sc); });
      if (recv && recv.jt === 'out') { out.push((args.length ? show(args[0]) : '')); return undefined; }
      if (recv && recv.jt === 'classref') return staticCall(recv.name, name, args, e);
      if (recv && recv.jt === 'stubbing') {
        var inv = recv.inv;
        if (name === 'thenReturn') { if (args.length !== 1) throw new Stop('thenReturn with several values is outside this practice editor'); inv.mock.stubs.push({ name: inv.name, args: inv.args, value: args[0] === null ? null : coerce(inv.im.type, args[0]) }); return recv; }
        if (name === 'thenThrow') { inv.mock.stubs.push({ name: inv.name, args: inv.args, throwExc: args[0] }); return recv; }
        throw new Stop('only thenReturn and thenThrow follow when(...) in this practice editor');
      }
      if (recv === null || recv === undefined) npe(name + '()');
      if (recv.jt === 'mock') return mockCall(recv, name, args, e);
      if (recv.jt === 'lambda') return callLambda(recv, args);
      if (recv.jt === 'obj') {
        var m = findMethod(recv.cls, name, args.length);
        if (!m) throw new Stop('cannot find method ' + name);
        return invoke(recv, m, args);
      }
      if (recv.jt === 'exc') { if (name === 'getMessage') return recv.message; throw new Stop('only getMessage() is supported on exceptions'); }
      if (typeof recv === 'string') return stringCall(recv, name, args);
      if (recv.jt === 'list') return listCall(recv, name, args);
      if (recv.jt === 'map') return mapCall(recv, name, args);
      if (isNum(recv) && name === 'equals') return isNum(args[0]) && args[0].v === recv.v && args[0].k === recv.k;
      if (isNum(recv) && name === 'intValue') return num('int', recv.v);
      throw new Stop('method ' + name + ' is not available here');
    }
    function staticCall(cls, name, args, e) {
      var key = cls + '.' + name;
      if (/^(Integer\.compare|Math\.max|Math\.min|Math\.abs)$/.test(key) && args.some(function (x) { return x === null; })) throw unboxNull('int');
      if (key === 'Integer.parseInt' && args[0] === null) throw new JThrow(exc('NumberFormatException', 'Cannot parse null string: null'));
      if (key === 'Integer.compare') return num('int', args[0].v < args[1].v ? -1 : args[0].v > args[1].v ? 1 : 0);
      if (key === 'Integer.parseInt') { if (!/^[-+]?\d+$/.test(args[0])) throw new JThrow(exc('NumberFormatException', 'For input string: "' + args[0] + '"')); return num('int', parseInt(args[0], 10)); }
      if (key === 'Math.max') return num(wider(args[0], args[1]), Math.max(args[0].v, args[1].v));
      if (key === 'Math.min') return num(wider(args[0], args[1]), Math.min(args[0].v, args[1].v));
      if (key === 'Math.abs') return num(args[0].k, Math.abs(args[0].v));
      if (key === 'String.valueOf') return show(args[0]);
      if (classes[cls]) { var m = classes[cls].methods.filter(function (x) { return x.name === name && x.mods.static; })[0]; if (m) { var sc = { vars: {}, parent: null, cls: classes[cls] }; m.params.forEach(function (pp, i) { sc.vars[pp.name] = { v: coerce(pp.type, args[i]), ty: pp.type }; }); var r = execBlock(m.body, sc, classes[cls]); return r ? r.ret : undefined; } }
      throw new Stop(key + ' is not available here');
    }
    function stringCall(s, name, args) {
      switch (name) {
        case 'length': return num('int', s.length);
        case 'equals': return typeof args[0] === 'string' && args[0] === s;
        case 'isEmpty': return s.length === 0;
        case 'toUpperCase': return s.toUpperCase();
        case 'toLowerCase': return s.toLowerCase();
        case 'trim': return s.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '');
        case 'contains': if (args[0] === null) npe('java.lang.CharSequence.toString()'); return s.indexOf(args[0]) >= 0;
        case 'startsWith': if (args[0] === null) npe('String.length()'); return s.indexOf(args[0]) === 0;
        case 'compareTo': { if (args[0] === null) npe('String.compareTo'); var a = s, b = args[0], n = Math.min(a.length, b.length); for (var i = 0; i < n; i++) if (a.charCodeAt(i) !== b.charCodeAt(i)) return num('int', a.charCodeAt(i) - b.charCodeAt(i)); return num('int', a.length - b.length); }
        case 'charAt': { if (args[0] === null) throw unboxNull('int'); var k = args[0].v; if (k < 0 || k >= s.length) throw new JThrow(exc('StringIndexOutOfBoundsException' in EXC ? 'StringIndexOutOfBoundsException' : 'IndexOutOfBoundsException', 'Index ' + k + ' out of bounds for length ' + s.length)); return { k: 'char', v: s.charCodeAt(k) }; }
        case 'substring': { if (args[0] === null || args[1] === null) throw unboxNull('int'); var b0 = args[0].v, e0 = args.length > 1 ? args[1].v : s.length; if (b0 < 0 || e0 > s.length || b0 > e0) throw new JThrow(exc('IndexOutOfBoundsException', 'begin ' + b0 + ', end ' + e0 + ', length ' + s.length)); return s.slice(b0, e0); }
      }
      throw new Stop('String.' + name + ' is not available here');
    }
    function listCall(l, name, args) {
      switch (name) {
        case 'add': if (args.length > 1) throw new Stop('List.add(index, value) is outside this practice editor'); l.items.push(box(args[0])); return true;
        case 'get': { if (args[0] === null) throw unboxNull('int'); var k = args[0].v; if (k < 0 || k >= l.items.length) throw new JThrow(exc('IndexOutOfBoundsException', 'Index ' + k + ' out of bounds for length ' + l.items.length)); return l.items[k]; }
        case 'size': return num('int', l.items.length);
        case 'contains': return l.items.some(function (x) { return jEquals(x, args[0]); });
        case 'isEmpty': return l.items.length === 0;
        case 'clear': l.items.length = 0; return undefined;
        case 'remove': { if (isNum(args[0]) && args[0].k === 'int') { var j = args[0].v; if (j < 0 || j >= l.items.length) throw new JThrow(exc('IndexOutOfBoundsException', 'Index ' + j + ' out of bounds for length ' + l.items.length)); return l.items.splice(j, 1)[0]; } for (var q = 0; q < l.items.length; q++) if (jEquals(l.items[q], args[0])) { l.items.splice(q, 1); return true; } return false; }
      }
      throw new Stop('List.' + name + ' is not available here');
    }
    function mapCall(m, name, args) {
      var i = mapIndex(m, args[0]);
      switch (name) {
        case 'put': if (i >= 0) { var old = m.vals[i]; m.vals[i] = box(args[1]); return old; } m.keys.push(box(args[0])); m.vals.push(box(args[1])); return null;
        case 'get': return i >= 0 ? m.vals[i] : null;
        case 'getOrDefault': return i >= 0 ? m.vals[i] : box(args[1]);
        case 'containsKey': return i >= 0;
        case 'size': return num('int', m.keys.length);
        case 'isEmpty': return m.keys.length === 0;
        case 'remove': if (i >= 0) { var v = m.vals[i]; m.keys.splice(i, 1); m.vals.splice(i, 1); return v; } return null;
      }
      throw new Stop('Map.' + name + ' is not available here');
    }
    function fmt(x) { return show(x); }
    function assertion(name, e, sc) {
      var A = e.args; asserted++;
      if (name === 'assertThrows') {
        if (A.length < 2) throw new Stop('assertThrows needs a class and a lambda');
        var want = evalE(A[0], sc), fn = evalE(A[1], sc);
        if (!want || want.jt !== 'classlit') throw new Stop('the first argument of assertThrows is an exception class, such as IllegalArgumentException.class');
        if (!fn || fn.jt !== 'lambda') throw new Stop('the second argument of assertThrows is a lambda, such as () -> ...');
        try { callLambda(fn, []); }
        catch (ex) {
          if (ex instanceof JThrow) { if (isSub(ex.exc.type, want.name) || ex.exc.type === want.name) return ex.exc; throw new AssertFail('Unexpected exception type thrown, expected: <' + fqcn(want.name) + '> but was: <' + fqcn(ex.exc.type) + '>'); }
          throw ex;
        }
        throw new AssertFail('Expected ' + fqcn(want.name) + ' to be thrown, but nothing was thrown.');
      }
      var vals = A.map(function (x) { return evalE(x, sc); });
      var supplied = function (v) { return v && v.jt === 'lambda' ? callLambda(v, []) : v; };
      if ((name === 'assertEquals' || name === 'assertNotEquals') && vals.length === 3 && isNum(vals[2])) throw new Stop(name + ' with a delta is outside this practice editor');
      if (name === 'assertTrue' || name === 'assertFalse') { vals[0] = supplied(vals[0]); if (vals[0] === null) throw unboxNull('boolean'); }
      if (name === 'assertSame' && (isNum(vals[0]) || isNum(vals[1]) || typeof vals[0] === 'string' || typeof vals[1] === 'string')) throw new Stop('assertSame on numbers or strings tests object identity, which is outside this practice editor');
      var msg = function (i) { if (vals.length <= i) return ''; var mv = supplied(vals[i]); return typeof mv === 'string' ? mv + ' ==> ' : ''; };
      switch (name) {
        case 'assertEquals': if (vals.length < 2) throw new Stop('assertEquals needs expected and actual'); if (!jEquals(vals[0], vals[1])) throw new AssertFail(msg(2) + 'expected: <' + fmt(vals[0]) + '> but was: <' + fmt(vals[1]) + '>'); return undefined;
        case 'assertNotEquals': if (jEquals(vals[0], vals[1])) throw new AssertFail(msg(2) + 'expected: not equal but was: <' + fmt(vals[1]) + '>'); return undefined;
        case 'assertTrue': if (vals[0] !== true) throw new AssertFail(msg(1) + 'expected: <true> but was: <false>'); return undefined;
        case 'assertFalse': if (vals[0] !== false) throw new AssertFail(msg(1) + 'expected: <false> but was: <true>'); return undefined;
        case 'assertNull': if (vals[0] !== null) throw new AssertFail(msg(1) + 'expected: <null> but was: <' + fmt(vals[0]) + '>'); return undefined;
        case 'assertNotNull': if (vals[0] === null) throw new AssertFail(msg(1) + 'expected: not <null>'); return undefined;
        case 'assertSame': if (vals[0] !== vals[1] && !(isNum(vals[0]) && isNum(vals[1]) && vals[0].v === vals[1].v)) throw new AssertFail(msg(2) + 'expected: <' + fmt(vals[0]) + '> but was: <' + fmt(vals[1]) + '>'); return undefined;
        case 'fail': throw new AssertFail(vals.length ? show(vals[0]) : '');
      }
      throw new Stop(name + ' is not available here');
    }
    function matcher(label, test) { var m = { jt: 'matcher', label: label, test: test }; return m; }
    function mockito(name, e, sc) {
      var A = e.args;
      if (name === 'mock') {
        var c = evalE(A[0], sc); if (!c || c.jt !== 'classlit') throw new Stop('mock needs a class literal, such as PaymentGateway.class');
        var iface = classes[c.name]; if (!iface) throw new Stop('cannot mock ' + c.name);
        if (iface.kind !== 'interface') throw new Stop('this practice editor mocks interfaces only; ' + c.name + ' is a class');
        var holder = c.name.charAt(0).toLowerCase() + c.name.slice(1);
        return { jt: 'mock', iface: iface, name: holder, calls: [], stubs: [], id: (0x2f0e140b + ids++ * 31).toString(16) };
      }
      if (name === 'when') {
        lastInvocation = null;
        evalE(A[0], sc);
        var inv = lastInvocation;
        if (!inv) throw new JThrow(exc('MissingMethodInvocationException', 'when() requires an argument which has to be \'a method call on a mock\'.'));
        if (!inv.matchers) inv.mock.calls.pop();
        return { jt: 'stubbing', inv: inv };
      }
      if (name === 'verify') {
        var mk = evalE(A[0], sc); if (!mk || mk.jt !== 'mock') throw new JThrow(exc('NotAMockException', 'Argument passed to verify() is not a mock!'));
        var mode = A.length > 1 ? evalE(A[1], sc) : { jt: 'mode', mode: 'times', n: 1 };
        return { jt: 'verifier', mock: mk, mode: mode };
      }
      if (name === 'times') { var n = evalE(A[0], sc); return { jt: 'mode', mode: 'times', n: n.v }; }
      if (name === 'never') return { jt: 'mode', mode: 'times', n: 0 };
      if (name === 'atLeastOnce') return { jt: 'mode', mode: 'atLeastOnce' };
      if (name === 'any') return matcher('any()', function () { return true; });
      if (name === 'anyInt') return matcher('anyInt()', function (x) { return isNum(x) && x.k === 'int'; });
      if (name === 'anyString') return matcher('anyString()', function (x) { return typeof x === 'string'; });
      if (name === 'eq') { var v = evalE(A[0], sc); return matcher(typeof v === 'string' ? '"' + v + '"' : show(v), function (x) { return jEquals(x, v); }); }
      throw new Stop(name + ' is not available here');
    }
    /* verify(m).method(args): the verifier receives the call */
    var baseCall = call;
    call = function (e, sc) {
      if (e.recv) {
        var r0 = null, isVerify = e.recv.k === 'call' && !e.recv.recv && e.recv.name === 'verify' && (statics.verify === 'mockito' || e.recv.q === 'mockito');
        if (isVerify) {
          r0 = evalE(e.recv, sc);
          var args = e.args.map(function (x) { return evalE(x, sc); });
          verifying = r0.mode;
          return mockCall(r0.mock, e.name, args, e);
        }
      }
      return baseCall(e, sc);
    };
    return { newObj: newObj, invoke: invoke, call: function () { }, out: out, cov: cov, findMethod: findMethod, steps: function () { return steps; }, asserted: function () { var n = asserted; asserted = 0; return n; } };
  }

  /* ---------- public API ---------- */
  function run(sources, opts) {
    opts = opts || {};
    var res = { compiled: false, problems: [], tests: [], out: [], coverage: null, analysis: null, stopped: null };
    var prog;
    try { prog = compile(sources); }
    catch (e) { res.problems = [e instanceof Problem ? e : new Problem(1, 1, 'this code reaches something the practice runner does not model.', 'limit')]; return res; }
    res.problems = prog.problems || [];
    if (res.problems.length) return res;
    res.compiled = true; res.analysis = prog.analysis; res.program = prog;
    var rn = Runner(prog, { cover: opts.cover, blank: opts.blank, maxSteps: opts.maxSteps });
    res.out = rn.out;
    var testClasses = [];
    prog.units.forEach(function (u) { u.types.forEach(function (t) { if (t.kind === 'class' && t.methods.some(function (m) { return m.annos.some(function (a) { return a.name === 'Test'; }); })) testClasses.push(t); }); });
    testClasses.forEach(function (tc) {
      tc.methods.filter(function (m) { return m.annos.some(function (a) { return a.name === 'Test'; }); }).forEach(function (m) {
        var r = { cls: tc.name, name: m.name, line: m.line, status: 'pass', message: '' };
        rn.asserted();
        try {
          var inst = rn.newObj(tc, []);
          tc.methods.filter(function (b) { return b.annos.some(function (a) { return a.name === 'BeforeEach'; }); }).forEach(function (b) { rn.invoke(inst, b, []); });
          rn.invoke(inst, m, []);
        } catch (e) {
          if (e instanceof AssertFail) { r.status = 'fail'; r.message = e.type + ': ' + e.message; r.failType = e.type; }
          else if (e instanceof JThrow) { r.status = 'error'; r.message = fqcn(e.exc.type).replace('java.lang.InvalidUseOfMatchersException', 'org.mockito.exceptions.misusing.InvalidUseOfMatchersException').replace('java.lang.MissingMethodInvocationException', 'org.mockito.exceptions.misusing.MissingMethodInvocationException').replace('java.lang.NotAMockException', 'org.mockito.exceptions.misusing.NotAMockException') + (e.exc.message !== null ? ': ' + e.exc.message : ''); r.exception = e.exc.type; }
          else if (e instanceof Stop) { r.status = 'stopped'; r.message = 'Practice editor stopped: ' + e.msg; res.stopped = e.msg; }
          else { r.status = 'stopped'; r.message = 'Practice editor stopped: this code reaches something the practice runner does not model.'; res.stopped = 'this code reaches something the practice runner does not model'; }
        }
        r.assertions = rn.asserted();
        res.tests.push(r);
      });
    });
    res.coverage = rn.cov;
    return res;
  }
  function report(res, fileLabel) {
    var lines = [];
    if (!res.compiled) return lines;
    if (!res.tests.length) lines.push('No tests found: a test is a method marked @Test in a class.');
    var byCls = {};
    res.tests.forEach(function (t) { (byCls[t.cls] = byCls[t.cls] || []).push(t); });
    Object.keys(byCls).forEach(function (c) {
      lines.push(c);
      byCls[c].forEach(function (t) { lines.push('  ' + (t.status === 'pass' ? '[PASS] ' : t.status === 'fail' ? '[FAIL] ' : t.status === 'error' ? '[ERROR] ' : '[STOPPED] ') + t.name + '()' + (t.message ? '\n      ' + t.message.replace(/\n/g, '\n      ') : '')); });
    });
    if (res.out.length) { lines.push(''); lines.push('Printed by the code:'); res.out.forEach(function (o) { lines.push('  ' + o); }); }
    var p = res.tests.filter(function (t) { return t.status === 'pass'; }).length;
    lines.push(''); lines.push(res.tests.length + ' test' + (res.tests.length === 1 ? '' : 's') + ' run: ' + p + ' passed, ' + (res.tests.length - p) + ' not passed.');
    return lines;
  }
  return { run: run, report: report, lex: lex, parse: parse, show: show };
})();
