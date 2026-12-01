---
title: Useful API Errors with ProblemDetail in Spring Boot 4
channel: Spring Universe
url: https://www.youtube.com/watch?v=lCIWzOvK9Nw
runtimeMinutes: 4.43
embeddable: true
checkedAt: 2026-12-01
covers:
  - An empty 404 body and a vague 400 body as the starting point (0:00 to 0:36)
  - A @RestControllerAdvice whose exception handler runs when a controller throws, so the controller stays on the happy path (0:36 to 1:07)
  - ProblemDetail's title, status, detail and instance members, and spring.mvc.problemdetails.enabled for Spring MVC's own errors, with Content-Type application/problem+json (1:07 to 2:10)
  - A ProductNotFoundException thrown from the read-one method and turned into a 404 ProblemDetail by an advice handler (2:10 to 2:54)
  - The advice extends ResponseEntityExceptionHandler and overrides its validation method to add an errors property with each field's message to the 400 (2:54 to 3:55)
gaps:
  - "o1: the type member is left out; the video calls it optional (about 1:00), and its one extra property is the errors map"
  - "o3: why one standard shape helps clients is stated only briefly, as useful, predictable errors"
cautions:
  - Spring Universe, published 2026-11-10; the description states Spring Boot 4, Spring Framework 7 and Java 25; 38 views when checked, a small new channel
  - The field list in the 400 comes from the video's own override; with only the property set, the validation detail stays the generic invalid request content (1:39 to 2:10)
  - From 2:54 the advice extends ResponseEntityExceptionHandler. Spring Boot creates its own problem-details handler only when no such bean exists, so from then on the advice, not the property, answers Spring MVC's errors
  - Also the companion for Global error handling
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Spring Boot ProblemDetail: RFC 9457 Error Responses | Spring Web MVC Unit 16 (Learn Programming With Vivek)"
    url: https://www.youtube.com/watch?v=jP35fBQvJpE
    reason: 5:50, 2026. Small channel; captions not reviewed
  - title: "Spring Boot Tutorial 11: Error handling with ProblemDetail | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=AtpcD9oB8oM
    reason: 5:14, 2026. Small channel; captions not reviewed
rejected:
  - title: Spring Boot RestClient Error Handling (Dan Vega)
    url: https://www.youtube.com/watch?v=MuYzEZk6-zI
    reason: 17:24 (1044 s) exceeds the 14-minute budget. Workbook pick (segment 2:45 to 10:30)
  - title: Spring 6 and Problem Details (Spring in Action)
    url: https://www.youtube.com/watch?v=4YyJUS_7rQE
    reason: 21:50 exceeds the 14-minute budget
---

# Video: Useful API Errors with ProblemDetail in Spring Boot 4

Spring Universe, 4:26 (266 s), https://www.youtube.com/watch?v=lCIWzOvK9Nw.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 4:26: 4.43 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- An empty 404 body and a vague 400 body as the starting point (0:00 to 0:36).
- A @RestControllerAdvice whose exception handler runs when a controller throws, so the controller stays on the happy path (0:36 to 1:07).
- ProblemDetail's title, status, detail and instance members, and spring.mvc.problemdetails.enabled for Spring MVC's own errors, with Content-Type application/problem+json (1:07 to 2:10).
- A ProductNotFoundException thrown from the read-one method and turned into a 404 ProblemDetail by an advice handler (2:10 to 2:54).
- The advice extends ResponseEntityExceptionHandler and overrides its validation method to add an errors property with each field's message to the 400 (2:54 to 3:55).

## Gaps against the objectives

- o1: the type member is left out; the video calls it optional (about 1:00), and its one extra property is the errors map.
- o3: why one standard shape helps clients is stated only briefly, as useful, predictable errors.

## Cautions

- Spring Universe, published 2026-11-10; the description states Spring Boot 4, Spring Framework 7 and Java 25; 38 views when checked, a small new channel.
- The field list in the 400 comes from the video's own override; with only the property set, the validation detail stays the generic invalid request content (1:39 to 2:10).
- From 2:54 the advice extends ResponseEntityExceptionHandler. Spring Boot creates its own problem-details handler only when no such bean exists, so from then on the advice, not the property, answers Spring MVC's errors.
- Also the companion for Global error handling.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Learn Programming With Vivek, "Spring Boot ProblemDetail: RFC 9457 Error Responses | Spring Web MVC Unit 16", https://www.youtube.com/watch?v=jP35fBQvJpE: 5:50, 2026. Small channel; captions not reviewed.
- Shaaban Ebrahim, "Spring Boot Tutorial 11: Error handling with ProblemDetail | Spring Boot & Microservices", https://www.youtube.com/watch?v=AtpcD9oB8oM: 5:14, 2026. Small channel; captions not reviewed.

## Rejected

- Dan Vega, "Spring Boot RestClient Error Handling", https://www.youtube.com/watch?v=MuYzEZk6-zI: 17:24 (1044 s) exceeds the 14-minute budget. Workbook pick (segment 2:45 to 10:30).
- Spring in Action, "Spring 6 and Problem Details", https://www.youtube.com/watch?v=4YyJUS_7rQE: 21:50 exceeds the 14-minute budget.
