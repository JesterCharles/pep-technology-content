# Review: JDBC

## Objectives

- Retrieve and apply the steps to query a database from Java: get a Connection, prepare a statement, execute it, read the ResultSet and close resources with try-with-resources
- Explain why a PreparedStatement with ? parameters prevents SQL injection where string concatenation does not
- Decide when to group statements in one transaction with setAutoCommit(false), commit and rollback

## Teaching

| Object | Comes from |
| --- | --- |
| `Connection` | `DriverManager` |
| `PreparedStatement` | The connection prepares it |
| `ResultSet` | Executing the statement |

A `ResultSet` cursor starts before the first row. `next()` moves it to the next row and returns `false` when no rows remain; when it returns `true`, getters such as `getString("name")` read the current row. `executeQuery` returns a result set; `executeUpdate` returns the number of rows changed.

Two ways to put a city typed by a user into the query:

```
// Concatenation: the value becomes part of the SQL text
String sql = "SELECT id, name FROM customers WHERE city = '" + city + "'";
// Parameter: the SQL text is fixed; the value is bound separately
PreparedStatement ps = conn.prepareStatement(
    "SELECT id, name FROM customers WHERE city = ?");
ps.setString(1, city);
```

SQL injection happens when typed input changes the meaning of the SQL text itself.

With a `PreparedStatement`, the SQL text with its `?` placeholders is fixed before any value arrives. Each `setString` or `setInt` binds a value to a placeholder, and the database treats it only as a value, never as SQL. The OWASP SQL Injection Prevention Cheat Sheet names this, parameterized queries, as the first defense.

A new connection is in auto-commit mode: each statement is committed as soon as it completes. When several statements must succeed or fail together, turn auto-commit off and end the transaction yourself:

```
conn.setAutoCommit(false);
try {
    debit.executeUpdate();   // take 50 from account A
    credit.executeUpdate();  // add 50 to account B
    conn.commit();
} catch (SQLException e) {
    conn.rollback();
    throw e;
}
```

If the second update fails, `rollback()` undoes the first, so no money disappears.

In the editor, `redeemReward` makes two changes: it issues a voucher, then takes 100 points from the customer. The `customers` table has `CHECK (points >= 0)`. Customer 1 has 250 points; customer 2 has 40.

| Call | What it should leave committed |
| --- | --- |
| `redeemReward(conn, 1)` | One new voucher, and points 250 → 150 |
| `redeemReward(conn, 2)` | Nothing: no voucher, points still 40, and the exception reaches the caller |

## Model

The model: each JDBC object comes from the one before it, and the result set is a cursor you move with `next()`.

## Recap

- Connection, then `prepareStatement`, then setters, then `executeQuery`, then `while (rs.next())` with getters; try-with-resources closes them in reverse order.
- Concatenated input can change the SQL text; a `?` parameter is bound as a value and can never become SQL.
- Use `setAutoCommit(false)`, `commit()` and `rollback()` when several changes must succeed or fail together.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The first two steps of each option, then the step that reads columns.

Next step: Ask which object each method belongs to: a step can only run once the object it is called on exists, and a getter needs a current row.

A clerk reads instructions aloud to a warehouse crew: "Send the parcel to" followed by whatever the customer wrote on the form. One customer writes an address that ends "and also open the safe". Another clerk instead hands the crew a fixed instruction card with a blank box, and staples the customer's form to it; whatever the form says, it is only ever an address.

Reading input as part of the instructions lets it change them; attaching it as a separate value keeps it data.

Where to act: The City typed by the user field.

Next step: Use the crafted value shown in the task, then locate where its first quote closes the city literal and where its added condition begins.

Where to act: The options of the question.

Next step: Follow the order in the reading: when is the SQL text with its `?` fixed, and when does the value reach the database? Keep only the option that follows from that order.

Where to act: The empty line under the first TODO.

Next step: Count the changing statements, then imagine the program crashing between two of them: would the data be left half done? Stop each statement committing on its own.

Another hint Hint 2 of 2 for Activity 5

Where to act: The last two TODOs.

Next step: The commit goes after the second `executeUpdate`; the closing brace becomes a `catch` that rolls back, then rethrows, as in the reading.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Optional time: about 10 minutes, in addition to this topic's time.

