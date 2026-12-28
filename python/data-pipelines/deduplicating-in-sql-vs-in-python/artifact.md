# Deduplicating: in SQL vs in Python

## Objectives

- Remove duplicates in Python with a set or a dict keyed on a chosen natural key, keeping either the first or the latest record
- Remove duplicates in SQL with DISTINCT ON or ROW\_NUMBER() over a partition
- Choose where to deduplicate, in Python before loading or in SQL after loading, for a described data size and pipeline step, and justify the choice

## Teaching

A natural key is what makes two records the same real thing, such as an order number.

| Strategy | Shape | Which copy wins |
| --- | --- | --- |
| A set of seen keys | skip a row whose key is already in `seen` | the first to arrive |
| A dict that overwrites | `kept[key] = row` for every row | the last to arrive |
| Compare a timestamp | replace only when `updated_at` is newer | the latest in time |

Last in the file is not the same as latest in time: rows can arrive out of order.

Python before loading and SQL after loading see different data, and a unique constraint guards the target either way.

| Where | Sees | Cost |
| --- | --- | --- |
| Python before loading | this batch only | the seen keys must fit in memory |
| SQL after loading | every batch already in the table | duplicates land in staging first |
| Unique constraint + upsert | each insert, as it arrives | the conflict action picks the copy: `DO NOTHING` keeps the first to arrive, `DO UPDATE` the last, and a `WHERE` on `updated_at` the latest |

| Form | How it picks one row | Runs on |
| --- | --- | --- |
| `DISTINCT ON (key)` | keeps the first row per key in `ORDER BY` order; `ORDER BY` must start with the key | a PostgreSQL extension, not standard SQL |
| `ROW_NUMBER() OVER (…)` | with `PARTITION BY key ORDER BY …`, numbers the rows within each key; keep number 1 in an outer query or CTE | most databases |

```
SELECT DISTINCT ON (device_id)
  device_id, reading, seen_at
FROM staging_readings
ORDER BY device_id, seen_at;
```

`ORDER BY` sorts ascending unless you say otherwise, so this keeps each device's first reading.

The `ROW_NUMBER` form is the top-N-per-group query from SQL and JDBC foundations: rank inside a subquery, then keep the first row outside it.

## Recap

- Pick a natural key first. A `set` of seen keys keeps the first row; a dict that overwrites keeps the last.
- To keep the latest, compare a timestamp, because file order is not time order.
- `DISTINCT ON (key)`, or `ROW_NUMBER() OVER (PARTITION BY …)` filtered to 1, keeps one row per key in SQL; the `ORDER BY` inside decides which.
- Use Python for small batches and Python-only keys. Use SQL for large data and duplicates across batches.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Surviving row for id 1 line in the simulator.

Next step: Choose one strategy, then shuffle several times and see whether the survivor changes.

Where to act: The `ORDER BY` line of your query.

Next step: List the key first, then the column that decides which row counts as first.

Another hint Hint 2 of 2 for Activity 4

Where to act: The sort direction on your time column.

Next step: Ask whether the row you want should sort first or last within its key, then choose the direction.

- This practice editor is not PostgreSQL. It reads `SELECT DISTINCT ON` with `ORDER BY`, or `ROW_NUMBER` in a subquery or CTE filtered to 1, over `staging_customers`.
- A `ROW_NUMBER` query may replace the starter lines.
- SQL in any other form is not assessed; Problems says so, and that run is not counted.

Quick reference Close Cheat sheet Deduplication patterns from this topic, with generic examples Command or syntaxWhat it doesExample `if key not in seen:`Keeps the first row per key`if r["sku"] not in seen:` d`[key] = row`Keeps the last row to arrive`last[r["sku"]] = r` Compare a timestampKeeps the latest in time`if r["ts"] > kept[key]["ts"]:` `SELECT DISTINCT ON (col) …`The first row per `col` in `ORDER BY` order`… ORDER BY sku, price` keeps the cheapest `ROW_NUMBER() OVER (PARTITION BY col ORDER BY …)`Numbers rows per group; filter in an outer query`… WHERE rank_no = 1`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- PostgreSQL: SELECT (DISTINCT ON)
- PostgreSQL: Window functions
- PostgreSQL tutorial: Window functions
- Python tutorial: Data structures

## Static interaction alternatives

### predict

Question: rows holds {"id": 1, "qty": 2}, {"id": 2, "qty": 5} and {"id": 1, "qty": 9}, in that order. kept = {r["id"]: r for r in rows}. What does print(kept[1]["qty"], len(kept)) print? Options: 2 2; 9 2; 9 3; a KeyError, because id 1 is duplicated. Answer: 9 2. Assigning to an existing dict key replaces the value, so the last row wins and two keys remain.

### explore

Simulator with three rows for one id, updated at 09:00, 10:00 and 11:00. Keeping the first or keeping the last gives a different survivor when the arrival order changes. Comparing updated_at always keeps the 11:00 row.

### mcq

Question: rows can arrive in any order. How do you reliably keep the latest row per key in Python? Options: sort the rows by id and keep the first of each; build a dict by key and let the last row in the file overwrite; add rows to a set of seen keys; keep a dict by key and replace only when updated_at is newer. Answer: keep a dict by key and replace only when updated_at is newer, because comparing the timestamp gives the same answer whatever the arrival order.

### mcq

Question: a 40 GB daily file on an 8 GB machine, with duplicates across days. Where should deduplication happen? Options: in SQL after loading; in Python with a set of every key, before loading; in Python, after sorting the file by key; nowhere, because a primary key on the staging table is enough by itself. Answer: in SQL after loading, because duplicates across days are only visible where earlier days are stored, and the database handles the volume.

### explore

Coding activity: finish latest.sql. Replace the first placeholder with the columns to return, one row per customer_id, and the second with the ordering that decides which row counts as first, so each customer's most recently updated row is kept. A ROW_NUMBER query in a subquery or CTE may replace the starter lines. Run checks the query against four sample rows; it is not PostgreSQL.
