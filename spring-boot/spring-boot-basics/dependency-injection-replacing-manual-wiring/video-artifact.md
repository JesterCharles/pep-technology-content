---
title: Dependency Injection and IoC in Spring, from First Principles (Spring Boot 4)
channel: Spring Universe
url: https://www.youtube.com/watch?v=Z8zt0ZZ6IGY
runtimeMinutes: 7.72
embeddable: true
checkedAt: 2026-12-01
covers:
  - A hard-wired service that builds its own helpers with new, and why that makes it hard to test and change (0:43 to 1:54)
  - "Asking for the dependencies in the constructor, with final fields (1:54 to 2:35)"
  - A unit test that passes in a fake that records messages, with no Spring involved (2:35 to 3:06)
  - Wiring everything by hand in main, and where inversion of control comes in (3:06 to 4:29)
  - The same classes as Spring components, with no @Autowired, and what the container did at startup (4:29 to 6:15)
  - "The two startup errors you meet first: no bean found, and two beans found, where Spring suggests @Primary or @Qualifier (6:15 to 7:01)"
gaps:
  - "o1: the example is one service with its helpers; wiring a controller, service and repository as separate layers is not named in its chapters or description"
  - "o2: per its captions, Spring's error message suggests @Primary or @Qualifier; whether the video then applies one of them is unconfirmed"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-24 and had few views when checked"
  - Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, says all terminal output is real, and links tested source code
  - Fit was judged from the chapter markers, the description and the creator-uploaded English captions; the video was not watched end to end
alternates:
  - title: "Spring Boot Tutorial 3: Dependency injection in depth: qualifiers, primary, lists of beans (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=sdPsp4-ftOk
    reason: "4:24, 2026. Its title names @Qualifier and @Primary (o2); a new, little-known channel, screened by title and runtime only"
rejected:
  - title: "Spring Boot Tutorial: Resolving Bean Ambiguity Like a Pro (Dan Vega)"
    url: https://www.youtube.com/watch?v=jCjHAD94c8A
    reason: "Workbook candidate (segment 1:04 to 8:56). The whole video is 16:52, which exceeds the 15-minute topic budget"
---

# Video: Dependency Injection and IoC in Spring, from First Principles

Spring Universe, 7:43 (463 s), https://www.youtube.com/watch?v=Z8zt0ZZ6IGY.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers, description and English captions:

- A hard-wired service that builds its own helpers with `new`, and why that makes it hard to test and change (0:43 to 1:54).
- Asking for the dependencies in the constructor, with `final` fields (1:54 to 2:35).
- A unit test that passes in a fake that records messages, with no Spring involved (2:35 to 3:06).
- Wiring everything by hand in `main`, and where inversion of control comes in (3:06 to 4:29).
- The same classes as Spring components, with no `@Autowired`, and what the container did at startup (4:29 to 6:15).
- The two startup errors you meet first: no bean found, and two beans found, where Spring suggests `@Primary` or `@Qualifier` (6:15 to 7:01).

It matches the constructor-injection idea of objective o1, objective o3 and most of o2.

## Gaps against the objectives

- o1: the example is one service with its helpers, not the controller, service and repository layers the page ports.
- o2: whether the video applies `@Primary` or `@Qualifier` after reading the error is unconfirmed.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-24 and had few views when checked.
- Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, says all terminal output is real, and links tested source code.
- Fit was judged from the chapter markers, the description and the creator-uploaded English captions; the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot Tutorial 3: Dependency injection in depth: qualifiers, primary, lists of beans", https://www.youtube.com/watch?v=sdPsp4-ftOk, 4:24 (264 s), 2026. Its title names `@Qualifier` and `@Primary` (o2); a new, little-known channel, screened by title and runtime only.

## Rejected

- Dan Vega, "Spring Boot Tutorial: Resolving Bean Ambiguity Like a Pro", https://www.youtube.com/watch?v=jCjHAD94c8A: the workbook candidate (segment 1:04 to 8:56). The whole video is 16:52, which exceeds the 15-minute budget.
