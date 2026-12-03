(() => {
  'use strict';
  // Path anatomy (DESIGN.md): moves each lesson-path row into the current activity's before- or after-slot,
  // moves the activity navigation group to the foot of the current workspace, and shows status words.
  // It reads the page's own state attributes and never changes attempts, completion or progress.
  var lesson = document.getElementById('lesson');
  var home = document.querySelector('[data-pep-path-home]');
  if (!lesson || !home) return;
  var rows = Array.prototype.slice.call(home.querySelectorAll('[data-pep-path-row]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[data-pep-activity]'));
  var nav = document.querySelector('[data-pep-activity-nav]');
  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function done(i) { return sections[i].getAttribute('data-pep-completed') === 'true'; }
  function sync() {
    var current = Number(lesson.getAttribute('data-pep-current-activity')) || 1;
    var unlocked = Number(lesson.getAttribute('data-pep-unlocked-through')) || 1;
    var section = sections[current - 1];
    if (!section) return;
    var before = section.querySelector('[data-pep-path-slot="before"]');
    var after = section.querySelector('[data-pep-path-slot="after"]');
    var wantBefore = rows.slice(0, current), wantAfter = rows.slice(current);
    function same(list, want) { return list.children.length === want.length && want.every(function (r, k) { return list.children[k] === r; }); }
    if (!same(before, wantBefore)) wantBefore.forEach(function (r) { before.appendChild(r); });
    if (!same(after, wantAfter)) wantAfter.forEach(function (r) { after.appendChild(r); });
    rows.forEach(function (row, i) {
      var n = i + 1;
      var status = row.querySelector('[data-pep-path-status]');
      var word = done(i) ? 'Done' : n > unlocked ? 'Locked' : 'Open';
      if (status.textContent !== word) status.textContent = word;
      row.classList.toggle('is-current', n === current);
      row.classList.toggle('is-done', done(i));
      row.classList.toggle('is-locked', n > unlocked);
    });
    home.hidden = true;
    var slot = section.querySelector('[data-pep-actions-slot]');
    if (nav && slot && nav.parentNode !== slot) slot.appendChild(nav);
    sections.forEach(function (sec, i) {
      var tag = sec.querySelector('[data-pep-checks-status]');
      if (!tag) return;
      var isDone = done(i);
      if (tag.getAttribute('data-state') === String(isDone)) return;
      tag.setAttribute('data-state', String(isDone));
      tag.classList.toggle('is-done', isDone);
      tag.innerHTML = isDone ? CHECK + 'Done' : 'In progress';
    });
  }
  new MutationObserver(sync).observe(lesson, { attributes: true, subtree: true, attributeFilter: ['data-pep-current-activity', 'data-pep-unlocked-through', 'data-pep-completed'] });
  sync();
})();
