# Window functions: top N per group

## Objectives

- Compute a per-row value over a group without collapsing rows, using OVER (PARTITION BY ... ORDER BY ...)
- Return the top N rows per group by filtering ROW\_NUMBER in an outer query or CTE
- Explain how ROW\_NUMBER, RANK and DENSE\_RANK differ when rows tie

## Teaching

The model: `GROUP BY` folds each group into one row; a window function looks across a group of related rows, its window, and writes one answer onto every row.

`OVER (PARTITION BY team ORDER BY points DESC)` splits the rows by team and orders each team, highest first. Ranking functions then number each row in its partition:

```
SELECT team, player, points,
       ROW_NUMBER() OVER w AS rn,
       RANK()       OVER w AS rnk,
       DENSE_RANK() OVER w AS drnk
FROM scores
WINDOW w AS (PARTITION BY team ORDER BY points DESC);
```

`WINDOW w AS (…)` names a window once so several functions can share it. The practice editor leaves this out: there, write the brackets after each `OVER`.

| Function | Tied rows | The row after a tie |
| --- | --- | --- |
| `ROW_NUMBER` | Different numbers, in an order PostgreSQL does not promise | Counts on 1, 2, 3 and never repeats |
| `RANK` | The same rank | Skips, then continues |
| `DENSE_RANK` | The same rank | Continues without a gap |

In red, ben and cy tie on 25.

PostgreSQL computes window functions after `WHERE`, `GROUP BY` and `HAVING`. A window function therefore cannot be used in `WHERE`, and the alias `rn` does not exist there yet. To keep the top N rows per group, number the rows in one step, then filter in an outer query: a `WITH` query or a subquery in `FROM`.

Rows of `scores` in the practice editor

| player | team | points |
| --- | --- | --- |
| ana | red | 30 |
| ben | red | 25 |
| cy | red | 25 |
| dee | red | 10 |
| eli | blue | 40 |
| fay | blue | 35 |
| gus | blue | 20 |

A coach wants the top two of team red, and nobody who ties for a place should be left out. `ROW_NUMBER` splits the tie between ben and cy, so one of them would be dropped.

`RANK` and `DENSE_RANK` both give tied rows the same number, and they differ only after a tie: in red, dee's `RANK` is 4 but its `DENSE_RANK` is 3. A cutoff that reaches past a tie therefore keeps different rows with each.

## Recap

- A function followed by `OVER (PARTITION BY … ORDER BY …)` computes across related rows and keeps every row.
- For ties, `ROW_NUMBER` gives unique numbers, `RANK` shares a place and leaves a gap, `DENSE_RANK` shares a place without a gap.
- Top N per group: number the rows in a `WITH` step or a subquery in `FROM`, then filter in the outer query.

The Quick reference keeps this syntax handy.

## Cheat sheet

Two runners cross the line together in second place. The results board lists both as second, and the next runner is listed as fourth because three people finished ahead of her. A cloakroom attendant, though, gives every coat its own ticket number, even for two coats handed over at the same moment.

Shared places with a gap, shared places without a gap, or one unique number each: the three ways to number tied rows.

Where to act: The function name at the top of each card, then the red rows in points order: 30, 25, 25, 10.

Next step: For a tie, ask whether the function shares one number, and if so, whether the next number counts the rows before it or the distinct scores before it.

Where to act: The `WHERE` clause of each option.

Next step: Ask whether the row number already exists as a column when that `WHERE` runs; it only does in a query wrapped around the step that computed it.

Where to act: The select list of the starter, then a query wrapped around it.

Next step: Add a numbering column ordered by points, highest first, then filter it in an outer query, as in Activity 3.

Another hint Hint 2 of 2 for Activity 4

Where to act: The function name in the numbering column.

Next step: Choose a function that gives ben and cy the same number, then keep the numbers up to the second place.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.
- EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as `EXPLAIN (COSTS OFF)` prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Optional time: about 5 minutes, in addition to this topic's time.

