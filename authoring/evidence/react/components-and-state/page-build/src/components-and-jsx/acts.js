window.PEP_GUESS = { correct: 'fails', why: {
  both: 'JSX looks like HTML but has stricter rules, and this snippet breaks two of them.',
  fails: 'A component returns one outer element, and every JSX tag must be closed. The compiler stops on this code.',
  drops: 'The compiler does not drop elements. It reports an error so the mistake cannot be missed.',
  blank: 'This is caught before the page runs, because JSX is turned into JavaScript during the build.' } };
/* Strip comments and string contents so a commented-out line or a string never counts as code. */
window.PEP_CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
(() => {
  /* Names of the functions and arrow-function constants the learner's code defines. */
  const defined = (code) => [...window.PEP_CLEAN(code).matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)|\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/g)].map((m) => m[1] || m[2]);
  /* JSX tags that start lowercase but name one of those functions (case-insensitively): React reads them as HTML tags. */
  const lowerTags = (code) => {
    const fns = defined(code);
    return [...window.PEP_CLEAN(code).matchAll(/<([a-z][\w$]*)\b/g)].map((m) => m[1]).filter((t) => fns.some((f) => f.toLowerCase() === t.toLowerCase()));
  };
  /* Re-run the code with one constant changed, to tell a worked-out value from a typed-in one. */
  const rerun = (code, name, from, to, root, names, ctx) => {
    const changed = code.replace(new RegExp(`\\b(const|let|var)(\\s+${name}\\s*=\\s*)${from}\\b`), (m, kw, mid) => kw + mid + to);
    if (changed === code) return null;
    try { return ctx.mount(changed, { into: document.createElement('div'), root, names }).text(); } catch (e) { return null; }
  };
  const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', key: 2, names: ['App', 'Welcome'], success: 'App renders your component, and the receipt works its total out from the data.',
      evaluate: (code, ctx) => {
        const { kit } = ctx;
        let app;
        try { app = ctx.mount(code); } catch (e) { return kit.compileError(e); }
        const { Welcome } = app.exports;
        const text = app.text();
        const goals = { welcome: false, use: false, total: false };
        const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
        let msg;
        let near = false;
        if (Welcome) {
          try {
            const solo = ctx.mount(code, { into: document.createElement('div'), root: 'Welcome' });
            const h2 = solo.root().querySelector('h2');
            goals.welcome = Boolean(h2 && h2.textContent.trim() === 'Welcome to PEP');
          } catch (e) { goals.welcome = false; }
        }
        const h2 = ctx.preview.querySelector('h2');
        const para = ctx.preview.querySelector('p');
        const used = Boolean(Welcome && app.renders().Welcome);
        const above = Boolean(h2 && para && (h2.compareDocumentPosition(para) & Node.DOCUMENT_POSITION_FOLLOWING));
        goals.use = used && above;
        const lower = lowerTags(code);
        if (!Welcome) msg = 'There is no function named Welcome yet. Capitalization matters.';
        else if (!used && lower.length) msg = `App uses <code>&lt;${lower[0]} /&gt;</code>, a lowercase tag, so React treats it as an HTML tag and never calls your function.`;
        else if (!used) msg = 'Welcome exists but App never renders it. Use it as a tag inside App.';
        else if (!goals.welcome) msg = 'Welcome should return one <code>h2</code> reading exactly <code>Welcome to PEP</code>.';
        if (msg) problems.push({ kind: 'error', msg: msg.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>') });
        if (/Total:\s*48(?!\d)/.test(text)) {
          const again = rerun(code, 'units', '4', '5', 'App', ['App', 'Welcome'], ctx);
          goals.total = Boolean(again && /Total:\s*60(?!\d)/.test(again));
          if (!goals.total) problems.push({ kind: 'error', msg: 'The number is typed in, not worked out: changing units did not change the total.' });
        } else problems.push({ kind: 'error', msg: 'The receipt does not show the total yet. Text outside curly braces shows exactly as typed, so the calculation belongs inside braces.' });
        if (!problems.length && !above) {
          near = true;
          msg = 'Welcome should come above the receipt: move its tag before the paragraph.';
          problems.push({ kind: 'error', msg });
        }
        return { ok: !problems.length, near, goals, problems, msg: msg || (problems.length ? html(problems[0].msg) : undefined), output: 'Rendered: ' + text };
      } },
    { kind: 'editor', key: 3, root: 'Feedback', names: ['Feedback'], success: 'That is the conversion you do whenever you bring existing markup into a component.',
      evaluate: (code, ctx) => {
        const { kit } = ctx;
        const clean = window.PEP_CLEAN(code);
        const goals = { root: false, attrs: /\bclassName\s*=/.test(clean) && /\bhtmlFor\s*=/.test(clean) && !/\sclass\s*=/.test(clean) && !/\sfor\s*=/.test(clean), closed: false };
        let app;
        try { app = ctx.mount(code); } catch (e) {
          const m = /^Expected the closing tag <\/(input|img|br|hr)> /.exec(e.message || '');
          if (/^Adjacent JSX elements/.test(e.message || '')) {
            return { ok: false, goals, problems: [{ kind: 'error', msg: e.message, line: e.line }], msg: 'The return has two outer elements side by side. Wrap them in one parent element or a fragment.' };
          }
          if (m) {
            goals.root = true;
            const lines = code.split('\n');
            let at = e.line || lines.length;
            while (at > 1 && !lines[at - 1].includes('<' + m[1])) at--;
            const said = `The <${m[1]}> tag on this line is never closed. A tag that wraps no content ends with a slash, like <br />.`;
            return { ok: false, goals, problems: [{ kind: 'error', line: at, msg: said }], msg: html(said) };
          }
          return kit.compileError(e);
        }
        goals.root = true;
        const pv = ctx.preview;
        goals.closed = Boolean(pv.querySelector('hr'));
        const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
        if (!pv.querySelector('h3')) problems.push({ kind: 'error', msg: 'Keep the h3 heading, Send feedback.' });
        if (!pv.querySelector('label.hint')) problems.push({ kind: 'error', msg: 'The label should keep its hint class, written the JSX way.' });
        if (!pv.querySelector('label[for="note"]')) problems.push({ kind: 'error', msg: 'The label is not tied to the textarea yet. Check how the for attribute is written in JSX.' });
        if (!pv.querySelector('textarea#note')) problems.push({ kind: 'error', msg: 'Keep the textarea with id note.' });
        if (!goals.closed) problems.push({ kind: 'error', msg: 'Keep the hr line under the textarea.' });
        if (app.warnings.length) goals.attrs = false;
        return { ok: !problems.length, goals, problems, msg: problems.length ? html(problems[0].msg) : undefined, output: 'Rendered: ' + app.text() };
      } },
    { kind: 'editor', key: 4, names: ['App'], success: 'The card is a component App renders, written in JSX, and its number follows the data.',
      evaluate: (code, ctx) => {
        const { kit } = ctx;
        const goals = { comp: false, attr: false, open: false };
        const fns = defined(code);
        let app;
        try { app = ctx.mount(code); } catch (e) {
          const nd = /^([A-Za-z_$][\w$]*) is not defined/.exec(e.message || '');
          const twin = nd && fns.find((f) => f !== nd[1] && f.toLowerCase() === nd[1].toLowerCase());
          if (twin) return { ok: false, goals, problems: [{ kind: 'error', msg: `ReferenceError: ${e.message}` }], msg: `App renders <code>${nd[1]}</code>, but the function is still named <code>${twin}</code>: the names must match.` };
          return kit.compileError(e);
        }
        const pv = ctx.preview;
        const text = app.text();
        const comps = Object.keys(app.renders()).filter((k) => k !== 'App' && /^[A-Z]/.test(k));
        goals.comp = comps.length > 0 && Boolean(pv.querySelector('section'));
        const h3 = pv.querySelector('h3.title');
        const classWarn = app.warnings.some((w) => /`class`/.test(w));
        goals.attr = Boolean(h3 && h3.textContent.trim() === 'Workshop') && !classWarn;
        const problems = app.warnings.map((msg) => ({ kind: 'error', msg }));
        let msg;
        const lower = lowerTags(code);
        if (!goals.comp && lower.length) msg = `App's <code>&lt;${lower[0]} /&gt;</code> tag starts lowercase, so React treats it as an HTML tag and never calls your function.`;
        else if (!goals.comp) msg = 'App should render the card as a component: a capitalized function, used as a tag.';
        if (msg) problems.unshift({ kind: 'error', msg: msg.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>') });
        if (goals.comp) {
          if (!h3 && !classWarn) problems.push({ kind: 'error', msg: 'Keep the h3 heading, Workshop, with its title class.' });
          if (/Open:\s*18(?!\d)/.test(text)) {
            const again = rerun(code, 'taken', '12', '20', 'App', ['App'], ctx);
            goals.open = Boolean(again && /Open:\s*10(?!\d)/.test(again));
            if (!goals.open) problems.push({ kind: 'error', msg: 'The number is typed in, not worked out from total and taken: changing taken did not change it.' });
          } else problems.push({ kind: 'error', msg: 'The card does not show the open seats yet. Text outside curly braces shows exactly as typed, so the calculation belongs inside braces.' });
        }
        return { ok: !problems.length, goals, problems, msg: msg || (problems.length ? html(problems[0].msg) : undefined), output: 'Rendered: ' + text };
      } },
  ];
})();
