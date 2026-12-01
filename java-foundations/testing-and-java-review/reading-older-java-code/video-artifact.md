---
title: Modern Java Explained ✨ | Lambdas, Streams, Records & More
channel: Yash Somani
url: https://www.youtube.com/watch?v=yWPgg87kWOg
runtimeMinutes: 5.9
embeddable: true
checkedAt: 2026-12-01
covers:
  - Java 8 as the start of the change, with functional interfaces and an anonymous inner class rewritten as a one-line lambda (0:26 to 1:35)
  - The Stream API as a filter, map and collect pipeline (1:35 to 2:15)
  - Records replacing a hand-written data class (2:15 to 2:40)
  - Text blocks, switch expressions, var and sealed classes (2:40 to 3:54)
  - The module system (Java 9), the java.time API (Java 8), List.of and Map.of, and default methods (3:54 to 5:21)
gaps:
  - Most features are not tied to the release that added them; only Java 8, for lambdas and java.time, and Java 9, for modules, are named (objective o1, in part)
  - Rewriting an anonymous class as a lambda is shown on a slide; a colon switch is described but its rewrite is not worked through (objective o2, in part)
  - Predicting whether a Java 8, 11 or 17 example compiles on JDK 25 is not covered (objective o3)
cautions:
  - Independent channel (Yash Somani), published 2025-08-30; narrated over slides, with no code run
  - Watch 0:26 to 3:38, skipping the Stream API (1:35 to 2:15); sealed classes, modules, java.time, collection factories and default methods (3:38 onward) go beyond this topic
  - Releases it does not name: default methods 8, List.of and Map.of 9, var 10, switch expressions 14, text blocks 15, records 16, sealed classes 17; the page gives the ones this topic needs
  - The older forms it shows, such as anonymous classes, colon switches and hand-written data classes, still compile on JDK 25; the video presents them as dated, not invalid
  - It calls a record perfectly immutable; a record's fields are final, but an object it holds, such as a List, can still change
  - Fit was judged from the description and the video's auto-generated caption track; the video was not watched end to end
alternates: []
rejected: []
---

# Video: Modern Java Explained

Yash Somani, 5:56 (356 s), https://www.youtube.com/watch?v=yWPgg87kWOg.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and captions: lambdas replacing anonymous classes since Java 8 (0:42), streams (1:35), records (2:15), text blocks, switch expressions, `var` and sealed classes (2:40), then modules, `java.time`, collection factories and default methods (3:54).
It matches objectives o1 and o2 in part.

## Gaps against the objectives

- o1: most features are not tied to their release.
- o2: only the anonymous-class-to-lambda rewrite is shown.
- o3: the JDK 25 compile prediction is not covered.

## Alternates

None recorded; the workbook selected one candidate for this topic.

## Rejected

None.
