---
title: "Stop Using Setter Injection! Why Constructor Injection is Better in Spring Boot #field #java"
channel: Cameron McKenzie
url: https://www.youtube.com/watch?v=UAPUcQiy72o
runtimeMinutes: 14.58
embeddable: true
checkedAt: 2026-12-01
covers:
  - How the three types of dependency injection in Spring work, constructor, setter and field injection
  - Why constructor injection is better than setter and field injection in almost all circumstances, especially on a team
gaps:
  - "o1: final constructor fields wired across the controller, service and repository layers are not named in its description; unconfirmed"
  - "o2: unit-testing a service with a hand-written fake repository passed to its constructor, without Spring, is not named; unconfirmed"
  - "o3: depending on the repository interface so that the in-memory implementation can later be swapped for a JPA repository is not named"
cautions:
  - Cameron McKenzie, an independent Java and Spring educator, published 2024-09-23; a version-neutral concept video, not tied to Spring Boot 4
  - "The lower part of its description is a keyword list that the author labels AI generated; only the first two paragraphs were used to judge fit"
  - At 14:35 it nearly fills the 15-minute topic budget
  - The video has no chapter markers, so no times are given here; fit was judged from the description only, and the video was not watched end to end and no transcript was read
alternates:
  - title: Dependency Injection and IoC in Spring, from First Principles (Spring Boot 4) (Spring Universe)
    url: https://www.youtube.com/watch?v=Z8zt0ZZ6IGY
    reason: "7:43, 2026. Per its captions it moves dependencies into final constructor fields, tests the service with a fake and no Spring, and depends on interfaces (o1 to o3); it is the video for the dependency-injection topic, from a new channel with very few subscribers"
rejected:
  - title: "Spring Constructor Injection: Why is it the recommended approach to Dependency Injection? (Dan Vega)"
    url: https://www.youtube.com/watch?v=aX-bgylmprA
    reason: "Workbook candidate (segment 16:16 to 28:10). The whole video is 28:10, which exceeds the 15-minute topic budget"
---

# Video: Why Constructor Injection is Better in Spring Boot

Cameron McKenzie, 14:35 (875 s), https://www.youtube.com/watch?v=UAPUcQiy72o.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description:

- How the three types of dependency injection in Spring work: constructor, setter and field injection.
- Why constructor injection is better than setter and field injection in almost all circumstances, especially on a team.

It matches part of objective o1.

## Gaps against the objectives

- o1: `final` constructor fields across the three layers are unconfirmed.
- o2: a service test with a hand-written fake and no Spring is unconfirmed.
- o3: swapping the in-memory repository for a JPA repository behind an interface is not named.

## Alternates

- Spring Universe, "Dependency Injection and IoC in Spring, from First Principles (Spring Boot 4)", https://www.youtube.com/watch?v=Z8zt0ZZ6IGY, 7:43 (463 s), 2026. Per its captions it moves dependencies into `final` constructor fields, tests the service with a fake and no Spring, and depends on interfaces (o1 to o3). It is the video for the dependency-injection topic, from a new channel with very few subscribers.

## Rejected

- Dan Vega, "Spring Constructor Injection: Why is it the recommended approach to Dependency Injection?", https://www.youtube.com/watch?v=aX-bgylmprA: the workbook candidate (segment 16:16 to 28:10). The whole video is 28:10, which exceeds the 15-minute budget.
