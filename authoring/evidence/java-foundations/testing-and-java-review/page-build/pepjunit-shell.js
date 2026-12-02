/* jt-shell: "Run tests" over the module's PepTest practice JUnit runner (pepjunit.js, main's runner byte for byte), in the
   shape the module's engine reads (MJ.test, MJ.lineCol). It is not javac and not the JUnit Platform: it compiles the
   editor file together with the activity's read-only production files, runs every @Test method in source order and
   reports each one green (PASS) or red (FAIL, ERROR). Problem kinds come from PepTest: 'error' only where javac
   certainly rejects the code (javac's wording, shortened), 'junit' where the Java compiles but JUnit would not run the
   method as a test, and 'limit' for anything outside the practice subset ("not supported here", never the learner's
   mistake). The same file in a real project runs with Maven or an IDE. */
var MJ = (function () {
  'use strict';
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function posOfLine(src, line) { var ls = String(src).split('\n'), p = 0; for (var i = 0; i < Math.min(line - 1, ls.length); i++) { p += ls[i].length + 1; } var lead = (ls[line - 1] || '').match(/^\s*/)[0].length; return p + lead; }
  /* 'error' if any problem is a compile error; else 'junit' if JUnit would skip a test method; else 'limit' (main's rule). */
  function kindOf(problems) { return problems.some(function (p) { return p.kind === 'error'; }) ? 'error' : problems.some(function (p) { return p.kind === 'junit'; }) ? 'junit' : 'limit'; }
  /* test(file, src, opts): opts.prelude = [{file, code}] read-only files compiled with it; opts.blank = {'Cls.method': 1}
     runs those production methods with an empty body (red check); opts.extra = a checker-owned class appended to the file. */
  function test(file, src, opts) {
    opts = opts || {};
    var code = String(src) + (opts.extra ? '\n' + opts.extra : '');
    var sources = (opts.prelude || []).map(function (p) { return { file: p.file, code: p.code, editable: false }; }).concat([{ file: file, code: code, editable: true }]);
    var res = PepTest.run(sources, { blank: opts.blank || null, cover: opts.cover || null, maxSteps: opts.maxSteps });
    var lines = [], out = { compiled: !!res.compiled, kind: null, problems: [], tests: res.tests || [], res: res, lines: lines, stopped: res.stopped || null, passed: 0, failed: 0 };
    if (!res.compiled) {
      out.kind = kindOf(res.problems);
      out.problems = res.problems.map(function (p) { var f = p.file || file, own = f === file; return { file: f, own: own, line: p.line, col: p.col, pos: own ? posOfLine(src, p.line) : 0, msg: String(p.message), kind: p.kind }; });
      lines.push(['w', out.kind === 'limit' ? 'Not run: this code uses something outside the practice runner’s Java subset. See Problems.' : out.kind === 'junit' ? 'Not run: this Java compiles, but JUnit would not run a test method as written, so the results would not match a real run. See Problems.' : 'Not run: javac would stop with the compile error shown in Problems, so no test runs.']);
      return out;
    }
    PepTest.report(res).forEach(function (entry) {
      var parts = String(entry).split('\n'), m = /^\s*\[(PASS|FAIL|ERROR|STOPPED)\]/.exec(parts[0]), cls = !m ? '' : m[1] === 'PASS' ? 'ok' : 'e';
      parts.forEach(function (t) { lines.push([cls, t]); });
    });
    out.tests.forEach(function (t) { if (t.status === 'pass') out.passed++; else out.failed++; });
    return out;
  }
  return { test: test, lineCol: lineCol, posOfLine: posOfLine, kindOf: kindOf };
})();
