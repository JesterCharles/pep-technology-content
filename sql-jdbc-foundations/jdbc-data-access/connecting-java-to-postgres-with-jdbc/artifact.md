# Connecting Java to Postgres with JDBC

## Objectives

- Build a jdbc:postgresql URL from host, port and database, reading the settings from environment variables rather than hard-coding them
- Diagnose a failed connection from its message: missing driver, refused host and port, unknown database or rejected password
- Read query results by moving the ResultSet cursor with next() and mapping each row's columns into a Java object

## Teaching

JDBC is the `java.sql` API: interfaces such as `Connection`, `PreparedStatement` and `ResultSet`. A driver implements them for one database. For PostgreSQL that is pgJDBC, the Maven dependency `org.postgresql:postgresql`. Without it, `DriverManager` finds no driver for the URL and throws an `SQLException`.

The URL names the host, port and database, in this shape:

| Part | In `jdbc:postgresql://localhost:5432/shop` | Environment variable |
| --- | --- | --- |
| Prefix | `jdbc:postgresql://`, so pgJDBC accepts the URL | none: always the same |
| Host, then `:` and port | `localhost:5432` | `PGHOST`, `PGPORT` |
| `/` and database | `/shop` | `PGDATABASE` |

A connection fails at the first problem it meets, and each message names its cause. Read who reported it before you change anything:

| Message starts with | Reported by | Look at |
| --- | --- | --- |
| `No suitable driver found` | Java, before any network call | The pgJDBC dependency, or a typo in `jdbc:postgresql:` |
| `Connection to ... refused` | pgJDBC: nothing answered at that host and port | `PGHOST`, `PGPORT`, and whether PostgreSQL is running |
| `FATAL: database ... does not exist` | The PostgreSQL server | `PGDATABASE` and the database name in the URL |
| `FATAL: password authentication failed` | The PostgreSQL server | `PGUSER` and `PGPASSWORD` |

Once connected, a query's rows come back through a cursor:

```
try (Connection conn = DriverManager.getConnection(url, user, password);
     PreparedStatement ps = conn.prepareStatement(
         "SELECT id, name, city FROM customers ORDER BY id");
     ResultSet rs = ps.executeQuery()) {
    while (rs.next()) {
        customers.add(new Customer(
            rs.getLong("id"), rs.getString("name"), rs.getString("city")));
    }
}
```

A `ResultSet` is a cursor that starts before the first row. `next()` moves it one row on and returns `false` once no rows remain. Getters such as `getString("name")` read a column of the current row. Turning each row into a `Customer` is called mapping.

The project reads every setting from an environment variable, so the same code reaches your database and the tests' throwaway database, and no password is written in the code or committed to Git. `System.getenv("PGHOST")` returns that variable's value, or `null` when it is not set; joined into a URL, a `null` becomes the text `null`.

| Where it runs | Host and port | Database | User |
| --- | --- | --- | --- |
| Your laptop | `localhost`, `5432` | `shop` | `shop_app` |
| The test job | `db.test`, `6432` | `shop_test` | `shop_ci` |

Each place exports these as `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` and `PGPASSWORD`, and each has its own password. Nothing listens on `localhost` in the test job.

## Recap

- pgJDBC is the driver; without the dependency, `DriverManager` reports `No suitable driver found`.
- The URL is `jdbc:postgresql://host:port/database`; build it from environment variables, never from hard-coded values or a committed password.
- Read a failed connection's message first: refused means host and port, `FATAL` means the server answered and rejected the database or the login.
- Call `next()` before reading a row; map each row's columns into a new Java object until `next()` returns `false`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The run buttons under the settings card.

Next step: Run `java App` first, then the broken settings one at a time, and read the first words of each reply.

Another hint Hint 2 of 2 for Activity 2

Where to act: The reading column's message table.

Next step: Its middle column says who reported each message. Compare that column for each failure you see.

Where to act: The cursor marker in the rows table.

Next step: The cursor starts before row 1, so there is no current row to read until `rs.next()` has moved it.

Another hint Hint 2 of 2 for Activity 3

Where to act: The two buttons, in turn.

