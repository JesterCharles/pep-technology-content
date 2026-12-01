---
title: INSERT, UPDATE, and DELETE - PostgreSQL for Developers
channel: The Software Mentor
url: https://www.youtube.com/watch?v=CpmUYGtVh1Y
runtimeMinutes: 2.13
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1 in part: one INSERT can carry many rows in a single VALUES list (chapter at 0:26)"
  - "o2 in part: UPDATE changes only the rows matching its WHERE clause, and a DELETE with no WHERE is legal SQL that removes every row, so a reviewer checks every DELETE for a WHERE (chapters at 0:41 and 1:40)"
  - "o3: RETURNING emits the rows a statement wrote, shown with an INSERT returning its generated ids, an UPDATE and a DELETE (chapters at 0:26 and 1:26)"
gaps:
  - "o1: naming the column list in an INSERT is never mentioned"
  - "o2: previewing the affected rows with a SELECT that uses the same WHERE is not shown"
  - "A two-minute narrated overview; each point gets a sentence or two rather than a worked example"
cautions:
  - "The Software Mentor, an independent channel, not an official PostgreSQL source; published 2026-07-02, part of its PostgreSQL for Developers series"
  - "Labeled 'Made with AI' on its YouTube watch page ('Sounds or visuals were altered or fully generated'); its full auto-generated caption track was read, and its statements are accurate for PostgreSQL 18 apart from the qualifications noted in these cautions"
  - "PostgreSQL, version not stated; the course targets PostgreSQL 18, and INSERT, UPDATE, DELETE and RETURNING work the same way, so the version does not matter for this topic"
  - "The 'Under the hood: MVCC row versions' section (0:54 to 1:25, about a quarter of the video) goes beyond the lesson: heap tuples, xmin and xmax transaction ids and row versions"
  - "At 0:41 it says UPDATE 'rewrites only the columns listed in SET', and at 0:54 that PostgreSQL never edits a row in place but writes a whole new row version; the values of only the SET columns change, but PostgreSQL writes a whole new row version rather than editing the old one in place. At 1:16 it says an xmax stamp marks the old version 'dead', a simplification: the old version stays visible to transactions that still need it"
  - "Its closing rules (1:55-2:03) need two qualifications: 'demand a WHERE on every write statement' applies to UPDATE and DELETE only, since a plain INSERT ... VALUES has no WHERE to demand; and 'reach for RETURNING before adding a redundant SELECT' means a SELECT after the change, so the lesson's preview SELECT before an UPDATE or DELETE is still required. The auto-generated captions garble 'parses' as 'passes' (0:28) and 'batch' as 'bash' (1:59)"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL INSERT Explained: Multi-Row VALUES, DEFAULT, RETURNING and INSERT ... SELECT (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=_qhpmpBWJFA
    reason: "9:02 (542 s). Independent, PostgreSQL 16; o1 and o3 for INSERT: a column list versus positional inserts, multi-row VALUES as one atomic statement, and RETURNING (chapters at 2:16, 3:27 and 6:41); DEFAULT, identity columns and INSERT ... SELECT go beyond this lesson; its description says the channel's own site editor is read-only for this; judged from the description and chapters"
  - title: "SQL UPDATE and DELETE Safely: UPDATE FROM, DELETE USING and the Missing WHERE (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=3FT-DL2pKOE
    reason: "9:57 (597 s). Independent, PostgreSQL 16; o2: UPDATE ... SET ... WHERE, DELETE, the missing WHERE that changes every row, and a safe-change checklist that runs a SELECT with the same WHERE first and uses RETURNING (chapters at 0:45, 2:56, 4:35 and 5:50); UPDATE ... FROM, DELETE ... USING and TRUNCATE go beyond the lesson; its description says the channel's own site editor is read-only for this; judged from the description and chapters"
rejected: []
---

# Video: INSERT, UPDATE, and DELETE - PostgreSQL for Developers

The Software Mentor, 2:08 (128 s), https://www.youtube.com/watch?v=CpmUYGtVh1Y.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-07-02).

## What it covers

Per its chapter markers and caption track: a multi-row `INSERT` with one `VALUES` list, `UPDATE` and `DELETE` limited by `WHERE`, why a `DELETE` with no `WHERE` empties the table, and `RETURNING` to see the rows each statement wrote.
Matches objective o3, and o1 and o2 in part, as a short PostgreSQL overview.
It is labeled "Made with AI" on its YouTube watch page ("Sounds or visuals were altered or fully generated"); its full auto-generated caption track was read, and its statements are accurate for PostgreSQL 18 apart from the qualifications below.
Its "Under the hood: MVCC row versions" section (0:54 to 1:25) goes beyond the lesson; skip it if heap pages and transaction ids are unfamiliar.
Three lines need qualifying: "rewrites only the columns listed in SET" (0:41) means only those values change, since PostgreSQL writes a whole new row version rather than editing the old one in place; "a WHERE on every write statement" (1:57) applies to `UPDATE` and `DELETE`, since a plain `INSERT ... VALUES` has no `WHERE` to demand; and "reach for RETURNING before adding a redundant SELECT" (1:59) means a `SELECT` after the change, so the lesson's preview `SELECT` before an `UPDATE` or `DELETE` is still required.

## Gaps against the objectives

- o1: naming the column list in an `INSERT` is never mentioned.
- o2: previewing the rows with a `SELECT` that uses the same `WHERE` is not shown.
- A two-minute narrated overview; each point gets a sentence or two rather than a worked example.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL INSERT Explained: Multi-Row VALUES, DEFAULT, RETURNING and INSERT ... SELECT (PostgreSQL)", https://www.youtube.com/watch?v=_qhpmpBWJFA, 9:02 (542 s). o1 and o3 for `INSERT`, including why a column list beats positional inserts; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "SQL UPDATE and DELETE Safely: UPDATE FROM, DELETE USING and the Missing WHERE (PostgreSQL)", https://www.youtube.com/watch?v=3FT-DL2pKOE, 9:57 (597 s). o2, including a `SELECT` with the same `WHERE` before the change; judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 14-minute budget and touches all three objectives, though briefly.
