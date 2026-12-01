---
title: "Custom Exceptions in Java: When and How"
channel: LearnForgeX
url: https://www.youtube.com/watch?v=U9Dhj4vdEP0
runtimeMinutes: 4.7
embeddable: true
checkedAt: 2026-12-01
covers:
  - A custom exception is a class that extends Exception (checked) or RuntimeException (unchecked) (chapter What Is a Custom Exception?, 0:11)
  - Why a specific type beats matching on a message string (chapter Why Does It Exist?, 0:30)
  - InsufficientFundsException thrown when a withdrawal exceeds the balance, declared with throws and caught in main (chapter A Minimal Custom Exception, 0:58)
  - Extra context in a field with a getter (chapter Carrying Extra Context, 1:38)
  - The four public Throwable constructor shapes, including message with cause, and wrapping an IllegalStateException so its cause stays attached (chapter Matching Built-in Constructor Shapes, 2:04)
  - A small base exception class with two subclasses (chapter Building Your Own Exception Hierarchy, 2:37)
gaps:
  - The wrapping example wraps an IllegalStateException rather than a low-level I/O exception, and printing the cause with getCause or a Caused by line is shown only as output (objective o3, in part)
cautions:
  - Very small, new educator channel (LearnForgeX), published 2026-11-12; part 7 of an eight-part exceptions series
  - The exception-hierarchy chapter (2:37) goes beyond this topic
  - It refers back to the series' throw and throws lesson for the wrapping pattern
  - Fit was judged from the creator's chapter markers, the description and the video's caption track; the video was not watched end to end
alternates: []
rejected:
  - title: "#81 Custom Exception in Java (Telusko)"
    url: https://www.youtube.com/watch?v=V_jVp6WdW0Y
    reason: 3:30 (210 s). Workbook candidate. Per its captions it extends Exception and passes a message to super, but it never adds a cause constructor or wraps a cause (o1 in part, o3 not covered), and the exception it throws is not tied to a business rule
---

# Video: Custom Exceptions in Java: When and How

LearnForgeX, 4:39 (279 s), https://www.youtube.com/watch?v=U9Dhj4vdEP0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: extending `Exception` or `RuntimeException` (0:11), an `InsufficientFundsException` for a withdrawal over the balance (0:58), a field for extra context (1:38), the four public constructor shapes including message with cause, and wrapping a cause (2:04).
It matches objectives o1, o2 and o3.

## Gaps against the objectives

- o1: covered.
- o2: covered.
- o3: the wrapped exception is an `IllegalStateException`, not a low-level I/O failure.

## Alternates

None recorded.

## Rejected

- Telusko, "#81 Custom Exception in Java", https://www.youtube.com/watch?v=V_jVp6WdW0Y: the workbook candidate. It passes a message to `super`, but it has no cause constructor and does no wrapping.
