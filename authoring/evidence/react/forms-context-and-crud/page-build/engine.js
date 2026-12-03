(() => {
  document.documentElement.classList.add('is-enhanced');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lesson = $('#lesson');
  const activities = $$('[data-pep-activity]');
  const timeline = $$('[data-pep-activity-link]');
  const previous = $('[data-pep-previous]');
  const next = $('[data-pep-next]');
  const total = activities.length;
  const MIN = lesson.dataset.pepRequiredMinutes;
  const defs = window.PEP_ACTIVITIES;
  const isContext = (n) => activities[n - 1].dataset.pepActivityKind === 'context';
  const fresh = (n) => ({ attempts: 0, settled: false, completed: false, credit: 0, grade: 0, canContinue: isContext(n), missed: false });
  let current = 1;
  let unlocked = 1;
  let pageDone = false;
  let guessed = false;
  const state = activities.map((_, i) => fresh(i + 1));
  const mounted = [];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (n, kind, html) => {
    const box = activities[n - 1].querySelector('[data-pep-feedback]');
    box.innerHTML = html ? `<div class="pep-callout pep-callout--${kind}">${html}</div>` : '';
  };
  const reflect = (n) => {
    const a = activities[n - 1], v = state[n - 1];
    a.dataset.pepAttempts = String(v.attempts); a.dataset.pepSettled = String(v.settled);
    a.dataset.pepCompleted = String(v.completed); a.dataset.pepCredit = String(v.credit);
    a.dataset.pepGrade = String(v.grade); a.dataset.pepContinue = String(v.canContinue);
  };
  /* The task checklist ticks from the latest run or playground state; a tick is progress, never the verdict. */
  const goals = (n, g) => $$('.goals li[data-goal]', activities[n - 1]).forEach((li) => {
    const on = Boolean(g && g[li.dataset.goal]); li.classList.toggle('done', on);
    const w = on ? 'Done' : 'To do'; const st = li.querySelector('.st'); if (st.textContent !== w) st.textContent = w;
  });
  const guessPick = () => $('input[name="predict"]:checked');
  const guessPending = () => isContext(current) && !guessed && Boolean(guessPick());
  const syncNext = () => { const check = guessPending(); const want = check ? 'Check' : 'Continue'; if (next.textContent !== want) next.textContent = want; next.dataset.pepNextMode = check ? 'check' : 'continue'; };
  const updateProgress = () => {
    const done = state.filter((v) => v.completed).length;
    $('#prog-text').textContent = `${pageDone ? 'Topic complete' : `Activity ${current} of ${total}`} · ${done} of ${total} done · about ${MIN} min`;
    $$('#progress .seg').forEach((seg, i) => { const v = state[i]; seg.className = `seg${v.completed ? (v.missed ? ' is-settled' : ' is-done') : (i + 1 === current ? ' is-current' : '')}`; });
    lesson.dataset.pepComplete = String(pageDone);
    $('#recap').classList.toggle('is-pending', !pageDone);
    const panel = $('#done-panel'); if (panel) panel.hidden = !(pageDone && current === total);
    next.hidden = pageDone && current === total;
  };
  const render = (n, mode = 'none', focus = false) => {
    if (!Number.isInteger(n) || n < 1 || n > total || n > unlocked) return false;
    current = n;
    lesson.dataset.pepCurrentActivity = String(current);
    lesson.dataset.pepUnlockedThrough = String(unlocked);
    activities.forEach((a, i) => { a.hidden = i + 1 !== current; });
    timeline.forEach((link, i) => {
      const k = i + 1;
      if (k === current) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
      if (k > unlocked) link.setAttribute('aria-disabled', 'true'); else link.removeAttribute('aria-disabled');
    });
    previous.disabled = current === 1;
    next.disabled = isContext(current) ? false : (current === total || current >= unlocked || !state[current - 1].canContinue);
    syncNext();
    updateProgress();
    try {
      if (mode === 'push') history.pushState({ activity: current }, '', `#activity-${current}`);
      if (mode === 'replace') history.replaceState({ activity: current }, '', `#activity-${current}`);
    } catch (e) {
      if (mode !== 'none' && location.hash !== `#activity-${current}`) location.hash = `activity-${current}`;
    }
    if (focus) $(`#activity-${current} h2[tabindex]`)?.focus();
    return true;
  };
  /* missed: a multiple-choice answer revealed after the retry (settled and complete, grade 0). */
  const complete = (n, grade, missed = false) => {
    const v = state[n - 1], wasDone = pageDone;
    if (!v.completed) { v.completed = true; v.settled = true; v.canContinue = true; v.credit = 1; v.grade = grade; v.missed = missed; }
    reflect(n);
    if (n === unlocked && unlocked < total) unlocked = n + 1;
    if (state.every((x) => x.completed) && !pageDone) { pageDone = true; $('#complete-msg').textContent = `All ${total} activities finished.`; }
    render(current);
    if (pageDone && !wasDone && n === total && current === total) { $('#done-h')?.focus(); }
  };
  /* Attempt rule for hands-on tasks (user decision 2026-12-02): an editor task never settles or locks and never
     reveals a solution. It completes only on a passing check. After two failed checks Continue unlocks, and the
     task stays open with no credit until a check passes. A near miss (right result, a better form exists)
     explains, is not marked wrong and does not count as a failed check. */
  const UNLOCK_AFTER = 2;
  const attempt = (n, result, def) => {
    const v = state[n - 1];
    if (v.completed) {
      say(n, result.ok ? 'success' : 'warning', result.ok ? `<p><strong>Still correct.</strong> ${result.msg || def.success}</p>` : `<p><strong>Not met now.</strong> ${result.msg || ''} This activity is already finished, so you can keep practising.</p>`);
      return;
    }
    if (!result.ok && result.near) { reflect(n); say(n, 'warning', `<p><strong>Almost.</strong> ${result.msg || ''}</p>`); return; }
    v.attempts += 1;
    if (result.ok) { say(n, 'success', `<p><strong>Correct.</strong> ${result.msg || def.success || ''}</p>`); complete(n, 1); return; }
    const unlockNow = v.attempts >= UNLOCK_AFTER && !v.canContinue;
    if (unlockNow) { v.canContinue = true; if (n === unlocked && unlocked < total) unlocked = n + 1; }
    reflect(n);
    render(current);
    say(n, 'danger', `<p><strong>Not yet.</strong> ${result.msg || ''}</p>${unlockNow && n < total ? '<p>Check again once it matches to finish this activity, or continue and come back to it.</p>' : ''}`);
  };

  /* ---------- context step: optional guess ---------- */
  const optLabel = (inp) => inp.closest('label');
  const optHtml = (inp) => { const sp = optLabel(inp).querySelector('.ot'); return sp ? sp.innerHTML : esc(inp.value); };
  const GUESS_BOX = $('[data-restore="1"]');
  const GUESS_HTML = GUESS_BOX ? GUESS_BOX.innerHTML : '';
  /* Settled choice feedback (guess and MCQ): lock the options, badge the pick and the correct answer, then explain
     the correct answer and why each other option is wrong, also after a correct pick. */
  const settleChoice = (inputs, pick, G, verdict) => {
    inputs.forEach((inp) => {
      inp.disabled = true; const l = optLabel(inp);
      if (inp.value === G.correct) l.classList.add('right'); else if (inp === pick) l.classList.add('wrong');
      if (inp.value === G.correct || inp === pick) { const w = document.createElement('span'); w.className = 'why'; w.innerHTML = `<span class="badges">${inp === pick ? '<span class="badge me">Your answer</span>' : ''}${inp.value === G.correct ? '<span class="badge ok">✓ Correct answer</span>' : '<span class="badge no">✗ Not this one</span>'}</span>`; l.append(w); }
    });
    const right = inputs.find((x) => x.value === G.correct);
    let html = `<p class="verdict">${verdict}</p><p><strong>Correct answer:</strong> ${optHtml(right)}${pick === right ? ' (your answer). ' : '. '}${G.why[G.correct]}</p><p><strong>Why each other option is wrong:</strong></p><ul>`;
    inputs.forEach((inp) => { if (inp !== right) html += `<li><span class="on">${optHtml(inp)}</span>${inp === pick ? ' (your answer)' : ''}: ${G.why[inp.value]}</li>`; });
    return `${html}</ul>`;
  };
  const checkGuess = () => {
    const G = window.PEP_GUESS; const pick = guessPick(); if (!pick || guessed) return;
    guessed = true; state[0].attempts = 1;
    const inputs = $$('input[name="predict"]');
    $('[data-pep-feedback]', activities[0]).innerHTML = settleChoice(inputs, pick, G, pick.value === G.correct ? 'Right.' : 'Not quite, and that is fine.');
    complete(1, 0); syncNext();
  };
  const resetGuess = () => { if (GUESS_BOX) GUESS_BOX.innerHTML = GUESS_HTML; guessed = false; state[0].attempts = 0; reflect(1); $('[data-pep-feedback]', activities[0]).replaceChildren(); };
  document.addEventListener('change', (e) => { if (e.target.name === 'predict') syncNext(); });

  /* ---------- multiple-choice activity (conceptual topics only) ----------
     Markup: a fieldset[data-pep-mcq][data-interaction="mcq"] with radio rows (label.opt > input + span.ot) and a
     button[data-pep-check] in the workspace. One retry, then the answer is revealed and locked; settled feedback
     explains every option. def: { kind: 'mcq', correct, why: { value: html }, retry?: html, goals?: [key] }
     Settling (right, or revealed after the retry) ticks the activity's checklist: def.goals, else every item. */
  const mountMcq = (n, def) => {
    const a = activities[n - 1];
    const settledGoals = () => Object.fromEntries((def.goals || $$('.goals li[data-goal]', a).map((li) => li.dataset.goal)).map((k) => [k, true]));
    const box = a.querySelector('[data-pep-mcq]');
    const btn = a.querySelector('[data-pep-check]');
    const authored = box.innerHTML;
    const inputs = () => $$('input[type=radio]', box);
    btn.addEventListener('click', () => {
      const v = state[n - 1];
      if (v.settled) return;
      const pick = inputs().find((x) => x.checked);
      if (!pick) { say(n, 'info', '<p><strong>Not checked yet.</strong> Pick an answer, then press Check.</p>'); return; }
      v.attempts += 1;
      const right = pick.value === def.correct;
      if (!right && v.attempts < 2) {
        reflect(n);
        say(n, 'danger', `<p><strong>Not quite.</strong> ${def.why[pick.value]} ${def.retry || 'Try once more.'}</p>`);
        return;
      }
      btn.disabled = true;
      $('[data-pep-feedback]', a).innerHTML = settleChoice(inputs(), pick, def, right ? 'Correct.' : 'Not this time. Here is the answer.');
      goals(n, settledGoals());
      complete(n, right ? 1 : 0, !right);
    });
    return () => { box.innerHTML = authored; btn.disabled = false; goals(n, {}); };
  };

  /* ---------- promise rejections from learner code ----------
     The engine runs no unawaited async work of its own, so a rejection nobody caught comes from the learner's code
     or a practice fake (an abort with no catch, a throw inside then). It is not left to the console: the editor
     that is checking receives it as a Problem; otherwise the current activity's editor (else the editor that built
     code last) shows it as a line under its preview. */
  let rejectSink = null;
  const sinks = [];
  addEventListener('unhandledrejection', (e) => {
    const running = sinks.findIndex((f, i) => f && activities[i].dataset.pepRunning === 'true');
    const sink = running >= 0 ? sinks[running] : sinks[current - 1] || rejectSink;
    if (!sink) return;
    e.preventDefault(); sink(e.reason);
  });
  const describeReason = (r) => (r instanceof Error || (r && typeof r === 'object' && 'message' in r) ? `${r.name && r.name !== 'Error' ? `${r.name}: ` : ''}${r.message}` : String(r));

  /* ---------- JSX editor with a component preview ----------
     Wording options for editors that do not render a component (a static check whose tab is "Output"):
     def.previewName (default 'Preview') names the panel in the status and preview lines, def.liveNote replaces the
     live-preview line and def.idleStatus the Ready status. build.mjs writes the matching tab label and status. */
  const mountEditor = (n, def) => {
    const a = activities[n - 1];
    /* The editable editor is the one with data-interaction; a read-only file shown beside it is not. */
    const ed = a.querySelector('.pep-editor[data-interaction]');
    const input = ed.querySelector('.pep-editor__input');
    const gutter = ed.querySelector('.pep-editor__gutter');
    const tabs = $$('[role=tab]', a);
    const panels = $$('[role=tabpanel]', a);
    const byName = (k) => panels.find((p) => p.dataset.panel === k);
    const problems = byName('problems');
    const status = a.querySelector('.pep-editor__status');
    const preview = a.querySelector('.pep-editor__preview');
    const log = a.querySelector('.pep-editor__log');
    const starter = input.value;
    const lines = () => { const c = input.value.split('\n').length; gutter.textContent = Array.from({ length: c }, (_, i) => i + 1).join('\n'); input.rows = Math.max(c + 1, 6); };
    input.addEventListener('input', lines); lines();
    const select = (k) => tabs.forEach((t) => { const on = t.dataset.tab === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; byName(t.dataset.tab).hidden = !on; });
    tabs.forEach((t) => {
      t.addEventListener('click', () => select(t.dataset.tab));
      t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const o = tabs.find((x) => x !== t); select(o.dataset.tab); o.focus(); e.preventDefault(); } });
    });
    const jump = (line) => { const pos = input.value.split('\n').slice(0, Math.max(0, line - 1)).join('\n').length + (line > 1 ? 1 : 0); input.focus(); input.setSelectionRange(pos, pos); };
    const showProblems = (list) => {
      problems.replaceChildren();
      if (!list.length) { problems.innerHTML = '<p class="pep-editor__empty">No problems in the last run.</p>'; return; }
      for (const p of list) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'pep-editor__problem';
        b.innerHTML = `<span class="kind-${p.kind === 'limit' ? 'limit' : 'error'}">${p.kind === 'limit' ? 'Not supported in this practice editor' : 'Problem'}${p.line ? ` (line ${p.line})` : ''}:</span> ${esc(p.msg)}`;
        b.addEventListener('click', () => jump(p.line || 1));
        problems.append(b);
      }
    };
    /* Build and mount the learner's code. def.source(code) may wrap it (return null for "nothing to run yet"),
       def.root names the component to mount (default App), and def.env(getApp, log) returns extra names for the
       runtime's scope, such as a useState shim that records setter calls into log. */
    const ROOT = def.root || 'App';
    const NAME = def.previewName || 'Preview';
    const LIVE = def.liveNote || 'Live preview of your code. Press Check to check it against the task.';
    const IDLE = def.idleStatus || `Ready: the ${NAME.toLowerCase()} updates as you type; press Check to check it.`;
    /* Superseded builds: each element keeps the app last mounted into it. A new build into that element disposes
       the old app (stale, Effect cleanups run), so a late fake reply for it is dropped instead of rendering over the
       newer preview or Check. env(getApp, log) can also read getApp().stale to drop a reply itself. */
    const owners = new Map();
    const retire = (el) => { const old = owners.get(el); if (old) { owners.delete(el); old.dispose(); } };
    const build = (code, { into = preview, root = ROOT, names = def.names || [ROOT], env = def.env, wrap = true } = {}) => {
      const src = wrap && def.source ? def.source(code) : code;
      retire(into);
      if (src === null) throw new Error('write one tag under the TODO lines.');
      const log = [];
      let app;
      app = window.PEP_KIT.app(src, names.includes(root) ? names : [...names, root], env ? env(() => app, log) : {});
      app.log = log;
      if (!app.exports[root]) throw new Error(`Keep the ${root} function.`);
      into.replaceChildren();
      owners.set(into, app);
      app.mount(into, app.el(app.exports[root], {}));
      return app;
    };
    let checkRejections = null;
    const onReject = (reason) => {
      const m = `A promise was rejected and nothing caught it: ${describeReason(reason)}`;
      if (checkRejections) { if (!checkRejections.includes(m)) checkRejections.push(m); return; }
      log.textContent = `${NAME}: ${m}`;
    };
    sinks[n - 1] = onReject;
    /* Click a button (by its visible text) or any element (by selector) in a mounted app. Returns
       { found, error }: error is the first error its handler or the re-render threw, or null. */
    const click = (app, target) => {
      const scope = app.root();
      const el = [...scope.querySelectorAll('button')].find((b) => b.textContent.trim() === target) || (() => { try { return scope.querySelector(target); } catch (e) { return null; } })();
      if (!el) return { found: false, error: null };
      const before = app.errors.length;
      el.click();
      return { found: true, error: app.errors[before] || null };
    };
    const isLoop = (e) => /Maximum call stack|Too many re-renders|Rendering looped/.test(String(e && e.message));
    /* Live preview: every edit re-renders the component after a 90 ms pause. It never grades, never counts as a check
       and never ticks the checklist; Check does that. A compile or render error pauses the preview with its message;
       an error thrown by a click in the preview is shown under it. */
    let ptimer = 0;
    const livePreview = () => {
      clearTimeout(ptimer);
      if (a.dataset.pepRunning === 'true') return;
      let note;
      rejectSink = onReject;
      try {
        const app = build(input.value);
        app.onError = (e) => { log.textContent = `${NAME}: ${isLoop(e) ? 'rendering looped' : 'a handler threw'}: ${e.message}`; };
        note = LIVE;
      } catch (e) { preview.replaceChildren(); note = `${NAME} paused: ${e.message}`; }
      if (log.textContent !== note) log.textContent = note;
    };
    input.addEventListener('input', () => { clearTimeout(ptimer); ptimer = setTimeout(livePreview, 90); });
    const idle = () => { problems.innerHTML = '<p class="pep-editor__empty">No problems yet. Press Check to check your code.</p>'; status.textContent = IDLE; select('preview'); livePreview(); };
    idle();
    a.querySelector('[data-pep-run]').addEventListener('click', async () => {
      if (a.dataset.pepRunning === 'true') return;
      const code = input.value;
      if (code.replace(/\s+/g, '') === starter.replace(/\s+/g, '') &&!state[n - 1].completed) {
        showProblems([{ kind: 'error', msg: 'The code is still the starter. Make your edit, then press Check.', line: 1 }]);
        select('problems'); status.textContent = 'Not checked: edit the starter first.';
        say(n, 'info', '<p><strong>Not checked yet.</strong> Edit the starter code, then press Check.</p>');
        return;
      }
      let r;
      retire(preview);
      preview.replaceChildren();
      a.dataset.pepRunning = 'true';
      clearTimeout(ptimer);
      status.textContent = 'Checking.';
      rejectSink = onReject;
      const rejections = checkRejections = [];
      try { r = await def.evaluate(code, { kit: window.PEP_KIT, preview, root: ROOT, mount: (c = code, opts) => build(c, opts), click, isLoop, rejections }); } catch (e) { r = { problems: [{ kind: 'error', msg: e.message || String(e), line: e.line }], ok: false }; }
      /* A rejection is reported in a task after the microtask that dropped it; 30 ms later this Check's are all in. */
      await new Promise((res) => setTimeout(res, 30));
      checkRejections = null;
      a.dataset.pepRunning = 'false';
      const own = r.problems || [];
      r.problems = own.concat(rejections.filter((m) => !own.some((p) => p.msg === m)).map((msg) => ({ kind: 'error', msg })));
      log.textContent = r.output || (r.ok ? 'All checks passed.' : 'Nothing rendered.');
      showProblems(r.problems);
      if (r.limit || r.incomplete) {
        select('problems'); status.textContent = r.limit ? 'Not checked: outside the supported subset.' : 'Not checked: the code did not run.';
        say(n, 'info', `<p><strong>Not checked yet.</strong> ${r.limit ? 'Your code uses something this practice editor cannot run. See Problems.' : 'Fix the problem listed under Problems and press Check again.'}</p>`);
        return;
      }
      goals(n, r.goals);
      select(r.ok || !r.problems.length ? 'preview' : 'problems');
      status.textContent = r.ok ? 'Check finished. Checks passed.' : 'Check finished. Checks not met yet.';
      attempt(n, { ok: r.ok, near: !r.ok && Boolean(r.near), msg: r.msg || (r.ok ? '' : r.problems.map((p) => p.msg).slice(0, 1).join(' ')) }, def);
    });
    a.querySelector('[data-pep-reset-code]').addEventListener('click', () => {
      input.value = starter; input.scrollLeft = 0; lines(); idle();
      if (!state[n - 1].completed) goals(n, {});
      status.textContent = 'Ready: code reset to the starter.';
    });
    return () => { input.value = starter; input.scrollLeft = 0; lines(); idle(); goals(n, {}); };
  };

  defs.forEach((def, i) => {
    const n = i + 1;
    if (def.kind === 'editor') mounted[i] = mountEditor(n, def);
    if (def.kind === 'mcq') mounted[i] = mountMcq(n, def);
    goals(n, {});
  });
  const initial = activities.map((a) => $$('input, textarea, select', a).map((c) => ({ c, value: c.value, checked: c.checked })));

  /* ---------- navigation, restart, disclosures ---------- */
  const activityFromHash = (h) => { const m = /^#activity-(\d+)$/.exec(h); return m ? Number(m[1]) : 0; };
  timeline.forEach((link, i) => link.addEventListener('click', (e) => { e.preventDefault(); if (link.getAttribute('aria-disabled') === 'true') return; render(i + 1, 'push', true); }));
  previous.addEventListener('click', () => render(current - 1, 'push', true));
  next.addEventListener('click', () => {
    if (guessPending()) { checkGuess(); next.focus(); return; }
    if (isContext(current) && !state[current - 1].completed) complete(current, 0);
    render(current + 1, 'push', true);
  });
  const restore = () => { const requested = activityFromHash(location.hash) || 1; if (!render(requested, 'none', false)) render(Math.min(current, unlocked), 'replace', false); };
  addEventListener('popstate', restore);
  addEventListener('hashchange', restore);
  $('[data-pep-reset]').addEventListener('click', () => {
    const i = current - 1;
    if (isContext(current)) { resetGuess(); render(current); $(`#activity-${current} h2[tabindex]`)?.focus(); return; }
    for (const s of initial[i]) { if (!s.c.isConnected) continue; if (s.c.matches('input[type=checkbox], input[type=radio]')) s.c.checked = s.checked; else s.c.value = s.value; }
    state[i] = fresh(current);
    pageDone = false; $('#complete-msg').textContent = '';
    mounted[i]?.();
    say(current, '', '');
    reflect(current); render(current);
    $(`#activity-${current} h2[tabindex]`)?.focus();
  });
  const objectives = $('[data-pep-objectives]');
  const objSum = $('summary', objectives);
  let hoverOpened = false;
  const fine = () => Boolean(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  objectives.addEventListener('mouseenter', () => { if (fine() && !objectives.open) { objectives.open = true; hoverOpened = true; } });
  objectives.addEventListener('mouseleave', () => { if (hoverOpened) { objectives.open = false; hoverOpened = false; } });
  objSum.addEventListener('click', (e) => { if (hoverOpened) { e.preventDefault(); hoverOpened = false; } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && objectives.open) { objectives.open = false; hoverOpened = false; objSum.focus(); } });
  document.addEventListener('click', (e) => { if (objectives.open && !objectives.contains(e.target)) { objectives.open = false; hoverOpened = false; } });
  const qrOpen = $('[data-pep-quickref-open]');
  const qr = $('#pep-quickref');
  if (qrOpen && qr && typeof qr.showModal === 'function') {
    const qrClose = $('[data-pep-quickref-close]', qr);
    qrOpen.addEventListener('click', (e) => { e.preventDefault(); qr.showModal(); qrClose.focus(); });
    qrClose.addEventListener('click', () => qr.close());
    qr.addEventListener('click', (e) => { const b = qr.getBoundingClientRect(); if (e.target === qr && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) qr.close(); });
    qr.addEventListener('close', () => qrOpen.focus());
  }
  let opened = [];
  addEventListener('beforeprint', () => { opened = $$('details:not([open])'); opened.forEach((d) => { d.open = true; }); });
  addEventListener('afterprint', () => { opened.forEach((d) => { d.open = false; }); opened = []; });
  activities.forEach((_, i) => reflect(i + 1));
  const start = activityFromHash(location.hash);
  render(start >= 1 && start <= unlocked ? start : 1, 'replace');
})();
