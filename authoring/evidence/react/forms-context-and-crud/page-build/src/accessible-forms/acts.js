/* Labels tied to an input, found inside its own tree so a second copy of the page's preview cannot interfere. */
window.PEP_TIED = (root, input) => [...root.querySelectorAll('label')].filter((l) => l.contains(input) || (input.id && l.getAttribute('for') === input.id));
window.PEP_GUESS = { correct: 'nolabel', why: {
  nothing: 'Placeholders are not labels. They disappear as soon as someone types.',
  refuse: 'It renders. It just is not accessible.',
  nolabel: 'A placeholder is a hint, not a label. It disappears on input, and screen readers do not reliably announce it as the field\'s name.',
  noplaceholder: 'They can. The issue is relying on one instead of a label.' } };
window.PEP_ACTIVITIES = [
  { kind: 'guess' },
  { kind: 'editor', key: 2, root: 'Field', names: ['Field'], success: 'The browser ties the visible label to the field, so a screen reader announces Email.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const input = preview.querySelector('input');
      if (!input) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the email input.' }] };
      const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
      const labels = window.PEP_TIED(preview, input);
      const text = labels.map((l) => l.textContent.replace(/\s+/g, ' ').trim().replace(/\s*:$/, '')).join(' ');
      const goals = { label: labels.length > 0 && text === 'Email' };
      if (!labels.length) {
        const stray = [...preview.querySelectorAll('label[for]')].find((l) => ![...preview.querySelectorAll('[id]')].some((e) => e.id === l.getAttribute('for')));
        problems.push({ kind: 'error', msg: stray ? `The label points at "${stray.getAttribute('for')}", but no input has that id. The two values must match exactly.` : input.getAttribute('aria-label') ? 'An aria-label is not a visible label. Keep a label element and tie it to the input.' : 'The input has no label tied to it yet, so a screen reader cannot announce Email.' });
      } else if (text !== 'Email') problems.push({ kind: 'error', msg: `The associated label reads "${text}". It should read Email.` });
      return { ok: !problems.length, goals, problems, output: `Associated label: ${text || 'none'}` };
    } },
  { kind: 'editor', key: 3, names: ['Field'], root: 'Field', success: 'The label, the required state and the error are all connected to the field.',
    evaluate: (code, { kit, preview }) => {
      const problems = [];
      const mountIt = (props) => {
        const a = kit.app(code, ['Field']);
        if (!a.exports.Field) throw new Error('Keep the Field function.');
        const box = document.createElement('div');
        a.mount(box, a.el(a.exports.Field, props));
        a.warnings.forEach((msg) => { if (!problems.some((p) => p.msg === msg)) problems.push({ kind: 'error', msg }); });
        return box;
      };
      let bad, good;
      try { bad = mountIt({ error: 'Enter a valid email' }); good = mountIt({}); } catch (e) { return kit.compileError(e); }
      const inputBad = bad.querySelector('input'), inputGood = good.querySelector('input');
      if (!inputBad || !inputGood) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the input.' }] };
      const goals = { required: false, error: false, clean: false };
      const label = window.PEP_TIED(good, inputGood)[0]?.textContent.replace(/\s+/g, ' ').trim();
      const stray = good.querySelector('p');
      const required = inputGood.hasAttribute('required');
      goals.required = label === 'Email (required)' && required;
      if (label !== 'Email (required)') problems.push({ kind: 'error', near: Boolean(label) && label.replace(/\s+/g, '').toLowerCase() === 'email(required)', msg: label ? `The associated label reads "${label}". Change the label text to Email (required).` : 'The input has lost its associated label. Keep the label tied to the input.' });
      if (!required) problems.push({ kind: 'error', near: true, msg: 'The input is not marked required. Add the required attribute to the input.' });
      const ref = inputBad.getAttribute('aria-describedby');
      const msg = ref && bad.querySelector(`[id="${ref}"]`);
      const invalid = inputBad.getAttribute('aria-invalid') === 'true';
      if (!invalid) problems.push({ kind: 'error', msg: 'With an error, the input should have aria-invalid true.' });
      if (!msg) problems.push({ kind: 'error', msg: 'With an error, aria-describedby should name the id of the message element.' });
      else if (!msg.textContent.includes('Enter a valid email')) problems.push({ kind: 'error', msg: 'aria-describedby points at an element that does not hold the error text.' });
      goals.error = invalid && Boolean(msg) && msg.textContent.includes('Enter a valid email');
      const gi = inputGood.getAttribute('aria-invalid');
      const dangling = inputGood.hasAttribute('aria-describedby');
      if (dangling) problems.push({ kind: 'error', msg: 'With no error, aria-describedby should not be there.' });
      if (gi !== null && gi !== 'false') problems.push({ kind: 'error', msg: 'With no error, aria-invalid should not say true.' });
      if (stray) problems.push({ kind: 'error', msg: 'With no error, the message paragraph should not be on the page. Render it only while there is an error.' });
      goals.clean = !dangling && (gi === null || gi === 'false') && !stray;
      const out = `Label: ${label || 'none'}\nWith error: aria-invalid=${inputBad.getAttribute('aria-invalid')}, aria-describedby=${ref}\nNo error: aria-describedby=${inputGood.getAttribute('aria-describedby')}`;
      preview.append(bad);
      const near = problems.length === 1 && Boolean(problems[0].near);
      return { ok: !problems.length, near, msg: near ? problems[0].msg : undefined, goals, problems, output: out };
    } },
  { kind: 'mcq', correct: 'live', why: {
    red: 'Colour changes only what sighted users see. A screen reader announces text when it is in a live region or when focus lands on it.',
    live: 'A <code>role="status"</code> element that is already on the page is a live region: text put into it is announced, and focus stays where it was.',
    invalid: '<code>aria-invalid</code> describes a field in error. On a button it says nothing about the result, and it does not announce anything new.',
    placeholder: 'A placeholder is a hint inside one field and vanishes on typing. It is not announced as a result.' } },
  { kind: 'editor', key: 5, root: 'PasswordForm', names: ['PasswordForm'], success: 'The label, the error and the result are all connected for people using a screen reader.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const q = (s) => preview.querySelector(s);
      if (!q('input') || !q('button')) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the password input and the Save button.' }] };
      const MSG = 'Use at least 8 characters';
      const region = () => q('[role=status],[role=alert],[aria-live=polite],[aria-live=assertive]');
      const problems = app.warnings.filter((m) => !m.startsWith('The form submitted without')).map((msg) => ({ kind: 'error', msg }));
      const goals = { label: false, field: false, live: false };
      const labels = window.PEP_TIED(preview, q('input'));
      goals.label = labels.length > 0 && labels[0].textContent.replace(/\s+/g, ' ').trim() === 'Password';
      if (!goals.label) problems.push({ kind: 'error', msg: labels.length ? `The associated label reads "${labels[0].textContent.trim()}". It should read Password.` : 'The input has no label tied to it yet.' });
      const hadRegion = Boolean(region());
      const early = q('input').getAttribute('aria-invalid') === 'true' || q('input').hasAttribute('aria-describedby');
      app.type('input', 'abc');
      q('button').click();
      const input = q('input');
      const ref = input.getAttribute('aria-describedby');
      const msgEl = ref && preview.querySelector(`[id="${ref}"]`);
      const invalid = input.getAttribute('aria-invalid') === 'true';
      if (!invalid) problems.push({ kind: 'error', msg: 'After a failed save, the input should have aria-invalid true.' });
      if (!msgEl) problems.push({ kind: 'error', msg: 'After a failed save, aria-describedby should name the id of the message element.' });
      else if (!msgEl.textContent.includes(MSG)) problems.push({ kind: 'error', msg: 'aria-describedby points at an element that does not hold the error text.' });
      app.type('input', 'longenough1');
      q('button').click();
      const okInput = q('input');
      const stale = okInput.getAttribute('aria-invalid') === 'true' || okInput.hasAttribute('aria-describedby');
      if (early || stale) problems.push({ kind: 'error', msg: 'With no error, the input should not be marked invalid or point at a message.' });
      goals.field = invalid && Boolean(msgEl) && msgEl.textContent.includes(MSG) && !early && !stale;
      // the live region is judged on the failed save, so repeat it
      app.type('input', 'abc');
      q('button').click();
      const live = region();
      goals.live = hadRegion && Boolean(live) && live.textContent.includes(MSG);
      if (!hadRegion) problems.push({ kind: 'error', msg: live ? 'The live region only appears together with the error, so a screen reader may miss it. Keep the element on the page and change what it holds.' : 'No live region yet: give the message element a status or alert role, so a screen reader announces what appears in it.' });
      else if (!goals.live) problems.push({ kind: 'error', msg: 'The live region is on the page, but the error text is not inside it.' });
      return { ok: !problems.length, goals, problems, output: `After a failed save:\naria-invalid=${q('input').getAttribute('aria-invalid')}, aria-describedby=${q('input').getAttribute('aria-describedby')}\nLive region text: ${live ? live.textContent.trim() : 'none'}` };
    } },
];
