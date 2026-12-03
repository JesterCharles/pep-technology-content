window.PEP_GUESS = { correct: 'order', why: {
  catch: '<code>fetch</code> does not reject just because the status is outside 200 to 299, so the catch does not run for a 404.',
  retry: '<code>fetch</code> does not retry on its own.',
  reload: 'Nothing about a refused reply reloads the page.',
  order: 'The promise resolves for a 404, so the error body flows into <code>setOrder</code> unless you check <code>res.ok</code>.' } };
(() => {
  /* Strip comments and string contents so a commented-out line or a string never counts as code. */
  const CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
  /* One macrotask, not clamped like a nested setTimeout(0): lets fake replies, res.json() and re-renders land. */
  const tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const settle = async (n = 8) => { for (let i = 0; i < n; i++) await tick(); };
  const abortErr = () => new DOMException('The operation was aborted.', 'AbortError');
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg }], msg, output });
  const withApp = (id) => (code) => `${code}\n${document.getElementById(id).value}`;
  const last = (url) => url.split('/').pop();
  const ERR = 'Could not load.';
  /* A route returns a reply ({ status, body } or { raw }) or an Error, which the fake fetch rejects with. */
  const REVIEWS = {
    north: () => ({ body: [{ id: 1 }, { id: 2 }, { id: 3 }] }),
    east: () => ({ status: 500, body: { message: 'Server error' } }),
    south: () => ({ status: 404, body: { message: 'Not found' } }),
    west: () => new TypeError('Failed to fetch'),
    elm: () => ({ raw: '<html>oops' }),
  };
  const INVOICES = {
    acme: () => ({ body: [{ id: 1 }, { id: 2 }] }),
    birch: () => ({ body: [] }),
    cedar: () => ({ status: 503, body: { message: 'Down' } }),
    dune: () => new TypeError('Failed to fetch'),
    elm: () => ({ raw: '<html>' }),
  };
  const route = (table) => (url) => (table[last(url)] || (() => ({ status: 404, body: { message: 'Not found' } })))();
  /* Preview server: replies after delay(url) ms, but only once activity n is on screen, so a reply (or a rejection
     the learner's code leaves uncaught) lands while this editor is the one in view. Past 20 calls a request never
     settles. Aborting a request's signal rejects it with an AbortError, as fetch does. */
  const preview = (n, getApp, reply, delay) => window.PEP_KIT.fakeFetch((url, init, count) => (count > 20 ? new Promise(() => {}) : new Promise((resolve, reject) => {
    let done = false; let t = 0;
    const fire = () => { if (done || getApp().stale) return; done = true; const r = reply(url); if (r instanceof Error) reject(r); else resolve(r); };
    const start = () => { if (done || getApp().stale) return; if (document.getElementById(`activity-${n}`).hidden) { t = setTimeout(start, 150); return; } t = setTimeout(fire, delay(url)); };
    start();
    const s = init && init.signal;
    if (s) { const stop = () => { if (!done) { done = true; clearTimeout(t); reject(abortErr()); } }; if (s.aborted) stop(); else s.addEventListener('abort', stop); }
  })));
  /* Check servers: instant replies, or replies that wait until the check releases them. */
  const instant = (reply) => window.PEP_KIT.fakeFetch((url, init, n) => (n > 20 ? new Promise(() => {}) : reply(url)));
  const deferred = (reply) => {
    const pending = [];
    const f = window.PEP_KIT.fakeFetch((url, init, n) => (n > 20 ? new Promise(() => {}) : new Promise((resolve, reject) => {
      const e = { url, done: false, go: () => { const r = reply(url); if (r instanceof Error) reject(r); else resolve(r); } };
      pending.push(e);
      const s = init && init.signal;
      if (s) { const stop = () => { if (!e.done) { e.done = true; reject(abortErr()); } }; if (s.aborted) stop(); else s.addEventListener('abort', stop); }
    })));
    f.release = (re) => { const e = pending.find((x) => !x.done && re.test(x.url)); if (e) { e.done = true; e.go(); } return Boolean(e); };
    return f;
  };
  /* Mounts the learner's component alone with one prop value in a scratch element, settles, and returns its text. */
  const one = async (mount, code, comp, prop, value, table) => {
    const into = document.createElement('div');
    const harness = `${code}\nfunction CheckOne() {\n  return <${comp} ${prop}="${value}" />;\n}`;
    const app = mount(harness, { into, root: 'CheckOne', names: ['CheckOne', comp], wrap: false, env: () => ({ fetch: instant(route(table)) }) });
    await settle();
    const text = into.textContent.replace(/\s+/g, ' ').trim();
    app.dispose();
    return text;
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    /* Activity 2: Reviews. Preview: north 200 with three reviews, east 500, west fails, elm's body is not JSON. */
    { kind: 'editor', root: 'App', names: ['App', 'Reviews'], source: withApp('a2-app'),
      env: (getApp) => ({ fetch: preview(2, getApp, route(REVIEWS), () => 300) }),
      success: 'A refused reply and a failed request now both reach the error screen, and good replies still show their reviews.',
      evaluate: async (code, { kit, preview: box, mount }) => {
        const goals = { ok: false, fail: false };
        const res = {};
        try { for (const shop of Object.keys(REVIEWS)) res[shop] = await one(mount, code, 'Reviews', 'shop', shop, REVIEWS); } catch (e) { return kit.compileError(e); }
        try { mount(code, { env: () => ({ fetch: instant(route(REVIEWS)) }) }); await settle(); } catch (e) { /* the scratch runs above decide */ }
        const output = `north: ${res.north} · east: ${res.east} · south: ${res.south} · west: ${res.west} · elm: ${res.elm}`;
        goals.ok = res.east === ERR && res.south === ERR;
        goals.fail = res.west === ERR && res.elm === ERR;
        if (res.north !== 'Reviews: 3') return fail(goals, `north's three reviews now read "${res.north}". A reply in 200-299 should still show its reviews.`, output);
        if (/^Reviews:/.test(res.east) || /^Reviews:/.test(res.south)) {
          const one404 = /\bstatus\s*[!=]==?\s*\d/.test(CLEAN(code));
          return fail(goals, one404
            ? `Only one status is handled: east's 500 still shows "${res.east}". res.ok is false for every status outside 200-299.`
            : `east's 500 reply was counted as reviews ("${res.east}"): fetch resolves for any status. Check res.ok before you read the body.`, output);
        }
        if (res.east === 'Loading…') return fail(goals, 'east never left Loading: the error you threw was never caught. Catch it and show the error screen.', output);
        if (res.west === 'Loading…') return fail(goals, 'west never left Loading: when fetch itself rejects, nothing sets the error status. Catch the failure.', output);
        if (res.elm === 'Loading…') return fail(goals, 'elm\'s reply is not valid JSON, so res.json() rejected outside your catch.', output);
        if (!goals.ok || !goals.fail) return fail(goals, `Every refused reply and failed request should show "${ERR}" (east reads "${res.east}", west "${res.west}", elm "${res.elm}").`, output);
        return { ok: true, goals, output };
      } },
    /* Activity 3 (final): Invoices. Preview: acme 200 with two invoices after 1200 ms, birch [] and cedar 503 after 200 ms. */
    { kind: 'editor', root: 'App', names: ['App', 'Invoices'], source: withApp('a3-app'),
      env: (getApp) => ({ fetch: preview(3, getApp, route(INVOICES), (url) => (last(url) === 'acme' ? 1200 : 200)) }),
      success: 'Refusals and failures reach the error screen, a cancelled request shows nothing new, and an empty list says so.',
      evaluate: async (code, { kit, preview: box, mount, click }) => {
        const res = {};
        try { for (const client of Object.keys(INVOICES)) res[client] = await one(mount, code, 'Invoices', 'client', client, INVOICES); } catch (e) { return kit.compileError(e); }
        /* The switch: acme's request is still open when birch is clicked, so the cleanup aborts it. */
        const srv = deferred(route(INVOICES));
        let app;
        try { app = mount(code, { env: () => ({ fetch: srv }) }); } catch (e) { return kit.compileError(e); }
        const card = () => (box.querySelector('p') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
        await settle();
        const c = click(app, 'birch'); await settle();
        if (!c.found) return { ok: false, goals: {}, problems: [{ kind: 'error', msg: 'Keep the client buttons in App.jsx.' }] };
        res.switch = card();
        srv.release(/birch$/); await settle();
        const output = `acme: ${res.acme} · birch: ${res.birch} · cedar: ${res.cedar} · dune: ${res.dune} · elm: ${res.elm} · acme then birch, before birch's reply: ${res.switch}`;
        const goals = { ok: res.cedar === ERR, abort: res.switch === 'Loading…', empty: /\bno invoices\b/i.test(res.birch || '') };
        if (res.acme !== 'Invoices: 2') return fail(goals, `acme's two invoices now read "${res.acme}". A list with items should still show its count.`, output);
        const real = ['dune', 'elm'].find((k) => res[k] !== ERR);
        if (real) return fail(goals, `${real}'s request failed, but it shows "${res[real]}": a real failure must still show the error screen.`, output);
        if (!goals.ok) return fail(goals, `cedar's 503 reply shows "${res.cedar}": fetch resolves for any status. Check res.ok before you read the body.`, output);
        if (!goals.abort) return fail(goals, `Switching to birch cancelled acme's request, and that showed "${res.switch}". A cancelled request is not a failure: check the error's name and skip it.`, output);
        if (!goals.empty) return fail(goals, `birch's empty list shows "${res.birch}". An empty list is a success with nothing in it: say "No invoices yet."`, output);
        return { ok: true, goals, output };
      } },
  ];
})();
