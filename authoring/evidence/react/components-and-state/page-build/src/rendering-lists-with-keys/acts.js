window.PEP_GUESS = { correct: 'stays', why: {
  gone: 'That is what you want, but with index keys React sees key <code>0</code> still present and reuses that row.',
  last: 'Nothing moves state to the end. It stays with whichever row keeps that key.',
  error: 'React does not treat this as an error, which is why the bug is easy to miss.',
  stays: 'Key <code>0</code> still exists, so React keeps its input state and just shows the new name.' } };
/* Strip comments and string contents so a commented-out line or a string never counts as code. */
window.PEP_CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
(() => {
  /* A map callback written with { } braces and no return gives undefined for every item, so nothing renders. */
  const braceNoReturn = (code) => {
    const c = window.PEP_CLEAN(code);
    const re = /\.map\(\s*(?:\([^)]*\)|[\w$]+)\s*=>\s*\{/g;
    let m;
    while ((m = re.exec(c))) {
      let d = 1, i = m.index + m[0].length; const s = i;
      while (i < c.length && d) { if (c[i] === '{') d += 1; else if (c[i] === '}') d -= 1; i += 1; }
      if (!/\breturn\b/.test(c.slice(s, i))) return true;
    }
    return false;
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* A message marks code with backticks: the Problems list shows plain text and the feedback shows <code>. */
  const E = (t, line) => ({ kind: 'error', msg: t.replace(/`/g, ''), line, html: esc(t).replace(/`([^`]+)`/g, '<code>$1</code>') });
  const done = (r) => ({ ...r, msg: r.problems[0] ? (r.problems[0].html || esc(r.problems[0].msg)) : undefined });
  const NEEDS_RETURN = 'Nothing rendered: a `map` callback with `{ }` braces needs `return`. Parentheses return the JSX directly.';
  const keyOf = (li) => { const p = li.dataset.kitPath || ''; const at = p.lastIndexOf('.k'); return at < 0 ? null : p.slice(at + 2).split(/[./]/)[0]; };
  const rowName = (li) => li.firstChild && li.firstChild.nodeType === 3 ? li.firstChild.textContent.trim() : li.textContent.trim();
  const label = (li) => li.querySelector('button')?.textContent.trim() ?? '';

  /* ---------- Activity 2: Todo, filter then map with keys ---------- */
  const todo = { kind: 'editor', key: 2, root: 'Todo', names: ['Todo'],
    success: 'Data in, list out, with keys from the data.',
    evaluate: (code, { kit, preview, mount }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const lis = [...preview.querySelectorAll('li')];
      const items = lis.map((li) => li.textContent.trim());
      const keyByTitle = (box) => { const k = {}; box.querySelectorAll('li').forEach((li) => { k[li.textContent.trim()] = keyOf(li); }); return k; };
      const before = keyByTitle(preview);
      /* The same code with the lessons in reverse order: a key from the data stays with its lesson. */
      const flipped = code.replace(/\bconst\s+lessons\s*=\s*\[[\s\S]*?\]\s*;?/, (m) => `${m}\nlessons.reverse();`);
      let moved = null;
      if (flipped !== code) {
        try {
          const again = kit.app(flipped, ['Todo']); const box = document.createElement('div');
          again.mount(box, again.el(again.exports.Todo, {}));
          const after = keyByTitle(box);
          moved = Object.keys(before).some((t) => before[t] != null && t in after && after[t] !== before[t]);
        } catch (e) { moved = null; }
      }
      const positional = moved === null ? (lis.length > 0 && lis.every((li) => /^\d+$/.test(keyOf(li) ?? ''))) : moved;
      const titles = ['JSX', 'Props', 'State'];
      const keyWarn = app.warnings.filter((w) => /key/.test(w));
      const goals = {
        filter: items.join('|') === 'Props|State',
        map: items.length > 0 && items.every((t) => titles.includes(t)),
        key: items.length > 0 && !keyWarn.length && !positional && lis.every((li) => keyOf(li) != null),
      };
      const problems = [];
      if (!items.length) problems.push(E(braceNoReturn(code) ? NEEDS_RETURN : 'The list shows nothing yet. Show one `li` per open lesson\'s title inside the `ul`.'));
      app.warnings.forEach((w) => problems.push(E(/unique "key"/.test(w) ? `${w} This means each element that \`map\` returns needs a \`key\` attribute, taken from that lesson.`
        : /same key/.test(w) ? `${w} Each key must be unique among the rows.` : w)));
      if (items.length && !keyWarn.length && positional) problems.push(E('Your key is the row\'s position, which changes if the lessons are reordered. Use a value stored with each lesson, such as its `id`.'));
      if (items.length && !goals.filter) problems.push(E(`The list shows: ${items.join(', ')}. It should show only the lessons that are not done.`));
      return done({ ok: !problems.length, goals, problems, output: `Rendered list: ${items.join(', ') || '(empty)'}` });
    } };

  /* ---------- Activity 3: Fruits, state follows the key ---------- */
  const STAR_ROW = "\nfunction Row({ name }) {\n  const [on, setOn] = useState(false);\n  const label = on ? 'Starred' : 'Star';\n  const flip = () => setOn(!on);\n  return (\n    <li>\n      {name} <button onClick={flip}>{label}</button>\n    </li>\n  );\n}\n";
  const fruits = { kind: 'editor', key: 3, root: 'Fruits', names: ['Fruits', 'Row'],
    source: (code) => `${code}\n${STAR_ROW}`,
    success: 'State follows the key, and a key from the data keeps each star with its fruit.',
    evaluate: (code, { kit, preview, mount, click }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const goals = { follow: false };
      const rows = () => [...preview.querySelectorAll('li')];
      const fail = (msg) => done({ ok: false, goals, problems: [E(msg)], output: `Rendered: ${rows().map((li) => `${rowName(li)} (${label(li)})`).join(', ') || '(nothing)'}` });
      if (!rows().length) return fail(braceNoReturn(code) ? NEEDS_RETURN : 'The list shows nothing. Keep one `Row` per fruit inside the `ul`.');
      const w = app.warnings.find((x) => /key/.test(x));
      if (w) return fail(/unique "key"/.test(w) ? `${w} Give each \`Row\` a \`key\` taken from its fruit.` : `${w} Each key must be unique among the rows.`);
      const apples = rows().find((li) => rowName(li) === 'Apples');
      if (!apples) return fail('The Apples row is missing. Keep one `Row` per fruit.');
      apples.querySelector('button')?.click();
      if (app.errors.length) return fail(`Clicking Star threw: ${app.errors[0].message}`);
      if (label(rows().find((li) => rowName(li) === 'Apples') || apples) !== 'Starred') return fail('The star vanished as soon as you clicked: a key that changes every render makes React start the row fresh.');
      const r = click(app, 'Reverse');
      if (!r.found) return fail('Keep the Reverse button.');
      if (r.error) return fail(`Reverse threw: ${r.error.message}`);
      const starred = rows().filter((li) => label(li) === 'Starred');
      if (!starred.length) return fail('After Reverse no row is starred: the key changed when the order changed, so React started that row fresh.');
      if (starred.length !== 1 || rowName(starred[0]) !== 'Apples') return fail(`After Reverse the star sits beside ${rowName(starred.find((li) => rowName(li) !== 'Apples') || starred[0])}: the key is the row's position, so the star stayed in row one.`);
      goals.follow = true;
      return { ok: true, goals, problems: [], output: `Rendered: ${rows().map((li) => `${rowName(li)} (${label(li)})`).join(', ')}` };
    } };

  /* ---------- Activity 4: Shopping (final) ---------- */
  const TICK_ROW = "\nfunction Row({ name, qty }) {\n  const [got, setGot] = useState(false);\n  const label = got ? 'Got it' : 'Need';\n  const flip = () => setGot(!got);\n  return (\n    <li>\n      {name} x{qty} <button onClick={flip}>{label}</button>\n    </li>\n  );\n}\n";
  const shopping = { kind: 'editor', key: 4, root: 'Shopping', names: ['Shopping', 'Row'],
    source: (code) => `${code}\n${TICK_ROW}`,
    success: 'Only needed items show, and each tick follows its item through a sort.',
    evaluate: (code, { kit, preview, mount, click }) => {
      let app;
      try { app = mount(code); } catch (e) { return kit.compileError(e); }
      const rows = () => [...preview.querySelectorAll('li')];
      const names = rows().map(rowName);
      const goals = {
        filter: names.length > 0 && !names.includes('Bread'),
        rows: ['Milk', 'Eggs', 'Rice'].every((n) => names.includes(n)),
        key: false,
      };
      const out = () => `Rendered: ${rows().map((li) => `${rowName(li)} (${label(li)})`).join(', ') || '(nothing)'}`;
      const problems = [];
      const finish = () => done({ ok: !problems.length, goals, problems, output: out() });
      if (!names.length) { problems.push(E(braceNoReturn(code) ? NEEDS_RETURN : 'The list shows nothing yet. Show a `Row` for each needed item inside the `ul`.')); return finish(); }
      const w = app.warnings.find((x) => /key/.test(x));
      if (w) {
        const qtyKey = /key\s*=\s*\{[^}]*\bqty\b/.test(window.PEP_CLEAN(code));
        problems.push(E(/unique "key"/.test(w) ? `${w} Give each \`Row\` a \`key\` taken from its item.` : `${w} ${qtyKey ? '`qty` repeats, so it cannot tell the rows apart.' : 'Each key must be unique among the rows.'}`));
      }
      if (names.includes('Bread')) problems.push(E('Bread shows, but its `qty` is 0. Keep only items with a `qty` above 0.'));
      else if (!goals.rows) problems.push(E(`The list shows: ${names.join(', ')}. It should show Milk, Eggs and Rice.`));
      if (problems.length) return finish();
      const milk = rows().find((li) => rowName(li) === 'Milk');
      milk.querySelector('button')?.click();
      if (app.errors.length) { problems.push(E(`Clicking Need threw: ${app.errors[0].message}`)); return finish(); }
      if (label(rows().find((li) => rowName(li) === 'Milk') || milk) !== 'Got it') { problems.push(E('The tick vanished as soon as you clicked: a key that changes every render makes React start the row fresh.')); return finish(); }
      const r = click(app, 'Sort A-Z');
      if (!r.found) { problems.push(E('Keep the Sort A-Z button.')); return finish(); }
      if (r.error) { problems.push(E(`Sort A-Z threw: ${r.error.message}`)); return finish(); }
      const ticked = rows().filter((li) => label(li) === 'Got it');
      if (!ticked.length) problems.push(E('After Sort A-Z no row is ticked: the key changed when the order changed, so React started that row fresh.'));
      else if (ticked.length !== 1 || rowName(ticked[0]) !== 'Milk') problems.push(E(`After Sort A-Z the tick sits beside ${rowName(ticked.find((li) => rowName(li) !== 'Milk') || ticked[0])}, not Milk: the key is the row's position, so the tick stayed in row one.`));
      goals.key = !problems.length;
      return finish();
    } };

  window.PEP_ACTIVITIES = [{ kind: 'guess' }, todo, fruits, shopping];
})();
