# Swapping the in-memory repository for a JDBC one

## Objectives

- Map between a table row and a Java object in both directions: bind fields to parameters when saving and read columns into a new object when finding
- Close the Connection, PreparedStatement and ResultSet with try-with-resources and state the order they close in
- Replace an in-memory repository with a JDBC implementation of the same interface so that only the line that constructs it changes

## Teaching

`JdbcCustomerRepository` implements `CustomerRepository`. Callers see no difference, so only the line that constructs the repository changes.

|  | `InMemoryCustomerRepository` | `JdbcCustomerRepository` |
| --- | --- | --- |
| Storage | A `HashMap` inside the running program | The `customers` table in PostgreSQL |
| What `save` does | Keeps the customer in the map | Inserts a row; PostgreSQL generates its id |
| The line in `Main` | `new CustomerService(new InMemoryCustomerRepository())` | `new CustomerService(new JdbcCustomerRepository())` |

JDBC methods throw the checked `SQLException`, which the interface does not declare, and a class that implements an interface cannot add a checked exception to its methods. So catch it inside the JDBC class and rethrow an unchecked exception of your own, such as `RepositoryException`.

Mapping runs both ways. `Customer` is a record, so `c.name()` and `c.city()` read its fields. `save` binds fields to the `?` parameters in placeholder order, counted from 1; `findById` reads columns into a new object. Here `INSERT` is `"INSERT INTO customers (name, city) VALUES (?, ?)"`. Preparing it with `Statement.RETURN_GENERATED_KEYS` lets `ps.getGeneratedKeys()` return the generated key after `executeUpdate()`: move to its row with `next()`, then read the id PostgreSQL gave the new row.

| Resource | Holds until it is closed |
| --- | --- |
| `Connection` | A session on the PostgreSQL server |
| `PreparedStatement` | Driver memory, and server resources only in some cases, such as server-prepared statements |
| `ResultSet` | Driver memory (by default pgJDBC reads the whole result into memory on the Java side), and server resources only when fetching through a cursor |

Declare them in try-with-resources headers and Java closes them when the block ends, even when an exception is thrown, in the reverse order they were opened.

```
try (Connection conn = Db.connect();
     PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setLong(1, id);
    try (ResultSet rs = ps.executeQuery()) {
        // read the row
    }
}
```

Closing a statement also closes its current `ResultSet`, if one exists. A connection opened without try-with-resources leaks on every call, until PostgreSQL refuses new connections.

The interface also declares `List<Customer> findAll();`, with no `throws` clause. Once the JDBC class implements it, `Main` builds the service with `new CustomerService(new JdbcCustomerRepository())` and nothing else changes.

A query that returns many rows needs all three resources: the connection, the statement and the result set. Each `rs.next()` moves to the next row and returns false after the last one. When the block ends they close in reverse: the result set, then the statement, then the connection.

## Recap

- Bind object fields to `?` parameters in placeholder order to save; read columns by label into a new object to find.
- Open the connection, statement and result set in try-with-resources; they close in reverse order, even on an exception.
- Implement the same interface and catch `SQLException` inside, so only the line that constructs the repository changes.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The empty line under the first TODO.

Next step: The placeholders follow the column list `(name, city)`, counted from 1.

Another hint Hint 2 of 2 for Activity 2

Where to act: The empty line under the second TODO.

Next step: The record's constructor takes id, name and city; the id comes from `keys`.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `try {` line under the first TODO.

Next step: Move the two declarations into the parentheses after `try`, separated by a semicolon.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `ResultSet` line under the second TODO.

Next step: Wrap it in its own `try ( … ) { }` around the code that reads it.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: Use the header shape from the activity before, with the query's `ResultSet` opened in a header too.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty line under the last TODO.

Next step: The `catch` at the end of `save` shows how to keep the interface unchanged.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Repository syntax from this topic, with generic examples Command or syntaxWhat it doesExample `try (A a = …; B b = …) { … }`Closes `b`, then `a`, when the block ends, even on an exception`try (var in = Files.newBufferedReader(src); var out = Files.newBufferedWriter(dst)) { … }` closes `out`, then `in` `ps.setString(`i`,`value`)`Binds placeholder i, counted from 1 in the order of the column list`INSERT INTO products (title, price) VALUES (?, ?)`: the title is placeholder 1 `rs.getString("`label`")`Reads a column of the current row by its label`new Product(rs.getLong("id"), rs.getString("title"))` `ps.getGeneratedKeys()`After `executeUpdate()`, returns the generated key when the statement was prepared with `Statement.RETURN_GENERATED_KEYS`; call `next()` before reading it`try (ResultSet keys = ps.getGeneratedKeys()) { … }` `catch (SQLException e) { throw new`X`(…, e); }`Keeps the checked exception out of a signature the interface fixes, and keeps the cause`throw new IllegalStateException("load failed", e);`

## Sources

Checked against these live official sources on 2026-11-09 for Java SE 25. This page never runs Java, JDBC or a database: the editors read your method's text rather than compiling it, and the open and close log is simulated.

- The Java Tutorials: The try-with-resources Statement (reverse close order)
- Java SE 25 API: Statement.close also closes its current ResultSet
- Java SE 25 API: PreparedStatement setters
- The Java Tutorials: Processing SQL Statements with JDBC

## Static interaction alternatives

### predict

Question: you have written JdbcCustomerRepository. What else must change for the service to use it? Options: every CustomerService method, to add the SQL; the interface, so each method declares throws SQLException; the service constructor's parameter type; only the line in Main that constructs the repository. Answer: only the line in Main that constructs the repository. The service depends on the interface, so only the object you pass in changes.

### explore

Typed editor activity. JdbcCustomerRepository.java holds save(Customer c), which prepares INSERT with RETURN_GENERATED_KEYS, runs executeUpdate and opens the generated keys. One TODO sits above an empty line before executeUpdate, and one above an empty line after keys.next(). Bind the customer's name and city to the two placeholders, then return a Customer with the generated id and the customer's name and city. Run simulates save(new Customer(0, "Dee", "Hull")) against the three sample customers.

### explore

Typed editor activity. JdbcCustomerRepository.java holds findById(long id). The connection and statement are plain local variables inside a try with no resources, and the result set is a plain local opened after setLong. One TODO sits directly above the try line and one directly above the ResultSet line. Open the connection and statement in a try-with-resources header and the result set in its own try-with-resources after setLong, keeping the catch. Run simulates findById(2) and prints what opened and closed.

### explore

Typed final activity. JdbcCustomerRepository.java holds findAll(), which creates the list all and the SQL text, then returns all. One TODO sits above an empty line for the resources, one above an empty line for the rows, and one above an empty line for the catch. Open the connection, statement and result set so all three close, add a Customer to all for each row, and catch SQLException so the signature matches the interface. Run simulates Main building the service with the JDBC repository and listing the three sample customers.
