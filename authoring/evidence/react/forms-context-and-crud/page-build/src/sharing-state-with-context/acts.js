window.PEP_GUESS = { correct: 'default', why: {
  undef: 'That would need a missing default. Here the default is <code>en</code>.',
  error: 'With nothing above to supply a value, React uses the default instead of throwing.',
  blank: 'The default value is returned, not an empty string.',
  default: 'With nothing above it supplying a value (a provider), <code>useContext</code> returns the default passed to <code>createContext</code>.' } };
window.PEP_ACTIVITIES = [
  { kind: 'guess' },
  { kind: 'mcq', correct: 'readers', why: {
    all: 'The value reaches only the components that read it. The others render again only for other reasons, such as their parent rendering them.',
    readers: 'A changed context value re-renders the components that read it with <code>useContext</code>, even though the layers between them do nothing with it. That is a further trigger beyond a state update or a parent render.',
    holder: '<code>App</code> renders because its own state changed, which is the state update. The question is what the changed context value adds: the readers further down.',
    none: 'It is a re-render trigger of its own: a changed context value re-renders every component that reads it.' } },
  { kind: 'mcq', correct: 'props', why: {
    always: 'Context has a real cost: it hides the data flow and makes components harder to reuse.',
    props: 'Props are explicit and simple for nearby data. Context would hide where the value comes from.',
    global: 'A global variable does not trigger re-renders, so the screen would not update.',
    url: 'A price from the parent has no reason to be in the URL.' } },
  { kind: 'editor', key: 4, root: 'App', names: ['App', 'Toolbar', 'ThemeLabel'], success: 'The middle layer no longer knows the theme exists.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const goals = { create: false, provide: false, read: false, clean: false };
      const problems = [];
      const bare = code.replace(/\/\*[\s\S]*?\*\//g, ' ').split('\n').map((l) => { const m = /(^|\s)\/\//.exec(l); if (!m) return l; const before = l.slice(0, m.index); return ["'", '"', '`'].some((q) => (before.split(q).length - 1) % 2) ? l : before; }).join('\n');
      goals.create = /createContext\s*\(/.test(bare);
      goals.read = /useContext\s*\(/.test(bare);
      const passes = /\bToolbar\s+theme\s*=/.test(bare) || /function\s+Toolbar\s*\(\s*\{\s*theme/.test(bare) || /\bThemeLabel\s+theme\s*=/.test(bare);
      goals.clean = !passes;
      if (!goals.create) problems.push({ kind: 'error', msg: 'There is no createContext call yet. Create ThemeContext above the components.' });
      if (!goals.read) problems.push({ kind: 'error', msg: 'ThemeLabel is not reading with useContext yet.' });
      if (/\bToolbar\s+theme\s*=/.test(bare)) problems.push({ kind: 'error', msg: 'App still passes theme to Toolbar as a prop.' });
      if (/function\s+Toolbar\s*\(\s*\{\s*theme/.test(bare)) problems.push({ kind: 'error', msg: 'Toolbar still takes a theme prop.' });
      if (/\bThemeLabel\s+theme\s*=/.test(bare)) problems.push({ kind: 'error', msg: 'Toolbar still passes theme to ThemeLabel as a prop.' });
      const before = preview.querySelector('p')?.textContent.trim();
      app.click('button');
      const after = preview.querySelector('p')?.textContent.trim();
      goals.provide = before === 'Theme: light' && after === 'Theme: dark';
      if (before !== 'Theme: light') problems.push({ kind: 'error', msg: `The label starts as "${before}". It should start as Theme: light, so pass the theme state as the provider's value.` });
      else if (after !== 'Theme: dark') problems.push({ kind: 'error', msg: `After the click, the label reads "${after}". It should read Theme: dark: wrap the components in the provider inside App, pass the theme state as value, and read it in ThemeLabel with useContext.` });
      return { ok: !problems.length, goals, problems, output: `Before click: ${before}\nAfter click: ${after}` };
    } },
];
