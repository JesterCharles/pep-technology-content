window.PEP_GUESS = { correct: 'text', why: {
  text: '<code>fetch</code> converts a plain object to a string this way. You must call <code>JSON.stringify</code> yourself.',
  json: '<code>fetch</code> does not turn objects into JSON for you.',
  empty: 'A body is sent, just not the one you intended.',
  throws: 'It does not throw here. It stringifies the object, which is worse because it fails quietly.' } };
(() => {
  const K = () => window.PEP_KIT;
  /* The editors run plain JavaScript against a practice fetch. The live Output only compiles the code, so a typo
     shows at once; Check runs it. */
  const live = (code) => `${code}\nfunction App() {\n  return <p>Press Check to run your code against the practice server.</p>;\n}`;
  const base = { previewName: 'Output', source: live, liveNote: 'Live output: your code compiles. Press Check to run it against the practice server.', idleStatus: 'Ready: the output shows your code compiles; press Check to run it.' };
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg }], msg, output });
  const method = (init) => String((init && init.method) || 'GET').toUpperCase();
  const jsonHeader = (init) => { try { return /application\/json/.test(new Headers((init && init.headers) || {}).get('content-type') || ''); } catch (e) { return false; } };

  /* Activity 2: a practice server that holds 1: Lamp and 2: Chair. */
  const itemServer = (kit) => {
    const s = { items: [{ id: 1, name: 'Lamp' }, { id: 2, name: 'Chair' }], next: 3, log: [], bad: [] };
    s.fetch = kit.fakeFetch((url, init) => {
      const m = method(init); const idm = /\/(\d+)$/.exec(url); const id = idm ? Number(idm[1]) : null;
      const note = (st, why) => { s.log.push(`${m} ${url} -> ${st}`); if (st >= 400) s.bad.push({ m, url, st, why }); return { status: st, body: {} }; };
      if (m === 'GET') return { status: 200, body: s.items };
      let b = null; if (m !== 'DELETE') { try { b = JSON.parse(init.body); } catch (e) { b = null; } }
      if (m !== 'DELETE' && !jsonHeader(init)) return note(415, 'the server did not know the body is JSON: send a Content-Type header');
      if (m !== 'DELETE' && (!b || !b.name)) return note(400, 'the body was not valid JSON with a name: build it with JSON.stringify');
      if (m === 'POST' && id) return note(405, 'POST creates in the collection, not on one item');
      if (m === 'POST') { const it = { id: s.next++, name: b.name }; s.items.push(it); s.log.push(`POST ${url} -> 201`); return { status: 201, body: it }; }
      if (!id) return note(405, `${m} needs one item's URL`);
      if (!s.items.some((i) => i.id === id)) return note(404, 'no item has that id');
      if (m === 'PUT' || m === 'PATCH') { s.items = s.items.map((i) => (i.id === id ? { ...i, name: b.name } : i)); s.log.push(`${m} ${url} -> 200`); return { status: 200, body: s.items.find((i) => i.id === id) }; }
      if (m === 'DELETE') { s.items = s.items.filter((i) => i.id !== id); s.log.push(`DELETE ${url} -> 204`); return { status: 204 }; }
      return note(405, `${m} is not allowed here`);
    });
    return s;
  };

  const syncCheck = async (code, { kit }) => {
    let fns;
    try { fns = kit.runJs(code, ['syncItems']); } catch (e) { return kit.compileError(e); }
    if (!fns.syncItems) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the function name syncItems.' }] };
    const s = itemServer(kit);
    let threw = null;
    try { await fns.syncItems(s.fetch); } catch (e) { threw = e; }
    const out = `${s.log.join('\n') || 'No request was sent.'}\nServer list: ${s.items.map((i) => `${i.id}: ${i.name}`).join(' | ') || '(empty)'}`;
    if (!s.fetch.calls.length) return fail({ done: false }, 'No request was sent yet. Write the three requests under the TODO comments.', out);
    const names = s.items.map((i) => i.name);
    const part = { rename: s.items.some((i) => i.id === 1 && i.name === 'Desk lamp'), remove: !s.items.some((i) => i.id === 2), add: names.filter((n) => n === 'Mouse').length === 1 };
    const goals = { rename: part.rename, remove: part.remove, add: part.add };
    if (threw) return fail(goals, `syncItems threw: ${threw.message}`, out);
    const bad = s.bad[0];
    if (bad) return fail(goals, `${bad.m} ${bad.url} was refused with ${bad.st}: ${bad.why}.`, out);
    if (names.filter((n) => n === 'Mouse').length > 1) return fail(goals, 'Mouse was added more than once. Each change needs exactly one request.', out);
    if (!part.rename || !part.remove || !part.add) return fail(goals, `The server holds: ${names.join(', ') || 'nothing'}. It should hold only Desk lamp and Mouse: send the request for each change that is still missing.`, out);
    if (s.items.length !== 2) return fail(goals, `The server holds: ${names.join(', ')}. It should hold only Desk lamp and Mouse.`, out);
    return { ok: true, goals, output: out };
  };

  /* Activity 3: addItem and removeItem against a fake fetch, with a frozen input list. */
  const itemsCheck = async (code, { kit }) => {
    let fns;
    try { fns = kit.runJs(code, ['addItem', 'removeItem']); } catch (e) { return kit.compileError(e); }
    if (!fns.addItem || !fns.removeItem) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep both function names.' }] };
    const add = []; const rem = []; const bad = []; const lines = [];
    const list = Object.freeze([Object.freeze({ id: 1, name: 'Lamp' })]);
    const addF = kit.fakeFetch((url, init) => (method(init) === 'GET' ? { status: 200, body: [{ id: 1, name: 'Lamp' }, { id: 9, name: 'Mouse', serverStamp: true }] } : { status: 201, body: { id: 9, name: 'Mouse', serverStamp: true } }));
    try {
      const r = await fns.addItem(addF, list, 'Mouse');
      const c = addF.calls[0];
      lines.push(`addItem request: ${c ? `${method(c.init)} ${c.url}` : 'none'}`);
      lines.push(`addItem result: ${JSON.stringify(r)}`);
      if (!c || c.url !== '/api/items' || method(c.init) !== 'POST') add.push({ j: true, msg: 'addItem should POST to /api/items.' });
      if (c) {
        if (!jsonHeader(c.init)) add.push({ j: true, near: true, msg: 'addItem is missing the Content-Type header. Add a headers object to its fetch options that says the body is JSON.' });
        let parsed = null;
        try { parsed = JSON.parse(c.init.body); } catch (e) { add.push({ j: true, msg: 'The body is not valid JSON. Use JSON.stringify.' }); }
        if (parsed && parsed.name !== 'Mouse') add.push({ j: true, msg: 'The JSON body should hold the name.' });
      }
      if (r === list || !Array.isArray(r) || r.length !== 2 || !r.some((i) => i.serverStamp)) add.push({ msg: 'addItem should return a new list that includes the item from the response.' });
    } catch (e) { add.push({ msg: `addItem threw: ${e.message}. The input list is frozen here, so push throws: return a new array instead, for example with spread.` }); }
    let threw = false;
    try { await fns.addItem(kit.fakeFetch(() => ({ status: 500, body: {} })), list, 'Mouse'); } catch (e) { threw = true; }
    if (!threw) bad.push({ of: 'add', msg: 'A 500 response to addItem should throw an Error. After the fetch, check res.ok and throw when it is false.' });
    const delF = kit.fakeFetch((url, init) => (method(init) === 'GET' ? { status: 200, body: [] } : { status: 204 }));
    try {
      const r = await fns.removeItem(delF, list, 1);
      const c = delF.calls[0];
      lines.push(`removeItem request: ${c ? `${method(c.init)} ${c.url}` : 'none'}`);
      lines.push(`removeItem result: ${JSON.stringify(r)}`);
      if (!c || c.url !== '/api/items/1' || method(c.init) !== 'DELETE') rem.push({ msg: 'removeItem should DELETE /api/items/ plus the id.' });
      if (r === list || !Array.isArray(r) || r.length !== 0) rem.push({ msg: 'removeItem should return a new list without that item.' });
    } catch (e) { rem.push({ msg: `removeItem threw: ${e.message}. A 204 has no JSON to parse.` }); }
    threw = false;
    try { await fns.removeItem(kit.fakeFetch(() => ({ status: 403, body: {} })), list, 1); } catch (e) { threw = true; }
    if (!threw) bad.push({ of: 'remove', msg: 'A 403 response to removeItem should throw an Error. After the fetch, check res.ok and throw when it is false.' });
    const all = [...add, ...rem, ...bad];
    const near = all.length === 1 && Boolean(all[0].near);
    const goals = { json: !add.some((a) => a.j), add: !add.some((a) => !a.j) && !bad.some((b) => b.of === 'add'), remove: !rem.length && !bad.some((b) => b.of === 'remove') };
    return { ok: !all.length, near, goals, msg: near ? all[0].msg : undefined, problems: all.map((p) => ({ kind: 'error', msg: p.msg })), output: lines.join('\n') };
  };

  /* Activity 5 (final): saveTask with a setSaving recorder. */
  const saveCheck = async (code, { kit }) => {
    let fns;
    try { fns = kit.runJs(code, ['saveTask']); } catch (e) { return kit.compileError(e); }
    if (!fns.saveTask) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the function name saveTask.' }] };
    const list = Object.freeze([Object.freeze({ id: 1, title: 'Plan' })]);
    const run = async (route) => {
      const sets = []; let atCall = null;
      const f = kit.fakeFetch(route);
      const g = (u, i) => { if (atCall === null) atCall = sets.slice(); return f(u, i); };
      g.calls = f.calls;
      let result; let error = null;
      try { result = await fns.saveTask(g, list, 'Write docs', (v) => sets.push(v)); } catch (e) { error = e; }
      return { sets, atCall, f, result, error };
    };
    const ok = await run(() => ({ status: 201, body: { id: 9, title: 'Write docs', serverStamp: true } }));
    const bad = await run(() => ({ status: 500, body: {} }));
    const net = await run(() => new TypeError('Failed to fetch'));
    const s = { sent: [], fail: [], saving: [] };
    const lines = [];
    if (ok.error) s.sent.push(`saveTask threw on a good reply: ${ok.error.message}. The input list is frozen here, so return a new array instead of changing it.`);
    else {
      const c = ok.f.calls[0];
      lines.push(`success: ${c ? `${method(c.init)} ${c.url}` : 'no request'}; setSaving calls: ${ok.sets.join(', ') || 'none'}`);
      if (!c || c.url !== '/api/tasks' || method(c.init) !== 'POST') s.sent.push('saveTask should POST to /api/tasks.');
      else {
        let parsed = null;
        try { parsed = JSON.parse(c.init.body); } catch (e) { /* reported below */ }
        if (!jsonHeader(c.init) || !parsed || parsed.title !== 'Write docs') s.sent.push('The request should be JSON: keep the Content-Type header and the stringified title.');
      }
      if (ok.result === list || !Array.isArray(ok.result) || ok.result.length !== 2 || !ok.result.some((i) => i.serverStamp)) s.sent.push('saveTask should return a new list that includes the task from the reply.');
    }
    lines.push(`500 reply: ${bad.error ? `threw "${bad.error.message}"` : 'returned a list'}; setSaving calls: ${bad.sets.join(', ') || 'none'}`);
    lines.push(`network failure: ${net.error ? `threw "${net.error.message}"` : 'returned a list'}; setSaving calls: ${net.sets.join(', ') || 'none'}`);
    if (!bad.error) s.fail.push('A 500 reply should throw an Error. After the fetch, check res.ok and throw when it is false.');
    if (!net.error) s.fail.push('A failed request should reach the caller as an error, so the screen does not claim a save that did not happen.');
    if (!ok.sets.length) s.saving.push('setSaving is never called. Turn saving on before the request.');
    else if (!ok.atCall || ok.atCall[0] !== true) s.saving.push('Saving must be turned on before the request goes out, not after it.');
    else if (ok.sets[ok.sets.length - 1] !== false) s.saving.push('After a good reply, saving is still on. Turn it off when the request is done.');
    if (ok.sets.length && (bad.sets[bad.sets.length - 1] !== false || net.sets[net.sets.length - 1] !== false)) s.saving.push(`After a failed ${bad.sets[bad.sets.length - 1] !== false ? 'reply' : 'request'}, saving is still on, so Save would stay disabled. Clear it in a finally block.`);
    const goals = { sent: !s.sent.length, fail: !s.fail.length, saving: !s.saving.length };
    const problems = [...s.sent, ...s.fail, ...s.saving].map((msg) => ({ kind: 'error', msg }));
    return { ok: !problems.length, goals, problems, output: lines.join('\n') };
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', ...base, names: ['App'], success: 'The practice server now holds exactly Desk lamp and Mouse.', evaluate: syncCheck },
    { kind: 'editor', ...base, names: ['App'], success: 'The list now only changes after the server agrees.', evaluate: itemsCheck },
    { kind: 'mcq', correct: 'inflight', why: {
      inflight: 'The button is off from the first press until the reply, so the second click sends nothing, and <code>finally</code> turns it back on even after a failure.',
      after: 'By then both clicks have already sent their requests. The guard has to be on while the request is in flight.',
      success: 'After one failed request the state would never clear, and Save would stay disabled for good.',
      put: 'Changing the method does not stop a second request from being sent. The two requests would simply both be PUTs.' },
      retry: 'Think about when the second click happens: before the first reply comes back.' },
    { kind: 'editor', ...base, names: ['App'], success: 'The save step follows the whole shape: guarded while in flight, checked, and cleared on every outcome.', evaluate: saveCheck },
  ];
})();
