---
title: "SQL ROW_NUMBER vs RANK vs DENSE_RANK: Ties, NULLs and Top N per Group (PostgreSQL)"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=xJNd_n6zI0Q
runtimeMinutes: 8.2
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o3: ROW_NUMBER, RANK and DENSE_RANK side by side on a tie: 1 2 3, 1 1 3 and 1 1 2 (chapter at 0:34)"
  - "o1: ranking per region with OVER (PARTITION BY ... ORDER BY ...), every row kept, and a named WINDOW clause (chapter at 2:43)"
  - "o3: ROW_NUMBER orders tied rows arbitrarily and can change between runs; a unique tie-breaker fixes it (chapter at 3:51)"
  - "o2: top N per group by ranking in a CTE and filtering in the outer query, because a window function cannot go in WHERE; ROW_NUMBER = 1 drops a tied winner and RANK = 1 keeps it (chapter at 5:09)"
gaps:
  - "o1: only ranking functions are shown; a per-row aggregate such as MAX(...) OVER (PARTITION BY ...) is not"
  - "o2: the top-N filter is shown only with a WITH query, not with a subquery in FROM"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent SQL course channel launched recently, not an official PostgreSQL source; published 2026-10-16"
  - "Runs PostgreSQL 16 rather than the course's PostgreSQL 18; the ranking functions and NULL ordering are unchanged, so this does not matter for this topic"
  - "It mentions the channel's in-browser engine, which it says is SQLite underneath and sorts NULLs differently (about 3:36); that engine is not part of this course"
  - "Beyond the lesson: NULLS LAST in a descending ranking (chapter at 2:43) and the WindowAgg run condition in EXPLAIN, a PostgreSQL 15 optimization (about 6:21)"
  - "It assumes the channel's earlier lesson on PARTITION BY and ORDER BY inside a window"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL Window Functions | Clearly Explained | PARTITION BY, ORDER BY, ROW_NUMBER, RANK, DENSE_RANK (Maven Analytics)"
    url: https://www.youtube.com/watch?v=rIcB4zMYMas
    reason: "7:52 (472 s). Independent, 2024; OVER, PARTITION BY, ROW_NUMBER vs RANK vs DENSE_RANK, and a window function in a subquery for filtering (o1-o3); dialect not stated; judged from the chapter markers and description only"
  - title: "SQL in 5: Ranking Window Functions (Microsoft SQL)"
    url: https://www.youtube.com/watch?v=cHIb_XoF_T8
    reason: "6:30 (390 s). First-party for SQL Server, not PostgreSQL; ROW_NUMBER, RANK, DENSE_RANK and NTILE with window syntax (o1, o3); judged from the chapter markers and description only"
rejected: []
---

# Video: SQL ROW_NUMBER vs RANK vs DENSE_RANK: Ties, NULLs and Top N per Group (PostgreSQL)

Prateek Goel | GrowAsEngineers, 8:14 (494 s), https://www.youtube.com/watch?v=xJNd_n6zI0Q.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its chapter markers and caption track: `ROW_NUMBER`, `RANK` and `DENSE_RANK` on the same tied rows, ranking per region with `PARTITION BY`, why `ROW_NUMBER` needs a unique tie-breaker, and top N per group by ranking in a CTE and filtering outside it.
Matches objectives o1, o2 and o3.

## Gaps against the objectives

- o1: only ranking functions; no per-row aggregate over a partition.
- o2: the outer filter uses a `WITH` query only, not a subquery in `FROM`.

## Alternates

- Maven Analytics, "SQL Window Functions | Clearly Explained | PARTITION BY, ORDER BY, ROW_NUMBER, RANK, DENSE_RANK", https://www.youtube.com/watch?v=rIcB4zMYMas, 7:52 (472 s). Independent; window syntax, the three ranking functions and filtering in a subquery; dialect not stated; judged from the chapter markers and description only.
- Microsoft SQL, "SQL in 5: Ranking Window Functions", https://www.youtube.com/watch?v=cHIb_XoF_T8, 6:30 (390 s). First-party for SQL Server, not PostgreSQL; the ranking functions and `NTILE`; judged from the chapter markers and description only.

## Rejected

None. The workbook's candidate fits the 13-minute budget.
