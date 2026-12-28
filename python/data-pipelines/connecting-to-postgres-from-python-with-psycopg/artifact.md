# Connecting to Postgres from Python with psycopg

## Objectives

- Connect to a learner-local PostgreSQL database with psycopg.connect, reading the connection string from an environment variable instead of hard-coding it
- Run a parameterized query with %s placeholders and fetch its rows, and explain why formatting values into the SQL string invites SQL injection
- Manage the connection and transaction with with blocks, predicting when psycopg commits and when it rolls back

## Teaching

Read the connection string from the environment, so it stays out of your source and differs per machine: `os.environ["DATABASE_URL"]`. Pass it to `psycopg.connect`.

Then run a query with `%s` placeholders and a separate sequence of values. psycopg keeps values apart from the SQL text, so a value is never parsed as SQL: `%s` plays the part of `?` in a JDBC `PreparedStatement`, and psycopg sends each one to the server as a numbered slot (`$1`, `$2`, ...). Use `%s` for every type, never put quotes around it, and pass a tuple even for one value: `(name,)`.

```
conninfo = os.environ["DATABASE_URL"]
with psycopg.connect(conninfo) as conn:
    with conn.cursor() as cur:
        cur.execute(
            "SELECT id FROM users "
            "WHERE city = %s",
            (city,),
        )
        rows = cur.fetchall()
```

| How the query is built | SQL text sent | Values sent |
| --- | --- | --- |
| An f-string or `+` with the value | Contains the customer text | None |
| The `%` operator into the string | Contains the customer text | None |
| A `%s` placeholder and a tuple | Fixed, with `%s` | The customer text, separately |

Like JDBC with autocommit off, psycopg starts a transaction with the first statement. Leaving `with psycopg.connect(...) as conn:` normally commits. Leaving it because of an exception rolls back, and the exception keeps propagating. Either way the connection closes.

Without a `with` block you must call `conn.commit()` yourself. If you close the connection without committing, the work is lost. The cursor block only closes the cursor; it does not commit.

| How the block ends | What psycopg does |
| --- | --- |
| A clean exit from `with psycopg.connect(...)` | Commits, then closes |
| An exception inside the block | Rolls back, closes, and the exception keeps propagating |
| Leaving a `with conn.cursor()` block | Closes the cursor only; nothing commits |

A lookup needs three things: a connection string from the environment, a `with` block around the connection, and `execute` with `%s` plus a tuple of values. Then `fetchall()` returns a list of row tuples.

This lookup of users by city has that shape. Your task uses orders by customer. Keep the shape and change the query.

```
conninfo = os.environ["DATABASE_URL"]
with psycopg.connect(conninfo) as conn:
    with conn.cursor() as cur:
        cur.execute(
            "SELECT id FROM users "
            "WHERE city = %s",
            (city,),
        )
        rows = cur.fetchall()
```

## Recap

- Read the connection string from an environment variable; never hard-code credentials.
- Pass values separately with `%s` and a tuple. Formatting values into SQL invites injection, because a value becomes part of the statement.
- Leaving `with psycopg.connect(...)` commits on a clean exit, rolls back on an exception, and closes the connection.
- A cursor block closes the cursor only. Without a connection block you must call `commit()` yourself.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The SQL text line in the simulator.

Next step: Look for the customer text inside the SQL text, then switch modes and look again.

Where to act: The table above the question, row by row.

Next step: Find how this block ends, then read what psycopg does to the open transaction in that case.

Where to act: The `___` lines in `find_orders`.

Next step: Work through the users-by-city example's parts in order: connection string, the two `with` blocks, then `execute`.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `execute` call.

Next step: Check that the value arrives as a second argument, and that it is a tuple even though there is only one value.

- This lesson simulator does not run Python or contact a database. It reads the connect, cursor, execute and fetch shape and traces it over sample rows.
- Code in another form may show a problem even when it is valid Python.
- It does not cover `conn.execute(…)` without a cursor block, or named `%(name)s` placeholders.

Quick reference Close Cheat sheet psycopg syntax from this topic, with generic examples Command or syntaxWhat it doesExample `os.environ["`NAME`"]`Reads an environment variable; `KeyError` if it is missing`token = os.environ["API_TOKEN"]` `with psycopg.connect(`dsn`) as conn:`Opens a connection: a clean exit commits, an exception rolls back`with psycopg.connect(dsn) as db:` `with conn.cursor() as cur:`Opens a cursor; closing it does not commit`with db.cursor() as c:` `cur.execute(`sql`,`params`)`Runs SQL; each `%s` takes one value from the tuple`c.execute("DELETE FROM carts WHERE id = %s", (cart_id,))` `cur.fetchall()`Returns the result rows as a list of tuples`rows = c.fetchall()` `conn.commit()`Commits by hand when there is no connection block`db.commit()`

## Sources

Checked against these official psycopg and PostgreSQL pages on 2026-11-04.

- psycopg 3: Basic module usage
- psycopg 3: Passing parameters to SQL queries
- psycopg 3: Transactions management
- PostgreSQL: libpq connection strings
- psycopg 3: sql, SQL string composition
- psycopg 3: Differences from psycopg2

## Static interaction alternatives

### predict

Question: name holds the user text x'; DROP TABLE orders; -- and the code runs cur.execute with an f-string that puts name inside quotes in SELECT * FROM orders WHERE customer = '...'. What does PostgreSQL receive? Options: the SELECT with name passed separately; one SQL string where the quote ends the literal and the rest runs as SQL; nothing, because psycopg raises an error; the SELECT with the quote escaped. Answer: one SQL string; the quote ends the literal and the rest runs as SQL, because the f-string built the text before psycopg saw it.

### explore

Simulator: with an f-string, the customer text is merged into the SQL text and values sent is empty. With a %s placeholder, the SQL text stays fixed and the customer text travels separately as a value.

### mcq

Question: why does cur.execute(sql, (name,)) stop that text from changing the statement? Options: psycopg removes dangerous words; the tuple makes the text read-only; parameters only work on SELECT; SQL text and values reach the server separately, so the value is never parsed as SQL.

### mcq

Question: inside with psycopg.connect(conninfo) as conn, two inserts run into an empty orders table, then raise ValueError("bad batch"). How many rows does orders hold afterwards? Options: two, each execute commits; one, the first insert committed; zero, the exception rolls back both inserts; two, the block commits regardless.

### explore

Coding activity: finish find_orders so that it reads the connection string from the DATABASE_URL environment variable, opens the connection and a cursor in with blocks, runs a parameterized SELECT on orders filtered on customer, and returns the fetched rows.
