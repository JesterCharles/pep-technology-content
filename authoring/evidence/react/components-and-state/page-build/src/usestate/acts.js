window.PEP_GUESS = { correct: 'zero', why: {
  zero: 'Changing a local variable triggers no re-render, and any later render would start again from 0.',
  one: 'No re-render happens at all, so the screen never shows the changed value.',
  three: 'The variable does change, but nothing tells React to draw the screen again.',
  error: 'The code is valid JavaScript. It runs, but it does not update the screen.' } };
(() => {
  /* Shared feedback. A handler called with parentheses runs while the button is drawn and loops. */
  const LOOP = 'onClick calls the function while the button is drawn, and setting state there draws it again. Pass the function itself, without parentheses.';
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') }], msg, output });
  const num = (text, label) => { const m = new RegExp(`${label}:\\s*(-?\\d+)\\b`).exec(text); return m ? Number(m[1]) : null; };
  const reads = (text, label) => (/:/.test(text) ? text : `${label}: ${text}`);
  /* A thin recorder for activity 3: logs whether each setter call passes a function (updater) or a plain value. */
  const callLog = (getApp, log) => ({ useState: (init) => { const [value, set] = getApp().useState(init); return [value, (next) => { log.push(typeof next); set(next); }]; } });
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', root: 'Likes', success: 'The value now survives renders, and setting it updates the screen.',
      evaluate: (code, { kit, mount, click, isLoop }) => {
        const goals = { state: false, click: false };
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, LOOP, 'Nothing rendered: the button looped while it was drawn.');
          return kit.compileError(e);
        }
        const start = app.text();
        const c1 = click(app, 'button');
        const t1 = app.text();
        const c2 = c1.found && !c1.error ? click(app, 'button') : c1;
        const t2 = app.text();
        const output = `Start: ${start} / After 2 clicks: ${t2 || '(nothing)'}. The preview still works: try it.`;
        if (!c1.found) return fail(goals, 'Keep the Likes button.', output);
        const err = c1.error || c2.error;
        goals.state = num(start, 'Likes') === 0 && !c1.error && t1 !== start;
        goals.click = !err && num(t2, 'Likes') === 2;
        if (num(start, 'Likes') !== 0) return fail(goals, `It starts as "${start}". It should start at Likes: 0.`, output);
        if (err && isLoop(err)) return fail(goals, LOOP, output);
        if ((err && /constant/i.test(err.message)) || (!err && num(t2, 'Likes') === 0)) return fail(goals, 'The screen still reads Likes: 0 after two clicks. Changing a variable asks React for no render: call the state\'s setter in the handler.', output);
        if (err) return fail(goals, `Clicking the button threw: ${err.message}`, output);
        if (!goals.click) return fail(goals, `After two clicks it reads "${reads(t2, 'Likes')}". Each click should add 1, giving Likes: 2.`, output);
        return { ok: true, goals, output };
      } },
    { kind: 'editor', root: 'Score', env: callLog, success: 'Each queued update now builds on the one before it.',
      evaluate: (code, { kit, mount, click, isLoop }) => {
        const goals = { three: false };
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, LOOP, 'Nothing rendered: the button looped while it was drawn.');
          return kit.compileError(e);
        }
        const start = app.text();
        app.log.length = 0;
        const c = click(app, 'button');
        const after = app.text();
        const calls = app.log.slice();
        const output = `Start: ${start} / After one press: ${after || '(nothing)'} (the setter was called ${calls.length} ${calls.length === 1 ? 'time' : 'times'}).`;
        if (!c.found) return fail(goals, 'Keep the Score button.', output);
        if (num(start, 'Score') !== 0) return fail(goals, `It starts as "${start}". It should start at Score: 0.`, output);
        if (c.error) return fail(goals, isLoop(c.error) ? 'One press set state on every render, so rendering looped. Call the setter only inside addThree.' : `Pressing the button threw: ${c.error.message}`, output);
        const n = num(after, 'Score');
        goals.three = n === 3 && calls.length === 3;
        if (calls.length !== 3) {
          const keep = `One click calls the setter ${calls.length} ${calls.length === 1 ? 'time' : 'times'}. Keep three calls, so you practise the queue.`;
          if (n === 3) return { ...fail(goals, keep, output), near: true };
          return fail(goals, `After one click it reads "${reads(after, 'Score')}". ${keep}`, output);
        }
        if (n === 1) return fail(goals, 'After one click it reads "Score: 1". Each call reads the same snapshot of score, so each needs the latest queued value instead.', output);
        if (n === 3 && calls.slice(1).some((t) => t !== 'function')) return fail(goals, 'It reads Score: 3 only because the last call wins: a call that passes a plain value still reads the snapshot. Make each call build on the one before.', output);
        if (n !== 3) return fail(goals, `After one click it reads "${reads(after, 'Score')}". One press should take Score: 0 to Score: 3.`, output);
        return { ok: true, goals, output };
      } },
    { kind: 'editor', root: 'Reps', success: '+1, +2 and reset all work from state.',
      evaluate: (code, { kit, mount, click, isLoop }) => {
        const goals = { state: false, two: false, reset: false };
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, LOOP, 'Nothing rendered: a button looped while it was drawn.');
          return kit.compileError(e);
        }
        const count = () => num(app.text(), 'Reps');
        const shown = (v) => (v === null ? app.text() || '(nothing)' : `Reps: ${v}`);
        const seen = [count()];
        const steps = [];
        for (const label of ['+1', '+2', 'Reset']) {
          const c = click(app, label);
          steps.push({ label, ...c });
          seen.push(count());
          if (!c.found || c.error) break;
        }
        const output = ['Start', '+1', '+2', 'Reset'].slice(0, seen.length).map((l, i) => `${l}: ${shown(seen[i])}`).join(' / ');
        const [s0, s1, s2, s3] = seen;
        goals.state = s0 === 0 && s1 === 1;
        goals.two = s1 === 1 && s2 === 3;
        goals.reset = s3 === 0 && s2 !== 0 && s2 !== null;
        if (s0 !== 0) return fail(goals, `It starts as "${shown(s0)}". It should start at Reps: 0.`, output);
        const bad = steps.find((s) => !s.found || s.error);
        if (bad && !bad.found) return fail(goals, `Keep the ${bad.label} button.`, output);
        if (bad && isLoop(bad.error)) return fail(goals, LOOP, output);
        if (bad && bad.label === '+1' && /constant/i.test(bad.error.message)) return fail(goals, 'After +1 it still reads Reps: 0. Changing a variable asks React for no render: call the state\'s setter.', output);
        if (bad) return fail(goals, `Clicking ${bad.label} threw: ${bad.error.message}`, output);
        if (s1 === 0) return fail(goals, 'After +1 it still reads Reps: 0. Changing a variable asks React for no render: call the state\'s setter.', output);
        if (s1 !== 1) return fail(goals, `After +1 it reads "${shown(s1)}". +1 should add 1.`, output);
        if (s2 === 2) return fail(goals, '+2 added only 1: addTwo calls addOne twice in one handler, and both calls read the same snapshot of reps. Make addOne build on the latest queued value.', output);
        if (s2 !== 3) return fail(goals, `After +2 it reads "${shown(s2)}". +2 should add 2, giving Reps: 3.`, output);
        if (s3 !== 0) return fail(goals, `After Reset it reads "${shown(s3)}". Reset should set the count back to 0.`, output);
        return { ok: true, goals, output };
      } },
  ];
})();
