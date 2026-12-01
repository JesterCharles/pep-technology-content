---
title: Swagger UI Integration in Spring Boot 3 (Beginner-Friendly)
channel: CyberJAR
url: https://www.youtube.com/watch?v=bvhpje9sl6E
runtimeMinutes: 9.32
embeddable: true
checkedAt: 2026-12-01
covers:
  - What Swagger is (0:29 to 2:36)
  - "Adding Swagger UI with springdoc-openapi (2:36 to 3:06); opening it in the browser is named only in the description, at an out-of-order 2:13, so its time is uncertain"
  - Annotating REST endpoints with @Operation (3:06 to 6:46)
  - "Customizing the OpenAPI metadata (6:46 to 7:21) and securing Swagger UI with Spring Security (from 7:21); grouping and versioning endpoints is named only in the description, at an out-of-order 6:05, and has no chapter marker"
gaps:
  - "o1: reading an operation's path, parameters, request body schema and response codes in the OpenAPI document itself is not a chapter of its own"
  - "o3: sending a request from Swagger UI and comparing documented and actual responses is not named in its chapters; unconfirmed"
cautions:
  - CyberJAR, a third-party channel, published 2025-06-06; it uses Spring Boot 3 and Java 21, and the course targets Spring Boot 4.1
  - Watch 0:00 to 3:06 only, and do not copy the video's springdoc version, which is a Spring Boot 3 line; for Boot 4.1 use org.springdoc:springdoc-openapi-starter-webmvc-ui 3.1.x to 3.2.x, as the page does
  - Its description lists two times out of order (2:13 after 2:36, and 6:05 after 6:46); the chapter markers omit both, so the browser step and the grouping and versioning step have no reliable time
  - The @Operation annotations, metadata, grouping and security (from 3:06) go beyond this topic, which only reads and exercises the generated document
  - The description credits a sponsor (Liberica JDK by BellSoft)
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Understand OpenAPI in 5 Minutes With Examples (florianjsx)
    url: https://www.youtube.com/watch?v=PenvYHJ9Koc
    reason: "4:34, 2024. Reading an OpenAPI document (o1), not tied to Spring; screened by title and runtime only; a possible second watch for o1"
rejected:
  - title: "Spring boot 3 - OpenApi Documentation | Swagger UI (Ali Bouali)"
    url: https://www.youtube.com/watch?v=2o_3hjUPAfQ
    reason: "Workbook candidate (segment 8:15 to 12:32). The whole video is 35:09, which exceeds the 15-minute topic budget"
  - title: Document Spring Boot 4 APIs with OpenAPI and Swagger UI (LeetJourney)
    url: https://www.youtube.com/watch?v=a-4-eIk1GKQ
    reason: "18:18 exceeds the 15-minute topic budget, although it targets Spring Boot 4"
---

# Video: Swagger UI Integration in Spring Boot 3

CyberJAR, 9:19 (559 s), https://www.youtube.com/watch?v=bvhpje9sl6E.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per the chapter markers on its YouTube watch page and its description:

- What Swagger is (0:29 to 2:36).
- Adding Swagger UI with springdoc-openapi (2:36 to 3:06); opening it in the browser is named only in the description, at an out-of-order 2:13, so its time is uncertain.
- Annotating REST endpoints with `@Operation` (3:06 to 6:46).
- Customizing the OpenAPI metadata (6:46 to 7:21) and securing Swagger UI with Spring Security (from 7:21). Grouping and versioning endpoints is named only in the description, at an out-of-order 6:05, and has no chapter marker.

It matches objective o2. Watch 0:00 to 3:06; the rest goes beyond this topic.

## Gaps against the objectives

- o1: reading the OpenAPI document itself is not a chapter of its own.
- o3: sending a request from Swagger UI is unconfirmed.

## Cautions

- CyberJAR, a third-party channel, published 2025-06-06; it uses Spring Boot 3 and Java 21, and the course targets Spring Boot 4.1.
- Watch 0:00 to 3:06 only, and do not copy the video's springdoc version, which is a Spring Boot 3 line; for Boot 4.1 use org.springdoc:springdoc-openapi-starter-webmvc-ui 3.1.x to 3.2.x, as the page does.
- Its description lists two times out of order (2:13 after 2:36, and 6:05 after 6:46); the chapter markers omit both, so the browser step and the grouping and versioning step have no reliable time.
- The @Operation annotations, metadata, grouping and security (from 3:06) go beyond this topic, which only reads and exercises the generated document.
- The description credits a sponsor (Liberica JDK by BellSoft).
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- florianjsx, "Understand OpenAPI in 5 Minutes With Examples", https://www.youtube.com/watch?v=PenvYHJ9Koc, 4:34 (274 s), 2024. Reading an OpenAPI document (o1), not tied to Spring; screened by title and runtime only; a possible second watch for o1.

## Rejected

- Ali Bouali, "Spring boot 3 - OpenApi Documentation | Swagger UI", https://www.youtube.com/watch?v=2o_3hjUPAfQ: the workbook candidate (segment 8:15 to 12:32). The whole video is 35:09, which exceeds the 15-minute budget.
- LeetJourney, "Document Spring Boot 4 APIs with OpenAPI and Swagger UI", https://www.youtube.com/watch?v=a-4-eIk1GKQ: 18:18 exceeds the budget, although it targets Spring Boot 4.
