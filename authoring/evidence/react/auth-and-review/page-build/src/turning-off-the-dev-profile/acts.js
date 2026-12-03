window.PEP_GUESS = { correct: 'open', why: {
  open: 'That profile permits all requests, so anyone who can reach the server can call its endpoints with no credentials, wherever it happens to be running.',
  public: 'The profile permits all requests, not just the public ones.',
  local: 'A profile applies wherever it is active. It does not check where it is running.',
  login: 'A login page does not protect endpoints. The server has to.' } };
(() => {
  /* Static checks, text only: nothing is started or built. The Output tab shows what the text asks for, rendered
     through the kit as a plain list. */
  const noHash = (code) => code.split('\n').map((l) => (/^\s*[#!]/.test(l) ? '' : l)).join('\n');
  const noJsComments = (code) => code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => (/^['"`]/.test(m) ? m : ''));
  const program = (lines) => `function App() {\n  return (\n    <ul className="ps-out">\n${lines.map((l) => `      <li>{${JSON.stringify(l)}}</li>`).join('\n')}\n    </ul>\n  );\n}`;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const staticEditor = (key, linesOf, check, success) => ({
    kind: 'editor', key, success, source: (code) => program(linesOf(code)),
    previewName: 'Output',
    liveNote: 'Live output: what the text asks for. Press Check to check it against the task.',
    evaluate: (code, ctx) => {
      const r = check(code);
      try { ctx.mount(code); } catch (e) { /* the Output list is a courtesy; the check decides */ }
      const out = linesOf(code).join('; ');
      if (r.incomplete) return { ...r, output: out };
      return { ...r, msg: r.ok ? undefined : esc(r.problems[0].msg), output: r.ok ? `${success} ${out}` : `Config check: not matching yet. ${out}` };
    } });

  /* Activity 2: which profiles the properties file leaves active. */
  const profiles = (code) => {
    const t = noHash(code);
    const act = [...t.matchAll(/^\s*spring\.profiles\.active\s*[=:]\s*(.*?)\s*$/gm)].pop();
    const inc = [...t.matchAll(/^\s*spring\.profiles\.include\s*[=:]\s*(.*?)\s*$/gm)].pop();
    const list = (m) => (m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : []);
    return { active: list(act), include: list(inc) };
  };
  const lines2 = (code) => {
    const p = profiles(code);
    const all = [...p.active, ...p.include];
    return [all.length ? `The following ${all.length} profile${all.length > 1 ? 's are' : ' is'} active: ${all.map((x) => `"${x}"`).join(', ')}` : 'No active profile set, falling back to 1 default profile: "default"'];
  };
  const check2 = (code) => {
    const t = noHash(code);
    const p = profiles(code);
    const problems = [];
    if ([...p.active, ...p.include].some((x) => x === 'dev')) problems.push({ kind: 'error', msg: 'dev is still an active profile, so its open endpoints would still be served. Take it out of the profile list.' });
    if (!/^\s*server\.port\s*=\s*8080\s*$/m.test(t) || !/^\s*logging\.level\.root\s*=\s*INFO\s*$/m.test(t)) problems.push({ kind: 'error', msg: 'Keep the other settings (server.port and logging.level.root) as they were.' });
    return { ok: !problems.length, goals: { dev: !problems.some((x) => /^dev is/.test(x.msg)), keep: !problems.some((x) => /^Keep/.test(x.msg)) }, problems };
  };

  /* Activity 4: .env.local and src/api.js. */
  const parts = (code) => {
    const i = code.indexOf('// --- src/api.js ---');
    const j = code.indexOf('// --- .env.local ---');
    if (i < 0 || j < 0 || j > i) return null;
    return { env: noHash(code.slice(j, i).replace('// --- .env.local ---', '')), js: noJsComments(code.slice(i)) };
  };
  const envVar = (env) => { const m = /^\s*([A-Za-z_][\w]*)\s*=\s*(\S*)\s*$/m.exec(env); return m ? { name: m[1], value: m[2].replace(/^(['"])(.*)\1$/, '$2') } : null; };
  const readsVar = (js) => {
    const names = [...js.matchAll(/import\.meta\.env\.([A-Za-z_]\w*)|import\.meta\.env\[\s*['"]([A-Za-z_]\w*)['"]\s*\]/g)].map((m) => m[1] || m[2]);
    const d = /\{([^}]*)\}\s*=\s*import\.meta\.env/.exec(js);
    if (d) d[1].split(',').map((x) => x.split(':')[0].trim()).filter(Boolean).forEach((x) => names.push(x));
    return names;
  };
  const lines4 = (code) => {
    const p = parts(code);
    if (!p) return ['Keep the two file marker comments (// --- … ---) so the files can be told apart.'];
    const v = envVar(p.env);
    const r = readsVar(p.js);
    return [
      v ? `.env.local sets ${v.name}${v.value ? ` to ${v.value}` : ' with no value'}; ${v.name.startsWith('VITE_') ? 'Vite exposes it to the browser' : 'Vite does not expose it to the browser'}` : '.env.local sets no variable',
      r.length ? `src/api.js reads import.meta.env.${r[0]}` : 'src/api.js reads no environment variable',
    ];
  };
  const check4 = (code) => {
    const p = parts(code);
    if (!p) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the two file marker comments so the files can be told apart.' }] };
    const problems = [];
    const goals = { env: false, read: false, creds: true };
    const v = envVar(p.env);
    if (!v) problems.push({ kind: 'error', msg: '.env.local should set the orders address variable.' });
    else if (!v.name.startsWith('VITE_')) problems.push({ kind: 'error', msg: `${v.name} is not exposed to the browser. The prefix is what makes Vite expose a variable.` });
    else if (v.value !== 'http://localhost:8080') problems.push({ kind: 'error', msg: `${v.name} is ${v.value || 'empty'}. Set it to http://localhost:8080, the local back end's address.` });
    else goals.env = true;
    const r = readsVar(p.js);
    if (!r.length) problems.push({ kind: 'error', msg: 'src/api.js should read the variable from import.meta.env.' });
    else if (v && !r.includes(v.name)) problems.push({ kind: 'error', msg: `src/api.js reads ${r[0]}, but .env.local sets ${v.name}. Use one name in both files.` });
    else if (/prod\.example\.com/.test(p.js)) problems.push({ kind: 'error', msg: 'The hard-coded address is still there.' });
    else goals.read = true;
    if (!/credentials\s*:\s*['"]include['"]/.test(p.js)) { problems.push({ kind: 'error', msg: 'Keep sending credentials with the request.' }); goals.creds = false; }
    return { ok: !problems.length, goals, problems };
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    staticEditor(2, lines2, check2, 'The dev profile is off.'),
    { kind: 'mcq', correct: 'both', why: {
      both: 'Working while signed in does not show the endpoint is protected. Testing signed out proves the server refuses, and checking the app proves it copes with the refusal.',
      nothing: 'A browser that is already signed in looks the same either way. This proves nothing about protection.',
      exact401: 'Either can be right, depending on the back end\'s security configuration. What matters is the refusal.',
      grep: 'That tells you little about what is active on the running server.' } },
    staticEditor(4, lines4, check4, 'The API address now lives in configuration.'),
  ];
})();
