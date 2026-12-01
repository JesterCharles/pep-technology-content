---
title: Spring ResponseEntity -  How to customize the response in Spring Boot
channel: Dan Vega
url: https://www.youtube.com/watch?v=B5Zrn1Tzyqw
runtimeMinutes: 11.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - What a ResponseEntity is (1:16 to 2:08)
  - A basic API implementation that returns its data (2:08 to 4:43)
  - When to use ResponseEntity instead of returning the body directly (4:43 to 6:06)
  - Customizing response headers (6:06 to 8:22)
  - Best practices and conclusions (8:22 to the end)
gaps:
  - "o1: whether it returns 201 with a Location header, 204 and 404 is not stated in its chapters; unconfirmed"
  - "o2: choosing a status code by its HTTP meaning for each described outcome is not a chapter of its own"
  - "o3: predicting the status, headers and body a client receives from a given ResponseEntity expression is not named in its chapters or description; unconfirmed"
cautions:
  - Dan Vega, a Spring Developer Advocate at Broadcom, published 2022-12-16 (the Spring Boot 3.0 era); the course targets Spring Boot 4.1
  - It opens by discussing a social media post about ResponseEntity (0:39 to 1:16)
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Build a CRUD REST API with Spring Boot 4 (GET, POST, PUT, DELETE) (Spring Universe)
    url: https://www.youtube.com/watch?v=QQxZaIkA5CQ
    reason: "4:39, 2026. Spring Boot 4; per its description ResponseEntity chooses 200, 201, 204 and 404 (o1); it is the video for the REST controllers topic, from a new channel with very few subscribers; its description confirms the o1 statuses that this video leaves unconfirmed, so watch it for o1 (it is not the primary because it covers ResponseEntity only as part of a CRUD walkthrough)"
rejected: []
---

# Video: Spring ResponseEntity

Dan Vega, 11:24 (684 s), https://www.youtube.com/watch?v=B5Zrn1Tzyqw.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- What a `ResponseEntity` is (1:16 to 2:08).
- A basic API implementation that returns its data (2:08 to 4:43).
- When to use `ResponseEntity` instead of returning the body directly (4:43 to 6:06).
- Customizing response headers (6:06 to 8:22).
- Best practices and conclusions (8:22 to the end).

It introduces `ResponseEntity` and custom response headers; whether it returns the o1 statuses or predicts status, headers and body for a given expression (o3) is unconfirmed.

## Gaps against the objectives

- o1: 201 with a `Location` header, 204 and 404 are unconfirmed.
- o2: choosing a status by its HTTP meaning is not a chapter of its own.
- o3: predicting the status, headers and body from a given `ResponseEntity` expression is unconfirmed.

## Cautions

- Dan Vega, a Spring Developer Advocate at Broadcom, published 2022-12-16 (the Spring Boot 3.0 era); the course targets Spring Boot 4.1.
- It opens by discussing a social media post about ResponseEntity (0:39 to 1:16).
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Build a CRUD REST API with Spring Boot 4 (GET, POST, PUT, DELETE)", https://www.youtube.com/watch?v=QQxZaIkA5CQ, 4:39 (279 s), 2026. Spring Boot 4; per its description `ResponseEntity` chooses 200, 201, 204 and 404 (o1). It is the video for the REST controllers topic, from a new channel with very few subscribers. Its description confirms the o1 statuses that this video leaves unconfirmed, so watch it for o1; it is not the primary because it covers `ResponseEntity` only as part of a CRUD walkthrough.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
