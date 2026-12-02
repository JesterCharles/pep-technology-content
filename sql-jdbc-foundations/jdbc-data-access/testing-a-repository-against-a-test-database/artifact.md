# Testing a repository against a provided test database

## Objectives

- Explain why repository tests run against a separate, freshly created test database rather than the development database
- Read a failing repository test's expected and actual values to locate the bug in the SQL or the row mapping
- Order the test database lifecycle: create the database, apply the schema and seed data, run the tests, close connections and drop the database

## Teaching

Tests that share your development database depend on whatever rows happen to be there, and can change or delete them. A test-database helper, like the one the project provides, avoids both: it creates a uniquely named database, applies `schema.sql` and the seed rows, runs the tests against it, then drops it.

| Where the tests run | What follows |
| --- | --- |
| Your shared development database | Results depend on whatever rows are there that day, and the tests can change or delete your data |
| One test database with a fixed name | Two runs at once, or the leftovers of a crashed run, collide |
| A fresh, uniquely named database per run | Every run starts from the same known rows, and your own data is never touched |

Order matters. A table cannot be created in a database that does not exist yet, and PostgreSQL refuses to drop a database while connections to it are still open.

A failed `assertEquals(expected, actual)` prints `expected: <x> but was: <y>`. The expected value is what the test wanted; the actual value is what your repository returned. Ask where that actual value came from, then follow it back to the SQL, the setter or the mapping line.

| What fails | Where to look |
| --- | --- |
| Rows are missing or extra | The SQL text and the values bound to it |
| The right rows, with a wrong field | The mapping from columns to the object |
| An exception | Its message, then the line it names |

The seed rows are 1 Amara Leeds, 2 Bo York and 3 Chidi Leeds. A failure names its expected and actual values; read both, and the stored data, before choosing where to look.

A test arranges known data, acts on it, then asserts the result. Here the seed is the arrangement: customers 1, 2 and 3. `repo` is the JDBC repository, connected to the fresh test database, and `findById` returns an `Optional`. `assertTrue(condition)` fails when the condition is false; `assertEquals` takes the expected value first.

A test is useful only if it would fail when the code is broken. Judge an assertion by both outcomes:

| With a working delete | With a broken delete | The assertion |
| --- | --- | --- |
| Passes | Fails | Useful: it catches the bug |
| Passes | Passes | Proves nothing |
| Fails | Fails or passes | Has a wrong expectation |

## Recap

- Run repository tests against a fresh, uniquely named test database, never your development data.
- Use the expected and actual values, plus the stored data, to decide whether the bug is in the SQL, a setter or the mapping.
- Create the database, apply the schema and seed, run the tests, close connections, then drop it.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The step buttons under the test database card.

Next step: Which step does every other step need to exist first?

Another hint Hint 2 of 2 for Activity 2

Where to act: The two clean-up steps, once the tests have run.

Next step: The reading says when PostgreSQL refuses to drop a database.

Where to act: The actual value in the failure line, and the stored row.

Next step: Compare the actual value with the stored data: stored right but read wrong points at the mapping; no rows at all points at the WHERE value.

Where to act: The empty line under the first TODO.

Next step: One call on `repo`, with the id the comment names.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty line under the second TODO.

Next step: What does `findById` return for a missing id? Assert on that, or on how many customers remain.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Test syntax from this topic, with generic examples Command or syntaxWhat it doesExample `@BeforeAll` / `@AfterAll`Marks a static method that runs once before, or once after, all the tests in the class`@BeforeAll static void startServer() { … }` `assertEquals(`expected`,`actual`)`Fails with `expected: <x> but was: <y>` when the two differ`assertEquals(5, cart.items().size());` `assertTrue(`condition`)` / `assertFalse`Fails when the condition is false (or, for `assertFalse`, true)`assertTrue(order.isPaid());` Common test-database messages and what they usually mean MessageUsually means `FATAL: database ... does not exist`The test database was not created yet `relation "customers" does not exist`The schema was not applied `expected: <3> but was: <0>`The seed rows were not inserted, or a filter matches nothing `is being accessed by other users`A connection is still open; close it before dropping

## Sources

Checked against these live official sources on 2026-11-09 for PostgreSQL 18 and JUnit Jupiter. This page never runs Java, JUnit, JDBC or a database: the lifecycle, messages and test runs are simulated and shortened, and the editors read your code's text rather than compiling it.

- PostgreSQL: CREATE DATABASE
- PostgreSQL: DROP DATABASE (not while connected)
- JUnit User Guide: assertions and test lifecycle

Next: the F23 JDBC data access project, where you build and test the real JDBC repository with these steps.

## Static interaction alternatives

### predict

Question: a JUnit test for the JDBC repository points at your everyday database, shop, which already holds three customers. It saves Dee from Hull, then asserts that findAll returns 1 customer. What does it report? Options: it passes, because one customer was saved; it fails with expected 1 but was 4; it fails because JUnit cannot connect to a database; it passes, and JUnit deletes the new row afterwards. Answer: it fails with expected 1 but was 4: the 3 existing rows plus the saved one make 4.

### explore

Lifecycle runner: six steps for the test database shop_test_7f3a, offered in a mixed order: insert the seed rows, DROP DATABASE, CREATE DATABASE, run the tests, apply schema.sql and close connections. A step run too early shows the error PostgreSQL or the tests would give: a missing database, a missing table, tests failing on empty tables, or a database still being accessed by other users. The order that works: create the database, apply the schema, insert the seed rows, run the tests, close connections, then drop the database.

### mcq

Activity: locate two bugs. Test 1: assertEquals("Leeds", found.city()) fails with expected: <Leeds> but was: <Amara>, while psql shows the row stored as name Amara, city Leeds; the data is stored correctly, so the row mapping reads name into city. Retry form, test 2: findByCity("Leeds") expects 2 and gets 0, while the seed has two Leeds rows; the setter binds the literal text "city" instead of the city variable.

### mcq

Retry question, shown only after one wrong answer: a second form of the same question, with its own options and an explanation for each option.

### explore

Typed final activity. CustomerRepositoryTest.java holds the test method deleteById_removesTheCustomer, whose comment says the seed holds customers 1, 2 and 3. One TODO sits above an empty line for the delete, and one above an empty line for the assertion. Delete customer 2 through repo, then assert that customer 2 can no longer be found. Run runs the test twice: once with a working deleteById and once with one that deletes nothing.
