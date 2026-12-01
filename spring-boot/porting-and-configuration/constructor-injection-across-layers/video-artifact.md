---
title: "Stop Using Setter Injection! Why Constructor Injection is Better in Spring Boot #field #java"
channel: Cameron McKenzie
url: https://www.youtube.com/watch?v=UAPUcQiy72o
runtimeMinutes: 14.58
embeddable: true
checkedAt: 2026-12-01
covers:
  - Field injection and what is wrong with it (0:55 to 3:36)
  - The drawbacks of injection that does not use the constructor (3:36 to 4:53)
  - The limitations of setter injection (4:53 to 8:23)
  - The case for constructor injection (8:23 to 10:44)
gaps:
  - "o1: final constructor fields wired across the controller, service and repository layers are not named in its chapters; unconfirmed"
  - "o2: unit-testing a service with a hand-written fake repository passed to its constructor, without Spring, is not named in its chapters; unconfirmed"
  - "o3: depending on the repository interface so that the in-memory implementation can later be swapped for a JPA repository is not named"
cautions:
  - Cameron McKenzie, an independent Java and Spring educator, published 2024-09-23; a version-neutral concept video, not tied to Spring Boot 4
  - The author says in the video's description that he has long liked field injection but that teams should use constructor injection
  - "The lower part of its description is a keyword list that the author labels AI generated; it contains inaccurate claims (for example, that setter injection increases the risk of circular dependencies, while the Spring reference says constructor injection is what can make one unresolvable), so ignore it; it was not used to judge fit"
  - At 14:35 it nearly fills the 15-minute topic budget
  - "Watch 8:23 to 10:44 for the case for constructor injection (0:55 to 8:23 is the field and setter background); the last chapter, 10:44 to 14:35, is labelled 'Conclusion and resources' and is not described"
  - Fit was judged from the first part of the description and the chapter markers on the YouTube watch page (YouTube generates some of these automatically); the video was not watched end to end and no transcript was read
alternates:
  - title: Dependency Injection and IoC in Spring, from First Principles (Spring Boot 4) (Spring Universe)
    url: https://www.youtube.com/watch?v=Z8zt0ZZ6IGY
    reason: "7:43, 2026. Its chapters move dependencies into the constructor (1:54), test with a fake (2:35) and wire by hand before Spring does it (3:06 to 5:19), which covers the constructor-injection idea of o1 (one service with its helpers, not three layers) and o2; it is the video for the dependency-injection topic, from a new channel with very few subscribers; rewatch 1:54 to 3:06 for o1 and o2"
rejected:
  - title: "Spring Constructor Injection: Why is it the recommended approach to Dependency Injection? (Dan Vega)"
    url: https://www.youtube.com/watch?v=aX-bgylmprA
    reason: "Workbook candidate (segment 16:16 to 28:10). The whole video is 28:10, which exceeds the 15-minute topic budget"
---

# Video: Why Constructor Injection is Better in Spring Boot

Cameron McKenzie, 14:35 (875 s), https://www.youtube.com/watch?v=UAPUcQiy72o.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and the chapter markers on its YouTube watch page:

- Field injection and what is wrong with it (0:55 to 3:36).
- The drawbacks of injection that does not use the constructor (3:36 to 4:53).
- The limitations of setter injection (4:53 to 8:23).
- The case for constructor injection (8:23 to 10:44).

It matches the reasoning behind objective o1. The core segment is 8:23 to 10:44; the last chapter (10:44 to the end, almost four minutes) is labelled Conclusion and resources and is not described.

## Gaps against the objectives

- o1: `final` constructor fields across the three layers are unconfirmed.
- o2: a service test with a hand-written fake and no Spring is unconfirmed.
- o3: swapping the in-memory repository for a JPA repository behind an interface is not named.

## Cautions

- Cameron McKenzie, an independent Java and Spring educator, published 2024-09-23; a version-neutral concept video, not tied to Spring Boot 4.
- The author says in the video's description that he has long liked field injection but that teams should use constructor injection.
- The lower part of its description is a keyword list that the author labels AI generated; it contains inaccurate claims (for example, that setter injection increases the risk of circular dependencies, while the Spring reference says constructor injection is what can make one unresolvable), so ignore it; it was not used to judge fit.
- At 14:35 it nearly fills the 15-minute topic budget.
- Watch 8:23 to 10:44 for the case for constructor injection (0:55 to 8:23 is the field and setter background); the last chapter, 10:44 to 14:35, is labelled 'Conclusion and resources' and is not described.
- Fit was judged from the first part of the description and the chapter markers on the YouTube watch page (YouTube generates some of these automatically); the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Dependency Injection and IoC in Spring, from First Principles (Spring Boot 4)", https://www.youtube.com/watch?v=Z8zt0ZZ6IGY, 7:43 (463 s), 2026. Its chapters move dependencies into the constructor (1:54), test with a fake (2:35) and wire by hand before Spring does it (3:06 to 5:19), which covers the constructor-injection idea of o1 (one service with its helpers, not three layers) and o2. It is the video for the dependency-injection topic, from a new channel with very few subscribers; rewatch 1:54 to 3:06 for o1 and o2.

## Rejected

- Dan Vega, "Spring Constructor Injection: Why is it the recommended approach to Dependency Injection?", https://www.youtube.com/watch?v=aX-bgylmprA: the workbook candidate (segment 16:16 to 28:10). The whole video is 28:10, which exceeds the 15-minute budget.
