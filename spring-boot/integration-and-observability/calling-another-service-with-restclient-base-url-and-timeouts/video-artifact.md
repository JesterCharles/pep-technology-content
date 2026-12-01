---
title: "Spring Boot RestClient: Timeouts and Status Handlers | Spring Web MVC Unit 25"
channel: Learn Programming With Vivek
url: https://www.youtube.com/watch?v=u0Dou-nNP_I
runtimeMinutes: 6.1
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Boot's RestClient support gives a RestClient.Builder bean, not a RestClient bean: you build the client (0:00 to 1:08)"
  - A call that reads a list into records (1:08 to 1:43)
  - A 404 now throws, with the other server's body in the message; exchange returns the status instead; on-status and a default status handler, and 5xx also throws; clone the injected builder before customising it (1:43 to 2:33)
  - Connect and read timeouts as Spring Boot 4.1 properties spelled spring.http.clients (plural); a read timeout cancels a slow call; the old singular key changes nothing (2:33 to 3:36)
  - "What Boot's builder adds over RestClient.create: following redirects and observations (3:36 to 4:23)"
  - "When the other service fails inside your own request: an unhandled 4xx or 5xx becomes your own 500 (4:23 to 4:59)"
  - "Your turn: a one-second read timeout that does not fire until one key is fixed, then a four-line recap (4:59 to 6:06)"
gaps:
  - "o1: the base URL is not shown being read from configuration"
  - "o2: turning the failure into a clear error from your own API is shown only as the problem (an unhandled 500), not the fix"
  - "o3: MockRestServiceServer is not covered; the video calls a local stub server instead"
cautions:
  - Learn Programming With Vivek, published 2026-10-28, unit 25 of a Spring Web MVC series; 21 views when checked, a small new channel
  - "YouTube labels this video 'AI: Content was made with AI'. Its claims about Boot's RestClient.Builder bean, 4xx and 5xx errors, exchange, status handlers and the plural spring.http.clients timeout keys were checked against the Spring Boot 4.1 and Spring Framework 7 references and match"
  - It continues the series' own TiffinBox project and refers back to its Core Java II course; viewers who did not follow that series can skip those references and skim the raw HTTP request details at 1:20 to 1:43 (an HTTP/2 upgrade offer, accept-encoding values, no Accept header)
  - At 2:14 to 2:33 it sets a default status handler on a clone of the injected builder because it builds more than one client from it; each injection point already gets its own RestClient.Builder, so cloning matters only when one class builds several clients from the same builder
  - Redirects, observations and the Prometheus endpoint (3:36 to 4:23) go beyond this topic
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: RestClient and HTTP interface clients in Spring Boot 4 (Spring Universe)
    url: https://www.youtube.com/watch?v=rtlM9kZ5YDU
    reason: 4:06, 2026. RestClient from Boot's builder and passing a 404 along, then HTTP interface clients; no timeouts; small channel; captions not reviewed
  - title: "Spring Boot Tutorial 35: Service-to-service calls: RestClient and HTTP interfaces (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=0umr4qEkf8A
    reason: 5:57, 2026. Small channel; captions not reviewed
rejected:
  - title: Spring Boot RestClient Error Handling (Dan Vega)
    url: https://www.youtube.com/watch?v=MuYzEZk6-zI
    reason: 17:24 (1044 s) exceeds the 13-minute budget. Workbook pick (segment 2:45 to 10:30)
  - title: Spring Boot RestClient.Builder Explained (Builder Pattern) (Dan Vega)
    url: https://www.youtube.com/watch?v=aocKQ2-U3wU
    reason: 13:41 exceeds the 13-minute budget
  - title: "New in Spring Framework 6.1: RestClient (Maciej Walkowiak)"
    url: https://www.youtube.com/watch?v=Kv6JEn5HL-M
    reason: 13:16 exceeds the 13-minute budget
  - title: How to configure RestClient timeout in Spring Boot 4? (Peter Schneider)
    url: https://www.youtube.com/watch?v=SG8hG3oa5EY
    reason: 3:20, 2026. A reading of a Stack Overflow answer, not a lesson
