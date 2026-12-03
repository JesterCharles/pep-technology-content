window.PEP_GUESS = { correct: 'token', why: {
  encrypted: 'localStorage is not encrypted, and scripts on the page read it directly.',
  token: 'Any script running on the page can read localStorage, so an XSS flaw can steal the token and send it anywhere.',
  signed: 'A signature stops tampering. It does not stop someone from reading or reusing the token.',
  error: 'The browser cannot tell your scripts apart from an injected one on the same page.' } };
(() => {
  const header = (h, name) => (!h ? undefined : typeof h.get === 'function' ? (h.get(name) ?? undefined) : Object.entries(h).find(([x]) => x.toLowerCase() === name.toLowerCase())?.[1]);
  const asText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const jsEditor = (def) => ({
    kind: 'editor', previewName: 'Output',
    source: () => 'function App() { return <p>Press Check to run your functions against a fake fetch.</p>; }',
    liveNote: 'Nothing runs while you type. Press Check to run your functions against a fake fetch.',
    ...def });
  /* The POST /api/login request, checked once for the shape a login needs. */
  const checkLogin = (call, problems, who) => {
    let ok = true;
    if (!call || call.url !== '/api/login' || String(call.init.method || 'GET').toUpperCase() !== 'POST') { problems.push({ kind: 'error', msg: `${who} should POST to /api/login.` }); return false; }
    if (call.init.credentials !== 'include') { problems.push({ kind: 'error', msg: `${who} should include credentials, so the cookie is stored.` }); ok = false; }
    let b = null;
    try { b = JSON.parse(call.init.body); } catch (e) { problems.push({ kind: 'error', msg: 'Send the login body as JSON: pass the object through JSON.stringify.' }); ok = false; }
    if (b && (b.email !== 'a@b.c' || b.password !== 'pw')) { problems.push({ kind: 'error', msg: 'The JSON body should hold email and password.' }); ok = false; }
    if (!/json/.test(header(call.init.headers, 'Content-Type') || '')) { problems.push({ kind: 'error', msg: 'Add a Content-Type header set to application/json to the login request.' }); ok = false; }
    return ok;
  };
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'mcq', correct: 'swap', why: {
      swap: 'An HttpOnly cookie is hidden from scripts, but the browser sends it by itself, so a forged cross-site request carries it. A JWT in localStorage is not sent automatically, but any script on the page can read it.',
      'cookie-xss': 'It is the other way round: HttpOnly hides the cookie from scripts, and the browser attaches it to cross-site requests by itself.',
      none: 'Each choice trades one exposure for another: the cookie is sent automatically, and the localStorage token can be read by scripts.',
      'both-csrf': 'The browser attaches the cookie to requests by itself, but your own code adds the JWT, so a forged cross-site request does not carry it.' } },
    jsEditor({ key: 3,
      success: 'The login handles both outcomes, and each later request carries its credential.',
      evaluate: async (code, { kit }) => {
        let fns;
        try { fns = kit.runJs(code, ['loginWithCookie', 'getOrders', 'getOrdersWithJwt']); } catch (e) { return kit.compileError(e); }
        if (!fns.loginWithCookie || !fns.getOrders || !fns.getOrdersWithJwt) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep all three function names.' }] };
        const problems = []; const lines = [];
        const goals = { login: false, result: false, cookie: false, jwt: false };
        const miss = { login: false, result: false };
        const ok = kit.fakeFetch(() => ({ status: 200, body: { id: 1, name: 'Ada', role: 'USER' } }));
        try {
          const r = await fns.loginWithCookie(ok, 'a@b.c', 'pw');
          const c = ok.calls[0];
          lines.push(`login request: ${c ? c.init.method + ' ' + c.url + ', credentials: ' + c.init.credentials : 'none'}`);
          lines.push(`login result: ${JSON.stringify(r)}`);
          miss.login = !checkLogin(c, problems, 'Login');
          if (!r || r.user?.name !== 'Ada') { problems.push({ kind: 'error', msg: 'A successful login should return { user } from the response.' }); miss.result = true; }
        } catch (e) { problems.push({ kind: 'error', msg: `Login threw: ${e.message}` }); miss.login = miss.result = true; }
        const bad = kit.fakeFetch(() => ({ status: 401, body: { title: 'Unauthorized' } }));
        try {
          const r = await fns.loginWithCookie(bad, 'a@b.c', 'no');
          lines.push(`failed login: ${JSON.stringify(r)}`);
          if (!r || !r.error || r.user) { problems.push({ kind: 'error', msg: 'A 401 should return { error } with a message.' }); miss.result = true; }
        } catch (e) { problems.push({ kind: 'error', msg: `Failed login threw: ${e.message}. Return { error } instead.` }); miss.result = true; }
        goals.login = !miss.login; goals.result = !miss.result;
        const a = kit.fakeFetch(() => ({ status: 200, body: [] }));
        try { await fns.getOrders(a); } catch (e) { /* reported below */ }
        goals.cookie = a.calls[0]?.init?.credentials === 'include';
        if (!goals.cookie) problems.push({ kind: 'error', msg: 'getOrders should include credentials, so the cookie is sent.' });
        const b = kit.fakeFetch(() => ({ status: 200, body: [] }));
        try { await fns.getOrdersWithJwt(b, 'abc'); } catch (e) { /* reported below */ }
        const auth = header(b.calls[0]?.init?.headers, 'Authorization');
        lines.push(`JWT request Authorization: ${auth}`);
        goals.jwt = auth === 'Bearer abc';
        if (!goals.jwt) problems.push({ kind: 'error', msg: `The Authorization header is "${auth}". It should be Bearer, a space, then the token.` });
        return { ok: !problems.length, goals, problems, output: lines.join('\n') };
      } }),
    jsEditor({ key: 4,
      success: 'Sign-in keeps only the user, and the app gets the user back on load.',
      evaluate: async (code, { kit }) => {
        const writes = [];
        const store = { setItem: (k, v) => writes.push(`${k}=${v}`), getItem: () => null, removeItem: () => {}, clear: () => {} };
        const load = () => kit.runJs(code, ['signIn', 'restoreOnLoad', 'state'], { localStorage: store, sessionStorage: store, document: { cookie: '' } });
        let first;
        try { first = load(); } catch (e) { return kit.compileError(e); }
        if (!first.signIn || !first.restoreOnLoad || !first.state) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep state, signIn and restoreOnLoad.' }] };
        const problems = []; const lines = [];
        const goals = { post: false, keep: false, restore: false };
        /* sign-in that works */
        let f = load();
        const ok = kit.fakeFetch(() => ({ status: 200, body: { id: 1, name: 'Ada', role: 'USER' } }));
        let postOk = false;
        try { await f.signIn(ok, 'a@b.c', 'pw'); postOk = checkLogin(ok.calls[0], problems, 'signIn'); } catch (e) { problems.push({ kind: 'error', msg: `signIn threw: ${e.message}` }); }
        lines.push(`after sign-in: ${JSON.stringify(f.state)}`);
        let keepOk = true;
        if (!f.state.user || f.state.user.name !== 'Ada') { problems.push({ kind: 'error', msg: 'After a successful sign-in, state.user should hold the user from the response.' }); keepOk = false; }
        if (JSON.stringify(f.state).includes('pw') || writes.some((w) => w.includes('pw'))) { problems.push({ kind: 'error', msg: 'The password must not be kept: not in state, and not in browser storage. Keep the user and let the session credential do the work.' }); keepOk = false; }
        /* sign-in refused */
        f = load();
        const bad = kit.fakeFetch(() => ({ status: 401, body: { title: 'Unauthorized' } }));
        try { await f.signIn(bad, 'a@b.c', 'no'); } catch (e) { problems.push({ kind: 'error', msg: `A refused sign-in threw: ${e.message}. Check res.ok before reading the body.` }); keepOk = false; }
        lines.push(`after a 401: ${JSON.stringify(f.state)}`);
        if (f.state.user) { problems.push({ kind: 'error', msg: 'After a 401, nobody should be signed in: keep the user only when the response is ok.' }); keepOk = false; }
        /* restore on load */
        let restoreOk = true;
        f = load();
        const me = kit.fakeFetch(() => ({ status: 200, body: { id: 1, name: 'Ada', role: 'USER' } }));
        try { await f.restoreOnLoad(me); } catch (e) { problems.push({ kind: 'error', msg: `restoreOnLoad threw: ${e.message}` }); restoreOk = false; }
        const mc = me.calls[0];
        lines.push(`restore request: ${mc ? String(mc.init.method || 'GET') + ' ' + mc.url + ', credentials: ' + mc.init.credentials : 'none'}; state ${JSON.stringify(f.state)}`);
        if (!mc || mc.url !== '/api/me' || String(mc.init.method || 'GET').toUpperCase() !== 'GET') { problems.push({ kind: 'error', msg: 'restoreOnLoad should GET /api/me.' }); restoreOk = false; }
        else if (mc.init.credentials !== 'include') { problems.push({ kind: 'error', msg: 'restoreOnLoad should include credentials, so the cookie is sent.' }); restoreOk = false; }
        if (!f.state.user || f.state.user.name !== 'Ada') { problems.push({ kind: 'error', msg: 'After restoreOnLoad, state.user should hold the user from the response.' }); restoreOk = false; }
        f = load();
        const anon = kit.fakeFetch(() => ({ status: 401, body: { title: 'Unauthorized' } }));
        try { await f.restoreOnLoad(anon); if (f.state.user) { problems.push({ kind: 'error', msg: 'With no session, restoreOnLoad should leave nobody signed in.' }); restoreOk = false; } } catch (e) { problems.push({ kind: 'error', msg: `restoreOnLoad threw on a 401: ${e.message}. Check res.ok first.` }); restoreOk = false; }
        goals.post = postOk; goals.keep = keepOk; goals.restore = restoreOk;
        const seen = new Set();
        const uniq = problems.filter((p) => !seen.has(p.msg) && seen.add(p.msg));
        return { ok: !uniq.length, goals, problems: uniq, msg: uniq[0] && asText(uniq[0].msg), output: lines.join('\n') };
      } }),
  ];
})();
