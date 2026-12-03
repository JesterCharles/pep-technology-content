window.PEP_GUESS = { correct: 'message', why: {
  signout: 'That throws away a valid session, and they would be refused again after signing in.',
  retry: 'A 403 is a decision, not a temporary failure, so retrying wastes requests.',
  blank: 'People need to know what happened.',
  message: 'The server knows who they are and refuses this action. Signing in again would not change anything.' } };
(() => {
  const jsEditor = (def) => ({
    kind: 'editor', previewName: 'Output',
    source: () => 'function App() { return <p>Press Check to run your functions with stand-in callbacks.</p>; }',
    liveNote: 'Nothing runs while you type. Press Check to run your functions with stand-in callbacks.',
    ...def });
  const location = () => ({ pathname: '/orders', search: '', hash: '', state: null, key: 'default' });
  /* Callbacks that record each call, shared by both editors. */
  const recorder = () => {
    const log = { clear: 0, nav: [], not: 0 };
    const loc = location();
    return { log, loc, handlers: { clearAuth: () => { log.clear += 1; }, navigate: (to, opts) => { log.nav.push({ to, opts }); }, showNotAllowed: () => { log.not += 1; }, location: loc } };
  };
  const fromOk = (n, loc) => { const from = n.opts?.state?.from; return from === loc || (typeof from === 'string' && from.startsWith('/orders')) || (from && typeof from === 'object' && from.pathname === '/orders'); };
  const describe = (status, log) => `${status}: clearAuth ${log.clear}x, navigate ${JSON.stringify(log.nav)}, showNotAllowed ${log.not}x`;

  /* The page's own handleStatus, provided to Activity 4 and not shown in its starter, so Activity 3's answer is never displayed. */
  const pageHandleStatus = (status, { clearAuth, navigate, showNotAllowed, location }) => {
    if (status === 401) { clearAuth(); navigate('/login', { state: { from: location }, replace: true }); }
    else if (status === 403) { showNotAllowed(); }
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'mcq', correct: 'right', why: {
      right: 'A 401 means the server does not know who you are, so signing in again can fix it. A 403 means it knows and still refuses, so the session stays and the user is told they are not authorized.',
      swapped: 'It is the other way round: a 401 can be fixed by signing in, and a 403 cannot, because the session is already valid.',
      both: 'Signing out on a 403 throws away a valid session, and the user is refused again after signing in.',
      silent: 'A silent 403 leaves people staring at a page that did not work. They need to know what happened, and a not-authorized message tells them.' } },
    jsEditor({ key: 3,
      success: 'Each status now has its own, correct reaction.',
      evaluate: (code, { kit }) => {
        let fns;
        try { fns = kit.runJs(code, ['handleStatus']); } catch (e) { return kit.compileError(e); }
        if (!fns.handleStatus) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the function name handleStatus.' }] };
        const problems = []; const lines = [];
        const goals = { r401: false, r403: false, other: false };
        const run = (status) => { const r = recorder(); fns.handleStatus(status, r.handlers); lines.push(describe(status, r.log)); return r; };
        try {
          const a = run(401);
          let g = true;
          if (a.log.clear !== 1) { problems.push({ kind: 'error', msg: '401 should call clearAuth once.' }); g = false; }
          const n = a.log.nav[0];
          if (!n || n.to !== '/login') { problems.push({ kind: 'error', msg: '401 should navigate to /login.' }); g = false; }
          else {
            if (!fromOk(n, a.loc)) { problems.push({ kind: 'error', msg: 'The navigate state should include from, holding the current location.' }); g = false; }
            if (n.opts?.replace !== true) { problems.push({ kind: 'error', msg: 'The navigate call should use replace.' }); g = false; }
          }
          if (a.log.not) { problems.push({ kind: 'error', msg: '401 should not show not-allowed.' }); g = false; }
          goals.r401 = g;
          const b = run(403);
          g = true;
          if (b.log.not !== 1) { problems.push({ kind: 'error', msg: '403 should call showNotAllowed once.' }); g = false; }
          if (b.log.clear) { problems.push({ kind: 'error', msg: '403 must not clear auth state: the session is still valid.' }); g = false; }
          if (b.log.nav.length) { problems.push({ kind: 'error', msg: '403 should not redirect.' }); g = false; }
          goals.r403 = g;
          const c = run(500);
          if (c.log.clear || c.log.nav.length || c.log.not) problems.push({ kind: 'error', msg: '500 is neither status, so it should trigger none of these.' });
          else goals.other = true;
        } catch (e) { return kit.compileError(e); }
        return { ok: !problems.length, goals, problems, output: lines.join('\n') };
      } }),
    jsEditor({ key: 4,
      success: 'Failed requests get their reaction, and signing out ends the session on the server too.',
      evaluate: async (code, { kit }) => {
        let fns;
        try { fns = kit.runJs(code, ['loadOrders', 'signOut'], { handleStatus: pageHandleStatus }); } catch (e) { return kit.compileError(e); }
        if (!fns.loadOrders || !fns.signOut) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep loadOrders and signOut.' }] };
        const problems = []; const lines = [];
        const goals = { refusal: false, orders: false, signout: false };
        const load = async (status, body) => {
          const r = recorder();
          const f = kit.fakeFetch(() => ({ status, body }));
          let result; let threw = null;
          try { result = await fns.loadOrders(f, r.handlers); } catch (e) { threw = e; }
          lines.push(`loadOrders on ${status}: ${describe(status, r.log).replace(/^\d+: /, '')}`);
          return { r, f, result, threw };
        };
        let g = true;
        const u = await load(401, { title: 'Unauthorized' });
        if (u.threw) { problems.push({ kind: 'error', msg: `loadOrders threw on a 401: ${u.threw.message}. Check the response before you read it.` }); g = false; }
        else {
          if (u.r.log.clear !== 1 || u.r.log.nav[0]?.to !== '/login') { problems.push({ kind: 'error', msg: 'On a 401, loadOrders should hand the status to handleStatus: clear auth and go to /login.' }); g = false; }
          else if (!fromOk(u.r.log.nav[0], u.r.loc)) { problems.push({ kind: 'error', msg: 'On a 401, the redirect should remember the current location. Pass the handlers through, location included.' }); g = false; }
        }
        const fb = await load(403, { title: 'Forbidden' });
        if (fb.threw) { problems.push({ kind: 'error', msg: `loadOrders threw on a 403: ${fb.threw.message}. Check the response before you read it.` }); g = false; }
        else if (fb.r.log.not !== 1 || fb.r.log.clear || fb.r.log.nav.length) { problems.push({ kind: 'error', msg: 'On a 403, loadOrders should show not-allowed and keep the session: no clearAuth, no redirect.' }); g = false; }
        goals.refusal = g;
        const good = await load(200, [{ id: 1 }, { id: 2 }]);
        if (good.threw) problems.push({ kind: 'error', msg: `loadOrders threw on a good response: ${good.threw.message}` });
        else if (!Array.isArray(good.result) || good.result.length !== 2) problems.push({ kind: 'error', msg: 'For a good response, loadOrders should return the orders: the parsed JSON.' });
        else if (good.r.log.clear || good.r.log.nav.length || good.r.log.not) problems.push({ kind: 'error', msg: 'A good response should trigger none of the refusal reactions.' });
        else goals.orders = true;
        /* sign out */
        const r = recorder();
        const f = kit.fakeFetch(() => ({ status: 204 }));
        try { await fns.signOut(f, r.handlers); } catch (e) { problems.push({ kind: 'error', msg: `signOut threw: ${e.message}` }); }
        const c = f.calls[0];
        lines.push(`signOut: request ${c ? String(c.init.method || 'GET') + ' ' + c.url : 'none'}; clearAuth ${r.log.clear}x, navigate ${JSON.stringify(r.log.nav)}`);
        let s = true;
        if (!c) { problems.push({ kind: 'error', msg: 'Signing out on screen is not enough: the HttpOnly cookie still goes out until the server ends the session. Send the logout request.' }); s = false; }
        else if (String(c.init.method || 'GET').toUpperCase() !== 'POST' || !/logout/.test(c.url)) { problems.push({ kind: 'error', msg: 'The logout should be a POST to /api/logout.' }); s = false; }
        if (r.log.clear !== 1) { problems.push({ kind: 'error', msg: 'After the request, signOut should call clearAuth once.' }); s = false; }
        if (r.log.nav[0]?.to !== '/login') { problems.push({ kind: 'error', msg: 'After signing out, go to /login.' }); s = false; }
        goals.signout = s;
        const seen = new Set();
        const uniq = problems.filter((p) => !seen.has(p.msg) && seen.add(p.msg));
        return { ok: !uniq.length, goals, problems: uniq, output: lines.join('\n') };
      } }),
  ];
})();
