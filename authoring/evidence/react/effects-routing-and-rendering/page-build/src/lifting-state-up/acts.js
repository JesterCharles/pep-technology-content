window.PEP_GUESS = { correct: 'both', why: {
  second: 'That needs the panels to coordinate. Here nothing connects them.',
  both: 'Each <code>Panel</code> owns its state and knows nothing about the other, so nothing closes Hours.',
  none: 'Each click opens that panel, and nothing closes either.',
  error: 'Separate state in separate components is normal.' } };
(() => {
  /* Strip comments and string contents so a commented-out line or a string never counts as code. */
  const clean = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
  /* Text of a top-level function or const arrow named `name` in cleaned code, from its name to its closing brace. */
  const inside = (code, name) => {
    const m = new RegExp(`\\bfunction\\s+${name}\\b|\\b(?:const|let|var)\\s+${name}\\s*=`).exec(code); if (!m) return '';
    const close = (open, shut, at) => { let d = 0; for (let j = at; j < code.length; j++) { if (code[j] === open) d++; else if (code[j] === shut && --d === 0) return j; } return -1; };
    let i = m.index + m[0].length;
    while (i < code.length && /\s/.test(code[i])) i++;
    if (code[i] === '(') i = close('(', ')', i) + 1;
    else if (/^function\b/.test(code.slice(i))) { i = code.indexOf('(', i); i = close('(', ')', i) + 1; }
    else if (/[A-Za-z_$]/.test(code[i])) { while (/[\w$]/.test(code[i])) i++; }
    const s = code.indexOf('{', i); if (s < 0) return '';
    const e = close('{', '}', s);
    return e < 0 ? '' : code.slice(m.index, e + 1);
  };
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') }], msg, output });
  const LOOP_A2 = '<code>onClick</code> calls the function while the button is drawn, and setting state there draws it again. Give <code>onClick</code> the handler without calling it.';
  const loopA3 = (c) => {
    const name = (/onClick\s*=\s*\{\s*([A-Za-z_$][\w$]*)\s*\(/.exec(c) || [])[1];
    return `<code>onClick</code> calls the function while the button is drawn, and setting state there draws it again. Pass a function that calls ${name ? `<code>${name}</code>` : 'the handler'}.`;
  };
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    /* Activity 2: one panel open at a time. The check reads each section as open (it shows a paragraph) or closed,
       at the start and after clicking the button in the second section. */
    { kind: 'editor', root: 'Accordion', names: ['Accordion', 'Panel'], success: 'Accordion owns which panel is open, and each Panel reads it from props and asks to be shown.',
      evaluate: (code, { kit, mount, click, isLoop, preview }) => {
        const goals = { child: false, parent: false };
        const c = clean(code);
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, LOOP_A2, 'Nothing rendered: the button looped while it was drawn.');
          return kit.compileError(e);
        }
        const sections = () => [...preview.querySelectorAll('section')];
        const st = () => sections().map((s) => (s.querySelector('p') ? 'open' : 'closed')).join(', ');
        const start = st();
        if (sections().length !== 2) return fail(goals, `The accordion shows ${sections().length} panels. Keep the two panels, Hours and Returns.`, `Start: ${start || '(nothing)'}`);
        if (start !== 'open, closed') return fail(goals, `It starts as: ${start}. The first panel should start open.`, `Start: ${start}`);
        const hit = click(app, 'section:nth-of-type(2) button');
        const after = st();
        const output = `Start: ${start} / After Show on Returns: ${after}. The preview still works: try it.`;
        if (!hit.found) return fail(goals, 'Keep a Show button on the closed panel.', output);
        if (hit.error) return fail(goals, isLoop(hit.error) ? LOOP_A2 : `Clicking Show threw: ${hit.error.message}`, output);
        const panel = inside(c, 'Panel');
        const params = (/function\s+Panel\s*\(\s*\{([^}]*)\}/.exec(c) || [])[1] || '';
        const copied = (/useState\s*\(\s*([A-Za-z_$][\w$]*)\s*\)/.exec(panel) || [])[1];
        const mirror = copied && new RegExp(`(^|[\\s,])${copied}\\s*($|[,=])`).test(params) ? copied : null;
        if (after !== 'closed, open' && mirror) return fail(goals, `<code>Panel</code> copies <code>${mirror}</code> into its own state: that copy is set once and never follows <code>Accordion</code>'s value. Read <code>${mirror}</code> straight from props.`, output);
        if (after === 'open, open') return fail(goals, 'Both panels are open: each <code>Panel</code> still keeps its own flag, so nothing closes the other.', output);
        if (after !== 'closed, open') return fail(goals, `After Show on Returns it reads: ${after}. Returns should open and Hours should close.`, output);
        if (/\buseState\s*\(/.test(panel)) return fail({ child: false, parent: true }, '<code>Panel</code> still has state of its own. Let <code>Accordion</code> own it.', output);
        if (app.warnings.length) return { ok: false, goals: { child: true, parent: true }, problems: app.warnings.map((msg) => ({ kind: 'error', msg })), msg: app.warnings[0], output };
        return { ok: true, goals: { child: true, parent: true }, output };
      } },
    /* Activity 3 (final): one order shared by Menu and Bill. The check clicks Add tea, Add coffee, Add tea and reads
       the bill after each click, then reads the cleaned code for where state lives. */
    { kind: 'editor', root: 'Cafe', names: ['Cafe', 'Menu', 'Bill'], success: 'Cafe owns the order, Menu asks Cafe to add a drink, and the total is worked out from the order on every render.',
      evaluate: (code, { kit, mount, click, isLoop, preview }) => {
        const goals = { ask: false, total: false, own: false };
        const c = clean(code);
        let app;
        try { app = mount(code); } catch (e) {
          if (isLoop(e)) return fail(goals, loopA3(c), 'Nothing rendered: a button looped while it was drawn.');
          return kit.compileError(e);
        }
        const bill = () => (preview.querySelector('p')?.textContent || '').replace(/\s+/g, ' ').trim();
        const seq = [bill()];
        const sum = () => Object.values(app.renders()).reduce((a, b) => a + b, 0);
        let rerendered = null;
        for (const label of ['Add tea', 'Add coffee', 'Add tea']) {
          const before = sum();
          const hit = click(app, label);
          if (!hit.found) return fail(goals, `Keep the ${label} button.`, `Start: ${seq[0] || '(nothing)'}`);
          if (hit.error) return fail(goals, isLoop(hit.error) ? loopA3(c) : `Clicking ${label} threw: ${hit.error.message}`, `Start: ${seq[0] || '(nothing)'}`);
          if (rerendered === null) rerendered = sum() > before;
          seq.push(bill());
        }
        const output = `Start: ${seq[0] || '(nothing)'} / After Add tea, Add coffee, Add tea: ${seq.slice(1).map((s) => s || '(nothing)').join(', ')}. The preview still works: try it.`;
        const menuState = /\buseState\s*\(/.test(inside(c, 'Menu'));
        const states = (c.match(/\buseState\s*\(/g) || []).length;
        const cafeInit = (/\buseState\s*\(\s*([\s\S]{0,12})/.exec(inside(c, 'Cafe')) || [])[1];
        const holdsOrder = cafeInit !== undefined && /^(\[|\{|\(\s*\)\s*=>\s*[\[{(])/.test(cafeInit.trim());
        goals.own = holdsOrder && !menuState;
        goals.ask = !menuState && rerendered === true;
        if (!seq[0]) return fail(goals, 'Keep the bill\'s Total line: <code>Bill</code> should still show the total.', output);
        if (seq[1] === 'Total: $0') return fail(goals, /\.push\s*\(/.test(c)
          ? '<code>order.push</code> changes the array in place, so React sees the same array and does not render again. Pass a new array.'
          : 'Bill still shows Total: $0 after Add tea. Its own state never hears about the order: work the total out from the order <code>Cafe</code> passes down.', output);
        if (seq.join('|') !== 'Total: $0|Total: $3|Total: $7|Total: $10') return fail(goals, `After Add tea, Add coffee, Add tea the bill reads ${seq.slice(1).join(', ')}. With tea at $3 and coffee at $4, it should start at Total: $0 and end at Total: $10.`, output);
        if (states > 1) return fail(goals, '<code>Cafe</code> stores the total as well as the order. Work it out from the order during render, so it can never fall behind.', output);
        if (!holdsOrder) return fail({ ...goals, own: false, total: false }, '<code>Cafe</code> stores the total instead of the order. Keep the list of drinks in <code>Cafe</code> and work the total out from it during render.', output);
        goals.total = true;
        if (app.warnings.length) return { ok: false, goals, problems: app.warnings.map((msg) => ({ kind: 'error', msg })), msg: app.warnings[0], output };
        return { ok: true, goals: { ask: true, total: true, own: true }, output };
      } },
  ];
})();