In your JDBC project, add a repository method that saves an order and its items. Use only the steps on this page: one connection, prepared statements with `?` parameters, `setAutoCommit(false)`, `commit` and `rollback`, and try-with-resources.

Success criteria: when an item insert fails, for example because of a constraint, neither the order nor any of its items remains in the database, and every resource is closed.

Quick reference Close Cheat sheet JDBC steps reviewed on this page StepSyntax Connect`DriverManager.getConnection(url, user, password)` Prepare and bind`conn.prepareStatement("… WHERE city = ?")`, `ps.setString(1, city)` Read rows`try (ResultSet rs = ps.executeQuery()) { while (rs.next()) { … } }` Change rows`int changed = ps.executeUpdate();` Transaction`conn.setAutoCommit(false); … conn.commit();` or `conn.rollback();`

## Sources

Claims on this page were checked against the live official documentation below on 7 November 2026 (UTC), for Java SE 25 and the PostgreSQL JDBC driver. The practice editor simulates the JDBC calls it reads; it does not run Java or a database. Links open outside this lesson.

- Processing SQL Statements with JDBC: the steps, and closing with try-with-resources.
- The try-with-resources Statement: resources close in the opposite order of their creation.
- ResultSet (Java SE 25): the cursor starts before the first row; `next`.
- PreparedStatement (Java SE 25): setters, `executeQuery` and `executeUpdate`.
- Connection (Java SE 25): auto-commit by default, `setAutoCommit`, `commit` and `rollback`.
- Using Transactions.
- pgJDBC: Issuing a Query and Processing the Result.
- OWASP SQL Injection Prevention Cheat Sheet: prepared statements with parameterized queries.

## Static interaction alternatives

### predict

Retrieval question: the try-with-resources blocks open conn, then ps, then rs. When and in which order are they closed? Options: rs, then ps, then conn, even if an exception is thrown (correct: resources close in the opposite order of their creation, as each block ends); conn, then ps, then rs (wrong: that is the opening order); only conn, because closing it is enough (wrong: try-with-resources closes every declared resource); none, until the garbage collector runs (wrong: try-with-resources closes them when the block ends).

### mcq

Apply question: the JDBC query steps in order. Correct: get a Connection from DriverManager, prepare the statement on it, set the ? parameters, executeQuery, move with rs.next() and read the columns, close with try-with-resources. Wrong: preparing the statement before getting the connection (prepareStatement is a Connection method); executing before setting parameters (each ? needs a value first); reading columns before rs.next() (the cursor starts before the first row). Retry form: a getter called straight after executeQuery fails because rs.next() was never called to move to the first row.

### mcq

Retry question, shown only after one wrong answer: a second form of the same question, with its own options and an explanation for each option.

### explore

Injection explorer. The concatenated query puts the typed city inside quotes in the SQL text. For Lyon the text is SELECT id, name FROM customers WHERE city = 'Lyon'. For a value with a quote, such as O'Fallon, the quote ends the string literal early and the rest of the value is read as SQL, so the statement is malformed; a crafted value such as x' OR '1'='1 turns the condition into city = 'x' OR '1'='1', which is true for every customer. The prepared statement's SQL text is always SELECT id, name FROM customers WHERE city = ?, and parameter 1 is bound to the exact typed text as one string value.

### mcq

Apply question: why a bound ? value cannot change the query. Correct: the SQL text is fixed with its placeholders, and the value is sent separately and treated only as data. Wrong: the driver deletes quote characters from values (it keeps the value exactly); it rejects values that contain SQL keywords (it does not inspect values); it is safe because prepared statements run faster (speed has nothing to do with it). Retry form: conn.prepareStatement with the city concatenated into the SQL text is still open to injection, because the value is part of the text before preparing.

### mcq

Retry question, shown only after one wrong answer: a second form of the same question, with its own options and an explanation for each option.

### explore

Typed final activity. RewardService.java holds redeemReward(conn, customerId), which issues a voucher, then takes 100 points, under auto-commit. One TODO sits above an empty line before the try, one above an empty line after the second executeUpdate, and one directly above the try's closing brace. Turn auto-commit off before the first change, commit both after the second, and extend the closing brace into a catch for SQLException that rolls back and rethrows. Run simulates redeemReward(conn, 2), where taking 100 points breaks the CHECK, then redeemReward(conn, 1), where both changes succeed.
