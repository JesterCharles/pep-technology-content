/* jv-shell: the http-and-javalin editors over the module's own runners, in the shape the shared engine reads (MJ).
   It runs nothing new. MJ.send hands a Java editor's one static method to main's Javalin request simulator (JV, in
   javalin.js), wrapped the way main's pages wrapped it: the method's body becomes the Javalin.create(config -> { ... })
   block, after any fixed route the app registers first, and the simulated requests are sent to it. MJ.json is main's
   JSON editor: the browser's JSON.parse plus a plain-language reason for a syntax error. Problems keep JV's own wording;
   anything JV does not model is a limit ("not supported here"), never the learner's mistake.
   MJ.send(src, app) -> {problem} or {prog, res, lines}; app = {method, books, fixed, world, check, reqs, cls}:
     method  the static method's name; its first line must stay `static void <method>(JavalinConfig <cfg>[, BookStore books])`
     books   true when the method also takes `BookStore books` (main's addPostRoute)
     fixed   routes the app registers before the method's body, with CFG for the config name (optional)
     world   JV's world object (objects, refs, names, exceptionDepth), or a function that returns a fresh one per send
     check   optional extra parse check(routes, mappers, app), run inside JV.parse like main's page data did
     reqs    requests, "METHOD /path[?query] [body]", sent in order to one app instance
     cls     the editor's class (its file name without .java), for references to the learner's own helper methods
   problem = {kind:'error'|'limit', msg, pos}: msg without JV's "error: " or "not supported in this practice editor: ".
   lines = [[cls, text]] for the Output transcript: 'rq' a request, 'o' the response, 'w' a note from the simulator.
   MJ.json(src) -> {problem} or {value, out}. MJ.lineCol(src, pos) -> {line, col}.
   Common correct forms, read here before JV sees the code (stage F1, review r1; JV itself is unchanged):
     import lines above the method are skipped; a fully qualified name elsewhere is a limit ("import it");
     HttpStatus.<NAME> is its number for the constants listed in STATUS_MODELLED (names and codes from Javalin's
       io.javalin.http.HttpStatus enum); another real constant is a limit, an unknown one an error;
     a typed Map<String, String|Object> local in a handler is read as var (its value must be a map);
     Collections.singletonMap(k, v) is read as Map.of(k, v);
     in the method body: a typed Handler local (lambda, anonymous class or method reference) passed to a route call,
       and a String, int or var local holding a literal, which handlers may read and a route may use as its path;
     static void helper methods that take a Context, beside the method, referenced as <cls>::<name>. */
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
  /* Javalin's HttpStatus enum (io.javalin.http.HttpStatus): every constant and its code; the modelled ones become numbers. */
  var HTTP_ENUM = { CONTINUE: 100, SWITCHING_PROTOCOLS: 101, PROCESSING: 102, EARLY_HINTS: 103, OK: 200, CREATED: 201, ACCEPTED: 202,
    NON_AUTHORITATIVE_INFORMATION: 203, NO_CONTENT: 204, RESET_CONTENT: 205, PARTIAL_CONTENT: 206, MULTI_STATUS: 207, ALREADY_REPORTED: 208,
    IM_USED: 226, MULTIPLE_CHOICES: 300, MOVED_PERMANENTLY: 301, FOUND: 302, SEE_OTHER: 303, NOT_MODIFIED: 304, USE_PROXY: 305,
    TEMPORARY_REDIRECT: 307, PERMANENT_REDIRECT: 308, BAD_REQUEST: 400, UNAUTHORIZED: 401, PAYMENT_REQUIRED: 402, FORBIDDEN: 403,
    NOT_FOUND: 404, METHOD_NOT_ALLOWED: 405, NOT_ACCEPTABLE: 406, PROXY_AUTHENTICATION_REQUIRED: 407, REQUEST_TIMEOUT: 408, CONFLICT: 409,
    GONE: 410, LENGTH_REQUIRED: 411, PRECONDITION_FAILED: 412, CONTENT_TOO_LARGE: 413, URI_TOO_LONG: 414, UNSUPPORTED_MEDIA_TYPE: 415,
    RANGE_NOT_SATISFIABLE: 416, EXPECTATION_FAILED: 417, IM_A_TEAPOT: 418, ENHANCE_YOUR_CALM: 420, MISDIRECTED_REQUEST: 421,
    UNPROCESSABLE_CONTENT: 422, LOCKED: 423, FAILED_DEPENDENCY: 424, TOO_EARLY: 425, UPGRADE_REQUIRED: 426, PRECONDITION_REQUIRED: 428,
    TOO_MANY_REQUESTS: 429, REQUEST_HEADER_FIELDS_TOO_LARGE: 431, UNAVAILABLE_FOR_LEGAL_REASONS: 451, CLIENT_CLOSED_REQUEST: 499,
    INTERNAL_SERVER_ERROR: 500, NOT_IMPLEMENTED: 501, BAD_GATEWAY: 502, SERVICE_UNAVAILABLE: 503, GATEWAY_TIMEOUT: 504,
    HTTP_VERSION_NOT_SUPPORTED: 505, INSUFFICIENT_STORAGE: 507, LOOP_DETECTED: 508, NETWORK_AUTHENTICATION_REQUIRED: 511, UNKNOWN: -1 };
  var STATUS_MODELLED = ['OK', 'CREATED', 'NO_CONTENT', 'BAD_REQUEST', 'NOT_FOUND', 'CONFLICT', 'INTERNAL_SERVER_ERROR'];
  if (!JV.STATUS[409]) { JV.STATUS[409] = 'Conflict'; }
  function P(kind, msg, pos) { var x = new JV.Problem(kind, (kind === 'limit' ? 'not supported in this practice editor: ' : 'error: ') + msg, pos); x.ed = pos; return x; }
  /* Same-length edits keep every position: fill blanks a range (newlines kept), put writes text padded with spaces. */
  function fill(s, a, b) { var o = ''; for (var i = a; i < b; i++) { o += s.charAt(i) === '\n' ? '\n' : ' '; } return s.slice(0, a) + o + s.slice(b); }
  function put(s, a, b, txt) { return s.slice(0, a) + txt + fill(s, a + txt.length, b).slice(a + txt.length, b) + s.slice(b); }
  /* The first line may reorder or drop public, private and final, but must stay one static method header that compiles. */
  function mods(head) { var w = /^\s*((?:(?:public|private|static|final)\s+)*)/.exec(head)[1].split(/\s+/).filter(Boolean), seen = {};
    for (var k = 0; k < w.length; k++) { if (seen[w[k]]) { return false; } seen[w[k]] = 1; } return !!seen.static && !(seen.public && seen.private); }
  function close(k, from) { var d = 1, j = from; for (; j < k.length && d; j++) { if (k.charAt(j) === '{') { d++; } else if (k.charAt(j) === '}') { d--; } } return d ? -1 : j - 1; }
  /* The editor's top level: the method (required), and static void helpers that take a Context, in any order. */
  function method(src, k, m) { var first = k.search(/\S/), i = 0, n = k.length, h, e, w = null, helpers = [], names = {};
    if (first < 0) { throw new JV.Problem('error', 'error: the editor is empty', 0); }
    var mainRe = new RegExp('(?:(?:public|private|static|final)\\s+)*void\\s+' + m.method + '\\s*\\(\\s*(?:final\\s+)?JavalinConfig\\s+' + ID + '\\s*' + (m.books ? ',\\s*(?:final\\s+)?BookStore\\s+' + ID + '\\s*' : '') + '\\)\\s*\\{', 'y');
    var helpRe = new RegExp('(?:(?:public|private|static|final)\\s+)*void\\s+' + ID + '\\s*\\(\\s*(?:final\\s+)?Context\\s+' + ID + '\\s*\\)\\s*\\{', 'y');
    var otherRe = /(?:(?:public|private|protected|static|final)\s+)*[A-Za-z_$][\w$<>,\s\[\]]*?\s+[A-Za-z_$][\w$]*\s*\([^)]*\)\s*\{/y;
    for (;;) { while (i < n && /\s/.test(k.charAt(i))) { i++; } if (i >= n) { break; }
      mainRe.lastIndex = i; h = mainRe.exec(k);
      if (h && !w && mods(h[0])) { e = close(k, i + h[0].length); if (e < 0) { throw new JV.Problem('error', "error: reached end of file while parsing: '}' expected", src.length); }
        if (m.books && h[2] !== 'books') { throw new JV.Problem('limit', 'not supported in this practice editor: keep the parameter name books', k.indexOf(h[2], k.indexOf('BookStore', i))); }
        w = { cfg: h[1], bs: i + h[0].length, be: e }; i = e + 1; continue; }
      helpRe.lastIndex = i; h = helpRe.exec(k);
      if (h && h[1] !== m.method) { if (!mods(h[0])) { throw P('limit', 'a helper method that is not static; write it as static void ' + h[1] + '(Context ' + h[2] + ') { ... }', i); }
        e = close(k, i + h[0].length); if (e < 0) { throw new JV.Problem('error', "error: reached end of file while parsing: '}' expected", src.length); }
        if (names[h[1]]) { throw P('error', 'method ' + h[1] + '(Context) is already defined in class ' + (m.cls || 'this class'), i); }
        names[h[1]] = 1; helpers.push({ name: h[1], param: h[2], bs: i + h[0].length, be: e, p: i }); i = e + 1; continue; }
      if (!w) { throw new JV.Problem('limit', 'not supported in this practice editor: keep the first line of the ' + m.method + ' method as given and write inside its braces', i === first ? first : i); }
      otherRe.lastIndex = i; if (otherRe.exec(k)) { throw P('limit', 'this kind of helper method; a helper here is static void name(Context ctx) { ... }, used as ' + (m.cls || 'ClassName') + '::name', i); }
      throw new JV.Problem('limit', 'not supported in this practice editor: write nothing after the ' + m.method + ' method', i); }
    if (!w) { throw new JV.Problem('limit', 'not supported in this practice editor: keep the first line of the ' + m.method + ' method as given and write inside its braces', first); }
    w.helpers = helpers; return w; }
  function problem(x) { return { kind: x.kind, pos: x.pos || 0, msg: String(x.msg).replace(/^error: /, '').replace(/^not supported in this practice editor: /, '') }; }
  function transcript(reqs, res) { var L = [];
    reqs.forEach(function (r, k) { JV.show(r, res[k]).split('\n').forEach(function (t, i) { L.push([i === 0 ? 'rq' : /^ {2}note: /.test(t) ? 'w' : 'o', i === 0 ? t : t.replace(/^ {2}/, '')]); }); });
    return L; }
  /* Same-length rewrites over the whole editor (code only): imports, fully qualified names, HttpStatus, Map locals, singletonMap. */
  function rewrite(src) { var k = blank(src), t = src, mm, re, maps = [], singles = [];
    var im = /^(?:\s*import\s+(?:static\s+)?[A-Za-z_$][\w$]*(?:\s*\.\s*(?:[A-Za-z_$][\w$]*|\*))*\s*;)*/.exec(k)[0];
    k = fill(k, 0, im.length); t = fill(t, 0, im.length);
    re = /(^|[^\w$.])([a-z][\w$]*(?:\s*\.\s*[a-z][\w$]*)*\s*\.\s*[A-Z][\w$]*)/g;
    if ((mm = re.exec(k))) {
      throw P('limit', 'a fully qualified name such as ' + mm[2].replace(/\s+/g, '') + ' is not supported in this practice editor; import it and use its simple name', mm.index + mm[1].length); }
    re = /\bHttpStatus\s*\.\s*([A-Za-z_$][\w$]*)(\s*\()?/g;
    while ((mm = re.exec(k))) { var nm = mm[1], a = mm.index, b = a + mm[0].length - (mm[2] ? mm[2].length : 0);
      if (mm[2]) { throw P('limit', 'calls on HttpStatus such as HttpStatus.' + nm + '(...); use a constant such as HttpStatus.NOT_FOUND or the number', a); }
      if (!Object.prototype.hasOwnProperty.call(HTTP_ENUM, nm)) { throw P('error', 'cannot find symbol: variable ' + nm + ' in HttpStatus', a); }
      if (STATUS_MODELLED.indexOf(nm) < 0) { throw P('limit', 'HttpStatus.' + nm + ' (this practice server models ' + STATUS_MODELLED.join(', ') + '); write its number, ' + HTTP_ENUM[nm], a); }
      t = put(t, a, b, String(HTTP_ENUM[nm])); k = put(k, a, b, String(HTTP_ENUM[nm])); }
    re = /\bMap\s*<\s*String\s*,\s*(String|Object)\s*>(?=\s+[A-Za-z_$][\w$]*\s*=)/g;
    while ((mm = re.exec(k))) { maps.push({ p: mm.index, v: mm[1] }); t = put(t, mm.index, mm.index + mm[0].length, 'var'); k = put(k, mm.index, mm.index + mm[0].length, 'var'); }
    re = /\bCollections\s*\.\s*singletonMap(?=\s*\()/g;
    while ((mm = re.exec(k))) { singles.push(mm.index); t = put(t, mm.index, mm.index + mm[0].length, 'Map.of'); k = put(k, mm.index, mm.index + mm[0].length, 'Map.of'); }
    return { k: k, t: t, maps: maps, singles: singles }; }
  /* Top-level statements of the method body: [a, b) ranges ending after a ';' at depth 0. */
  function statements(k, bs, be) { var out = [], d = 0, a = -1, c;
    for (var j = bs; j < be; j++) { c = k.charAt(j); if (a < 0 && /\S/.test(c)) { a = j; }
      if (c === '(' || c === '{' || c === '[') { d++; } else if (c === ')' || c === '}' || c === ']') { d--; } else if (c === ';' && d === 0 && a >= 0) { out.push({ a: a, b: j + 1 }); a = -1; } }
    return out; }
  /* Run the method's body as if the app had called it inside Javalin.create; problem positions map back into the editor. */
  function send(src, app, reqs) { reqs = reqs || app.reqs;
    try { return run(src, app, reqs); } catch (x) { if (x instanceof JV.Problem) { if (x.ed !== undefined) { x.pos = x.ed; } return { problem: problem(x) }; } throw x; } }
  function run(src, app, reqs) { var R = rewrite(src), k = R.k, t = R.t, w = method(src, k, app), cfg = w.cfg, locals = {}, hands = {}, others = {}, splices = [], mm;
    statements(k, w.bs, w.be).forEach(function (s) { var ks = k.slice(s.a, s.b), ts = t.slice(s.a, s.b);
      if ((mm = new RegExp('^(?:final\\s+)?Handler\\s+' + ID + '\\s*=\\s*').exec(ks))) { var nm = mm[1];
        if (nm === cfg || locals[nm]) { throw P('error', 'variable ' + nm + ' is already defined in method ' + app.method, s.a); }
        locals[nm] = { p: s.a, kind: 'Handler' }; hands[nm] = { text: t.slice(s.a + mm[0].length, s.b - 1), o: s.a + mm[0].length };
        /* The value must read as a handler on its own, as javac checks it at the declaration. */
        var hp = 'var app = Javalin.create(c$ -> {\nc$.routes.get("/", ', hz = ');\n}).start(7070);';
        try { JV.parse(hp + hands[nm].text + hz); } catch (x) { if (!(x instanceof JV.Problem) || x.ed !== undefined) { throw x; }
          /* A missing ';' joins the next statement to the value: javac reports it at the end of the declaration's line. */
          for (var q = hands[nm].o, dd = 0; q < s.b - 1; q++) { var cq = k.charAt(q); if ('({['.indexOf(cq) >= 0) { dd++; } else if (')}]'.indexOf(cq) >= 0) { dd--; }
            else if (cq === '\n' && dd === 0) { try { JV.parse(hp + t.slice(hands[nm].o, q) + hz); } catch (y) { continue; } throw P('error', "';' expected", q); } }
          x.ed = Math.min(hands[nm].o + Math.max(0, x.pos - hp.length), s.b - 1); throw x; }
        t = fill(t, s.a, s.b); return; }
      if ((mm = new RegExp('^var\\s+' + ID + '\\s*=\\s*(' + ID + '\\s*->|\\(|[A-Za-z_$][\\w$]*\\s*::|new\\s+Handler\\b)').exec(ks))) {
        throw P('error', 'cannot infer type for local variable ' + mm[1] + ' (' + (/::/.test(mm[2]) ? 'method reference' : /new/.test(mm[2]) ? 'write Handler instead of var for a handler' : 'lambda expression') + ' needs an explicit target-type)', s.a); }
      if ((mm = new RegExp('^(?:final\\s+)?(String|int|var)\\s+' + ID + '\\s*=\\s*("(?:[^"\\\\\\n]|\\\\.)*"|\\d+)\\s*;$').exec(ts))) { var ty = mm[1], v = JSON.parse(mm[3]);
        if (mm[2] === cfg || locals[mm[2]]) { throw P('error', 'variable ' + mm[2] + ' is already defined in method ' + app.method, s.a); }
        if ((ty === 'String' && typeof v !== 'string') || (ty === 'int' && typeof v !== 'number')) { throw P('error', 'incompatible types: the value cannot be stored in a ' + ty + ' variable', s.a); }
        locals[mm[2]] = { p: s.a, kind: 'value', v: v }; t = fill(t, s.a, s.b); return; }
      /* Any other local declaration stays for JV, which reports it (a limit) before any later use of its name. */
      if ((mm = new RegExp('^(?:final\\s+)?[A-Za-z_$][\\w$.<>,\\s\\[\\]]*?\\s' + ID + '\\s*=').exec(ks))) { others[mm[1]] = 1; return; }
      /* A route's path may be a String local holding a literal (written in place, like a Handler local); any other
         expression there is valid Java this editor does not read, so it is a limit, never a compile error. */
      var rp = new RegExp('^' + cfg.replace(/\$/g, '\\$') + '\\s*\\.\\s*routes\\s*\\.\\s*(\\w+)\\s*\\(').exec(ks);
      if (rp && rp[1] !== 'exception') { var a0 = rp[0].length, q0 = a0, d0 = 0, c0;
        for (; q0 < ks.length; q0++) { c0 = ks.charAt(q0); if ('([{'.indexOf(c0) >= 0) { d0++; } else if (')]}'.indexOf(c0) >= 0) { if (!d0) { break; } d0--; } else if (c0 === ',' && !d0) { break; } }
        var arg = ks.slice(a0, q0), pv = arg.trim(), at0 = s.a + a0 + Math.max(0, arg.search(/\S/));
        if (ks.charAt(q0) === ',' && pv && !/^"[^"\n]*"$/.test(pv)) {
          if (/^[A-Za-z_$][\w$]*$/.test(pv)) {
            if (hands[pv]) { throw P('error', 'incompatible types: Handler cannot be converted to String (the first argument is the path)', at0); }
            if (others[pv]) { return; } if (!locals[pv]) { throw P('error', 'cannot find symbol: variable ' + pv, at0); }
            if (typeof locals[pv].v !== 'string') { throw P('error', 'incompatible types: int cannot be converted to String (the first argument is the path)', at0); }
            splices.push({ a: at0, b: at0 + pv.length, text: JSON.stringify(locals[pv].v), o: at0 }); }
          else { throw P('limit', 'a route path written as an expression; write the path as a string in double quotes, such as "/books", or a String local that holds one', at0); } } }
      if ((mm = new RegExp('^' + cfg.replace(/\$/g, '\\$') + '\\s*\\.\\s*routes\\s*\\.\\s*\\w+\\s*\\(\\s*(?:"[^"\\n]*"|[A-Za-z_$][\\w$]*)\\s*,\\s*' + ID + '\\s*\\)\\s*;$').exec(ks))) { var hn = mm[1], at = s.a + ks.lastIndexOf(hn);
        if (hands[hn]) { splices.push({ a: at, b: at + hn.length, text: hands[hn].text, o: hands[hn].o }); return; }
        if (others[hn]) { return; } if (locals[hn]) { throw P('error', 'incompatible types: ' + hn + ' is not a Handler', at); }
        throw P('error', 'cannot find symbol: variable ' + hn, at); } });
    /* The JV program: the fixed routes, then the body with each Handler local written in place of its name. */
    var pre = 'var app = Javalin.create(' + cfg + ' -> {\n' + (app.fixed ? app.fixed.split('CFG').join(cfg) + '\n' : ''), whole = pre, segs = [], cur = w.bs;
    function add(str, o) { segs.push({ s: whole.length, e: whole.length + str.length, o: o }); whole += str; }
    splices.sort(function (x, y) { return x.a - y.a; }).forEach(function (sp) { add(t.slice(cur, sp.a), cur); add(sp.text, sp.o); cur = sp.b; }); add(t.slice(cur, w.be), cur);
    whole += '\n}).start(7070);';
    function ed(p) { if (p < pre.length) { return w.bs; } for (var q = 0; q < segs.length; q++) { if (p >= segs[q].s && p < segs[q].e) { return segs[q].o + p - segs[q].s; } } return w.be; }
    /* World: the topic's own, plus the literal locals (as names) and the learner's helpers (as method references). */
    var world = typeof app.world === 'function' ? app.world() : app.world, wv = {}, hw = {}, key, prog;
    for (key in world) { if (Object.prototype.hasOwnProperty.call(world, key)) { wv[key] = world[key]; hw[key] = world[key]; } }
    wv.names = {}; for (key in (world.names || {})) { wv.names[key] = world.names[key]; } for (key in locals) { if (locals[key].kind === 'value') { wv.names[key] = locals[key].v; } }
    hw.objects = {}; for (key in (world.objects || {})) { if (/^[A-Z]/.test(key)) { hw.objects[key] = world.objects[key]; } }
    wv.refs = {}; for (key in (world.refs || {})) { wv.refs[key] = world.refs[key]; }
    w.helpers.forEach(function (h) {
      function text(verb, path) { var hp = 'var app = Javalin.create(c$ -> {\nc$.routes.' + verb + '(' + JSON.stringify(path) + ', ' + h.param + ' -> {'; return { pre: hp, s: hp + t.slice(h.bs, h.be) + '});\n}).start(7070);' }; }
      function hed(x, T) { if (!(x instanceof JV.Problem)) { return x; } if (x.ed === undefined) { x.ed = Math.min(h.bs + Math.max(0, x.pos - T.pre.length), h.be); } return x; }
      /* A helper sees only its own parameter and locals: the method's config, its parameters and its locals are out of scope. */
      var outer = [cfg, 'books'].concat(Object.keys(locals)), T0 = text('get', '/');
      try { JV.parse(T0.s, { check: function (r) { (r[0].h.body || []).forEach(function (st) { if (st.e) { walkE(st.e, function (x) { if (x.k === 'name' && outer.indexOf(x.v) >= 0 && x.v !== h.param) { throw new JV.Problem('error', 'error: cannot find symbol: variable ' + x.v + ' (a helper method cannot see the ' + app.method + ' method\'s variables)', x.p); } }); } }); } }); } catch (x) { throw hed(x, T0); }
      wv.refs[(app.cls || '') + '.' + h.name] = function (res) { var T = text(res.route.verb, res.route.path), hp2, r2;
        try { hp2 = JV.parse(T.s); hp2.mappers = prog.mappers; r2 = JV.makeRunner(hw)(hp2, res.route.verb.toUpperCase() + ' ' + res.req + (res.body ? ' ' + res.body : '')); } catch (x) { throw hed(x, T); }
        ['status', 'body_out', 'type', 'note', 'thrown', 'mapper'].forEach(function (f) { res[f] = r2[f]; }); }; });
    /* Java's rules for what the rewrites read: no lambda name shadows a method local, a literal local is declared before
       it is read, a typed Map local holds a map, and singletonMap takes one key and one value. */
    function walkE(e, f) { f(e); if (e.o) { walkE(e.o, f); } (e.a || []).forEach(function (x) { walkE(x, f); }); }
    function guard(routes, mappers) { var hs = routes.map(function (r) { return r.h; }).concat(mappers.map(function (m) { return m.h; }));
      hs.forEach(function (h) { [h.param, h.eparam].forEach(function (nm) { if (nm && locals[nm]) { throw P('error', 'variable ' + nm + ' is already defined in method ' + app.method, ed(h.p)); } });
        (h.body || []).forEach(function (st) { var sp = ed(st.p);
          if (st.k === 'let' && locals[st.name]) { throw P('error', 'variable ' + st.name + ' is already defined in method ' + app.method, sp); }
          if (st.k === 'let' && st.type === 'var') { R.maps.forEach(function (mp) { if (mp.p >= sp && /^(?:final\s+)?$/.test(k.slice(sp, mp.p)) && st.e.k !== 'map' && st.e.k !== 'name') {
            throw P('error', 'incompatible types: the value cannot be stored in a Map<String, ' + mp.v + '> variable', sp); } }); }
          if (st.e) { walkE(st.e, function (x) { var xp = ed(x.p);
            if (x.k === 'name' && locals[x.v] && locals[x.v].kind === 'value' && xp < locals[x.v].p) { throw P('error', 'cannot find symbol: variable ' + x.v, xp); }
            if (x.k === 'map' && R.singles.indexOf(xp) >= 0 && x.a.length !== 2) { throw P('error', 'method singletonMap in class Collections cannot be applied to given types: it takes one key and one value', xp); } }); } }); }); }
    var run1, out;
    try { prog = JV.parse(whole, { check: function (r, m) { guard(r, m); if (app.check) { app.check(r, m, app); } } }); run1 = JV.makeRunner(wv); out = reqs.map(function (r) { return run1(prog, r); }); }
    catch (x) { if (!(x instanceof JV.Problem)) { throw x; } x.pos = x.ed !== undefined ? x.ed : ed(x.pos); throw x; }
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
