/* jm-shell: javac and java commands over the module's PepJava practice interpreter, in the shape the shared engine
   reads (MJ.shell, MJ.lineCol). javac checks the whole file and reports javac's messages; java runs one class's main.
   Anything outside the practice subset comes back as a limit ("not supported here"), never as the learner's mistake. */
var MJ = (function () {
  'use strict';
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function posOfLine(src, line) { var ls = String(src).split('\n'), p = 0; for (var i = 0; i < Math.min(line - 1, ls.length); i++) { p += ls[i].length + 1; } var lead = (ls[line - 1] || '').match(/^\s*/)[0].length; return p + lead; }
  function srcLine(src, line) { return (String(src).split('\n')[line - 1] || '').replace(/\s+$/, ''); }
  var NO_MAIN = /no public static void main/;
  function publicName(src) { var m = String(src).match(/(^|\n)\s*public\s+(?:final\s+|abstract\s+)*class\s+([A-Za-z_$][\w$]*)/); return m ? { name: m[2], line: lineCol(src, m.index + m[1].length).line } : null; }
  /* A fully qualified name outside an import line (java.util.List<String> xs) is valid Java that PepJava cannot read:
     a limit, not "'.' expected" (contract §5; review r1 MRS-FQN-01, as arrays-lists-and-maps ALS-ARR-01). */
  function blank(s) { return s.replace(/[^\n]/g, ' '); }
  function qualified(src) {
    var code = String(src).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, blank).replace(/^[ \t]*import[^\n]*$/gm, blank);
    var x = /\bjava\s*\.\s*([a-z]\w*)\s*\.\s*([A-Za-z_$][\w$]*)/.exec(code);
    return x ? { line: lineCol(src, x.index).line, msg: 'A fully qualified name such as java.' + x[1] + '.' + x[2] + ' is not supported in this practice editor' } : null;
  }
  /* A generic method (static <T> String describe(T t)) is valid Java that PepJava cannot read: a limit, not
     "<identifier> expected" (review r1 MRS-OV-02). */
  function generic(src) {
    var code = String(src).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, blank);
    var x = /\b(?:public|private|protected|static|final|abstract)\s+<[^;{}()=]*>\s*[A-Za-z_$]/.exec(code);
    return x ? { line: lineCol(src, x.index).line, msg: 'A generic method (a type parameter such as <T>) is not supported in this practice editor' } : null;
  }
  /* javac rejects .length() on an array ("cannot find symbol"); PepJava calls every array method a limit, so this
     common mistake is reported as javac reports it, with the variable and its array type (review r1 MRS-TWP-03). */
  function arrayLength(src, e) {
    if (!e || e.kind !== 'limit' || !/^array methods are not supported/.test(e.message)) { return null; }
    var re = /\b([A-Za-z_$][\w$]*)\s*\.\s*length\s*\(\s*\)/g, m, ln = srcLine(src, e.line);
    while ((m = re.exec(ln))) {
      var name = m[1].replace(/\$/g, '\\$'), d = new RegExp('\\b([A-Za-z_$][\\w$]*)\\s*((?:\\[\\s*\\])+)\\s+' + name + '\\b|\\b([A-Za-z_$][\\w$]*)\\s+' + name + '\\s*((?:\\[\\s*\\])+)').exec(src);
      if (d) { var type = (d[1] || d[3]) + (d[2] || d[4]).replace(/\s+/g, ''); return { line: e.line, kind: 'error', message: 'cannot find symbol', arrLen: { name: m[1], type: type }, extra: ['symbol:   method length()', 'location: variable ' + m[1] + ' of type ' + type] }; }
    }
    return null;
  }
  function javac(file, fs) {
    var src = fs.files[file], lines = [];
    if (src == null) { lines.push(['e', 'error: file not found: ' + file]); lines.push(['e', 'Usage: javac <options> <source files>']); return { missing: true, compiled: false, lines: lines, compile: { ok: false, diags: [] } }; }
    var fq = qualified(src) || generic(src);
    if (fq) { var fp = posOfLine(src, fq.line); lines.push(['w', file + ':' + fq.line + ': ' + fq.msg]); return { compiled: false, limit: { pos: fp, msg: fq.msg }, lines: lines, compile: { ok: false, diags: [], limit: { pos: fp, msg: fq.msg } } }; }
    var c = PepJava.compile(src, {}), errs = (c.errors || []).filter(function (e) { return !(e.kind === 'limit' && NO_MAIN.test(e.message)); }).map(function (e) { return arrayLength(src, e) || e; });
    var pub = publicName(src), want = file.replace(/\.java$/, '');
    if (pub && pub.name !== want && !errs.some(function (e) { return e.kind === 'error'; })) {
      errs = [{ line: pub.line, kind: 'error', message: 'class ' + pub.name + ' is public, should be declared in a file named ' + pub.name + '.java' }];
    }
    var lim = errs.filter(function (e) { return e.kind === 'limit'; })[0];
    if (lim && !errs.some(function (e) { return e.kind === 'error'; })) {
      var lp = posOfLine(src, lim.line);
      lines.push(['w', file + ':' + lim.line + ': ' + (/not supported/.test(lim.message) ? lim.message : 'not supported in this practice editor: ' + lim.message)]);
      return { compiled: false, limit: { pos: lp, msg: lim.message }, lines: lines, compile: { ok: false, diags: [], limit: { pos: lp, msg: lim.message }, unit: c.unit } };
    }
    var hard = errs.filter(function (e) { return e.kind === 'error'; });
    /* After a duplicate method javac keeps only the first declaration, so its calls are never ambiguous: drop those follow-ons.
       A call that fits no declaration stays; with one declaration left javac words it "cannot be applied to given types;". */
    if (hard.some(function (e) { return /is already defined in/.test(e.message); })) {
      hard = hard.filter(function (e) { return !/^reference to \S+ is ambiguous/.test(e.message); }).map(function (e) {
        var m = /^no suitable method found for (\w+)\(/.exec(e.message), own = [];
        if (!m || !c.unit) { return e; }
        c.unit.classes.forEach(function (k) { (k.methods || []).forEach(function (d) { if (d.name !== m[1]) { return; }
          var sig = k.name + '.' + (d.params || []).map(function (p) { return p.type; }).join(','); if (own.indexOf(sig) < 0) { own.push(sig); } }); });
        return own.length === 1 ? { line: e.line, kind: e.kind, message: 'method ' + m[1] + ' in class ' + own[0].split('.')[0] + ' cannot be applied to given types;' } : e;
      });
    }
    /* A JDK class outside the practice subset shows up as "cannot find symbol"; javac would find it, so report a limit.
       Object joined the list for review r1 MRS-OV-01 (a describe(Object) overload is valid Java), CharSequence for r5
       FUS-OV-01 (a describe(CharSequence) overload). */
    var JDK = /^(Object|CharSequence|StringBuilder|StringBuffer|Arrays|ArrayList|LinkedList|List|HashMap|TreeMap|Map|HashSet|Set|Scanner|Collections|Objects|Optional|Random|LocalDate|Character|Integer|Long|Double|Boolean|java)$/;
    var sym = hard[0] && /^cannot find symbol/.test(hard[0].message) ? String((hard[0].extra || []).join(' ')).match(/symbol:\s+(?:class|variable)\s+(\w+)/) : null;
    var jdk = sym && JDK.test(sym[1]) ? [sym[0], sym[1] === 'java' ? 'A fully qualified JDK name' : sym[1]] : null;
    if (jdk) { var jp = posOfLine(src, hard[0].line), jm = jdk[1] + " is not supported in this practice editor"; lines.push(['w', file + ':' + hard[0].line + ': ' + jm]); return { compiled: false, limit: { pos: jp, msg: jm }, lines: lines, compile: { ok: false, diags: [], limit: { pos: jp, msg: jm }, unit: c.unit } }; }
    if (hard.length) {
      var diags = hard.map(function (e) { var x = { pos: posOfLine(src, e.line), line: e.line, msg: e.message }; if (e.arrLen) { x.arrLen = e.arrLen; x.extra = e.extra; } return x; });
      diags.forEach(function (x) { lines.push(['e', file + ':' + x.line + ': error: ' + x.msg]); lines.push(['e', srcLine(src, x.line)]); if (x.arrLen) { x.extra.forEach(function (l) { lines.push(['e', '  ' + l]); }); } });
      /* A parse error stops the practice compiler early, so it cannot know javac's full count. */
      var partial = !c.unit;
      if (!partial) { lines.push(['e', diags.length + ' error' + (diags.length > 1 ? 's' : '')]); }
      return { compiled: false, lines: lines, compile: { ok: false, diags: diags, parse: partial, partial: partial, unit: c.unit } };
    }
    fs.classes = {}; (c.unit.classes || []).forEach(function (k) { fs.classes[k.name] = { src: src, file: file }; });
    fs.last = { src: src, file: file };
    return { compiled: true, lines: [], compile: { ok: true, diags: [], unit: c.unit, checker: c.checker } };
  }
  function java(cls, fs, opts) {
    var lines = [], k = fs.classes && fs.classes[cls];
    if (!k) { lines.push(['e', 'Error: Could not find or load main class ' + cls]); lines.push(['e', 'Caused by: java.lang.ClassNotFoundException: ' + cls]); return { missing: true, ran: false, lines: lines, out: '' }; }
    var c = PepJava.compile(k.src, {});
    var hasMain = c.unit && c.unit.classes.some(function (u) { return u.name === cls && u.methods.some(function (m) { return m.name === 'main' && m.isStatic !== false; }); });
    if (!hasMain || !c.mainClass || c.mainClass.name && c.mainClass.name !== cls && typeof c.mainClass === 'object') {
      if (!hasMain) { lines.push(['e', 'Error: Main method not found in class ' + cls + ', please define the main method as:']); lines.push(['e', '   public static void main(String[] args)']); return { ran: false, launch: { nomain: true }, lines: lines, out: '' }; }
    }
    var r = PepJava.run(k.src, opts && opts.run || { maxDepth: 1000 });
    if (!r.compiled) { var e0 = r.errors[0] || { message: 'that code', line: 1 }; return { ran: false, limit: { pos: posOfLine(k.src, e0.line), msg: e0.message }, lines: [['w', 'not supported in this practice editor: ' + e0.message]], out: '' }; }
    var all = r.out || '', out = all, err = '';
    if (r.exception) { var at = all.lastIndexOf('Exception in thread "main"'); if (at >= 0) { out = all.slice(0, at); err = all.slice(at); } }
    out.replace(/\n$/, '').split('\n').forEach(function (l, i, a) { if (out !== '' || a.length > 1) { lines.push(['o', l]); } });
    if (out === '') { lines = []; }
    if (err) { err.replace(/\n$/, '').split('\n').forEach(function (l) { lines.push(['e', l]); }); }
    if (r.stopped) { lines.push(['w', 'Stopped: ' + r.stopped]); }
    return { ran: !r.exception && !r.stopped, thrown: r.exception ? { cls: r.exception, msg: r.message, line: r.line } : null, stopped: r.stopped || null, out: out, err: err, res: r, lines: lines };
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
  return { shell: shell, lineCol: lineCol };
})();
