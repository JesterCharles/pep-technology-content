# Reading: session cookies vs JWTs, trade-offs

## Objectives

- Compare server-side sessions identified by a cookie with self-contained JWTs on state, revocation, scaling and size
- Explain why a browser sends cookies automatically and what that means for CSRF, and why a bearer token in a header is not sent automatically
- Choose sessions or JWTs for a described client and API and justify the choice

## Teaching

Comparing sessions and tokens is new here, so guess; the next activity explains.

An admin discovers a stolen account and wants it logged out now. API A uses server-side sessions. API B uses self-contained JWTs that are valid for 24 hours, with no extra checks.

| Topic | Session cookie | JWT |
| --- | --- | --- |
| State | On the server | In the token |
| Revocation | Delete the session | Hard without extra state |
| Scaling | Shared session store | Any instance can verify |
| Size | Small id | Larger, on every request |

A session is an opaque id in a cookie, with the data on the server. A JWT (JSON Web Token) carries signed claims, named facts about the user such as their id and roles, so any service holding the key can verify it with no lookup. Neither is always better.

A browser sends cookies automatically with requests to the matching site. So another site can make a logged-in browser send a request: CSRF (cross-site request forgery). Defenses include CSRF tokens and the SameSite cookie attribute.

A bearer token (whoever presents it is trusted) travels in the Authorization header, one of the request headers from How a request travels. Your code attaches it, which removes this CSRF path, but a token that page scripts can read is exposed to XSS (cross-site scripting: injected script running in your page).

Choose by client: first-party browser apps often suit sessions in HttpOnly cookies, which scripts cannot read; separate API clients and mobile apps often suit bearer tokens.

You are building a public mobile app talking to several independent backend services. Losing access within a few minutes of a ban is acceptable.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- Sessions keep state on the server and revoke easily; JWTs carry signed claims and verify with a key.
- Browsers send cookies automatically, which is why CSRF matters; bearer headers are added by code.
- Choose based on the client and how you need to revoke.

## Cheat sheet

A cloakroom gives you a numbered ticket, and staff keep your coat. A theatre gives you a printed pass showing your seat and date, which any usher can read. If your coat is lost, the cloakroom knows right away, but a printed pass cannot easily be cancelled once it is in your pocket.

The cloakroom ticket is like a session, and the printed pass is like a token.

Where to act: Use the table in the teaching panel.

Next step: Ask where the state lives in each case.

Where to act: Change the credential control, and read the result.

Next step: Which transport does the browser add automatically, and which does your code add?

Printed alternative: Cookie with SameSite=None; Secure: the cross-site request carries it. Cookie with SameSite=Strict: it is not sent cross-site. Bearer header: the browser does not attach it, and your code must.

- Cookie flags: `HttpOnly`, `Secure`, `SameSite`.
- Keep JWTs short-lived, and never put secrets in claims.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html
- https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html
- https://www.rfc-editor.org/rfc/rfc7519.html
- https://www.rfc-editor.org/rfc/rfc6750.html
- https://www.rfc-editor.org/rfc/rfc6265.html
- https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** Newer is not the point. A valid signed token keeps working until it expires unless you add a server check.
- **B. Correct answer:** Right. With sessions, the server holds the state, so it can revoke it.
- **C. Not this one:** A plain JWT check verifies signature and expiry. It holds no revocation information by itself.
- **D. Not this one:** Server-side session deletion works regardless of the client.

### drag

**Answer and reason for each row**

- **Can be revoked at once by deleting server data: Session cookie.** The server holds the state, so it can remove it.
- **Any instance can verify it with only the key: JWT.** The signature proves it, with no session lookup.
- **Needs a shared store when many instances serve users: Session cookie.** Every instance must find the session data.
- **Grows larger as you add more claims: JWT.** Claims travel in the token on every request.

### explore

**Printed alternative:** Cookie with SameSite=None; Secure: the cross-site request carries it. Cookie with SameSite=Strict: it is not sent cross-site. Bearer header: the browser does not attach it, and your code must.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** Other services could not see those sessions.
- **B. Not this one:** A stolen token would then work forever.
- **C. Correct answer:** Right. This client and topology match that design, and the trade-off on revocation is handled.
- **D. Not this one:** That spreads the password to every service.
