---
title: "Spring Boot 4 from Zero: start.spring.io, Project Tour, Run, and Your First REST Controller"
channel: Spring Universe
url: https://www.youtube.com/watch?v=9CZ7CHIHmNM
runtimeMinutes: 8.83
embeddable: true
checkedAt: 2026-12-01
covers:
  - "What you need: a JDK (Spring Boot 4 needs Java 17 or later), an editor and a terminal; the project brings its own Maven wrapper (0:35 to 1:21)"
  - "Spring Initializr at start.spring.io: Maven, Java, Spring Boot 4.1.1, group, artifact, Java 25 and the Spring Web dependency (1:21 to 2:26)"
  - "A tour of the generated project: the Maven wrapper, pom.xml with the starter parent and the web MVC starter, the main class, application.properties and the ready-made test class (2:26 to 4:03)"
  - "The main class: SpringApplication.run and @SpringBootApplication (4:03 to 5:01)"
  - "First run with the Maven wrapper's spring-boot:run goal, and the log line showing Tomcat on port 8080 (5:01 to 5:44)"
  - A first REST controller, trying it, and packaging the app as an executable jar (5:44 to 8:12)
gaps:
  - "o3: the project's tests are not shown running with ./mvnw test; only the generated test class is pointed out"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-22 and had few views when checked"
  - Its description lists Spring Boot 4.1.1, Java 25 and the Maven wrapper, which match this course, and links tested source code for the project
  - It names the web starter spring-boot-starter-webmvc and calls the older spring-boot-starter-web name deprecated, as the page does
  - The REST controller and the executable jar (5:44 to 8:12) belong to later topics
  - Fit was judged from the chapter markers, the description and the creator-uploaded English captions up to 5:12, where the startup log shows Tomcat on port 8080; later times come from the chapter markers only, and the video was not watched end to end
alternates:
  - title: "Spring Boot 4 Tutorial: Your First App in 5 Minutes (Create, Test, Run, Package) (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=4cfsuqI_GDs
    reason: "4:25, 2026. Its title includes running the tests (o3); a new, little-known channel, screened by title and runtime only"
rejected:
  - title: Build a Spring Boot 4 REST API in Minutes (Dan Vega)
    url: https://www.youtube.com/watch?v=klnxzL8oQdM
    reason: "Workbook candidate (segment 8:58 to 23:56). The whole video is 25:32, which exceeds the 14-minute topic budget"
---

# Video: Spring Boot 4 from Zero

Spring Universe, 8:50 (530 s), https://www.youtube.com/watch?v=9CZ7CHIHmNM.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers, description and English captions:

- What you need: a JDK (Spring Boot 4 needs Java 17 or later), an editor and a terminal. The project brings its own Maven wrapper (0:35 to 1:21).
- Spring Initializr at start.spring.io: Maven, Java, Spring Boot 4.1.1, group, artifact, Java 25 and the Spring Web dependency (1:21 to 2:26).
- A tour of the generated project: the Maven wrapper, `pom.xml` with the starter parent and the web MVC starter, the main class, `application.properties` and the ready-made test class (2:26 to 4:03).
- The main class: `SpringApplication.run` and `@SpringBootApplication` (4:03 to 5:01).
- First run with `spring-boot:run` through the Maven wrapper, and the log line showing Tomcat on port 8080 (5:01 to 5:44).
- A first REST controller, trying it, and packaging the app as an executable jar (5:44 to 8:12).

It matches objectives o1 and o2 and most of o3.

## Gaps against the objectives

- o3: the tests are not shown running with `./mvnw test`.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-22 and had few views when checked.
- Its description lists Spring Boot 4.1.1, Java 25 and the Maven wrapper, which match this course, and links tested source code for the project.
- It names the web starter spring-boot-starter-webmvc and calls the older spring-boot-starter-web name deprecated, as the page does.
- The REST controller and the executable jar (5:44 to 8:12) belong to later topics.
- Fit was judged from the chapter markers, the description and the creator-uploaded English captions up to 5:12, where the startup log shows Tomcat on port 8080; later times come from the chapter markers only, and the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot 4 Tutorial: Your First App in 5 Minutes (Create, Test, Run, Package)", https://www.youtube.com/watch?v=4cfsuqI_GDs, 4:25 (265 s), 2026. Its title includes running the tests (o3); a new, little-known channel, screened by title and runtime only.

## Rejected

- Dan Vega, "Build a Spring Boot 4 REST API in Minutes", https://www.youtube.com/watch?v=klnxzL8oQdM: the workbook candidate (segment 8:58 to 23:56). The whole video is 25:32, which exceeds the 14-minute budget.
