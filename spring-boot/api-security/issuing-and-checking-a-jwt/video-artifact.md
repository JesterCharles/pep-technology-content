---
title: "Spring Boot Tutorial 24: Stateless auth with JWT | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=MIx_s08vCrE
runtimeMinutes: 6.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - Sessions versus signed tokens, and why a token is hard to take back (0:00 to 0:50)
  - "Two security filter chains: HTTP Basic only on the token endpoint, and the OAuth 2.0 resource server with JWT for every other request (0:50 to 1:37)"
  - An RSA key pair, an encoder that signs and a decoder that checks; the token carries issuer, subject, issued-at, a 15-minute expiry and a roles claim (1:37 to 2:25)
  - "Decoding the three parts: the payload is readable Base64, so a JWT is signed, not encrypted (2:25 to 3:12)"
  - The bearer token in the Authorization header; 401 without a token, 403 without the role; mapping the roles claim to ROLE_ authorities because only scopes become authorities by default (3:12 to 4:07)
  - "Four ways a token fails: a changed payload fails the signature, random text is malformed, a token signed with the old key fails after a restart, and an expired token is rejected, with 60 seconds of allowed clock skew (4:07 to 4:39)"
  - "What JWTs cannot do: no real logout, so short access tokens with a refresh token, and a deny list and key rotation to block a stolen token (4:39 to 5:10)"
  - "Where the client keeps the token: secure storage on mobile, never logged, local storage readable by any script so one XSS bug leaks every token, and an HttpOnly session cookie as often the safer choice in a browser (5:10 to 5:36)"
gaps:
  - "o2: the video generates a new RSA pair at every start for the lesson and only says that production loads the key from a key store or a secret manager (1:37 to 1:59); reading a secret from the environment is not shown, though the closing task (5:59) suggests trying HMAC with one shared secret, the page's approach"
  - "o3: the 401 for each bad token is not shown status by status; the rejections are named (invalid signature, malformed, old key after a restart, expired)"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 24 of a free Spring Boot 4 course (Spring Security 7); 2 views when checked, a small new channel
  - "YouTube labels this video \"AI: Content was made with AI\" (seen 2026-12-01); the claims in the video were checked against its transcript and the Spring Security 7.1 resource-server reference and are accurate and current for Spring Boot 4.1 and Spring Security 7"
  - The page signs with an HS256 secret key read from the environment; the video signs with RSA and generates the key at startup, so its tokens die on every restart (it says so at about 4:21)
  - Refresh tokens, deny lists and key rotation (4:39 to 5:10, and the closing task at 5:59) go beyond this topic
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Spring Boot Tutorial 25: OAuth2 login and resource servers | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=PrRbzDUSFO0
    reason: "7:48, 2026. The next episode: an authorization server issues the tokens instead; beyond this topic; captions not reviewed"
rejected:
  - title: Secure your REST APIs with Spring Security & Symmetric Key Encryption (Dan Vega)
    url: https://www.youtube.com/watch?v=66DtzkhBlSA
    reason: 27:53 (1673 s) exceeds the 14-minute budget. Workbook pick (segment 15:25 to 22:25), published 2023
  - title: "Spring Security JWT: How to secure your Spring Boot REST APIs with JSON Web Tokens (Dan Vega)"
    url: https://www.youtube.com/watch?v=KYNR5js2cXE
    reason: 43:06 exceeds the 14-minute budget
---

# Video: Spring Boot Tutorial 24: Stateless auth with JWT | Spring Boot & Microservices

Shaaban Ebrahim, 6:48 (408 s), https://www.youtube.com/watch?v=MIx_s08vCrE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 6:48: 6.80 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Sessions versus signed tokens, and why a token is hard to take back (0:00 to 0:50).
- Two security filter chains: HTTP Basic only on the token endpoint, and the OAuth 2.0 resource server with JWT for every other request (0:50 to 1:37).
- An RSA key pair, an encoder that signs and a decoder that checks; the token carries issuer, subject, issued-at, a 15-minute expiry and a roles claim (1:37 to 2:25).
- Decoding the three parts: the payload is readable Base64, so a JWT is signed, not encrypted (2:25 to 3:12).
- The bearer token in the Authorization header; 401 without a token, 403 without the role; mapping the roles claim to ROLE_ authorities because only scopes become authorities by default (3:12 to 4:07).
- Four ways a token fails: a changed payload fails the signature, random text is malformed, a token signed with the old key fails after a restart, and an expired token is rejected, with 60 seconds of allowed clock skew (4:07 to 4:39).
- What JWTs cannot do: no real logout, so short access tokens with a refresh token, and a deny list and key rotation to block a stolen token (4:39 to 5:10).
- Where the client keeps the token: secure storage on mobile, never logged, local storage readable by any script so one XSS bug leaks every token, and an HttpOnly session cookie as often the safer choice in a browser (5:10 to 5:36).

## Gaps against the objectives

- o2: the video generates a new RSA pair at every start for the lesson and only says that production loads the key from a key store or a secret manager (1:37 to 1:59); reading a secret from the environment is not shown, though the closing task (5:59) suggests trying HMAC with one shared secret, the page's approach.
- o3: the 401 for each bad token is not shown status by status; the rejections are named (invalid signature, malformed, old key after a restart, expired).

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 24 of a free Spring Boot 4 course (Spring Security 7); 2 views when checked, a small new channel.
- YouTube labels this video "AI: Content was made with AI" (seen 2026-12-01); the claims in the video were checked against its transcript and the Spring Security 7.1 resource-server reference and are accurate and current for Spring Boot 4.1 and Spring Security 7.
- The page signs with an HS256 secret key read from the environment; the video signs with RSA and generates the key at startup, so its tokens die on every restart (it says so at about 4:21).
- Refresh tokens, deny lists and key rotation (4:39 to 5:10, and the closing task at 5:59) go beyond this topic.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot Tutorial 25: OAuth2 login and resource servers | Spring Boot & Microservices", https://www.youtube.com/watch?v=PrRbzDUSFO0: 7:48, 2026. The next episode: an authorization server issues the tokens instead; beyond this topic; captions not reviewed.

## Rejected

- Dan Vega, "Secure your REST APIs with Spring Security & Symmetric Key Encryption", https://www.youtube.com/watch?v=66DtzkhBlSA: 27:53 (1673 s) exceeds the 14-minute budget. Workbook pick (segment 15:25 to 22:25), published 2023.
- Dan Vega, "Spring Security JWT: How to secure your Spring Boot REST APIs with JSON Web Tokens", https://www.youtube.com/watch?v=KYNR5js2cXE: 43:06 exceeds the 14-minute budget.
