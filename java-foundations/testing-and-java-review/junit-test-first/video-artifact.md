---
title: Test-Driven Development Part 4 | Triple A Rule | Setting Up and Tearing Down Tests | TDD | Geekific
channel: Geekific
url: https://www.youtube.com/watch?v=haHxV2dh914
runtimeMinutes: 10.0
embeddable: true
checkedAt: 2026-12-01
covers:
  - Tests that create an object, do something to it and check the result, on the BankAccount class from earlier episodes (chapter The Triple A Rule, 0:17 to 0:52)
  - The Triple A rule, arrange the data, act on it, assert the result, and that each step may take more than one line (0:52 to 1:27)
  - Asserting a returned value directly with assertEquals, against asserting a side effect on the object (1:27 to 2:02)
  - Writing an assertThrows test first for a negative deposit amount, then the code that throws, and running it green (chapter Dealing with Incorrect Input, 2:03 to 2:56)
  - A recap, with one test class per class and self-contained test methods that each follow arrange, act, assert (2:56 to 3:56)
gaps:
  - The test is written before the code, but a failing (red) run is not shown; red-green-refactor is only recalled from an earlier episode (objective o1, in part)
  - assertTrue is not shown; arrange, act and assert are shown with assertEquals (objective o2, in part)
  - assertThrows gets about 30 seconds, with no failing assertThrows run (objective o3, in part)
cautions:
  - Third-party educator channel (Geekific), published 2022-04-30, part 4 of a TDD series; it continues the BankAccount class and tests from earlier episodes
  - Watch 0:17 to 3:56; @BeforeEach and @AfterEach (3:56) and the testing Q&A (6:05) go beyond this topic
  - At 2:20 it says assertThrows passes only for that specific exception and no other kind; it also passes when a subclass of the expected exception is thrown, as the page says (assertThrowsExactly checks the exact type)
  - It throws NumberFormatException for a negative amount; that exception is meant for text that cannot be parsed as a number, and IllegalArgumentException is the usual choice for a bad argument
  - The course uses JUnit 6.1.3; assertEquals and assertThrows from org.junit.jupiter.api.Assertions keep the same form in JUnit 6
  - Fit was judged from the creator's chapter markers, the description and the video's English caption track; the video was not watched end to end
alternates: []
rejected:
  - title: JUnit 5 Basics 14 - Asserting exceptions with assertThrows (Java Brains)
    url: https://www.youtube.com/watch?v=Q29PFZhErUU
    reason: 7:38 (458 s). Workbook candidate. Per its captions it covers assertThrows in depth, including the optional message (5:51) and a deliberately failing run with the wrong expected type (6:45 to 7:38), but only objective o3; test-first and arrange-act-assert are left to earlier episodes of its series
---

# Video: Test-Driven Development Part 4

Geekific, 10:00 (600 s), https://www.youtube.com/watch?v=haHxV2dh914.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the assigned segment is 0:17 to 3:56. It covers the Triple A rule (0:52), asserting a returned value with `assertEquals` (1:27), and an `assertThrows` test written before the code (2:03).
It matches objectives o1, o2 and o3, each in part.

## Gaps against the objectives

- o1: the test comes first, but no failing run is shown.
- o2: `assertTrue` is not shown.
- o3: `assertThrows` is shown briefly, with no failing run.

## Alternates

None.

## Rejected

- Java Brains, "JUnit 5 Basics 14 - Asserting exceptions with assertThrows", https://www.youtube.com/watch?v=Q29PFZhErUU: the workbook candidate. It covers `assertThrows` (o3) only.
