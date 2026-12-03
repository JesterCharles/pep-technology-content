window.PEP_GUESS = { correct: 'reset', why: {
  intercept: 'React leaves plain anchors to the browser; the router\'s link components are what avoid the page load.',
  url: 'State lives in memory, not in the URL, unless you put it there.',
  reset: 'A plain anchor makes the browser load a new document, so the running app and the count it held are replaced by a fresh copy.',
  nothing: 'The anchor works; the browser follows it as usual.' } };
/* Strip comments and string contents so a commented-out line or a string never counts as code. */
window.PEP_CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
(() => {
  /* main's useNavigate shim: the Hook returns a function that only records each call ({ to, opts }) into the app's
     log. Activity 4 also records each Hook call ({ hook: true }), so a check can tell render-time calls apart. */
  const recorder = (getApp, log) => ({ useNavigate: () => (to, opts) => { log.push({ to, opts }); } });
  const hookRecorder = (getApp, log) => ({ useNavigate: () => { log.push({ hook: true }); return (to, opts) => { log.push({ to, opts }); }; } });
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') }], msg, output });
  const pathOf = (to) => (to && typeof to === 'object' ? to.pathname : to);
  const fmt = (v) => (typeof v === 'string' ? `'${v}'` : v && typeof v === 'object' ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${fmt(x)}`).join(', ')} }` : String(v));
  const shownCall = (c) => (c ? `navigate(${fmt(c.to)}${c.opts === undefined ? '' : `, ${fmt(c.opts)}`})` : 'no navigate call');
  const calls = (log) => log.filter((e) => !e.hook);
  const LIVE = 'Live preview of your code. Its buttons only record navigate calls; press Check to see them and check the task.';
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'mcq', correct: 'navlink', why: {
      anchor: 'The browser loads a new document, so the cart starts over, and nothing marks the current page.',
      link: 'It keeps the cart, but it does not know whether it is active, so nothing is highlighted.',
      navlink: 'It moves without a page load, so the cart survives, and <code>isActive</code> lets the menu mark the current page.',
      button: 'It moves without a page load, but it is not a link, so open-in-new-tab and similar link behaviour are lost, and it has no active state.' } },
    { kind: 'editor', root: 'Invite', env: recorder, liveNote: LIVE,
      success: 'Back now skips the used invite.',
      evaluate: (code, { kit, mount, click, isLoop }) => {
        const goals = { replace: false };
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, 'Rendering looped: call navigate only in the click handler.', 'Nothing rendered: Invite looped while it was drawn.');
          return kit.compileError(e);
        }
        const during = calls(app.log).length;
        if (during) return fail(goals, 'navigate ran while Invite rendered: call it only in the click handler.', `While rendering: ${shownCall(calls(app.log)[0])}.`);
        const c = click(app, 'Accept invite');
        if (!c.found) return fail(goals, 'Keep the Accept invite button.', 'No Accept invite button rendered.');
        if (c.error) return fail(goals, `Accepting threw: ${c.error.message}. <code>navigate</code> is a function: pass the path, then an options object.`, 'Accepting threw before it could move.');
        const call = calls(app.log)[0];
        const stack = ['/', '/invite'];
        if (call && (pathOf(call.to) || typeof call.to === 'string')) {
          if (call.opts && typeof call.opts === 'object' && call.opts.replace === true) stack[stack.length - 1] = pathOf(call.to); else stack.push(pathOf(call.to));
        }
        const output = `History before: / → /invite. Accept invite called ${shownCall(call)}.${call ? ` History after: ${stack.join(' → ')}; Back lands on ${stack[stack.length - 2] || 'the page before the app'}.` : ''}`;
        if (!call) return fail(goals, 'Clicking Accept invite did not call navigate.', output);
        if (pathOf(call.to) !== '/team') return fail(goals, 'Accepting should still go to /team.', output);
        if (call.opts !== undefined && (call.opts === null || typeof call.opts !== 'object')) return fail(goals, 'The second argument is an options object, not a bare value.', output);
        if (!call.opts || call.opts.replace !== true) return fail(goals, 'This pushes /team on top of /invite, so Back returns to the used invite. Replace the current entry instead.', output);
        goals.replace = true;
        return { ok: true, goals, output };
      } },
    { kind: 'editor', root: 'TaskForm', env: hookRecorder, liveNote: LIVE,
      success: 'Save leaves the form for good, and Cancel steps back to where the user came from.',
      evaluate: (code, { kit, mount, click, isLoop }) => {
        const goals = { hook: false, save: false, cancel: false };
        const clean = window.PEP_CLEAN(code);
        /* A Hook call inside save or cancel (a function declaration or an arrow assigned to a const). */
        const inHandler = /function\s+(save|cancel)\s*\([^)]*\)\s*\{[^}]*useNavigate\s*\(/.test(clean) || /const\s+(save|cancel)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>[\s\S]*?useNavigate\s*\(/.test(clean);
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, 'Rendering looped: call navigate only in the click handlers.', 'Nothing rendered: TaskForm looped while it was drawn.');
          return kit.compileError(e);
        }
        const renderHooks = app.log.filter((e) => e.hook).length;
        const during = calls(app.log).length;
        const press = (label) => {
          const start = app.log.length; const r0 = app.renders();
          const c = click(app, label);
          const added = app.log.slice(start);
          return { ...c, call: added.find((e) => !e.hook), hookInClick: app.renders() === r0 && added.some((e) => e.hook) };
        };
        const s = press('Save');
        const k = s.found ? press('Cancel') : { found: false };
        const output = `Save called ${s.found ? shownCall(s.call) : '(no Save button)'}; Cancel called ${k.found ? shownCall(k.call) : '(no Cancel button)'}.`;
        goals.hook = renderHooks > 0 && !inHandler && !s.hookInClick && !k.hookInClick;
        goals.save = Boolean(s.call && pathOf(s.call.to) === '/tasks' && s.call.opts && s.call.opts.replace === true);
        goals.cancel = Boolean(k.call && k.call.to === -1);
        if (inHandler || s.hookInClick || k.hookInClick) return fail(goals, 'useNavigate is called inside a handler. Hooks go at the top level of TaskForm; the handlers call the function it returns.', output);
        if (during) return fail(goals, 'navigate ran while TaskForm rendered: call it only in the click handlers.', output);
        if (!s.found || !k.found) return fail(goals, 'Keep the Save and Cancel buttons.', output);
        if (!renderHooks) return fail(goals, `${s.error || k.error ? `Clicking threw: ${(s.error || k.error).message}. ` : ''}Get <code>navigate</code> from <code>useNavigate()</code> at the top of TaskForm.`, output);
        if (s.error) return fail(goals, `Clicking Save threw: ${s.error.message}`, output);
        if (k.error) return fail(goals, `Clicking Cancel threw: ${k.error.message}`, output);
        if (!goals.save) {
          if (!s.call || pathOf(s.call.to) !== '/tasks') return fail(goals, 'Save should go to /tasks.', output);
          if (s.call.opts !== undefined && (s.call.opts === null || typeof s.call.opts !== 'object')) return fail(goals, 'The second argument is an options object, not a bare value.', output);
          return fail(goals, 'Save pushes /tasks, so Back returns to the form. Replace the current entry instead.', output);
        }
        if (!goals.cancel) {
          if (!k.call) return fail(goals, 'Clicking Cancel did not call navigate: it also goes back, given a number of steps.', output);
          if (k.call.to === 1) return fail(goals, '1 goes forward one entry; Back is one step the other way.', output);
          if (typeof k.call.to === 'number') return fail(goals, `${k.call.to} moves ${Math.abs(k.call.to)} entries; Cancel should go back exactly one.`, output);
          return fail(goals, 'Cancel should go back to wherever the form was opened from: pass a number of steps, not a path.', output);
        }
        return { ok: true, goals, output };
      } },
  ];
})();
