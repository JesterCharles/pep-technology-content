---
title: Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL
channel: Spring Universe
url: https://www.youtube.com/watch?v=Gdzp28_5FaQ
runtimeMinutes: 8.35
embeddable: true
checkedAt: 2026-12-01
covers:
  - What a profile is, and profile files such as application-dev.yml that hold only the differences (0:36 to 1:52)
  - "Turning a profile on with spring.profiles.active or the SPRING_PROFILES_ACTIVE environment variable (1:52 to 2:36)"
  - The default profile, the last active profile winning, and multi-document YAML (2:36 to 4:20)
  - Beans per profile with @Profile, and a test profile with @ActiveProfiles (4:20 to 5:42)
  - Keeping the production password out of every committed file (5:42 to 6:37)
gaps:
  - "o1: only the secrets chapter (5:42 to 6:37) is about this topic; whether it shows a secret mapped from an environment variable by relaxed binding is unconfirmed"
  - "o2: failing fast at startup when a required secret has no value is not covered"
  - "o3: keeping secrets out of logs and error messages, and rotating a committed secret, are not covered"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-26 and had few views when checked"
  - Its description lists Spring Boot 4.1.2, Spring Framework 7 and Java 25, says all terminal output is real, and links tested source code
  - "Most of the video is about profiles, which belong to the previous topic, configuration files and profiles; the SpEL chapter (6:37 to 7:30) is beyond both topics"
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: "Spring Boot 4 Configuration: application.yml, Property Precedence and @ConfigurationProperties (Spring Universe)"
    url: https://www.youtube.com/watch?v=tn6wQ83HbXQ
    reason: "7:49, 2026. The rule for turning a property into an environment variable name (o1) and validation that stops a bad setting at startup (close to o2); it is the video for the configuration topic, from a new channel with very few subscribers"
rejected:
  - title: Spring Boot Environment Variables Explained (Secure Your API Keys!) (Dan Vega)
    url: https://www.youtube.com/watch?v=rQV76dufxz4
    reason: "Workbook candidate (segment 3:58 to 16:30). The whole video is 16:30, which exceeds the 14-minute topic budget"
  - title: Fail Spring Boot App on Missing Environment Variables (Codersee)
    url: https://www.youtube.com/watch?v=6hAGbp8I5ow
    reason: "18:55 exceeds the 14-minute topic budget, although its title matches o2"
---

# Video: Spring Boot 4 Profiles for dev, test and prod

Spring Universe, 8:21 (501 s), https://www.youtube.com/watch?v=Gdzp28_5FaQ.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- What a profile is, and profile files such as `application-dev.yml` that hold only the differences (0:36 to 1:52).
- Turning a profile on with `spring.profiles.active` or the `SPRING_PROFILES_ACTIVE` environment variable (1:52 to 2:36).
- The default profile, the last active profile winning, and multi-document YAML (2:36 to 4:20).
- Beans per profile with `@Profile`, and a test profile with `@ActiveProfiles` (4:20 to 5:42).
- Keeping the production password out of every committed file (5:42 to 6:37).

The part about this topic runs from 5:42 to 6:37. It matches part of objective o1.

## Gaps against the objectives

- o1: relaxed binding of a secret from an environment variable is unconfirmed.
- o2: failing fast when a required secret is missing is not covered.
- o3: logs, error messages and rotating a committed secret are not covered.

## Alternates

- Spring Universe, "Spring Boot 4 Configuration: application.yml, Property Precedence and @ConfigurationProperties", https://www.youtube.com/watch?v=tn6wQ83HbXQ, 7:49 (469 s), 2026. The rule for turning a property into an environment variable name (o1) and validation that stops a bad setting at startup (close to o2). It is the video for the configuration topic, from a new channel with very few subscribers.

## Rejected

- Dan Vega, "Spring Boot Environment Variables Explained (Secure Your API Keys!)", https://www.youtube.com/watch?v=rQV76dufxz4: the workbook candidate (segment 3:58 to 16:30). The whole video is 16:30, which exceeds the 14-minute budget.
- Codersee, "Fail Spring Boot App on Missing Environment Variables", https://www.youtube.com/watch?v=6hAGbp8I5ow: 18:55 exceeds the budget, although its title matches o2.
