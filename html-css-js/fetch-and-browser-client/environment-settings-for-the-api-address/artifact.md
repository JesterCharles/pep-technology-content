# Environment settings for the API address

## Objectives

- Read the API base URL from import.meta.env with a VITE\_-prefixed variable defined in a .env file
- Explain why values exposed to client code are public and must never hold secrets

## Teaching

Vite loads `.env` files and exposes `VITE_`-prefixed values on `import.meta.env`. The values are always strings. Restart the dev server after changing a `.env` file.

```
# .env
VITE_FEATURE_NAME=search

// code
const feature = import.meta.env.VITE_FEATURE_NAME;
```

This keeps the address out of your code, so the same code can talk to different servers, like the base URL your Spring `RestClient` read from configuration.

This simulator shows another project: its page calls a reports service, so its setting has its own name.

`npm run dev` uses `development` mode, and `npm run build` uses `production`. Vite loads `.env` and `.env.[mode]`, and a mode-specific file wins over the generic one.

At build time, Vite replaces `import.meta.env.VITE_*` with the literal value in the JavaScript it outputs. Anyone can read that file.

Everything sent to the browser is public. So the test for `VITE_` is not "is it in `.env`?" but "would I be happy to print this on the page?"

Secrets stay on the server, where your Spring Boot API can use them for calls made on the user's behalf. Putting a value in `.gitignore` keeps it out of Git, but not out of the bundle.

A review finds `VITE_ADMIN_TOKEN` in a page that has been live for a week. Deleting the `.env` line and redeploying is not enough: copies and caches of the old bundle remain, so the token must be rotated, which happens on the server side and outside this editor. Your Spring Boot API keeps the token and makes the privileged call itself; the part you can do in this editor is the page code.

## Recap

- Only `VITE_`-prefixed values reach client code, through `import.meta.env`, and a mode-specific file wins over `.env`.
- Vite inlines those values into the bundle as literal text, so they are public. Secrets stay on the server.
- A secret that shipped must be rotated, not just deleted, and the browser should stop holding it.

The Quick reference keeps this syntax handy.

## Cheat sheet

The `___` in `api.js`.

Use the object shown in the example on this page, then a dot and the exact variable name from `.env`.

# TODO: Rename the variable so Vite # exposes it: VITE_API_URL. API_URL=http://localhost:8080

// TODO: Fill the blank so API_BASE reads // that variable from import.meta.env. const API_BASE = ___; export function url(path) { return API_BASE + path; }

import { url } from "./api.js"; // TODO: Run it so Output shows the full // address of the books route. console.log(url("/api/books"));

Rename the variable to VITE_API_URL in .env, then set API_BASE to import.meta.env.VITE_API_URL in api.js. The output is http://localhost:8080/api/books.

The box showing `dist/assets/index.js`.

Search the text for the key value, then ask who can download that file.

In development, VITE_REPORTS_URL is http://localhost:9090 from .env. In production, .env.production overrides it with https://reports.example.com. The build inlines values as literal strings, so a VITE_ secret is readable by anyone who downloads the JavaScript file.

Each row's value.

Ask what an attacker could do if they read this value in your downloaded JavaScript file.

- The API base URL: Fine as VITE_. Anyone can see this in the Network panel anyway.
- A database password: Server only. A browser must never talk to your database, and this gives full access.
- A payment provider secret key: Server only. It allows charges and refunds, so only your server can hold it.
- A feature flag that shows a new menu: Fine as VITE_. It reveals only a feature name, and enforcement belongs on the server.
- A JWT signing secret: Server only. Anyone holding it could mint valid tokens.

The lines under the first TODO.

The report route works without a credential from the page. Ask which lines exist only to carry the token.

const url = "/api/report"; // TODO: Make this page stop exposing // the token. const token = import.meta.env.VITE_ADMIN_TOKEN; async function loadReport() { const res = await fetch(url, { headers: { Authorization: token }, }); const data = await res.json(); console.log(data.rows, "rows"); } // TODO: Make Output show 3 rows. loadReport();

Remove the const token that reads import.meta.env.VITE_ADMIN_TOKEN and the Authorization header, so fetch(url) alone asks the report route. The output is 3 rows. Outside the editor, delete the .env line and rotate the leaked token on the server.

Quick reference Close Cheat sheet Vite environment pieces from this topic, with generic examples SyntaxWhat it doesExample `VITE_` prefixOnly prefixed names reach client code`VITE_REPORTS_URL=https://reports.example.com` `import.meta.env.VITE_`NAMEReads the value as a string`const base = import.meta.env.VITE_REPORTS_URL;` `.env.production`Wins over `.env` in a build`# .env.production`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- Vite: Server options
- Vite: Env variables and modes

## Static interaction alternatives

### predict

Question: .env holds API_URL=http://localhost:8080 and api.js logs import.meta.env.API_URL during npm run dev. What is logged? Options: http://localhost:8080; a ReferenceError; the value, but only in production; undefined. Answer: undefined. Vite exposes only variables that start with VITE_ to client code.

### terminal

Rename the variable to VITE_API_URL in .env, then set API_BASE to import.meta.env.VITE_API_URL in api.js. The output is http://localhost:8080/api/books.

### explore

In development, VITE_REPORTS_URL is http://localhost:9090 from .env. In production, .env.production overrides it with https://reports.example.com. The build inlines values as literal strings, so a VITE_ secret is readable by anyone who downloads the JavaScript file.

### explore

- The API base URL: Fine as VITE_. Anyone can see this in the Network panel anyway.
- A database password: Server only. A browser must never talk to your database, and this gives full access.
- A payment provider secret key: Server only. It allows charges and refunds, so only your server can hold it.
- A feature flag that shows a new menu: Fine as VITE_. It reveals only a feature name, and enforcement belongs on the server.
- A JWT signing secret: Server only. Anyone holding it could mint valid tokens.

### terminal

Remove the const token that reads import.meta.env.VITE_ADMIN_TOKEN and the Authorization header, so fetch(url) alone asks the report route. The output is 3 rows. Outside the editor, delete the .env line and rotate the leaked token on the server.
