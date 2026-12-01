---
title: Useful API Errors with ProblemDetail in Spring Boot 4
channel: Spring Universe
url: https://www.youtube.com/watch?v=lCIWzOvK9Nw
runtimeMinutes: 4.43
embeddable: true
checkedAt: 2026-12-01
covers:
  - An empty 404 body and a vague 400 body as the starting point (0:00 to 0:36)
  - "What a @RestControllerAdvice does, explained before any code: its exception handler runs when a controller throws, so the controller stays on the happy path (0:36 to 1:07); the first advice handler is written at 2:10"
  - ProblemDetail's title, status, detail and instance members, and spring.mvc.problemdetails.enabled for Spring MVC's own errors, with Content-Type application/problem+json (1:07 to 2:10)
  - A ProductNotFoundException thrown from the read-one method and turned into a 404 ProblemDetail by an advice handler (2:10 to 2:54)
  - The advice extends ResponseEntityExceptionHandler and overrides its validation method to add an errors property with each field's message to the 400 (2:54 to 3:55)
gaps:
  - "o1: one custom not-found exception and validation failures are handled in one advice; the video notes that only the read-one path throws so far"
  - "o2: nothing on which handler runs when a controller's own @ExceptionHandler and the advice both match"
  - "o3: nothing on keeping stack traces and internal details out of responses or on logging the error on the server"
cautions:
  - Spring Universe, published 2026-11-10; the description states Spring Boot 4, Spring Framework 7 and Java 25; 38 views when checked, a small new channel
  - Its error bodies are ProblemDetail, which the next topic, Standard error responses with ProblemDetail, teaches; the same video is that topic's companion
  - "From 2:54 the advice extends ResponseEntityExceptionHandler and overrides its validation method; this page instead handles MethodArgumentNotValidException with its own @ExceptionHandler. Use one route in an advice, not both: the base class already handles that exception, so a second handler for it fails at startup as ambiguous. Once an advice extends that class, Spring Boot also stops creating its own problem-details handler"
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "@ControllerAdvice vs @RestControllerAdvice Explained | Day 74 (Be Software Engineer)"
    url: https://www.youtube.com/watch?v=eRvXZaAdCyg
    reason: "7:52, 2026. Per its description: advice scope, ordering several advice classes with @Order and ResponseEntityExceptionHandler; small channel; captions not reviewed"
  - title: Spring Boot Exception Handling Traps | Spring Web MVC Unit 17 (Learn Programming With Vivek)
    url: https://www.youtube.com/watch?v=yHB9p7574jY
    reason: 5:25, 2026. Filters an advice never hears, catch-all handlers and handler order; assumes earlier lessons of its own series
rejected:
  - title: Spring Boot RestClient Error Handling (Dan Vega)
    url: https://www.youtube.com/watch?v=MuYzEZk6-zI
    reason: 17:24 (1044 s) exceeds the 13-minute budget. Workbook pick (segment 2:45 to 10:30); it is about handling errors from outgoing RestClient calls rather than a server's advice
  - title: Spring Boot Tutorial | How To Handle Exceptions (Amigoscode)
    url: https://www.youtube.com/watch?v=PzK4ZXa2Tbc
    reason: 14:11 exceeds the 13-minute budget
---

# Video: Useful API Errors with ProblemDetail in Spring Boot 4

Spring Universe, 4:26 (266 s), https://www.youtube.com/watch?v=lCIWzOvK9Nw.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 4:26: 4.43 optional watch minutes. The advice and its handlers are at 0:36 to 1:07 and 2:10 to 3:55.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- An empty 404 body and a vague 400 body as the starting point (0:00 to 0:36).
- What a @RestControllerAdvice does, explained before any code: its exception handler runs when a controller throws, so the controller stays on the happy path (0:36 to 1:07); the first advice handler is written at 2:10.
- ProblemDetail's title, status, detail and instance members, and spring.mvc.problemdetails.enabled for Spring MVC's own errors, with Content-Type application/problem+json (1:07 to 2:10).
- A ProductNotFoundException thrown from the read-one method and turned into a 404 ProblemDetail by an advice handler (2:10 to 2:54).
- The advice extends ResponseEntityExceptionHandler and overrides its validation method to add an errors property with each field's message to the 400 (2:54 to 3:55).

## Gaps against the objectives

- o1: one custom not-found exception and validation failures are handled in one advice; the video notes that only the read-one path throws so far.
- o2: nothing on which handler runs when a controller's own @ExceptionHandler and the advice both match.
- o3: nothing on keeping stack traces and internal details out of responses or on logging the error on the server.

## Cautions

- Spring Universe, published 2026-11-10; the description states Spring Boot 4, Spring Framework 7 and Java 25; 38 views when checked, a small new channel.
- Its error bodies are ProblemDetail, which the next topic, Standard error responses with ProblemDetail, teaches; the same video is that topic's companion.
- From 2:54 the advice extends ResponseEntityExceptionHandler and overrides its validation method; this page instead handles MethodArgumentNotValidException with its own @ExceptionHandler. Use one route in an advice, not both: the base class already handles that exception, so a second handler for it fails at startup as ambiguous. Once an advice extends that class, Spring Boot also stops creating its own problem-details handler.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Be Software Engineer, "@ControllerAdvice vs @RestControllerAdvice Explained | Day 74", https://www.youtube.com/watch?v=eRvXZaAdCyg: 7:52, 2026. Per its description: advice scope, ordering several advice classes with @Order and ResponseEntityExceptionHandler; small channel; captions not reviewed.
- Learn Programming With Vivek, "Spring Boot Exception Handling Traps | Spring Web MVC Unit 17", https://www.youtube.com/watch?v=yHB9p7574jY: 5:25, 2026. Filters an advice never hears, catch-all handlers and handler order; assumes earlier lessons of its own series.

## Rejected

- Dan Vega, "Spring Boot RestClient Error Handling", https://www.youtube.com/watch?v=MuYzEZk6-zI: 17:24 (1044 s) exceeds the 13-minute budget. Workbook pick (segment 2:45 to 10:30); it is about handling errors from outgoing RestClient calls rather than a server's advice.
- Amigoscode, "Spring Boot Tutorial | How To Handle Exceptions", https://www.youtube.com/watch?v=PzK4ZXa2Tbc: 14:11 exceeds the 13-minute budget.
