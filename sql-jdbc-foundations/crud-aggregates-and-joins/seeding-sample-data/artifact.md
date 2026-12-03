# Seeding sample data

## Objectives

- Write a seed script that inserts parent rows before child rows so every foreign key holds
- Generate many sample rows with INSERT ... SELECT and generate\_series
- Choose the psql \\copy command to load rows from a CSV file and explain how it differs from server-side COPY

## Teaching

A seed script is a file of `INSERT` statements that fills empty tables with sample rows, so everyone on a team, and every automated test, starts from the same data.

These foreign keys are checked when each `INSERT` statement finishes, so a child row needs its parent row to exist by then: put the statement for a table that others point at first. Inside one multi-row `INSERT` the order of the rows is free, because the check waits for the end of the statement. To empty the tables later, go in reverse order, children first, because deleting a parent row that a child still points at is refused too.

| Table | Column | Points at |
| --- | --- | --- |
| `instructors` | `lead_id` | `instructors`: the instructor's team lead, in the same table, so the lead's row goes in the same statement or an earlier one |
| `courses` | `instructor_id` | `instructors` |
| `enrollments` | `student_id` | `students` |
| `enrollments` | `course_id` | `courses` |

`generate_series(start, stop)` is a function you use like a table after `FROM`: it returns one row per whole number from start to stop. `AS n` names that column `n`.

```
SELECT n FROM generate_series(1, 3) AS n;
```

That returns three rows: 1, 2 and 3. `INSERT ... SELECT` inserts every row a query returns, instead of rows listed after `VALUES`. Build each column from `n`; `||` joins text and numbers into one text value:

```
INSERT INTO instructors (instructor_id, name)
SELECT n, 'Tutor ' || n
FROM generate_series(10, 12) AS n;
```

That adds Tutor 10, Tutor 11 and Tutor 12 in one statement, and psql prints `INSERT 0 3`.

A CSV file is plain text with one row per line and commas between values; spreadsheets export it. Load one with psql's `\copy` command, typed on one line at the psql prompt:

```
\copy students (student_id, name, email, city)
  FROM 'students.csv' WITH (FORMAT csv, HEADER)
```

Shown on two lines here; type it on one. `HEADER` skips the file's first line of column names. The SQL command `COPY` lacks only the backslash, but a different program opens the file:

| Question | `\copy` (psql) | `COPY ... FROM 'file'` (SQL) |
| --- | --- | --- |
| Who opens the file | psql, on your computer, which sends the rows to the server | The server, on its own disk |
| Where the file must be | On the machine where you run psql | On the database server's machine |
| Permission needed | Only permission to insert into the table | A superuser, or the `pg_read_server_files` role |

A teammate has already run that `\copy`, so students 1 to 6 are loaded, and instructors 1 to 4 and courses 101 to 105 are in place. This practice editor has no files or psql, so your part is the rest of the seed, on the page's sample tables.

Starting rows of `instructors`; the other tables have the columns `courses` (`course_id`, `title`, `credits`, `fee`, `instructor_id`) and `enrollments` (`student_id`, `course_id`, `grade`)

| instructor_id | name | lead_id |
| --- | --- | --- |
| 1 | Mara | NULL |
| 2 | Tomas | 1 |
| 3 | Priya | 1 |
| 4 | Ken | 2 |

## Recap

- Order a seed script parents first, children after, so every foreign key points at a row that already exists; empty it in reverse order.
- Generate many rows with one `INSERT ... SELECT` over `generate_series`, building each column from the series number.
- Load a CSV from your computer with psql's `\copy`; `COPY` makes the server open a file on its own disk.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The order of the four `INSERT` lines.

Next step: Find the table in the reading column's table that points at no other table in this seed. Its statement can safely run first.

Another hint Hint 2 of 2 for Activity 2

Where to act: The `INSERT INTO enrollments` line.

Next step: `enrollments` points at two tables, so it can only run once both of their rows exist.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: Start from the Tutor example: change the table, list the three columns you are filling, and change the series so it runs from 1 to 30.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `SELECT` list, under the second TODO.

Next step: The email joins three pieces with `||`: the text before the number, `n`, and the text after it.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty lines under the first TODO.

Next step: Course 106 points at Rosa through `instructor_id`, so Rosa's row has to exist first.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty line under the second TODO.

Next step: Activity 3's statement had the same shape: the query gives each `student_id`, from a series or from the `students` table, and the course id is the same number on every row.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Seeding syntax from this topic, with generic examples Command or syntaxWhat it doesExample Seed orderParent tables first, child tables after; empty them in reverse`customers`, then `orders` `generate_series(`a, b`)`One row per whole number from a to b, used after `FROM``SELECT n FROM generate_series(1, 5) AS n;` `INSERT INTO` … `SELECT`Inserts every row a query returns`INSERT INTO t (id, label) SELECT n, 'Item ' || n FROM generate_series(1, 3) AS n;` `\copy`psql reads a CSV on your computer and sends the rows`\copy t (a, b) FROM 'data.csv' WITH (FORMAT csv, HEADER)` `COPY` … `FROM`The server reads a file on its own disk; needs extra privileges`COPY t FROM '/srv/data.csv' WITH (FORMAT csv);`

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: Populating a Table With Rows
- PostgreSQL: INSERT
- PostgreSQL: Set Returning Functions (generate_series)
- PostgreSQL: COPY
- PostgreSQL: psql (\copy)
- PostgreSQL: SET CONSTRAINTS (when constraints are checked)

## Static interaction alternatives

### predict

Question: the four tables are empty, and enrollments.student_id is a foreign key to students. A seed script starts with INSERT INTO enrollments (student_id, course_id, grade) VALUES (1, 101, 82); before any student exists. What does PostgreSQL do? Options: the row is added and the student can come later; an ERROR for the foreign key, and nothing is added; the row is added with student_id set to NULL; PostgreSQL waits until the student row arrives. Answer: an ERROR for the foreign key, and nothing is added.

### explore

Typed reorder activity on empty tables. seed.sql starts with two TODO comments and four INSERT statements in this order: enrollments (1, 101, 82) and (2, 101, 67); courses 101 SQL Basics taught by instructor 2; students 1 Ana and 2 Ben; instructors 1 Mara with no lead and 2 Tomas led by 1. Move whole lines, without changing values, so each foreign key points at a row added above it. A correct run prints four INSERT lines and no ERROR.

### explore

Typed generate activity on empty tables. bulk.sql starts with two TODO comments and ends with SELECT student_id, name, email FROM students WHERE student_id IN (1, 30) ORDER BY student_id;. Write one INSERT ... SELECT over generate_series(1, 30) that adds students 1 to 30, named Student 1 to Student 30, with emails student1@example.com to student30@example.com. A correct run prints INSERT 0 30, then students 1 and 30.

### explore

Typed final activity on the page's sample tables, which already hold instructors 1 to 4, courses 101 to 105 and students 1 to 6. seed-rest.sql starts with a comment showing the teammate's \copy line, then two TODO comments. Add instructor 5, Rosa, with lead_id 1, and course 106, Linux Basics, 3 credits, fee 110.00, taught by instructor 5, in an order the foreign keys accept. Then write one INSERT ... SELECT, over generate_series or the students table, that enrolls students 1 to 6 in course 106 with no grade. A correct run prints INSERT 0 1, INSERT 0 1 and INSERT 0 6.
