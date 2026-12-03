window.PEP_GUESS = { correct: 'nodefault', why: {
  nodefault: 'Without braces, an import asks for the default export, and <code>Logo.jsx</code> does not have one.',
  works: 'Matching the name is not enough. The import form has to match the export form too.',
  empty: 'The build reports the missing export instead of quietly giving you an empty component.',
  jsx: 'Importing <code>.jsx</code> files is exactly what a Vite React project does.' } };
(() => {
  /* Static checks for the multi-file editors: the text is split at its "// --- src/<file> ---" markers, comments are
     blanked (strings kept, so paths survive) and import/export lines are read. Nothing is built or run; the Output
     tab shows what each import asks for, rendered through the kit as a plain list. */
  const noComments = (code) => code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => (/^['"`]/.test(m) ? m : m.replace(/[^\n]/g, ' ')));
  const sections = (code, files) => {
    const at = files.map((f) => code.indexOf(`// --- src/${f} ---`));
    if (at.some((i) => i < 0)) return null;
    const out = {};
    files.forEach((f, k) => {
      const start = at[k];
      const end = k + 1 < files.length ? at[k + 1] : code.length;
      out[f] = { text: noComments(code.slice(start, end)), line: code.slice(0, start).split('\n').length };
    });
    return out;
  };
  const lineOf = (sec, index) => sec.line + sec.text.slice(0, index).split('\n').length - 1;
  const imports = (sec) => {
    const list = [];
    for (const m of sec.text.matchAll(/\bimport\s+([\s\S]+?)\s+from\s+(['"])([^'"]+)\2/g)) {
      const line = lineOf(sec, m.index);
      const named = /\{([^}]*)\}/.exec(m[1]);
      const def = m[1].replace(/\{[^}]*\}/, '').replace(/,/g, ' ').trim();
      if (def) list.push({ imported: 'default', local: def, braces: false, path: m[3], line });
      if (named) named[1].split(',').map((s) => s.trim()).filter(Boolean).forEach((spec) => {
        const [imported, local = imported] = spec.split(/\s+as\s+/).map((s) => s.trim());
        list.push({ imported, local, braces: imported !== 'default', path: m[3], line });
      });
    }
    return list;
  };
  const exportsOf = (sec) => {
    const t = sec.text;
    const named = new Set();
    let def = null;
    const d1 = /\bexport\s+default\s+function\s*([A-Za-z_$][\w$]*)?/.exec(t);
    const d2 = /\bexport\s+default\s+(?!function\b)([A-Za-z_$][\w$]*)/.exec(t);
    if (d1) def = d1[1] || '(unnamed)'; else if (d2) def = d2[1];
    for (const m of t.matchAll(/\bexport\s+(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)) named.add(m[1]);
    for (const m of t.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
      m[1].split(',').map((s) => s.trim()).filter(Boolean).forEach((spec) => {
        const [local, exported = local] = spec.split(/\s+as\s+/).map((s) => s.trim());
        if (exported === 'default') def = local; else named.add(exported);
      });
    }
    return { def, named };
  };
  const own = (p) => /^\.\.?\//.test(p);
  const describe = (i) => `${i.local} ← ${i.braces ? `the export named ${i.imported}` : 'the default export'} of ${own(i.path) ? i.path : `the npm package "${i.path}"`}`;
  const exportLine = (file, ex) => `${file} exports: ${[ex.def ? `${ex.def} (default)` : '', ...[...ex.named].map((x) => `${x} (named)`)].filter(Boolean).join(', ') || 'nothing'}`;
  /* The kit renders the description lines, so the live Output tab follows each edit. */
  const program = (lines) => `function App() {\n  return (\n    <ul className="ps-out">\n${lines.map((l) => `      <li>{${JSON.stringify(l)}}</li>`).join('\n')}\n    </ul>\n  );\n}`;
  const npmMsg = (name) => `A bare name like ${name}.jsx would be looked up as an npm package. Own files start with ./`;

  /* Activity 3: Header.jsx (default Header, named Nav) and App.jsx's two imports. */
  const TWO = ['Header.jsx', 'App.jsx'];
  const lines3 = (code) => {
    const s = sections(code, TWO);
    if (!s) return ['Keep the two file marker comments (// --- src/… ---) so the files can be told apart.'];
    return [exportLine('Header.jsx', exportsOf(s['Header.jsx'])), ...imports(s['App.jsx']).map(describe)];
  };
  const check3 = (code) => {
    const s = sections(code, TWO);
    if (!s) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the two file marker comments so the files can be told apart.' }] };
    const problems = [];
    const ex = exportsOf(s['Header.jsx']);
    if (ex.def !== 'Header' || !ex.named.has('Nav')) problems.push({ kind: 'error', msg: 'Leave the export lines in Header.jsx as they were; fix the imports.', line: 2 });
    const list = imports(s['App.jsx']);
    const appCode = s['App.jsx'].text;
    const usedAsTag = (name) => /^[A-Za-z_$][\w$]*$/.test(name) && new RegExp(`<${name}\\b`).test(appCode);
    const h = list.find((x) => x.local === 'Header') || list.find((x) => x.imported === 'default' && usedAsTag(x.local));
    const n = list.find((x) => x.imported === 'Nav') || list.find((x) => x.local === 'Nav');
    const goals = { header: false, nav: false };
    const pathOk = (p) => /^\.\/Header(\.jsx)?$/.test(p);
    if (!h) problems.push({ kind: 'error', msg: 'App needs an import that brings in Header.' });
    else {
      if (h.braces) problems.push({ kind: 'error', msg: 'Header has a default export, but this import asks for a named one. Compare it with the default import in the example.', line: h.line });
      if (!pathOk(h.path)) problems.push({ kind: 'error', msg: own(h.path) ? 'Header.jsx sits next to App.jsx, at ./Header.jsx.' : npmMsg('Header'), line: h.line });
      goals.header = !h.braces && pathOk(h.path);
    }
    if (!n) problems.push({ kind: 'error', msg: 'App needs an import that brings in Nav.' });
    else {
      if (!n.braces) problems.push({ kind: 'error', msg: 'Nav is a named export, but this import asks for the default one. Compare it with the named import in the example.', line: n.line });
      if (!pathOk(n.path)) problems.push({ kind: 'error', msg: own(n.path) ? 'Header.jsx sits next to App.jsx, at ./Header.jsx.' : npmMsg('Header'), line: n.line });
      goals.nav = n.braces && pathOk(n.path);
    }
    return { ok: !problems.length, goals, problems };
  };

  /* Activity 5: main.jsx finds the root div; App's import of Card matches Card.jsx's export. */
  const THREE = ['main.jsx', 'App.jsx', 'Card.jsx'];
  const rootLookup = (sec) => {
    const g = /document\s*\.\s*getElementById\(\s*(['"`])([^'"`]*)\1\s*\)/.exec(sec.text);
    const q = /document\s*\.\s*querySelector\(\s*(['"`])([^'"`]*)\1\s*\)/.exec(sec.text);
    if (g) return { how: 'id', value: g[2], line: lineOf(sec, g.index) };
    if (q) return { how: 'selector', value: q[2], line: lineOf(sec, q.index) };
    return null;
  };
  const lines5 = (code) => {
    const s = sections(code, THREE);
    if (!s) return ['Keep the three file marker comments (// --- src/… ---) so the files can be told apart.'];
    const r = rootLookup(s['main.jsx']);
    return [
      r ? `main.jsx renders App into ${r.how === 'id' ? `the element with id "${r.value}"` : `the element matching "${r.value}"`}` : 'main.jsx looks up no page element',
      ...imports(s['App.jsx']).map((i) => `App.jsx: ${describe(i)}`),
      exportLine('Card.jsx', exportsOf(s['Card.jsx'])),
    ];
  };
  const check5 = (code) => {
    const s = sections(code, THREE);
    if (!s) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the three file marker comments so the files can be told apart.' }] };
    const problems = [];
    const goals = { root: false, card: false };
    const main = s['main.jsx'];
    const r = rootLookup(main);
    if (!r) problems.push({ kind: 'error', msg: 'main.jsx no longer looks up the page\'s root div. Keep the document.getElementById line.', line: main.line });
    else if (r.how === 'id' && r.value.startsWith('#')) problems.push({ kind: 'error', msg: 'getElementById takes the id itself, without #.', line: r.line });
    else if ((r.how === 'id' && r.value !== 'root') || (r.how === 'selector' && r.value !== '#root')) problems.push({ kind: 'error', msg: 'index.html\'s root div has the id root.', line: r.line });
    else goals.root = true;
    if (!/createRoot\(\s*[A-Za-z_$][\w$]*\s*\)\s*\.\s*render\(\s*<App\s*\/>\s*\)/.test(main.text)) problems.push({ kind: 'error', msg: 'Keep the createRoot line that renders App.', line: main.line });
    const appImport = imports(main).find((i) => i.local === 'App');
    const appEx = exportsOf(s['App.jsx']);
    if (!appImport || !/^\.\/App(\.jsx)?$/.test(appImport.path) || (appImport.braces ? !appEx.named.has(appImport.imported) : !appEx.def)) {
      problems.push({ kind: 'error', msg: 'main.jsx\'s import of App no longer matches App.jsx\'s export. Leave those two lines as they were.', line: appImport ? appImport.line : main.line });
    }
    const card = imports(s['App.jsx']).find((i) => i.local === 'Card');
    const ex = exportsOf(s['Card.jsx']);
    if (!card) problems.push({ kind: 'error', msg: 'App needs an import that brings in Card.', line: s['App.jsx'].line });
    else {
      const pathOk = /^\.\/Card(\.jsx)?$/.test(card.path);
      if (!pathOk) problems.push({ kind: 'error', msg: own(card.path) ? 'Card.jsx sits next to App.jsx, at ./Card.jsx.' : npmMsg('Card'), line: card.line });
      let match;
      if (!card.braces) {
        match = Boolean(ex.def);
        if (!match) problems.push({ kind: 'error', msg: 'App imports Card without braces, so it asks for the default export; Card.jsx has none.', line: card.line });
      } else {
        match = ex.named.has(card.imported);
        if (!match) problems.push({ kind: 'error', msg: `App imports { ${card.imported} }, so it asks for a named export called ${card.imported}; Card.jsx has none.`, line: card.line });
      }
      goals.card = pathOk && match;
    }
    return { ok: !problems.length, goals, problems };
  };

  const staticEditor = (key, linesOf, check, success) => ({
    kind: 'editor', key, success, source: (code) => program(linesOf(code)),
    previewName: 'Output',
    liveNote: 'Live output: what each import, export and root line asks for. Press Check to check it against the task.',
    evaluate: (code, ctx) => {
      const r = check(code);
      try { ctx.mount(code); } catch (e) { /* the Output list is a courtesy; the check above decides */ }
      const out = linesOf(code).join('; ');
      if (r.incomplete) return { ...r, output: out };
      return { ...r, msg: r.ok ? undefined : r.problems[0].msg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), output: r.ok ? `${success} ${out}` : `Import check: not all lines match yet. ${out}` };
    } });

  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'mcq', correct: 'chain', why: {
      chain: 'The page loads first; its script tag runs <code>main.jsx</code>, which renders <code>App</code> into the root div.',
      'app-first': '<code>App</code> is only a function until <code>main.jsx</code> renders it, and <code>main.jsx</code> runs only because the page\'s script tag loads it.',
      'main-first': '<code>main.jsx</code> needs the page\'s root div to exist, and the page is what loads <code>main.jsx</code>.',
      'package-first': '<code>package.json</code> lists dependencies and scripts for npm; the browser never runs it, and this order skips <code>main.jsx</code>.' } },
    staticEditor(3, lines3, check3, 'Header (default) and Nav (named) now resolve to ./Header.jsx.'),
    { kind: 'mcq', correct: 'dev', why: {
      dev: 'It starts the dev server, which serves your source and updates the page as you save (hot module replacement).',
      build: 'It writes production files to <code>dist</code> and finishes; it serves nothing while you edit.',
      preview: 'It serves the last build from <code>dist</code>, so your saved edits do not show until you build again.',
      install: 'It installs the dependencies listed in <code>package.json</code>; it starts no server.' } },
    staticEditor(5, lines5, check5, 'Start-up check: main.jsx renders into #root, and Card resolves as App imports it.'),
  ];
})();
