---
title: "Java try, catch, finally: How Exceptions Are Handled"
channel: LearnForgeX
url: https://www.youtube.com/watch?v=-VnvjIQDu7Y
runtimeMinutes: 6.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - A try block marks code that might throw, and a catch block handles one type; if nothing is thrown every catch is skipped (chapter What Are try and catch?, 0:21)
  - A basic try and catch around a division by zero that returns a fallback value (chapter The Basic try-catch Block, 0:56)
  - Several catch blocks checked top to bottom, the first match wins, and a superclass catch placed before its subclass is a compile error (chapter Multiple catch Blocks, 1:33)
  - Multi-catch with a pipe (chapter Multi-Catch, 2:15)
  - finally runs after success, after a caught exception and when an exception escapes uncaught (chapter finally, 2:41)
  - A return in finally replacing the try or catch return value, and why to avoid it (chapter finally and return, 3:26)
gaps:
  - System.exit, which stops the JVM so a pending finally never runs, is not covered (objective o2, in part)
  - try-with-resources is only mentioned as compiler-written finally cleanup and left to a later video in the series (objective o3)
cautions:
  - Very small, new educator channel (LearnForgeX), published 2026-11-03; part 2 of an eight-part exceptions series
  - The final, finally and finalize chapter (4:16) goes beyond this topic; the quiz at 4:55 checks catch order and finally (o1, o2) and is worth doing
  - Fit was judged from the creator's chapter markers, the description and the video's caption track; the video was not watched end to end
alternates:
  - title: "Java try-with-resources: Close Resources Safely (LearnForgeX)"
    url: https://www.youtube.com/watch?v=lzeWO1ePdtM
    reason: 5:05 (305 s). Part 6 of the same series; its chapters cover AutoCloseable resources, the manual finally problem, closing order and suppressed exceptions (o3); captions not reviewed
  - title: "#84 try with resources in Java (Telusko)"
    url: https://www.youtube.com/watch?v=hVQR0ZHFk-o
    reason: 8:08 (488 s). Workbook second candidate for o3, assigned segment 5:11 to 8:08; captions not reviewed
rejected: []
---

# Video: Java try, catch, finally: How Exceptions Are Handled

LearnForgeX, 6:21 (381 s), https://www.youtube.com/watch?v=-VnvjIQDu7Y.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: `try` and `catch` (0:21), several `catch` blocks matched in order with the superclass-first compile error (1:33), multi-catch (2:15), when `finally` runs (2:41), and a `return` in `finally` overriding the result (3:26).
It matches objectives o1 and o2.

## Gaps against the objectives

- o1: covered.
- o2: covered, except the System.exit case, where finally does not run.
- o3: try-with-resources is left to a later video in the series.

## Alternates

- LearnForgeX, "Java try-with-resources: Close Resources Safely", https://www.youtube.com/watch?v=lzeWO1ePdtM, 5:05 (305 s). `AutoCloseable`, closing order and suppressed exceptions (o3), per its chapters.
- Telusko, "#84 try with resources in Java", https://www.youtube.com/watch?v=hVQR0ZHFk-o, 8:08 (488 s). The workbook's second candidate for o3, segment 5:11 to 8:08.

## Rejected

None.
