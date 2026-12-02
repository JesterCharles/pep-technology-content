window.PEP_GUESS = { correct: 'info', why: {
  undef: 'Without a default, a missing prop is <code>undefined</code> and React shows nothing for it. Here <code>= \'info\'</code> supplies a value.',
  blank: 'That blank is what you would see with no default. A missing prop with a default takes the default.',
  info: '<code>text</code> arrives from the parent. <code>tone</code> was not passed, so its default value applies.',
  error: 'React does not require props to be passed. A missing one is simply <code>undefined</code> unless it has a default.' } };
/* Strip comments and string contents so a commented-out line or a string never counts as code. */
window.PEP_CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
window.PEP_ACTIVITIES = [
  { kind: 'guess' },
  (() => {
    /* Activity 2: Badge is fixed (shown read-only); the learner edits only the parent's Badge tag. The tag is
       placed inside App's return, with comment-only lines blanked so error line numbers still match App.jsx. */
    const PRE = "function Badge({ name, level = 'learner' }) {\n  return <p className=\"badge\">{name} ({level})</p>;\n}\n\nfunction App() {\n  return (\n";
    const POST = '\n  );\n}';
    const OFFSET = PRE.split('\n').length - 1;
    const body = (code) => code.split('\n').map((l) => (/^\s*\/\//.test(l) ? '' : l)).join('\n');
    const source = (code) => (body(code).trim() ? PRE + body(code) + POST : null);
    const shift = (r) => { (r.problems || []).forEach((p) => { if (p.line) p.line = Math.max(1, p.line - OFFSET); }); return r; };
    return { kind: 'editor', key: 2, names: ['App', 'Badge'], source,
      success: 'The parent passed the name, and the badge supplied its own default level.',
      evaluate: (code, { kit, preview }) => {
        const goals = { name: false, level: false };
        const src = source(code);
        if (src === null) return { incomplete: true, problems: [{ kind: 'error', msg: 'Write one <Badge /> tag under the TODO lines.' }] };
        const text = body(code);
        const tag = (/<Badge\b[\s\S]*?\/?>/.exec(text) || [''])[0];
        const bareName = /\bname\s*=\s*\{\s*Grace\s*\}/.test(tag);
        const parentDefault = /\{\s*level\s*=[^=]/.test(tag);
        let app;
        try { app = kit.app(src, ['App', 'Badge']); } catch (e) { return shift(kit.compileError(e)); }
        try { app.mount(preview, app.el(app.exports.App, {})); } catch (e) {
          if (bareName) return { ok: false, goals, problems: [{ kind: 'error', msg: `ReferenceError: ${e.message}` }], msg: 'Grace is text, so it needs quotes: <code>name="Grace"</code>. In braces, <code>Grace</code> is read as a variable, and none exists.' };
          if (parentDefault) return { ok: false, goals, problems: [{ kind: 'error', msg: `${e.name || 'Error'}: ${e.message}` }], msg: 'A default lives in the component\'s own parameter list (<code>level = \'learner\'</code> in Badge). The parent can only pass a value or leave the prop out.' };
          return shift(kit.compileError(e));
        }
        const p = preview.querySelector('p.badge');
        if (!p) return { ok: false, goals, problems: [{ kind: 'error', msg: 'App should render the Badge.' }], msg: 'App should render the Badge: keep one <code>&lt;Badge /&gt;</code> tag.' };
        const out = p.textContent.trim();
        const attrs = [...tag.matchAll(/\s([A-Za-z_$][\w$]*)\s*=/g)].map((m) => m[1]);
        const extra = attrs.filter((x) => !['name', 'level', 'key'].includes(x));
        const levelPassed = attrs.includes('level');
        goals.name = out.startsWith('Grace (');
        goals.level = !levelPassed && out.endsWith('(learner)');
        const problems = [];
        let msg; let near = false;
        if (!goals.name) msg = `The badge reads "${out}". Pass the name Grace, in quotes: <code>name="Grace"</code>.`;
        else if (extra.length) msg = `Badge reads only <code>name</code> and <code>level</code>, so <code>${extra.join(', ')}</code> does nothing. A default lives inside Badge; the parent can only pass a value or leave the prop out.`;
        else if (levelPassed && out === 'Grace (learner)') {
          near = true;
          msg = /level\s*=\s*\{\s*undefined\s*\}/.test(tag)
            ? '<code>level={undefined}</code> does let the default apply, but leaving the prop out says the same thing plainly.'
            : 'Right text, but you passed <code>level="learner"</code> yourself, so the default never came into play. Leave <code>level</code> out and the badge supplies <code>learner</code> on its own.';
        } else if (levelPassed && /\(\)$/.test(out)) msg = 'An empty or null <code>level</code> is still a value the parent passed, so the default does not apply. A default fills a prop only when it is missing: leave <code>level</code> out.';
        else if (levelPassed) msg = `The parent still passes <code>level</code>, so the badge shows ${out.replace(/^.*\(|\)$/g, '')}. A default applies only when the prop is missing: leave <code>level</code> out.`;
        if (msg) problems.push({ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') });
        return { ok: !msg, near, goals, problems, msg, output: `Rendered: ${out}` };
      } };
  })(),
  { kind: 'editor', key: 3, names: ['App', 'Panel'], success: 'Panel now frames whatever you nest inside it.',
    evaluate: (code, { kit, preview }) => {
      let app;
      try { app = kit.app(code, ['App', 'Panel']); } catch (e) { return kit.compileError(e); }
      const { App } = app.exports;
      if (!App) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the App function.' }] };
      try { app.mount(preview, app.el(App, {})); } catch (e) { return kit.compileError(e); }
      const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
      const panels = [...preview.querySelectorAll('section.panel')];
      const head = (i) => panels[i]?.querySelector('h3')?.textContent.trim();
      const para = (i) => panels[i]?.querySelector('p')?.textContent.trim();
      const goals = { tip: head(0) === 'Tip', note: head(1) === 'Note', kids: panels.length === 2 && para(0) === 'Save often' && para(1) === 'Back up your work' };
      if (panels.length !== 2) problems.push({ kind: 'error', msg: 'App should still render two panels.' });
      if (!goals.tip) problems.push({ kind: 'error', msg: `The first heading reads "${head(0) ?? ''}". Pass the title Tip to the first Panel in App, and show the title prop in the h3.` });
      if (!goals.note) problems.push({ kind: 'error', msg: `The second heading reads "${head(1) ?? ''}". A missing title should fall back to the default.` });
      if (!goals.kids) problems.push({ kind: 'error', msg: 'The nested paragraphs are not showing inside their panels.' });
      return { ok: !problems.length, problems, goals, output: 'Rendered: ' + app.text() };
    } },
  { kind: 'editor', key: 4, names: ['App', 'Score', 'Board'], success: 'The scoreboard renders from props alone: Score works out the total in a constant, and Board frames whatever scores it is given.',
    evaluate: (code, { kit, preview }) => {
      let app;
      try { app = kit.app(code, ['App', 'Score', 'Board']); } catch (e) { return kit.compileError(e); }
      const { App } = app.exports;
      if (!App) return { incomplete: true, problems: [{ kind: 'error', msg: 'Keep the App function.' }] };
      const goals = { sum: false, bonus: false, board: false };
      try { app.mount(preview, app.el(App, {})); } catch (e) {
        if (/read.only|object is not extensible|Cannot assign/i.test(e.message)) {
          return { ok: false, goals, problems: [{ kind: 'error', msg: `TypeError: ${e.message}` }], output: 'Nothing rendered: Score threw while rendering.', msg: 'Score assigns to one of its props, and props are read-only, so it throws. Read the props, then keep the sum in a new constant.' };
        }
        return kit.compileError(e);
      }
      const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
      const items = [...preview.querySelectorAll('ul li')].map((li) => li.textContent.replace(/\s+/g, ' ').trim());
      const h3 = preview.querySelector('section.board h3')?.textContent.trim();
      const clean = window.PEP_CLEAN(code);
      const scoreSrc = (/function\s+Score\s*\(([^)]*)\)\s*\{([\s\S]*?)\n\}/.exec(clean) || [, '', ''])
      const params = scoreSrc[1].replace(/[{}\s]/g, '').split(',').map((p) => p.split('=')[0]).filter(Boolean);
      const reassigns = params.some((p) => new RegExp(`(^|[^.\\w$])${p}\\s*(=(?!=)|\\+=|-=|\\+\\+|--)`).test(scoreSrc[2]));
      goals.sum = items[0] === 'Ada: 15' && !reassigns;
      goals.bonus = items[1] === 'Grace: 8';
      const boardSrc = (/function\s+Board\s*\([^)]*\)\s*\{([\s\S]*?)\n\}/.exec(code) || [, ''])[1];
      const fixedTitle = /Week 1/.test(boardSrc);
      goals.board = h3 === 'Week 1' && items.length === 2 && !fixedTitle;
      if (items[1] === 'Grace: NaN') problems.push({ kind: 'error', msg: 'Grace shows NaN: her Score has no bonus prop, so points + bonus adds undefined. Give bonus a default of 0.' });
      else if (!goals.bonus) problems.push({ kind: 'error', msg: `The second score reads "${items[1] ?? ''}". It should read Grace: 8.` });
      if (items[0] !== 'Ada: 15') problems.push({ kind: 'error', msg: `The first score reads "${items[0] ?? ''}". It should read Ada: 15 (10 points plus a 5 bonus).` });
      if (reassigns) problems.push({ kind: 'error', msg: 'Score reassigns a name it read from its props. The output is right, but readers expect that name to keep the value the parent passed: keep the sum in a new constant, such as total.' });
      if (fixedTitle) problems.push({ kind: 'error', msg: 'Board types Week 1 itself. Read the title prop, so the same Board works for any week.' });
      else if (h3 !== 'Week 1') problems.push({ kind: 'error', msg: `Board's heading reads "${h3 ?? ''}". Read the title prop and show it in the h3.` });
      if (items.length !== 2) problems.unshift({ kind: 'error', msg: 'Board should show the two nested scores in its list: place children inside the ul.' });
      return { ok: !problems.length, problems, goals, output: 'Rendered: ' + app.text(), near: reassigns && items[0] === 'Ada: 15' && goals.bonus && goals.board, msg: reassigns && items[0] === 'Ada: 15' ? 'Score reassigns a name it read from its props. Keep the sum in a new constant instead.' : undefined };
    } },
];
