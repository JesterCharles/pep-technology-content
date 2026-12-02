window.PEP_GUESS = { correct: 'zero', why: {
  nothing: 'That is what many people expect. But <code>&amp;&amp;</code> gives back its left side when that is falsy, and React draws the number <code>0</code>.',
  false: 'The expression gives <code>0</code>, not <code>false</code>, and React would not draw <code>false</code> anyway.',
  zero: '<code>0 &amp;&amp; anything</code> evaluates to <code>0</code>. React skips <code>false</code> and <code>null</code>, but it draws numbers.',
  para: '<code>0</code> is falsy, so <code>&amp;&amp;</code> never reaches the paragraph.' } };
/* Strip comments and string contents so a commented-out line or a string never counts as code. */
window.PEP_CLEAN = (code) => code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, (m) => m.replace(/[^\n]/g, ' '));
(() => {
  /* The rendered text of a box, with a space between elements ("Empty cart Checkout"), so the checks and the
     Output line read words, not the run-together textContent. */
  const words = (box) => {
    const parts = [];
    const walk = (el) => {
      let own = '';
      el.childNodes.forEach((c) => {
        if (c.nodeType === 3) own += c.textContent;
        else if (c.nodeType === 1) { if (own.trim()) parts.push(own.trim()); own = ''; walk(c); }
      });
      if (own.trim()) parts.push(own.trim());
    };
    walk(box);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  };
  /* A JSX brace that holds a statement ({if …}) is a real mistake about JSX, so it counts as a failed check with the
     kit's own message. Any other compile error stops the check before it counts. */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* A message marks code with backticks: the Problems list shows plain text and the feedback shows <code>. */
  const E = (t, line) => ({ kind: 'error', msg: t.replace(/`/g, ''), line, html: esc(t).replace(/`([^`]+)`/g, '<code>$1</code>') });
  const done = (r) => ({ ...r, msg: r.problems[0] ? (r.problems[0].html || esc(r.problems[0].msg)) : undefined });
  const compiled = (kit, e) => (/is a statement, and braces in JSX take only an expression/.test(e.message)
    ? done({ ok: false, problems: [{ kind: 'error', msg: e.message, line: e.line }] })
    : kit.compileError(e));
  /* React 18 and later render nothing for a component that returns undefined, as for null. The kit treats a missing
     return as a mistake, so the checked component is wrapped: undefined becomes null and the props are logged. */
  const orNull = (log) => (f) => {
    const w = function (p) { const out = f(p); if (out === undefined) log.push(p); return out === undefined ? null : out; };
    Object.defineProperty(w, 'name', { value: f.name });
    return w;
  };
  const wrapNull = (name) => `\n;try { ${name} = __orNull(${name}); } catch (e) { /* not a function declaration */ }\n`;
  const cases = (name, list) => `function ${name}Cases() {\n  return (\n    <div className="pep-cases">\n${list.map(([cap, tag]) => `      <figure><figcaption>${cap}</figcaption>${tag}</figure>`).join('\n')}\n    </div>\n  );\n}\n`;
  /* Render one component with the given props into a detached box. Throws a compile or render error. */
  const renderWith = (kit, src, name, env, props) => {
    const box = document.createElement('div');
    const app = kit.app(src, [name], env);
    if (typeof app.exports[name] !== 'function') { const e = new Error(`Keep the ${name} function.`); e.keep = true; throw e; }
    app.mount(box, app.el(app.exports[name], props));
    return { box, text: words(box), warnings: app.warnings };
  };
  const keepMissing = (e, name) => (e.keep ? { incomplete: true, problems: [{ kind: 'error', msg: `Keep the ${name} function.` }] } : null);

  /* ---------- Activity 2: Stock, one of two outputs ---------- */
  const STOCK_CASES = cases('Stock', [['left = 0', '<Stock left={0} />'], ['left = 4', '<Stock left={4} />']]);
  const stock = { kind: 'editor', key: 2, root: 'StockCases', names: ['Stock'],
    source: (code) => `${code}\n${STOCK_CASES}`,
    success: 'The card shows exactly one of two outputs: Sold out when none are left, and the number otherwise.',
    evaluate: (code, { kit, mount }) => {
      const at = {};
      try { for (const left of [0, 4, 1]) at[left] = renderWith(kit, code, 'Stock', {}, { left }); } catch (e) { return keepMissing(e, 'Stock') || compiled(kit, e); }
      try { mount(code); } catch (e) { /* the cases already rendered; the preview stays empty */ }
      const [t0, t4, t1] = [at[0].text, at[4].text, at[1].text];
      const sold = (t) => /sold out/i.test(t);
      const goals = {
        sold: sold(t0) && !/\d/.test(t0) && !/in stock/i.test(t0),
        count: /\b4\b/.test(t4) && /\b1\b/.test(t1) && !sold(t4) && !sold(t1),
      };
      const problems = at[0].warnings.map((msg) => ({ kind: 'error', msg }));
      let msg;
      const clean = window.PEP_CLEAN(code);
      if (/\b0\b/.test(t0) && /&&/.test(clean)) msg = 'With `left` 0 the card shows `0`. `&&` gives back its left side when that is falsy, and React draws numbers. For one of two outputs, use `? :` or an `if` before the return.';
      else if (/\b0\b/.test(t0)) msg = 'With `left` 0 the card shows `0`: show `Sold out` instead of the number when none are left.';
      else if (/in stock/i.test(t0)) msg = 'With `left` 0 the card still says `In stock`: replace that paragraph.';
      else if (!sold(t0)) msg = 'With `left` 0 the card should say `Sold out`.';
      else if (!/\b4\b/.test(t4)) msg = `With \`left\` 4 the card reads "${t4}". It should show 4: work the number out from \`left\`.`;
      else if (!/\b1\b/.test(t1)) msg = 'With `left` 1 the card should show 1: work the number out from `left`.';
      else if (sold(t4) || sold(t1)) msg = 'With stock left the card still says `Sold out`: show it only when none are left.';
      if (msg) problems.unshift(E(msg));
      return done({ ok: !problems.length, goals, problems,
        output: `left = 0: ${t0 || '(nothing)'} · left = 4: ${t4 || '(nothing)'} · left = 1: ${t1 || '(nothing)'}` });
    } };

  /* ---------- Activity 3: Inbox, a boolean left side and return null ---------- */
  const INBOX_CASES = cases('Inbox', [['unread = 2', '<Inbox unread={2} />']]);
  const inboxEnv = (getApp, log) => ({ __orNull: orNull(log) });
  const inbox = { kind: 'editor', key: 3, root: 'InboxCases', names: ['Inbox'], env: inboxEnv,
    source: (code) => `${code}${wrapNull('Inbox')}${INBOX_CASES}`,
    success: 'No stray 0, and the inbox can render nothing at all.',
    evaluate: (code, { kit, mount }) => {
      const src = `${code}${wrapNull('Inbox')}`;
      const at = {}; const empties = [];
      const env = { __orNull: orNull(empties) };
      try {
        at.zero = renderWith(kit, src, 'Inbox', env, { unread: 0 });
        at.some = renderWith(kit, src, 'Inbox', env, { unread: 2 });
        at.gone = renderWith(kit, src, 'Inbox', env, { unread: 2, hidden: true });
      } catch (e) { return keepMissing(e, 'Inbox') || compiled(kit, e); }
      try { mount(code); } catch (e) { /* the preview stays empty */ }
      const goals = {
        zero: at.zero.text === '',
        hidden: !at.gone.box.childElementCount && !at.gone.box.textContent,
      };
      const problems = at.zero.warnings.map((msg) => ({ kind: 'error', msg }));
      if (empties.some((p) => !p.hidden && p.unread > 0)) problems.push(E('With `unread` 2, `Inbox` returned nothing. Check that the path that shows `New messages` ends with a `return`.'));
      if (!goals.zero) problems.push(E(`With 0 unread the text is "${at.zero.text}". Make the left side of \`&&\` a test that gives true or false.`));
      if (!/New messages/.test(at.some.text)) problems.push(E('With `unread` 2 the `New messages` paragraph should still show.'));
      if (!goals.hidden) problems.push(E('With `hidden` true the component should output nothing, not even an empty div.'));
      return done({ ok: !problems.length, goals, problems,
        output: `unread 0: "${at.zero.text}" · unread 2: "${at.some.text}" · hidden: "${at.gone.text}"` });
    } };

  /* ---------- Activity 4: Cart footer (final) ---------- */
  const cartEnv = (getApp, log) => ({ __orNull: orNull(log) });
  const cart = { kind: 'editor', key: 4, root: 'App', names: ['App', 'Cart'], env: cartEnv,
    source: (code) => `${code}${wrapNull('Cart')}`,
    success: 'The footer chooses with one of two outputs, keeps 0 off the screen, and renders nothing while the shop is closed.',
    evaluate: (code, { kit, mount, preview }) => {
      const src = `${code}${wrapNull('Cart')}`;
      const env = { __orNull: orNull([]) };
      const at = {};
      try {
        at.empty = renderWith(kit, src, 'Cart', env, { lines: 0, discount: 0 });
        at.noDisc = renderWith(kit, src, 'Cart', env, { lines: 2, discount: 0 });
        at.disc = renderWith(kit, src, 'Cart', env, { lines: 2, discount: 5 });
        at.closed = renderWith(kit, src, 'Cart', env, { lines: 2, discount: 5, closed: true });
      } catch (e) { return keepMissing(e, 'Cart') || compiled(kit, e); }
      let output;
      try { mount(code); output = `Rendered: ${words(preview) || '(nothing)'}`; } catch (e) { output = `App did not render: ${e.message}`; }
      const hasButton = (r) => [...r.box.querySelectorAll('button')].some((b) => /checkout/i.test(b.textContent));
      const emptyText = (r) => /empty cart/i.test(r.text);
      const stray = (r) => /\b0\b/.test(r.text);
      const goals = {
        empty: emptyText(at.empty) && !hasButton(at.empty) && hasButton(at.noDisc) && !emptyText(at.noDisc),
        discount: !stray(at.empty) && !stray(at.noDisc) && /Discount: 5/.test(at.disc.text),
        closed: !at.closed.box.childElementCount && !at.closed.box.textContent,
      };
      const problems = at.empty.warnings.map((msg) => ({ kind: 'error', msg }));
      if (!emptyText(at.empty)) problems.push(E('With 0 lines the footer should say `Empty cart` instead of hiding the button: one of two outputs needs `? :` or an `if`.'));
      else if (hasButton(at.empty)) problems.push(E('With 0 lines the footer still shows the Checkout button: show `Empty cart` instead of it, as one of two outputs.'));
      if (!hasButton(at.noDisc) || emptyText(at.noDisc)) problems.push(E('With 2 lines the footer should show the Checkout button, not `Empty cart`.'));
      if (stray(at.noDisc) || (stray(at.empty) && emptyText(at.empty))) problems.push(E('With `discount` 0 the footer shows `0`. `&&` gives back its left side when that is falsy: make the left side a test that gives true or false.'));
      if (!/Discount: 5/.test(at.disc.text)) problems.push(E(`With \`discount\` 5 the footer reads "${at.disc.text}". It should show \`Discount: 5\`.`));
      if (!goals.closed) problems.push(E('With `closed` set the component should output nothing, not even an empty footer.'));
      return done({ ok: !problems.length, goals, problems, output });
    } };

  window.PEP_ACTIVITIES = [{ kind: 'guess' }, stock, inbox, cart];
})();
