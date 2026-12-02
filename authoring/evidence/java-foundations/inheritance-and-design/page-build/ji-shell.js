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
  function inst(cfg, starter) { var code = {}, j = cfg.ji || {}; for (var k in j) { code[k] = j[k]; } code.starter = String(starter || '').replace(/\n$/, ''); return { I: JI({ code: code }), C: code }; }
  /* The compile half of the runner's analyse(): the same checks in the same order, without running main. */
  function compile(I, C, src) {
    var tk = I.lex(src);
    if (!tk.length) { throw new I.Problem('error', 'error: the editor is empty. ' + C.emptyHint, 0); }
    I.balance(tk, src.length); I.vocab(tk); I.starter();
    var off = C.ty ? I.typed(tk, I.depths(tk)) : -1;
    if (off >= 0) { throw new I.Problem('limit', 'not supported in this practice editor: code outside the braces of a class, interface or record. Each field, constructor and method belongs inside the braces of its type.', tk[off].p); }
    if (C.ty) { var dp = I.depths(tk); for (var q = 0; q < tk.length; q++) { if (dp[q] > 0 && I.DECL.indexOf(tk[q].v) >= 0 && !(q > 0 && tk[q - 1].v === '.')) { throw I.NS('a class, interface or record declared inside another type. Declare each type on its own, outside the braces of the others', tk[q].p); } } }
    try {
      var M = I.build(tk), st = C.mode === 'stmt' ? I.parse(C.st, false, true) : I.parse(C.st, false);
      I.keep(C.mode === 'stmt' ? M.main.filter(function (s) { return s.u; }) : M.user, tk, st, C.st);
      if (M.errs.length) {
        var e = M.errs.filter(function (x) { return x.pos >= 0; }).sort(function (a, b) { return a.pos - b.pos; })[0] || M.errs[0];
        throw new I.Problem('error', 'error: ' + e.msg, e.pos >= 0 ? e.pos : tk[0].p, I.note(e.code));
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
    var src = fs.files[cfg.file], R = inst(cfg, opts.starter), M;
    try { M = compile(R.I, R.C, src); }
    catch (pr) {
      if (!(pr instanceof R.I.Problem)) { throw pr; }
      var ln = lineCol(src, pr.pos).line;
      if (pr.kind === 'limit') {
        var lm = limText(pr.msg);
        lines.push(['w', cfg.file + ':' + ln + ': not supported in this practice editor: ' + lm]);
        return { compiled: false, limit: { pos: pr.pos, msg: lm, note: html(pr.note) }, lines: lines, compile: { ok: false, diags: [], limit: { pos: pr.pos, msg: lm } } };
      }
      var msg = String(pr.msg).replace(/^error: /, '');
      lines.push(['e', cfg.file + ':' + ln + ': error: ' + msg]); lines.push(['e', srcLine(src, ln)]);
      return { compiled: false, lines: lines, compile: { ok: false, diags: [{ pos: pr.pos, line: ln, msg: msg, note: html(pr.note) }], partial: true } };
    }
    fs.classes = {}; Object.keys(M.T).forEach(function (n) { var c = M.T[n]; if (!c.lib && !c.anon) { fs.classes[n] = c; } });
    fs.last = { R: R, M: M, src: src, out: null };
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
