# Login with a session cookie or JWT

## Objectives

- Compare a session cookie and a JWT for a single-page app: where the credential is kept, how it is sent, and the cross-site scripting and cross-site request forgery trade-offs
- Submit a login form, handle success and failure, and keep the signed-in user in application state
- Send the credential on later requests: credentials: 'include' for a cookie, or an Authorization: Bearer header for a JWT

## Teaching

You compared these from the server side in the Spring Boot course, and their browser storage on the HTML, CSS & JS page Cookies vs localStorage, where tokens should live; here they are side by side.

Session cookie: the server sets it, the browser keeps it and sends it automatically. With `HttpOnly`, scripts cannot read it. Its main risk is cross-site request forgery (CSRF), since the browser sends it even for requests another site triggered. `SameSite` and CSRF tokens reduce that; Spring Security expects a CSRF token on POST, PUT, PATCH and DELETE requests by default. The practice code leaves the token out to keep the exercise small; a real cookie-session app would send it.

JWT in JavaScript: your code keeps it and adds it to each request. It is not sent automatically, so classic CSRF does not apply, but XSS can steal it if it is kept in `localStorage`.

A login form POSTs the credentials. On success, keep the signed-in user in application state, such as a context. On failure, show a message. The same shape, for notes:

```
async function saveNote(fetch, text) {
  const res = await fetch('/api/notes', { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
  return res.ok ? { note: await res.json() } : { error: 'Could not save the note.' };
}
```

Later requests must carry the credential:

```
fetch(url, { credentials: 'include' }); // cookie
fetch(url, { headers: { Authorization: 'Bearer ' + token } }); // JWT
```

Same-origin requests send cookies by default; `credentials: 'include'` also sends and stores them across origins, such as the Vite dev server calling `localhost:8080`, which the server's CORS setup must also allow.

The credential proves who you are and is sent with requests. The user in app state is only a copy that decides what the screen shows, so after a refresh you fetch the user again instead of keeping anything secret in the browser.

A JWT can be decoded by anyone holding it, so never put secrets in it. Sensitive data in `localStorage` is readable by any script on the page. A password must never be stored just so a refresh keeps people signed in: keep the session credential, and ask the server who the user is when the app loads.

## Recap

- A session cookie is kept and sent by the browser, and `HttpOnly` hides it from scripts, so CSRF is its main risk.
- A JWT handled by your code is sent in an `Authorization: Bearer` header; it is not sent automatically, but XSS can steal it if it is kept in `localStorage`.
- Submit the login form, handle both outcomes, keep only the user in application state, and send the credential on later requests: `credentials: 'include'` for a cookie, or the Bearer header for a JWT.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: the options of the login `fetch`, then `getOrders` and `getOrdersWithJwt`.

Start from the note example's request, change the address and body, and add the option that allows cookies. One order request needs an option from the teaching text, and the other a header holding the word Bearer, a space and the token.

async function loginWithCookie(fetch, email, password) { // TODO: POST JSON to /api/login, credentials included // TODO: return { user } on success, { error } on a 401 } // TODO: include credentials, so this still works // if the API moves to another origin function getOrders(fetch) { return fetch('/api/orders'); } // TODO: send the token as a Bearer header function getOrdersWithJwt(fetch, token) { return fetch('/api/orders'); }

Where to act: the two TODO lines in `signIn`, then the one in `restoreOnLoad`.

Reuse the request shape from Activity 3. Check `res.ok` before keeping anything, and keep the user from the response body, not the values you sent.

const state = { user: null }; async function signIn(fetch, email, password) { // TODO: POST the email and password as JSON, cookie included // TODO: on success only, keep the user, not the password } async function restoreOnLoad(fetch) { // TODO: GET /api/me, credentials included, // then keep the user }

Quick reference Close Cheat sheet Browser requests that carry a credential, with generic examples Command or syntaxWhat it doesExample `fetch(url, { method: 'POST', headers, body })`Sends a request with a body`body: JSON.stringify({ text })` `'Content-Type': 'application/json'`Tells the server the body is JSON`headers: { 'Content-Type': 'application/json' }` `credentials: 'include'`Sends and stores cookies, also across origins`fetch('/api/notes', { credentials: 'include' })` `Authorization: 'Bearer ' +`tokenSends a token in a header`headers: { Authorization: 'Bearer ' + key }` `res.ok`True for a 2xx response`if (!res.ok) return { error: 'Failed' }` `HttpOnly` cookie flagHides the cookie from scripts`Set-Cookie: id=abc; HttpOnly`

## Sources

Official sources checked on 2 December 2026.

- OWASP: HTML5 Security Cheat Sheet (local storage and script access)
- MDN: RequestInit (`credentials`)
- MDN: Using HTTP cookies (cookies, `HttpOnly`, `SameSite`)
- Spring Security: CSRF (CSRF token on state-changing requests)
- RFC 6265: HTTP State Management (cookies)
- RFC 7519: JSON Web Token (claims are readable)
- RFC 8725: JWT Best Current Practices (handling tokens)
- RFC 9110: HTTP Semantics (status codes and headers)

## Static interaction alternatives

### predict

Question: an app stores its JWT with localStorage.setItem('token', jwt), and a script injected through a cross-site scripting flaw runs localStorage.getItem('token'). What does the injected script get? Options: nothing, because localStorage is encrypted; the token, which it can send anywhere; nothing, because a JWT is signed; an error, because only your own code may read it. Decide from what you know about browser storage.

### mcq

Question: which match is right? Options: a cookie is more exposed to theft by XSS and a JWT in localStorage to CSRF; a cookie is more exposed to CSRF and a JWT in localStorage to theft by XSS; the reverse of that second option; neither has any exposure. Decide using the reading.

### terminal

Practice editor holding auth.js. loginWithCookie takes fetch, an email and a password and has two TODO comments with no code under them yet. getOrders and getOrdersWithJwt each call fetch for /api/orders with no credential, and each has a TODO above it. The task is to make the login send a JSON POST that includes credentials and return the user or an error, make getOrders send the cookie, and make getOrdersWithJwt send the token in a Bearer header. Use the request shapes in the reading; the check runs the functions against a fake fetch.

### terminal

Practice editor holding session.js. A state object holds a user that starts as null. signIn takes fetch, an email and a password; restoreOnLoad takes fetch. Each has TODO comments and no code yet. The task is to make signIn send the email and password as JSON with the cookie included and keep only the returned user on success, never the password, and to make restoreOnLoad ask the server for the current user with the cookie and keep it. Use the request shapes from the reading and the previous activity; the check runs both against a fake fetch.
