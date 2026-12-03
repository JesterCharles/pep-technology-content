# Modules: import and export

## Objectives

- Export named and default values from a module file
- Import named and default exports with the matching syntax
- Explain why a browser page needs script type="module" to use import

## Teaching

In a module, names declared at the top of the file are private to that file unless exported. Unlike Java, where an import names a package and class, a JavaScript import names a file path and can only take what that file exports.

```
export const LIMIT = 5;           // named
export function clamp(n) { ... }   // named
export default function main() {}  // the one default
// in app.js: default without braces, named in braces
import main, { LIMIT, clamp } from "./tools.js";
```

A module can have many named exports but only one default. Named exports keep their name at the import site, unless you rename them; a default can be imported under any name.

Match the import form to the export.

```
import anyName from "./a.js";          // default
import { exact } from "./a.js";         // named
import { exact as other } from "./a.js"; // renamed
import anyName, { exact } from "./a.js"; // both
```

In a browser, the path needs its `./` and usually its `.js` extension. Build tools such as Vite, which you will set up later, are more forgiving, but the browser itself is not.

A browser treats a plain `<script>` tag as a classic script, where `import` is a syntax error. Add `type="module"` to load the file as a module:

```
<script type="module" src="./app.js"></script>
```

Module scripts are deferred (they run after the HTML is read), use strict mode (stricter rules that turn some silent mistakes into errors) and keep names private to each file.

Browsers fetch module scripts under CORS rules, which decide what a page may load. A page opened straight from `file://` has the origin `null` instead of a web address, so most browsers block it. Use a local server, such as the Vite dev server you will set up later.

Node.js has its own switch: a `.mjs` file, or `"type": "module"` in `package.json`; without either, it guesses from the code. A module page that loads blank usually has a loading problem, not a code bug.

A teammate publishes this module, and you need both of its values in `shop.js`. Interviewers ask this same question about named and default exports.

```
// limits.js
export const MAX = 12;
export default function clamp(n) {
  return Math.min(n, MAX);
}
```

## Recap

- Names in a module stay private unless you export them.
- A named export is imported in braces with its exact name, or renamed with `as`; a default is imported without braces under any name.
- A browser loads a module only through `<script type="module">` and a real origin; in Node.js, mark modules with `.mjs` or `"type": "module"`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The line above each declaration in `tax.js`.

Compare how `app.js` imports each name: names in braces need one form of export, and the name outside braces needs the other.

// TODO: Share RATE as a named export. const RATE = 0.2; // TODO: Share withTax as a named export. function withTax(amount) { return amount * (1 + RATE); } // TODO: Make money the default export. function money(amount) { return "$" + amount.toFixed(2); }

import money from "./tax.js"; import { RATE, withTax } from "./tax.js"; console.log(RATE); console.log(money(withTax(10)));

In tax.js, export RATE and withTax as named exports and money as the default export, so the imports in app.js find them. The output is 0.2 then $12.00.

The first import line.

The name after `import` can be anything for a default export, but it must not have braces.

Another hint Hint 2 of 2 for Activity 3

The second import line.

Name the real export first, then use `as` to give it the local name the last line uses.

// TODO: Import the default export of text.js as slugify. import { slugify } from "./text.js"; // TODO: Import MAX_LENGTH under the local name LIMIT. import { MAX } from "./text.js"; console.log(slugify("Hi Ada")); console.log(LIMIT);

export const MAX_LENGTH = 40; export default function makeSlug(text) { return text .toLowerCase() .replace(" ", "-"); }

In app.js, import the default export of text.js without braces under the name slugify, and import the named export MAX_LENGTH with as so its local name is LIMIT. Leave text.js unchanged. The output is hi-ada then 40.

The Script tag and How the page is opened groups at the top of the loader.

Change one group at a time, so you can tell which setting caused the change.

A classic script fails on import with a syntax error whether it comes from a file or a server. A module script from a file is blocked by CORS. A module script from a local server loads and runs.

The two TODO lines in `shop.js`.

One of the two values is the default export, which takes no braces; the other is a named export, which does. One line can hold both.

// TODO: Import clamp from limits.js. // TODO: Import MAX from limits.js. console.log(clamp(5), MAX);

export const MAX = 12; export default function clamp(n) { return Math.min(n, MAX); }

In shop.js, import clamp, the default export, and MAX, a named export, from ./limits.js, then leave limits.js unchanged. The output is 5 12.

Quick reference Close Cheat sheet JavaScript module syntax from this topic, with generic examples SyntaxWhat it doesExample `export const` nameA named export, imported by its exact name`export const TAX = 0.2;` `export default` valueThe one default export of a file`export default function show() {}` `import` x `from` pathImports the default export under any name`import show from "./view.js";` `import { a as b }`Imports a named export under another local name`import { TAX as RATE } from "./view.js";` `import * as` nsImports every export as one namespace object`import * as view from "./view.js";` `type="module"`Makes a browser script a module`<script type="module" src="./app.js">`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: JavaScript modules
- MDN: import
- Node.js: ECMAScript modules

## Static interaction alternatives

### predict

Question: what happens when app.js loads? order.js has export default function size(list) and app.js has import { size } from "./order.js"; then logs size([1, 2]). Options: it prints 2; a SyntaxError, no export named size; it prints undefined; it throws a TypeError when size is called. Answer: a SyntaxError. Braces ask for a named export and order.js only has a default one; imports are checked before any code runs.

### terminal

In tax.js, export RATE and withTax as named exports and money as the default export, so the imports in app.js find them. The output is 0.2 then $12.00.

### terminal

In app.js, import the default export of text.js without braces under the name slugify, and import the named export MAX_LENGTH with as so its local name is LIMIT. Leave text.js unchanged. The output is hi-ada then 40.

### explore

A classic script fails on import with a syntax error whether it comes from a file or a server. A module script from a file is blocked by CORS. A module script from a local server loads and runs.

### terminal

In shop.js, import clamp, the default export, and MAX, a named export, from ./limits.js, then leave limits.js unchanged. The output is 5 12.
