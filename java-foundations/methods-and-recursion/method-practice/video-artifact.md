---
title: "Clean Code in Java: Extract Method and Streams"
channel: I'll Be Backend
url: https://www.youtube.com/watch?v=Mlq_qHkKYTo
runtimeMinutes: 4.13
embeddable: true
checkedAt: 2026-12-01
covers:
  - A grocery-checkout method that does four jobs (0:00 to 1:18)
  - Extracting one method per job and splitting a variable that meant two things (1:18 to 2:31)
  - "The payoff: a new member discount lands in the right place (2:31 to 2:59)"
  - A Java bonus that uses streams (2:59 to 3:24)
  - A recap of when to use and when to skip Extract Method (3:24 to 4:08)
gaps:
  - "o2: testing a method with ordinary, boundary and invalid inputs is not covered"
  - "o3: the video splits one long method into one method per job; merging duplicated code into one reusable method is not named, checking that behavior is unchanged is unconfirmed, and the payoff (2:31) then adds a new discount"
cautions:
  - Third-party channel (I'll Be Backend); the video was published 2026-10-14
  - The Java bonus (2:59) uses streams, which a later course teaches; the Split Variable refactoring also goes beyond this topic
  - Fit was judged from the video description and the chapter markers on its YouTube watch page (YouTube generates some markers automatically); captions were not read and the video was not watched end to end
alternates: []
rejected: []
---

# Video: Clean Code in Java: Extract Method and Streams

I'll Be Backend, 4:08 (248 s), https://www.youtube.com/watch?v=Mlq_qHkKYTo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and chapter markers: one method doing four jobs (0:00), extracting one method per job (1:18), the payoff (2:31), a streams bonus (2:59) and a recap (3:24).
It matches objective o1 and part of o3.

## Gaps against the objectives

- o2: testing a method with ordinary, boundary and invalid inputs is not covered.
- o3: the video splits one long method into one method per job; merging duplicated code into one reusable method is not named, checking that behavior is unchanged is unconfirmed, and the payoff (2:31) then adds a new discount.

## Alternates

- None recorded: only the workbook candidate was inspected for this topic.

## Rejected

- None: the workbook candidate was live, public, embeddable and within the topic's minute budget, and no other inspected video was set aside.
