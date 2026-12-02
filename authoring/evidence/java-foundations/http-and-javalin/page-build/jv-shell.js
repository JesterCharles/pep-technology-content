/* jv-shell: the http-and-javalin editors over the module's own runners, in the shape the shared engine reads (MJ).
   It runs nothing new. MJ.send hands a Java editor's one static method to main's Javalin request simulator (JV, in
   javalin.js), wrapped the way main's pages wrapped it: the method's body becomes the Javalin.create(config -> { ... })
   block, after any fixed route the app registers first, and the simulated requests are sent to it. MJ.json is main's
   JSON editor: the browser's JSON.parse plus a plain-language reason for a syntax error. Problems keep JV's own wording;
   anything JV does not model is a limit ("not supported here"), never the learner's mistake.
   MJ.send(src, app) -> {problem} or {prog, res, lines}; app = {method, books, fixed, world, check, reqs}:
     method  the static method's name; its first line must stay `static void <method>(JavalinConfig <cfg>[, BookStore books])`
     books   true when the method also takes `BookStore books` (main's addPostRoute)
     fixed   routes the app registers before the method's body, with CFG for the config name (optional)
     world   JV's world object (objects, refs, names, exceptionDepth), or a function that returns a fresh one per send
     check   optional extra parse check(routes, mappers, app), run inside JV.parse like main's page data did
     reqs    requests, "METHOD /path[?query] [body]", sent in order to one app instance
   problem = {kind:'error'|'limit', msg, pos}: msg without JV's "error: " or "not supported in this practice editor: ".
   lines = [[cls, text]] for the Output transcript: 'rq' a request, 'o' the response, 'w' a note from the simulator.
   MJ.json(src) -> {problem} or {value, out}. MJ.lineCol(src, pos) -> {line, col}. */
