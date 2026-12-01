---
title: Microservice Timeouts | System Design
channel: Irtiza Hafiz
url: https://www.youtube.com/watch?v=hLkKcwS72LI
runtimeMinutes: 7.43
embeddable: true
checkedAt: 2026-12-01
covers:
  - Why service A must not wait indefinitely on an unresponsive service B, and a timeout as the bound on that wait (0:00 to 0:59)
  - What to do after a timeout; never assume the call succeeded, return a default response, or retry (0:59 to 2:13)
  - Retry rules; idempotent operations, exponential backoff, a capped retry count, and how unbounded retries multiply load (2:13 to 5:11)
  - Why timeouts should be short in a chain of services, and the summary; always set a timeout on a call to another service and keep it short (5:11 to 7:26)
gaps:
  - "o1: forwarding a bearer token in the Authorization header is not covered"
  - "o2: no client code; neither HTTPX nor Spring's RestClient appears, connect and read timeouts are not separated, and client defaults are not discussed"
  - "o3: turning a failed or timed-out call into a 502, 503 or 504 response is not covered; the video says only to fail loudly or return a default"
cautions:
  - Irtiza Hafiz, published 2021-03-18; a third-party whiteboard explainer, not an official source
  - "Version-neutral and conceptual: about half of it (0:59 to 5:11) is about retries and backoff, which this topic's page does not teach"
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript panel (YouTube's automatic caption track); the video was not watched end to end
alternates: []
rejected:
  - title: "Spring Boot RestClient: Timeouts and Status Handlers | Spring Web MVC Unit 25 (Learn Programming With Vivek)"
    url: https://www.youtube.com/watch?v=u0Dou-nNP_I
    reason: 6:06 (366 s), 2026. YouTube labels it Made with AI (sounds or visuals altered or fully generated), and its Spring Boot configuration-key claims were not checked against Spring's documentation. It also sets timeouts through those keys rather than the request factory the page teaches, and builds on that course's earlier units
  - title: Spring Boot Rest Client - How to change the underlying HTTP Client (Dan Vega)
    url: https://www.youtube.com/watch?v=9M0NggD6Mbw
    reason: Workbook candidate (segment 9:58 to 14:45). The whole video runs 15:27 (927 s), 27 seconds over the 15-minute budget that T17 applies to the full runtime
  - title: RestClient in Spring Boot 3 - Builder, Timeout, Interceptor, RequestFactory (Linh Vu)
    url: https://www.youtube.com/watch?v=iNWVlF8o0A4
    reason: 24:18 exceeds the 15-minute budget
---

# Video: Microservice Timeouts

Irtiza Hafiz, 7:26 (446 s), https://www.youtube.com/watch?v=hLkKcwS72LI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 7:26: 7.43 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its transcript:

- Why service A must not wait indefinitely on an unresponsive service B, and a timeout as the bound on that wait (0:00 to 0:59).
- What to do after a timeout: never assume the call succeeded, return a default response, or retry (0:59 to 2:13).
- Retry rules: idempotent operations, exponential backoff, a capped retry count, and how unbounded retries multiply load (2:13 to 5:11).
- Why timeouts should be short in a chain of services, and the summary: always set a timeout on a call to another service and keep it short (5:11 to 7:26).

This supports the reasoning behind objectives o2 and o3.

## Gaps against the objectives

- o1: forwarding a bearer token in the `Authorization` header is not covered.
- o2: no client code; neither HTTPX nor Spring's `RestClient` appears, connect and read timeouts are not separated, and client defaults are not discussed.
- o3: turning a failed or timed-out call into a 502, 503 or 504 response is not covered; the video says only to fail loudly or return a default.

## Cautions

- Irtiza Hafiz, published 2021-03-18; a third-party whiteboard explainer, not an official source.
- Version-neutral and conceptual: about half of it (0:59 to 5:11) is about retries and backoff, which this topic's page does not teach.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript panel (YouTube's automatic caption track); the video was not watched end to end.

## Alternates

- None recorded.

## Rejected

- Learn Programming With Vivek, "Spring Boot RestClient: Timeouts and Status Handlers | Spring Web MVC Unit 25", https://www.youtube.com/watch?v=u0Dou-nNP_I: 6:06 (366 s), 2026. YouTube labels it Made with AI (sounds or visuals altered or fully generated), and its Spring Boot configuration-key claims were not checked against Spring's documentation. It also sets timeouts through those keys rather than the request factory the page teaches, and builds on that course's earlier units.

- Dan Vega, "Spring Boot Rest Client - How to change the underlying HTTP Client", https://www.youtube.com/watch?v=9M0NggD6Mbw: workbook candidate (segment 9:58 to 14:45). The whole video runs 15:27 (927 s), 27 seconds over the 15-minute budget that T17 applies to the full runtime.
- Linh Vu, "RestClient in Spring Boot 3 - Builder, Timeout, Interceptor, RequestFactory", https://www.youtube.com/watch?v=iNWVlF8o0A4: 24:18 exceeds the 15-minute budget.
