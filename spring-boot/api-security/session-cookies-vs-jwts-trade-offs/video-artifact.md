---
title: "Session Vs JWT: The Differences You May Not Know!"
channel: ByteByteGo
url: https://www.youtube.com/watch?v=fyTxwIa-1U0
runtimeMinutes: 6.98
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Session authentication: the server stores session data, and the browser sends the session id cookie on each request; revoking is a server-side delete; many servers need a shared session store (0:19 to 1:23)"
  - "The JWT flow: the server signs a token, the client sends it in a request header, and the server keeps no session state (1:23 to 2:40)"
  - HMAC versus RSA and ECDSA signing (2:40 to 3:27)
  - A stolen token stays valid until it expires; short-lived access tokens with refresh tokens (3:27 to 5:33)
  - When sessions fit (instant revocation, an existing central store) and when JWTs fit (stateless scaling, sharing with other services) (5:33 to 6:23)
gaps:
  - "o1: token size is not compared"
  - "o2: CSRF is not mentioned; the video says the browser sends the session cookie automatically (0:45) but not why that matters, and it does not contrast this with a header the client code must add"
  - "o3: the choice is framed by architecture (revocation, scaling, microservices), not by client type as the page frames it"
cautions:
  - ByteByteGo, published 2024-07-23; animated system-design explainer with no code and no Spring
  - The video says the client usually stores the JWT in local storage or a cookie (about 2:00) without the XSS risk of storage that page scripts can read, and without saying that a JWT kept in a cookie is sent automatically like a session cookie and so needs CSRF protection again; only a token the client code adds to the Authorization header avoids that. The page covers the XSS risk and HttpOnly cookies
  - Signing algorithms and refresh tokens (2:40 to 5:33) go beyond this topic; the page does not test them
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Spring Boot Tutorial 26: CORS, CSRF and security best practices | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=SlQmRDSFUww
    reason: "6:48 (408 s), 2026. For o2, watch 0:18 to 2:26: a hidden form on another site rides the session cookie and a CSRF token stops it; 1:58 to 2:26 explains that CSRF follows credentials the browser sends automatically (session cookies and HTTP Basic), while another page cannot add a bearer token to a header. Labelled \"AI: Content was made with AI\" on YouTube; the 0:18 to 2:26 claims were checked against its transcript and the Spring Security 7.1 CSRF reference. The rest covers CORS, security headers and a checklist"
rejected: []
---

# Video: Session Vs JWT: The Differences You May Not Know!

ByteByteGo, 6:59 (419 s), https://www.youtube.com/watch?v=fyTxwIa-1U0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:19 to 6:23 of the 6:59 video: 6.07 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Session authentication: the server stores session data, and the browser sends the session id cookie on each request; revoking is a server-side delete; many servers need a shared session store (0:19 to 1:23).
- The JWT flow: the server signs a token, the client sends it in a request header, and the server keeps no session state (1:23 to 2:40).
- HMAC versus RSA and ECDSA signing (2:40 to 3:27).
- A stolen token stays valid until it expires; short-lived access tokens with refresh tokens (3:27 to 5:33).
- When sessions fit (instant revocation, an existing central store) and when JWTs fit (stateless scaling, sharing with other services) (5:33 to 6:23).

## Gaps against the objectives

- o1: token size is not compared.
- o2: CSRF is not mentioned; the video says the browser sends the session cookie automatically (0:45) but not why that matters, and it does not contrast this with a header the client code must add.
- o3: the choice is framed by architecture (revocation, scaling, microservices), not by client type as the page frames it.

## Cautions

- ByteByteGo, published 2024-07-23; animated system-design explainer with no code and no Spring.
- The video says the client usually stores the JWT in local storage or a cookie (about 2:00) without the XSS risk of storage that page scripts can read, and without saying that a JWT kept in a cookie is sent automatically like a session cookie and so needs CSRF protection again; only a token the client code adds to the Authorization header avoids that. The page covers the XSS risk and HttpOnly cookies.
- Signing algorithms and refresh tokens (2:40 to 5:33) go beyond this topic; the page does not test them.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot Tutorial 26: CORS, CSRF and security best practices | Spring Boot & Microservices", https://www.youtube.com/watch?v=SlQmRDSFUww: 6:48 (408 s), 2026. For o2, watch 0:18 to 2:26: a hidden form on another site rides the session cookie and a CSRF token stops it; 1:58 to 2:26 explains that CSRF follows credentials the browser sends automatically (session cookies and HTTP Basic), while another page cannot add a bearer token to a header. Labelled "AI: Content was made with AI" on YouTube; the 0:18 to 2:26 claims were checked against its transcript and the Spring Security 7.1 CSRF reference. The rest covers CORS, security headers and a checklist.

## Rejected

- None recorded.
