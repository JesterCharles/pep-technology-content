---
title: Mocks vs. Fakes vs. Stubs | Mocking in Java | Mock Frameworks | Geekific
channel: Geekific
url: https://www.youtube.com/watch?v=oFBkzrwwwW8
runtimeMinutes: 9.5
embeddable: true
checkedAt: 2026-12-01
covers:
  - Why a unit test isolates one unit from databases, networks and unwritten code (chapter Why do we need Mocks?, 0:08)
  - Replacing a dependency with a hand-written class that returns a pre-arranged response, and one that checks the values it was called with (chapter What are Mock Objects?, 1:35)
  - Fakes, with an in-memory map standing in for a database, against stubs and mocks (chapter Mocks vs. Fakes vs. Stubs, 5:30)
  - Mocking frameworks as the step after hand-written doubles (chapter Mock Frameworks, 8:08)
gaps:
  - Why depending on an interface makes a class testable is not covered; the hand-written double extends the real service class instead of implementing an interface (objective o3)
cautions:
  - Third-party educator channel (Geekific), published 2022-06-04, part of its unit-test and TDD series
  - Watch 0:08 to 8:08; the framework chapter after 8:08 belongs to the Mockito topic
  - Its words differ from the page's: at 5:45 it says fakes return pre-arranged, pre-written responses, which the page calls a stub, and its canned MockFacebookService (3:56) is a stub in the page's terms. Keep the page's definitions: a stub returns canned answers; a fake is a simple working implementation, like the in-memory map at 6:09
  - Fit was judged from the creator's chapter markers, the description and the video's caption track; the video was not watched end to end
alternates: []
rejected: []
---

# Video: Mocks vs. Fakes vs. Stubs

Geekific, 9:30 (570 s), https://www.youtube.com/watch?v=oFBkzrwwwW8.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the assigned segment is 0:08 to 8:08. It covers why tests isolate a unit (0:08), hand-written replacements that return canned results or check their inputs (1:35), and fakes, stubs and mocks compared (5:30).
It matches objectives o1 and o2.

## Gaps against the objectives

- o1: covered.
- o2: covered.
- o3: not covered; the example subclasses the service instead of using an interface.

## Alternates

None recorded; the workbook selected one candidate for this topic.

## Rejected

None.
