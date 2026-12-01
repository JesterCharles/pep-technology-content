---
title: 12 Logging BEST Practices in 12 minutes
channel: Better Stack
url: https://www.youtube.com/watch?v=I2mWnh66Bkg
runtimeMinutes: 12
embeddable: true
checkedAt: 2026-12-01
covers:
  - Four levels (info, warning, error, fatal) with examples; production apps usually run at info and raise the detail when hunting a bug (1:07 to 2:25)
  - "Securing logs: logs hold user ids, IP addresses, queries and internal error details; limit who can read them and keep sensitive data out of them in the first place, for example by logging only a user's id rather than the whole user object (8:17 to 10:04)"
gaps:
  - "o1: debug and trace are not explained; no Java, SLF4J or Spring code; logging.level properties per package are not shown"
  - "o2: Spring Boot's default console line is not read"
cautions:
  - Better Stack, published 2024-11-17; a logging vendor's language-neutral best-practice video; 286,238 views when checked
  - Its levels list includes a fatal level; SLF4J has trace, debug, info, warn and error, and no fatal (Boot's logging.level accepts FATAL but maps it to ERROR on Logback)
  - "At 8:26 it calls its advice 'security by obscurity', a phrase usually used for a weak practice; the sound point for this topic is the one it makes from 9:11: keep secrets and personal data out of log messages in the first place"
  - Its runtime equals the 12-minute budget exactly
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Logging Like a Pro in Spring Boot: SLF4J, Logback, Log4j2 EXPLAINED! (codippa)"
    url: https://www.youtube.com/watch?v=CvoiLGK3hNM
    reason: 6:56 (416 s), 2025. Why SLF4J sits in front of Logback (o1), then MDC, JSON logs, rotation and async logging beyond this topic; captions not reviewed
  - title: Logback vs SLF4J vs Log4J2 - what is the difference? Java Brains Brain Bytes (Java Brains)
    url: https://www.youtube.com/watch?v=SWHYrCXIL38
    reason: 9:38, 2019. The SLF4J facade and its back ends; captions not reviewed
rejected:
  - title: Java Spring Boot Logging Tutorial with Demonstration (Think Constructive)
    url: https://www.youtube.com/watch?v=VT5PhL0iaNc
    reason: 24:45 (1485 s) exceeds the 12-minute budget. Workbook pick (segment 6:41 to 14:40)
  - title: How to do logging in Spring Boot - Brain Bytes (Java Brains)
    url: https://www.youtube.com/watch?v=lGrcZsw-hKQ
    reason: 13:46 exceeds the 12-minute budget
---

# Video: 12 Logging BEST Practices in 12 minutes

Better Stack, 12:00 (720 s), https://www.youtube.com/watch?v=I2mWnh66Bkg.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 1:07 to 2:25 and 8:17 to 10:04 of the 12:00 video: 3.08 optional watch minutes. The first range reviews the level meanings from Java Foundations Logging; the second, on keeping secrets and personal data out of logs, is the part that serves this topic (o3). The rest (structured logging, performance and sampling, central storage and retention) is beyond this topic.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Four levels (info, warning, error, fatal) with examples; production apps usually run at info and raise the detail when hunting a bug (1:07 to 2:25).
- Securing logs: logs hold user ids, IP addresses, queries and internal error details; limit who can read them and keep sensitive data out of them in the first place, for example by logging only a user's id rather than the whole user object (8:17 to 10:04).

## Gaps against the objectives

- o1: debug and trace are not explained; no Java, SLF4J or Spring code; logging.level properties per package are not shown.
- o2: Spring Boot's default console line is not read.

## Cautions

- Better Stack, published 2024-11-17; a logging vendor's language-neutral best-practice video; 286,238 views when checked.
- Its levels list includes a fatal level; SLF4J has trace, debug, info, warn and error, and no fatal (Boot's logging.level accepts FATAL but maps it to ERROR on Logback).
- At 8:26 it calls its advice 'security by obscurity', a phrase usually used for a weak practice; the sound point for this topic is the one it makes from 9:11: keep secrets and personal data out of log messages in the first place.
- Its runtime equals the 12-minute budget exactly.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- codippa, "Logging Like a Pro in Spring Boot: SLF4J, Logback, Log4j2 EXPLAINED!", https://www.youtube.com/watch?v=CvoiLGK3hNM: 6:56 (416 s), 2025. Why SLF4J sits in front of Logback (o1), then MDC, JSON logs, rotation and async logging beyond this topic; captions not reviewed.
- Java Brains, "Logback vs SLF4J vs Log4J2 - what is the difference? Java Brains Brain Bytes", https://www.youtube.com/watch?v=SWHYrCXIL38: 9:38, 2019. The SLF4J facade and its back ends; captions not reviewed.

## Rejected

- Think Constructive, "Java Spring Boot Logging Tutorial with Demonstration", https://www.youtube.com/watch?v=VT5PhL0iaNc: 24:45 (1485 s) exceeds the 12-minute budget. Workbook pick (segment 6:41 to 14:40).
- Java Brains, "How to do logging in Spring Boot - Brain Bytes", https://www.youtube.com/watch?v=lGrcZsw-hKQ: 13:46 exceeds the 12-minute budget.
