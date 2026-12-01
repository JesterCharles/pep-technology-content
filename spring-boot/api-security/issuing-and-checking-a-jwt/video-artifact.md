---
title: "Spring Boot Tutorial 24: Stateless auth with JWT | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=MIx_s08vCrE
runtimeMinutes: 6.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - Sessions versus signed tokens, and why a token is hard to take back (0:00 to 0:45)
  - "Two security filter chains: HTTP Basic only on the token endpoint, and the OAuth 2.0 resource server with JWT for every other request (0:45 to 1:34)"
  - An RSA key pair, an encoder that signs and a decoder that checks; the token carries issuer, subject, issued-at, a 15-minute expiry and a roles claim (1:34 to 2:23)
  - "Decoding the three parts: the payload is readable Base64, so a JWT is signed, not encrypted (2:23 to 3:13)"
  - The bearer token in the Authorization header; 401 without a token, 403 without the role; mapping the roles claim to ROLE_ authorities because only scopes become authorities by default (3:13 to 4:00)
  - "Attacks: a changed payload fails the signature, random text is malformed, an expired token is rejected, with 60 seconds of allowed clock skew; short tokens and refresh tokens (4:00 to 5:30)"
gaps:
  - "o2: the key is a new RSA pair at every start, not a secret read from the environment"
  - "o3: the 401 for each bad token is not shown status by status; the rejections are named (invalid signature, malformed, expired)"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 24 of a free Spring Boot 4 course (Spring Security 7); 2 views when checked, a small new channel
  - The page signs with an HS256 secret key read from the environment; the video signs with RSA and generates the key at startup, so its tokens die on every restart (it says so at about 4:10)
  - Refresh tokens, deny lists and key rotation (4:44 to 5:30) go beyond this topic
  - Fit was judged from the description and the transcript shown on the YouTube watch page (the video has no chapter markers); the video was not watched end to end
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

Per its description and the transcript shown on its YouTube watch page:

- Sessions versus signed tokens, and why a token is hard to take back (0:00 to 0:45).
- Two security filter chains: HTTP Basic only on the token endpoint, and the OAuth 2.0 resource server with JWT for every other request (0:45 to 1:34).
- An RSA key pair, an encoder that signs and a decoder that checks; the token carries issuer, subject, issued-at, a 15-minute expiry and a roles claim (1:34 to 2:23).
- Decoding the three parts: the payload is readable Base64, so a JWT is signed, not encrypted (2:23 to 3:13).
- The bearer token in the Authorization header; 401 without a token, 403 without the role; mapping the roles claim to ROLE_ authorities because only scopes become authorities by default (3:13 to 4:00).
- Attacks: a changed payload fails the signature, random text is malformed, an expired token is rejected, with 60 seconds of allowed clock skew; short tokens and refresh tokens (4:00 to 5:30).

## Gaps against the objectives

- o2: the key is a new RSA pair at every start, not a secret read from the environment.
- o3: the 401 for each bad token is not shown status by status; the rejections are named (invalid signature, malformed, expired).

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 24 of a free Spring Boot 4 course (Spring Security 7); 2 views when checked, a small new channel.
- The page signs with an HS256 secret key read from the environment; the video signs with RSA and generates the key at startup, so its tokens die on every restart (it says so at about 4:10).
- Refresh tokens, deny lists and key rotation (4:44 to 5:30) go beyond this topic.
- Fit was judged from the description and the transcript shown on the YouTube watch page (the video has no chapter markers); the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot Tutorial 25: OAuth2 login and resource servers | Spring Boot & Microservices", https://www.youtube.com/watch?v=PrRbzDUSFO0: 7:48, 2026. The next episode: an authorization server issues the tokens instead; beyond this topic; captions not reviewed.

## Rejected

- Dan Vega, "Secure your REST APIs with Spring Security & Symmetric Key Encryption", https://www.youtube.com/watch?v=66DtzkhBlSA: 27:53 (1673 s) exceeds the 14-minute budget. Workbook pick (segment 15:25 to 22:25), published 2023.
- Dan Vega, "Spring Security JWT: How to secure your Spring Boot REST APIs with JSON Web Tokens", https://www.youtube.com/watch?v=KYNR5js2cXE: 43:06 exceeds the 14-minute budget.
