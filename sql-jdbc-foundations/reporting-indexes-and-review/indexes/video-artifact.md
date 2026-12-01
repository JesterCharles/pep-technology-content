---
title: "What Is a Database Index? Seq Scan vs Index Scan on 200,000 Rows (PostgreSQL EXPLAIN)"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=L6AIfcLvlGo
runtimeMinutes: 7.1
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: an index as a separate sorted structure with pointers to rows, like the index at the back of a book (caption at 0:27)"
  - "o1: a lookup by email without an index reads all 1,657 table pages; with an index it reads 4 pages (chapters at 1:30 and 2:32)"
  - "o1: what an index costs in disk space and in extra work on every insert, update and delete (chapter at 5:07)"
  - "o2 in part: CREATE INDEX on one column that matches the email lookup (chapter at 2:32)"
  - "o3: PostgreSQL creates a unique index for every primary key and unique constraint (caption at 3:37)"
gaps:
  - "o2: no multicolumn index and no rule for column order; the word B-tree is not used in the captions"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent SQL course channel launched recently, not an official PostgreSQL source; published 2026-10-18"
  - "Runs PostgreSQL 16 rather than the course's PostgreSQL 18; indexes, the scans shown and the automatic primary-key index behave the same, so this does not matter for this topic"
  - "Beyond the lesson: EXPLAIN ANALYZE with a buffer-counting helper (taught in the next topic), bitmap index and heap scans (about 3:54), scan names in SQL Server and MySQL (chapter at 4:26) and write-ahead log record counts (chapter at 5:07)"
  - "It mentions the channel's own site: the site's editor cannot show PostgreSQL plans (caption at 1:24), and it refers back to the channel's ACID lesson; neither applies to this course"
  - "Auto-generated captions render Seq Scan as 'seek scan'; the title and description say Seq Scan"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "Why Your Database Ignores Your Composite Index (Leftmost Prefix Rule) (Aniruddha Mahamuni)"
    url: https://www.youtube.com/watch?v=XVkx3Yva-7I
    reason: "5:57 (357 s). Independent, 2026; a composite index demonstrated in PostgreSQL, the leftmost-prefix rule and which queries can use it, for the multicolumn half of o2; judged from the description only; PostgreSQL version not stated; PostgreSQL 18 can sometimes use a later column through skip scan, as the learner page notes, so treat its \"not used\" cases as the basic design rule"
rejected:
  - title: "Which PostgreSQL Composite Index Order Fits Your Query? Test with Python (Professor Py: Data Foundations)"
    url: https://www.youtube.com/watch?v=c47KLp5TCPU
    reason: "8:57 (537 s), within budget but a poor fit: a Python and psycopg workflow for measuring plans and timings rather than the index-design rule itself; judged from the description only"
---

# Video: What Is a Database Index? Seq Scan vs Index Scan on 200,000 Rows (PostgreSQL EXPLAIN)

Prateek Goel | GrowAsEngineers, 7:08 (428 s), https://www.youtube.com/watch?v=L6AIfcLvlGo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-18).

## What it covers

Per its chapter markers and caption track: what an index is, a lookup by email that reads every table page without an index and 4 pages with one, the unique index PostgreSQL creates for primary keys and unique constraints, and what each index costs in space and on every write.
Matches objectives o1 and o3, and the single-column part of o2.

## Gaps against the objectives

- o2: no multicolumn index and no column-order rule; the B-tree is not named.

## Alternates

- Aniruddha Mahamuni, "Why Your Database Ignores Your Composite Index (Leftmost Prefix Rule)", https://www.youtube.com/watch?v=XVkx3Yva-7I, 5:57 (357 s). Independent; a composite index in PostgreSQL and the leftmost-prefix rule, for the multicolumn half of o2; judged from the description only; PostgreSQL version not stated; PostgreSQL 18 can sometimes use a later column through skip scan, as the learner page notes, so treat its "not used" cases as the basic design rule.

## Rejected

- Professor Py: Data Foundations, "Which PostgreSQL Composite Index Order Fits Your Query? Test with Python", https://www.youtube.com/watch?v=c47KLp5TCPU, 8:57 (537 s): a Python and psycopg measurement workflow rather than the index-design rule itself; judged from the description only.

The workbook's candidate is kept: it fits the 11-minute budget.
