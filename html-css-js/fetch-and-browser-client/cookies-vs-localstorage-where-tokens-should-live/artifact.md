# Reading: cookies vs localStorage, where tokens should live

## Objectives

- Compare an HttpOnly cookie with localStorage for script access and exposure to cross-site scripting
- Explain what the Secure, HttpOnly and SameSite cookie attributes do

## Teaching

An attacker's script is running in your page through a cross-site scripting bug. Your login token, the string that proves who the user is, sits either in `localStorage` (a key-value store that page script uses) or in a cookie marked `HttpOnly`. Neither has been explained yet, so guess.

`localStorage` is readable by any script on the origin and is never sent automatically. A cookie is sent automatically with matching requests. `HttpOnly` hides it from script, `Secure` sends it over HTTPS only, and `SameSite` limits sending on cross-site requests. That limits cross-site request forgery (CSRF), where another site makes the browser send your API a request carrying the user's cookie.

OWASP, from the Spring Boot course's security risks topic, advises against keeping session identifiers in `localStorage`. An `HttpOnly` cookie is not a cure for XSS, though: injected script can still send requests as the user.

Each attribute answers one question. HttpOnly: can page script read it? Secure: can it travel over plain HTTP? SameSite: is it sent when another site starts the request? A strong session cookie usually sets all three.

You are building a browser client for your Spring Boot API, on one site you control. It handles real accounts, so a stolen long-lived token would be serious.

## Recap

Script on your origin can read `localStorage`, so XSS can copy a token kept there. `HttpOnly` hides a cookie from script, `Secure` keeps it off plain HTTP, and `SameSite` limits cross-site sending. Automatic sending brings CSRF risk, so protect against that too. No storage choice removes the need to prevent XSS.

## Cheat sheet

What can the injected script read?

- The `localStorage` token, but not the `HttpOnly` cookie: correct. All script on the origin can read `localStorage`. `HttpOnly` hides a cookie from script entirely, while the browser still sends it with requests.
- The cookie, but not `localStorage`: not correct. That is reversed.
- Both, because script can read anything in the browser: not correct. That is why `HttpOnly` exists: `document.cookie` does not show those cookies.
- Neither, because both are private to your site: not correct. They are private from other origins. Injected script runs as your origin.

Where to act: The Cookie attributes section.

Next step: Change one attribute at a time and rerun the same attack, so you can tie the result to that attribute.

Script reads a localStorage token, and can send it anywhere. HttpOnly hides a cookie from script, but injected script can still call the API with it. A cross-site POST carries a SameSite=None cookie but not a Strict one. Secure keeps a cookie off plain HTTP.

Where to act: The row about another site.

Next step: Look at the three questions on this page, and find the one that mentions who started the request.

- Keeps the cookie out of `document.cookie`: HttpOnly. Script cannot read it, but the browser still sends it.
- Sends the cookie only on HTTPS requests: Secure. It stops the cookie being sent where others can read the traffic.
- Limits sending when a request starts from another site: SameSite. This is the main browser-side defense against cross-site request forgery.
- Reduces what stolen-token XSS can get, but does not stop XSS itself: HttpOnly. Injected script can still act through your page, though it cannot copy the cookie.

Which design fits best?

- A token in `localStorage`, because the browser never attaches it to requests itself, so CSRF cannot use it: not correct. True about CSRF, but any injected script can copy it and use it elsewhere, and OWASP advises against it for sessions.
- A readable cookie with no attributes, because it is simple: not correct. This has both weaknesses: it can be stolen by script and sent cross-site.
- A token in a global JavaScript variable, because that is private: not correct. Any script on the page can read it too, and it is lost on reload.
- A session cookie with `HttpOnly`, `Secure` and `SameSite`, plus CSRF and XSS defenses: correct. Script cannot copy the session, and the attributes reduce cross-site use. XSS can still act as the user while it runs, so preventing it remains essential.

```
Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Lax; Path=/
```

## Sources

- OWASP: HTML5 Security Cheat Sheet, retrieved 2026-11-04
- OWASP: Session Management Cheat Sheet, retrieved 2026-11-04
- MDN: Set-Cookie, retrieved 2026-11-04
- WHATWG HTML: Web storage, retrieved 2026-11-04
- RFC 6265: HTTP State Management, retrieved 2026-11-04

Sources checked on 2026-11-04 and re-checked on 2026-11-30.

## Static interaction alternatives

### predict

### Static alternative

What can the injected script read?

- The `localStorage` token, but not the `HttpOnly` cookie: correct. All script on the origin can read `localStorage`. `HttpOnly` hides a cookie from script entirely, while the browser still sends it with requests.
- The cookie, but not `localStorage`: not correct. That is reversed.
- Both, because script can read anything in the browser: not correct. That is why `HttpOnly` exists: `document.cookie` does not show those cookies.
- Neither, because both are private to your site: not correct. They are private from other origins. Injected script runs as your origin.

### explore

### Static alternative

Script reads a localStorage token, and can send it anywhere. HttpOnly hides a cookie from script, but injected script can still call the API with it. A cross-site POST carries a SameSite=None cookie but not a Strict one. Secure keeps a cookie off plain HTTP.

### explore

### Static alternative

- Keeps the cookie out of `document.cookie`: HttpOnly. Script cannot read it, but the browser still sends it.
- Sends the cookie only on HTTPS requests: Secure. It stops the cookie being sent where others can read the traffic.
- Limits sending when a request starts from another site: SameSite. This is the main browser-side defense against cross-site request forgery.
- Reduces what stolen-token XSS can get, but does not stop XSS itself: HttpOnly. Injected script can still act through your page, though it cannot copy the cookie.

### mcq

### Static alternative

Which design fits best?

- A token in `localStorage`, because the browser never attaches it to requests itself, so CSRF cannot use it: not correct. True about CSRF, but any injected script can copy it and use it elsewhere, and OWASP advises against it for sessions.
- A readable cookie with no attributes, because it is simple: not correct. This has both weaknesses: it can be stolen by script and sent cross-site.
- A token in a global JavaScript variable, because that is private: not correct. Any script on the page can read it too, and it is lost on reload.
- A session cookie with `HttpOnly`, `Secure` and `SameSite`, plus CSRF and XSS defenses: correct. Script cannot copy the session, and the attributes reduce cross-site use. XSS can still act as the user while it runs, so preventing it remains essential.