On your own PostgreSQL database, create the seven-row `scores` table from this page. Write one query that returns, for every player, their team, their points and how far they are behind their team's best score, without collapsing any rows.

Success criteria: the result has 7 rows; ana and eli show 0 behind, ben and cy show 5, dee shows 20, fay 5 and gus 20.

Quick reference Close Cheat sheet Window function syntax from this topic TaskWhat it doesExample Per-group valueAdds the group's value to every row`MAX(points) OVER (PARTITION BY team)` Number rowsNumbers each row within its group`ROW_NUMBER() OVER (PARTITION BY team ORDER BY points DESC)` Keep tiesGives tied rows the same number`RANK()` or `DENSE_RANK()` Top N per groupFilters the number in an outer query`WITH ranked AS (… AS rn …) SELECT … FROM ranked WHERE rn <= N;`

## Sources

Claims on this page were checked against the live official PostgreSQL 18 documentation below on 7 November 2026 (UTC). Every query result and error message was confirmed on PostgreSQL 17.5. The practice editor runs only the subset listed under it.

- 3.5 Window Functions: rows are not grouped into one output row; window functions run after `WHERE`, `GROUP BY` and `HAVING`, so filtering needs a sub-select.
- 9.22 Window Functions: `row_number`, `rank` and `dense_rank`.
- 4.2.8 Window Function Calls: `PARTITION BY`, `ORDER BY` and the `WINDOW` clause.
- SELECT: ORDER BY Clause: rows equal on every ordering expression come in an implementation-dependent order.
- 7.8.1 SELECT in WITH.

## Static interaction alternatives

### predict

Question: scores holds team red ana 30, ben 25, cy 25, dee 10 and team blue eli 40, fay 35, gus 20. What does SELECT team, player, points, MAX(points) OVER (PARTITION BY team) AS team_best FROM scores; return? Options: 2 rows, one per team; 7 rows, red rows show 30 and blue rows show 40; 7 rows, all showing 40; an error, because player must appear in GROUP BY. Answer: 7 rows, red rows show 30 and blue rows show 40. OVER keeps every input row, and PARTITION BY team computes the maximum within each team.

### explore

Sorting activity with answers on team red ordered by points DESC (ana 30, ben 25, cy 25, dee 10). RANK() for cy is 2, because cy ties with ben in second place. DENSE_RANK() for cy is 2. RANK() for dee is 4, because three rows come before dee. DENSE_RANK() for dee is 3, because two distinct scores come before dee. ROW_NUMBER() for dee is 4, because dee is the fourth row however ben and cy are ordered.

### mcq

Apply question: top two scorers per team. Correct: WITH ranked AS (SELECT team, player, points, ROW_NUMBER() OVER (PARTITION BY team ORDER BY points DESC) AS rn FROM scores) SELECT team, player, points FROM ranked WHERE rn <= 2, returning eli and fay for blue and ana and one of ben or cy for red. Wrong: ROW_NUMBER in WHERE (ERROR: window functions are not allowed in WHERE); WHERE rn <= 2 in the same SELECT that defines rn (ERROR: column rn does not exist); ORDER BY points DESC LIMIT 2 (two rows in total, eli and fay, not two per team). Retry form: the single top scorer per team filters rn = 1 in a subquery in FROM.

### mcq

Retry question, shown only after one wrong answer: a second form of the same question, with its own options and an explanation for each option.

### explore

Typed final activity. keep-ties.sql starts with a comment listing scores: red ana 30, ben 25, cy 25, dee 10; blue eli 40, fay 35, gus 20. Then two TODO comments: number team red's rows, highest points first, so that players who tie share a number; keep the top two places in an outer query, ties included. The query below them is SELECT player, points FROM scores WHERE team = 'red';. A correct run lists three red players: the highest scorer and both players tied on 25.
