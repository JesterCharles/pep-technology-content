window.PEP_GUESS = { correct: 'red', why: {
  both: 'The array did change, but React was handed the same object, so it has no reason to render.',
  red: 'React compared the old and new value with <code>Object.is</code>. It was one object, so it skipped the render, even though its contents changed.',
  blue: '<code>push</code> adds to the end. Nothing removes red.',
  error: 'The code runs without an error. The change is simply never shown.' } };
(() => {
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') }], msg, output });
  /* A thin recorder, used by the preview and the checks: it keeps each state value from the first render with a
     copy of its contents (a JSON snapshot, and the item references for an array), and the latest value rendered.
     A check compares them after one click, so it sees a mutation without freezing state (React does not). */
  const recorder = (getApp, log) => ({ useState: (init) => {
    const pair = getApp().useState(init);
    if (!log.done && log.length < 20) log.push({ value: pair[0], json: JSON.stringify(pair[0]), refs: Array.isArray(pair[0]) ? [...pair[0]] : null });
    log.last = pair[0];
    return pair;
  } });
  /* One fresh mount per button, then one click on it. */
  const press = (mount, click, label) => {
    const app = mount();
    const log = app.log; log.done = true;
    const first = log[0];
    const c = click(app, label);
    const p = app.root().querySelector('p');
    const text = (p ? p.textContent : app.text()).replace(/\s+/g, ' ').trim();
    const v = first ? first.value : undefined;
    const arr = Boolean(first && first.refs) && (!Array.isArray(v) || v.length !== first.refs.length || first.refs.some((x, k) => x !== v[k]));
    const deep = Boolean(first) && JSON.stringify(v) !== first.json;
    return { label, found: c.found, error: c.error, text, init: v, was: first ? JSON.parse(first.json ?? 'null') : undefined, last: log.last, same: Boolean(first) && log.last === v, arr, deep, mut: arr || deep };
  };
  const out = (ps) => ps.map((p) => `After ${p.label}: ${p.text || '(nothing)'}`).join(' / ');
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', root: 'Tags', env: recorder, success: 'Both buttons hand the setter a new array, so React renders it, and the old one stays untouched.',
      evaluate: (code, { kit, mount, click }) => {
        const goals = { add: false, remove: false };
        let a, r;
        try { a = press(mount, click, 'Add blue'); r = press(mount, click, 'Remove green'); } catch (e) { return kit.compileError(e); }
        const output = out([a, r]);
        const msgFor = (p, want, core, wrong) => {
          if (!p.found) return `Keep the ${p.label} button.`;
          if (p.mut && p.same) return core;
          if (p.mut) return 'Something changed the array already in state before the setter ran. Build the new array without touching the old one.';
          if (p.error) return `Clicking ${p.label} threw: ${p.error.message}`;
          if (p.text !== want) return wrong;
          return null;
        };
        const ma = msgFor(a, 'Tags: red, green, blue', `The screen still reads ${a.text}. push changed the array already in state, and setTags got that same array, so React skipped the render.`, `After Add blue the tags read "${a.text}". Pass the setter a new array with blue last.`);
        const mr = msgFor(r, 'Tags: red', `The screen still reads ${r.text}. The handler changed the array already in state and passed that same array, so React skipped the render.`, `After Remove green the tags read "${r.text}". Pass the setter a new array without green.`);
        goals.add = !ma; goals.remove = !mr;
        if (ma || mr) return fail(goals, ma || mr, output);
        return { ok: true, goals, output };
      } },
    { kind: 'editor', root: 'Team', env: recorder, success: 'Both buttons hand React new objects, and the team in state is never changed.',
      evaluate: (code, { kit, mount, click }) => {
        const goals = { lead: false, move: false };
        let l, m;
        try { l = press(mount, click, 'New lead'); m = press(mount, click, 'Move to York'); } catch (e) { return kit.compileError(e); }
        const output = out([l, m]);
        const isObj = (x) => Boolean(x) && typeof x === 'object';
        const msgFor = (p, want) => {
          if (!p.found) return `Keep the ${p.label} button.`;
          const { init, was, last } = p;
          if (p.error && isObj(last) && last.office === undefined) return 'The new team has only lead, so office is gone. Start by spreading the old team.';
          if (p.mut) {
            if (p.same) return `The screen still reads ${p.text}. The handler changed the team already in state and passed the same object, so React skipped the render.`;
            const officeChanged = isObj(init) && isObj(was) && JSON.stringify(init.office) !== JSON.stringify(was.office);
            if (isObj(last) && isObj(init) && last.office === init.office && officeChanged) return 'Spread copies one level: the new team still shares the office in state, so setting its city changed state too. Copy office as well.';
            return 'The screen updates, but the team already in state was changed first. Build the new object without assigning into the old one.';
          }
          if (p.error) return `Clicking ${p.label} threw: ${p.error.message}`;
          if (p.label === 'Move to York' && isObj(last)) {
            if (isObj(last.office) && last.office.city === 'York' && last.office.zip === undefined) return 'The office reads "York" with no zip: the new office has only city. Spread the old office into it first.';
            if (last.city === 'York' && !(isObj(last.office) && last.office.city === 'York')) return 'The screen still reads Leeds: city lives inside office, so the new team needs a new office.';
            if (isObj(init) && last.office === init.office) return 'Move to York must hand React a new office as well as a new team.';
          }
          if (p.text !== want) return `After ${p.label} it reads "${p.text}". It should read ${want}.`;
          return null;
        };
        const ml = msgFor(l, 'Grace: Leeds LS1');
        const mm = msgFor(m, 'Ada: York LS1');
        goals.lead = !ml; goals.move = !mm;
        if (ml || mm) return fail(goals, ml || mm, output);
        return { ok: true, goals, output };
      } },
    { kind: 'editor', root: 'Playlist', env: recorder, success: 'Remove and rename both return new values, and the tracks in state never change.',
      evaluate: (code, { kit, mount, click }) => {
        const goals = { remove: false, rename: false };
        let d, n;
        try { d = press(mount, click, 'Remove Coast'); n = press(mount, click, 'Rename Rain'); } catch (e) { return kit.compileError(e); }
        const output = out([d, n]);
        const md = !d.found ? 'Keep the Remove Coast button.'
          : d.mut ? 'Remove Coast changed the array already in state. Return a new array without that track.'
            : d.error ? `Clicking Remove Coast threw: ${d.error.message}`
              : d.text === 'Rain, Coast, Dawn' ? 'Remove Coast left the list as Rain, Coast, Dawn. Drop only the track whose code is c2.'
                : d.text !== 'Rain, Dawn' ? `After Remove Coast the list reads "${d.text}". Drop only the track whose code is c2.` : null;
        const mn = !n.found ? 'Keep the Rename Rain button.'
          : n.mut && n.same ? 'Rename Rain: the screen still reads Rain. The array already in state was changed and passed back, so React skipped the render.'
            : n.deep && !n.arr ? 'Rename Rain: the new array still holds the Rain track already in state, changed in place. Return a copy of that track with the new title.'
              : n.mut ? 'Rename Rain changed the array already in state before the setter ran. Build the new array without touching the old one.'
                : n.error ? `Clicking Rename Rain threw: ${n.error.message}`
                  : n.text !== 'Sky, Coast, Dawn' ? `After Rename Rain the list reads "${n.text}". Only the Rain track should change, to Sky.` : null;
        goals.remove = !md; goals.rename = !mn;
        if (md || mn) return fail(goals, md || mn, output);
        return { ok: true, goals, output };
      } },
  ];
})();
