---
title: "SQL COALESCE and NULLIF Explained: Default Values, Type Errors and Safe Division (PostgreSQL)"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=WfTtt3e-zfI
runtimeMinutes: 8.37
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o2: COALESCE returns its first non-NULL argument, fixing a total pay that turns NULL when a bonus is missing (chapter at 0:36), several fallbacks checked left to right (chapter at 1:48), and a display default such as 'unassigned' for a missing department (chapter at 2:42)"
  - "o3 in part: COALESCE written out as the CASE expression it stands for, and when to reach for CASE instead - ranges, other columns or several conditions (chapter at 6:23)"
gaps:
  - "o1: comparing a value with NULL and filtering with IS NULL and IS NOT NULL are not taught; the opening (0:00) only recalls that adding a NULL bonus makes the sum NULL (see the first alternate)"
  - "o3: no CASE expression with several WHEN branches derives a labelled column; CASE appears only as the long form of COALESCE (see the second alternate)"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent channel, not an official PostgreSQL source; published 2026-10-16"
  - "Shown on PostgreSQL 16 per its description; the course targets PostgreSQL 18, and COALESCE, NULLIF and CASE behave the same in both, so the difference does not matter for this topic"
  - "Goes beyond the lesson: COALESCE argument types and the type errors (3:42), NULLIF and safe division (4:48), and MySQL IFNULL, SQL Server ISNULL and Oracle NVL (inside the 6:23 chapter)"
  - "At 4:20 and 5:51 it says 'the GrowAsEngineers editor' or 'practice editor' is more permissive than PostgreSQL (it runs a mixed-type COALESCE and returns NULL for division by zero); that is the channel's own site, not this course's practice editor, and real PostgreSQL raises both errors"
  - "No wrong or misleading statements about PostgreSQL were found in the auto-generated caption track"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL IS NULL and IS NOT NULL: Why = NULL Never Matches (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=9dyRl9TIxrQ
    reason: "8:03 (483 s). Same channel, PostgreSQL 16; o1: why = NULL never matches, IS NULL and IS NOT NULL in WHERE, and the not-equal filter that silently drops NULL rows (chapters at 1:36, 2:31 and 3:22); IS DISTINCT FROM goes beyond the lesson; judged from the description and chapters"
  - title: "SQL CASE WHEN Explained: Searched vs Simple CASE, ELSE, NULLs and Branch Types (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=BNYP4np4L4E
    reason: "8:05 (485 s). Same channel, PostgreSQL 16; o3: a searched CASE that labels salary bands, first match wins, no ELSE means NULL, and a NULL input falling through to ELSE (chapters at 0:36, 2:04 and 2:42); CASE in ORDER BY and inside aggregates goes beyond the lesson; judged from the description and chapters"
rejected: []
---

# Video: SQL COALESCE and NULLIF Explained: Default Values, Type Errors and Safe Division (PostgreSQL)

Prateek Goel | GrowAsEngineers, 8:22 (502 s), https://www.youtube.com/watch?v=WfTtt3e-zfI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its chapter markers and caption track: `COALESCE` returning its first non-NULL argument, several fallbacks checked from left to right, display defaults for missing values, and `COALESCE` written out as the `CASE` expression it stands for.
Matches objective o2, and o3 only in part, on PostgreSQL 16 (the course targets PostgreSQL 18; this behaviour is the same).
Beyond the lesson: argument types and type errors, `NULLIF` and safe division, and other databases' `IFNULL`, `ISNULL` and `NVL`.
When it says the GrowAsEngineers editor is more permissive (4:20 and 5:51), it means the channel's own site, not this course's practice editor.

## Gaps against the objectives

- o1: comparisons with NULL and `IS NULL` / `IS NOT NULL` filtering are not taught; the first alternate covers them.
- o3: no multi-branch `CASE` that labels rows; the second alternate covers it.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL IS NULL and IS NOT NULL: Why = NULL Never Matches (PostgreSQL)", https://www.youtube.com/watch?v=9dyRl9TIxrQ, 8:03 (483 s). o1; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "SQL CASE WHEN Explained: Searched vs Simple CASE, ELSE, NULLs and Branch Types (PostgreSQL)", https://www.youtube.com/watch?v=BNYP4np4L4E, 8:05 (485 s). o3, including how a NULL input falls through to `ELSE`; judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 13-minute budget and covers o2; two searches turned up no PostgreSQL video whose title covers all three objectives.
