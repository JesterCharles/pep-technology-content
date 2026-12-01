---
title: "SQL ORDER BY Explained: ASC, DESC, Multiple Columns, NULLS FIRST/LAST and Ties"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=mlcaJ9tTPjU
runtimeMinutes: 8.37
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o2: ORDER BY ascending (the default) and DESC (chapter at 0:33), then several sort keys, each with its own direction, where later keys only break ties (chapter at 3:34)"
  - "o2: NULLS LAST to move a NULL salary to the end of a descending sort, as the lesson's cheat sheet does (chapter at 1:30)"
  - "o3: without ORDER BY a database may return rows in any order (0:00); tied rows come back in no guaranteed order, so add a tie-breaker and end with a unique column such as the primary key (chapter at 4:35)"
gaps:
  - "o1: no WHERE filtering at all - no comparison operators, AND, OR, IN, BETWEEN or LIKE (see the alternates)"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent channel, not an official PostgreSQL source; published 2026-10-16"
  - "Shown on PostgreSQL 16 per its description; the course targets PostgreSQL 18, and ORDER BY, NULLS FIRST and NULLS LAST behave the same in both, so the difference does not matter for this topic"
  - "Goes beyond the lesson: NULL placement in MySQL and SQLite and a portable ORDER BY ... IS NULL trick (2:07), and sorting by expressions, aliases, column positions and unselected columns, with the DISTINCT rule (5:34)"
  - "It refers to the channel's earlier and later lessons (DISTINCT, IS NULL, LIMIT and OFFSET) and its own SQL practice sheet; this course's practice editor sorts text by character code, not by a server collation"
  - "No wrong or misleading statements were found in the auto-generated caption track"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL IN and BETWEEN Explained: Lists, Inclusive Ranges, Dates and NULL Traps (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=a3VUoPV1ANM
    reason: "9:39 (579 s). Same channel, PostgreSQL 16; o1 in part: IN as a shorthand for an OR chain and BETWEEN as an inclusive range (chapters at 0:41 and 3:24); = ANY, BETWEEN SYMMETRIC and timestamp ranges go beyond the lesson; judged from the description and chapters"
  - title: "SQL LIKE and Wildcards Explained: %, _, Escaping, ILIKE and Case Sensitivity Across Databases (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=ZxCiCQxyBpI
    reason: "8:31 (511 s). Same channel, PostgreSQL 16; o1 in part: LIKE with the % and _ wildcards (chapters at 0:36 and 2:03); escaping, ILIKE, collations and index performance go beyond the lesson; judged from the description and chapters"
  - title: "SQL WHERE Clause and Comparison Operators: Filter Numbers, Text and Dates (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=vr0Lumfmmus
    reason: "9:01 (541 s). Same channel, PostgreSQL 16; o1 in part: how WHERE keeps or removes each row and the comparison operators on numbers, text and dates (chapters at 0:37 to 4:50); AND and OR are not listed; judged from the description and chapters"
rejected: []
---

# Video: SQL ORDER BY Explained: ASC, DESC, Multiple Columns, NULLS FIRST/LAST and Ties

Prateek Goel | GrowAsEngineers, 8:22 (502 s), https://www.youtube.com/watch?v=mlcaJ9tTPjU.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its chapter markers and caption track: `ORDER BY` ascending by default and with `DESC`, `NULLS LAST` to put a missing value at the end, several sort keys each with its own direction, and why tied rows have no guaranteed order until you add a tie-breaker that ends with a unique column such as the primary key.
Matches objectives o2 and o3, on PostgreSQL 16 (the course targets PostgreSQL 18; this behaviour is the same).
Beyond the lesson: NULL placement in MySQL and SQLite, and sorting by expressions, aliases and column positions.

## Gaps against the objectives

- o1: no `WHERE` filtering at all; the first two alternates cover `IN`, `BETWEEN` and `LIKE`, and the third covers comparison operators.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL IN and BETWEEN Explained: Lists, Inclusive Ranges, Dates and NULL Traps (PostgreSQL)", https://www.youtube.com/watch?v=a3VUoPV1ANM, 9:39 (579 s). `IN` and inclusive `BETWEEN` for o1; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "SQL LIKE and Wildcards Explained: %, _, Escaping, ILIKE and Case Sensitivity Across Databases", https://www.youtube.com/watch?v=ZxCiCQxyBpI, 8:31 (511 s). `LIKE` with `%` and `_` for o1; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "SQL WHERE Clause and Comparison Operators: Filter Numbers, Text and Dates (PostgreSQL)", https://www.youtube.com/watch?v=vr0Lumfmmus, 9:01 (541 s). How `WHERE` decides and the comparison operators for o1; `AND` and `OR` are not listed; judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 14-minute budget and covers the sorting half of the topic (o2 and o3).
