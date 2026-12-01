---
title: Who Set Port 8080? How Spring Boot Auto-Configuration Decides
channel: Spring Universe
url: https://www.youtube.com/watch?v=RekWGe1V2_U
runtimeMinutes: 6.08
embeddable: true
checkedAt: 2026-12-01
covers:
  - An app that starts a web server on port 8080 without any server code, and changing the port with server.port (0:00 to 1:12)
  - "Asking Spring Boot why with --debug and reading the conditions evaluation report (1:12 to 2:42)"
  - Opening the auto-configuration that built Tomcat to see where 8080 and server.port come from (2:42 to 3:39)
  - "Condition one, @ConditionalOnClass: what is on the classpath (3:39 to 4:24)"
  - "Condition two, @ConditionalOnMissingBean: your own bean wins, shown with a user-defined Tomcat factory on port 7070 (4:24 to 5:33)"
gaps:
  - "o1: how @SpringBootApplication combines configuration, component scanning and auto-configuration is not one of its chapters"
  - "o2: conditions on a property value (such as @ConditionalOnProperty) are not named in its chapters"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-11-02 and had few views when checked"
  - Its description lists Spring Boot 4.1.2, Spring Framework 7, Tomcat 11 and Java 25, says every line of output is real, and links the Spring Boot reference pages for auto-configuration and condition annotations
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: "Spring Boot @Conditional and the Condition Evaluation Report | Spring Boot Unit 05 (Learn Programming With Vivek)"
    url: https://www.youtube.com/watch?v=MSIg4ibae5Q
    reason: "6:01, 2026. Its title names conditions and the condition evaluation report (o2, o3); a new, little-known channel, screened by title and runtime only"
rejected:
  - title: "How Spring Boot Auto Configuration Works with Spring's @EnableAutoConfiguration Annotations (Cameron McKenzie)"
    url: https://www.youtube.com/watch?v=6u6PJXTb1cQ
    reason: "Workbook candidate (segment 15:18 to 26:43). The whole video is 44:49, which exceeds the 13-minute topic budget"
---

# Video: Who Set Port 8080? How Spring Boot Auto-Configuration Decides

Spring Universe, 6:05 (365 s), https://www.youtube.com/watch?v=RekWGe1V2_U.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- An app that starts a web server on port 8080 without any server code, and changing the port with `server.port` (0:00 to 1:12).
- Asking Spring Boot why with `--debug` and reading the conditions evaluation report (1:12 to 2:42).
- Opening the auto-configuration that built Tomcat to see where 8080 and `server.port` come from (2:42 to 3:39).
- Condition one, `@ConditionalOnClass`: what is on the classpath (3:39 to 4:24).
- Condition two, `@ConditionalOnMissingBean`: your own bean wins, shown with a user-defined Tomcat factory on port 7070 (4:24 to 5:33).

It matches objective o3 and most of o2.

## Gaps against the objectives

- o1: how `@SpringBootApplication` combines its three roles is not one of its chapters.
- o2: conditions on a property value are not named.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-11-02 and had few views when checked.
- Its description lists Spring Boot 4.1.2, Spring Framework 7, Tomcat 11 and Java 25, says every line of output is real, and links the Spring Boot reference pages for auto-configuration and condition annotations.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Learn Programming With Vivek, "Spring Boot @Conditional and the Condition Evaluation Report | Spring Boot Unit 05", https://www.youtube.com/watch?v=MSIg4ibae5Q, 6:01 (361 s), 2026. Its title names conditions and the condition evaluation report (o2, o3); a new, little-known channel, screened by title and runtime only.

## Rejected

- Cameron McKenzie, "How Spring Boot Auto Configuration Works with Spring's @EnableAutoConfiguration Annotations", https://www.youtube.com/watch?v=6u6PJXTb1cQ: the workbook candidate (segment 15:18 to 26:43). The whole video is 44:49, which exceeds the 13-minute budget.
