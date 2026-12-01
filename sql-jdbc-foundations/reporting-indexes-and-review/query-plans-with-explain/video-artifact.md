---
title: "What is EXPLAIN ANALYZE? Read any Postgres query plan"
channel: Elite Dev News
url: https://www.youtube.com/watch?v=aoBvHod1tEs
runtimeMinutes: 4.23
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o2: EXPLAIN shows the plan PostgreSQL would use, while EXPLAIN ANALYZE runs the query and prints actual times and row counts next to the estimates (chapter at 0:57)"
  - "o1: reading the plan tree, with Seq Scan and Index Scan among the node types (chapters at 1:29 and 1:52)"
  - "o1: a Seq Scan on 1,000,000 rows becoming an Index Scan after one CREATE INDEX, and Filter versus Index Cond (chapters at 2:20 and 2:44)"
  - "o2: EXPLAIN ANALYZE really modifies data on a DELETE or UPDATE, so wrap it in BEGIN and ROLLBACK (chapters at 3:21 and 4:00)"
gaps:
  - "o1: Index Only Scan and Bitmap Index Scan are not named in the description or chapters"
cautions:
  - "Elite Dev News, an independent developer-education channel, not an official PostgreSQL source; published 2026-09-17"
  - "The PostgreSQL version is not stated. On PostgreSQL 18, EXPLAIN ANALYZE prints Buffers lines by default (so the 'add BUFFERS' tip at 3:21 is already automatic there; EXPLAIN (ANALYZE, BUFFERS OFF) turns it off), shows fractional row counts and reports index lookups on index scan nodes, so your output will have more lines than the video's; the nodes, costs, rows, Filter and Index Cond are read the same way"
  - "Beyond the lesson: the EXPLAIN keywords of other databases (chapter at 0:37), join and sort node types such as Nested Loop, Hash Join and Merge Join (chapter at 1:29), BUFFERS and cold-cache timing (chapter at 3:21), and FORMAT JSON with plan visualizers (chapter at 4:00)"
  - "Its description says a big gap between estimated and actual rows means stale statistics; that is one common cause, not the only one. Its description also says the most-indented node runs first and each parent waits for its children; in PostgreSQL a parent can stop reading from its children early, as a Limit node does, though a parent's cost does include its children's"
  - "A replacement for the workbook candidate, which never shows an index scan and misstates how a Filter works"
  - "Fit was judged from the chapter markers and the description only; no caption track was read and the narration was not checked; the video was not watched"
alternates:
  - title: "What Is a Database Index? Seq Scan vs Index Scan on 200,000 Rows (PostgreSQL EXPLAIN) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=L6AIfcLvlGo
    reason: "7:08 (428 s). Independent, 2026, PostgreSQL 16; its captions confirm a Seq Scan with Rows Removed by Filter becoming an Index Scan with an Index Cond (o1); also this module's video for indexes"
rejected:
  - title: "Understanding Explain and Explain Analyze in PostgreSQL (InterviewBuddies)"
    url: https://www.youtube.com/watch?v=GmX8tjT7UcQ
    reason: "Workbook candidate. 8:11 (491 s), within budget but a poor fit: per its captions no Index Scan is ever shown (o1); it says the filter is applied first and then the sequential scan happens (about 6:42) and calls the rows estimate the rows scanned (about 4:01 and 6:54), contradicting the learner page; and it never shows wrapping EXPLAIN ANALYZE on a data change in BEGIN and ROLLBACK"
  - title: "EXPLAIN Basics: Read a PostgreSQL Query Plan Without Guessing (Case Study Circuit)"
    url: https://www.youtube.com/watch?v=n5E5WkkEB7I
    reason: "Not embeddable: oEmbed returned HTTP 401 and playableInEmbed is false"
  - title: "How to Read EXPLAIN ANALYZE in PostgreSQL: Estimated vs Actual Rows, Loops and Timing (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=Rv5rO8_Stpo
    reason: "8:43 (523 s), within budget; strong on o2 per its description (PostgreSQL 16; a DELETE really deletes rows unless you roll back), but it reads a join plan with loops, startup versus total time and auto_explain, beyond the lesson, and no Index Scan is named in its description or chapters (o1); judged from the description and chapters only"
  - title: "Seq Scan vs Index Scan: Why Postgres Ignored Your Index (Explain Analyze)"
    url: https://www.youtube.com/watch?v=rL1li8Dg9OU
    reason: "6:44 (404 s), within budget; about why the planner leaves a covering index (Index Only Scan, Bitmap Heap Scan, Parallel Seq Scan) with a MySQL section, beyond o1's basic contrast, and no EXPLAIN versus EXPLAIN ANALYZE (o2); judged from the description and chapters only"
  - title: "Reading a Query Plan with EXPLAIN - PostgreSQL for Developers (The Software Mentor)"
    url: https://www.youtube.com/watch?v=aCrSpI08GJg
    reason: "1:52 (112 s). Labeled 'Made with AI' on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; chapters for a Seq Scan, Index Scan vs Index Only Scan and a Filter on a non-indexed column (o1)"
