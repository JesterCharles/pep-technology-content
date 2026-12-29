# Loading into a staging table with upserts

## Objectives

- Open a psycopg connection from an environment-variable connection string in a with block, then load parsed records into a staging table in batches with executemany or COPY instead of one statement per row
- Write an INSERT ... ON CONFLICT ... DO UPDATE upsert keyed on a unique constraint and predict the table after the same load runs twice
- Explain why the load is made idempotent so a failed or repeated run leaves no duplicate rows

## Teaching

A staging table is a plain landing table that holds raw loaded rows before they are cleaned into the real tables. psycopg is the PostgreSQL driver for Python: open the connection from an environment variable in a `with` block, `with psycopg.connect(os.environ["DATABASE_URL"]) as conn:`. A clean exit commits; an exception rolls back. `conn.cursor()` gives a cursor that runs statements, and each `%s` marks where one value from the row goes, like `?` in a JDBC `PreparedStatement`.

Inside, avoid one `execute` and commit per row. `cur.executemany(sql, rows)` sends the same statement for many rows. `COPY` through `cur.copy(...)` is the fastest route for plain bulk loading, but it has no conflict handling, so upserts use `executemany`, or COPY into a temporary table first and upsert from it.

```
with conn.cursor() as cur:
    cur.executemany(
        "INSERT INTO staging_events (id, kind) "
        "VALUES (%s, %s)",
        batch,
    )
```

| Load shape | Commits | A crash at row 600 leaves |
| --- | --- | --- |
| One `execute` and `commit()` per row | One per row | The 600 rows committed so far |
| `executemany` inside one connection block | One, at the end | Nothing |
| `COPY` inside one connection block | One, at the end | Nothing |

Pipelines get rerun: a job times out, an operator retries, yesterday's file arrives twice. A load is idempotent when any number of repeats leaves the same table as one run.

Two choices together give you that. A unique key with an upsert means a repeated row cannot add a duplicate, and one transaction means a failed run leaves no partial batch to clean up.

An upsert is an `INSERT` that updates the existing row when its key is already there; you write one in the next activity.

`INSERT ... ON CONFLICT (key) DO UPDATE SET ...` inserts a new key and updates an existing one. The key columns must match a unique constraint or primary key. Inside `SET`, `EXCLUDED` is the row you tried to insert. `DO NOTHING` keeps the old row instead.

```
INSERT INTO subscribers (username, plan)
VALUES (%s, %s)
ON CONFLICT (username)
DO UPDATE SET plan = EXCLUDED.plan;
```

| Clause after `VALUES` | On a repeated key |
| --- | --- |
| None | The load stops with a unique violation and rolls back |
| `ON CONFLICT (key) DO NOTHING` | Keeps the existing row |
| `ON CONFLICT (key) DO UPDATE SET …` | Updates the existing row from `EXCLUDED` |

The load sends this batch with `cur.executemany`, one statement per row: order 101 (amount 2, status new), 102 (amount 5, status new), 102 again (amount 7, status corrected) and 103 (amount 1, status new).

## Recap

- Open the connection from an environment variable in a `with` block, and send rows in batches with `executemany` or `COPY`, not one commit per row.
- An upsert names the conflict key and sets each column from `EXCLUDED`; the key must match a unique constraint.
- One transaction plus an upsert makes a load idempotent: a repeat leaves the table unchanged and a failure leaves no partial batch.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Rows left in the table number in the simulator.

Next step: Set the crash to row 600 and compare the number across the three shapes.

Where to act: The two choices in the reading: one transaction, and an upsert on the key.

Next step: Work out what the crashed run left behind first, then what the upsert does with each repeated `order_no`.

Where to act: The first `___`, directly after `VALUES`.

Next step: Name the conflict column first, then say which action to take.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `SET` list inside your clause.

Next step: Give each non-key column a value from the incoming row, using the name for the row you tried to insert.

- This lesson simulator is not PostgreSQL. It reads one `INSERT ... VALUES` with an `ON CONFLICT` clause and simulates it over a small sample, run twice.
- SQL in another form may show a problem even when PostgreSQL would accept it. It does not cover a `WHERE` on the update, `RETURNING` or a multi-row `VALUES`.

Quick reference Close Cheat sheet Loading and upsert syntax from this topic, with generic examples Command or syntaxWhat it doesExample `cur.executemany(`sql`,`rows`)`Runs one statement for each row of a batch`c.executemany("INSERT INTO tags (name) VALUES (%s)", names)` `with cur.copy("COPY t (a, b) FROM STDIN") as cp:`Bulk-loads rows fast; a repeated key stops it`cp.write_row(row)` `ON CONFLICT (`key`) DO NOTHING`Keeps the existing row on a repeated key`ON CONFLICT (sku) DO NOTHING` `ON CONFLICT (`key`) DO UPDATE SET` col `= …`Updates the existing row on a repeated key`ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price` `EXCLUDED.`colThe incoming row's value for that column`EXCLUDED.price`

## Sources

Checked against these official PostgreSQL and psycopg pages on 2026-11-04.

- PostgreSQL: INSERT and ON CONFLICT
- psycopg 3: Using COPY TO and COPY FROM
- psycopg 3: Cursor classes
- psycopg 3: Transactions management
- psycopg 3: Passing parameters to SQL queries

## Static interaction alternatives

### predict

Question: order_no is the primary key of staging_orders, and a plain INSERT INTO staging_orders (order_no, amount) VALUES (%s, %s) loads the same rows twice. What happens on the second run? Options: every row is duplicated; PostgreSQL silently skips the rows it already has; the existing rows are updated; it fails with a unique violation and the transaction rolls back. Answer: it fails with a unique violation and the transaction rolls back, because a plain INSERT cannot reuse an existing primary key.

### explore

Simulator over a 1000-row file. Committing per row leaves as many rows as were processed before the crash. executemany and COPY in one transaction leave zero rows after a crash and all 1000 on success.

### mcq

Question: which load leaves no partial data behind if it crashes halfway? Options: one execute per row with a commit after each; one execute per row with a commit every 100 rows; executemany or COPY batches inside one connection block; any of them.

### mcq

Question: a 1000-row batch runs with executemany in one with block, keyed by an upsert on order_no. The first run crashes after row 600 and the whole file is rerun successfully. What does the table hold? Options: 1600 rows; one row per order_no with no duplicates; 600 rows; it depends on cleaning the table first.

### explore

Coding activity: finish an INSERT INTO staging_orders (order_no, amount, status) with a conflict clause so that loading the same batch twice leaves one row per order_no, and the corrected amount and status win.
