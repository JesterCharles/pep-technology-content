# Modules: import and export

## Objectives

- Export named and default values from a module file
- Import named and default exports with the matching syntax
- Explain why a browser page needs script type="module" to use import

## Teaching

A module is a file that shares values on purpose: `export` offers a value and `import` asks for it. The details have not been explained yet, so guess what happens when they do not match.

```
// cart.js
export default function total(items) { return items.length; }

// main.js
import { total } from "./cart.js";
console.log(total([1, 2]));
```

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
<script type="module" src="./main.js"></script>
```

Module scripts are deferred (they run after the HTML is read), use strict mode (stricter rules that turn some silent mistakes into errors) and keep names private to each file.

Browsers fetch module scripts under CORS rules, which decide what a page may load. A page opened straight from `file://` has the origin `null` instead of a web address, so most browsers block it. Use a local server, such as the Vite dev server you will set up later.

Node.js has its own switch: a `.mjs` file, or `"type": "module"` in `package.json`; without either, it guesses from the code. A blank page with a CORS error after your first `import` is a classic first-week question.

A teammate publishes this module, and you need both of its values in `app.js`. Interviewers ask this same question about named and default exports.

```
// limits.js
export const MAX = 10;
export default function clamp(n) { return Math.min(n, MAX); }
```

## Recap

Modules keep names private unless exported. Named exports are imported in braces with their exact name, or renamed with `as`; a default is imported without braces under any name. Browsers need `type="module"` and a real origin. In Node.js, mark modules with `.mjs` or `"type": "module"`.

## Cheat sheet

What happens when main.js loads?

- It prints `2`: not correct. That needs an import without braces, because the export is a default one.
- A SyntaxError: no export named `total`: correct. Braces ask for a named export, and `cart.js` only has a default one. Imports are checked before any code runs, so nothing in `main.js` runs.
- It prints `undefined`: not correct. A missing named import stops the module from loading; it never becomes `undefined`.
- It throws a TypeError when `total` is called: not correct. It fails earlier than that. Imports are checked before any code in the module runs.

Where to act: The start of each declaration in `prices.js`.

Next step: Compare how `main.js` imports each name: names in braces need one form of export, and the name outside braces needs the other.

const TAX_RATE = 0.2; function addTax(amount) { return amount * (1 + TAX_RATE); } function formatPrice(amount) { return "$" + amount.toFixed(2); }

import formatPrice, { TAX_RATE, addTax } from "./prices.js"; console.log(TAX_RATE); console.log(formatPrice(addTax(10)));

Add the named export keyword before TAX_RATE and addTax, and add both export and default before formatPrice. main.js then prints 0.2 and $12.00.

Where to act: The first import line.

Next step: The name after `import` can be anything for a default export, but it must not have braces.

Another hint Hint 2 of 2 for Activity 3

Where to act: The second import line.

Next step: Name the real export first, then use `as` to give it the local name used on line 4.

import { slugify } from "./text.js"; import { MAX } from "./text.js"; console.log(slugify("Hello World")); console.log(LIMIT);

export const MAX_LENGTH = 40; export default function makeSlug(text) { return text.toLowerCase().replace(" ", "-"); }

A default import has no braces and takes any local name. A renamed import names the real export, then as, then the local name. The output is hello-world then 40.

Where to act: The Script tag and How the page is opened groups at the top of the loader.

Next step: Change one group at a time, so you can tell which setting caused the change.

A classic script fails on import with a syntax error whether from file or a server. A module script from file is blocked by CORS. A module script from a local server loads and runs.

Which line imports both values correctly?

- `import clamp, { MAX } from "./limits.js";`: correct. The default comes first with no braces, and named exports go in braces.
- `import { clamp, MAX } from "./limits.js";`: not correct. There is no named export called `clamp`; it is the default.
- `import clamp, MAX from "./limits.js";`: not correct. A named export needs braces. This is a syntax error.
- `const { clamp, MAX } = import "./limits.js";`: not correct. That is not valid syntax. Static imports use the `import ... from` form.

```
export const A = 1;
export default function main() {}
import main, { A as Alpha } from "./file.js";
import * as all from "./file.js";
```

## Sources

- MDN: JavaScript modules, retrieved 2026-11-04
- MDN: import, retrieved 2026-11-04
- Node.js: ECMAScript modules, retrieved 2026-11-04

Sources checked on 2026-11-04 and re-checked on 2026-11-30.

## Static interaction alternatives

### predict

### Static alternative

What happens when main.js loads?

- It prints `2`: not correct. That needs an import without braces, because the export is a default one.
- A SyntaxError: no export named `total`: correct. Braces ask for a named export, and `cart.js` only has a default one. Imports are checked before any code runs, so nothing in `main.js` runs.
- It prints `undefined`: not correct. A missing named import stops the module from loading; it never becomes `undefined`.
- It throws a TypeError when `total` is called: not correct. It fails earlier than that. Imports are checked before any code in the module runs.

### terminal

### Static alternative

Add the named export keyword before TAX_RATE and addTax, and add both export and default before formatPrice. main.js then prints 0.2 and $12.00.

### terminal

### Static alternative

A default import has no braces and takes any local name. A renamed import names the real export, then as, then the local name. The output is hello-world then 40.

### explore

### Static alternative

A classic script fails on import with a syntax error whether from file or a server. A module script from file is blocked by CORS. A module script from a local server loads and runs.

### mcq

### Static alternative

Which line imports both values correctly?

- `import clamp, { MAX } from "./limits.js";`: correct. The default comes first with no braces, and named exports go in braces.
- `import { clamp, MAX } from "./limits.js";`: not correct. There is no named export called `clamp`; it is the default.
- `import clamp, MAX from "./limits.js";`: not correct. A named export needs braces. This is a syntax error.
- `const { clamp, MAX } = import "./limits.js";`: not correct. That is not valid syntax. Static imports use the `import ... from` form.
