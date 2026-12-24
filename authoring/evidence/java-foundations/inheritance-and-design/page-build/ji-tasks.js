/* ji-tasks: the two hand-built task kinds every inheritance-and-design page carried on main, ported to the shared engine as
   TOPIC.code[n] entries (no editor). Both settle themselves (cfg.settles), as main's did:
   JT.mcq(n, spec)   a multiple-choice question with one retry, then the answer is revealed and the activity locks.
                     spec = {goal, qs:[{name, ok, why:{value: HTML}, retry: HTML}, ...], reveal: HTML}. With two qs the retry is
                     main's second representation (its box id is 'q2-'+n, hidden until the first miss); with one, the retry
                     asks the same question again. The Check button is #apply-n.
   JT.lanes(n, spec) main's lane sort: one item at a time, one button per lane (data-pep-act="n" data-lane="<id>"); each item
                     gets one retry, then its lane is revealed; any reveal settles the activity without credit.
                     spec = {goal, lanes:[{id, label}], items:[{n: HTML, lane, ok: HTML, w:{lane: HTML}}], done: HTML}.
                     The page holds #ln-item-n (the current item), #ln-count-n and #ln-board-n (the lanes so far). */
var JT = (function () {
  'use strict';
  var d = document;
  function $(id) { return d.getElementById(id); }
  function qa(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function label(n, name, v) { var i = qa('#activity-' + n + ' input[name="' + name + '"][value="' + v + '"]')[0]; return i ? i.closest('label') : null; }
  function mark(n, name, v, cls) { var l = label(n, name, v); if (l) { l.classList.add(cls); } }
  function optHtml(n, name, v) { var l = label(n, name, v), sp = l && l.querySelector('.ot'); return sp ? sp.innerHTML : v; }
  function mcq(n, spec) {
    var two = spec.qs.length > 1;
    return { goals: [spec.goal], settles: true,
      init: function () {
        qa('#activity-' + n + ' .opt').forEach(function (l) { l.classList.remove('right', 'wrong'); });
        qa('#activity-' + n + ' input[type=radio]').forEach(function (i) { i.checked = false; });
        if (two) { var b = $('q2-' + n), a = $('q1-' + n); if (b) { b.hidden = true; } if (a) { a.hidden = false; } }
        return { step: 0, off: {} };
      },
      apply: function (x) {
        var st = x.E.st, q = spec.qs[two ? st.step : 0], ch = x.val(q.name);
        if (!ch) { return 'Choose an answer first, then press Check.'; }
        if (ch === q.ok) { x.g[spec.goal] = 1; mark(n, q.name, ch, 'right'); return '<span class="verdict ok">Right.</span> ' + q.why[ch]; }
        mark(n, q.name, ch, 'wrong');
        if (st.step === 0) {
          st.step = 1;
          if (two) { $('q1-' + n).hidden = true; $('q2-' + n).hidden = false; var h = $('q2-' + n).querySelector('[tabindex]'); if (h) { h.focus(); } }
          else { var i = qa('#activity-' + n + ' input[name="' + q.name + '"][value="' + ch + '"]')[0]; if (i) { i.checked = false; i.disabled = true; } }
          return '<span class="verdict no">Not quite.</span> ' + q.why[ch] + ' ' + (two ? spec.qs[1].retry : q.retry);
        }
        mark(n, q.name, q.ok, 'right'); x.settle();
        return '<span class="verdict no">Not this one.</span> ' + q.why[ch] + ' <strong>Answer:</strong> ' + optHtml(n, q.name, q.ok) + '. ' + spec.reveal;
      } };
  }
  function lanes(n, spec) {
    function name(id) { for (var i = 0; i < spec.lanes.length; i++) { if (spec.lanes[i].id === id) { return spec.lanes[i].label; } } return id; }
    function draw(st) {
      var it = spec.items[st.idx], cur = $('ln-item-' + n), board = $('ln-board-' + n), cnt = 0;
      if (!cur || !board) { return; }
      cur.innerHTML = it ? it.n : 'All sorted';
      var html = '';
      spec.lanes.forEach(function (ln) {
        var li = '';
        spec.items.forEach(function (x, i) { if (st.placed[i] === ln.id) { cnt++; li += '<li' + (st.revealed[i] ? ' class="revealed"' : '') + '>' + x.n + (st.revealed[i] ? ' <span class="tag">shown after two tries</span>' : '') + '</li>'; } });
        html += '<div class="lane"><p class="lk">' + ln.label + '</p><ul class="cards">' + (li || '<li class="empty">None yet</li>') + '</ul></div>';
      });
      board.innerHTML = html; $('ln-count-' + n).textContent = cnt + ' of ' + spec.items.length + ' sorted';
    }
    return { goals: [spec.goal], settles: true,
      init: function () { return { idx: 0, tries: {}, placed: {}, revealed: {} }; },
      render: function (x) { if (x.E.st) { draw(x.E.st); } },
      apply: function (x) {
        var st = x.E.st, i = st.idx, it = spec.items[i], lane = x.btn && x.btn.getAttribute('data-lane'), msg;
        if (!it || !lane) { return ''; }
        if (lane === it.lane) { st.placed[i] = lane; st.idx++; msg = '<span class="verdict ok">Yes: ' + name(lane) + '.</span> ' + it.ok; }
        else {
          st.tries[i] = (st.tries[i] || 0) + 1;
          if (st.tries[i] < 2) { draw(st); return '<span class="verdict no">Not this one: ' + name(lane) + '.</span> ' + it.w[lane] + ' Try another button for the same item.'; }
          st.placed[i] = it.lane; st.revealed[i] = true; st.idx++;
          msg = '<span class="verdict no">Shown after two tries: ' + name(it.lane) + '.</span> ' + it.w[lane] + ' ' + it.ok;
        }
        draw(st);
        if (st.idx >= spec.items.length) {
          var rev = Object.keys(st.revealed).length;
          if (rev) { x.settle(); return msg + ' <strong>All sorted.</strong> ' + rev + (rev > 1 ? ' items were' : ' item was') + ' shown after two tries, so this activity is done without credit. ' + spec.done; }
          x.g[spec.goal] = 1; return msg + ' <strong>All sorted.</strong> ' + spec.done;
        }
        return msg;
      } };
  }
  return { mcq: mcq, lanes: lanes };
})();
