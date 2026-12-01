---
title: "SQL CTEs Explained: WITH Clause, Multi-Step Queries, CTE vs Subquery, MATERIALIZED in PostgreSQL"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=DBFnHp0NE_w
runtimeMinutes: 7.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1 in part: a nested query with a derived table in the join and a scalar subquery in WHERE, read from the inside out (chapter at 0:44)"
  - "o2: the same query rewritten as a chain of named WITH steps separated by commas, each step run on its own to check it (chapter at 1:09)"
  - "o2: each step sees only the steps above it, and a CTE exists only for its own statement (chapter at 2:27)"
  - "o1 and o2 in part: when to choose a CTE, a derived table or a subquery (chapter at 3:30)"
gaps:
  - "o1: IN and EXISTS subqueries are only named in passing (about 3:52), not demonstrated; no correlated EXISTS"
  - "o1: what a scalar subquery does with no rows (NULL) or more than one row (an error) is not covered"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent SQL course channel launched recently, not an official PostgreSQL source; published 2026-10-16"
  - "Runs PostgreSQL 16 rather than the course's PostgreSQL 18; WITH queries and the inlining rule it describes are unchanged, so this does not matter for this topic"
  - "Beyond the lesson: a CTE name hiding a table (about 3:05), and CTE inlining, MATERIALIZED and NOT MATERIALIZED read from real plans (chapter at 4:04)"
  - "It mentions the channel's own in-browser practice engine, which accepts a step order PostgreSQL rejects (about 2:43) and rejects a shadowing CTE PostgreSQL allows (about 3:24); neither applies to this course"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "Postgres : 14 - Subqueries and EXISTS (Oddly Yogi)"
    url: https://www.youtube.com/watch?v=UJrDQdQUDQU
    reason: "5:00 (300 s). Independent, 2026, run on PostgreSQL 18 per its description; chapters for a scalar subquery, IN with a list, EXISTS, NOT EXISTS, a correlated subquery and a subquery in FROM (o1); no WITH; judged from the chapter markers and description only"
rejected:
  - title: "Subqueries and EXISTS - PostgreSQL for Developers (The Software Mentor)"
    url: https://www.youtube.com/watch?v=lB5HBFOwg7E
    reason: "1:58 (118 s). Labeled 'Made with AI' on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; four subquery forms, EXISTS and EXISTS vs IN with NULLs (o1), per its chapter markers and description"
---

# Video: SQL CTEs Explained: WITH Clause, Multi-Step Queries, CTE vs Subquery, MATERIALIZED in PostgreSQL

Prateek Goel | GrowAsEngineers, 7:24 (444 s), https://www.youtube.com/watch?v=DBFnHp0NE_w.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its chapter markers and caption track: a nested query with a derived table and a scalar subquery, rewritten as named `WITH` steps that are each run on their own, then the scope rules, when to choose a CTE over a derived table or subquery, and how PostgreSQL inlines or materializes a CTE.
Matches objective o2 and the scalar-subquery part of o1.

## Gaps against the objectives

- o1: `IN` and `EXISTS` subqueries are only named, not shown.
- o1: a scalar subquery's no-row and many-row behaviour is not covered.

## Alternates

- Oddly Yogi, "Postgres : 14 - Subqueries and EXISTS", https://www.youtube.com/watch?v=UJrDQdQUDQU, 5:00 (300 s). Independent; PostgreSQL 18; scalar, `IN`, `EXISTS`, `NOT EXISTS`, correlated and `FROM` subqueries (o1); judged from the chapter markers and description only.

## Rejected

- The Software Mentor, "Subqueries and EXISTS - PostgreSQL for Developers", https://www.youtube.com/watch?v=lB5HBFOwg7E, 1:58 (118 s): labeled "Made with AI" on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; subquery forms and `EXISTS` vs `IN` (o1), per its chapter markers and description.

The workbook's candidate is kept: it fits the 13-minute budget.
