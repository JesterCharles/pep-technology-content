/* ji-shell: javac and java commands over the module's own practice runner (ji-runner.js, taken byte for byte from main's
   inheritance-and-design pages), in the shape the shared engine reads (MJ.shell, MJ.lineCol, MJ.rules).
   The runner models one task: the editor's code (cfg.file) compiled with hidden support code (cfg.ji.ctx, shown beside
   the task) and the lines of main (cfg.ji.main), with javac's messages for the subset it reads. Each editor's cfg.ji is
   main's page-data "code" block for that task (mode, ctx, main, vocab, keep, need, probe, explain, notes, target).
   javac stops at the runner's first error, as main's page did, so no error count is given. Anything outside the
   subset comes back as a limit ("not supported here"), never as the learner's mistake. */
var MJ = (function () {
  'use strict';
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function srcLine(src, line) { return (String(src).split('\n')[line - 1] || '').replace(/\s+$/, ''); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* The runner's notes use `code` and **bold** marks; the engine shows HTML. */
  function html(s) { return s == null ? '' : esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); }
  var LIM = /^not supported in this practice editor: /;
  function limText(m) { return String(m).replace(LIM, '').replace(/\.$/, ''); }
  /* Names (review r1, stage F1). Main's runner refuses any identifier outside the task's vocab, which rejected valid code
     whose names the learner declares: a returned or var local, a renamed parameter, a helper method, an extra field,
     record or default method. The runner models declarations, so before its vocab check this adapter adds, per compile,
     every name the learner's code declares, plus the library names the runner itself models (System.out.print/println
     and the exception classes of its LIB). JDK APIs it does not model (String.valueOf, StringBuilder, String.format,
     Integer, ...) stay "not supported here" limits, and a fully qualified name gets the course's wording. */
  var NOTTYPE = ['abstract', 'assert', 'break', 'case', 'catch', 'class', 'const', 'continue', 'default', 'do', 'else', 'enum', 'extends', 'false', 'final', 'finally', 'for', 'goto', 'if', 'implements', 'import', 'instanceof', 'interface', 'native', 'new', 'null', 'package', 'private', 'protected', 'public', 'record', 'return', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws', 'transient', 'true', 'try', 'volatile', 'while', 'yield', 'Override', 'FunctionalInterface'];
  var TYPEKW = ['boolean', 'char', 'double', 'int', 'long', 'void', 'String', 'var'];
  var MODELED = ['System', 'out', 'println', 'print', 'Object', 'Exception', 'RuntimeException', 'IllegalArgumentException', 'IllegalStateException', 'NullPointerException', 'ArithmeticException', 'getMessage'];
  var HINT = 'This practice compiler reads the names in the starter and the task, the names you declare yourself, and System.out.println.';
  function declared(tk) {
    var out = [], n = tk.length;
    function add(v) { if (out.indexOf(v) < 0) { out.push(v); } }
    function isId(x) { return !!x && x.k === 'id'; }
    /* does tk[j] end a type (Money, int, String[], List<String>, String...)? */
    function typeEnd(j) {
      var x = tk[j]; if (!x) { return false; }
      if (x.k === 'id') { return NOTTYPE.indexOf(x.v) < 0 && !(tk[j - 1] && tk[j - 1].v === '@'); }
      if (x.v === ']') { return !!tk[j - 1] && tk[j - 1].v === '[' && typeEnd(j - 2); }
      if (x.v === '.') { return !!tk[j - 1] && tk[j - 1].v === '.' && !!tk[j - 2] && tk[j - 2].v === '.' && typeEnd(j - 3); }
      if (x.v === '>') {
        for (var k = j, d = 0; k >= 0; k--) {
          var v = tk[k].v;
          if (v === '>') { d++; } else if (v === '<') { d--; if (d === 0) { return typeEnd(k - 1); } }
          else if (!(tk[k].k === 'id' || v === ',' || v === '?' || v === '[' || v === ']')) { return false; }
        }
      }
      return false;
    }
    for (var i = 0; i < n; i++) {
      var x = tk[i];
      if (['class', 'interface', 'record', 'enum'].indexOf(x.v) >= 0 && !(i > 0 && tk[i - 1].v === '.') && isId(tk[i + 1])) {
        add(tk[i + 1].v);
        if (tk[i + 2] && tk[i + 2].v === '<') { for (var k = i + 3; k < n && tk[k].v !== '>'; k++) { if (isId(tk[k]) && (tk[k - 1].v === '<' || tk[k - 1].v === ',')) { add(tk[k].v); } } }
        continue;
      }
      if (x.k !== 'id' || NOTTYPE.indexOf(x.v) >= 0 || TYPEKW.indexOf(x.v) >= 0) { continue; }
      var nx = tk[i + 1] ? tk[i + 1].v : '';
      if (nx === '->') { add(x.v); continue; }
      if (['=', ';', ',', '(', ')', ':'].indexOf(nx) >= 0 && i > 0 && typeEnd(i - 1)) { add(x.v); }
    }
    /* (a, b) -> ... : lambda parameters, so the runner's own "lambda expressions" limit is the one shown */
    for (var q = 1; q < n; q++) { if (tk[q].v === '->' && tk[q - 1].v === ')') { for (var r = q - 2; r >= 0 && tk[r].v !== '('; r--) { if (isId(tk[r]) && NOTTYPE.indexOf(tk[r].v) < 0) { add(tk[r].v); } } } }
    return out;
  }
  /* java.util.function.Supplier, @java.lang.Override: valid Java this runner cannot read (other modules' wording). */
  function qualified(I, tk, own) {
    for (var i = 0; i < tk.length - 2; i++) {
      var x = tk[i];
      if ((x.v !== 'java' && x.v !== 'javax') || own.indexOf(x.v) >= 0 || tk[i + 1].v !== '.' || tk[i + 2].k !== 'id' || (i > 0 && tk[i - 1].v === '.')) { continue; }
      var name = x.v, k = i + 1;
      while (tk[k] && tk[k].v === '.' && tk[k + 1] && tk[k + 1].k === 'id') { name += '.' + tk[k + 1].v; k += 2; if (/^[A-Z]/.test(tk[k - 1].v)) { break; } }
      throw new I.Problem('limit', 'A fully qualified name such as ' + name + ' is not supported in this practice editor', x.p);
    }
  }
  /* 100L, 2.5d: the runner's lexer reads the suffix as a name; say what it is instead of "the name L". */
  function suffixed(I, tk) {
    for (var i = 1; i < tk.length; i++) {
      var x = tk[i], p = tk[i - 1];
      if (p.k === 'num' && x.k === 'id' && x.p === p.p + p.v.length && /^[lLdDfF]$/.test(x.v)) { throw I.NS('a number with a type suffix, such as ' + p.v + x.v, p.p); }
    }
  }
  /* public on a top-level type when the starter has none (review r1 IS-POLY-02): blanked to spaces so the starter-shape
     rules compare the same header; positions and lines are unchanged. Top-level access has no effect in this one-file model. */
  function unpublic(src, starter) {
    var s = String(src), st = String(starter || '');
    if (/(^|[^\w$])public\s+((abstract|final)\s+)*(class|interface|record)\b/.test(st.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''))) { return s; }
    var depth = 0, out = '', re = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|[{}]|\bpublic\b(?=(\s+(abstract|final))*\s+(class|interface|record)\b)/g, m, last = 0;
    while ((m = re.exec(s))) {
      if (m[0] === '{') { depth++; } else if (m[0] === '}') { depth--; }
      else if (m[0] === 'public' && depth === 0) { out += s.slice(last, m.index) + '      '; last = m.index + 6; }
    }
    return out + s.slice(last);
  }
  function inst(cfg, starter) { var code = {}, j = cfg.ji || {}; for (var k in j) { code[k] = j[k]; } code.starter = String(starter || '').replace(/\n$/, ''); code.vocabHint = HINT; return { I: JI({ code: code }), C: code }; }
  /* "@Override static String sound()": the runner reports its build-time "does not override" with the topic's overload
     note (review r1 IE-POLY-04: false for this input). javac says the overriding method is static; use that error when
     the runner has it, else javac's "static methods cannot be annotated with @Override", with a note that is true here. */
  var STATIC_NOTE = 'A `static` method belongs to the class, not to an object, so it never overrides anything. Leave out `static` to write an override.';
  function staticOverride(I, M, e) {
    var m = /^noovr:(.+)$/.exec(e.code || ''); if (!m) { return null; }
    var name = m[1], st = false;
    Object.keys(M.T).forEach(function (n) { var c = M.T[n]; if (c.u) { c.meths.forEach(function (x) { if (x.n === name && x.st && x.an && x.an.indexOf('Override') >= 0) { st = true; } }); } });
    if (!st) { return null; }
    var hid = M.errs.filter(function (x) { return x.code === 'ovr-static:' + name; })[0];
    if (hid) { return new I.Problem('error', 'error: ' + hid.msg, hid.pos >= 0 ? hid.pos : e.pos, I.note(hid.code) || STATIC_NOTE); }
    return new I.Problem('error', 'error: static methods cannot be annotated with @Override', e.pos, STATIC_NOTE);
  }
  /* "var status = new Supplier<String>() {...}" for a statement-mode starter "Supplier<String> status = ...": the keep rule
     compares declared types, so a var with the same name and the starter's exact type on its new passes it. */
  function varKeep(I, C, M, st) {
    if (C.mode !== 'stmt' || !C.keep || !C.keep.length) { return; }
    var a = M.main.filter(function (s) { return s.u; })[0], b = st[0];
    if (a && b && a.k === 'local' && b.k === 'local' && a.t === 'var' && a.n === b.n && a.e && a.e.k === 'new' && a.e.t === b.t) { C.keep = []; }
  }
  /* Valid Java the runner's parser cannot read (stage RC, IE-RC-IFM-01): its parse error there ("<identifier> expected",
     "illegal start of expression", "unclosed string literal") would blame the learner for correct code. When the runner's
     error lands on one of these forms, in the same statement, the adapter reports the limit instead:
     qualified super/this/class/new (Sized.super.tag(), Outer.this.x, Box.class, outer.new Inner()), a text block,
     the bitwise and shift operators (& | ^ ~ << >> >>> and their compound assignments) and a number such as .5.
     A genuine syntax error (a missing ; or brace, or one earlier in the code) keeps javac's message. */
  /* the index of the first token after position P, and the boundary token (; { }) before the statement holding it;
     an array initializer's braces ({1, 2} after =, ] or ,) are part of the statement */
  function after(tk, P) { var i = 0; while (i < tk.length && tk[i].p <= P) { i++; } return i; }
  function initBrace(tk, k) { var a = tk[k - 1]; return !!a && (a.v === '=' || a.v === ']' || a.v === ','); }
  function stmtStart(tk, i) {
    for (var lo = i - 1; lo >= 0; lo--) {
      var v = tk[lo].v;
      if (v === ';') { return lo; }
      if (v === '{') { if (initBrace(tk, lo)) { continue; } return lo; }
      if (v === '}') { for (var d = 0, k = lo; k >= 0; k--) { if (tk[k].v === '}') { d++; } else if (tk[k].v === '{' && --d === 0) { break; } } if (k > 0 && initBrace(tk, k)) { lo = k; continue; } return lo; }
    }
    return -1;
  }
  var QUAL = { 'super': 1, 'this': 1, 'class': 1, 'new': 1 };
  /* Keywords the lexer gives kind id that an expression can follow (return .5;), so they are not an operand before '.'. */
  var EXPRKW = { 'return': 1, 'case': 1, 'else': 1, 'yield': 1, 'throw': 1, 'assert': 1 };
  function unread(src, tk, P) {
    if (/^"""[ \t\f]*\r?\n/.test(String(src).slice(P - 2))) { return { msg: 'a text block ("""), a string written over several lines', pos: P - 2 }; }
    if (!tk) { return null; }
    var i = after(tk, P), lo = stmtStart(tk, i);
    var open = 0;
    for (var j = lo + 1; j <= Math.min(i, tk.length - 1); j++) {
      var x = tk[j], a = tk[j - 1], b = tk[j + 1], next = function (v) { return b && b.v === v && b.p === x.p + 1; };
      if (QUAL[x.v] && a && a.v === '.' && tk[j - 2] && tk[j - 2].k === 'id') {
        var name = tk[j - 2].v + '.' + x.v;
        return { msg: x.v === 'class' ? 'a class literal such as ' + name : 'the qualified form ' + name + (x.v === 'super' && b && b.v === '.' && tk[j + 2] && tk[j + 2].k === 'id' ? '.' + tk[j + 2].v + '(...)' : ''), pos: tk[j - 2].p };
      }
      if (x.v === '<') { if (next('<') || next('<=')) { return { msg: 'the shift operator <<', pos: x.p }; } open++; continue; }
      if (x.v === '>' && open < 2 && (next('>') || next('>='))) { return { msg: 'the shift operator ' + (tk[j + 2] && tk[j + 2].v.charAt(0) === '>' && tk[j + 2].p === x.p + 2 ? '>>>' : '>>'), pos: x.p }; }
      if (x.v === '>') { open--; continue; }
      if (x.k === 'op' && ['&', '|', '^', '~'].indexOf(x.v) >= 0) { return { msg: 'the bitwise operator ' + x.v + (next('=') ? '=' : ''), pos: x.p }; }
      if (x.v === '.' && b && b.k === 'num' && b.p === x.p + 1 && !(a && ((a.k === 'id' && !EXPRKW[a.v]) || a.k === 'num' || a.v === ')' || a.v === ']'))) { return { msg: 'a number that starts with a point, such as .' + b.v + '. Write 0.' + b.v, pos: x.p }; }
    }
    return null;
  }
  /* new int[]{1, 2} used directly (for (int v : new int[]{1, 2}), Object o = new int[]{1}): the runner types it as Object
     and reports a false type error; it reads the array only as the initializer of a declared array variable. */
  function arrayExpr(tk, P, msg) {
    if (!tk || !/Object cannot be converted to|illegal initializer for Object/.test(msg)) { return null; }
    var i = after(tk, P), lo = stmtStart(tk, i);
    for (var j = lo + 1; j < tk.length && j < lo + 60 && tk[j].v !== ';'; j++) {
      if (tk[j].v === 'new' && tk[j + 1] && tk[j + 1].k === 'id' && tk[j + 2] && tk[j + 2].v === '[' && tk[j + 3] && tk[j + 3].v === ']' && tk[j + 4] && tk[j + 4].v === '{') {
        return { msg: 'an array created with new ' + tk[j + 1].v + '[]{...} and used directly. Declare an array variable first, such as ' + tk[j + 1].v + '[] items = {...};', pos: tk[j].p };
      }
    }
    return null;
  }
  function readable(I, src, tk, f) {
    try { return f(); } catch (x) {
      if (x instanceof I.Problem && x.kind === 'error') { var u = unread(src, tk, x.pos) || arrayExpr(tk, x.pos, x.msg); if (u) { throw I.NS(u.msg, u.pos); } }
      throw x;
    }
  }
  /* The compile half of the runner's analyse(): the same checks in the same order, without running main. */
  function compile(I, C, src) {
    var tk = readable(I, src, null, function () { return I.lex(src); });
    if (!tk.length) { throw new I.Problem('error', 'error: the editor is empty. ' + C.emptyHint, 0); }
    I.balance(tk, src.length);
    return readable(I, src, tk, function () { return compile2(I, C, src, tk); });
  }
  function compile2(I, C, src, tk) {
    var own = declared(tk);
    qualified(I, tk, own); suffixed(I, tk);
    C.vocab = (C.vocab || []).concat(MODELED, own);
    I.vocab(tk); I.starter();
    var off = C.ty ? I.typed(tk, I.depths(tk)) : -1;
    if (off >= 0) { throw new I.Problem('limit', 'not supported in this practice editor: code outside the braces of a class, interface or record. Each field, constructor and method belongs inside the braces of its type.', tk[off].p); }
    if (C.ty) { var dp = I.depths(tk); for (var q = 0; q < tk.length; q++) { if (dp[q] > 0 && I.DECL.indexOf(tk[q].v) >= 0 && !(q > 0 && tk[q - 1].v === '.')) { throw I.NS('a class, interface or record declared inside another type. Declare each type on its own, outside the braces of the others', tk[q].p); } } }
    try {
      var M = I.build(tk), st = C.mode === 'stmt' ? I.parse(C.st, false, true) : I.parse(C.st, false);
      varKeep(I, C, M, st);
      I.keep(C.mode === 'stmt' ? M.main.filter(function (s) { return s.u; }) : M.user, tk, st, C.st);
      if (M.errs.length) {
        var e = M.errs.filter(function (x) { return x.pos >= 0; }).sort(function (a, b) { return a.pos - b.pos; })[0] || M.errs[0];
        throw staticOverride(I, M, e) || new I.Problem('error', 'error: ' + e.msg, e.pos >= 0 ? e.pos : tk[0].p, I.note(e.code));
      }
      return M;
    } catch (x) { if (x instanceof I.Problem) { throw x; } throw I.NS('this code', tk[0].p); }
  }
  function javac(files, fs, opts) {
    var cfg = opts && opts.cfg, lines = [];
    if (!cfg || !cfg.ji) { return { compiled: false, lines: [['e', 'error: no practice compiler for this editor']], compile: { ok: false, diags: [] } }; }
    var known = [cfg.file, cfg.javac || cfg.file].concat(cfg.hidden || []);
    for (var f = 0; f < files.length; f++) {
      if (known.indexOf(files[f]) < 0 && fs.files[files[f]] == null) { lines.push(['e', 'error: file not found: ' + files[f]]); lines.push(['e', 'Usage: javac <options> <source files>']); return { missing: true, compiled: false, lines: lines, compile: { ok: false, diags: [] } }; }
    }
    var src = fs.files[cfg.file], R = inst(cfg, opts.starter), M, run = unpublic(src, opts.starter);
    try { M = compile(R.I, R.C, run); }
    catch (pr) {
      if (!(pr instanceof R.I.Problem)) { throw pr; }
      var ln = lineCol(src, pr.pos).line;
      if (pr.kind === 'limit') {
        var lm = limText(pr.msg);
        lines.push(['w', cfg.file + ':' + ln + ': ' + (/not supported in this practice editor/.test(lm) ? lm : 'not supported in this practice editor: ' + lm)]);
        return { compiled: false, limit: { pos: pr.pos, msg: lm, note: html(pr.note) }, lines: lines, compile: { ok: false, diags: [], limit: { pos: pr.pos, msg: lm } } };
      }
      var msg = String(pr.msg).replace(/^error: /, '');
      lines.push(['e', cfg.file + ':' + ln + ': error: ' + msg]); lines.push(['e', srcLine(src, ln)]);
      return { compiled: false, lines: lines, compile: { ok: false, diags: [{ pos: pr.pos, line: ln, msg: msg, note: html(pr.note) }], partial: true } };
    }
    fs.classes = {}; Object.keys(M.T).forEach(function (n) { var c = M.T[n]; if (!c.lib && !c.anon) { fs.classes[n] = c; } });
    fs.last = { R: R, M: M, src: run, out: null };
    return { compiled: true, lines: [], compile: { ok: true, diags: [], unit: { classes: Object.keys(fs.classes) } } };
  }
  function java(cls, fs) {
    var lines = [], L = fs.last;
    if (!fs.classes || !fs.classes[cls] || !L) { lines.push(['e', 'Error: Could not find or load main class ' + cls]); lines.push(['e', 'Caused by: java.lang.ClassNotFoundException: ' + cls]); return { missing: true, ran: false, lines: lines, out: '' }; }
    if (cls !== 'Main') { lines.push(['e', 'Error: Main method not found in class ' + cls + ', please define the main method as:']); lines.push(['e', '   public static void main(String[] args)']); return { ran: false, launch: { nomain: true }, lines: lines, out: '' }; }
    var I = L.R.I, all;
    try { all = I.exec(L.M, L.M.main, L.R.C.opaque); }
    catch (pr) {
      if (!(pr instanceof I.Problem)) { throw pr; }
      var lm = limText(pr.msg);
      return { ran: false, limit: { pos: pr.pos || 0, msg: lm, note: html(pr.note) }, lines: [['w', 'not supported in this practice editor: ' + lm]], out: '' };
    }
    L.out = all;
    var at = all.indexOf('Exception in thread "main"'), out = at >= 0 ? all.slice(0, at) : all, err = at >= 0 ? all.slice(at) : '';
    if (out !== '' && !/\n$/.test(out)) { out += '\n'; }
    if (out !== '') { out.replace(/\n$/, '').split('\n').forEach(function (l) { lines.push(['o', l]); }); }
    var thrown = null;
    if (err) { lines.push(['e', err]); var m = /^Exception in thread "main" ([\w.$]+)(?:: ([\s\S]*))?$/.exec(err); thrown = { cls: m ? m[1].replace(/^.*\./, '') : 'Exception', msg: m && m[2] !== undefined ? m[2] : null }; }
    return { ran: !thrown, thrown: thrown, stopped: null, out: out, err: err, lines: lines };
  }
  /* Main's page rules for the code that just compiled: the runner's own analyse() (target, need, probe, explain).
     Returns {out, target, match, miss, note (HTML), pass, holds(cond)}; null when nothing compiled. */
  function rules(fs) {
    var L = fs && fs.last; if (!L) { return null; }
    var I = L.R.I, C = L.R.C, v;
    try { v = I.analyse(L.src).v; } catch (pr) { if (!(pr instanceof I.Problem)) { throw pr; } return null; }
    return { out: v.out, target: C.target, match: v.out === C.target, miss: !!v.miss, note: html(v.note), pass: v.out === C.target && !v.miss,
      holds: function (cond) { return I.holds(L.M, cond, v.out); } };
  }
  function shell(cmd, fs, opts) {
    var w = String(cmd || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) { return { empty: true, lines: [] }; }
    if (w[0] === 'javac') {
      if (w.length < 2) { return { lines: [['e', 'error: no source files']], missing: true }; }
      var bad = w.slice(1).filter(function (a) { return !/\.java$/.test(a); })[0];
      if (bad) { return { javacClassName: true, lines: [['e', 'error: Class names, \'' + bad + '\', are only accepted if annotation processing is explicitly requested']] }; }
      return javac(w.slice(1), fs, opts);
    }
    if (w[0] === 'java') {
      if (w.length < 2) { return { lines: [['e', 'Usage: java [options] <mainclass> [args...]']], missing: true }; }
      if (/\.class$/.test(w[1])) { return { dotClass: true, missing: true, lines: [['e', 'Error: Could not find or load main class ' + w[1]], ['e', 'Caused by: java.lang.ClassNotFoundException: ' + w[1]]] }; }
      return java(w[1], fs);
    }
    return { unsupported: true, lines: [['e', w[0] + ': not available in this practice terminal']] };
  }
  return { shell: shell, lineCol: lineCol, rules: rules, html: html };
})();
