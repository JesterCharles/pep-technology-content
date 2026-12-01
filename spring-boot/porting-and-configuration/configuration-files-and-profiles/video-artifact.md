---
title: "Spring Boot 4 Configuration: application.yml, Property Precedence and @ConfigurationProperties"
channel: Spring Universe
url: https://www.youtube.com/watch?v=tn6wQ83HbXQ
runtimeMinutes: 7.82
embeddable: true
checkedAt: 2026-12-01
covers:
  - Settings that live outside the code, in application.yml (0:40 to 2:03)
  - Reading one value with @Value, and why that does not scale (2:03 to 2:39)
  - Binding a group of keys to a type-safe Java record with @ConfigurationProperties and using it like any bean (2:39 to 3:58)
  - Defaults and validation that stop a bad setting at startup (3:58 to 4:45)
  - Where values come from, and which wins when the same key is set in a file next to the jar, an environment variable and the command line (4:45 to 6:21)
  - The rule for turning any property into an environment variable name (6:21 to 7:05)
gaps:
  - "o2: profiles and spring.profiles.active are not covered"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-25 and had few views when checked"
  - Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, says all terminal output is real, and links tested source code
  - It uses application.yml; the page mostly uses application.properties, and both formats hold the same keys
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL (Spring Universe)
    url: https://www.youtube.com/watch?v=Gdzp28_5FaQ
    reason: "8:21, 2026. Profiles, spring.profiles.active and which profile value wins (o2); it is the video for the secrets topic, from a new channel with very few subscribers"
rejected:
  - title: "Spring Tips: Configuration (SpringDeveloper)"
    url: https://www.youtube.com/watch?v=PsNNGuLi0ns
    reason: "Workbook candidate (segment 4:50 to 15:09). First-party, but the whole video is 48:30, which exceeds the 14-minute topic budget"
---

# Video: Spring Boot 4 Configuration

Spring Universe, 7:49 (469 s), https://www.youtube.com/watch?v=tn6wQ83HbXQ.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- Settings that live outside the code, in `application.yml` (0:40 to 2:03).
- Reading one value with `@Value`, and why that does not scale (2:03 to 2:39).
- Binding a group of keys to a type-safe Java record with `@ConfigurationProperties` and using it like any bean (2:39 to 3:58).
- Defaults and validation that stop a bad setting at startup (3:58 to 4:45).
- Where values come from, and which wins when the same key is set in a file next to the jar, an environment variable and the command line (4:45 to 6:21).
- The rule for turning any property into an environment variable name (6:21 to 7:05).

It matches objectives o1 and o3.

## Gaps against the objectives

- o2: profiles are not covered.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-25 and had few views when checked.
- Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, says all terminal output is real, and links tested source code.
- It uses application.yml; the page mostly uses application.properties, and both formats hold the same keys.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL", https://www.youtube.com/watch?v=Gdzp28_5FaQ, 8:21 (501 s), 2026. Profiles, `spring.profiles.active` and which profile value wins (o2). It is the video for the secrets topic, from a new channel with very few subscribers.

## Rejected

- SpringDeveloper, "Spring Tips: Configuration", https://www.youtube.com/watch?v=PsNNGuLi0ns: the workbook candidate (segment 4:50 to 15:09). First-party, but the whole video is 48:30, which exceeds the 14-minute budget.
