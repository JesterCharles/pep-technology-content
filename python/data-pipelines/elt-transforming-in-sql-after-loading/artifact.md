# ELT: transforming in SQL after loading

## Objectives

- Distinguish ETL from ELT and explain why this pipeline loads raw rows first and transforms them inside PostgreSQL
- Write an INSERT ... SELECT or CREATE TABLE AS statement with a common table expression that cleans and reshapes staging rows into a target table
- Run the SQL transform from Python inside one transaction so that a failure leaves the target table unchanged

## Teaching

ETL transforms in your program, then loads the finished rows. ELT loads raw rows first, then transforms them inside the database with SQL.

This pipeline uses ELT. Raw rows sit in staging, so when the transform is wrong you fix the SQL and rerun without refetching the source. Set-based SQL also runs next to the data, and the database enforces types and constraints.

| Style | Where the transform runs | A transform bug means |
| --- | --- | --- |
| ETL | In your program, before loading | Extracting from the source again |
| ELT | Inside PostgreSQL, after loading raw rows | Rerunning only the SQL on staging |

A rebuild often has two steps: clear the target, then fill it. Run them in one `with psycopg.connect(...)` block so readers never see a half-built table. A failure rolls back both, leaving the old rows.

In autocommit mode, the same switch as JDBC's `setAutoCommit(true)`, each statement commits alone, so a failure in step two leaves the target empty.

```
with psycopg.connect(conninfo) as conn:
    conn.execute("DELETE FROM orders_clean")
    conn.execute(TRANSFORM_SQL)
```

`TRANSFORM_SQL` holds the `INSERT … SELECT` you write next.

You wrote CTEs in SQL foundations; here one cleans staging rows. `WITH name AS (SELECT ...)` names a temporary result that the rest of this statement can read, and `INSERT INTO target SELECT ... FROM name` writes it. Staging columns are usually text: cast with `::int` and tidy with `lower(trim(x))`. `CREATE TABLE target AS SELECT ...` instead creates a new table.

```
WITH trimmed AS (
    SELECT id, lower(trim(city)) AS city
    FROM staging_users
    WHERE city IS NOT NULL
)
INSERT INTO users_clean (id, city)
SELECT id, city FROM trimmed;
```

| To | Write |
| --- | --- |
| Drop spaces and capitals | `lower(trim(x))` Example: `lower(trim(city))` |
| Turn text into a whole number | `x::int` or `CAST(x AS int)` Example: `age::int` |
| Keep some rows | `WHERE` with a condition Example: `WHERE city IS NOT NULL` |

Your task cleans these three `staging_orders` rows. Every column is text; the quotes show the spaces.

```
id | email          | units
1  | '  ADA@X.ORG ' | '2'
2  | 'grace@x.org'  | '0'
3  | 'Linus@X.org'  | '5'
```

Keep the lines outside the parentheses as given.

## Recap

- ETL transforms before loading; ELT loads raw rows and transforms inside the database.
- Raw rows in staging let you fix and replay a transform without going back to the source.
- `WITH name AS (SELECT …)` plus `INSERT … SELECT` cleans and reshapes in one statement.
- Run the transform in one transaction, so a failure leaves the target unchanged.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Must rerun line in the simulator.

Next step: Press Find a transform bug under each style and compare how far back each must go.

Where to act: The two checkboxes above the Run transform button.

Next step: Turn on Step 2 fails first, then run once with Autocommit off and once with it on.

Where to act: The first `___` inside the `WITH` parentheses.

Next step: Write the columns first, then `FROM`, then the filter, following the `staging_users` example.

Another hint Hint 2 of 2 for Activity 4

Where to act: The filter on your `SELECT`.

Next step: Look at the row with 0 and at the type of every staging column before you compare.

- This lesson simulator is not PostgreSQL. It reads one `SELECT` from `staging_orders` inside the CTE, with `lower`, `trim`, a cast and one `WHERE` comparison, and simulates it over the three sample rows.
- SQL in another form may show a problem even when PostgreSQL would accept it. It does not cover `NULLIF`, `CASE` or `CREATE TABLE AS` in place of the given `INSERT`.

Quick reference Close Cheat sheet ELT SQL from this topic, with generic examples Command or syntaxWhat it doesExample `WITH` name `AS (SELECT …)`Names a temporary result the rest of the statement reads`WITH adults AS (SELECT id FROM people)` `INSERT INTO` table `(`cols`) SELECT …`Writes a query's rows into a table`INSERT INTO archive (id) SELECT id FROM adults;` `lower(trim(`x`))`Drops surrounding spaces, then lowercases`lower(trim(city))` x`::int`Casts text to a whole number`age::int` `CREATE TABLE` name `AS SELECT …`Builds a new table from a query`CREATE TABLE report AS SELECT id FROM adults;` `with psycopg.connect(`dsn`) as conn:`Runs the statements in one transaction`conn.execute("DELETE FROM report")`

## Sources

Checked against these official PostgreSQL and psycopg pages on 2026-11-04.

- PostgreSQL: WITH queries (common table expressions)
- PostgreSQL: CREATE TABLE AS
- PostgreSQL: INSERT
- psycopg 3: Transactions management

## Static interaction alternatives

### predict

Question: staging_orders holds one million rows, and Python runs conn.execute with INSERT INTO orders_clean (id, units) SELECT id, units::int FROM staging_orders WHERE units::int >= 10. How many rows reach the Python process? Options: one million, then Python filters them; only the rows that pass the filter; none, PostgreSQL does the work itself; one row at a time. Answer: none. Python sends only the statement, and the rows move inside the database.

### explore

Simulator: under ETL, a transform bug means extracting from the source again because only transformed rows were kept. Under ELT, raw rows stay in staging, so fixing a transform bug means rerunning only the SQL.

### mcq

Question: what is the main practical gain of keeping raw rows in staging? Options: raw rows never need validating; Python no longer needs to connect; the staging table enforces all the business rules; a bad transform can be fixed and rerun without refetching the source.

### explore

Simulator: orders_clean starts with 3 rows and the rebuild produces 5. With one transaction and a failing step 2, 3 rows remain. With autocommit and a failing step 2, 0 rows remain. Without failure, 5 rows remain in either case.

### mcq

Question: the DELETE and the INSERT ... SELECT run in one connection block with autocommit off, and the INSERT ... SELECT fails. What do readers of orders_clean see? Options: an empty table; the rows from the last good run; a mix of old and new rows; the rows inserted before the failure.

### explore

Coding activity: complete a common table expression that reads staging_orders, outputs id, a lowercased and trimmed email and units as an integer, and keeps only rows with units above zero; the given INSERT writes the result into orders_clean.
