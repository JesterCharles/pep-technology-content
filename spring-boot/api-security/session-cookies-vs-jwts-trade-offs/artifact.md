# Reading: session cookies vs JWTs, trade-offs

## Objectives

- Compare server-side sessions identified by a cookie with self-contained JWTs on state, revocation, scaling and size
- Explain why a browser sends cookies automatically and what that means for CSRF, and why a bearer token in a header is not sent automatically
- Choose sessions or JWTs for a described client and API and justify the choice

## Teaching

Sessions and JWTs differ on four properties:

| Property | Session cookie | JWT |
| --- | --- | --- |
| State | On the server | In the token |
| Revocation | Delete the session | Hard without extra state |
| Scaling | Shared session store | Any instance can verify |
| Size | Small id | Larger, on every request |

A session is an opaque id in a cookie, with the data on the server. A JWT (JSON Web Token) carries signed claims, named facts about the user such as their id and roles, so any service holding the key can verify it with no lookup. Neither is always better.

Think of a cloakroom and a theatre. The cloakroom gives you a numbered ticket and staff keep your coat, so a lost coat is known at once. The theatre gives you a printed pass showing your seat and date, which any usher can read but nobody can easily cancel once it is in your pocket. The ticket is the session and the pass is the token.

A browser sends cookies automatically with requests to the matching site. So another site can make a logged-in browser send a request: CSRF (cross-site request forgery). Defenses include CSRF tokens and the `SameSite` cookie attribute: `SameSite=Strict` makes the browser leave the cookie off requests that another site starts, and `SameSite=None` (which needs `Secure`) allows them.

A bearer token (whoever presents it is trusted) travels in the `Authorization` header, one of the request headers from How a request travels. Your code attaches it, which removes this CSRF path, but a token that page scripts can read is exposed to XSS (cross-site scripting: injected script running in your page).

Choose by client: first-party browser apps often suit sessions in `HttpOnly` cookies, which scripts cannot read; separate API clients and mobile apps often suit bearer tokens.

Many independent services each have to decide on their own whether a caller is allowed in. Whatever credential you pick, every service must be able to check it, and the time between a ban and the credential stopping working matters.

## Recap

- Sessions keep state on the server and revoke easily; JWTs carry signed claims and verify with a key.
- Browsers send cookies automatically, which is why CSRF matters; a bearer header is added by your code.
- Choose by the client and by how soon access must end.

The Quick reference keeps the cookie flags handy.

## Cheat sheet

Use the table in the reading. Ask where the state lives in each case.

Change the credential choice, and read the result. Which transport does the browser add automatically, and which does your code add?

Several independent services must each accept the credential, and a short delay before a ban bites is fine. What can every service check on its own without sharing a store, and what limits how long a banned user keeps access?

Quick reference Close Cheat sheet Cookie flags and token terms from this topic TermWhat it does `HttpOnly`Page scripts cannot read the cookie `Secure`The browser sends the cookie only over HTTPS `SameSite`Controls whether the cookie goes on requests that another site starts Bearer tokenA credential your code puts in the `Authorization` header CSRFAnother site makes a logged-in browser send a request XSSInjected script runs in your page and can read what scripts can read JWT lifetimeKeep it short, and never put secrets in claims

## Sources

Checked against these live sources on 2026-11-30.

- Spring Security reference: Session management
- Spring Security reference: Cross Site Request Forgery
- RFC 7519: JSON Web Token
- RFC 6750: Bearer token usage
- RFC 6265: HTTP state management (cookies)
- OWASP Session Management Cheat Sheet
- OWASP JSON Web Token Cheat Sheet

## Static interaction alternatives

### predict

Question: an admin finds a stolen account and wants it logged out now. API A uses server-side sessions. API B uses self-contained JWTs valid for 24 hours, with no extra checks. Which can cut off that user's access immediately? Options: API B, because JWTs are newer; API A, because deleting the server session ends access at once; both equally, because the server checks every single request either way; neither, because logout is a client action. Answer: API A. With sessions the server holds the state, so it can delete it. A plain JWT keeps working until it expires, and logout in the browser does not change what the server accepts.

### mcq

Question: a public mobile app calls several independent backend services, and losing access within a few minutes of a ban is acceptable. Which credential fits? Options: server sessions kept in one service's memory and shared by copying them around; long-lived JWTs that never expire; short-lived JWTs; passwords sent on every request. Answer: short-lived JWTs. Every service can verify them with only the key, and a ban takes effect when the token expires.
