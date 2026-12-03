# Reading: cookies vs localStorage, where tokens should live

## Objectives

- Compare an HttpOnly cookie with localStorage for script access and exposure to cross-site scripting
- Explain what the Secure, HttpOnly and SameSite cookie attributes do

## Teaching

`localStorage` is readable by any script on the origin and is never sent automatically. A cookie is sent automatically with matching requests. `HttpOnly` hides it from script, `Secure` sends it over HTTPS only, and `SameSite` limits sending on cross-site requests. That limits cross-site request forgery (CSRF), where another site makes the browser send your API a request carrying the user's cookie.

OWASP, from the Spring Boot course's security risks topic, advises against keeping session identifiers in `localStorage`. An `HttpOnly` cookie is not a cure for XSS, though: injected script can still send requests as the user.

Each attribute answers one question. HttpOnly: can page script read it? Secure: can it travel over plain HTTP? SameSite: is it sent when another site starts the request? A strong session cookie usually sets all three.

You are building a browser client for your Spring Boot API, on one site you control. It handles real accounts, so a stolen long-lived token would be serious.

## Recap

- Script on your origin can read `localStorage`, so XSS can copy a token kept there.
- `HttpOnly` hides a cookie from script, `Secure` keeps it off plain HTTP, and `SameSite` limits cross-site sending.
- Automatic sending brings CSRF risk, so protect against that too. No storage choice removes the need to prevent XSS.

The Quick reference keeps this syntax handy.

## Cheat sheet

The Cookie attributes section.

Change one attribute at a time and rerun the same attack, so you can tie the result to that attribute.

Script reads a localStorage token, and can send it anywhere. HttpOnly hides a cookie from script, but injected script can still call the API with it. A cross-site POST carries a SameSite=None cookie but not a Strict one. Secure keeps a cookie off plain HTTP.

The row about another site.

Look at the three questions on this page, and find the one that mentions who started the request.

- Keeps the cookie out of `document.cookie`: HttpOnly. Script cannot read it, but the browser still sends it.
- Sends the cookie only on HTTPS requests: Secure. It stops the cookie being sent where others can read the traffic.
- Limits sending when a request starts from another site: SameSite. This is the main browser-side defense against cross-site request forgery.
- Reduces what stolen-token XSS can get, but does not stop XSS itself: HttpOnly. Injected script can still act through your page, though it cannot copy the cookie.

The option that names all three attributes.

Ask what script can copy and what the browser sends by itself, then pick the design that limits both.

A session cookie with HttpOnly, Secure and SameSite, plus CSRF and XSS defenses, is the best fit: script cannot copy the session and the attributes reduce cross-site use. XSS can still act as the user while it runs, so preventing it remains essential.

Quick reference Close Cheat sheet Cookie attributes from this topic, with a generic example SyntaxWhat it doesExample `HttpOnly`Script cannot read the cookie`Set-Cookie: sid=1; HttpOnly` `Secure`Sent over HTTPS only`Set-Cookie: sid=1; Secure` `SameSite=Lax`Limits sending on cross-site requests`Set-Cookie: sid=1; SameSite=Lax`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- OWASP: HTML5 Security Cheat Sheet
- OWASP: Session Management Cheat Sheet
- MDN: Set-Cookie
- WHATWG HTML: Web storage
- RFC 6265: HTTP State Management

## Static interaction alternatives

### predict

Question: injected script runs in your page; the token is in localStorage or in an HttpOnly cookie. What can the script read? Options: the localStorage token but not the cookie; the cookie but not localStorage; both; neither. Answer: the localStorage token, but not the HttpOnly cookie. All script on the origin can read localStorage, while HttpOnly hides a cookie from script.

### explore

Script reads a localStorage token, and can send it anywhere. HttpOnly hides a cookie from script, but injected script can still call the API with it. A cross-site POST carries a SameSite=None cookie but not a Strict one. Secure keeps a cookie off plain HTTP.

### explore

- Keeps the cookie out of `document.cookie`: HttpOnly. Script cannot read it, but the browser still sends it.
- Sends the cookie only on HTTPS requests: Secure. It stops the cookie being sent where others can read the traffic.
- Limits sending when a request starts from another site: SameSite. This is the main browser-side defense against cross-site request forgery.
- Reduces what stolen-token XSS can get, but does not stop XSS itself: HttpOnly. Injected script can still act through your page, though it cannot copy the cookie.

### mcq

A session cookie with HttpOnly, Secure and SameSite, plus CSRF and XSS defenses, is the best fit: script cannot copy the session and the attributes reduce cross-site use. XSS can still act as the user while it runs, so preventing it remains essential.
