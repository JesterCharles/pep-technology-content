---
title: Checked vs Unchecked Exceptions in Java
channel: Java Guides
url: https://www.youtube.com/watch?v=yuP4v7JM8PI
runtimeMinutes: 4.3
embeddable: true
checkedAt: 2026-12-01
covers:
  - Checked exceptions are checked at compile time and must be caught or declared with throws; unchecked ones are not (chapter Definition, 0:18)
  - The hierarchy rule, that a subclass of Exception that is not a RuntimeException is checked (0:18 to 1:12)
  - The compiler enforcing handling for checked exceptions only (chapter Difference, 1:12)
  - Examples, IOException and SQLException against NullPointerException, ArrayIndexOutOfBoundsException and ArithmeticException (chapter Examples, 1:44)
  - Recoverable failures against programming bugs, and when each kind fits (chapters Unchecked Exceptions, 2:14, and Real World Usage, 3:17)
  - Catch or declare, for every caller of a method that throws a checked exception (chapter Handling Checked Exceptions, 2:52)
gaps:
  - Error and its subclasses, which are also unchecked, are not mentioned; the hierarchy is told from Exception down, not from Throwable (objective o1, in part)
  - No code is compiled on screen, so the compiler error for an unhandled checked exception is described, not shown (objective o2, in part)
cautions:
  - Third-party educator channel (Java Guides), published 2025-06-11
  - It is narrated over comparison-table slides rather than an IDE
  - At 0:53 and 3:52 it treats unchecked as meaning RuntimeException; Error and its subclasses are unchecked too (JLS 11.1.1). At 3:44 it calls checked exceptions compile-time exceptions; both kinds are thrown while the program runs, and the compiler only checks that checked ones are caught or declared
  - Fit was judged from YouTube's auto-generated chapters, the description and the video's auto-generated caption track; the video was not watched end to end
alternates:
  - title: Checked vs Unchecked Exceptions in Java (LearnForgeX)
    url: https://www.youtube.com/watch?v=7sXa5FGjEko
    reason: 5:43 (343 s). Part 4 of the same eight-part exceptions series as this module's try/catch and custom-exception videos; captions not reviewed
rejected: []
---

# Video: Checked vs Unchecked Exceptions in Java

Java Guides, 4:18 (258 s), https://www.youtube.com/watch?v=yuP4v7JM8PI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: the compile-time rule (0:18), the `Exception` against `RuntimeException` hierarchy, common examples of each kind (1:44), catch or declare (2:52), and when each kind fits (3:17).
It matches objectives o1, o2 and o3.

## Gaps against the objectives

- o1: `Error` is not mentioned as unchecked.
- o2: the compiler error is described, not shown.
- o3: covered.

## Alternates

- LearnForgeX, "Checked vs Unchecked Exceptions in Java", https://www.youtube.com/watch?v=7sXa5FGjEko, 5:43 (343 s). Part 4 of the same series as this module's try/catch and custom-exception videos.

## Rejected

None.
