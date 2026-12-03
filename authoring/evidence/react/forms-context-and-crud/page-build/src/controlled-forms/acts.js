window.PEP_GUESS = { correct: 'frozen', why: {
  adax: 'State only changes when you call the setter. Nothing here calls it.',
  frozen: 'A <code>value</code> prop makes React the source of truth, and with no <code>onChange</code> the state never changes, so React keeps showing <code>Ada</code>.',
  mismatch: 'React writes the state value back to a controlled input, so what is on screen follows state.',
  empty: 'The <code>value</code> prop is <code>Ada</code>, so that is what shows.' } };
window.PEP_ACTIVITIES = [
  { kind: 'guess' },
  { kind: 'editor', key: 2, root: 'Greeter', names: ['Greeter'], success: 'The field reports each change, and state follows what was typed.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const input = preview.querySelector('input');
      if (!input) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the input in Greeter.' }] };
      const goals = { stores: false, wired: typeof input.__props?.onChange === 'function' };
      const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
      app.type(input, 'Grace');
      const field = preview.querySelector('input');
      const hello = preview.querySelector('p')?.textContent.trim();
      goals.stores = hello === 'Hello, Grace' && field.value === 'Grace';
      let msg;
      if (!goals.wired) msg = 'The field has a value but never reports a change, so typing does nothing. Give it an onChange that calls your handler.';
      else if (/object/i.test(hello || '') || !hello || /^Hello,?$/.test(hello)) msg = `The greeting reads "${hello}": name now holds the whole event. Store the text that was typed, which hangs off the event's target.`;
      else if (!goals.stores) msg = `After typing Grace, the greeting reads "${hello ?? ''}". The handler has to store the typed text in name.`;
      if (msg) problems.unshift({ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') });
      return { ok: !problems.length, goals, problems, msg, output: `After typing Grace:\n${hello}` };
    } },
  { kind: 'editor', key: 3, root: 'Signup', names: ['Signup'], success: 'Every control flows through state, and submission stays on the page.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const q = (s) => preview.querySelector(s);
      if (!q('input[type=text]') || !q('input[type=checkbox]') || !q('select')) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the text field, the checkbox and the select.' }] };
      const goals = { box: false, pick: false, save: false };
      const problems = [];
      app.type('input[type=text]', 'Ada');
      if (q('input[type=text]').value !== 'Ada') problems.push({ kind: 'error', msg: 'The text field did not hold what was typed.' });
      const boxControlled = q('input[type=checkbox]').__props?.checked != null;
      if (!boxControlled) problems.push({ kind: 'error', msg: 'The checkbox has no checked prop, so the news state does not control it. Give it a checked prop that reads news, with an onChange that sets news.' });
      q('input[type=checkbox]').click();
      goals.box = boxControlled && q('input[type=checkbox]').checked;
      if (boxControlled && !goals.box) problems.push({ kind: 'error', msg: 'The checkbox did not stay ticked. Connect checked and onChange.' });
      app.type('select', 'spring');
      goals.pick = q('select').value === 'spring' && q('select').__props?.onChange != null;
      if (!goals.pick) problems.push({ kind: 'error', msg: 'The select did not keep the new value. Connect value and onChange.' });
      q('button').click();
      if (!app.lastSubmit?.prevented) problems.push({ kind: 'error', msg: 'handleSubmit did not call event.preventDefault(), so a real browser would reload the page.' });
      const text = q('p')?.textContent.trim();
      const spaced = (s) => (s || '').replace(/\s*,\s*/g, ', ');
      let near = false;
      if (text !== 'Saved: Ada, yes, spring') {
        near = spaced(text) === 'Saved: Ada, yes, spring';
        problems.push({ kind: 'error', msg: near ? `The paragraph reads "${text}". Put one space after each comma, so it reads Saved: Ada, yes, spring.` : `The paragraph reads "${text}". It should read Saved: Ada, yes, spring.` });
      }
      goals.save = Boolean(app.lastSubmit?.prevented) && text === 'Saved: Ada, yes, spring';
      const box = q('input[type=checkbox]');
      if (boxControlled && box.checked && spaced(text) === 'Saved: Ada, yes, spring') {
        box.click();
        q('button').click();
        const again = q('p')?.textContent.trim();
        if ((again || '').split(',')[1]?.trim() !== 'no') { problems.push({ kind: 'error', msg: `After unticking the box and saving again, the paragraph reads "${again}". news should be false once the box is unticked: in the checkbox onChange, read the property that says whether the box is ticked.` }); goals.box = false; }
      }
      app.warnings.forEach((msg) => { if (msg.startsWith('The form submitted without event.preventDefault()') || problems.some((p) => p.msg === msg)) return; problems.push({ kind: 'error', msg }); });
      return { ok: !problems.length, near: problems.length === 1 && near, msg: problems.length === 1 && near ? problems[0].msg : undefined, goals, problems, output: `After typing, ticking, selecting and submitting:\n${text}` };
    } },
  { kind: 'editor', key: 4, root: 'Profile', names: ['Profile'], success: 'The field follows state as people type, and saving stays on the page.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const q = (s) => preview.querySelector(s);
      const para = (start) => [...preview.querySelectorAll('p')].find((p) => p.textContent.trim().startsWith(start));
      if (!q('input') || !para('Preview:') || !q('button')) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the field, the Preview paragraph and the Save button.' }] };
      const goals = { follow: false, save: false };
      const problems = app.warnings.filter((m) => !m.startsWith('The form submitted without')).map((msg) => ({ kind: 'error', msg }));
      const startsOk = q('input').value === 'Lisbon';
      if (!startsOk) problems.push({ kind: 'error', msg: `The field starts as "${q('input').value}". It should start with the current city, Lisbon.` });
      app.type('input', 'Porto');
      const kept = q('input').value === 'Porto';
      const preview1 = para('Preview:')?.textContent.trim();
      if (!kept) problems.push({ kind: 'error', msg: 'The field would not keep what was typed. A field you can edit has to change when people type; readOnly would also stop typing.' });
      else if (preview1 !== 'Preview: Porto') problems.push({ kind: 'error', msg: `After typing Porto, the preview reads "${preview1}". Connect the field to the city state, so each keystroke updates it.` });
      goals.follow = startsOk && kept && preview1 === 'Preview: Porto';
      q('button').click();
      if (!app.lastSubmit?.prevented) problems.push({ kind: 'error', msg: 'handleSubmit did not call event.preventDefault(), so a real browser would reload the page.' });
      const saved = para('Saved:')?.textContent.trim();
      if (saved !== 'Saved: Porto') problems.push({ kind: 'error', msg: `After typing Porto and saving, the paragraph reads "${saved}". It should read Saved: Porto.` });
      goals.save = Boolean(app.lastSubmit?.prevented) && saved === 'Saved: Porto';
      return { ok: !problems.length, goals, problems, output: `After typing Porto and saving:\n${preview1}\n${saved}` };
    } },
];