Next step: Alternate them: move, then map, once per row. After row 3, one more `rs.next()` ends the loop.

Where to act: The `String url` line under the first TODO.

Next step: Keep the fixed text of the URL, `jdbc:postgresql://`, the `:` and the `/`, and join a `System.getenv` value into each gap.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `getConnection` line under the second TODO.

Next step: Replace each quoted value with the environment variable that holds it, then run and compare both blocks of Output.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet JDBC connection and cursor syntax from this topic, with generic examples Command or syntaxWhat it doesExample `jdbc:postgresql://`host`:`port`/`databaseThe pgJDBC URL shape`jdbc:postgresql://reports.example:5432/sales` `System.getenv("`NAME`")`Reads one environment variable; `null` when it is not set`System.getenv("APP_MODE")` `DriverManager.getConnection(`url, user, password`)`Opens a connection through the driver that accepts the URL`DriverManager.getConnection(url, user, pass)` `rs.next()`Moves the cursor one row on; `false` when no rows remain`while (rs.next()) { ... }` `rs.getLong`, `rs.getString`Read a column of the current row, by label or 1-based index`rs.getString("title")` `No suitable driver found`No driver accepts the URLCheck the pgJDBC dependency and the `jdbc:postgresql:` prefix `Connection to ... refused`Nothing answered at that host and portCheck `PGHOST`, `PGPORT` and that PostgreSQL runs `FATAL: database ... does not exist`The server has no database by that nameCheck `PGDATABASE` `FATAL: password authentication failed`The server rejected the loginCheck `PGUSER` and `PGPASSWORD`

## Sources

Checked against these live official sources on 2026-11-09 for Java SE 25 and the PostgreSQL JDBC driver (pgJDBC 42.7). This page never runs Java, JDBC or a database: connections, rows and messages are simulated, and message wording is shortened from the driver and server.

- The Java Tutorials: Establishing a Connection
- The Java Tutorials: Retrieving and Modifying Values from Result Sets
- Java SE 25 API: DriverManager
- Java SE 25 API: ResultSet (cursor before the first row, next())
- pgJDBC: Initializing the Driver (Maven coordinates, connection URL)

## Static interaction alternatives

### predict

Question: a new Maven project has only JUnit in its pom.xml and runs DriverManager.getConnection("jdbc:postgresql://localhost:5432/shop", user, password). What happens? Options: it does not compile because DriverManager is unknown; it connects with the PostgreSQL driver built into the JDK; it compiles, then throws SQLException: No suitable driver found; it starts psql and sends the connection through it. Answer: it compiles, then throws No suitable driver found, because java.sql is part of the JDK but no PostgreSQL driver is on the classpath.

### explore

Connection attempts with PGHOST=localhost, PGPORT=5432, PGDATABASE=shop and PGUSER=shop_app. The settings shown: connected to database shop at localhost:5432. PGPORT=5544: Connection to localhost:5544 refused, reported by pgJDBC because nothing accepts connections on that port. PGDATABASE=shop_dev: FATAL: database "shop_dev" does not exist, from the server. A wrong PGPASSWORD: FATAL: password authentication failed for user "shop_app", from the server. pgJDBC removed from pom.xml: No suitable driver found for jdbc:postgresql://localhost:5432/shop, reported by Java before any network call.

### explore

Cursor activity: step through a ResultSet of three rows (1 Amara Leeds, 2 Bo York, 3 Chidi Leeds). The cursor starts before row 1, so reading first fails with: ResultSet not positioned properly, perhaps you need to call next. Each next() returns true and moves to rows 1, 2 and 3; each row is mapped with getLong("id"), getString("name") and getString("city") into a Customer. The fourth next() returns false and the loop ends with three customers.

### explore

Typed final activity. Db.java holds connect(), which builds jdbc:postgresql://localhost:5432/shop and logs in as shop_app with a literal password. Two TODO comments sit directly above the URL line and the getConnection line. Change them so the URL comes from PGHOST, PGPORT and PGDATABASE and the user and password from PGUSER and PGPASSWORD. Run simulates connect() on the laptop (localhost, 5432, shop) and in the test job (db.test, 6432, shop_test); a correct method connects in both.
