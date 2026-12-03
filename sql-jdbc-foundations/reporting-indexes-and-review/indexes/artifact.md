# Indexes

## Objectives

- Explain how an index speeds up a lookup and what it costs on writes and storage
- Create a B-tree index, including a multicolumn index, that matches a described query
- Identify the indexes PostgreSQL creates automatically for PRIMARY KEY and UNIQUE constraints

## Teaching

An index is a separate, sorted lookup structure that points to table rows. The default kind is a B-tree, which handles `=`, `<`, `>`, `BETWEEN` and sorting.

```
CREATE INDEX users_email_idx ON users (email);
```

The planner then uses the index when it judges that cheaper than a sequential scan. The cost: PostgreSQL keeps every index synchronized with its table, so each `INSERT`, `UPDATE` and `DELETE` does extra work, and each index takes disk space. Remove indexes no query uses.

A multicolumn index lists several columns. Read a multicolumn index from left to right. Put columns tested with `=` first; then put the first column tested with a range such as `>=`. Those columns reduce the portion PostgreSQL must read. PostgreSQL 18 can sometimes use a later column through skip scan, but that depends on the data and planner estimates, so do not rely on it as the basic design rule.

The index name is optional. Without one, PostgreSQL names the index after the table and its columns, ending in `_idx`.

Declaring a `PRIMARY KEY` or a `UNIQUE` constraint makes PostgreSQL create a unique B-tree index on those columns, which it uses to enforce the constraint. Declaring a `FOREIGN KEY` does not create an index on the referencing columns; add one yourself when deletes on the referenced table or joins need it. `NOT NULL` and `CHECK` create no index.

A `sensor_readings` table receives thousands of new rows every minute and is queried once a night. Someone has added eight indexes to it, "to be safe".

PostgreSQL keeps every index synchronized with the table, so eight indexes mean eight extra updates on every insert, plus their disk space. An index no query uses still costs both, and PostgreSQL never drops one by itself: removing unused indexes is your job. Keep the indexes a query uses and drop the rest.

```
DROP INDEX index_name;
```

`DROP INDEX` also takes several names separated by commas. To see the indexes a table has, query the `pg_indexes` system view, which lists one row per index with its `tablename`, `indexname` and the `indexdef` that would create it. The index behind a primary key is listed too.

The eight added indexes on `sensor_readings` (its primary key, `reading_id`, has its own index as well)

| indexname | column |
| --- | --- |
| sensor_readings_sensor_id_idx | sensor_id |
| sensor_readings_read_at_idx | read_at |
| sensor_readings_value_idx | value |
| sensor_readings_unit_idx | unit |
| sensor_readings_note_idx | note |
| sensor_readings_battery_idx | battery |
| sensor_readings_firmware_idx | firmware |
| sensor_readings_site_idx | site |

## Recap

- Without an index, PostgreSQL must read every row; a B-tree index lets it find matching rows directly.
- Every index is kept in step with its table, so it slows `INSERT`, `UPDATE` and `DELETE` and takes disk space.
- In a multicolumn index, put equality-tested columns first and the range-tested column after them.
- `PRIMARY KEY` and `UNIQUE` create a unique B-tree index automatically; a foreign key does not.

The Quick reference keeps this syntax handy.

## Cheat sheet

A phone book is sorted by surname, then first name. Finding every Garcia whose first name starts with M is quick: open at Garcia, then read only that run. Finding everyone named Maria is slow, because the Marias are scattered across every surname. And every new listing must be slotted into its place before the book is reprinted.

A sorted lookup helps most when your search fixes its first sort key, and keeping it sorted costs work on every change.

Where to act: The brackets after `ON orders` in your statement, where the column list goes.

Next step: Sort the query's two conditions into an equality test and a range test; an index on only one of them leaves the other to be checked row by row.

Another hint Hint 2 of 2 for Activity 2

Where to act: The order of the columns inside those brackets.

Next step: Apply the leading-column rule from the reading: which kind of test should the first column carry so the range test can still narrow the read?

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.
- EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as `EXPLAIN (COSTS OFF)` prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The two choices under each declaration.

