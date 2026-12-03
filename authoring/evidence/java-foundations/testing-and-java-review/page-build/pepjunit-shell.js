/* jt-shell: "Run tests" over the module's PepTest practice JUnit runner (pepjunit.js, main's runner with the review-r1 changes in its header), in the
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
  /* A fully qualified name outside an import line (org.junit.jupiter.api.Assertions.assertEquals(..), java.util.List<String>
     xs) is valid Java that PepTest cannot resolve: a limit, not "cannot find symbol" (contract §5; review r1 TE-COV-01 and
     its duplicates; the methods-and-recursion pj-shell.js rule). Comments, strings and import/package lines are ignored. */
  function blankOut(s) { return s.replace(/[^\n]/g, ' '); }
  function qualified(src) {
    var code = String(src).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, blankOut).replace(/^[ \t]*(?:import|package)\b[^\n]*$/gm, blankOut);
    var re = /(?<![\w$.])(java|javax|org)\s*\.\s*([a-z_]\w*)((?:\s*\.\s*[a-z_]\w*)*)(?:\s*\.\s*([A-Z][\w$]*))?/g, x;
    while ((x = re.exec(code))) {
      if (!x[3] && !x[4]) continue;
      return { line: lineCol(src, x.index).line, msg: 'A fully qualified name such as ' + x[0].replace(/\s+/g, '') + ' is not supported in this practice editor; import it and use its simple name' };
    }
    return null;
  }
  /* test(file, src, opts): opts.prelude = [{file, code}] read-only files compiled with it; opts.blank = {'Cls.method': 1}
     runs those production methods with an empty body (red check); opts.extra = a checker-owned class compiled beside it as its own file. */
  function test(file, src, opts) {
    opts = opts || {};
    var fq = qualified(src);
    if (fq) {
      return { compiled: false, kind: 'limit', problems: [{ file: file, own: true, line: fq.line, col: 1, pos: posOfLine(src, fq.line), msg: fq.msg, kind: 'limit' }],
        tests: [], res: { compiled: false, problems: [] }, stopped: null, passed: 0, failed: 0,
        lines: [['w', 'Not run: this code uses something outside the practice runner’s Java subset. See Problems.']] };
    }
    /* A checker-owned class is its own read-only file with the course's standard imports, so it compiles whichever legal
       import form the learner chose (review r1 TS-COV-02: import org.junit.jupiter.api.Assertions;). */
    var code = String(src);
    var sources = (opts.prelude || []).map(function (p) { return { file: p.file, code: p.code, editable: false }; }).concat([{ file: file, code: code, editable: true }]);
    if (opts.extra) sources.push({ file: 'PepCheck.java', code: 'import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.*;\nimport java.util.*;\n\n' + opts.extra, editable: false });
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
