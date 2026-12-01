---
title: Build a CRUD REST API with Spring Boot 4 (GET, POST, PUT, DELETE)
channel: Spring Universe
url: https://www.youtube.com/watch?v=QQxZaIkA5CQ
runtimeMinutes: 4.65
embeddable: true
checkedAt: 2026-12-01
covers:
  - A coffee shop's product list returned as JSON from a GET endpoint (0:00 to 1:09)
  - Reading one product by id (1:09 to 1:51)
  - Adding a product with POST and a 201 Created response (1:51 to 2:36)
  - Changing a product with PUT and removing it with DELETE (2:36 to 3:19)
  - Rejecting an invalid request body with @Valid and a 400 response (3:19 to 4:11)
gaps:
  - "o1: whether the products are Java records is not stated in its description"
  - "o2: mapping a Javalin route and handler to the Spring MVC equivalent is not covered"
  - "o3: its description says every terminal response comes from a real run, but it does not say the requests are sent with curl"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-11-06 and had few views when checked"
  - Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, and links tested source code; the products are kept in an in-memory map, as a teaching example
  - "PUT, DELETE, ResponseEntity status codes and @Valid validation go beyond this topic; ResponseEntity is the next-but-one topic and validation comes in a later module"
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: "Spring Boot 4 from Zero: start.spring.io, Project Tour, Run, and Your First REST Controller (Spring Universe)"
    url: https://www.youtube.com/watch?v=9CZ7CHIHmNM
    reason: "8:50, 2026. Its chapters at 5:44 to 7:28 write and try a first @RestController that returns JSON; it is the video for the project-generation topic"
rejected:
  - title: Build a Spring Boot 4 REST API in Minutes (Dan Vega)
    url: https://www.youtube.com/watch?v=klnxzL8oQdM
    reason: "Workbook candidate (segment 8:58 to 23:56). The whole video is 25:32, which exceeds the 15-minute topic budget"
---

# Video: Build a CRUD REST API with Spring Boot 4

Spring Universe, 4:39 (279 s), https://www.youtube.com/watch?v=QQxZaIkA5CQ.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- A coffee shop's product list returned as JSON from a GET endpoint (0:00 to 1:09).
- Reading one product by id (1:09 to 1:51).
- Adding a product with POST and a 201 Created response (1:51 to 2:36).
- Changing a product with PUT and removing it with DELETE (2:36 to 3:19).
- Rejecting an invalid request body with `@Valid` and a 400 response (3:19 to 4:11).

It matches most of objectives o1 and o3.

## Gaps against the objectives

- o1: whether the products are Java records is not stated.
- o2: mapping a Javalin route to a controller method is not covered.
- o3: the requests are not said to be sent with curl.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-11-06 and had few views when checked.
- Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, and links tested source code; the products are kept in an in-memory map, as a teaching example.
- PUT, DELETE, ResponseEntity status codes and @Valid validation go beyond this topic; ResponseEntity is the next-but-one topic and validation comes in a later module.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Spring Boot 4 from Zero: start.spring.io, Project Tour, Run, and Your First REST Controller", https://www.youtube.com/watch?v=9CZ7CHIHmNM, 8:50 (530 s), 2026. Its chapters at 5:44 to 7:28 write and try a first `@RestController` that returns JSON; it is the video for the project-generation topic.

## Rejected

- Dan Vega, "Build a Spring Boot 4 REST API in Minutes", https://www.youtube.com/watch?v=klnxzL8oQdM: the workbook candidate (segment 8:58 to 23:56). The whole video is 25:32, which exceeds the 15-minute budget.
