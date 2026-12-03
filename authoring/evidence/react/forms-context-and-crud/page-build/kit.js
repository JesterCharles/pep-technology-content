// Radio groups stand in for native selects: each [data-pep-choice] fieldset reads and sets like a select.
(() => {
  const radios = el => [...el.querySelectorAll('input[type=radio]')];
  const hasEmpty = el => el.hasAttribute('data-pep-choice-empty');
  Object.defineProperty(HTMLFieldSetElement.prototype, 'value', { configurable: true,
    get() { if (!this.hasAttribute('data-pep-choice')) return undefined; const r = radios(this).find(x => x.checked); return r ? r.value : (this.getAttribute('data-pep-choice-empty') ?? ''); },
    set(v) { for (const r of radios(this)) r.checked = r.value === String(v); } });
  Object.defineProperty(HTMLFieldSetElement.prototype, 'selectedIndex', { configurable: true,
    get() { const i = radios(this).findIndex(x => x.checked); return hasEmpty(this) ? i + 1 : i; },
    set(n) { const k = hasEmpty(this) ? n - 1 : n; radios(this).forEach((r, i) => { r.checked = i === k; }); } });
})();
window.PEP_KIT = (() => {
  // Practice runtime: compiles a JSX subset and runs function components with useState and context.
  // It is not React. It re-renders the whole preview and exists only for these bounded exercises.
  const syntax = (message, src, at) => { const e = new Error(message); e.line = src.slice(0, at).split('\n').length; return e; };
  const compile = src => {
    let i = 0, out = '';
    const ws = () => { while (/\s/.test(src[i] || '')) i++; };
    const readString = q => { const s = i; i++; while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; } if (i >= src.length) throw syntax('Unterminated string.', src, s); i++; return src.slice(s, i); };
    const expr = () => { // after '{', up to the balancing '}'
      let depth = 1, r = '';
      while (i < src.length) {
        const c = src[i];
        if (c === '{') { depth++; r += c; i++; continue; }
        if (c === '}') { depth--; if (!depth) { i++; return r; } r += c; i++; continue; }
        const t = token(r);
        if (t !== null) { r += t; continue; }
        r += c; i++;
      }
      throw syntax('A { in your JSX has no matching }.', src, i);
    };
    /* JSX braces take one expression. A statement there (if, for, const…) is a JavaScript syntax error; name it. */
    const statement = (inner, at) => {
      const m = /^\s*(if|for|while|do|switch|const|let|var|return)\b/.exec(inner);
      if (!m) return;
      const kw = m[1];
      const fix = kw === 'if' || kw === 'switch' ? 'Use a ternary (condition ? a : b) or &&, or move the ' + kw + ' above the return.'
        : kw === 'for' || kw === 'while' || kw === 'do' ? 'Use map to build the list, or move the loop above the return.'
        : 'Move it above the return and use the result in the braces.';
      throw syntax(`${kw} is a statement, and braces in JSX take only an expression. ${fix}`, src, at);
    };
    const token = before => {
      const c = src[i];
      if (c === '"' || c === "'") return readString(c);
      if (c === '`') { const s = i; i++; while (i < src.length && src[i] !== '`') { if (src[i] === '\\') i++; i++; } i++; return src.slice(s, i); }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; return ''; }
      if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); if (e < 0) throw syntax('A comment is not closed.', src, i); i = e + 2; return ''; }
      if (c === '<' && /[A-Za-z>]/.test(src[i + 1] || '') && jsxPosition(before)) {
        const r = element();
        const after = i; ws();
        if (src[i] === '<' && /[A-Za-z>]/.test(src[i + 1] || '')) throw syntax('Adjacent JSX elements must be wrapped in an enclosing tag. Use one parent element or a fragment.', src, i);
        i = after;
        return r;
      }
      return null;
    };
    const jsxPosition = before => {
      const t = before.replace(/\s+$/, '');
      return !t || /(^|[^\w$.])return$/.test(t) || /[(\[{,=?:&|;!]$/.test(t) || /=>$/.test(t);
    };
    const element = () => {
      const start = i; i++;
      const nm = /^[A-Za-z][\w.]*/.exec(src.slice(i));
      const name = nm ? nm[0] : '';
      i += name.length;
      const attrs = [];
      for (;;) {
        ws();
        if (src[i] === '/' && src[i + 1] === '>') { i += 2; return emit(name, attrs, []); }
        if (src[i] === '>') { i++; break; }
        if (src[i] === '{') { i++; ws(); const inner = expr(); attrs.push(inner.trim().startsWith('...') ? inner : `...(${inner})`); continue; }
        const an = /^[A-Za-z_][\w:-]*/.exec(src.slice(i));
        if (!an) throw syntax(`Could not read the tag <${name || ''}>. Is a closing > missing?`, src, start);
        i += an[0].length; ws();
        if (src[i] === '=') {
          i++; ws();
          if (src[i] === '"' || src[i] === "'") { const q = src[i]; const s = i + 1; const e = src.indexOf(q, s); if (e < 0) throw syntax('An attribute string is not closed.', src, i); attrs.push(`${JSON.stringify(an[0])}: ${JSON.stringify(src.slice(s, e))}`); i = e + 1; }
          else if (src[i] === '{') { const at = i; i++; const inner = expr(); statement(inner, at); attrs.push(`${JSON.stringify(an[0])}: (${inner})`); }
          else throw syntax(`The ${an[0]} attribute needs "text" or {an expression}.`, src, i);
        } else attrs.push(`${JSON.stringify(an[0])}: true`);
      }
      const kids = [];
      for (;;) {
        if (i >= src.length) throw syntax(`The tag <${name}> is never closed. Add </${name}>.`, src, start);
        const c = src[i];
        if (c === '<' && src[i + 1] === '/') {
          const e = src.indexOf('>', i); if (e < 0) throw syntax('A closing tag has no >.', src, i);
          const close = src.slice(i + 2, e).trim();
          if (close !== name) throw syntax(`Expected the closing tag </${name}> but found </${close}>.`, src, i);
          i = e + 1; break;
        }
        if (c === '<') { kids.push(element()); continue; }
        if (c === '{') {
          const at = i; i++; const inner = expr();
          statement(inner, at);
          if (inner.trim()) kids.push(`(${inner})`);
          continue;
        }
        let s = i; while (i < src.length && src[i] !== '<' && src[i] !== '{') i++;
        const text = src.slice(s, i);
        const lines = text.split(/\r?\n/);
        const parts = lines.map((l, k) => { let x = l.replace(/\t/g, ' '); if (k > 0) x = x.replace(/^ +/, ''); if (k < lines.length - 1) x = x.replace(/ +$/, ''); return x; }).filter(Boolean);
        const joined = parts.join(' ');
        if (joined) kids.push(JSON.stringify(joined.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')));
      }
      return emit(name, attrs, kids);
    };
    const emit = (name, attrs, kids) => {
      const type = !name ? '__K.Fragment' : /^[a-z]/.test(name) ? JSON.stringify(name) : name;
      return `__K.h(${type}, {${attrs.join(', ')}}${kids.length ? ', ' + kids.join(', ') : ''})`;
    };
    while (i < src.length) {
      const t = token(out);
      if (t !== null) { out += t; continue; }
      out += src[i++];
    }
    return out;
  };
  const stripImports = code => code.replace(/^\s*import\s[^\n]*$/gm, '').replace(/^\s*export\s+default\s+function/gm, 'function').replace(/^\s*export\s+default\s+[A-Za-z_$][\w$]*;?\s*$/gm, '').replace(/^\s*export\s+default\s+async\s+function/gm, 'async function').replace(/^\s*export\s+(async\s+function|function|const|let|var|class)/gm, '$1');
  const Fragment = Symbol('Fragment');
  const h = (type, props, ...children) => ({ type, props: { ...props, children: children.length === 1 ? children[0] : children.length ? Object.assign(children, { fixed: true }) : props.children }, key: props.key == null ? null : String(props.key) });
  const app = (source, names, env = {}) => {
    const warnings = [];
    const hooks = new Map();
    let queue = false, renderCount = {}, root = null, top = null, seen = new Set(), batching = 0;
    const contexts = [];
    let cursorKey = null, cursor = 0;
    /* Queued updates render in one loop per flush. A setter called while rendering (or by an effect) only queues,
       and the loop picks it up; more than 25 passes in one flush is a render loop, reported like React's error. */
    let rendering = 0, flushing = false;
    const flush = () => {
      if (api.stale) { queue = false; return; }
      if (batching || rendering || flushing || !queue) return;
      flushing = true; let passes = 0;
      try {
        while (queue) {
          queue = false;
          if (++passes > 25) throw new Error('Too many re-renders: rendering looped because state is set on every render.');
          rerender();
        }
      } catch (e) { queue = false; throw e; } finally { flushing = false; }
    };
    const useState = init => {
      const key = `${cursorKey}#${cursor++}`;
      if (!hooks.has(key)) hooks.set(key, { value: typeof init === 'function' ? init() : init, pending: [] });
      const hook = hooks.get(key);
      if (hook.pending.length) {
        hook.value = hook.pending[hook.pending.length - 1];
        hook.pending = [];
      }
      /* Like React, a setter resolves the next value (an updater gets the latest queued value) and skips the
         re-render when it is Object.is-equal to that value, so mutating state and passing the same object or
         array back changes nothing on screen. Pending entries are resolved values, never updaters. As in React,
         the skip applies only outside render: a set during render always queues another pass, so a setter
         called on every render loops into "Too many re-renders" even when the value is unchanged. */
      hook.set = hook.set || (next => {
        /* A stale app (replaced by a newer build) drops updates, so a late fake reply cannot render into the
           element a newer preview or Check now owns. */
        if (api.stale) return;
        const base = hook.pending.length ? hook.pending[hook.pending.length - 1] : hook.value;
        const value = typeof next === 'function' ? next(base) : next;
        if (!rendering && Object.is(value, base)) return;
        hook.pending.push(value); queue = true; if (!batching) flush();
      });
      return [hook.value, hook.set];
    };
    const createContext = def => { const ctx = { def, stack: [] }; ctx.Provider = { ctx }; contexts.push(ctx); return ctx; };
    const useContext = ctx => { if (!ctx || !ctx.stack) throw new Error('useContext needs a context object made by createContext.'); return ctx.stack.length ? ctx.stack[ctx.stack.length - 1] : ctx.def; };
    const effects = [];
    const useEffect = (fn, deps) => {
      const key = `${cursorKey}#${cursor++}`;
      const hook = hooks.get(key) || { effect: true };
      const changed = !hooks.has(key) || !deps || !hook.deps || deps.length !== hook.deps.length || deps.some((d, n) => !Object.is(d, hook.deps[n]));
      hooks.set(key, hook);
      hook.deps = deps;
      if (changed) effects.push(() => { if (hook.cleanup) hook.cleanup(); hook.cleanup = fn() || null; });
    };
    const unsupported = name => () => { const e = new Error(`${name} is outside this practice runtime.`); e.limit = true; throw e; };
    const scope = { Fragment, useState, createContext, useContext, memo: c => c, useEffect, useRef: unsupported('useRef'), useReducer: unsupported('useReducer'), useMemo: unsupported('useMemo'), useCallback: unsupported('useCallback'), useId: () => { const key = `${cursorKey}#${cursor++}`; if (!hooks.has(key)) hooks.set(key, { id: ':r' + hooks.size.toString(36) + ':' }); return hooks.get(key).id; }, ...env };
    scope.React = { ...scope, Fragment, createElement: h };
    let code;
    code = compile(stripImports(source));
    const params = ['__K', ...Object.keys(scope)];
    const exported = names.map(n => `${n}: typeof ${n} === 'undefined' ? undefined : ${n}`).join(', ');
    const fn = new Function(...params, `"use strict";\n${code}\nreturn {${exported}};`);
    const exportsObj = fn({ h, Fragment }, ...Object.values(scope));
    const toDom = (node, path, parent) => {
      if (node == null || node === false || node === true || node === '') return;
      if (Array.isArray(node)) {
        const keys = new Set();
        node.forEach((c, idx) => {
          if (!node.fixed && c && typeof c === 'object' && !Array.isArray(c) && c.type) {
            if (c.key == null) warn('Each child in a list should have a unique "key" prop.');
            else if (keys.has(c.key)) warn(`Encountered two children with the same key, "${c.key}".`);
            else keys.add(c.key);
          }
          toDom(c, `${path}.${c && c.key != null ? 'k' + c.key : idx}`, parent);
        });
        return;
      }
      if (typeof node === 'string' || typeof node === 'number') { parent.append(document.createTextNode(String(node))); return; }
      if (typeof node === 'function') { warn('Functions are not valid as a React child.'); return; }
      if (typeof node !== 'object' || !('type' in node)) { const e = new Error('Objects are not valid as a React child.'); throw e; }
      const { type, props } = node;
      if (type === Fragment) { kids(props.children, path, parent); return; }
      const ctxObj = type && (type.ctx || (type.stack ? type : null));
      if (ctxObj) { ctxObj.stack.push(props.value); kids(props.children, path + '.p', parent); ctxObj.stack.pop(); return; }
      if (typeof type === 'function') {
        const key = `${path}/${type.name || 'C'}`;
        seen.add(key);
        renderCount[type.name] = (renderCount[type.name] || 0) + 1;
        const saveKey = cursorKey, saveCursor = cursor;
        cursorKey = key; cursor = 0;
        /* Like React in development, props are frozen, so a component that assigns to its props throws. */
        const out = type(Object.isFrozen(props) ? props : Object.freeze(props));
        cursorKey = saveKey; cursor = saveCursor;
        if (out === undefined) throw new Error(`${type.name || 'A component'} returned nothing. Return JSX or null.`);
        toDom(out, key, parent);
        return;
      }
      if (type === undefined) throw new Error('A tag names a component that is not defined. Is it spelled and capitalized correctly?');
      const el = document.createElement(type);
      el.dataset.kitPath = path;
      for (const [k, v] of Object.entries(props)) {
        if (k === 'children' || k === 'key' || v == null || v === false && !k.startsWith('aria-')) continue;
        if (k === 'class') { warn('Invalid DOM property `class`. Did you mean `className`?'); el.setAttribute('class', v); continue; }
        if (k === 'for') { warn('Invalid DOM property `for`. Did you mean `htmlFor`?'); el.setAttribute('for', v); continue; }
        if (k === 'className') { el.setAttribute('class', v); continue; }
        if (k === 'htmlFor') { el.setAttribute('for', v); continue; }
        if (k === 'style' && typeof v === 'object') { Object.assign(el.style, v); continue; }
        if (k === 'value' || k === 'checked' || k === 'defaultValue' || k === 'disabled' || k === 'required') {
          if (k === 'defaultValue') el.value = v; else el[k] = v;
          if (k === 'required' && v) el.setAttribute('required', '');
          if (k === 'disabled' && v) el.setAttribute('disabled', '');
          continue;
        }
        if (/^on[A-Z]/.test(k)) { if (typeof v !== 'function') warn(`Expected ${k} to be a function.`); continue; }
        if (/^on[a-z]/.test(k)) { warn(`Invalid event handler property \`${k}\`. Did you mean \`on${k[2].toUpperCase()}${k.slice(3)}\`?`); continue; }
        el.setAttribute(k, v === true && !/^(aria|data)-/.test(k) ? '' : String(v));
      }
      if (type === 'input' && !props.type) el.setAttribute('type', 'text');
      wire(el, type, props);
      kids(props.children, path, el);
      if (type === 'select' && props.value != null) el.value = props.value;
      parent.append(el);
    };
    const kids = (c, path, parent) => toDom(c, `${path}.0`, parent);
    /* An error thrown by an event handler, or by the re-render it causes (a render loop, for example), is caught
       and recorded in api.errors, then passed to api.onError, so a check can report it as a Problem and the page
       logs no uncaught error. Errors while mounting still throw to the caller. */
    const handlerError = e => { if (api.stale) return; api.errors.push(e); if (typeof api.onError === 'function') api.onError(e); };
    const run = (handler, event) => {
      batching++;
      try { handler && handler(event); } catch (e) { handlerError(e); } finally { batching--; }
      try { flush(); } catch (e) { queue = false; handlerError(e); }
    };
    const wire = (el, type, props) => {
      if (props.onClick) el.addEventListener('click', e => { run(props.onClick, e); });
      if (type === 'button' && (props.type || 'submit') === 'submit') el.addEventListener('click', e => {
        const form = el.closest('form');
        if (form) { e.preventDefault(); submit(form); }
      });
      if (type === 'form') { el.__onSubmit = props.onSubmit; el.addEventListener('submit', e => e.preventDefault()); }
      if (type === 'input' || type === 'textarea' || type === 'select') {
        el.__props = props;
        const listener = e => {
          const path = el.dataset.kitPath;
          const start = el.selectionStart;
          run(props.onChange, e);
          const now = top.querySelector(`[data-kit-path="${path}"]`) || el;
          const cur = now.__props || props;
          if (cur.value != null) now.value = cur.value;
          if (cur.checked != null) now.checked = cur.checked;
          if (now !== el) { now.focus(); try { now.setSelectionRange(start, start); } catch (x) { /* not a text field */ } }
        };
        const eventName = type === 'select' || props.type === 'checkbox' || props.type === 'radio' ? 'change' : 'input';
        el.addEventListener(eventName, listener);
      }
    };
    const submit = form => {
      let prevented = false;
      const ev = { preventDefault() { prevented = true; }, target: form, stopPropagation() {} };
      run(form.__onSubmit, ev);
      api.lastSubmit = { handled: Boolean(form.__onSubmit), prevented };
      if (!prevented) warn('The form submitted without event.preventDefault(). A real browser would reload the page and lose state.');
    };
    const warn = m => { if (!warnings.includes(m)) warnings.push(m); };
    const rerender = () => {
      if (!top || api.stale) return;
      const active = document.activeElement;
      const focusPath = active && top.contains(active) ? active.dataset.kitPath : null;
      top.innerHTML = '';
      seen = new Set();
      rendering++;
      try { root(top); } finally { rendering--; }
      for (const key of [...hooks.keys()]) if (!seen.has(key.split('#')[0])) { const dead = hooks.get(key); if (dead.cleanup) dead.cleanup(); hooks.delete(key); }
      if (focusPath) top.querySelector(`[data-kit-path="${focusPath}"]`)?.focus();
      effects.splice(0).forEach(run => run());
    };
    const api = {
      exports: exportsObj, warnings, renders: () => renderCount, lastSubmit: null, errors: [], onError: null, stale: false,
      /* Supersede this app: mark it stale (its setters, re-renders and handler errors are dropped from now on) and
         run its Effect cleanups, as an unmount would. The engine calls it when a newer build takes the element. */
      dispose() {
        if (api.stale) return;
        api.stale = true; queue = false; effects.length = 0;
        for (const hook of hooks.values()) if (hook.cleanup) { const c = hook.cleanup; hook.cleanup = null; try { c(); } catch (e) { /* an unmount cleanup error is not the new build's problem */ } }
      },
      mount(el, element) { top = el; root = t => toDom(element, '0', t); rerender(); flush(); return api; },
      click(sel) { const t = top.querySelector(sel); if (!t) return false; t.click(); return true; },
      buttons() { return [...top.querySelectorAll('button')]; },
      type(sel, value) { const t = typeof sel === 'string' ? top.querySelector(sel) : sel; if (!t) return false; t.value = value; t.dispatchEvent(new Event(t.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); return true; },
      text() { return top.textContent.replace(/\s+/g, ' ').trim(); },
      el: h,
      useState,
      root: () => top,
      resetRenders() { renderCount = {}; },
    };
    return api;
  };
  const compileError = (e) => ({ problems: [{ kind: e.limit ? 'limit' : 'error', msg: e.message, line: e.line }], limit: Boolean(e.limit), incomplete: !e.limit, ok: false });
  const runJs = (source, names, env = {}) => {
    if (/\bwhile\s*\(|\bfor\s*\(\s*;/.test(source)) { const e = new Error('Open-ended loops are not run here. Use map, filter or a counted for loop.'); e.limit = true; throw e; }
    const cleaned = stripImports(source);
    const exported = names.map(n => `${n}: typeof ${n} === 'undefined' ? undefined : ${n}`).join(', ');
    return new Function(...Object.keys(env), `"use strict";\n${cleaned}\nreturn {${exported}};`)(...Object.values(env));
  };
  const fakeFetch = route => {
    const calls = [];
    const fn = async (url, init = {}) => {
      calls.push({ url: String(url), init });
      const r = await route(String(url), init, calls.length);
      if (r instanceof Error) throw r;
      const body = r.raw !== undefined ? r.raw : r.body === undefined ? '' : JSON.stringify(r.body);
      return new Response(r.status === 204 ? null : body, { status: r.status || 200, headers: { 'Content-Type': 'application/json' } });
    };
    fn.calls = calls;
    return fn;
  };
  // Practice subset of Testing Library queries, run against a real DOM fixture.
  const rtl = host => {
    const roleOf = e => {
      if (e.getAttribute('role')) return e.getAttribute('role');
      const t = e.tagName;
      if (t === 'BUTTON') return 'button';
      if (t === 'A' && e.hasAttribute('href')) return 'link';
      if (/^H[1-6]$/.test(t)) return 'heading';
      if (t === 'INPUT') { const k = (e.getAttribute('type') || 'text').toLowerCase(); return k === 'checkbox' ? 'checkbox' : k === 'radio' ? 'radio' : k === 'button' || k === 'submit' ? 'button' : 'textbox'; }
      if (t === 'TEXTAREA') return 'textbox';
      if (t === 'SELECT') return 'combobox';
      return null;
    };
    const nameOf = e => { if (e.getAttribute('aria-label')) return e.getAttribute('aria-label').trim(); if (e.labels && e.labels.length) return [...e.labels].map(l => l.textContent).join(' ').trim(); return e.textContent.trim(); };
    const matches = (text, want) => want === undefined ? true : want instanceof RegExp ? want.test(text) : text.replace(/\s+/g, ' ').trim() === String(want);
    const all = () => [...host.querySelectorAll('*')];
    const byRole = (role, opts = {}) => all().filter(e => roleOf(e) === role && matches(nameOf(e), opts.name));
    const byLabel = text => [...host.querySelectorAll('label')].filter(l => matches(l.textContent, text)).map(l => l.control).filter(Boolean);
    const byText = text => all().filter(e => !e.children.length && matches(e.textContent, text));
    const err = m => { const e = new Error(m); e.isQuery = true; return e; };
    const one = (list, what) => { if (list.length > 1) throw err(`Found multiple elements for ${what}.`); if (!list.length) throw err(`Unable to find an element for ${what}.`); return list[0]; };
    const none = (list, what) => { if (list.length > 1) throw err(`Found multiple elements for ${what}.`); return list[0] || null; };
    const label = (role, opts) => `role "${role}"${opts && opts.name !== undefined ? ` with name ${opts.name}` : ''}`;
    const later = fn => new Promise((resolve, reject) => { let n = 0; const t = () => { try { resolve(fn()); } catch (e) { if (++n > 20) reject(e); else setTimeout(t, 5); } }; t(); });
    const screen = {
      getByRole: (r, o) => one(byRole(r, o), label(r, o)),
      queryByRole: (r, o) => none(byRole(r, o), label(r, o)),
      findByRole: (r, o) => later(() => one(byRole(r, o), label(r, o))),
      getByLabelText: t => one(byLabel(t), `label ${t}`),
      queryByLabelText: t => none(byLabel(t), `label ${t}`),
      getByText: t => one(byText(t), `text ${t}`),
      queryByText: t => none(byText(t), `text ${t}`),
      findByText: t => later(() => one(byText(t), `text ${t}`)),
    };
    const user = {
      click: async e => { e.click(); await new Promise(r => setTimeout(r, 0)); },
      type: async (e, text) => { e.focus(); for (const ch of text) { e.value += ch; e.dispatchEvent(new Event('input', { bubbles: true })); } await new Promise(r => setTimeout(r, 0)); },
    };
    const assertion = (got, flip) => {
      const pass = (ok, m) => { if (flip ? ok : !ok) throw err(`${flip ? 'Unexpected: ' : ''}${m}`); };
      return {
        toBeInTheDocument: () => pass(Boolean(got) && host.contains(got), 'expected the element to be in the document'),
        toHaveTextContent: t => pass(Boolean(got) && matches(got.textContent, t instanceof RegExp ? t : undefined) && (t instanceof RegExp || got.textContent.includes(t)), `expected text ${t}, got "${got ? got.textContent : 'nothing'}"`),
        toHaveValue: v => pass(Boolean(got) && got.value === v, `expected value ${v}, got "${got ? got.value : 'nothing'}"`),
        toBeDisabled: () => pass(Boolean(got) && got.disabled, 'expected the element to be disabled'),
        toBeNull: () => pass(got === null, 'expected null'),
        toBe: v => pass(got === v, `expected ${v}, got ${got}`),
      };
    };
    const expect = got => ({ ...assertion(got, false), not: assertion(got, true) });
    return { screen, user, expect, nameOf };
  };
  return { compile, app, runJs, compileError, fakeFetch, rtl };
})();
