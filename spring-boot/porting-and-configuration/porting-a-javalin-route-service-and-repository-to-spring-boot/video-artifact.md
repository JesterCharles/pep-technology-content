---
title: Useful API Errors with ProblemDetail in Spring Boot 4
channel: Spring Universe
url: https://www.youtube.com/watch?v=lCIWzOvK9Nw
runtimeMinutes: 4.43
embeddable: true
checkedAt: 2026-12-01
covers:
  - An API that answers a missing product with an empty 404 and a bad post with a vague 400 (0:00 to 0:36)
  - "Who answers when a controller throws: a @RestControllerAdvice turns a thrown exception into an HTTP response (0:36 to 1:07)"
  - ProblemDetail as the standard JSON error body, and one property that turns it on for Spring's own web errors (1:07 to 2:10)
  - A missing product as an exception with an advice handler that returns a 404 ProblemDetail (2:10 to 2:54)
  - Adding the field errors to the 400 response (2:54 to 3:55)
gaps:
  - "o1: porting a Javalin route, service and in-memory repository to a controller, @Service and @Repository is not covered"
  - "o2: it maps exceptions to 404 and 400 with an advice handler, but returns a ProblemDetail body, not the same JSON body as the Javalin version"
  - "o3: checking the port by sending the same requests to both versions is not covered"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-11-10 and had few views when checked"
  - Its description lists Spring Boot 4, Spring Framework 7 and Java 25 and says every line of output is real
  - "The page keeps the Javalin error body by writing an @ExceptionHandler; the video's ProblemDetail body (RFC 9457) is a different, standard shape; it is an option for other APIs, but not for this port, which must keep the Javalin body"
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Spring Boot REST API error handling with @ControllerAdvice explained (with diagrams) (LeepCast)
    url: https://www.youtube.com/watch?v=nn6szmW2kmk
    reason: "5:36, 2026. @ControllerAdvice error handling (o2); a new, little-known channel, screened by title and runtime only"
rejected:
  - title: "Global Exception handling in Spring Boot | Exception Handler | RestControllerAdvice (SJ Programming Solutions)"
    url: https://www.youtube.com/watch?v=rkEYmvPaCZs
    reason: "Workbook candidate (segment 26:26 to 32:32). The whole video is 33:14, which exceeds the 15-minute topic budget"
---

# Video: Useful API Errors with ProblemDetail in Spring Boot 4

Spring Universe, 4:26 (266 s), https://www.youtube.com/watch?v=lCIWzOvK9Nw.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- An API that answers a missing product with an empty 404 and a bad post with a vague 400 (0:00 to 0:36).
- Who answers when a controller throws: a `@RestControllerAdvice` turns a thrown exception into an HTTP response (0:36 to 1:07).
- `ProblemDetail` as the standard JSON error body, and one property that turns it on for Spring's own web errors (1:07 to 2:10).
- A missing product as an exception with an advice handler that returns a 404 `ProblemDetail` (2:10 to 2:54).
- Adding the field errors to the 400 response (2:54 to 3:55).

It matches part of objective o2. Watch it for the handler mechanism only (0:36 to 1:07 and 2:10 to 2:54). Your port must keep the Javalin version's error body, such as `{"error":"item 99 not found"}`, with the same 400 and 404 statuses. Do not switch to the video's `ProblemDetail` body, or the page's same-requests comparison will fail.

## Gaps against the objectives

- o1: porting the Javalin route, service and repository is not covered.
- o2: the error body is a `ProblemDetail`, not the Javalin version's JSON body.
- o3: comparing both versions with the same requests is not covered.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-11-10 and had few views when checked.
- Its description lists Spring Boot 4, Spring Framework 7 and Java 25 and says every line of output is real.
- The page keeps the Javalin error body by writing an @ExceptionHandler; the video's ProblemDetail body (RFC 9457) is a different, standard shape; it is an option for other APIs, but not for this port, which must keep the Javalin body.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- LeepCast, "Spring Boot REST API error handling with @ControllerAdvice explained (with diagrams)", https://www.youtube.com/watch?v=nn6szmW2kmk, 5:36 (336 s), 2026. `@ControllerAdvice` error handling (o2); a new, little-known channel, screened by title and runtime only.

## Rejected

- SJ Programming Solutions, "Global Exception handling in Spring Boot | Exception Handler | RestControllerAdvice", https://www.youtube.com/watch?v=rkEYmvPaCZs: the workbook candidate (segment 26:26 to 32:32). The whole video is 33:14, which exceeds the 15-minute budget.
