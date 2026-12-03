window.PEP_GUESS = { correct: 'three', why: {
  three: 'These are the three triggers taught in this course: a state update, a parent re-render, and a changed context value.',
  local: 'Changing a local variable never asks React to render.',
  events: 'These only cause a render if a handler or Effect sets state.',
  mutate: 'Mutating an array and passing it back gives React the same object, so it may skip the render.' } };
(() => {
  /* Activity 5: the starter's useState is wrapped to snapshot the first state value, so the check can tell a
     mutation of state from a new object. */
  const st = { snap: null, json: '' };
  const wrapState = (getApp) => ({
    useState: (init) => {
      const pair = getApp().useState(init);
      if (st.snap === null) { st.snap = pair[0]; st.json = JSON.stringify(pair[0]); }
      let latest = pair[0];
      return [pair[0], (next) => { const v = typeof next === 'function' ? next(latest) : next; if (Object.is(v, latest)) return; latest = v; pair[1](v); }];
    } });
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'mcq', correct: 'status', why: {
      status: 'A failed save still resolves, with an error body, so the code treated that body as data. Check <code>res.ok</code> before reading it.',
      imm: 'Nothing in the symptom is a stale screen. The list shows <code>undefined</code> because the wrong thing was added.',
      deps: 'Nothing in the symptom points at an Effect running too often or too rarely.',
      key: 'Keys decide which row keeps its state. They do not change what value gets added to the list.' } },
    { kind: 'mcq', correct: 'id', why: {
      id: 'It re-runs only when <code>id</code> changes, instead of after every render.',
      memo: '<code>memo</code> does not change how Effects run, and its own state still renders it.',
      empty: 'That stops the loop, but a new <code>id</code> would never fetch.',
      drop: 'Then the screen would never get the data.' } },
    { kind: 'mcq', correct: 'context', why: {
      context: 'It is widely needed and it changes, and a changed context value re-renders the components that read it.',
      toolbar: 'Other screens could not read it.',
      global: 'Changing it would not trigger any re-render, so screens would go stale.',
      props: 'That is prop drilling. It works, but it is the case context exists to solve.' } },
    { kind: 'editor', key: 5, root: 'Todos', names: ['Todos'], env: (getApp) => wrapState(getApp),
      success: 'Two common bugs, fixed in one component.',
      evaluate: (code, ctx) => {
        st.snap = null; st.json = '';
        let app;
        try { app = ctx.mount(code); } catch (e) { return ctx.kit.compileError(e); }
        const problems = [];
        const goals = { key: true, toggle: true };
        if (/key\s*=\s*\{\s*(i|index)\s*\}/.test(code) || /Math\.random/.test(code)) { problems.push({ kind: 'error', msg: 'The key is still an index or random. Use a value that belongs to each todo.' }); goals.key = false; }
        const texts = () => app.buttons().map((b) => b.textContent).join(' | ');
        const before = texts();
        const c = ctx.click(app, 'button');
        if (c.error) problems.push({ kind: 'error', msg: `A click handler threw: ${c.error.message || c.error}` });
        const after = texts();
        if (st.snap !== null && JSON.stringify(st.snap) !== st.json) { problems.push({ kind: 'error', msg: 'toggle changed a todo that is already in state. Copy that todo with spread and change the copy, inside a new array.' }); goals.toggle = false; }
        (app.warnings || []).forEach((msg) => { problems.push({ kind: 'error', msg }); goals.key = false; });
        if (before !== 'Learn: open | Build: open') { problems.push({ kind: 'error', msg: `It starts as "${before}".` }); goals.toggle = false; }
        if (after !== 'Learn: done | Build: open') { problems.push({ kind: 'error', msg: `After clicking the first button, it reads "${after}".` }); goals.toggle = false; }
        return { ok: !problems.length, goals, problems, output: `Before: ${before}\nAfter click: ${after}` };
      } },
  ];
})();
