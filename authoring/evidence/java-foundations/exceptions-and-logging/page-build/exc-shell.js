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
   form, then the answer is shown and the question locks). Topics reach them as x.MJ in apply(x). */
var MJ = (function () {
  'use strict';
  var SPEC = {};
  function use(file, spec) { SPEC[file] = spec; }
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function posOfLine(src, line) { var ls = String(src).split('\n'), p = 0; for (var i = 0; i < Math.min(line - 1, ls.length); i++) { p += ls[i].length + 1; } var lead = (ls[line - 1] || '').match(/^\s*/)[0].length; return p + lead; }
  function srcLine(src, line) { return (String(src).split('\n')[line - 1] || '').replace(/\s+$/, ''); }
  var LIMIT = /^not supported in this practice editor:\s*/;
  function javac(file, fs) {
    var src = fs.files[file], spec = SPEC[file], lines = [];
    if (src == null) { return { missing: true, compiled: false, lines: [['e', 'error: file not found: ' + file]], compile: { ok: false, diags: [] } }; }
    if (!spec || !spec.check) { var m0 = 'this file is outside the practice checker'; lines.push(['w', file + ':1: not supported in this practice editor: ' + m0]); return { compiled: false, limit: { pos: 0, msg: m0 }, lines: lines, compile: { ok: false, diags: [], limit: { pos: 0, msg: m0 } } }; }
    var r = spec.check(src, { lex: ExcRunner.lex, lineOf: ExcRunner.lineOf }), cls = file.replace(/\.java$/, '');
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
    var r = spec.construct(src);
    if (r.ok) { return { stage: 'ok', message: 'The construction passes the bounded checks.' }; }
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
      else { notes.push(it.n + ': not <strong>' + label[v] + '</strong>. ' + it.w[v] + ' Choose another lane for it.'); }
    });
    o.lanes.forEach(function (l) { g[l.id] = o.items.every(function (it, i) { return it.lane !== l.id || !!st.ok[i]; }) ? 1 : 0; });
    var shown = Object.keys(st.shown).length, placed = Object.keys(st.ok).length, all = placed + shown === o.items.length;
    var head = all ? (shown ? 'All sorted, but ' + shown + (shown > 1 ? ' items were' : ' item was') + ' shown after two tries, so this activity stays open. Restart activity to sort them again.' : 'All sorted. ' + o.done)
      : placed + ' of ' + o.items.length + ' placed' + (fresh ? ' (' + fresh + ' new)' : '') + '.' + (blank ? ' Choose a lane for every row that is still open.' : '');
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
      return 'Not yet. ' + r.mis[v] + ' Try again with the question below: same idea, different form.';
    }
    st.locked = 1;
    Array.prototype.forEach.call(d.querySelectorAll('input[name="' + o.n2 + '"]'), function (inp) { inp.disabled = true; if (inp.value === r.ok) { inp.closest('label').classList.add('right'); } });
    return 'Not this time. ' + r.mis[v] + ' The answer: ' + r.answer + ' This check stays open: Restart activity to try it again.';
  }
  /* For a topic's init(): clear the marks lanes() and mcq() left in one activity, so Restart shows it as authored. */
  function clearMarks(n) { Array.prototype.forEach.call(document.querySelectorAll('#activity-' + n + ' .right, #activity-' + n + ' .wrong, #activity-' + n + ' .is-shown, #activity-' + n + ' .is-placed'), function (e) { e.classList.remove('right', 'wrong', 'is-shown', 'is-placed'); }); }
  return { clearMarks: clearMarks, use: use, shell: shell, lineCol: lineCol, runLine: runLine, construct: construct, lanes: lanes, mcq: mcq };
})();
