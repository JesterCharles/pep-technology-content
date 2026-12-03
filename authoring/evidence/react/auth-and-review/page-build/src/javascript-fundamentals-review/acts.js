window.PEP_GUESS = { correct: 'right', why: {
  right: 'name is pulled out, rest holds the other properties, and the later role overrides the one spread from rest.',
  later: 'A later property overrides an earlier one, so role becomes user.',
  withname: 'name was taken out by the destructuring, so rest does not include it.',
  undef: 'Destructuring reads the name property, so name is Ada.' } };
(() => {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const program = (lines) => `function App() {\n  return (\n    <ul className="ps-out">\n${lines.map((l) => `      <li>{${JSON.stringify(l)}}</li>`).join('\n')}\n    </ul>\n  );\n}`;
  const freeze = (o) => { Object.values(o).forEach((v) => { if (v && typeof v === 'object') freeze(v); }); return Object.freeze(o); };
  const sample = () => freeze([{ id: 1, name: 'Ada', active: true }, { id: 2, name: 'Lin', active: false }, { id: 3, name: 'Grace', active: true }]);
  const staticEditor = (key, linesOf, check, success) => ({
    kind: 'editor', key, success, source: (code) => program(linesOf(code)),
    previewName: 'Output',
    liveNote: 'Live output: what your code gives back. Press Check to check it against the task.',
    evaluate: (code, ctx) => {
      const r = check(code, ctx);
      try { ctx.mount(code); } catch (e) { /* the Output list is a courtesy; the check decides */ }
      const out = linesOf(code).join('; ');
      if (r.incomplete) return { ...r, output: r.output || out };
      return { ...r, msg: r.ok ? undefined : esc(r.problems[0].msg), output: r.output || (r.ok ? `${success} ${out}` : `Not matching yet. ${out}`) };
    } });

  /* Activity 2: summarize(users), run on a frozen sample. */
  const runSummarize = (code) => {
    const kit = window.PEP_KIT;
    let fns;
    try { fns = kit.runJs(code, ['summarize']); } catch (e) { return { compile: e }; }
    if (!fns.summarize) return { missing: true };
    const input = sample();
    try { return { input, result: fns.summarize(input) }; } catch (e) { return { input, threw: e }; }
  };
  const lines2 = (code) => {
    const r = runSummarize(code);
    if (r.compile) return ['Fix the syntax error to see the result.'];
    if (r.missing) return ['Keep the function name summarize.'];
    if (r.threw) return [`summarize threw: ${r.threw.message}`];
    return [`Result: ${JSON.stringify(r.result)}`];
  };
  const check2 = (code, ctx) => {
    const kit = ctx.kit;
    let fns;
    try { fns = kit.runJs(code, ['summarize']); } catch (e) {
      const ce = kit.compileError(e);
      if (!e.limit && /=>\s*\{\s*(\.\.\.|[A-Za-z_$][\w$]*\s*:)/.test(code)) ce.problems[0].msg = 'To return an object from an arrow function, wrap it in parentheses: => ({ ... }). Without them, the { starts a block of statements.';
      return ce;
    }
    if (!fns.summarize) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the function name summarize.' }] };
    const input = sample();
    const problems = [];
    const goals = { active: true, shape: true, pure: true };
    let r;
    try { r = fns.summarize(input); } catch (e) { return { ok: false, goals: { active: false, shape: false, pure: false }, problems: [{ kind: 'error', msg: `summarize threw: ${e.message}. The input is frozen, so changing a user throws. Build a new object with spread instead.` }], output: 'Threw.' }; }
    if (r === input) { problems.push({ kind: 'error', msg: 'summarize returned the same array it received. Return the new array that filter and map build.' }); goals.pure = false; }
    if (!Array.isArray(r) || r.length !== 2) { problems.push({ kind: 'error', msg: 'The result should hold only the two active users.' }); goals.active = false; goals.shape = false; }
    else if (r.some((x) => !x || typeof x !== 'object')) { problems.push({ kind: 'error', msg: 'Your result holds undefined items, not objects. An arrow function whose body starts with { runs a block and returns nothing; wrap the object in parentheses to return it: => ({ ... }).' }); goals.shape = false; }
    else {
      if (r.map((x) => x.label).join() !== 'ADA,GRACE') { problems.push({ kind: 'error', msg: 'Each result needs label set to the name in upper case.' }); goals.shape = false; }
      if (r.some((x) => 'name' in x)) { problems.push({ kind: 'error', msg: 'The results should not include name.' }); goals.shape = false; }
      if (r.some((x) => x.id === undefined || x.active !== true)) { problems.push({ kind: 'error', msg: 'Keep the other properties, such as id and active.' }); goals.shape = false; }
    }
    return { ok: !problems.length, goals, problems, output: 'Result: ' + JSON.stringify(r) };
  };

  /* Activity 5: import lines in src/App.jsx against the exports of src/math.js (text only). */
  const noComments = (code) => code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => (/^['"`]/.test(m) ? m : ''));
  const split5 = (code) => {
    const i = code.indexOf('// --- src/App.jsx ---');
    const j = code.indexOf('// --- src/math.js ---');
    if (i < 0 || j < 0 || j > i) return null;
    return { math: code.slice(j, i), app: noComments(code.slice(i)) };
  };
  const importsOf = (app) => {
    const flat = app.replace(/^[ \t]*import\b[\s\S]*?\bfrom\s*['"][^'"]*['"][ \t]*;?/gm, (m) => m.replace(/\s*\n\s*/g, ' '));
    const res = { def: null, named: [], path: null, bad: false };
    for (const l of flat.split('\n').filter((x) => /^\s*import\s/.test(x))) {
      const m = /^\s*import\s+(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?:\{\s*([^}]*)\}\s*)?from\s+['"]([^'"]+)['"]\s*;?\s*$/.exec(l);
      if (!m) { res.bad = true; continue; }
      if (m[1]) res.def = m[1];
      if (m[2]) m[2].split(',').map((x) => x.trim()).filter(Boolean).forEach((x) => { const d = /^default\s+as\s+([A-Za-z_$][\w$]*)$/.exec(x); if (d) res.def = d[1]; else res.named.push(x.split(/\s+as\s+/)[0].trim()); });
      res.path = m[3];
    }
    return res;
  };
  const lines5 = (code) => {
    const p = split5(code);
    if (!p) return ['Keep the two file marker comments (// --- src/… ---) so the files can be told apart.'];
    const im = importsOf(p.app);
    const where = im.path ? (/^\.\.?\//.test(im.path) ? im.path : `the npm package "${im.path}"` ) : 'no path';
    return [
      'math.js exports: add (default), PI (named)',
      im.bad ? 'App.jsx: an import line could not be read' : `App.jsx imports ${im.def ? `${im.def} as the default` : 'no default'}${im.named.length ? `, ${im.named.join(', ')} as named` : ''}, from ${where}`,
    ];
  };
  const check5 = (code) => {
    const p = split5(code);
    if (!p) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the two file marker comments so the files can be told apart.' }] };
    const problems = [];
    const goals = { match: false, path: false };
    if (!/export\s+default\s+function\s+add/.test(p.math) || !/export\s+const\s+PI/.test(p.math)) problems.push({ kind: 'error', msg: 'Leave the exports in math.js as they were.' });
    const im = importsOf(p.app);
    if (im.bad) problems.push({ kind: 'error', msg: 'An import line could not be read. A default name comes first, then the named ones in braces.' });
    else {
      const addOk = im.def === 'add', piOk = im.named.includes('PI');
      if (!addOk) problems.push({ kind: 'error', msg: im.named.includes('add') ? 'add has a default export, so it is imported with no braces.' : 'App needs an import that brings in add the way math.js exports it.' });
      if (!piOk) problems.push({ kind: 'error', msg: 'PI is a named export, so it goes in braces.' });
      const pathOk = /^\.\/math(\.js)?$/.test(im.path || '');
      if (!pathOk) problems.push({ kind: 'error', msg: 'A path to your own file starts with ./' });
      goals.match = addOk && piOk;
      goals.path = pathOk;
    }
    return { ok: !problems.length, goals, problems };
  };

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    staticEditor(2, lines2, check2, 'That is the shape of a list-rendering data step in React.'),
    { kind: 'mcq', correct: 'ok', why: {
      ok: 'A 500 is a response, so fetch resolves and the <code>!res.ok</code> line returns \'server said no\'. The catch never runs.',
      catch: 'Not for a 500. fetch resolves with it, so nothing is thrown, and catch only runs when something rejects or throws.',
      ignored: 'It is handled: the <code>!res.ok</code> line returns \'server said no\' before the body is read.' } },
    { kind: 'mcq', correct: 'outer', why: {
      outer: 'With no try and catch inside <code>load</code>, the rejection travels out through the promise that <code>load</code> returned.',
      quiet: 'A rejected <code>await</code> inside an async function rejects the function\'s own promise.',
      crash: 'The outer <code>catch</code> handles it, so <code>setError</code> runs instead.',
      nostatus: 'That line never runs. The <code>await</code> rejects first, so <code>res</code> is never assigned.' } },
    staticEditor(5, lines5, check5, 'The import form now matches both exports.'),
  ];
})();
