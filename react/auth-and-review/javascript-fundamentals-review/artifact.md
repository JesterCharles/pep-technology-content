# JavaScript fundamentals review

## Objectives

- Apply destructuring, spread syntax, arrow functions and array map and filter as they appear in React code
- Trace an async function that awaits fetch, including where a rejected promise or a non-2xx response is handled
- Use ES module import and export, both default and named, correctly

## Teaching

Quick reminders: destructuring pulls out named values and can collect the rest; spread copies properties or items into a new object or array, with later entries overriding; arrow functions without braces return their expression, and a returned object needs parentheses; `map` transforms every item, `filter` keeps some. None of these mutate the original.

For example, this copies an account without its `password` and builds cards from unsold items, leaving both originals unchanged:

```
const { password, ...safe } = account;
const shown = { ...safe, role: 'viewer' };
const cards = items.filter(item => !item.sold).map(item => ({ heading: item.title }));
```

`async` functions pause at each `await` and give back a promise. In a `fetch` chain, two different failures end up in two different places:

- A rejected promise (network failure) jumps to `catch`.
- A non-2xx response does not reject: `fetch` resolves, and you must check `res.ok` yourself.

What does each line give back, and where does a failure go? Async code pauses but still runs top to bottom. Non-2xx statuses travel the normal path until you check them.

Modules: a file has at most one default export, imported with no braces under any name, and many named exports, imported with braces under their exact name. For example, `import Page from './page.js';` and `import { Footer } from './page.js';`, which can also share one line, default name first.

## Recap

- Destructuring pulls out values and collects the rest; spread copies into new objects and arrays; arrow functions without braces return their expression; `map` transforms and `filter` keeps, without mutating.
- In async code, a rejected promise jumps to the nearest `catch`, while a non-2xx response does not reject, so check `res.ok`.
- Modules import a default with no braces, and named exports with braces and the exact name.

The Quick reference keeps these forms handy.

## Cheat sheet

The `map` callback parameter.

You can destructure in the parameter itself, taking name and collecting the rest.

Another hint Hint 2 of 2 for Activity 2

The object returned from the callback.

Spread what you collected, and add the new property. Returning an object directly from an arrow function needs parentheses around it.

function summarize(users) { // TODO: Keep the active users, then build the new objects. return users; }

The import line in `src/App.jsx`.

Look at each export in `math.js` in turn, and decide on braces or no braces. Two import lines work, and so does one line with the default name first.

// --- src/math.js --- export default function add(a, b) { return a + b; } export const PI = 3.14; // --- src/App.jsx --- // TODO: Bring in add and PI the way math.js exports them. import { add }, PI from 'math.js'; export default function App() { return <p>{add(1, PI)}</p>; }

Quick reference Close Cheat sheet JavaScript syntax this review revisits, with generic examples Command or syntaxWhat it doesExample `const {` a`, ...`rest `} =` objPulls out a and collects the other properties`const { id, ...fields } = item;` `{ ...`obj`,` key`:` value `}`Copies an object; a later property overrides`const next = { ...fields, done: true };` list`.filter(`fn`).map(`fn`)`Keeps some items, then transforms every kept item; the list is not changed`rows.filter(r => r.open).map(r => r.title)` `=> ({ ... })`An arrow function that returns an object literal`items.map(i => ({ id: i.id }))` `try { await fetch(`url`) } catch (e) {}`A rejected promise jumps to `catch``catch (e) { setError(e.message); }` `if (!res.ok)`Catches a non-2xx response, which does not reject`if (!res.ok) throw new Error(res.status);` `export default` / `export`One default export; any number of named exports`export default function Page() {}` `import` X `from` / `import {` X `} from`Default import with any name; named import in braces, exact name`import Page from './page.js';`

## Sources

Official sources checked on 2 December 2026.

- MDN: JavaScript modules (Exporting module features; Importing features into your script; Default exports versus named exports)
- MDN: Array.prototype.map (Description)
- MDN: Destructuring (Syntax; Description)
- MDN: Spread syntax (Description)
- MDN: async function (Description)

## Static interaction alternatives

### predict

Question: given const user = { name: 'Ada', role: 'admin', age: 30 }; const { name, ...rest } = user; const next = { ...rest, role: 'user' }; console.log(name, next); what is logged? Options: Ada and { role: 'admin', age: 30 }; Ada and { name: 'Ada', role: 'user', age: 30 }; Ada and { role: 'user', age: 30 }; undefined and { role: 'user', age: 30 }. Commit to one, then read Activity 2.

### terminal

Practice editor holding a function summarize(users) that currently returns users unchanged, under a TODO comment. The users are objects with id, name and active properties. Task: return only the active users, each as a new object that keeps the other properties, has no name, and has a label property holding the name in upper case, without changing the input array or its objects.

### mcq

Question: in an async function with try around await fetch(url), then if (!res.ok) return 'server said no', then return await res.json(), and a catch that returns 'request failed', the server answers with status 500. What handles it? Options: the !res.ok check; the catch block; nothing, it is ignored. Work it out from the two failure kinds in the reading.

### mcq

Question: load is an async function that awaits fetch('/api/items'), throws if !res.ok, and returns res.json(); the caller does load().catch(err => setError(err.message)). What happens when fetch rejects because the server is down? Options: the rejection leaves load and the outer catch gets it; load quietly returns undefined and nothing is reported; the page crashes; the !res.ok line throws Status with no number. Work it out from the reading.

### terminal

Practice editor holding two files. src/math.js has export default function add and export const PI. src/App.jsx starts with one broken import line under a TODO comment, which brings in add and PI with the wrong form and a path that is not your own file, then renders add(1, PI). Task: fix the import line so each name is imported the way math.js exports it, from your own file.
