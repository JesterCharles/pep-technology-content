window.PEP_GUESS = { correct: 'zero', why: {
  two: 'Red\'s taps are held by the <code>useState</code> that Red\'s call ran; Blue\'s call runs <code>useState(0)</code> again for Blue.',
  zero: 'Blue\'s call runs <code>useState(0)</code> afresh, so Blue starts from the initial value, whatever Red has done.',
  one: 'Blue has not been tapped, and nothing connects it to Red.',
  error: 'Any number of components can call the same Hook.' } };
(() => {
  /* Strip comments and string contents so a commented-out line or a string never counts as code. */
  const CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
  /* One macrotask, not clamped like a nested setTimeout(0): lets fake replies, res.json() and re-renders land. */
  const tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const settle = async (n = 8) => { for (let i = 0; i < n; i++) await tick(); };
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg }], msg, output });
  const withApp = (id) => (code) => `${code}\n${document.getElementById(id).value}`;
  /* [start, end) of a top-level function, or a const/let/var arrow, named `name`, in cleaned code; null if absent. */
  const span = (code, name) => {
    const m = new RegExp(`\\bfunction\\s+${name}\\b|\\b(?:const|let|var)\\s+${name}\\s*=`).exec(code);
    if (!m) return null;
    const match = (open, close, at) => { let d = 0; for (let j = at; j < code.length; j++) { if (code[j] === open) d++; else if (code[j] === close && --d === 0) return j; } return -1; };
    let i = m.index + m[0].length;
    while (i < code.length && /\s/.test(code[i])) i++;
    if (/^async\b/.test(code.slice(i))) { i += 5; while (i < code.length && /\s/.test(code[i])) i++; }
    if (code[i] === '(') i = match('(', ')', i) + 1;
    else if (/^function\b/.test(code.slice(i))) { i = code.indexOf('(', i); i = match('(', ')', i) + 1; }
    else if (/[A-Za-z_$]/.test(code[i])) { while (/[\w$]/.test(code[i])) i++; }
    const s = code.indexOf('{', i);
    if (s < 0) return null;
    return [m.index, match('{', '}', s) + 1];
  };
  const inside = (code, name) => { const sp = span(code, name); return sp ? code.slice(sp[0], sp[1]) : ''; };
  const outside = (code, name) => { const sp = span(code, name); return sp ? code.slice(0, sp[0]) + code.slice(sp[1]) : code; };
  const defines = (code, name) => new RegExp(`\\bfunction\\s+${name}\\b|\\b(?:const|let|var)\\s+${name}\\s*=`).test(code);
  /* Feeds server: weather and news. Past 20 calls a request never settles, so a re-fetch loop stops quietly. */
  const FEEDS = (url) => (/weather/.test(url) ? { body: { temp: 18 } } : /news/.test(url) ? { body: { headline: 'Library opens late' } } : { status: 404, body: {} });
  const feeds = (getApp, delay) => window.PEP_KIT.fakeFetch((url, init, n) => (n > 20 ? new Promise(() => {}) : delay
    ? new Promise((resolve) => { setTimeout(() => { if (!getApp().stale) resolve(FEEDS(url)); }, delay); })
    : FEEDS(url)));

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    /* Activity 2: useToggle. Bulb starts off, Fan on; each click flips only its own button. */
    { kind: 'editor', root: 'App', names: ['App', 'useToggle', 'Bulb', 'Fan'], source: withApp('a2-app'),
      success: 'Bulb and Fan now share one toggle Hook, and each keeps its own value.',
      evaluate: (code, { kit, preview: box, mount, click }) => {
        const goals = { hook: false, both: false };
        const c = CLEAN(code);
        const missing = () => (/\bfunction\s+[a-z]\w*\s*\([^)]*\)\s*\{[\s\S]*?\buseState\s*\(/.test(c.replace(/\bfunction\s+(Bulb|Fan|App)\b[\s\S]*$/, ''))
          ? 'There is no function named useToggle yet. A function that calls Hooks is a Hook, and its name must start with use.'
          : 'There is no function named useToggle yet. Write it above Bulb.');
        let app;
        try { app = mount(code); } catch (e) {
          if (!defines(c, 'useToggle')) return fail(goals, missing());
          return kit.compileError(e);
        }
        if (typeof app.exports.useToggle !== 'function') return fail(goals, missing());
        const out = outside(c, 'useToggle');
        if ((out.match(/\buseToggle\s*\(/g) || []).length < 2 || /\buseState\s*\(/.test(out)) return fail(goals, 'useToggle should be called from both Bulb and Fan. Replace each component\'s own state with a call to it.');
        const show = () => [...box.querySelectorAll('button')].map((b) => b.textContent.replace(/\s+/g, ' ').trim()).join(' | ');
        const start = show();
        const c1 = click(app, 'button');
        const one = show();
        const fan = box.querySelectorAll('button')[1];
        const before = app.errors.length;
        if (fan) fan.click();
        const err = c1.error || app.errors[before] || null;
        const two = show();
        const output = `Start: ${start} / after Bulb: ${one} / after Fan: ${two}`;
        if (err) return fail(goals, `Clicking a button threw: ${err.message}`, output);
        if (start !== 'Bulb: off | Fan: on') return fail(goals, `It starts as "${start}". Fan should start on: useToggle ignores the starting value it is given.`, output);
        if (one === start) return fail(goals, 'Clicking Bulb changed nothing: useToggle must keep the value in state, so a flip renders again.', output);
        goals.hook = true;
        if (one !== 'Bulb: on | Fan: on' || two !== 'Bulb: on | Fan: off') return fail(goals, 'Each button should flip only itself: Bulb, then Fan, should read "Bulb: on | Fan: on", then "Bulb: on | Fan: off".', output);
        goals.both = true;
        return { ok: true, goals, output };
      } },
    { kind: 'mcq', correct: 'tax', why: {
      orders: 'It needs state for the orders and an Effect to fetch them, so it calls Hooks and must be a Hook.',
      width: 'State for the width and an Effect that listens for resizes: it calls Hooks, a good custom Hook.',
      tax: 'It only computes from its input, with no state and no Effect, so it calls no Hooks; a plain function is enough.',
      panel: 'Remembering a value between renders needs <code>useState</code>, so it calls a Hook.' } },
    /* Activity 4 (final): useJson. Preview server replies after 300 ms. */
    { kind: 'editor', root: 'App', names: ['App', 'useJson', 'Weather', 'News'], source: withApp('a4-app'),
      env: (getApp) => ({ fetch: feeds(getApp, 300) }),
      success: 'Weather and News now load through one Hook, and each gets its own request and data.',
      evaluate: async (code, { kit, preview: box, mount }) => {
        const goals = { hook: false, weather: false, news: false };
        const c = CLEAN(code);
        const NO_HOOK = 'There is no function named useJson yet. Write it above Weather.';
        let srv; let app;
        try { app = mount(code, { env: (getApp) => { srv = feeds(getApp, 0); return { fetch: srv }; } }); } catch (e) {
          if (!defines(c, 'useJson')) return fail(goals, NO_HOOK);
          return kit.compileError(e);
        }
        await settle();
        const ps = [...box.querySelectorAll('p')].map((p) => p.textContent.replace(/\s+/g, ' ').trim());
        const output = `Weather: ${ps[0] ?? '(nothing)'} · News: ${ps[1] ?? '(nothing)'} · requests: ${srv.calls.length}`;
        if (typeof app.exports.useJson !== 'function') return fail(goals, NO_HOOK, output);
        const hook = inside(c, 'useJson');
        if (srv.calls.length > 2) {
          return fail(goals, /\}\s*,\s*\[[^\]]*\]\s*\)/.test(hook)
            ? `useJson's Effect lists a value it sets, so every stored reply runs it again (${srv.calls.length} requests). List only url in the array.`
            : `useJson's Effect has no dependency array, so every stored reply renders again and fetches again (${srv.calls.length} requests). List url in the array.`, output);
        }
        goals.hook = /\buseEffect\s*\(/.test(hook) && /\buseState\s*\(/.test(hook);
        const w = inside(c, 'Weather'); const n = inside(c, 'News');
        const own = (s) => /\buse(State|Effect)\s*\(/.test(s);
        const uses = (s) => /\buseJson\s*\(/.test(s);
        goals.weather = uses(w) && !own(w) && ps[0] === '18 °C';
        goals.news = uses(n) && !own(n) && ps[1] === 'Library opens late';
        if (own(w) || own(n)) return fail(goals, `${own(n) ? 'News' : 'Weather'} still keeps its own state and Effect. Get its data from useJson instead.`, output);
        if (srv.calls.length && srv.calls.every((x) => /weather/.test(x.url))) { goals.news = false; return fail(goals, 'News shows the weather data: useJson always loads /api/weather. Fetch the url its caller passes.', output); }
        if (!goals.hook) return fail(goals, 'useJson should keep the data in state and load it in an Effect.', output);
        if (!goals.weather) return fail(goals, `Weather reads "${ps[0] ?? ''}". It should show 18 °C from /api/weather.`, output);
        if (!goals.news) return fail(goals, `News reads "${ps[1] ?? ''}". It should show the headline from /api/news.`, output);
        /* Near miss: right result, but the Effect's array leaves out the Hook's parameter, so a new url would not load. */
        const param = (/(?:\bfunction\s+useJson\s*\(\s*|\buseJson\s*=\s*(?:async\s*)?\(?\s*)([A-Za-z_$][\w$]*)/.exec(c) || [])[1] || 'url';
        const arrays = [...hook.matchAll(/\[([^\[\]]*)\]\s*\)/g)];
        const deps = arrays.length ? arrays[arrays.length - 1][1] : '';
        if (!new RegExp(`\\b${param}\\b`).test(deps)) return { ok: false, near: true, goals, msg: `Weather and News both load, but list ${param} in the dependency array, so a new url loads again.`, output };
        return { ok: true, goals, output };
      } },
  ];
})();
