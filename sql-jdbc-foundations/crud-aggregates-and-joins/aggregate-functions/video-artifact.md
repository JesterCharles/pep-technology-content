---
title: "SQL Aggregate Functions Explained: SUM, AVG, MIN, MAX, NULLs and Empty Results (PostgreSQL)"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=PwPb4MOb8oM
runtimeMinutes: 8.53
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: many rows in, one row out, then SUM, AVG, MIN and MAX with COUNT(*) in one pass (chapters at 0:42 and 1:42)"
  - "o2 in part: aggregates skip NULLs and what that does to an average (chapter at 4:17), and over no rows COUNT returns 0 while SUM returns NULL (chapter at 5:17, per its description)"
gaps:
  - "o2: COUNT(column) counting only the non-NULL values is not listed in the description or chapters; the description names only COUNT(*), so the COUNT(*) versus COUNT(column) contrast is unconfirmed (see the first alternate)"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent channel, not an official PostgreSQL source; published 2026-10-16"
  - "Shown on PostgreSQL 16 per its description; the course targets PostgreSQL 18, and the aggregate behaviour taught here is the same in both, so the difference does not matter for this topic"
  - "Goes beyond the lesson: result types such as bigint and numeric (2:48), and the errors for a plain column next to an aggregate and an aggregate in WHERE (6:30), which belong to the next topic, GROUP BY and HAVING"
  - "No caption file for this video was supplied in this sweep's caption set, so its narration was not checked for wrong or misleading statements; in other lessons from this channel, 'the site's in-browser engine' or 'the site's editor' means the growasengineers.com practice editor (SQLite underneath), not this course's practice editor"
  - "Fit was judged from the description and chapter markers only; the video was not watched and no transcript was read"
alternates:
  - title: "SQL COUNT(*) vs COUNT(column) vs COUNT(DISTINCT): How NULLs Change the Count (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=4B02WUdVOO8
    reason: "9:20 (560 s). Same channel, PostgreSQL 16; the o2 contrast directly, with chapters 'COUNT(*) counts rows' (1:01) and 'COUNT(column) skips NULLs' (1:31); COUNT(DISTINCT), distinct combinations and FILTER go beyond the lesson; judged from the description and chapters"
  - title: "How NULL Behaves in SQL Aggregates: COUNT, AVG Denominators, COALESCE Before vs After (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=p2gsgSip634
    reason: "8:04 (484 s). Same channel, PostgreSQL 16; o2 in depth (COUNT(*) vs COUNT(column), SUM, AVG, MIN and MAX skipping NULLs, AVG dividing by values not rows), but shown per group with GROUP BY, which this module teaches next; judged from the description and chapters"
rejected:
  - title: "SQL Aggregate Functions | COUNT, SUM, AVG, MAX, MIN  | #SQL Course 21 (Data with Baraa)"
    url: https://www.youtube.com/watch?v=AsuPVZ_EjEw
    reason: "The workbook candidate, 6:38 (398 s), live and within budget, but a poor fit for o2: its auto-generated caption track shows COUNT(*), SUM, AVG, MAX and MIN on a four-row orders table and never mentions COUNT(column) or NULL; the captions name no database engine, and the description's hashtags point to SQL Server; it closes by announcing window functions"
---

# Video: SQL Aggregate Functions Explained: SUM, AVG, MIN, MAX, NULLs and Empty Results (PostgreSQL)

Prateek Goel | GrowAsEngineers, 8:32 (512 s), https://www.youtube.com/watch?v=PwPb4MOb8oM.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its description and chapter markers: aggregates turn many rows into one (0:42), then `SUM`, `AVG`, `MIN` and `MAX` with `COUNT(*)` in one pass (1:42), and aggregates skipping NULLs and what that does to an average (4:17), and what COUNT and SUM return over no rows (5:17).
Matches objective o1 and the NULL half of o2, on PostgreSQL 16 (the course targets PostgreSQL 18; this behaviour is the same).
Beyond the lesson: result types (2:48), and the plain-column and aggregate-in-`WHERE` errors (6:30) that the next topic, GROUP BY and HAVING, teaches.
No caption track was available, so the narration was not checked for wrong or misleading statements; if it mentions "the site's in-browser engine" or editor, that is the growasengineers.com editor (SQLite underneath), not this course's practice editor.

## Gaps against the objectives

- o2: `COUNT(column)` counting only non-NULL values is not listed, so the `COUNT(*)` versus `COUNT(column)` contrast is unconfirmed; the first alternate covers it.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL COUNT(*) vs COUNT(column) vs COUNT(DISTINCT): How NULLs Change the Count (PostgreSQL)", https://www.youtube.com/watch?v=4B02WUdVOO8, 9:20 (560 s). The o2 contrast directly (1:01 and 1:31); `COUNT(DISTINCT)`, distinct combinations and `FILTER` go beyond the lesson; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "How NULL Behaves in SQL Aggregates: COUNT, AVG Denominators, COALESCE Before vs After", https://www.youtube.com/watch?v=p2gsgSip634, 8:04 (484 s). o2 in depth, but shown per group with `GROUP BY`, which this module teaches next; judged from the description and chapters.

## Rejected

The workbook candidate was replaced because its captions cover none of o2. The replacement covers the NULL half of o2 per its description and chapters, though its narration could not be checked (no caption track); COUNT(column) is still unconfirmed, and the first alternate covers it.

- Data with Baraa, "SQL Aggregate Functions | COUNT, SUM, AVG, MAX, MIN | #SQL Course 21", https://www.youtube.com/watch?v=AsuPVZ_EjEw, 6:38 (398 s): the workbook candidate. It is live and within the 13-minute budget, but its caption track shows only `COUNT(*)`, `SUM`, `AVG`, `MAX` and `MIN` on a four-row table and never mentions `COUNT(column)` or NULL (o2). The captions name no engine; the description's hashtags point to SQL Server.
