---
title: "SQL LEFT JOIN and RIGHT JOIN Explained: NULLs, Unmatched Rows and COUNT (PostgreSQL)"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=HJ06ZiZYs_o
runtimeMinutes: 8.33
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1 in part: an inner join of customers to orders returns only matching pairs, so Ethan, who has never ordered, vanishes (chapter at 0:39); a LEFT JOIN starts with the same ON condition and the same matching pairs (chapter at 1:03)"
  - "o2: LEFT JOIN keeps every row of the left table, adding one NULL-filled row for each left row with no match, while an unmatched right-table row is still dropped (chapter at 1:03), and how to read those NULLs - every right-table column is NULL, so take keys from the preserved table (chapter at 2:24)"
  - "o3 in part: the opening request, every customer with an order count so the ones with no orders can be emailed, shows when an inner join loses rows a report needs and a LEFT JOIN keeps them (0:00 and 0:39); no report where INNER JOIN is the better choice is shown"
gaps:
  - "o1: the INNER JOIN ... ON syntax itself is recalled from the channel's previous lesson rather than taught; a shared column (customer_id) is picked through a table qualifier at 2:48-3:03, but the ambiguous-column error for an unqualified shared name is not shown (see the first alternate)"
  - "o3: only a report that needs LEFT JOIN is shown; no report where INNER JOIN is the right choice"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent channel, not an official PostgreSQL source; published 2026-10-16"
  - "Shown on PostgreSQL 16 per its description; the course targets PostgreSQL 18, and joins behave the same in both, so the difference does not matter for this topic"
  - "Goes beyond the lesson: RIGHT JOIN (3:57), which the lesson does not teach, and COUNT of a right-table column versus COUNT(*) after a LEFT JOIN, with COALESCE for zero totals (6:22); finding unmatched rows with IS NULL (5:36) previews the next topic, anti-joins"
  - "At 3:44 and 5:27 it mentions 'the site's in-browser engine', which follows SQLite and sorts NULLs first; that is the growasengineers.com practice editor, not this course's practice editor, and PostgreSQL sorts NULLs last in ascending order as the video also says"
  - "No wrong or misleading statements about PostgreSQL were found in the auto-generated caption track"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL INNER JOIN Row by Row: ON, Aliases, USING and Ambiguous Columns (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=uhUbY7jO46s
    reason: "8:04 (484 s). Same channel, PostgreSQL 16, the lesson before the chosen video; o1: INNER JOIN syntax and ON, one output row per matching pair, unmatched rows dropping out on both sides, table aliases and the ambiguous-column error (chapters at 0:37 to 5:16); USING goes beyond the lesson; judged from the description and chapters"
  - title: "INNER JOIN and LEFT JOIN | Six Minutes: SQL, Part 16 (Six Minutes)"
    url: https://www.youtube.com/watch?v=BfQHLByv05k
    reason: "5:53 (353 s). Independent; o1 and o2 in one short video: JOIN ... ON keeps only matching pairs, then LEFT JOIN fills the right table's columns with NULL (chapters at 0:39 and 3:49); shown in SQLite rather than PostgreSQL, though the syntax is the same; judged from the description and chapters"
rejected: []
---

# Video: SQL LEFT JOIN and RIGHT JOIN Explained: NULLs, Unmatched Rows and COUNT (PostgreSQL)

Prateek Goel | GrowAsEngineers, 8:20 (500 s), https://www.youtube.com/watch?v=HJ06ZiZYs_o.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its chapter markers and caption track: an inner join that loses the customer with no orders, then a `LEFT JOIN` built pair by pair that keeps him as a NULL-filled row, and how to read those NULLs, taking keys from the preserved table.
Matches objective o2, and o1 and o3 in part, on PostgreSQL 16 (the course targets PostgreSQL 18; this behaviour is the same).
Beyond the lesson: `RIGHT JOIN`, and counting after a `LEFT JOIN`; finding unmatched rows with `IS NULL` previews the next topic.
When it mentions "the site's in-browser engine" (3:44 and 5:27), it means the growasengineers.com editor, which is SQLite, not this course's practice editor.

## Gaps against the objectives

- o1: the `INNER JOIN ... ON` syntax is recalled rather than taught, and a shared column is qualified (2:48) but the ambiguous-column error is not shown; the first alternate covers both.
- o3: only a report that needs `LEFT JOIN` is shown; no report where `INNER JOIN` is the right choice.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL INNER JOIN Row by Row: ON, Aliases, USING and Ambiguous Columns (PostgreSQL)", https://www.youtube.com/watch?v=uhUbY7jO46s, 8:04 (484 s). o1, including table aliases and the ambiguous-column error; judged from the description and chapters.
- Six Minutes, "INNER JOIN and LEFT JOIN | Six Minutes: SQL, Part 16", https://www.youtube.com/watch?v=BfQHLByv05k, 5:53 (353 s). o1 and o2 in one short video, shown in SQLite rather than PostgreSQL; judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 14-minute budget and covers o2, and o1 and o3 in part.
