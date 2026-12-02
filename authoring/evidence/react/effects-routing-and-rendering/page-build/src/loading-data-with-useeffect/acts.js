window.PEP_GUESS = { correct: 'loop', why: {
  never: 'The array is optional. Leaving it out means: run after every render.',
  once: 'Running once needs <code>[]</code>. With no array the Effect runs after every render.',
  loop: 'No array means it runs after each render. <code>setList</code> gets a new array each time, so the component renders again, and the cycle repeats.',
  error: 'It is valid code. The problem only shows when it runs.' } };
(() => {
  /* Strip comments and string contents so a commented-out line or a string never counts as code. */
  const CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
  /* One macrotask, not clamped like a nested setTimeout(0): lets fake replies, res.json() and re-renders land. */
  const tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const settle = async (n = 8) => { for (let i = 0; i < n; i++) await tick(); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const abortErr = () => new DOMException('The operation was aborted.', 'AbortError');
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg }], msg, output });
  const ASYNC_MSG = 'The function passed to useEffect returned a promise instead of a cleanup function: it is async, or it is an arrow without braces that returns the fetch chain. Give it a plain body with braces and call any async work from inside it.';
  const asyncEffect = (err) => Boolean(err && /cleanup is not a function/.test(err.message));
  /* The read-only App.jsx shown above each editor is appended to the learner's file, as one module. */
  const withApp = (id) => (code) => `${code}\n${document.getElementById(id).value}`;
  const idOf = (url) => (/(\d+)$/.exec(url) || [])[1];
  /* Practice servers on the kit's fake fetch. Past 20 calls a request never settles, so a re-fetch loop stops
     quietly. Aborting a request's signal rejects it with an AbortError, as fetch does. */
  const preview = (getApp, reply, delay) => window.PEP_KIT.fakeFetch((url, init, n) => (n > 20 ? new Promise(() => {}) : new Promise((resolve, reject) => {
    let done = false;
    const t = setTimeout(() => { if (done || getApp().stale) return; done = true; resolve(reply(url)); }, delay(url));
    const s = init && init.signal;
    if (s) { const stop = () => { if (!done) { done = true; clearTimeout(t); reject(abortErr()); } }; if (s.aborted) stop(); else s.addEventListener('abort', stop); }
  })));
  /* The Check's server: each request waits until the check releases it. */
  const deferred = (reply) => {
    const pending = [];
    const f = window.PEP_KIT.fakeFetch((url, init, n) => (n > 20 ? new Promise(() => {}) : new Promise((resolve, reject) => {
      const e = { url, done: false, go: () => resolve(reply(url)) };
      pending.push(e);
      const s = init && init.signal;
      if (s) { const stop = () => { if (!e.done) { e.done = true; reject(abortErr()); } }; if (s.aborted) stop(); else s.addEventListener('abort', stop); }
    })));
    f.release = (re) => { const e = pending.find((x) => !x.done && re.test(x.url)); if (e) { e.done = true; e.go(); } return Boolean(e); };
    return f;
  };

  const TITLES = { 7: 'Login fails on Safari', 8: 'Export drops last row', 9: 'Search ignores accents' };
  const ticketReply = (url) => { const id = idOf(url); return { body: { id: Number(id), title: TITLES[id] || `Ticket ${id}` } }; };
  const NAMES = { 1: 'Ada Lovelace', 2: 'Grace Hopper' };
  const personReply = (url) => { const id = idOf(url); return { body: { id: Number(id), name: NAMES[id] || `Person ${id}` } }; };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    /* Activity 2: Ticket. The preview server replies after 300 ms; requests() counts its calls. */
    { kind: 'editor', root: 'App', names: ['App', 'Ticket'], source: withApp('a2-app'),
      env: (getApp) => { const srv = preview(getApp, ticketReply, () => 300); return { fetch: srv, requests: () => srv.calls.length }; },
      success: 'The ticket loads after the card appears, and only a new ticket id sends another request.',
      evaluate: async (code, { kit, preview: box, mount, click }) => {
        const goals = { load: false, deps: false };
        const srv = deferred(ticketReply);
        let app;
        try { app = mount(code, { env: () => ({ fetch: srv, requests: () => srv.calls.length }) }); } catch (e) { return kit.compileError(e); }
        const card = () => (box.querySelector('article') || box.querySelector('p') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
        const output = () => `Card: "${card()}" · requests: ${srv.calls.map((c) => c.url).join(', ') || 'none'}`;
        await settle();
        if (!srv.calls.length) return fail(goals, 'No request was sent when the card appeared. Call fetch inside the Effect.', output());
        if (!/\/api\/tickets\/7$/.test(srv.calls[0].url)) return fail(goals, `The first request went to ${srv.calls[0].url}. Build the URL from /api/tickets/ and ticketId.`, output());
        srv.release(/7$/); await settle();
        if (srv.calls.length > 1) {
          const listed = /\}\s*,\s*\[[^\]]*\]\s*\)/.test(CLEAN(code));
          return fail(goals, listed
            ? `The array lists a value the Effect itself sets (${srv.calls.length} requests so far): each reply changes it, so the Effect runs again. List only what the Effect reads.`
            : `Storing the ticket rendered the card again, and the Effect ran again after every render (${srv.calls.length} requests so far). Give the Effect a dependency array.`, output());
        }
        if (card() !== TITLES[7]) return fail(goals, `After the reply the card reads "${card()}". Pass the parsed JSON to setTicket.`, output());
        goals.load = true;
        let c = click(app, 'Theme'); await settle();
        if (!c.found) return fail(goals, 'Keep the Theme button in App.jsx.', output());
        if (asyncEffect(c.error)) return fail(goals, ASYNC_MSG, output());
        if (srv.calls.length > 1) return fail(goals, 'The theme change sent a request. The Effect does not read theme, so leave theme out of the array.', output());
        c = click(app, 'Next ticket'); await settle();
        if (asyncEffect(c.error)) return fail(goals, ASYNC_MSG, output());
        if (c.error) return fail(goals, `Next ticket threw: ${c.error.message}`, output());
        if (!srv.calls.some((x) => /\/8$/.test(x.url))) return fail(goals, 'Next ticket sent no request, so the card still shows ticket 7. The Effect reads ticketId: list it in the array.', output());
        srv.release(/\/8$/); await settle();
        if (card() !== TITLES[8]) return fail(goals, `After ticket 8's reply the card reads "${card()}". Pass the parsed JSON to setTicket.`, output());
        if (srv.calls.length > 2) return fail(goals, `${srv.calls.length} requests were sent where 2 were needed. List only what the Effect reads.`, output());
        goals.deps = true;
        return { ok: true, goals, output: output() };
      } },
    { kind: 'mcq', correct: 'cleanup', why: {
      cleanup: 'With a cleanup, the extra development run\'s request is ignored or cancelled before the real run starts, so the screen ends up the same as in production.',
      flag: 'react.dev advises against using refs to stop Effects firing: the flag hides the symptom and leaves the Effect with no cleanup for real re-runs, such as a new ticket.',
      strict: 'That only switches the development check off; the Effect still has no cleanup when it really runs again.',
      array: 'With no array the Effect runs after every render, so it sends more requests, not fewer.' } },
    /* Activity 4 (final): Assignee. Preview: person 1 replies after 1500 ms, person 2 after 300 ms. */
    { kind: 'editor', root: 'App', names: ['App', 'Assignee'], source: withApp('a4-app'),
      env: (getApp) => ({ fetch: preview(getApp, personReply, (url) => (idOf(url) === '1' ? 1500 : 300)) }),
      success: 'Each person loads, and a reply that arrives after a newer request no longer reaches the screen.',
      evaluate: async (code, { kit, preview: box, mount, click, rejections }) => {
        const goals = { load: false, stale: false, deps: false };
        /* Run 1: person 1 alone, in a scratch element, ticks load. */
        const s1 = deferred(personReply);
        const scratch = document.createElement('div');
        try {
          const one = mount(code, { into: scratch, env: () => ({ fetch: s1 }) });
          await settle(); s1.release(/\/1$/); await settle();
          goals.load = (scratch.querySelector('p') || { textContent: '' }).textContent.trim() === NAMES[1];
          one.dispose();
        } catch (e) { return kit.compileError(e); }
        /* Run 2: the switch, on a fresh server. */
        const srv = deferred(personReply);
        let app;
        try { app = mount(code, { env: () => ({ fetch: srv }) }); } catch (e) { return kit.compileError(e); }
        const text = () => (box.querySelector('p') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
        const output = () => `Card: "${text()}" · requests: ${srv.calls.map((c) => c.url).join(', ') || 'none'}`;
        await settle();
        if (!srv.calls.length) return fail(goals, 'No request was sent when the card appeared. Call fetch inside the Effect.', output());
        if (!/\/api\/people\/1$/.test(srv.calls[0].url)) return fail(goals, `The first request went to ${srv.calls[0].url}. Build the URL from /api/people/ and personId.`, output());
        if (text() !== 'Loading') return fail(goals, `Before any reply the card reads "${text()}". It should read Loading.`, output());
        const c = click(app, 'Show person 2'); await settle();
        if (!c.found) return fail(goals, 'Keep the Show person 2 button in App.jsx.', output());
        if (asyncEffect(c.error)) return fail(goals, ASYNC_MSG, output());
        if (c.error) return fail(goals, `Show person 2 threw: ${c.error.message}`, output());
        if (!srv.calls.some((x) => /\/2$/.test(x.url))) return fail(goals, 'Show person 2 sent no request, so the card keeps person 1. The Effect reads personId: list it in the array.', output());
        goals.deps = true;
        srv.release(/\/2$/); await settle();
        if (text() !== NAMES[2]) return fail(goals, `After person 2's reply the card reads "${text()}". Pass the parsed JSON to setPerson.`, output());
        srv.release(/\/1$/); await settle();
        const extra = srv.calls.length > 2;
        if (extra) goals.deps = false;
        if (text() !== NAMES[2]) return fail(goals, `Person 1's late reply replaced ${NAMES[2]} with "${text()}". Return a cleanup from the Effect that marks the old request as stale, and skip setPerson for it.`, output());
        goals.stale = true;
        if (extra) return fail(goals, `${srv.calls.length} requests were sent where 2 were needed. Check the dependency array.`, output());
        /* An abort with no catch rejects unhandled; the engine adds it to rejections a task later. */
        await wait(30);
        if (rejections.some((r) => /AbortError/.test(r))) return fail(goals, 'Switching to person 2 aborted person 1\'s request, and the AbortError that request rejected with was never caught. Catch it and ignore an AbortError.', output());
        return { ok: true, goals, output: output() };
      } },
  ];
})();