var MJ = (function () {
  'use strict';
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  /* Comments and string contents are blanked (same length) so braces are matched only in code (main's page data). */
  function blank(s) { var o = '', i = 0, n = s.length, c, e, q;
    while (i < n) { c = s.charAt(i);
      if (c === '/' && s.charAt(i + 1) === '/') { while (i < n && s.charAt(i) !== '\n') { o += ' '; i++; } continue; }
      if (c === '/' && s.charAt(i + 1) === '*') { e = s.indexOf('*/', i + 2); e = e < 0 ? n : e + 2; for (; i < e; i++) { o += s.charAt(i) === '\n' ? '\n' : ' '; } continue; }
      if (c === '"' || c === "'") { q = c; o += c; i++; while (i < n && s.charAt(i) !== q && s.charAt(i) !== '\n') { if (s.charAt(i) === '\\' && i + 1 < n) { o += ' '; i++; } o += ' '; i++; } if (i < n && s.charAt(i) === q) { o += q; i++; } continue; }
      o += c; i++; }
    return o; }
  var ID = '([A-Za-z_$][\\w$]*)';
  /* The first line may reorder or drop public, private and final, but must stay one static method header that compiles. */
  function mods(head) { var w = /^\s*((?:(?:public|private|static|final)\s+)*)/.exec(head)[1].split(/\s+/).filter(Boolean), seen = {};
    for (var k = 0; k < w.length; k++) { if (seen[w[k]]) { return false; } seen[w[k]] = 1; } return !!seen.static && !(seen.public && seen.private); }
  function method(src, m) { var k = blank(src), first = k.search(/\S/);
    if (first < 0) { throw new JV.Problem('error', 'error: the editor is empty', 0); }
    var h = new RegExp('^\\s*(?:(?:public|private|static|final)\\s+)*void\\s+' + m.method + '\\s*\\(\\s*(?:final\\s+)?JavalinConfig\\s+' + ID + '\\s*' + (m.books ? ',\\s*(?:final\\s+)?BookStore\\s+' + ID + '\\s*' : '') + '\\)\\s*\\{').exec(k);
    if (h && !mods(h[0])) { h = null; }
    if (!h) { throw new JV.Problem('limit', 'not supported in this practice editor: keep the first line of the ' + m.method + ' method as given and write inside its braces', first); }
    if (m.books && h[2] !== 'books') { throw new JV.Problem('limit', 'not supported in this practice editor: keep the parameter name books', k.indexOf(h[2], k.indexOf('BookStore'))); }
    var bs = h[0].length, d = 1, j = bs; for (; j < k.length && d; j++) { if (k.charAt(j) === '{') { d++; } else if (k.charAt(j) === '}') { d--; } }
    if (d) { throw new JV.Problem('error', "error: reached end of file while parsing: '}' expected", src.length); }
    var after = k.slice(j).search(/\S/);
    if (after >= 0) { throw new JV.Problem('limit', 'not supported in this practice editor: write nothing after the ' + m.method + ' method', j + after); }
    return { cfg: h[1], bs: bs, be: j - 1 }; }
  function problem(x) { return { kind: x.kind, pos: x.pos || 0, msg: String(x.msg).replace(/^error: /, '').replace(/^not supported in this practice editor: /, '') }; }
  function transcript(reqs, res) { var L = [];
    reqs.forEach(function (r, k) { JV.show(r, res[k]).split('\n').forEach(function (t, i) { L.push([i === 0 ? 'rq' : /^ {2}note: /.test(t) ? 'w' : 'o', i === 0 ? t : t.replace(/^ {2}/, '')]); }); });
    return L; }
  /* Run the method's body as if the app had called it inside Javalin.create; problem positions map back into the editor. */
  function send(src, app, reqs) { reqs = reqs || app.reqs; var w, prog, run, out;
    try { w = method(src, app); } catch (x) { if (x instanceof JV.Problem) { return { problem: problem(x) }; } throw x; }
    var pre = 'var app = Javalin.create(' + w.cfg + ' -> {\n' + (app.fixed ? app.fixed.split('CFG').join(w.cfg) + '\n' : ''), whole = pre + src.slice(w.bs, w.be) + '\n}).start(7070);';
    var world = typeof app.world === 'function' ? app.world() : app.world;
    try { prog = JV.parse(whole, { check: function (r, m) { if (app.check) { app.check(r, m, app); } } }); run = JV.makeRunner(world); out = reqs.map(function (r) { return run(prog, r); }); }
    catch (x) { if (!(x instanceof JV.Problem)) { throw x; } var p = x.pos - pre.length; x.pos = p < 0 ? w.bs : Math.min(w.bs + p, w.be); return { problem: problem(x) }; }
    return { prog: prog, res: out, reqs: reqs, lines: transcript(reqs, out), world: world }; }
  /* Main's JSON editor: JSON.parse, with a plain-language reason at the failing position. */
  function posOf(src, e) { var m = /position (\d+)/.exec(String(e && e.message)), lc = /line (\d+) column (\d+)/.exec(String(e && e.message));
    if (lc) { var ls = src.split('\n'), p = 0; for (var i = 0; i < Number(lc[1]) - 1 && i < ls.length; i++) { p += ls[i].length + 1; } return p + Number(lc[2]) - 1; }
    return m ? Number(m[1]) : src.length; }
  function why(src, pos) { var before = src.slice(0, pos), at = src.charAt(pos);
    if (at === '\'') { return 'JSON strings and names use double quotes, not single quotes'; }
    if (/,\s*$/.test(before) && (at === '}' || at === ']')) { return 'a comma cannot come after the last item'; }
    if (at === '/') { return 'JSON has no comments'; }
    if (/[A-Za-z_]/.test(at) && /[{,]\s*$/.test(before)) { return 'every name must be a string in double quotes'; }
    if (/["\]}\d]\s*$/.test(before) && (at === '"' || at === '{' || at === '[')) { return 'a comma is missing between two items'; }
    if (at === '') { return 'the text ends before every { or [ is closed'; }
    return 'this character is not allowed here'; }
  function json(src) { var v;
    if (!String(src).trim()) { return { problem: { kind: 'error', msg: 'JSON syntax error: the editor is empty', pos: 0 } }; }
    try { v = JSON.parse(src); } catch (e) { var p = posOf(src, e); return { problem: { kind: 'error', msg: 'JSON syntax error: ' + why(src, p), pos: p } }; }
    return { value: v, out: JSON.stringify(v, null, 2) }; }
  return { lineCol: lineCol, send: send, json: json, blank: blank };
})();
