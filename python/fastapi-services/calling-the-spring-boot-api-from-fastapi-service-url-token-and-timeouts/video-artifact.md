---
title: HTTPX Tutorial - A next-generation HTTP client for Python
channel: Patrick Loeber
url: https://www.youtube.com/watch?v=qAh5dDODJ5k
runtimeMinutes: 11.0
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Installing httpx and its features: an API close to requests, sync and async clients, HTTP/2, timeouts and calling WSGI or ASGI apps in tests (0:47 to 2:25)"
  - "Requests with httpx: query parameters, headers, JSON bodies, authentication, and a timeout, which defaults to 5 seconds (2:25 to 3:55)"
  - "httpx.Client used in a with block: connection pooling and headers shared across requests (3:55 to 5:27)"
  - "httpx.AsyncClient with async with and await (5:27 to 6:20)"
  - "Testing a Flask app and a FastAPI app through httpx without starting a server (6:20 to 7:33)"
  - Speed comparisons of requests, Client and AsyncClient (7:33 to 11:01)
gaps:
  - "o1: calling a service with httpx and shared headers is covered; reading the base URL and bearer token from settings is not"
  - "o2: setting a timeout is covered; turning a timeout, connection error or non-2xx response into your own error response is not"
  - "o3: testing with httpx.MockTransport is not covered; its app-testing section uses an older shortcut (see cautions)"
cautions:
  - "Published 2022-07-28, about httpx 0.23. httpx deprecated the app= argument used at 6:20 to 7:33 in 0.27 and removed it in 0.28, so the course's httpx 0.28.1 does not accept it; pass the app through a transport (httpx.WSGITransport or httpx.ASGITransport) instead"
  - "The speed tests call a public API many times; you do not need to repeat them"
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: How to get better web requests in Python with httpx (InfoWorld)
    url: https://www.youtube.com/watch?v=qdGwkbaiqKA
    reason: "4:04 (244 s). An httpx overview from a technology publisher, per its chapters (o1); published 2024; captions not reviewed"
  - title: How to work with Environment variables and Configuration Files in FastAPI (ProgrammingKnowledge)
    url: https://www.youtube.com/watch?v=TI1jU2YbIPA
    reason: "5:40 (340 s). FastAPI settings from environment variables and a .env file, per its chapters (o1); captions not reviewed"
rejected:
  - title: HTTPX is the ASYNC Requests I was Looking For (John Watson Rooney)
    url: https://www.youtube.com/watch?v=2FNcJKCfrzI
    reason: "7:22 (442 s). Sync and async requests and sessions, which the pick already covers, plus event hooks, per its chapters; nothing on settings, error mapping or MockTransport; published 2022-01-09, before httpx 0.23; captions not reviewed"
---

# Video: HTTPX Tutorial - A next-generation HTTP client for Python

Patrick Loeber, 11:01 (661 s), https://www.youtube.com/watch?v=qAh5dDODJ5k.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the video introduces httpx, the HTTP client the course uses:

- httpx's API is close to requests, with sync and async clients, HTTP/2 and timeouts (0:47).
- Requests with query parameters, headers, JSON bodies and authentication, and a timeout, which defaults to 5 seconds (2:25).
- `httpx.Client` in a `with` block reuses connections and shares headers across requests (3:55).
- `httpx.AsyncClient` with `async with` and `await` (5:27).
- Testing a Flask app and a FastAPI app through httpx without starting a server (6:20). This uses an `app=` argument that httpx 0.28 removed; current httpx passes the app through `httpx.WSGITransport` or `httpx.ASGITransport`. For this topic's tests, use `httpx.MockTransport` as the course page does.
- Speed comparisons of requests, `Client` and `AsyncClient` (7:33).

It matches parts of objectives o1 and o2.

## Gaps against the objectives

- o1: calling a service and sharing headers are covered; reading the base URL and token from settings is not.
- o2: setting a timeout is covered; turning upstream failures into your own error response is not.
- o3: testing with `httpx.MockTransport` is not covered.

## Alternates

- InfoWorld, "How to get better web requests in Python with httpx", https://www.youtube.com/watch?v=qdGwkbaiqKA, 4:04 (244 s). It is a short httpx overview (o1).
- ProgrammingKnowledge, "How to work with Environment variables and Configuration Files in FastAPI", https://www.youtube.com/watch?v=TI1jU2YbIPA, 5:40 (340 s). It reads settings from environment variables (o1).

The 2026-12-01 searches for httpx timeout errors (o2) and `httpx.MockTransport` testing (o3) found no video that covers either objective per its chapters; the httpx candidates considered in that pass are the InfoWorld alternate above and the John Watson Rooney video under Rejected.

## Rejected

- John Watson Rooney, "HTTPX is the ASYNC Requests I was Looking For", https://www.youtube.com/watch?v=2FNcJKCfrzI: 7:22, but it repeats the requests and sessions the pick covers and shows nothing on settings, errors or MockTransport.
