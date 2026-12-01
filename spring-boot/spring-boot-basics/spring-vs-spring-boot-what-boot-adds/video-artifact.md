---
title: What's the difference between Spring Boot and Spring MVC
channel: Cameron McKenzie
url: https://www.youtube.com/watch?v=r3id0xN8gqo
runtimeMinutes: 9.73
embeddable: true
checkedAt: 2026-12-01
covers:
  - Spring Core and the wider Spring ecosystem that Spring Boot builds on (1:26 to 4:01)
  - Spring Boot as an accelerator for building Spring applications (4:01 to 4:49)
  - Spring MVC as the web layer, and its role in microservices (4:49 to 7:13)
  - A summary of the differences between Spring Boot and Spring MVC (7:13 to 8:32)
gaps:
  - "o2: its description names starters, auto-configuration and the embedded server; the spring-boot-dependencies BOM and the starter parent are not named, and on-screen coverage is unconfirmed"
  - "o3: its description says the embedded server lets the app run standalone without an external server; java -jar and mvn spring-boot:run are not named"
cautions:
  - Cameron McKenzie, an independent Java and Spring educator, published 2024-08-12; a concept video not tied to Spring Boot 4
  - Its description names spring-boot-starter-web; in Spring Boot 4 that starter is deprecated in favor of spring-boot-starter-webmvc, which the course uses
  - "Its 'Spring Boot vs Spring MVC' framing is not a choice between alternatives: Boot sits on top of the Spring Framework, and a Boot web app built with spring-boot-starter-webmvc, as in this course, still uses Spring MVC"
  - The last chapter (8:32 to the end) points to further resources and adds nothing to the topic
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Spring Boot Starters, Dependency Management and the BOM, Explained (Spring Boot 4) (Spring Universe)
    url: https://www.youtube.com/watch?v=kJUbB6coI_k
    reason: "8:32, 2026. Spring Boot 4 starters, dependency management and the BOM, which is objective o2; a new channel with very few subscribers, screened by title and runtime only"
rejected: []
---

# Video: What's the difference between Spring Boot and Spring MVC

Cameron McKenzie, 9:44 (584 s), https://www.youtube.com/watch?v=r3id0xN8gqo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- Spring Core and the wider Spring ecosystem that Spring Boot builds on (1:26 to 4:01).
- Spring Boot as an accelerator for building Spring applications (4:01 to 4:49).
- Spring MVC as the web layer, and its role in microservices (4:49 to 7:13).
- A summary of the differences between Spring Boot and Spring MVC (7:13 to 8:32).

It matches objective o1 and, per its description, parts of o2 and o3.

## Gaps against the objectives

- o2: its description names starters, auto-configuration and the embedded server, but not the BOM or starter parent.
- o3: running standalone is described, but `java -jar` and `mvn spring-boot:run` are not named.

## Cautions

- Cameron McKenzie, an independent Java and Spring educator, published 2024-08-12; a concept video not tied to Spring Boot 4.
- Its description names spring-boot-starter-web; in Spring Boot 4 that starter is deprecated in favor of spring-boot-starter-webmvc, which the course uses.
- Its 'Spring Boot vs Spring MVC' framing is not a choice between alternatives: Boot sits on top of the Spring Framework, and a Boot web app built with spring-boot-starter-webmvc, as in this course, still uses Spring MVC.
- The last chapter (8:32 to the end) points to further resources and adds nothing to the topic.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Spring Boot Starters, Dependency Management and the BOM, Explained (Spring Boot 4)", https://www.youtube.com/watch?v=kJUbB6coI_k, 8:32 (512 s), 2026. Spring Boot 4 starters, dependency management and the BOM (o2); a new channel with very few subscribers, screened by title and runtime only.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
