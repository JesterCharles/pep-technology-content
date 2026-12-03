# Reading: Query plans with EXPLAIN

## Objectives

- Read an EXPLAIN plan to tell a sequential scan from an index scan
- Explain how EXPLAIN differs from EXPLAIN ANALYZE, including that EXPLAIN ANALYZE actually executes the statement

## Teaching

A plan is a tree of nodes, printed one node per line, with child nodes indented under an arrow. The bottom nodes read a table; the first word of each says how.

These plans come from the PostgreSQL manual's sample table `tenk1`, 10,000 rows with an index `tenk1_unique1`:

```
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 7000;
 Seq Scan on tenk1  (cost=0.00..470.00 rows=7000 width=244)
   Filter: (unique1 < 7000)
EXPLAIN SELECT * FROM tenk1 WHERE unique1 = 42;
 Index Scan using tenk1_unique1 on tenk1  (cost=0.29..8.30 rows=1 width=244)
   Index Cond: (unique1 = 42)
```

| Node | How it finds rows | Condition line |
| --- | --- | --- |
| `Seq Scan` | Reads every row and tests a filter on each | `Filter` |
| `Index Scan using` an index | Looks up matching entries in the index first, then fetches those rows | `Index Cond` |
| `Index Only Scan` | Can return needed values from the index when visibility information permits, without fetching each table row | `Index Cond` |
| `Bitmap Index Scan` | Collects matching row locations; the `Bitmap Heap Scan` above it fetches those table pages | `Index Cond` |

The `cost` and `rows` values are planner estimates, not measured work.

`EXPLAIN ANALYZE` actually executes the statement, then prints the plan with measured times and actual row counts beside the estimates. Its output is discarded for a `SELECT`, but the side effects of an `INSERT`, `UPDATE` or `DELETE` happen as usual. To measure a change without keeping it, roll it back:

```
BEGIN;
EXPLAIN ANALYZE UPDATE tenk1 SET hundred = hundred + 1 WHERE unique1 < 100;
ROLLBACK;
```

The practice editor prints a shortened plan with no costs, times or buffer counts, and with `ANALYZE` it adds a simplified actual row count for each node. A real server prints more detail on each line.

Starting rows of `sessions` in the practice editor

| id | user_id | expired |
| --- | --- | --- |
| 1 | 11 | t |
| 2 | 12 | f |
| 3 | 11 | t |
| 4 | 13 | t |
| 5 | 14 | f |
| 6 | 12 | t |

## Recap

- `EXPLAIN` shows the planned tree of nodes with estimated costs and rows, without running the statement.
- `Seq Scan` reads every row; `Index Scan`, `Index Only Scan` and `Bitmap Index Scan` use an index.
- `EXPLAIN ANALYZE` runs the statement and adds actual times and row counts; wrap data changes in `BEGIN` and `ROLLBACK`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The words before `on` in each plan line.

Next step: `Seq Scan` reads every table row. `Index Scan`, `Index Only Scan`, and a `Bitmap Heap Scan` fed by `Bitmap Index Scan` all use an index.

Where to act: The empty line under the first TODO.

Next step: Plain `EXPLAIN` only plans. Put the word that makes it run and measure the statement after `EXPLAIN`, and run that inside a transaction you start first.

Another hint Hint 2 of 2 for Activity 3

Where to act: The empty line under the second TODO, before the count.

Next step: End the transaction with the statement that undoes everything since it began, as in the example in the reading column. The count after it should show 4.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.
- EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as `EXPLAIN (COSTS OFF)` prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet EXPLAIN syntax and plan nodes from this topic Command or syntaxWhat it doesExample Plan onlyPrints the plan with estimates; runs nothing`EXPLAIN SELECT …;` Run and measureRuns the statement and adds actual times and row counts`EXPLAIN ANALYZE SELECT …;` Measure a change safelyRuns and measures the change, then undoes it`BEGIN; EXPLAIN ANALYZE UPDATE …; ROLLBACK;` Reads every rowA sequential scan, with a `Filter` line tested on each row`Seq Scan on table` Uses an indexLooks rows up through the index, shown with an `Index Cond` line`Index Scan using index on table`

## Sources

Claims on this page were checked against the live official PostgreSQL 18 documentation below on 7 November 2026 (UTC). The plan lines are quoted from the manual's examples. The practice editor runs only the subset listed under it.

- 14.1 Using EXPLAIN: 14.1.1 EXPLAIN Basics and 14.1.2 EXPLAIN ANALYZE, including the `BEGIN` and `ROLLBACK` example.
- EXPLAIN: the statement is actually executed when `ANALYZE` is used.
- 11.9 Index-Only Scans: index-only scans avoid heap access when the needed columns are in the index and the visibility map shows the heap page is all-visible.

## Static interaction alternatives

### predict

Question: a sessions table has 500 rows whose expired column is true. What happens to them when you run EXPLAIN DELETE FROM sessions WHERE expired; ? Options: the rows stay and a plan is shown; the rows are deleted and a plan is shown; the rows are deleted and nothing is shown; an error, because EXPLAIN only works on SELECT. Answer: the rows stay and a plan is shown. Plain EXPLAIN only plans the statement.

### explore

Sorting activity with answers, on plan lines from the PostgreSQL manual. Seq Scan on tenk1 reads every row of the table. Index Scan using tenk1_unique1 on tenk1 uses an index. Bitmap Index Scan on tenk1_unique1 uses an index. Seq Scan on tenk1 with Filter: (unique1 < 7000) reads every row; the filter is tested on each one. Index Only Scan using onek_unique1 on onek uses an index and can answer from the index alone.

### explore

Typed final activity. measure-cleanup.sql starts with comments describing sessions(id PRIMARY KEY, user_id, expired), 6 rows of which 4 are expired, and the clean-up job DELETE FROM sessions WHERE expired;. Under the first TODO, measure that DELETE so its plan shows actual row counts; under the second, make sure every expired row is still in sessions afterwards. The file ends with SELECT count(*) AS expired_left FROM sessions WHERE expired;. A correct run prints a plan with actual rows, ROLLBACK, then expired_left 4.
