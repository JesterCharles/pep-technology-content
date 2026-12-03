window.PEP_GUESS = { correct: 'layout', why: {
  layout: 'A child route renders inside its parent\'s element, in the spot the parent marks for it.',
  alone: 'The parent route matched too, so its <code>Layout</code> renders around the child.',
  parent: 'Nesting in the route config connects them: the child appears in the spot its parent\'s element marks for it, with no separate render.',
  none: '<code>:sku</code> is a dynamic segment, so it matches any value in that position.' } };
(() => {
  /* main's page-local React Router shim (Routes, Route, Outlet, useParams, BrowserRouter), unchanged except that the
     URL is a parameter: router(url) is a def.env factory, so the live preview and every Check visit share it. It
     covers what this page teaches; path="/*", nested Routes and Navigate are not modelled. */
  const router = (url) => () => {
    let currentParams = {}, outlet = [];
    const Route = () => null;
    const asList = (c) => (c === undefined || c === null ? [] : Array.isArray(c) ? c.flat() : [c]).filter(Boolean);
    const segs = (s) => (s || '').split('/').filter(Boolean);
    const findMatch = (routes, parts) => {
      for (const r of [...routes.filter((x) => x.props.path !== '*'), ...routes.filter((x) => x.props.path === '*')]) {
        const p = r.props;
        const own = p.index ? [] : segs(p.path);
        const kids = asList(p.children);
        if (p.path === '*') return { chain: [r], params: { '*': parts.join('/') } };
        const params = {};
        let ok = own.length <= parts.length;
        own.forEach((seg, i) => { if (!ok) return; if (seg.startsWith(':')) params[seg.slice(1)] = parts[i]; else if (seg !== parts[i]) ok = false; });
        if (!ok) continue;
        const rest = parts.slice(own.length);
        if (kids.length) {
          const inner = findMatch(kids, rest);
          if (inner) return { chain: [r, ...inner.chain], params: { ...params, ...inner.params } };
        }
        if (!rest.length && (!kids.length || p.index)) return { chain: [r], params };
      }
      return null;
    };
    const Routes = ({ children }) => {
      const m = findMatch(asList(children), segs(url));
      if (!m) return null;
      currentParams = m.params;
      outlet = m.chain.slice(1).map((r) => r.props.element).filter((e) => e !== undefined);
      return m.chain[0].props.element;
    };
    const Outlet = () => { const next = outlet.shift(); return next === undefined ? null : next; };
    const useParams = () => currentParams;
    return { Routes, Route, Outlet, useParams, BrowserRouter: ({ children }) => children };
  };
  const fail = (goals, msg, output) => ({ ok: false, goals, problems: [{ kind: 'error', msg: msg.replace(/<[^>]+>/g, '') }], msg, output });
  /* What a visit shows, for the output line: the text of each innermost element, in order. */
  const shown = (app) => {
    const leaves = [...app.root().querySelectorAll('*')].filter((e) => !e.children.length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return leaves.length ? leaves.join(', ') : '(nothing)';
  };
  /* Visit each URL: the first into the preview (so it shows the app at that URL), the rest into one scratch element. */
  const visitAll = (code, mount, urls) => {
    const box = document.createElement('div');
    const t = {}; const lines = [];
    urls.forEach((u, i) => {
      const app = mount(code, i === 0 ? { env: router(u) } : { env: router(u), into: box });
      t[u] = app.text();
      lines.push(`${u} → ${shown(app)}`);
    });
    return { t, output: `Check visited: ${lines.join(' · ')}` };
  };
  window.PEP_ACTIVITIES = [
    { kind: 'guess' },
    { kind: 'editor', names: ['App'], env: router('/products/mug'),
      success: 'The layout frames every page, and the product page reads its sku from the URL.',
      evaluate: (code, { kit, mount }) => {
        const goals = { outlet: false, route: false, param: false };
        let t; let output;
        try { ({ t, output } = visitAll(code, mount, ['/products/mug', '/', '/products/lamp'])); } catch (e) {
          if (/Objects are not valid/.test(e.message)) return fail(goals, 'Product tried to show an object: <code>useParams()</code> returns an object of every param, so take sku out of it.', 'Nothing rendered: Product threw while rendering.');
          return kit.compileError(e);
        }
        const mug = t['/products/mug'];
        goals.outlet = /Shop nav/.test(t['/']) && /Home page/.test(t['/']);
        goals.route = /Shop nav.*Product/.test(mug);
        goals.param = /Product\W*mug/.test(mug) && /Product\W*lamp/.test(t['/products/lamp']);
        if (t['/'] === 'Shop nav') return fail(goals, 'Only the nav shows at /: <code>Layout</code> has no outlet, the spot where the matched child page appears.', output);
        if (!mug) {
          /* A literal segment such as products/sku (comments ignored) matches only that exact text. */
          const literal = /path\s*=\s*\{?\s*["'`]\/?products\/[A-Za-z_$]/.test(code.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''));
          return fail(goals, literal ? 'No route matched /products/mug: a dynamic segment starts with a colon.' : 'No route matched /products/mug: add a route for it inside the parent route.', output);
        }
        if (!/Shop nav/.test(mug)) return fail(goals, 'The product page shows without the nav: put its route inside the parent route.', output);
        if (/\[object Object\]/.test(mug)) return fail(goals, 'Product tried to show an object: <code>useParams()</code> returns an object of every param, so take sku out of it.', output);
        if (/Product\s*$/.test(mug) || /Product\W*undefined/.test(mug)) return fail(goals, 'Product is empty: the name after the colon in the path is the key you read from <code>useParams()</code>.', output);
        if (/Product\W*\?/.test(mug)) return fail(goals, 'Product still shows ?: read sku with <code>useParams()</code>.', output);
        if (!goals.param) return fail(goals, 'Every product page shows the same sku: read it from the URL with <code>useParams()</code>.', output);
        if (!goals.outlet) return fail(goals, `At / the screen reads "${t['/']}". It should still show the nav and the home page.`, output);
        return { ok: true, goals, output };
      } },
    { kind: 'editor', names: ['App'], env: router('/orders/7'),
      success: 'Orders load by id inside the layout, and unknown URLs get a not-found page.',
      evaluate: (code, { kit, mount }) => {
        const goals = { match: false, inside: false, missing: false };
        let t; let output;
        try { ({ t, output } = visitAll(code, mount, ['/orders/7', '/', '/orders/8', '/nope'])); } catch (e) {
          if (/Objects are not valid/.test(e.message)) return fail(goals, 'A page tried to show an object: <code>useParams()</code> returns an object of every param, so take id out of it.', 'Nothing rendered: a page threw while rendering.');
          return kit.compileError(e);
        }
        const nav = (s) => /^Shop nav/.test(s);
        goals.match = /Desk lamp/.test(t['/orders/7']) && /Chair/.test(t['/orders/8']);
        goals.inside = nav(t['/orders/7']) && nav(t['/']);
        goals.missing = nav(t['/nope']) && /page not found/i.test(t['/nope']);
        if (/No such order/.test(t['/orders/7'])) return fail(goals, 'useParams gives text: <code>id</code> is "7", and <code>===</code> never equals the number 7. Convert one side before comparing.', output);
        if (!/Desk lamp/.test(t['/orders/7'])) return fail(goals, `At /orders/7 the screen reads "${t['/orders/7'] || '(nothing)'}". It should show the order Desk lamp.`, output);
        if (!/Chair/.test(t['/orders/8'])) return fail(goals, '/orders/8 should show Chair: compare with the id from the URL, not a fixed number.', output);
        if (!nav(t['/orders/7'])) return fail(goals, 'The order page shows without the nav: move its route inside the parent route.', output);
        if (!nav(t['/'])) return fail(goals, `At / the screen reads "${t['/'] || '(nothing)'}". It should still show the nav and the home page.`, output);
        if (!t['/nope'] || t['/nope'] === 'Shop nav') return fail(goals, 'No route matches /nope: add a catch-all route inside the parent route.', output);
        if (!nav(t['/nope'])) return fail(goals, '/nope shows Page not found without the nav: put the catch-all inside the parent route.', output);
        if (!goals.missing) return fail(goals, '/nope should say "Page not found".', output);
        return { ok: true, goals, output };
      } },
  ];
})();
