window.PEP_GUESS = { correct: 'gone', why: {
  kept: 'Nothing in this code shows an error, and the state was cleared first.',
  dialog: 'A rejected <code>fetch</code> does not open a dialog. Without handling, it is just an unhandled rejection.',
  gone: 'The fields are cleared before the result is known, and nothing handles the failure.',
  restore: 'React shows what state holds, and the state was cleared.' } };
(() => {
  /* The editors run plain JavaScript against a practice fetch. The live Output only compiles the code, so a typo
     shows at once; Check runs it. */
  const live = (code) => `${code}\nfunction App() {\n  return <p>Press Check to run your code against the practice server.</p>;\n}`;
  const base = { previewName: 'Output', source: live, names: ['App'], liveNote: 'Live output: your code compiles. Press Check to run it against the practice server.', idleStatus: 'Ready: the output shows your code compiles; press Check to run it.' };
  const empty = (o) => !o || !Object.keys(o).length;
  const OK = () => ({ status: 201, body: {} });
  const TAKEN = () => ({ status: 400, body: { errors: { email: 'Already taken' } } });
  const DOWN = () => ({ status: 500, body: {} });
  const OFFLINE = () => new TypeError('Failed to fetch');

  /* Activity 3: submit(fetch, values) returns one result for each outcome. */
  const submitCheck = async (code, { kit }) => {
    let fns;
    try { fns = kit.runJs(code, ['submit']); } catch (e) { return kit.compileError(e); }
    const send = fns.submit;
    if (!send) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the function name submit.' }] };
    const problems = []; const lines = []; const bad = {};
    const scenario = async (key, name, route, values, test, want, fix) => {
      const f = kit.fakeFetch(route);
      let r;
      try { r = await send(f, values); } catch (e) { bad[key] = 1; problems.push({ kind: 'error', msg: `${name}: submit threw "${e.message}" instead of returning ${want}. Wrap the request in try and catch, and return a result from the catch block.` }); lines.push(`${name}: threw`); return; }
      lines.push(`${name}: ${JSON.stringify(r)} (${f.calls.length} request${f.calls.length === 1 ? '' : 's'})`);
      if (!r || !test(r, f)) { bad[key] = 1; problems.push({ kind: 'error', msg: `${name}: expected ${want}.${r && r.ok === true && /^(400|500)/.test(name) ? ' fetch does not reject for a 400 or 500 response, so after the response arrives, test res.ok and then res.status.' : ''} ${fix}` }); }
    };
    const full = { email: 'ada@example.com' };
    await scenario('empty', 'empty email', OK, { email: '' }, (r, f) => r.fieldErrors && r.fieldErrors.email && !f.calls.length, 'a field error for email, and no request', 'At the start of submit, return fieldErrors for email before sending anything.');
    await scenario('ok', 'success', OK, full, (r) => r.ok === true, '{ ok: true }', 'When res.ok is true, return { ok: true }.');
    await scenario('400', '400 errors', TAKEN, full, (r) => r.fieldErrors && r.fieldErrors.email === 'Already taken', 'the fieldErrors from the server', 'When res.status is 400, read the JSON body and return its errors as fieldErrors.');
    await scenario('500', '500', DOWN, full, (r) => r.formError && !r.ok, 'a non-empty formError', 'After the ok and 400 checks, return a formError message for every other status.');
    await scenario('net', 'network failure', OFFLINE, full, (r) => r.formError && !r.ok, 'a non-empty formError', 'In the catch block around fetch, return a formError message.');
    const goals = { empty: !bad.empty, reply: !bad.ok && !bad['400'], form: !bad['500'] && !bad.net };
    return { ok: !problems.length, goals, problems, output: lines.join('\n') };
  };

  /* Activity 5 (final): handleSubmit(fetch, state) returns the next state. */
  const handleCheck = async (code, { kit }) => {
    let fns;
    try { fns = kit.runJs(code, ['handleSubmit']); } catch (e) { return kit.compileError(e); }
    const go = fns.handleSubmit;
    if (!go) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the function name handleSubmit.' }] };
    const problems = []; const lines = []; const bad = {};
    const mk = (email, fieldErrors, formError) => Object.freeze({ email, name: 'Ada', fieldErrors: Object.freeze({ ...fieldErrors }), formError });
    const show = (r) => (r && typeof r === 'object' ? JSON.stringify(r) : String(r));
    const scenario = async (key, name, route, start, test, want, fix) => {
      const f = kit.fakeFetch(route);
      let r;
      try { r = await go(f, start); } catch (e) {
        bad[key] = 1;
        const frozen = e instanceof TypeError && /read only|not extensible|object is not extensible|Cannot assign|Cannot add/.test(e.message);
        problems.push({ kind: 'error', msg: `${name}: handleSubmit threw "${e.message}" instead of returning the next state.${frozen ? ' The state you receive is frozen: return a new object, for example with spread, instead of changing it.' : ' Wrap the request in try and catch, and return a state from the catch block.'}` });
        lines.push(`${name}: threw`); return;
      }
      lines.push(`${name}: ${show(r)} (${f.calls.length} request${f.calls.length === 1 ? '' : 's'})`);
      if (!r || typeof r !== 'object' || !test(r, f)) { bad[key] = 1; problems.push({ kind: 'error', msg: `${name}: expected ${want}. ${fix}` }); }
    };
    const kept = (r) => r.email === 'ada@example.com' && r.name === 'Ada';
    await scenario('empty', 'empty email', OK, mk('', {}, 'Old problem'), (r, f) => !f.calls.length && r.name === 'Ada' && r.email === '' && r.fieldErrors && r.fieldErrors.email && !r.formError, 'a field error for email, no request, and the typed name kept', 'Check the email before the request, and clear the old form message.');
    await scenario('400', '400 errors', TAKEN, mk('ada@example.com', {}, 'Old problem'), (r) => kept(r) && r.fieldErrors && r.fieldErrors.email === 'Already taken' && !r.formError, 'the server\'s field errors, the typed text kept and no form message', 'After a 400, read the body\'s errors into fieldErrors and keep email and name.');
    await scenario('500', '500', DOWN, mk('ada@example.com', { email: 'Old' }, ''), (r) => kept(r) && r.formError && empty(r.fieldErrors), 'a form message, the typed text kept and no field errors', 'Any other failure is form-level: return a formError, keep email and name, and clear the old field errors.');
    await scenario('net', 'network failure', OFFLINE, mk('ada@example.com', {}, ''), (r) => kept(r) && r.formError && empty(r.fieldErrors), 'a form message and the typed text kept', 'fetch rejects when the network fails: catch it and return a formError, keeping email and name.');
    await scenario('ok', 'success', OK, mk('ada@example.com', { email: 'Old' }, 'Old problem'), (r) => r.email === '' && r.name === '' && empty(r.fieldErrors) && !r.formError, 'empty fields and no messages', 'Only a successful submit clears the form: return empty email and name and clear both kinds of message.');
    const goals = { empty: !bad.empty, failed: !bad.net, reply: !bad['400'] && !bad['500'] && !bad.ok };
    return { ok: !problems.length, goals, problems, output: lines.join('\n') };
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'mcq', correct: 'form', why: {
      form: 'A 500 is not about the email or the name, so it belongs in one form-level message, and the typed text stays so the person can try again.',
      field: 'A 500 is not about any one field. Pointing at the email would send the person to fix something that is not wrong.',
      clear: 'Clearing the form throws away what the person typed, so they must retype everything because of a server problem.',
      silent: 'A 500 means the server failed to handle the request. Nothing says it was saved, and showing nothing leaves the person guessing.' },
      retry: 'Ask whether a server error is about one field, and whether the person should have to retype.' },
    { kind: 'editor', ...base, success: 'Every outcome returns something the form can show.', evaluate: submitCheck },
    { kind: 'mcq', correct: 'keep', why: {
      keep: 'Client checks are a convenience. The server can still reject the request, and the form must show why.',
      agree: 'The server has rules the client cannot know, and requests can bypass your form.',
      remove: 'They give people faster feedback, so they are still worth having.',
      generic: 'That removes the field-level detail people need to fix the problem.' },
      retry: 'Think about what only the server can know, and about requests that never went through your form.' },
    { kind: 'editor', ...base, success: 'Each outcome returns the next form state: failures keep the typed text, and success clears it.', evaluate: handleCheck },
  ];
})();
