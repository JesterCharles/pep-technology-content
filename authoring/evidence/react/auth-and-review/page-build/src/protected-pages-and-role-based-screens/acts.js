window.PEP_GUESS = { correct: 'succeeds', why: {
  hidden: 'The button is only one way to send a request.',
  react: 'React is not involved in a request someone sends themselves.',
  succeeds: 'Anyone can send requests without using your UI. Only the server can enforce the rule.',
  browser: 'Browsers will happily send any request a user makes.' } };
(() => {
  /* main's page-local React Router stand-ins. Navigate records the redirect (the live preview writes it out instead),
     Outlet renders the page nested in the route, and useNavigate is outside this practice runtime. */
  const stand = (redirects, outlet) => ({
    Navigate: ({ to, replace }) => { redirects.push({ to, replace }); return null; },
    Outlet: () => (outlet && outlet()) || null,
    useNavigate: () => { const e = new Error('useNavigate is outside this practice runtime. Here, return <Navigate> from the guard instead.'); e.limit = true; throw e; },
  });
  const previewEnv = () => ({
    Navigate: ({ to }) => `Redirects to ${to}`,
    Outlet: () => 'Admin page (the nested route)',
  });
  /* A guard that creates JSX after an if but never returns it does nothing. */
  const bareIf = (code) => {
    const src = code.split('\n');
    return src.findIndex((l, i) => /^\s*(?:else\s+)?if\s*\(.*\)\s*<[A-Za-z]/.test(l) || (i > 0 && /^\s*<[A-Za-z]/.test(l) && /^\s*(?:else\s+)?if\s*\(.*\)\s*$/.test(src[i - 1])));
  };
  const bareProblem = (line) => ({ ok: false, problems: [{ kind: 'error', line: line + 1, msg: 'The JSX after this if is created but not returned, so it does nothing: with no user, nothing redirects and the page inside still renders. Return it.' }], output: 'Not run: the element after the if is never returned.' });
  const notAllowed = /not[ -]allowed|not authori[sz]ed|forbidden|no access|may not|cannot (?:open|view|access)|can't (?:open|view|access)/i;

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', names: ['RequireAuth', 'Toolbar'], env: previewEnv,
      source: (code) => `${code}\nfunction App() {\n  return (\n    <div>\n      <p>Admin sees:</p>\n      <RequireAuth user={{ role: 'ADMIN' }}><Toolbar user={{ role: 'ADMIN' }} /></RequireAuth>\n      <p>Regular user sees:</p>\n      <Toolbar user={{ role: 'USER' }} />\n    </div>\n  );\n}`,
      success: 'The route and the control both follow who is signed in.',
      evaluate: (code, { kit }) => {
        const bare = bareIf(code);
        if (bare >= 0) return bareProblem(bare);
        const problems = []; const lines = [];
        const goals = { redirect: false, children: false, role: false };
        const run = (fnName, props) => {
          const redirects = [];
          const a = kit.app(code, ['RequireAuth', 'Toolbar'], stand(redirects));
          if (!a.exports[fnName]) throw new Error(`Keep the ${fnName} function.`);
          const box = document.createElement('div');
          a.mount(box, a.el(a.exports[fnName], props));
          a.warnings.forEach((msg) => { if (!problems.some((p) => p.msg === msg)) problems.push({ kind: 'error', msg }); });
          return { text: box.textContent.trim(), redirects };
        };
        try {
          const shell = kit.app('const x = 1;', ['x']);
          const secret = shell.el('p', {}, 'Secret page');
          const out = run('RequireAuth', { user: null, children: secret });
          lines.push(`No user: redirects ${JSON.stringify(out.redirects)}; text "${out.text}"`);
          let g1 = true;
          if (!out.redirects.length || out.redirects[0].to !== '/login') { problems.push({ kind: 'error', msg: 'With no user, it should render Navigate to /login.' }); g1 = false; }
          else if (!out.redirects[0].replace) { problems.push({ kind: 'error', msg: 'The redirect should use replace, so Back skips the guarded page.' }); g1 = false; }
          if (out.text.includes('Secret')) { problems.push({ kind: 'error', msg: 'With no user, return only the Navigate, so the page inside does not render.' }); g1 = false; }
          goals.redirect = g1;
          const inn = run('RequireAuth', { user: { name: 'Ada' }, children: secret });
          lines.push(`Signed in: text "${inn.text}"`);
          let g2 = true;
          if (!inn.text.includes('Secret')) { problems.push({ kind: 'error', msg: 'With a user, the children should render.' }); g2 = false; }
          if (inn.redirects.length) { problems.push({ kind: 'error', msg: 'With a user, there should be no redirect.' }); g2 = false; }
          goals.children = g2;
          const admin = run('Toolbar', { user: { role: 'ADMIN' } });
          const plain = run('Toolbar', { user: { role: 'USER' } });
          lines.push(`Admin toolbar: ${admin.text}\nUser toolbar: ${plain.text}`);
          let g3 = true;
          if (!admin.text.includes('Delete') || !admin.text.includes('View')) { problems.push({ kind: 'error', msg: 'An admin should see View and Delete.' }); g3 = false; }
          if (plain.text.includes('Delete')) { problems.push({ kind: 'error', msg: 'A regular user should not see Delete.' }); g3 = false; }
          if (!plain.text.includes('View')) { problems.push({ kind: 'error', msg: 'A regular user should still see View.' }); g3 = false; }
          goals.role = g3;
        } catch (e) { return kit.compileError(e); }
        return { ok: !problems.length, goals, problems, output: lines.join('\n') };
      } },
    { kind: 'mcq', correct: 'server', why: {
      server: 'Requests can be sent without your UI, so only a check on the server protects the data. The screen did not change at all; the setting that did is on the server.',
      hide: 'Hiding is for the interface. The request was sent without the interface, so hiding the button in more places changes nothing for it.',
      redirect: 'A redirect also runs in the browser, and a direct request never loads that page, so it is never redirected.',
      rename: 'A harder name is not a rule. Anyone who finds the endpoint can still call it, and the server would still accept the request.' } },
    { kind: 'editor', names: ['RequireAdmin'], root: 'App', env: previewEnv,
      source: (code) => `${code}\nfunction App() {\n  return <RequireAdmin user={{ role: 'ADMIN' }} />;\n}`,
      success: 'Each kind of visitor now gets the right result from the guard.',
      evaluate: (code, { kit }) => {
        const bare = bareIf(code);
        if (bare >= 0) return bareProblem(bare);
        const problems = []; const lines = [];
        const goals = { signedout: false, notadmin: false, admin: false };
        const visit = (label, user) => {
          const redirects = [];
          let outlet = null;
          const a = kit.app(code, ['RequireAdmin'], stand(redirects, () => outlet));
          if (!a.exports.RequireAdmin) throw new Error('Keep the RequireAdmin function.');
          outlet = a.el('p', {}, 'Admin page');
          const box = document.createElement('div');
          try { a.mount(box, a.el(a.exports.RequireAdmin, { user })); } catch (e) {
            if (e.limit) throw e;
            if (user === null && /null|undefined/.test(e.message)) problems.push({ kind: 'error', msg: 'RequireAdmin threw for a signed-out visitor: test for a missing user before you read user.role.' });
            else problems.push({ kind: 'error', msg: `RequireAdmin threw for ${label}: ${e.message}` });
            return null;
          }
          a.warnings.forEach((msg) => { if (!problems.some((p) => p.msg === msg)) problems.push({ kind: 'error', msg }); });
          const r = { text: box.textContent.trim(), redirects };
          lines.push(`${label}: redirects ${JSON.stringify(redirects)}; text "${r.text}"`);
          return r;
        };
        try {
          const none = visit('signed out', null);
          if (none) {
            let g = true;
            if (!none.redirects.length || none.redirects[0].to !== '/login') { problems.push({ kind: 'error', msg: 'With no user, it should render Navigate to /login.' }); g = false; }
            else if (!none.redirects[0].replace) { problems.push({ kind: 'error', msg: 'The redirect should use replace, so Back skips the guarded page.' }); g = false; }
            if (none.text.includes('Admin page')) { problems.push({ kind: 'error', msg: 'With no user, return only the Navigate, so the admin page does not render.' }); g = false; }
            goals.signedout = g;
          }
          const plain = visit('regular user', { name: 'Bo', role: 'USER' });
          if (plain) {
            let g = true;
            if (plain.redirects.length) { problems.push({ kind: 'error', msg: 'A signed-in user without the role should not be redirected to the login page: signing in again would not help. Show a not-allowed message.' }); g = false; }
            if (plain.text.includes('Admin page')) { problems.push({ kind: 'error', msg: 'A regular user should not see the admin page.' }); g = false; }
            if (g && !notAllowed.test(plain.text)) { problems.push({ kind: 'error', msg: 'A regular user should see a not-allowed message instead of a blank screen.' }); g = false; }
            goals.notadmin = g;
          }
          const adm = visit('admin', { name: 'Ada', role: 'ADMIN' });
          if (adm) {
            let g = true;
            if (adm.redirects.length) { problems.push({ kind: 'error', msg: 'An admin should not be redirected.' }); g = false; }
            if (!adm.text.includes('Admin page')) { problems.push({ kind: 'error', msg: 'An admin should see the nested page: render <Outlet /> for them.' }); g = false; }
            if (notAllowed.test(adm.text)) { problems.push({ kind: 'error', msg: 'An admin should not see a not-allowed message.' }); g = false; }
            goals.admin = g;
          }
        } catch (e) { return kit.compileError(e); }
        return { ok: !problems.length, goals, problems, output: lines.join('\n') };
      } },
  ];
})();
