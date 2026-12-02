# Prepared statements and SQL injection

## Objectives

- Explain how a value concatenated into SQL text can change what the statement does, and why a value bound to a ? parameter cannot
- Rewrite a concatenated JDBC query as a PreparedStatement with ? placeholders and 1-based setter calls
- Choose executeQuery for a SELECT and executeUpdate for INSERT, UPDATE or DELETE, and read the row count executeUpdate returns

## Teaching

Concatenation pastes the typed value into the SQL text, and the database parses whatever text arrives. A quote in the value ends the string literal early, and the rest is read as SQL. That is SQL injection.

With a `?` placeholder the SQL text is fixed before any value exists. The value is sent separately and is only ever a value, never SQL. OWASP lists these parameterized queries as the first defense.

Bind every value. Here the same pattern finds customers by name:

```
String sql = "SELECT id, name, city FROM customers WHERE name = ?";
try (PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setString(1, name);
    try (ResultSet rs = ps.executeQuery()) {
        // map rows as before
    }
}
```

| Rule | Why |
| --- | --- |
| Fixed text, with `?` without quotes | If the text was built with `+`, the injection is already in it, even inside `prepareStatement`. A `'?'` in quotes is a literal question mark. |
| One setter per `?`, numbered from 1 | Parameter numbers follow the placeholders from left to right. |
| Bind before you execute | The statement runs with the values bound at that moment; a value bound later is too late. |

Pick the execute method by what the statement gives back:

| Call | Runs | Returns |
| --- | --- | --- |
| `executeQuery()` | `SELECT` | A `ResultSet` of rows |
| `executeUpdate()` | `INSERT`, `UPDATE` or `DELETE` | An `int`: the number of rows changed |
| Either, on the wrong kind | The other kind of statement | An `SQLException` instead of the result; an `UPDATE` sent with `executeQuery()` still changes its rows before the exception |

Zero rows changed is not an error: the statement succeeded and matched nothing, and the caller can check the count. With two placeholders, the setter numbers follow the `?` from left to right, so the first `?` in the text is parameter 1 wherever its column appears.

## Recap

- A concatenated value becomes SQL text and can change what the statement does; a bound `?` value cannot.
- Fixed text with `?`, then `setString`, `setInt` or `setLong` from index 1, then execute.
- `executeQuery` for `SELECT`; `executeUpdate` for changes, returning the row count.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Concatenate buttons.

Next step: Watch where the quote in the typed value lands in the text sent.

Another hint Hint 2 of 2 for Activity 2

Where to act: The Bind buttons.

Next step: Send the same value bound, and compare the text sent with the concatenated version.

Where to act: The `String sql` line under the first TODO.

Next step: One fixed text with `?` where the value went, and no `+`.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `try` under the second TODO.

Next step: The setter must run before `executeQuery()`, which sits in the `try` header now. Keep only the statement in the header, bind inside the body, then open the `ResultSet` in its own `try`.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `String sql` line under the first TODO.

Next step: An `UPDATE` of `customers` that sets `city` for the row whose `name` matches, with each value replaced by `?`.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty lines under the second and third TODOs.

Next step: Count the `?` from the left to number the setters. The reading table names the call that returns a count; return what it gives.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Prepared statement syntax from this topic, with generic examples on a products table Command or syntaxWhat it doesExample `?` in the SQL textMarks where a value goes; the text stays fixed`... WHERE sku = ?` `conn.prepareStatement(`sql`)`Prepares the fixed text once`conn.prepareStatement(sql)` `ps.setString(`n, value`)`, `setLong`, `setInt`Binds a value to placeholder n, counted from 1`ps.setLong(1, productId)` `ps.executeQuery()`Runs a `SELECT` and returns a `ResultSet``try (ResultSet rs = ps.executeQuery())` `ps.executeUpdate()`Runs `INSERT`, `UPDATE` or `DELETE` and returns the rows changed`int n = ps.executeUpdate();`

## Sources

Checked against these live official sources on 2026-11-09 for Java SE 25 and pgJDBC 42.7. This page never runs Java, JDBC or a database: the explorer and the editors are simulated, and the editors read your method's text rather than compiling it.

- The Java Tutorials: Using Prepared Statements
- Java SE 25 API: PreparedStatement
- OWASP SQL Injection Prevention Cheat Sheet
- pgJDBC: Issuing a Query and Processing the Result

## Static interaction alternatives

### predict

Question: findByCity builds its SQL as "SELECT id, name, city FROM customers WHERE city = '" + city + "'", and the customers table has three rows. A user types x' OR '1'='1 into the search box. What does the query return? Options: no rows, because no city is called that; all three customers; an error, because PostgreSQL rejects quotes in a value; no rows, because Java escapes the quotes automatically. Answer: all three customers. The text becomes WHERE city = 'x' OR '1'='1', which is true for every row.

### explore

Explorer: the same typed values sent two ways to SELECT id, name, city FROM customers WHERE city = .... Concatenated Leeds: WHERE city = 'Leeds', 2 rows. Concatenated x' OR '1'='1: WHERE city = 'x' OR '1'='1', every row, because the quote ended the string and OR '1'='1' became SQL. Concatenated St. John's: the quote ends the string early and the leftover text is a syntax error. Bound with ?: the SQL text stays WHERE city = ? and the value is compared as a whole string, so x' OR '1'='1 and St. John's each return 0 rows with no error.

### explore

Typed editor activity. CustomerQueries.java holds findByCity, which builds its SQL by joining city into the text and runs executeQuery in the same try header as prepareStatement. A TODO sits directly above the SQL line and another directly above the try. Make the SQL text fixed with an unquoted ? where the city goes, and bind city with a setter before the query runs. Run simulates two searches: x' OR '1'='1 should return 0 rows and Leeds 2 rows.

### explore

Typed final activity. CustomerCommands.java holds moveCustomer(conn, name, city) with an empty SQL string and three TODO comments: write the UPDATE with a ? for the new city and one for the name, bind each value to its own placeholder, then run it and return how many rows changed. Run simulates moveCustomer(conn, "Chidi", "Hull"), which should change 1 row and return 1, then moveCustomer(conn, "Dee", "Hull"), which should change 0 rows and return 0.
