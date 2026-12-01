---
title: How to choose the right FetchType to avoid Hibernate performance issues
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=1X3IKf-J65c
runtimeMinutes: 9.67
embeddable: true
checkedAt: 2026-12-01
covers:
  - The default FetchType of each association type (1:26 to 2:26)
  - Setting the non-default fetch type on each association, and when Hibernate loads associated data (2:26 to 6:12)
  - Why FetchType.LAZY is the recommended choice (6:12 to the end)
  - A logging configuration that makes these fetching problems visible, per its description (no time given)
gaps:
  - "o2: LazyInitializationException, its stack trace and where the session closed are not named in its chapters or description"
  - "o3: fetching an association explicitly for one use case is not named in its chapters; unconfirmed"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2024-10-10
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: "LazyInitializationException: What it is and the best way to fix it (Thorben Janssen)"
    url: https://www.youtube.com/watch?v=6p-fuwVxryg
    reason: "9:57, 2020. The workbook's second candidate: a LazyInitializationException example (1:06), bad advice to avoid (1:39) and fixes with entity graphs (5:41 to 7:41), which covers o2 and o3"
rejected: []
---

# Video: How to choose the right FetchType

Thorben Janssen, 9:40 (580 s), https://www.youtube.com/watch?v=1X3IKf-J65c.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- The default `FetchType` of each association type (1:26 to 2:26).
- Setting the non-default fetch type on each association, and when Hibernate loads associated data (2:26 to 6:12).
- Why `FetchType.LAZY` is the recommended choice (6:12 to the end).
- A logging configuration that makes these fetching problems visible, per its description (no time given).

It matches objective o1.

## Gaps against the objectives

- o2: `LazyInitializationException` is not named in its chapters or description.
- o3: an explicit fetch for one use case is unconfirmed.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2024-10-10.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Thorben Janssen, "LazyInitializationException: What it is and the best way to fix it", https://www.youtube.com/watch?v=6p-fuwVxryg, 9:57 (597 s), 2020. The workbook's second candidate: a `LazyInitializationException` example (1:06), bad advice to avoid (1:39) and fixes with entity graphs (5:41 to 7:41), which covers o2 and o3.

## Rejected

None. The workbook candidate is live, embeddable and within the 12-minute budget.