---

# Video: Spring Boot RestClient: Timeouts and Status Handlers | Spring Web MVC Unit 25

Learn Programming With Vivek, 6:06 (366 s), https://www.youtube.com/watch?v=u0Dou-nNP_I.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 6:06: 6.10 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Boot's RestClient support gives a RestClient.Builder bean, not a RestClient bean: you build the client (0:00 to 1:08).
- A call that reads a list into records (1:08 to 1:43).
- A 404 now throws, with the other server's body in the message; exchange returns the status instead; on-status and a default status handler, and 5xx also throws; clone the injected builder before customising it (1:43 to 2:33).
- Connect and read timeouts as Spring Boot 4.1 properties spelled spring.http.clients (plural); a read timeout cancels a slow call; the old singular key changes nothing (2:33 to 3:36).
- What Boot's builder adds over RestClient.create: following redirects and observations (3:36 to 4:23).
- When the other service fails inside your own request: an unhandled 4xx or 5xx becomes your own 500 (4:23 to 4:59).
- Your turn: a one-second read timeout that does not fire until one key is fixed, then a four-line recap (4:59 to 6:06).

## Gaps against the objectives

- o1: the base URL is not shown being read from configuration.
- o2: turning the failure into a clear error from your own API is shown only as the problem (an unhandled 500), not the fix.
- o3: MockRestServiceServer is not covered; the video calls a local stub server instead.

## Cautions

- Learn Programming With Vivek, published 2026-10-28, unit 25 of a Spring Web MVC series; 21 views when checked, a small new channel.
- YouTube labels this video 'AI: Content was made with AI'. Its claims about Boot's RestClient.Builder bean, 4xx and 5xx errors, exchange, status handlers and the plural spring.http.clients timeout keys were checked against the Spring Boot 4.1 and Spring Framework 7 references and match.
- It continues the series' own TiffinBox project and refers back to its Core Java II course; viewers who did not follow that series can skip those references and skim the raw HTTP request details at 1:20 to 1:43 (an HTTP/2 upgrade offer, accept-encoding values, no Accept header).
- At 2:14 to 2:33 it sets a default status handler on a clone of the injected builder because it builds more than one client from it; each injection point already gets its own RestClient.Builder, so cloning matters only when one class builds several clients from the same builder.
- Redirects, observations and the Prometheus endpoint (3:36 to 4:23) go beyond this topic.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Spring Universe, "RestClient and HTTP interface clients in Spring Boot 4", https://www.youtube.com/watch?v=rtlM9kZ5YDU: 4:06, 2026. RestClient from Boot's builder and passing a 404 along, then HTTP interface clients; no timeouts; small channel; captions not reviewed.
- Shaaban Ebrahim, "Spring Boot Tutorial 35: Service-to-service calls: RestClient and HTTP interfaces", https://www.youtube.com/watch?v=0umr4qEkf8A: 5:57, 2026. Small channel; captions not reviewed.

## Rejected

- Dan Vega, "Spring Boot RestClient Error Handling", https://www.youtube.com/watch?v=MuYzEZk6-zI: 17:24 (1044 s) exceeds the 13-minute budget. Workbook pick (segment 2:45 to 10:30).
- Dan Vega, "Spring Boot RestClient.Builder Explained (Builder Pattern)", https://www.youtube.com/watch?v=aocKQ2-U3wU: 13:41 exceeds the 13-minute budget.
- Maciej Walkowiak, "New in Spring Framework 6.1: RestClient", https://www.youtube.com/watch?v=Kv6JEn5HL-M: 13:16 exceeds the 13-minute budget.
- Peter Schneider, "How to configure RestClient timeout in Spring Boot 4?", https://www.youtube.com/watch?v=SG8hG3oa5EY: 3:20, 2026. A reading of a Stack Overflow answer, not a lesson.