Next step: Ask whether checking the declaration means looking across other rows for the same value. Only those constraints come with an index.

Optional time: about 5 minutes, in addition to this topic's time.

On your own PostgreSQL database, create a small table with a `PRIMARY KEY`, a `UNIQUE` column and a column that references another table. In `psql`, run `\d` followed by the table name and read the Indexes: section of its description.

Success criteria: you can point to the index behind the primary key and the one behind the unique constraint, and you can say why the referencing column has none until you create it.

Where to act: The empty line under the first TODO.

Next step: Compare each added index's column with the report's `WHERE` clause. Every index whose column the report never tests can go, in one `DROP INDEX` with the names separated by commas.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty line under the second TODO.

Next step: Select the `indexname` column from `pg_indexes`, and keep only the rows whose `tablename` is the sensor table.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.
- EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as `EXPLAIN (COSTS OFF)` prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Index syntax from this topic, with generic examples Command or syntaxWhat it doesExample One columnCreates a B-tree index on one column`CREATE INDEX users_email_idx ON users (email);` Several columnsReads from left to right: equality-tested columns first, then the range-tested column`CREATE INDEX name ON table (equality_col, range_col);` AutomaticA unique B-tree index comes with each of these constraints`PRIMARY KEY`, `UNIQUE` RemoveDrops one or more indexes`DROP INDEX name;` ListOne row per index, with its table and definition`SELECT indexname FROM pg_indexes WHERE tablename = 'users';`

## Sources

Claims on this page were checked against the PostgreSQL 18 documentation on 7 November 2026 (UTC). Planner choices can vary by version and data. The practice editor runs only the subset listed under it.

- 11.1 Introduction: without an index the whole table is scanned; indexes add overhead to data manipulation and unused ones should be removed.
- 11.2.1 B-Tree: the default index type and the operators it supports.
- 11.3 Multicolumn Indexes: the leading-column rule.
- CREATE INDEX: synopsis, optional name and default name.
- 5.5 Constraints: unique and primary-key constraints create a unique B-tree index; a foreign key does not create one.
- DROP INDEX: removes one or more indexes.
- pg_indexes: the system view that lists each index.

## Static interaction alternatives

### predict

Question: a users table holds a million rows, and its email column has no index and no constraint. How does PostgreSQL run SELECT * FROM users WHERE email = 'ana@example.com'; ? Options: it reads every row and checks each email; it jumps straight to the row, because tables are kept sorted; it reads rows until the first match, then stops; it refuses to run the query without an index. Answer: it reads every row. With no index on email, a sequential scan is the only way to find every match.

### explore

Typed CREATE INDEX activity. indexes.sql starts with comments that show orders(id PRIMARY KEY, customer_id, created_at, status, total) and the query SELECT * FROM orders WHERE customer_id = 42 AND created_at >= '2026-01-01';, then two TODO comments above an empty line. Write one CREATE INDEX statement on orders whose columns suit both conditions. Run reports CREATE INDEX, and the check reads each indexed column from the left: an equality-tested leading column and the range-tested column after it both narrow the part of the index read; a leading range-tested column narrows the read, but the equality test on a later column is then only checked inside that range; an index on only one of the two columns leaves the other condition to be checked on table rows.

### explore

Sorting activity with answers. id integer PRIMARY KEY: index created automatically, a unique B-tree index. email text UNIQUE: index created automatically, a unique B-tree index. customer_id integer REFERENCES customers (id): no index is created on the referencing column. name text NOT NULL: no index. total numeric CHECK (total >= 0): no index.

### explore

Typed final activity. trim-indexes.sql starts with comments: sensor_readings has eight added indexes, and its only query, the nightly report, filters by sensor_id. Under the first TODO, drop every added index that no query uses and keep the one on sensor_id. Under the second TODO, list the indexes left on sensor_readings from the pg_indexes view by indexname. A correct run shows DROP INDEX, then two names: the primary key's index and the index on sensor_id.
