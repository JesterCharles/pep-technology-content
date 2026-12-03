# Fixing CORS: Spring Security config vs Vite dev proxy

## Objectives

- Explain that the browser stops frontend JavaScript from reading a cross-origin response unless CORS permits it, and that only requests outside the CORS-safelisted conditions trigger a preflight
- Choose a Spring Security CORS configuration or a Vite dev-server proxy for a described setup
- Diagnose a CORS error from the browser console and network panel

## Teaching

An origin is scheme, host and port. Cross-origin JavaScript cannot read a response unless the server allows it with `Access-Control-Allow-Origin`.

Requests outside the CORS-safelisted conditions (roughly, a plain GET or a form-style POST), such as JSON bodies or an `Authorization` header, first send an `OPTIONS` preflight. If that fails, the real request is never sent.

A proxy, a server that forwards requests for you, avoids CORS altogether, because the browser sees only one origin.

In Spring Security, enable CORS with `http.cors(...)` and a `CorsConfigurationSource`, as in the Spring Boot course's dev-profile topic, where you allowed `http://localhost:5173`. It must run before authentication, because preflights carry no credentials.

Vite's `server.proxy` forwards dev requests, so the page calls relative `/api` paths. It exists only in the dev server, not in a production build.

If production serves page and API from one origin, CORS is not needed there.

The proxy maps a path prefix to a backend. Each key is the prefix, and the value is the target.

```
server: {
  proxy: {
    "/graphql": "http://localhost:4000",
  },
},
```

Your browser code then calls `fetch("/api/books")` with no host. Keep the production address in an environment setting, which is the next topic after calling your API.

A JSON POST from the page to `http://localhost:8080` fails in the console with a preflight error, and the server logs show no POST at all. The browser sent an `OPTIONS` preflight first because the origin differs, and Spring Security answered it with 401 before any CORS handling ran. For production the fix is `http.cors(...)` in Spring. Adding `mode: "no-cors"` does not help, because it makes the response opaque and your code cannot read it.

## Recap

- CORS is a browser rule: cross-origin JavaScript cannot read a response unless the server allows that origin, and a failed preflight stops the real request.
- Use a Spring Security CORS config for real cross-origin traffic, and the Vite proxy so development looks same-origin.
- Diagnose with the console text and the Network rows together, and never use `no-cors` to hide the error.

The Quick reference keeps this syntax handy.

## Cheat sheet

The Network panel box.

Compare the rows for a GET and for the POST, and find the one that says it never reached the server.

Without CORS configuration, a simple GET reaches the server but the browser blocks reading it. A JSON POST or Authorization header sends an OPTIONS preflight first; if that fails, the POST is never sent. Allowing the page origin on the server, together with the methods and request headers it uses, or using the Vite proxy so everything is same-origin, makes it work.

Each row's description.

Ask first whether this runs in production or only on a developer machine, then whether the origins differ.

- Production page at app.example.com calls api.example.com: Spring Security CORS config. These are two real origins in production, so the API must allow the page origin.
- Local dev only: you want browser code to use relative /api paths: Vite dev proxy. The proxy makes dev look same-origin, and it adds nothing to the server.
- A production preflight gets 401 from Spring Security: Spring Security CORS config. Security rejected the unauthenticated OPTIONS. Enabling http.cors handles it first.
- Production: one domain, where a reverse proxy routes / and /api: No CORS needed. The browser sees one origin, so no cross-origin rules apply.

Inside the `proxy` object.

Follow the example on this page: one quoted key for the prefix, a colon, then the quoted backend address.

export default { server: { proxy: { // TODO: Map "/api" to the Spring // server on port 8080. ___ }, }, };

Inside server.proxy, add one key "/api" whose value is "http://localhost:8080". The browser then calls fetch("/api/books") with no host, and Vite forwards it.

The line under the first TODO.

The URL starts with the API's host. The proxy already forwards `/api` paths, so ask which part of the URL the browser needs.

const API = "http://localhost:8080"; const json = "application/json"; async function saveRecord(title) { // TODO: Make the POST reach Spring // without a preflight. const url = API + "/api/records"; const res = await fetch(url, { method: "POST", headers: { "Content-Type": json }, body: JSON.stringify({ title }), }); const rec = await res.json(); console.log(res.status, rec.title); } // TODO: Run it so Output shows 201 New. saveRecord("New");

Send the POST to "/api/records" instead of API + "/api/records", so the request stays on the page origin and the dev proxy forwards it to Spring. The output is 201 New. In production, enable http.cors in Spring Security instead.

Quick reference Close Cheat sheet CORS clues from this topic, with generic examples SyntaxWhat it doesExample No `Access-Control-Allow-Origin`The server did not allow this origin`blocked by CORS policy` `OPTIONS` fails, POST marked CORS errorThe preflight failed, so the POST never reached the server`OPTIONS /api/records 401` Works in `curl` onlyOnly browsers enforce CORS`curl -X POST /api/records` `server.proxy`Dev requests go to one origin`"/api": "http://localhost:8080"`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Cross-Origin Resource Sharing
- Spring Framework: CORS
- Spring Security: CORS
- WHATWG Fetch standard
- Vite: Server options

## Static interaction alternatives

### predict

Question: a page at http://localhost:5173 calls http://localhost:8080/api/books with a plain GET, Spring has no CORS configuration, and the console shows a CORS error. What really happened? Options: the server rejected the request as unsafe; the request never left the browser; the server answered but the browser hid the response from your code; localhost cannot call itself. Answer: the server answered, but the browser hid the response. CORS is enforced by the browser, and the response lacked an allowing header.

### explore

Without CORS configuration, a simple GET reaches the server but the browser blocks reading it. A JSON POST or Authorization header sends an OPTIONS preflight first; if that fails, the POST is never sent. Allowing the page origin on the server, together with the methods and request headers it uses, or using the Vite proxy so everything is same-origin, makes it work.

### explore

- Production page at app.example.com calls api.example.com: Spring Security CORS config. These are two real origins in production, so the API must allow the page origin.
- Local dev only: you want browser code to use relative /api paths: Vite dev proxy. The proxy makes dev look same-origin, and it adds nothing to the server.
- A production preflight gets 401 from Spring Security: Spring Security CORS config. Security rejected the unauthenticated OPTIONS. Enabling http.cors handles it first.
- Production: one domain, where a reverse proxy routes / and /api: No CORS needed. The browser sees one origin, so no cross-origin rules apply.

### terminal

Inside server.proxy, add one key "/api" whose value is "http://localhost:8080". The browser then calls fetch("/api/books") with no host, and Vite forwards it.

### terminal

Send the POST to "/api/records" instead of API + "/api/records", so the request stays on the page origin and the dev proxy forwards it to Spring. The output is 201 New. In production, enable http.cors in Spring Security instead.
