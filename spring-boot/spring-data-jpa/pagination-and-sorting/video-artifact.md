---
title: Pagination and Sorting in Spring Boot 4 with Spring Data JPA
channel: LeetJourney
url: https://www.youtube.com/watch?v=lgMbmA381Xo
runtimeMinutes: 10.22
embeddable: true
checkedAt: 2026-12-01
covers:
  - Repository implementation (0:00 to 2:07)
  - Service layer updates and enhancing service methods (2:07 to 3:40)
  - Controller implementation (3:40 to 7:05)
  - Code review and refinement (7:05 to 7:46), then testing with Postman (7:46 to the end)
gaps:
  - "o1: whether the controller takes a Pageable parameter or separate page, size and sort values is not stated in its chapters; unconfirmed"
  - "o2: the page metadata in the response is not named in its chapters; unconfirmed"
  - "o3: returning a stable paged shape with PagedModel instead of serializing PageImpl is not named in its chapters; unconfirmed"
cautions:
  - LeetJourney, a third-party channel, published 2026-01-13; its title targets Spring Boot 4, which matches this course
  - It builds on the channel's previous part of a series, so the starting project is not shown
  - It tests with Postman; the page shows the request GET /workshops?page=1&size=10&sort=title,asc, which Postman or curl sends the same way
  - Fit was judged from the title and the chapter markers on the YouTube watch page (they appear to be YouTube-generated, since the description lists none); the description has no summary, the video was not watched end to end and no transcript was read
alternates:
  - title: Relationships, the N+1 problem, projections and paging with Spring Data JPA in Spring Boot 4 (Spring Universe)
    url: https://www.youtube.com/watch?v=FcugImCtMOo
    reason: "5:43, 2026. Its paging chapter (4:07 to 5:10) returns one page at a time with one query for the rows and one to count them (o2); the rest is about N+1 and projections; a new channel with very few subscribers"
rejected:
  - title: Simple Spring Boot Pagination With Pageable & Data Repositories (Philipp Lackner)
    url: https://www.youtube.com/watch?v=Z0_6zg0Xcls
    reason: "Workbook candidate (segment 4:05 to 14:45). The whole video is 14:45, which exceeds the 12-minute topic budget"
---

# Video: Pagination and Sorting in Spring Boot 4 with Spring Data JPA

LeetJourney, 10:13 (613 s), https://www.youtube.com/watch?v=lgMbmA381Xo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its title and the chapter markers on its YouTube watch page (the paging and sorting focus comes from the title; the description's Chapters heading is empty, so the markers appear to be YouTube-generated):

- Repository implementation (0:00 to 2:07).
- Service layer updates and enhancing service methods (2:07 to 3:40).
- Controller implementation (3:40 to 7:05).
- Code review and refinement (7:05 to 7:46), then testing with Postman (7:46 to the end).

It matches the subject of objective o1.

## Gaps against the objectives

- o1: whether the controller takes a `Pageable` is unconfirmed.
- o2: the page metadata in the response is unconfirmed.
- o3: `PagedModel` is unconfirmed.

## Cautions

- LeetJourney, a third-party channel, published 2026-01-13; its title targets Spring Boot 4, which matches this course.
- It builds on the channel's previous part of a series, so the starting project is not shown.
- It tests with Postman; the page shows the request GET /workshops?page=1&size=10&sort=title,asc, which Postman or curl sends the same way.
- Fit was judged from the title and the chapter markers on the YouTube watch page (they appear to be YouTube-generated, since the description lists none); the description has no summary, the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Relationships, the N+1 problem, projections and paging with Spring Data JPA in Spring Boot 4", https://www.youtube.com/watch?v=FcugImCtMOo, 5:43 (343 s), 2026. Its paging chapter (4:07 to 5:10) returns one page at a time with one query for the rows and one to count them (o2); the rest is about N+1 and projections. A new channel with very few subscribers.

## Rejected

- Philipp Lackner, "Simple Spring Boot Pagination With Pageable & Data Repositories", https://www.youtube.com/watch?v=Z0_6zg0Xcls: the workbook candidate (segment 4:05 to 14:45). The whole video is 14:45, which exceeds the 12-minute budget.
