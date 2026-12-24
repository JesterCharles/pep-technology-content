/* jc-shell: the classes-and-objects adapter between the module's own runner and the shared page engine.
   The runner is main's Java structure reader (jsr.js, byte-for-byte from pep-classes-objects-engine v3): it parses a
   file into classes, fields, constructors and methods and reports a shape it cannot read as "not supported". It does
   not compile or run Java, so this adapter gives the engine a Check, never a javac/java run:
     MJ.check(file, src)  -> {model, problem:{kind:'error'|'limit', msg, pos, line}, empty, lines:[[cls,text]]}
     MJ.lineCol(src,pos), MJ.plain(msg)  (main's plain-language lines for the reader's messages)
     MJ.grade(x)          runs the topic's main-style checks [{goal,label,fail,test(m,J)}] and ticks x.g per goal
   and two activity widgets ported from main's engine (H.lanes and H.mcq), hosted by the engine's init/render/apply
   hooks: MJ.lanes(n, cfg) and MJ.mcq(n, cfg). Confidence ratings are left out (context-first flow). */
var MJ = (function () {
  'use strict';
  var d = document;
  function lineCol(src, pos) { var before = String(src).slice(0, Math.max(0, pos || 0)).split('\n'); return { line: before.length, col: before[before.length - 1].length + 1 }; }
  function srcLine(src, line) { return (String(src).split('\n')[line - 1] || '').replace(/\s+$/, ''); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* main's md(): `code` and **bold**, everything else escaped */
  function md(s) { return String(s).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map(function (p) { return /^`[^`]+`$/.test(p) ? '<code>' + esc(p.slice(1, -1)) + '</code>' : /^\*\*[^*]+\*\*$/.test(p) ? '<strong>' + esc(p.slice(2, -2)) + '</strong>' : esc(p); }).join(''); }
  var LIM = /^not supported in this practice editor: /;
  /* the reader's own limit text, without its prefix ("a interface" is the reader's article slip, corrected here) */
  function limitOf(pr) { return { pos: pr.pos || 0, msg: String(pr.msg).replace(LIM, '').replace(/\.$/, '').replace(/^a ([aeiou])/, 'an $1') }; }
  /* What the reader found, in declaration order: the Structure panel's text */
  function sig(x) { return (x.mods.length ? x.mods.join(' ') + ' ' : ''); }
  function params(ps) { return '(' + ps.map(function (p) { return p.type + ' ' + p.name; }).join(', ') + ')'; }
  function outline(m) {
    var L = [];
    m.types.forEach(function (t) {
      L.push(['o', sig(t) + t.kind + ' ' + t.name]);
      if (t.constants.length) { L.push(['o', '  constants: ' + t.constants.map(function (c) { return c.name; }).join(', ')]); }
      var mem = [];
      t.fields.forEach(function (f) { mem.push([f.pos, '  field  ' + sig(f) + f.type + ' ' + f.name]); });
      t.ctors.forEach(function (c) { mem.push([c.pos, '  constructor  ' + sig(c) + t.name + params(c.params)]); });
      t.methods.forEach(function (x) { mem.push([x.pos, '  method  ' + sig(x) + x.type + ' ' + x.name + params(x.params)]); });
      mem.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (r) { L.push(['o', r[1]]); });
    });
    return L;
  }
  function check(file, src) {
    var lines = [];
    if (!String(src).trim()) { return { empty: true, lines: [['w', file + ' is empty: there is nothing to read.']] }; }
    var m = null, pr = null;
    try { m = parseJava(src); } catch (e) { if (!(e instanceof Problem)) { throw e; } pr = e; }
    /* javac's file-name rule for a public class, which the reader itself checks only between two public classes */
    if (m) { var want = file.replace(/\.java$/, ''); m.types.forEach(function (t) { if (!pr && t.mods.indexOf('public') >= 0 && t.name !== want) { pr = new Problem('error', 'error: class ' + t.name + ' is public, should be declared in a file named ' + t.name + '.java', t.pos); } }); }
    if (pr) {
      var line = lineCol(src, pr.pos).line;
      if (pr.kind === 'limit') { var lm = limitOf(pr); lines.push(['w', file + ':' + line + ': not supported in this practice checker: ' + lm.msg]); return { problem: { kind: 'limit', msg: lm.msg, pos: lm.pos, line: line }, lines: lines }; }
      var msg = String(pr.msg).replace(/^error: /, '');
      lines.push(['e', file + ':' + line + ': error: ' + msg]); lines.push(['e', srcLine(src, line)]); lines.push(['e', '1 error']);
      return { problem: { kind: 'error', msg: msg, pos: pr.pos, line: line }, lines: lines };
    }
    return { model: m, lines: [['o', 'Read ' + file + ': '+ m.types.length + (m.types.length === 1 ? ' type' : ' types') + ' read']].concat(outline(m)) };
  }
  /* main's plain(): one plain-language line for each reader message (the Problems list shows the line number) */
  function plain(m) {
    var C = function (s) { return '<code>' + esc(s) + '</code>'; };
    if (/^';' expected/.test(m)) { return 'Add a semicolon (' + C(';') + ') at the end of this line.'; }
    if (/reached end of file/.test(m)) { return 'Every ' + C('{') + ' needs a matching ' + C('}') + ': add the missing ' + C('}') + ' where its block ends.'; }
    if (m.indexOf("',', '}', or ';' expected") === 0) { return 'The list of constants ends with a semicolon (' + C(';') + ').'; }
    if (m.indexOf("')' expected") === 0) { return 'Every ' + C('(') + ' needs a matching ' + C(')') + ': check the brackets on this line.'; }
    if (/has no matching/.test(m)) { return 'Remove the extra ' + C(')') + ', or add the ' + C('(') + ' it closes.'; }
    if (/<identifier> expected/.test(m)) { return 'Java expected a name here: check the spelling of the words on this line.'; }
    if (/repeated modifier|illegal combination of modifiers/.test(m)) { return 'Keep at most one access modifier (' + C('public') + ', ' + C('protected') + ' or ' + C('private') + ') on this line.'; }
    if (/not allowed here/.test(m)) { return 'Remove that modifier from the class line.'; }
    if (/should be declared in a file named/.test(m)) { return 'A ' + C('public') + ' class needs the same name as its file; otherwise remove ' + C('public') + '.'; }
    if (/class, interface, enum, or record expected/.test(m)) { return 'This line is outside every class; check the braces above it.'; }
    if (/return type required/.test(m)) { return 'Write the return type (such as ' + C('void') + ' or ' + C('int') + ') before the method name, or use the exact class name for a constructor.'; }
    if (/the editor is empty/.test(m)) { return ''; }
    return '';
  }
  /* The topic's checks, in main's form: test(m, J) returns true, a reason (string), false, or J.limit(...).
     A goal ticks when all its checks pass; the feedback is the first unmet check's reason; a limit wins. */
  function grade(x) {
    var cfg = x.cfg, g = x.g;
    if (x.stage !== 'read') { return null; }
    var lim = null, res = cfg.checks.map(function (c) { var r; try { r = c.test(x.m, J); } catch (e) { r = false; } if (r instanceof Problem && !lim) { lim = r; } return { c: c, ok: r === true, why: typeof r === 'string' ? r : c.fail }; });
    if (lim) { return { limit: limitOf(lim) }; }
    cfg.goals.forEach(function (id) { g[id] = res.every(function (r) { return r.c.goal !== id || r.ok; }) ? 1 : 0; });
    var miss = res.filter(function (r) { return !r.ok; })[0];
    return miss ? md(miss.why) : md(cfg.done);
  }

  /* ---- Lane sort (main's H.lanes): one scenario at a time, a button per lane; a wrong lane is marked "not this one"
     and the scenario stays until its lane is pressed. A lane's checklist goal ticks when every scenario of that lane
     went in on the first try; the activity completes when every lane's goal ticks in one round. A round with a miss
     ends with Sort again (a new seeded order) instead of a lock. */
  function lanes(n, cfg) {
    var round = -1, S = null;
    function laneName(id) { for (var i = 0; i < cfg.lanes.length; i++) { if (cfg.lanes[i].id === id) { return cfg.lanes[i].label; } } return id; }
    /* main's seeded order: FNV-1a over the activity's own scenarios, the round and a retry counter, then mulberry32 */
    function seed(r, k) { var s = n + '|' + r + '|' + k + '|' + cfg.items.map(function (it) { return it.n; }).join('|'), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
    function rand(a) { return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), a | 1); t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function fair(o) { var run = 1, alt = true; for (var i = 1; i < o.length; i++) { if (cfg.items[o[i]].lane === cfg.items[o[i - 1]].lane) { alt = false; if (++run > 3) { return false; } } else { run = 1; } } return o.length < 3 || !alt; }
    function order(r) { var first = null; for (var k = 0; k < 64; k++) { var rr = rand(seed(r, k)), c = cfg.items.map(function (_, i) { return i; }); for (var i = c.length - 1; i > 0; i--) { var j = Math.floor(rr() * (i + 1)), t = c[i]; c[i] = c[j]; c[j] = t; } if (!first) { first = c; } if (fair(c)) { return c; } } return first; }
    function fresh() { round++; S = { order: order(round), idx: 0, tries: {}, placed: {}, last: -1, wrong: {} }; return S; }
    function cur() { return S.order[S.idx]; }
    function goals(g) { cfg.lanes.forEach(function (ln) { g[ln.id] = cfg.items.every(function (it, i) { return it.lane !== ln.id || (S.placed[i] === ln.id && !S.tries[i]); }) ? 1 : 0; }); }
    function el(tag, cls, html) { var e = d.createElement(tag); if (cls) { e.className = cls; } if (html != null) { e.innerHTML = html; } return e; }
    function render(x) {
      if (!S) { return; }
      var btns = d.getElementById('ln-btns-' + n), box = d.getElementById('lanes-' + n), nameEl = d.getElementById('ln-name-' + n), countEl = d.getElementById('ln-count-' + n);
      if (!btns) { return; }
      var all = S.idx >= cfg.items.length, done = !x.left().length;
      if (!btns.children.length) {
        cfg.lanes.forEach(function (ln) { var b = el('button', 'pep-btn', esc(ln.label)); b.type = 'button'; b.id = 'apply-' + n + '-' + ln.id; b.setAttribute('aria-describedby', 'ln-legend-' + n); btns.appendChild(b); });
        var ag = el('button', 'pep-btn primary', 'Sort again'); ag.type = 'button'; ag.id = 'apply-' + n + '-again'; btns.appendChild(ag);
      }
      cfg.lanes.forEach(function (ln) { var b = d.getElementById('apply-' + n + '-' + ln.id), w = !!S.wrong[ln.id];
        b.hidden = all; b.disabled = all; b.classList.toggle('is-wrong', w);
        if (w) { b.setAttribute('aria-disabled', 'true'); } else { b.removeAttribute('aria-disabled'); }
        var mk = b.querySelector('.not-this'); if (w && !mk) { b.appendChild(el('span', 'not-this', '<span aria-hidden="true">✗</span> not this one')); } else if (!w && mk) { mk.remove(); } });
      var again = d.getElementById('apply-' + n + '-again'); again.hidden = !(all && !done); again.disabled = !(all && !done);
      box.textContent = ''; var cnt = 0;
      cfg.lanes.forEach(function (ln) { var dv = el('div', 'lane'), h = el('p', 'lk', esc(ln.label)), u = el('ul', 'cards'); h.id = 'ln-' + n + '-' + ln.id; u.setAttribute('aria-labelledby', h.id); dv.appendChild(h); dv.appendChild(u); box.appendChild(dv);
        S.order.forEach(function (i) { if (S.placed[i] !== ln.id) { return; } cnt++; var it = cfg.items[i], miss = S.tries[i] > 0, li = el('li', miss ? 'missed' : (i === S.last ? 'just' : ''), md(it.n));
          if (miss) { li.appendChild(el('span', 'tag', 'missed on the first try')); } else if (i === S.last) { li.appendChild(el('span', 'tag ok-t', '<span aria-hidden="true">✓</span> correct')); }
          u.appendChild(li); }); });
      var it = cfg.items[cur()]; nameEl.innerHTML = it ? md(it.n) : (done ? 'All sorted.' : 'All sorted. Press Sort again for a new round.');
      var card = nameEl.closest('.pep-scenario'); if (card && it && card.getAttribute('data-shown') !== round + ':' + cur()) { card.setAttribute('data-shown', round + ':' + cur()); card.classList.remove('is-new'); void card.offsetWidth; card.classList.add('is-new'); }
      countEl.textContent = cnt + ' of ' + cfg.items.length + ' sorted';
    }
    function apply(x) {
      var key = x.key;
      if (key === 'again') { fresh(); goals(x.g); x.ok = true; return 'A new round: the same scenarios in a new order.'; }
      var i = cur(), it = cfg.items[i];
      if (!it || S.wrong[key]) { x.ok = true; return S.msg || ''; }
      S.last = -1;
      var msg;
      if (key === it.lane) {
        var first = !S.tries[i]; S.placed[i] = key; if (first) { S.last = i; } S.idx++; S.wrong = {}; x.ok = true;
        msg = first ? '<strong>Correct: ' + esc(laneName(key)) + '.</strong> ' + md(it.ok) : '<strong>Placed in ' + esc(laneName(key)) + '.</strong> ' + md(it.ok) + ' It missed on the first try, so this round cannot complete the activity; keep going for practice.';
        goals(x.g);
        if (S.idx >= cfg.items.length) {
          var missed = S.order.filter(function (k) { return S.tries[k] > 0; }).length, total = cfg.items.length;
          msg += missed ? '</p><p>All sorted. ' + (total - missed) + ' of ' + total + ' scenarios went in on the first try. The activity is done when every scenario goes in on the first try: press <strong>Sort again</strong> for a new round in a new order.' : '</p><p><strong>All sorted, every scenario on the first try.</strong> ' + md(cfg.done);
        }
      } else {
        S.tries[i] = (S.tries[i] || 0) + 1; S.wrong[key] = 1; x.ok = false; goals(x.g);
        var left = cfg.lanes.filter(function (ln) { return !S.wrong[ln.id]; });
        msg = '<strong>Not this one (“' + esc(laneName(key)) + '”).</strong> ' + md(it.w[key]) + ' ' + (left.length === 1 ? 'The answer is <strong>' + esc(laneName(it.lane)) + '</strong>: press it to place this scenario and go on.' : 'Try another button for this scenario.');
      }
      S.msg = msg; return msg;
    }
    return { items: cfg.items, goals: cfg.lanes.map(function (ln) { return ln.id; }), init: function () { fresh(); return S; }, render: render, apply: apply };
  }

  /* ---- Multiple choice (main's H.mcq): a wrong first answer brings one retry on new code; a second miss shows the
     answer and locks; it sets x.settled, so the engine settles the activity as done without credit (completed, missed,
     Continue open, checklist line To do). Restart activity reopens it; a right answer then completes it with credit. */
  function mcq(n, cfg) {
    var S = null;
    function $(id) { return d.getElementById(id); }
    function grp() { return 'a-' + n + '-' + (S.att + 1); }
    function badges(l, arr) { var w = l.querySelector('.why'); if (!w) { w = d.createElement('span'); w.className = 'why'; w.innerHTML = '<span class="badges"></span>'; l.appendChild(w); } var b = w.querySelector('.badges'); arr.forEach(function (a) { var s = d.createElement('span'); s.className = 'badge ' + a[1]; s.textContent = a[0]; b.appendChild(s); }); }
    function optHtml(i) { var sp = i.closest('label').querySelector('.ot'); return sp ? sp.innerHTML : esc(i.value); }
    function radios(g) { return Array.prototype.slice.call(d.querySelectorAll('input[name="' + g + '"]')); }
    function init() {
      S = { att: 0, locked: false };
      var sec = $('activity-' + n); if (!sec) { return S; }
      Array.prototype.slice.call(sec.querySelectorAll('.opt')).forEach(function (o) { o.classList.remove('right', 'wrong'); var w = o.querySelector('.why'); if (w) { w.remove(); } });
      [1, 2].forEach(function (k) { var q = $('q-' + n + '-' + k), g = $('g-' + n + '-' + k); if (q) { q.hidden = k !== 1; } if (g) { g.hidden = k !== 1; } });
      return S;
    }
    function render() { var b = $('apply-' + n); if (b && S) { b.disabled = S.locked; } }
    function apply(x) {
      var r = S.att === 0 ? cfg.r1 : cfg.r2, g = grp(), c = d.querySelector('input[name="' + g + '"]:checked');
      if (S.locked) { x.ok = true; return S.msg; }
      if (!c) { x.ok = true; return 'Choose an answer first.'; }
      var ok = c.value === r.ok, ins = radios(g);
      var list = '</p><ul>' + ins.map(function (i) { return '<li><span class="on">' + optHtml(i) + '</span>' + (i === c ? ' (your answer)' : '') + ': ' + md(r.expl[i.value]) + '</li>'; }).join('') + '</ul><p>';
      ins.forEach(function (i) { i.disabled = true; });
      var l = c.closest('label'); l.classList.add(ok ? 'right' : 'wrong'); badges(l, [['Your answer', 'me'], ok ? ['✓ Correct', 'ok'] : ['✗ Not this one', 'no']]);
      var msg;
      if (ok) { x.g.answer = 1; x.ok = true; msg = '<strong>' + (S.att === 0 ? 'Correct.' : 'Correct on your second try.') + '</strong>' + list; }
      else if (S.att === 0) {
        S.att = 1; x.ok = false; $('g-' + n + '-1').hidden = true; $('g-' + n + '-2').hidden = false; $('q-' + n + '-1').hidden = true; $('q-' + n + '-2').hidden = false;
        msg = '<strong>Not yet.</strong> ' + md(r.mis[c.value]) + ' Now answer the new question above: same idea, different code.</p><p><strong>About the first question, which you just answered:</strong>' + list;
      } else {
        S.locked = true; x.ok = false; x.settled = true;
        ins.forEach(function (i) { if (i.value === r.ok) { i.closest('label').classList.add('right'); badges(i.closest('label'), [['✓ Correct answer', 'ok']]); } });
        msg = '<strong>Not this time.</strong> ' + md(r.mis[c.value]) + '</p><p><strong>The answer:</strong> ' + md(r.answer) + list;
      }
      S.msg = msg; render(); return msg;
    }
    return { goals: ['answer'], init: init, render: render, apply: apply };
  }

  return { check: check, lineCol: lineCol, plain: plain, grade: grade, md: md, lanes: lanes, mcq: mcq };
})();
