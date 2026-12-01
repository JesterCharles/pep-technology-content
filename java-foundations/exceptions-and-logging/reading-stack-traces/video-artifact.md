---
title: "How to read Java stack traces efficiently - Tips & Tricks #006 | Vlogs"
channel: Marco Behler
url: https://www.youtube.com/watch?v=PFSJlZgNJXM
runtimeMinutes: 6.3
embeddable: true
checkedAt: 2026-12-01
covers:
  - A long, nested stack trace from an application that fails at startup (auto-generated chapter How to read a stack trace, 0:17 to 1:18)
  - A rule of thumb, read the first line, skip the middle and find the root cause at the bottom of the chain (1:18 to 2:07)
  - Telling your own code from library code in the frames, using IntelliJ's colouring (2:16 to 2:55)
  - How a root cause is wrapped again and again as it bubbles up, so the top exception is not the real problem (2:55 to 5:54)
gaps:
  - The example is a Spring Boot and Hibernate startup failure, not a small program, so the first frame of the learner's own code is pointed out in an IDE rather than traced line by line (objective o1, in part)
  - The narration never names the Caused by: marker; it finds the root cause at the bottom of a Spring log and at the far right of a nested message (objective o2, in part)
  - Helpful NullPointerException messages are not covered (objective o3)
cautions:
  - Third-party channel of an independent Java trainer (Marco Behler), published 2019-03-18
  - Watch 0:17 to 6:02; the intro and outro are not needed
  - Spring bean, Hibernate query and IntelliJ details are ahead of this course; follow the reading habit, not the framework names
  - Its skip-the-middle rule is for long framework traces: skip library frames, not your own. In your own programs the first line of your code usually sits just below any JDK frames, and the root cause is the last Caused by: section
  - Fit was judged from YouTube's auto-generated chapters, the description and the video's auto-generated caption track; the video was not watched end to end
alternates:
  - title: What Is an Exception in Java? Reading a Stack Trace (LearnForgeX)
    url: https://www.youtube.com/watch?v=PeMGWug2QIk
    reason: 6:04 (364 s). Part 1 of the eight-part exceptions series used elsewhere in this module. Per its captions it reads a small program's trace, with the class and message on the first line, the first frame at validateQuantity where the exception was thrown, then the calling frames processOrder and main (o1, 3:38 to 4:05); cause is defined but no Caused by chain is shown
rejected: []
---

# Video: How to read Java stack traces efficiently

Marco Behler, 6:20 (380 s), https://www.youtube.com/watch?v=PFSJlZgNJXM.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the assigned segment is 0:17 to 6:02. It covers reading the first line, skipping library frames, finding the root cause at the bottom (1:18), and how each wrapping layer hides the original problem (2:55).
It matches objectives o1 and o2, each in part.

## Gaps against the objectives

- o1: the first frame of your own code is pointed out in an IDE, not traced in a small program.
- o2: in part; the root cause is found at the bottom of a Spring log, and the Caused by: marker is not named in the narration.
- o3: helpful `NullPointerException` messages are not covered.

## Alternates

- LearnForgeX, "What Is an Exception in Java? Reading a Stack Trace", https://www.youtube.com/watch?v=PeMGWug2QIk, 6:04 (364 s). Reads a small program's trace, first line and frames (o1), per its captions; no Caused by chain.

## Rejected

None.
