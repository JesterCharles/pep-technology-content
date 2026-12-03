# Handling 401 and 403: redirect and sign out

## Objectives

- State the general HTTP meanings of 401 (the request lacks valid authentication credentials) and 403 (the server understood the request but refuses it), then apply the project API contract: 401 means sign in again, 403 means keep the session and show not-authorized
- On a 401, clear the client-side authentication state and redirect to the login page, remembering the page to return to, and distinguish that from the server ending an HttpOnly cookie session
- On a 403, show a not-allowed message instead of signing the user out

## Teaching

In the Spring Boot course, your role-protected endpoints answered 401 to a caller with no token and 403 to a signed-in user without the role, and on the HTML, CSS & JS page Handling HTTP errors and ProblemDetail responses you chose a message for each. Now the front end has to react to them.

General HTTP meanings: 401 Unauthorized means the request lacks valid authentication credentials. 403 Forbidden means the server understood the request and refuses it; a 403 alone does not prove who you are.

This project's API contract then makes them simple: 401 means sign in again, and 403 means keep the session and show not-authorized. Check your own API's contract, since servers can vary.

At a venue, a guard asks for a ticket when you have none, and you can go and get one. If your ticket is fine but this room is staff only, getting another ticket will not help. The first is fixed by proving who you are; the second is not.

A status handler is a plain function: it branches on the status and calls the right function for each case.

```
function onSaveStatus(status, { showSaved, retryLater }) {
  if (status === 201) showSaved();
  else if (status === 503) retryLater();
}
```

Send people back where they were. On a 401, pass the current location, from React Router's `useLocation()`, along; after sign-in, the login page reads `location.state?.from` and navigates there:

```
go('/sign-in', { state: { from: location }, replace: true });
```

Note what clearing auth state means. Clearing the user from your app does not end the server's session: an `HttpOnly` cookie cannot be removed by JavaScript. Ending that session takes a logout request to the server.

Two different things can be called “signing out”. Client-side: forget the user in app state and go to the login page. Server-side: the server ends the session, which for an `HttpOnly` cookie takes a logout request, since scripts cannot touch that cookie. A Sign out button needs both.

A Sign out button that only clears the user in app state leaves the server session valid, and the cookie still goes out with every request until the server ends it. (Spring Security expects a CSRF token on a logout POST by default; the practice code leaves it out to keep the exercise small, and a real cookie-session app would send it.) The page below provides its own `handleStatus`, which reacts to a 401 or a 403 as in the last activity, so every request can call it.

## Recap

- In general, 401 means the request lacks valid authentication credentials, and 403 means the server understood and refuses.
- Under the project API contract, 401 means sign in again, and 403 means keep the session and show not-authorized.
- On a 401, clear client auth state and redirect to login, remembering the page to return to.
- Clearing client state is not the same as ending an `HttpOnly` cookie session, which needs a request to the server.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: the body of `handleStatus`.

Branch on the status value. Each branch calls one or two of the functions in the second parameter; the navigate call's second argument is an options object, so copy the shape from the reading.

function handleStatus(status, { clearAuth, navigate, showNotAllowed, location }) { // TODO: on 401, clear auth, then go to /login (remember from, replace) // TODO: on 403, show not-allowed and keep the session // TODO: leave every other status alone }

Where to act: the TODO lines in `loadOrders`, then the one in `signOut`.

A response has an `ok` flag and a `status`. The logout is a request of its own, so make it before you forget the user on screen.

// handleStatus(status, handlers) is provided by the page: it reacts to a 401 or a 403. async function loadOrders(fetch, handlers) { const res = await fetch('/api/orders'); // TODO: if the response is not ok, let handleStatus react // TODO: otherwise return the orders (the parsed JSON) return null; } async function signOut(fetch, { clearAuth, navigate }) { // TODO: POST /api/logout, then clear auth and go to /login }

Quick reference Close Cheat sheet Status handling and sign-out, with generic examples Command or syntaxWhat it doesExample `res.status`The response's status code`if (res.status === 404) …` `res.ok`True for a 2xx response`if (!res.ok) report(res.status);` `navigate(`path`, { state, replace })`Goes to a page, carrying state`go('/sign-in', { state: { from: location }, replace: true })` `useLocation()`The current location object`const location = useLocation();` `location.state?.from`Where the visitor was before the redirect`const back = location.state?.from ?? '/';` `fetch(url, { method: 'POST' })`Sends a request that changes state on the server`fetch('/api/notes', { method: 'POST' })`

## Sources

Official sources checked on 2 December 2026.

- MDN: 401 Unauthorized (meaning of 401)
- MDN: 403 Forbidden (meaning of 403)
- React Router: useNavigate (`state` and `replace` options)
- RFC 9110: HTTP Semantics (status code definitions)

## Static interaction alternatives

### predict

Question: an editor with a valid session opens an admin-only page and the API answers 403. What should the app do? Options: sign them out and send them to the login page; retry the request a few times until the server lets it through; show a blank page; keep them signed in and show a not-allowed message. Decide from what a 403 tells the app about the session.

### mcq

Question: which pair of reactions matches the project API contract? Options: on 401 clear client auth state and redirect to login, on 403 keep the session and show not-authorized; on 401 keep the session and show not-authorized, on 403 clear auth and redirect to login; on both clear auth and redirect to login; on 401 clear auth and redirect to login, on 403 do nothing. Decide using the contract in the reading.

### terminal

Practice editor holding handleStatus.js. handleStatus takes a status number and an object with clearAuth, navigate, showNotAllowed and location, and has three TODO comments with no code under them yet. The task is to react to a 401 by clearing auth and navigating to /login with the current location as from in the state and replace set, to react to a 403 by showing the not-allowed message without clearing auth or redirecting, and to do nothing for any other status such as 500. Use the status-handler shape in the reading; the check calls the function with stand-in callbacks that record each call.

### terminal

Practice editor holding requests.js. handleStatus is provided by the page and is not shown; it reacts to 401 and 403. loadOrders takes fetch and the handlers, fetches /api/orders, and has two TODO comments before a placeholder return of null. signOut takes fetch and an object with clearAuth and navigate, and has one TODO comment. The task is to pass a failed response's status to handleStatus, return the parsed orders for a good response, and make signOut ask the server to end the session with a POST before it clears auth and goes to /login. Use the status and sign-out ideas in the reading; the check runs both against a fake fetch and stand-in callbacks.