---

# Video: What is EXPLAIN ANALYZE? Read any Postgres query plan

Elite Dev News, 4:14 (254 s), https://www.youtube.com/watch?v=aoBvHod1tEs.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-09-17).

This replaces the workbook candidate, which never shows an index scan and misstates how a Filter works (see Rejected).

## What it covers

Per its chapter markers and description: `EXPLAIN` versus `EXPLAIN ANALYZE`, how to read the plan tree, a `Seq Scan` on 1,000,000 rows becoming an `Index Scan` after `CREATE INDEX`, `Filter` versus `Index Cond`, and the warning that `EXPLAIN ANALYZE` really changes data on a `DELETE` or `UPDATE` unless it is wrapped in `BEGIN` and `ROLLBACK`.
Matches objectives o1 and o2.
No caption track was available, so the narration was not checked.

## Gaps against the objectives

- o1: `Index Only Scan` and `Bitmap Index Scan` are not named.

## Cautions

- Elite Dev News, an independent developer-education channel, not an official PostgreSQL source; published 2026-09-17.
- The PostgreSQL version is not stated. On PostgreSQL 18, `EXPLAIN ANALYZE` prints `Buffers` lines by default (so the "add BUFFERS" tip at 3:21 is already automatic there; `EXPLAIN (ANALYZE, BUFFERS OFF)` turns it off), shows fractional row counts and reports index lookups on index scan nodes, so your output will have more lines than the video's; the nodes, costs, rows, `Filter` and `Index Cond` are read the same way.
- Beyond the lesson: the `EXPLAIN` keywords of other databases (chapter at 0:37), join and sort node types such as `Nested Loop`, `Hash Join` and `Merge Join` (chapter at 1:29), `BUFFERS` and cold-cache timing (chapter at 3:21), and `FORMAT JSON` with plan visualizers (chapter at 4:00).
- Its description says a big gap between estimated and actual rows means stale statistics; that is one common cause, not the only one. Its description also says the most-indented node runs first and each parent waits for its children; in PostgreSQL a parent can stop reading from its children early, as a `Limit` node does, though a parent's cost does include its children's.

## Alternates

- Prateek Goel | GrowAsEngineers, "What Is a Database Index? Seq Scan vs Index Scan on 200,000 Rows (PostgreSQL EXPLAIN)", https://www.youtube.com/watch?v=L6AIfcLvlGo, 7:08 (428 s). Independent; captions confirm a `Seq Scan` becoming an `Index Scan` (o1); also this module's video for indexes.

## Rejected

- InterviewBuddies, "Understanding Explain and Explain Analyze in PostgreSQL", https://www.youtube.com/watch?v=GmX8tjT7UcQ: the workbook candidate. 8:11 (491 s), within budget but a poor fit: per its captions no `Index Scan` is ever shown, it says the filter is applied first and then the sequential scan happens (about 6:42), it calls the rows estimate the rows scanned (about 4:01 and 6:54), and it never wraps `EXPLAIN ANALYZE` on a data change in `BEGIN` and `ROLLBACK`.
- Case Study Circuit, "EXPLAIN Basics: Read a PostgreSQL Query Plan Without Guessing", https://www.youtube.com/watch?v=n5E5WkkEB7I: not embeddable (oEmbed HTTP 401, playableInEmbed false).
- Prateek Goel | GrowAsEngineers, "How to Read EXPLAIN ANALYZE in PostgreSQL: Estimated vs Actual Rows, Loops and Timing", https://www.youtube.com/watch?v=Rv5rO8_Stpo, 8:43 (523 s): strong on o2, but it reads a join plan with loops, startup versus total time and `auto_explain`, beyond the lesson, and names no `Index Scan` (o1); judged from the description and chapters only.
- Explain Analyze, "Seq Scan vs Index Scan: Why Postgres Ignored Your Index", https://www.youtube.com/watch?v=rL1li8Dg9OU, 6:44 (404 s): about why the planner leaves a covering index, with a MySQL section, beyond o1's basic contrast, and no `EXPLAIN` versus `EXPLAIN ANALYZE` (o2); judged from the description and chapters only.
- The Software Mentor, "Reading a Query Plan with EXPLAIN - PostgreSQL for Developers", https://www.youtube.com/watch?v=aCrSpI08GJg, 1:52 (112 s): labeled "Made with AI" on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; chapters for `Seq Scan`, `Index Scan` vs `Index Only Scan` and a `Filter` (o1).
