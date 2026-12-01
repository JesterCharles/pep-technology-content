---
title: "SQL Joins Interview Questions: LEFT JOIN Traps, Anti Join, Self Join | Real-Time #2"
channel: TechBrothersIT
url: https://www.youtube.com/watch?v=8992OkfXjts
runtimeMinutes: 8.2
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: customers who never ordered, as an anti-join written two ways - LEFT JOIN to orders keeping rows where the order side IS NULL, and NOT EXISTS - testing a right-table column that can never be NULL, such as its key (chapter at 1:35)"
  - "o2: employees with their manager's name by joining the employees table to itself with the aliases e and m, using LEFT JOIN so the CEO with no manager is kept, then employees who earn more than their manager (chapter at 4:34)"
  - "o3 asserted only: one sentence warns that NOT IN against a subquery that returns a NULL gives no rows at all, and defers the explanation to a later part of the series (2:12, inside the 1:35 chapter)"
gaps:
  - "o3: why NOT IN selects nothing (the comparison with NULL becomes unknown) is not explained; the video only states the rule"
cautions:
  - "TechBrothersIT, an independent channel, not an official PostgreSQL source; published 2026-11-02"
  - "The captions name no database engine; the description tags PostgreSQL and the path of its blog link names SQL Server, and the captions note that MySQL has no FULL OUTER JOIN; the anti-join and self-join syntax shown is portable standard SQL that PostgreSQL 18 accepts, so the difference does not matter for this topic"
  - "An interview-question format in which more than half the video goes beyond the lesson: INNER versus LEFT versus FULL OUTER JOIN (0:27), one-to-many row counts (2:33), ON versus WHERE in a LEFT JOIN (3:34), CROSS JOIN for a calendar grid (5:33) and a payments fan-out that inflates revenue (6:36)"
  - "No wrong statements were found in the caption track; it is auto-generated and garbles a few words (for example 'TB sharp sample data' and 'the one delivered exception')"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL IN vs NOT IN and the NULL Trap: Three-Valued Logic, Empty Subqueries, Safe Rewrites (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=qCB5wEC_mdU
    reason: "7:58 (478 s). PostgreSQL 16; o3 in full: NOT IN expanded into an AND of inequalities, evaluated customer by customer, and the safe rewrites NOT EXISTS or IS NOT NULL (chapters at 1:36, 2:30 and 6:08); judged from the description and chapters"
  - title: "Products Never Ordered | SQL Interview Question (Anti-Join, NOT EXISTS, NOT IN) | GrowAsEngineers (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=ZL8g15MVN-o
    reason: "9:44 (584 s). PostgreSQL 16; o1 and o3: the anti-join as LEFT JOIN ... IS NULL, NOT EXISTS, and NOT IN with its NULL trap (chapters at 4:23, 5:07 and 5:32); SUM with COALESCE, query plans and a run on the channel's own practice site go beyond the lesson; judged from the description and chapters"
  - title: "Employee and Manager Names | SQL Interview Question (Self Join, Aliases) | GrowAsEngineers (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=rNMHaR0lwi0
    reason: "6:58 (418 s). PostgreSQL 16; o2: one table in two roles with two aliases, getting the join direction right, and LEFT JOIN to keep the CEO (chapters at 1:14, 3:23 and 3:52); judged from the description and chapters"
rejected: []
---

# Video: SQL Joins Interview Questions: LEFT JOIN Traps, Anti Join, Self Join | Real-Time #2

TechBrothersIT, 8:12 (492 s), https://www.youtube.com/watch?v=8992OkfXjts.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-11-02).

## What it covers

Per its chapter markers and caption track: customers who never ordered, found with an anti-join written as `LEFT JOIN ... WHERE` the order key `IS NULL` and as `NOT EXISTS` (1:35), and a self-join of an employees table with the aliases `e` and `m` to list each employee's manager, with `LEFT JOIN` keeping the CEO (4:34).
Matches objectives o1 and o2; o3 is stated in one sentence (2:12) but not explained.
It is an interview-question video, and more than half of it goes beyond the lesson: FULL OUTER JOIN, row counts after a one-to-many join, ON versus WHERE, CROSS JOIN and a revenue fan-out.

## Gaps against the objectives

- o3: it warns that `NOT IN` against a subquery containing a NULL returns no rows, but does not explain why (the comparison with NULL is unknown).

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL IN vs NOT IN and the NULL Trap: Three-Valued Logic, Empty Subqueries, Safe Rewrites", https://www.youtube.com/watch?v=qCB5wEC_mdU, 7:58 (478 s). PostgreSQL 16; o3 in full, with the safe rewrites; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "Products Never Ordered | SQL Interview Question (Anti-Join, NOT EXISTS, NOT IN)", https://www.youtube.com/watch?v=ZL8g15MVN-o, 9:44 (584 s). PostgreSQL 16; o1 and o3, the anti-join three ways; query plans and the channel's practice site go beyond the lesson; judged from the description and chapters.
- Prateek Goel | GrowAsEngineers, "Employee and Manager Names | SQL Interview Question (Self Join, Aliases)", https://www.youtube.com/watch?v=rNMHaR0lwi0, 6:58 (418 s). PostgreSQL 16; o2, a self-join with two aliases and LEFT JOIN to keep the CEO; judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 14-minute budget and covers o1 and o2.
