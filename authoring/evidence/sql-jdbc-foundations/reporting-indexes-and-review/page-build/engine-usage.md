# reporting-indexes-and-review page-build: engine usage

`engine.js` is crud-aggregates-and-joins' sql-practice@1 adapter plus the features below. Crud's E7 probes all still pass with it; the only changed output is the longer "function is outside" message, which now also lists row_number, rank and dense_rank.

## Added SQL

- **WITH**: non-recursive `WITH name [(cols)] AS (SELECT ...) [, ...] SELECT ...`, at the top or inside any subquery.
  - The statement stays `type:'select'` with `st.with = [{name, cols, q}]`, so `SQLCHK.selects` sees it.
  - A CTE in FROM becomes a ctx item with `cte:true` and no `def`.
  - Limits (parser): RECURSIVE, [NOT] MATERIALIZED, data-changing CTEs, and WITH before INSERT, UPDATE or DELETE.
- **Subquery in FROM**: `(SELECT ...) [AS] alias`; the FROM item has `f.sub`. Column aliases after the alias are a limit.
- **Window functions**: `row_number()`, `rank()`, `dense_rank()`, and `count/sum/avg/min/max(...)` with `OVER ([PARTITION BY ...] [ORDER BY ...])`.
  - Window calls are `{op:'call', over:{part:[], order:[{e,desc,nulls}]}, wagg, agg:false}`.
  - With a window ORDER BY, the default frame includes peers (RANGE ... CURRENT ROW).
  - They also work over grouped rows, for example `RANK() OVER (ORDER BY SUM(x) DESC)` with GROUP BY.
  - Real PostgreSQL errors (PgError, so they count as a run):
    - `window functions are not allowed in WHERE` (also in HAVING, GROUP BY and JOIN conditions);
    - `window function row_number requires an OVER clause`;
    - `window function calls cannot be nested`.
  - Limits (parser): frames (ROWS/RANGE/GROUPS), named windows / WINDOW, FILTER, and lag, lead, ntile and the other window functions.
  - **Ties**: `row_number()` breaks ties in table order here, but PostgreSQL does not promise any tie order. Give the data no ties on the window ORDER BY, or make the check accept any tie order.
  - **Top-N per group**: the filter on `rn` must sit in an outer query (CTE or subquery in FROM). `WHERE rn <= 3` in the same query gives `column "rn" does not exist`, and `WHERE row_number() OVER ... <= 3` gives the WHERE error above. Both are real ERRORs, so a check can name them.
- **LIMIT n / OFFSET n / FETCH FIRST n ROWS ONLY**: constant whole numbers only. `q.limit` and `q.offset` are `null` when absent.
- **date column type**: `type:'date'`, with values as `'YYYY-MM-DD'` strings. It supports comparisons and `'2026-01-01'` literals, but no date arithmetic.
- **Indexes**:
  - `CREATE [UNIQUE] INDEX [IF NOT EXISTS] [name] ON t [USING btree] (col [ASC|DESC] [NULLS ...], ...)` and `DROP INDEX [IF EXISTS] name[, ...]`.
  - Records live on `rep.db[t].indexes` (`[{name, cols, unique}]`). `indexesOf` also lists the `def.keys` constraint indexes, such as `orders_pkey`.
  - A table def may declare `indexes:[{name, cols}]` that exist at the start.
  - The default name is `table_col1_col2_idx`, plus `1`, `2`, ... when taken.
  - Errors use PostgreSQL wording: relation already exists, column does not exist, could not create unique index (with DETAIL), index does not exist, cannot drop index ... because constraint ... requires it, "x" is not an index.
  - Outcomes: `o.type` is `'createindex'` (`o.index` is the name) or `'dropindex'` (`o.dropped`).
- **EXPLAIN [ANALYZE] / EXPLAIN (ANALYZE, COSTS OFF)** on one statement without subqueries, CTEs, windows or generate_series (otherwise a parser limit). ANALYZE of a join is also a limit.
  - The outcome has `o.type:'explain'`, `o.plan` (the plan lines as printed, no costs), `o.analyze` and `o.inner`, and no `o.res`.
  - ANALYZE really runs the statement; for DML, `o.changed`, `o.old` and `o.count` are set.
  - Rule: Index Scan when a WHERE conjunct compares an index's first column with a constant (=, IN, ranges, BETWEEN). Index Only Scan when the index covers every column the query reads. Otherwise Seq Scan with `Filter:`.
  - Joins print as Hash Join (on equality) or Nested Loop. Grouping prints as HashAggregate or Aggregate, then Sort, then Limit.
  - The Output adds a one-line note that real plans use cost estimates.
- **BEGIN / START TRANSACTION, COMMIT / END, ROLLBACK / ABORT**.
  - ROLLBACK restores the rows and indexes.
  - An ERROR inside a transaction makes later statements fail with "current transaction is aborted", and COMMIT then reports ROLLBACK.
  - A file that ends inside a transaction is rolled back, and `rep.openTx` is true.
  - The outcomes are `type 'begin'|'commit'|'rollback'`, with `o.tag`.

- **mcq task kind** (controller.js, additive; ported from jdbc-data-access): `TOPIC.mcq[n] = {A:{correct,why,hint}, B:{correct,why}}` with markup `data-mcq-first` / `data-mcq-retry`, radios `mcq-<n>a` / `mcq-<n>b` and button `check-<n>`; one retry as a second question, then the answer shows. No editor on that activity, so a `TOPIC.sql` entry is not needed.

## Writing checks

- **Put limits in the parser.** `e7.cjs` and the controller treat only `check()` problems as Not run; a run-time `lim()` reports `stopped` and uses up a try.
- **SELECT checks**: `H.selects(rep)` (the last one is usually the answer), `H.pick(res, cols)`, `H.sameSet` or `H.sameList`, and `H.nodes(o.st, pred)` to look for window calls (`x.over`), CTEs (`o.st.with`) or subqueries (`x.op==='scalar'|'insub'|'exists'`, or a FROM item's `f.sub`).
- **Run E7**: `node notes/new-flow-sweep/sql-jdbc-foundations/tools/probe/e7.cjs <this page-build> <topic> <probe.cjs>`. Write at least 3 correct forms, the core misconception and the untouched starter for each editor.
