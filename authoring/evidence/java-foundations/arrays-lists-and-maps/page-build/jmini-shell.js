/* ja-shell: javac and java commands over the module's JMINI practice interpreter, in the shape the shared engine reads
   (MJ.shell, MJ.lineCol, plus MJ.call for behaviour probes). A file comes in one of three shapes, set by fs.mode:
   - 'class' (default): a whole file, with java.util imports, one top-level class and its static methods, main included;
   - 'statements': the file is the body of main; the page supplies the class, main's header and import java.util.*;
   - 'methods': the file holds static methods; the page supplies the class and a main whose body is fs.main (Java source,
     shown on the page), which calls them.
   javac reports javac's own message on the first problem JMINI finds (its explanation goes in diag.note); JMINI stops at
   the first problem, so no error count is claimed. Anything outside the practice subset comes back as a limit ("not
   supported here"), never as the learner's mistake. Exceptions print the JVM's first line; where JMINI's detail differs
   from the JDK's, the detail is left out of that line and shown as a practice note. */
var MJ = (function () {
  'use strict';
  var J = JMINI, PAD = 1000;
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function posOf(src, line, col) { var ls = String(src).split('\n'), p = 0; for (var i = 0; i < Math.min(line - 1, ls.length); i++) { p += ls[i].length + 1; } var lead = (ls[line - 1] || '').match(/^\s*/)[0].length; return p + (col ? Math.max(0, col - 1) : lead); }
  function srcLine(src, line) { return (String(src).split('\n')[line - 1] || '').replace(/\s+$/, ''); }
  function blank(s) { return s.replace(/[^\n]/g, ' '); }
  function stem(file) { return file.replace(/\.java$/, ''); }
  function noDot(s) { return String(s).replace(/\.$/, ''); }
  /* JMINI's message, split into javac's wording (msg), javac's detail lines (extra) and JMINI's explanation (note). */
  function jmsg(m) {
    var x;
    if ((x = /^unexpected type: required reference, found (\w+)\. ?(.*)$/.exec(m))) { return { msg: 'unexpected type', extra: ['  required: reference', '  found:    ' + x[1]], note: x[2] }; }
    if ((x = /^cannot find symbol: (variable|method) (\S+?)\. ?(.*)$/.exec(m))) { return { msg: 'cannot find symbol', extra: ['  symbol:   ' + x[1] + ' ' + x[2]], note: x[3] }; }
    if ((x = /^cannot find symbol: (length\(\)|length)\. ?(.*)$/.exec(m))) { return { msg: 'cannot find symbol', extra: ['  symbol:   ' + (x[1] === 'length' ? 'variable length' : 'method length()')], note: x[2] }; }
    if (/never closed with \}/.test(m)) { return { msg: 'reached end of file while parsing', extra: [], note: 'A { has no matching }.' }; }
    if (/^This string is not closed/.test(m)) { return { msg: 'unclosed string literal', extra: [], note: m }; }
    if (/^This \/\* comment is never closed/.test(m)) { return { msg: 'unclosed comment', extra: [], note: m }; }
    if ((x = /^(\w+) takes (\d+) type arguments?\.$/.exec(m))) { return { msg: 'wrong number of type arguments; required ' + x[2], extra: [], note: '' }; }
    if ((x = /^(not a statement|'else' without 'if'|integer number too large|array dimension missing|illegal initializer for [^:]+|array initializer braces \{ \} are allowed only in a declaration|array creation with both a size and values is not allowed): ?(.*)$/.exec(m))) { return { msg: x[1], extra: [], note: x[2] }; }
    if ((x = /^(integer number too large: \S+) (\(.*\))\.$/.exec(m))) { return { msg: x[1], extra: [], note: x[2] }; }
    /* Problems JMINI meets only while running, which javac rejects: javac's heading, JMINI's detail as the note. */
    if (/^incompatible types|condition must be a boolean/.test(m)) { return { msg: 'incompatible types', extra: [], note: m }; }
    if (/indexing works only on arrays/.test(m)) { return { msg: 'array required, but a list found', extra: [], note: m.replace(/^[^.]*\. ?/, '') }; }
    if (/^(the )?operator /.test(m)) { return { msg: 'bad operand types for a binary operator', extra: [], note: m }; }
    if (/^an enhanced for loop needs/.test(m)) { return { msg: 'for-each not applicable to expression type', extra: [], note: m }; }
    if (/^these two values cannot be compared/.test(m)) { return { msg: 'incomparable types', extra: [], note: m }; }
    if ((x = /^([^.]*?)\. (.+)$/.exec(m))) { return { msg: x[1], extra: [], note: x[2] }; }
    return { msg: noDot(m), extra: [], note: '' };
  }
  /* A whole-class file: keep line and column positions, blank the imports and the class lines, and read the members. */
  var UTIL = { Arrays: 'variable', List: 'class', ArrayList: 'class', Map: 'class', HashMap: 'class' };
  function unwrap(src, file) {
    var code = String(src).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, blank).replace(/"(?:[^"\\\n]|\\.)*"/g, blank);
    var imports = {}, star = false, body = String(src), m, re = /^[ \t]*import\s+([\w.]+(?:\.\*)?)\s*;[ \t]*$/gm;
    if ((m = /^[ \t]*package\b/m.exec(code))) { return { limit: { line: lineCol(src, m.index).line, msg: 'A package line is not supported in this practice editor' } }; }
    while ((m = re.exec(code))) {
      var name = m[1];
      if (name === 'java.util.*') { star = true; } else if (/^java\.util\.(Arrays|List|ArrayList|Map|HashMap)$/.test(name)) { imports[name.slice(10)] = 1; }
      else { return { limit: { line: lineCol(src, m.index).line, msg: 'import ' + name + ' is not supported in this practice editor' } }; }
      body = body.slice(0, m.index) + blank(m[0]) + body.slice(m.index + m[0].length);
    }
    var h = /^([ \t]*)((?:public\s+)?(?:final\s+)?)class\s+([A-Za-z_$][\w$]*)\s*\{/m.exec(code);
    if (!h) { return { none: true }; }
    var depth = 0, end = -1;
    for (var i = h.index + h[0].length - 1; i < code.length; i++) { if (code[i] === '{') { depth++; } else if (code[i] === '}') { depth--; if (depth === 0) { end = i; break; } } }
    if (end < 0) { var ln = code.split('\n').length; return { error: { line: ln, col: (code.split('\n')[ln - 1] || '').length + 1, msg: 'reached end of file while parsing', note: 'The class has no closing }.', extra: [] } }; }
    var before = code.slice(0, h.index), after = code.slice(end + 1);
    if (/\S/.test(before.replace(/^[ \t]*import[^\n]*$/gm, ''))) { var bi = before.search(/\S/); return { limit: { line: lineCol(src, bi).line, msg: 'Code before the class is not supported in this practice editor' } }; }
    if (/\S/.test(after)) { var ai = end + 1 + after.search(/\S/); return { limit: { line: lineCol(src, ai).line, msg: 'A second top-level class is not supported in this practice editor' } }; }
    var inner = body.slice(0, h.index) + blank(body.slice(h.index, h.index + h[0].length)) + body.slice(h.index + h[0].length, end) + ' ' + body.slice(end + 1);
    var used = null, ure = /\b(Arrays|List|ArrayList|Map|HashMap)\b/g, u;
    while (!star && (u = ure.exec(code))) { if (!imports[u[1]] && u.index > h.index) { used = u; break; } }
    if (used) { var lc = lineCol(src, used.index); return { error: { line: lc.line, col: lc.col, msg: 'cannot find symbol', extra: ['  symbol:   ' + UTIL[used[1]] + ' ' + used[1], '  location: class ' + h[3]], note: used[1] + ' comes from java.util: add import java.util.' + used[1] + '; above the class.' } }; }
    return { inner: inner, cls: h[3], isPublic: /public/.test(h[2]), classLine: lineCol(src, h.index).line };
  }
  function hasMain(prog) { return (prog.methods || []).some(function (m) { return m.name === 'main' && m.ret.base === 'void' && m.params.length === 1 && J.tyName(m.params[0].type) === 'String[]'; }); }
  function entryArgs() { return [J.newArray({ base: 'String' }, 0)]; }
  /* Parse the file in its shape; returns { prog, entry, cls } or { problem } (a JMINI Problem, or a limit/error record). */
  /* A fully qualified name outside an import line (java.util.Arrays.sort(a)) is valid Java that JMINI cannot read: a limit,
     not "cannot find symbol: variable java" (contract §5; review r1 ALS-ARR-01). */
  function qualified(src) {
    var code = String(src).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, blank).replace(/"(?:[^"\\\n]|\\.)*"/g, blank).replace(/^[ \t]*import[^\n]*$/gm, blank);
    var x = /\bjava\s*\.\s*([a-z]\w*)\s*\.\s*([A-Za-z_$][\w$]*)/.exec(code);
    if (!x) { return null; }
    var lc = lineCol(src, x.index);
    return { kind: 'limit', line: lc.line, col: lc.col, msg: 'A fully qualified name such as java.' + x[1] + '.' + x[2] + ' is not supported in this practice editor' };
  }
  function build(file, src, fs) {
    var mode = fs.mode || 'class', p, fq = qualified(src);
    if (fq) { return { problem: fq }; }
    if (mode === 'statements') { p = J.parse(src, 'statements'); return p.problems.length ? { problem: p.problems[0] } : { prog: p.prog, entry: null, cls: stem(file), mode: mode }; }
    if (mode === 'methods') {
      p = J.parse(src, 'methods'); if (p.problems.length) { return { problem: p.problems[0] }; }
      var q = J.parse(new Array(PAD + 1).join('\n') + (fs.main || ''), 'statements');
      if (q.problems.length) { throw new Error('ja-shell: the page main does not parse: ' + q.problems[0].msg); }
      return { prog: { methods: p.prog.methods, stmts: q.prog.stmts }, entry: null, cls: stem(file), mode: mode };
    }
    var w = unwrap(src, file);
    if (w.none) { return { none: true }; }
    if (w.limit) { return { problem: { kind: 'limit', line: w.limit.line, col: 1, msg: w.limit.msg } }; }
    if (w.error) { return { problem: { kind: 'error', line: w.error.line, col: w.error.col, msg: w.error.msg, javac: w.error } }; }
    p = J.parse(w.inner, 'methods'); if (p.problems.length) { var pr = p.problems[0]; if (/the page supplies the class/.test(pr.msg)) { pr = { kind: 'limit', line: pr.line, col: pr.col, msg: 'A class inside a class is not supported in this practice editor' }; } return { problem: pr }; }
    return { prog: p.prog, cls: w.cls, isPublic: w.isPublic, classLine: w.classLine, mode: mode, hasMain: hasMain(p.prog) };
  }
  function runBuilt(b) {
    if (b.mode === 'class') { return b.hasMain ? J.run(b.prog, { name: 'main', args: entryArgs() }) : null; }
    return J.run(b.prog, null);
  }
  var COMPILE = /^Java would reject this at compile time: /;
  function limitRes(src, file, line, msg, lines) {
    if (line > PAD) { line = 1; }
    var lp = posOf(src, line), m = noDot(msg);
    (lines || []).push(['w', file + ':' + line + ': not supported in this practice editor: ' + m]);
    return { compiled: false, limit: { pos: lp, msg: m }, lines: lines || [], compile: { ok: false, diags: [], limit: { pos: lp, msg: m }, unit: { classes: [] } } };
  }
  function errorRes(src, file, pr) {
    /* A problem in the page's own main (methods shape) means the method no longer fits the call: report it on line 1. */
    if (pr.line > PAD) { var j0 = pr.javac || jmsg(pr.msg); pr = { line: 1, col: 0, javac: { msg: j0.msg, extra: j0.extra, note: (j0.note ? j0.note + ' ' : '') + 'The page\'s main calls this method: keep its first line as in the starter.' } }; }
    var j = pr.javac || jmsg(pr.msg), d = { pos: posOf(src, pr.line, pr.col), line: pr.line, msg: j.msg, note: j.note || '', extra: j.extra || [] }, lines = [];
    lines.push(['e', file + ':' + d.line + ': error: ' + d.msg]); lines.push(['e', srcLine(src, d.line)]);
    if (pr.col) { lines.push(['e', new Array(pr.col).join(' ') + '^']); }
    d.extra.forEach(function (x) { lines.push(['e', x]); });
    return { compiled: false, lines: lines, compile: { ok: false, diags: [d], parse: true, partial: true, unit: { classes: [] } } };
  }
  function javac(file, fs) {
    var src = fs.files[file], lines = [];
    if (src == null) { lines.push(['e', 'error: file not found: ' + file]); lines.push(['e', 'Usage: javac <options> <source files>']); return { missing: true, compiled: false, lines: lines, compile: { ok: false, diags: [] } }; }
    var b = build(file, src, fs);
    if (b.none) { fs.classes = {}; return { compiled: true, lines: [], compile: { ok: true, diags: [], unit: { classes: [] } } }; }
    if (b.problem) {
      var pr = b.problem;
      /* A ; missing at the end of a line: the next token starts the following line, so javac reports "';' expected"
         at the end of the previous code line. Any other unexpected token stays a limit (it may be legal Java). */
      if (pr.kind === 'limit' && /^The practice editor expected ; /.test(pr.msg)) {
        var ls = String(src).split('\n'), cur = ls[pr.line - 1] || '';
        if (cur.slice(0, pr.col - 1).trim() === '') { var pl = pr.line - 1; while (pl > 1 && !(ls[pl - 1] || '').replace(/\/\/.*$/, '').trim()) { pl--; }
          var pt = (ls[pl - 1] || '').replace(/\s*\/\/.*$/, '').replace(/\s+$/, '');
          if (pl >= 1 && pt) { pr = { kind: 'error', line: pl, col: pt.length + 1, msg: "';' expected", javac: { msg: "';' expected", extra: [], note: '' } }; } }
      }
      if (pr.kind === 'limit' && /placeholder/.test(pr.msg)) { pr = { kind: 'error', line: pr.line, col: pr.col, msg: 'cannot find symbol', javac: { msg: 'cannot find symbol', extra: ['  symbol:   variable ___'], note: 'Replace the ___ placeholder with your own code.' } }; }
      return pr.kind === 'limit' ? limitRes(src, file, pr.line, pr.msg, lines) : errorRes(src, file, pr);
    }
    if (b.mode === 'class' && b.isPublic && b.cls !== stem(file)) { return errorRes(src, file, { line: b.classLine, col: 0, msg: 'class ' + b.cls + ' is public, should be declared in a file named ' + b.cls + '.java', javac: { msg: 'class ' + b.cls + ' is public, should be declared in a file named ' + b.cls + '.java', extra: [], note: '' } }); }
    /* JMINI finds some compile-time problems (types, unknown names) only while running, so javac runs the program once,
       bounded and deterministic, and reports those as javac would; problems on lines that never run are not seen. */
    var r = runBuilt(b);
    if (r && r.status === 'problem') { var q = r.problems[0]; return q.kind === 'limit' ? limitRes(src, file, q.line, q.msg, lines) : errorRes(src, file, q); }
    if (r && r.status === 'stopped' && COMPILE.test(r.err.msg)) { return errorRes(src, file, { line: r.err.line, col: 0, msg: r.err.msg.replace(COMPILE, '') }); }
    fs.classes = {}; fs.classes[b.cls] = { build: b, src: src, file: file };
    return { compiled: true, lines: [], compile: { ok: true, diags: [], unit: { classes: [{ name: b.cls }] }, prog: b.prog } };
  }
  function methodAt(prog, line) { var best = null; (prog.methods || []).forEach(function (m) { if (m.line <= line && (!best || m.line > best.line)) { best = m; } }); return best ? best.name : 'main'; }
  var EXACT = /IndexOutOfBounds|ArithmeticException|NegativeArraySize/;
  function java(cls, fs, opts) {
    var lines = [], k = fs.classes && fs.classes[cls];
    if (!k) { lines.push(['e', 'Error: Could not find or load main class ' + cls]); lines.push(['e', 'Caused by: java.lang.ClassNotFoundException: ' + cls]); return { missing: true, ran: false, lines: lines, out: '' }; }
    var b = k.build;
    if (b.mode === 'class' && !b.hasMain) { lines.push(['e', 'Error: Main method not found in class ' + cls + ', please define the main method as:']); lines.push(['e', '   public static void main(String[] args)']); return { ran: false, launch: { nomain: true }, lines: lines, out: '' }; }
    var r = runBuilt(b), out = J.printed(r.out || []);
    out.replace(/\n$/, '').split('\n').forEach(function (l) { if (out !== '') { lines.push(['o', l]); } });
    var res = { ran: false, thrown: null, stopped: null, out: out, lines: lines, res: r, scope: r.status === 'ok' && !b.entry && b.mode === 'statements' ? r.result : null, trace: r.trace || [] };
    if (r.status === 'ok') { res.ran = true; return res; }
    if (r.status === 'exception') {
      var e = r.err, pkg = e.type === 'ConcurrentModificationException' ? 'java.util.' : 'java.lang.', own = e.line <= PAD;
      lines.push(['e', 'Exception in thread "main" ' + pkg + e.type + (EXACT.test(e.type) ? ': ' + e.msg : '')]);
      if (b.mode === 'class') { lines.push(['e', '\tat ' + cls + '.' + methodAt(b.prog, e.line) + '(' + k.file + ':' + e.line + ')']); }
      else if (b.mode === 'methods' && own) { lines.push(['e', '\tat ' + cls + '.' + methodAt(b.prog, e.line) + '(' + k.file + ')']); lines.push(['e', '\tat ' + cls + '.main(' + k.file + ')']); }
      else { lines.push(['e', '\tat ' + cls + '.main(' + k.file + ')']); }
      if (!EXACT.test(e.type)) { lines.push(['w', 'Practice note: ' + e.msg]); }
      res.thrown = { cls: pkg + e.type, msg: e.msg, line: own ? e.line : null }; return res;
    }
    if (r.status === 'stopped') {
      if (/^(This lesson simulator stopped after|Stopped after)/.test(r.err.msg)) { lines.push(['w', 'Stopped: ' + r.err.msg]); res.stopped = r.err.msg; return res; }
      var lr = limitRes(k.src, k.file, r.err.line <= PAD ? r.err.line : 1, r.err.msg, lines); res.limit = lr.limit; return res;
    }
    var q = r.problems && r.problems[0] || { line: 1, msg: 'that code' }; var lq = limitRes(k.src, k.file, q.line <= PAD ? q.line : 1, q.msg, lines); res.limit = lq.limit; return res;
  }
  /* A behaviour probe: call one of the compiled file's methods with JS values (numbers, strings, arrays of numbers or
     strings), as JMINI would from main. Returns { status, value, args, out, err } with values in Java's printed form. */
  function shown(x) { return x && x.k === 'arr' ? '[' + x.a.join(', ') + ']' : J.show(x); }
  function toJ(v) { if (Array.isArray(v)) { var a = J.newArray({ base: v.length && typeof v[0] === 'string' ? 'String' : 'int' }, 0); a.a = v.slice(); return a; } return v; }
  function call(fs, cls, name, args) {
    var k = fs.classes && fs.classes[cls]; if (!k) { return null; }
    var b = k.build, ja = (args || []).map(toJ);
    var r = J.run({ methods: b.prog.methods || [] }, { name: name, args: ja });
    if (r.status === 'problem') { return { status: 'problem', err: r.problems[0], args: [], out: '' }; }
    return { status: r.status, value: r.status === 'ok' && r.result !== undefined ? shown(r.result) : null, args: ja.map(shown), arrays: ja.map(function (x) { return x && x.k === 'arr' ? x.a.slice() : x; }), out: J.printed(r.out || []), err: r.err };
  }
  function shell(cmd, fs, opts) {
    var w = String(cmd || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) { return { empty: true, lines: [] }; }
    if (w[0] === 'javac') {
      if (w.length < 2) { return { lines: [['e', 'error: no source files']], missing: true }; }
      if (!/\.java$/.test(w[1])) { return { javacClassName: true, lines: [['e', 'error: Class names, \'' + w[1] + '\', are only accepted if annotation processing is explicitly requested']] }; }
      return javac(w[1], fs);
    }
    if (w[0] === 'java') {
      if (w.length < 2) { return { lines: [['e', 'Usage: java [options] <mainclass> [args...]']], missing: true }; }
      if (/\.class$/.test(w[1])) { return { dotClass: true, missing: true, lines: [['e', 'Error: Could not find or load main class ' + w[1]], ['e', 'Caused by: java.lang.ClassNotFoundException: ' + w[1]]] }; }
      return java(w[1], fs, opts);
    }
    if (w[0] === 'ls') { return { ls: true, lines: [['o', Object.keys(fs.files).concat(Object.keys(fs.classes || {}).map(function (c) { return c + '.class'; })).sort().join('  ')]] }; }
    return { unsupported: true, lines: [['e', w[0] + ': not available in this practice terminal']] };
  }
  return { shell: shell, lineCol: lineCol, call: call };
})();
