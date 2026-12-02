window.PEP_GUESS = { correct: 'throws', why: {
  passes: 'That is the intent, but the error is thrown before <code>expect</code> runs.',
  throws: '<code>getBy</code> queries throw if there is no match, so the assertion is never reached. To assert absence, use <code>queryByRole</code>.',
  waits: 'Waiting is what <code>findBy</code> queries do.',
  null: 'That is <code>queryBy</code>, not <code>getBy</code>.' } };
(() => {
  /* Test-body editors: the test text is run against a small DOM fixture with the kit's Testing Library subset. The
     live Output cannot run a test body (it awaits at the top level), so it only shows a note. */
  const live = () => 'function App() {\n  return <p>Press Check to run your test against the sample page.</p>;\n}';
  const base = { previewName: 'Output', source: live, names: ['App'], liveNote: 'Press Check to run your test against the sample page.', idleStatus: 'Ready: press Check to run your test against the sample page.' };
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  const bareOf = (code) => code.replace(/\/\*[\s\S]*?\*\//g, ' ').split('\n').map((l) => { const m = /(^|\s)\/\//.exec(l); if (!m) return l; const before = l.slice(0, m.index); return ["'", '"', '`'].some((q) => (before.split(q).length - 1) % 2) ? l : before; }).join('\n');
  const textOpt = (t, o) => (o && o.exact === false && typeof t === 'string' ? new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : t);
  const hit = (arg, text) => (arg instanceof RegExp ? arg.test(text) : arg === text);
  /* Runs the learner's test body. Every query is recorded in `log` with what it found and the fixture's state at that
     moment (`seen`), so a check can ask "was the loading text asserted while it was there?". */
  const runTest = async (code, { kit, preview }, fixture) => {
    const host = document.createElement('div');
    preview.append(host);
    host.innerHTML = fixture.html;
    const fx = fixture.wire(host);
    const rtl = kit.rtl(host);
    const bare = bareOf(code);
    const log = [];
    const note = (fn, args, res) => log.push({ fn, args, el: res, seen: fx.seen ? fx.seen() : {} });
    const screen = {};
    for (const k of Object.keys(rtl.screen)) {
      screen[k] = (...a) => {
        const args = /Text|LabelText/.test(k) ? [textOpt(a[0], a[1])] : a;
        let r;
        try { r = rtl.screen[k](...args); } catch (e) { note(k, a, undefined); if (/^find/.test(k)) e.viaFind = k; throw e; }
        if (r && typeof r.then === 'function') return r.then((v) => { note(k, a, v); return v; }, (e) => { note(k, a, undefined); e.viaFind = k; throw e; });
        note(k, a, r);
        return r;
      };
    }
    const tests = [];
    const register = (name, cb) => { const f = typeof name === 'function' ? name : cb; if (typeof f === 'function') tests.push(f); };
    const group = (name, cb) => { const f = typeof name === 'function' ? name : cb; if (typeof f === 'function') f(); };
    const body = code.replace(/^\s*import\s[^\n]*$/gm, '').replace(/^\s*render\s*\([^\n]*\)\s*;?\s*$/gm, '').replace(/^\s*(?:const|let|var)\s+user\s*=\s*userEvent\.setup\(\s*\)\s*;?\s*$/gm, '');
    let fn;
    try {
      if (/\bwhile\s*\(|\bfor\s*\(\s*;/.test(bare)) { const e = new Error('Open-ended loops are not run here.'); e.limit = true; throw e; }
      if (/\bwaitFor\s*\(|\bfireEvent\b|\bwithin\s*\(/.test(bare)) { const e = new Error('This practice runner does not support waitFor, fireEvent or within. To wait for something here, use await with a findBy query.'); e.limit = true; throw e; }
      fn = new AsyncFn('screen', 'user', 'expect', 'userEvent', 'test', 'it', 'describe', body);
    } catch (e) { return { early: kit.compileError(e) }; }
    let ran = true; let failure = ''; let viaFind = null;
    try { await fn(screen, rtl.user, rtl.expect, { setup: () => rtl.user }, register, register, group); for (const t of tests.splice(0)) await t(); } catch (e) {
      if (e.limit) return { early: { ok: false, limit: true, problems: [{ kind: 'limit', msg: e.message }] } };
      if (e instanceof ReferenceError && /^(vi|render|cleanup|act|beforeEach|afterEach) is not defined$/.test(e.message)) return { early: { ok: false, limit: true, problems: [{ kind: 'limit', msg: `This practice editor runs only the test steps: the page is already rendered, and screen, user and expect are ready, so ${e.message.split(' ')[0]} is not available here.` }] } };
      if (e instanceof TypeError && /^(expect\(\.\.\.\)(\.not)?\.\w+|screen\.\w+|user\.\w+) is not a function$/.test(e.message)) return { early: { ok: false, limit: true, problems: [{ kind: 'limit', msg: `This practice runner does not support that call (${e.message}). It supports screen getBy, queryBy and findBy queries by role, label text and text, user.type, user.click, and the matchers toBeInTheDocument, toHaveTextContent, toHaveValue, toBeDisabled, toBeNull and toBe.` }] } };
      ran = false; failure = e.message; viaFind = e.viaFind || null;
    }
    await new Promise((r) => setTimeout(r, 60));
    return { host, fx, log, bare, ran, failure, viaFind };
  };
  const threwProblem = (r, thanks) => `The test failed: ${r.failure}${!/^Unable to find/.test(r.failure) ? '' : r.viaFind === 'findByRole' ? (thanks ? ' Nothing with that role and name appeared before the wait ran out. Check the role: the thanks message is a paragraph, not a heading or a button, so find it by its text.' : ' Nothing with that role and name appeared before the wait ran out. Check the role and the exact name.') : r.viaFind ? ' Nothing with that text appeared before the wait ran out. Check the exact text, or pass { exact: false } to match part of it.' : ' A getBy query throws when nothing matches: use queryBy to check that something has gone, or await a findBy query for something that appears later.'}`;
  const fail = (goals, problems, output) => ({ ok: false, goals, problems: problems.map((msg) => ({ kind: 'error', msg })), msg: problems[0], output });

  /* Activity 2: a sign-up form with an Email field and a Join button. */
  const queriesCheck = async (code, ctx) => {
    const r = await runTest(code, ctx, { html: '<div><label for="su-email">Email</label> <input id="su-email" type="text"> <button type="button">Join</button></div>', wire: () => ({}) });
    if (r.early) return r.early;
    if (!r.log.length && r.ran) return fail({ label: false, role: false }, ['No query ran yet. Write the two queries under the TODO comments.'], 'No query ran yet.');
    const label = r.log.some((e) => (/LabelText/.test(e.fn) || (/Role$/.test(e.fn) && e.args[0] === 'textbox' && e.args[1] && e.args[1].name !== undefined)) && e.el && e.el.id === 'su-email');
    const role = r.log.some((e) => /Role$/.test(e.fn) && e.args[0] === 'button' && e.args[1] && e.args[1].name !== undefined && e.el && e.el.tagName === 'BUTTON' && e.el.textContent.trim() === 'Join');
    const goals = { label, role };
    const output = `Found by label: ${label ? 'the Email field' : 'nothing yet'}\nFound by role and name: ${role ? 'the Join button' : 'nothing yet'}`;
    if (!r.ran) return fail(goals, [threwProblem(r, false)], output);
    const problems = [];
    if (!label) problems.push(r.log.some((e) => /Text$/.test(e.fn) && !/LabelText/.test(e.fn) && e.el && e.el.tagName === 'LABEL') ? 'The Email text was found, but that is the label, not the field. Use the query that finds a form field by its label text.' : 'The field has not been found by its label yet. Use the query that finds a form field by its label text.');
    if (!role) problems.push(r.log.some((e) => /Role$/.test(e.fn) && e.args[0] === 'button' && (!e.args[1] || e.args[1].name === undefined)) ? 'A role query alone finds any button. Add the name option so it finds the Join button.' : r.log.some((e) => /^(get|query|find)ByText$/.test(e.fn) && e.el && e.el.tagName === 'BUTTON') ? 'You found the button by its text. A button is better found by its role and accessible name.' : 'The button has not been found by its role and name yet.');
    return problems.length ? fail(goals, problems, output) : { ok: true, goals, output };
  };

  /* Activity 3: subscribe form; the thanks message replaces the form 20 ms after the click. */
  const subscribeCheck = async (code, ctx) => {
    const r = await runTest(code, ctx, { html: '<div><label for="sub-email">Email</label> <input id="sub-email" type="text"> <button type="button">Subscribe</button></div>', wire: (host) => {
      const st = { clickedWith: null, typed: null };
      host.querySelector('input').addEventListener('input', (ev) => { st.typed = ev.target.value; });
      host.querySelector('button').addEventListener('click', () => { st.clickedWith = host.querySelector('input').value; setTimeout(() => { host.innerHTML = `<p>Thanks, ${st.clickedWith}</p>`; }, 20); });
      return { st };
    } });
    if (r.early) return r.early;
    const st = r.fx.st; const problems = []; const goals = { typed: false, clicked: false, waits: false, absent: false };
    if (!r.ran) problems.push(threwProblem(r, true));
    else {
      if (st.clickedWith !== 'ada@example.com') problems.push(`The button was ${st.clickedWith === null ? 'never clicked' : `clicked with "${st.clickedWith}"`}. Type the email first, then click.`);
      goals.typed = st.typed === 'ada@example.com';
      goals.clicked = st.clickedWith === 'ada@example.com';
      const waited = /\bawait\b[\s\S]*findBy|findBy[\s\S]*\bawait\b/.test(r.bare);
      if (!waited) problems.push('The test does not wait for the message with a findBy query.');
      const absent = /queryBy|\.not\s*\.\s*toBeInTheDocument\s*\(/.test(r.bare);
      if (!absent) problems.push('The test does not check that the button has gone, using a query that can return null.');
      goals.waits = waited;
      goals.absent = absent;
    }
    const output = r.ran ? `Test finished.\nThe form now shows: ${r.host.textContent.trim()}` : `Test threw: ${r.failure}`;
    return problems.length ? fail(goals, problems, output) : { ok: true, goals, output };
  };

  /* Activity 4 (final): profile lookup; Loading… shows at once, the heading 30 ms later. */
  const LOADING = 'Loading…';
  const profileCheck = async (code, ctx) => {
    const r = await runTest(code, ctx, { html: '<div><label for="pf-id">User ID</label> <input id="pf-id" type="text"> <button type="button">Load</button></div>', wire: (host) => {
      const st = { id: null, typed: null, loaded: false };
      host.querySelector('input').addEventListener('input', (ev) => { st.typed = ev.target.value; });
      host.querySelector('button').addEventListener('click', () => {
        st.id = host.querySelector('input').value;
        host.innerHTML = `<p>${LOADING}</p>`;
        setTimeout(() => { host.innerHTML = `<h2>Ada Lovelace</h2><p>User ${st.id}</p>`; st.loaded = true; }, 30);
      });
      return { st, seen: () => ({ loaded: st.loaded, loading: /Loading/.test(host.textContent) }) };
    } });
    if (r.early) return r.early;
    const st = r.fx.st; const problems = []; const goals = { typed: false, clicked: false, present: false, wait: false, gone: false };
    const asLoading = (e) => /Text$/.test(e.fn) && (e.args[0] instanceof RegExp || typeof e.args[0] === 'string') && hit(e.args[0], LOADING);
    const present = r.log.some((e) => asLoading(e) && /^(get|query)/.test(e.fn) && e.el && !e.seen.loaded);
    const gone = r.log.some((e) => asLoading(e) && /^query/.test(e.fn) && e.el === null && e.seen.loaded);
    const waited = r.log.some((e) => /^findBy/.test(e.fn) && e.el && e.el.tagName === 'H2') && /\bawait\b[\s\S]*findBy|findBy[\s\S]*\bawait\b/.test(r.bare);
    if (!r.ran) problems.push(threwProblem(r, false));
    if (st.id !== '7') problems.push(`The Load button was ${st.id === null ? 'never clicked' : `clicked with "${st.id}"`}. Type 7 into the User ID field first, then click.`);
    goals.typed = st.typed === '7';
    goals.clicked = st.id === '7';
    if (r.ran || waited) goals.wait = waited;
    if (r.ran) {
      if (!waited) problems.push('The test does not wait for the Ada Lovelace heading with an awaited findBy query.');
      if (!present) problems.push('The test never checks that Loading… is on the page right after the click: that element is there now, so a getBy query can find it.');
      if (!gone) problems.push('The test never checks that Loading… has gone once the heading is there: for something that should be absent, use the query that returns null.');
    }
    goals.present = present;
    goals.gone = gone;
    const output = r.ran ? `Test finished.\nThe page now shows: ${r.host.textContent.trim()}` : `Test threw: ${r.failure}`;
    return problems.length ? fail(goals, problems, output) : { ok: true, goals, output };
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', ...base, success: 'Both queries found elements the way a person would.', evaluate: queriesCheck },
    { kind: 'editor', ...base, success: 'That test reads like what a person actually does.', evaluate: subscribeCheck },
    { kind: 'editor', ...base, success: 'Each query matches when its element is there: now, later, or gone.', evaluate: profileCheck },
  ];
})();
