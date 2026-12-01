---
title: Pagination and Sorting in Spring Boot 4 with Spring Data JPA
channel: LeetJourney
url: https://www.youtube.com/watch?v=lgMbmA381Xo
runtimeMinutes: 10.22
embeddable: true
checkedAt: 2026-12-01
covers:
  - Pagination and sorting with Spring Data JPA in a Spring Boot 4 application, per its title
gaps:
  - "o1: accepting page, size and sort as a Pageable is the video's subject, but how it is shown is unconfirmed"
  - "o2: predicting a page's content and metadata is unconfirmed"
  - "o3: returning a stable paged shape with PagedModel instead of serializing PageImpl is unconfirmed"
cautions:
  - LeetJourney, a third-party channel, published 2026-01-13; its title targets Spring Boot 4, which matches this course
  - Its description has no summary or chapter markers, and no transcript was available when checked, so fit was judged from the title alone; the video was not watched end to end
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

Per its title: pagination and sorting with Spring Data JPA in a Spring Boot 4 application. Its description gives no summary or chapters, so the details are unconfirmed.

It matches the subject of objectives o1 and o2.

## Gaps against the objectives

- o1 and o2: how `Pageable` and the page metadata are shown is unconfirmed.
- o3: `PagedModel` is unconfirmed.

## Alternates

- Spring Universe, "Relationships, the N+1 problem, projections and paging with Spring Data JPA in Spring Boot 4", https://www.youtube.com/watch?v=FcugImCtMOo, 5:43 (343 s), 2026. Its paging chapter (4:07 to 5:10) returns one page at a time with one query for the rows and one to count them (o2); the rest is about N+1 and projections. A new channel with very few subscribers.

## Rejected

- Philipp Lackner, "Simple Spring Boot Pagination With Pageable & Data Repositories", https://www.youtube.com/watch?v=Z0_6zg0Xcls: the workbook candidate (segment 4:05 to 14:45). The whole video is 14:45, which exceeds the 12-minute budget.
