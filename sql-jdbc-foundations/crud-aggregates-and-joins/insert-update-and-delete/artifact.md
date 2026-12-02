# INSERT, UPDATE and DELETE

## Objectives

- Write INSERT statements that add one or several rows with the column list named explicitly
- Write UPDATE and DELETE statements whose WHERE clause changes only the intended rows, previewing them with SELECT first
- Use RETURNING to see the rows an INSERT, UPDATE or DELETE changed

## Teaching

`INSERT` adds new rows. Name the table, list the columns in brackets, then give the values in the same order after `VALUES`. Text goes in single quotes; numbers and `NULL` do not.

```
INSERT INTO instructors (instructor_id, name, lead_id)
VALUES (5, 'Rosa', 1),
       (6, 'Sam', NULL);
```

Here `lead_id` is the id of the instructor's team lead; Sam has none yet, so his value is `NULL`. psql answers `INSERT 0 2`: the last number is how many rows were added, and you can ignore the 0.

| Rule | What it means | In the example |
| --- | --- | --- |
| Name the columns | The values fill the named columns, in that order | `(instructor_id, name, lead_id)` |
| Several rows | Bracketed rows separated by commas, each with one value per named column | `(5, 'Rosa', 1), (6, 'Sam', NULL)` |
| All or nothing | If any row breaks a constraint, such as a primary key that already exists, no row is added | A row with `instructor_id` 1, which already exists, would cancel both |

Starting rows of `students` (`student_id` is the primary key; `email` is unique)

| student_id | name | email | city |
| --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Leeds |
| 2 | Ben | ben@example.com | York |
| 3 | Chen | chen@example.com | NULL |
| 4 | Dina | dina@example.com | Leeds |
| 5 | Eli | eli@example.com | Bristol |
| 6 | Femi | femi@example.com | NULL |

`UPDATE` changes values in existing rows; `DELETE FROM` removes rows. Both change only the rows for which their `WHERE` is true, and without a `WHERE` they change every row, as the question in Activity 1 showed.

A safe habit: first run `SELECT * FROM` the table with the exact `WHERE` you plan to use (`*` means every column), check the rows it lists, then reuse that `WHERE`. An equality test on the primary key, such as `course_id = 104`, matches at most one row.

```
SELECT * FROM courses WHERE course_id = 104;
UPDATE courses SET fee = 85.00
WHERE course_id = 104
RETURNING course_id, fee;
```

`RETURNING` lists the changed rows with their new values (after a `DELETE`, the removed ones), so you see the effect without a second query. It ends the statement, before the semicolon; psql then prints `UPDATE 1`.

Starting rows of `students`

| student_id | name | email | city |
| --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Leeds |
| 2 | Ben | ben@example.com | York |
| 3 | Chen | chen@example.com | NULL |
| 4 | Dina | dina@example.com | Leeds |
| 5 | Eli | eli@example.com | Bristol |
| 6 | Femi | femi@example.com | NULL |

A `WHERE` matches every row for which its condition is true, so the words that join its parts decide how many rows change.

| Write | Matches a row when | Example |
| --- | --- | --- |
| `AND` | Both parts are true: it narrows the match | `student_id = 1 AND grade > 80` |
| `OR` | Either part is true: it widens the match | `student_id = 1 OR grade > 80` |

The primary key of `enrollments` is the pair (`student_id`, `course_id`): only both values together name one enrollment. In `students`, `email` is unique, so an `UPDATE` that would give two rows the same email is refused.

A `DELETE` takes the same kind of `WHERE`; this one removes one course by its key:

```
DELETE FROM courses
WHERE course_id = 104
RETURNING course_id, title;
```

Starting rows of `enrollments` (primary key: `student_id`, `course_id`)

| student_id | course_id | grade |
| --- | --- | --- |
| 1 | 101 | 82 |
| 1 | 102 | NULL |
| 2 | 101 | 67 |
| 2 | 103 | 74 |
| 3 | 101 | NULL |
| 3 | 102 | 58 |
| 4 | 102 | 91 |
| 4 | 103 | NULL |
| 5 | 101 | 45 |

Starting rows of `students` (`email` is unique)

| student_id | name | email | city |
| --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Leeds |
| 2 | Ben | ben@example.com | York |
| 3 | Chen | chen@example.com | NULL |
| 4 | Dina | dina@example.com | Leeds |
| 5 | Eli | eli@example.com | Bristol |
| 6 | Femi | femi@example.com | NULL |

## Recap

- Add one or more rows with `INSERT INTO` a table, its columns named, and `VALUES`; one rejected row cancels the whole statement.
- Change or remove only the rows a `WHERE` matches; with no `WHERE`, `UPDATE` and `DELETE` change every row.
- Preview with a `SELECT` that uses the same `WHERE`; every column of the primary key together matches at most one row, and `RETURNING` shows what changed.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The empty line under the first TODO.

Next step: Copy the shape of the instructors example, but name the four columns of `students` in the order the table shows them.

Another hint Hint 2 of 2 for Activity 2

Where to act: Hana's row, the second one after `VALUES`.

Next step: With four columns named, every row needs four values. Where Hana has no city, the value is `NULL`, written without quotes.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: Pick a `WHERE` that can only ever match Ben. His name could repeat in another row one day; the column that identifies exactly one student cannot.

Another hint Hint 2 of 2 for Activity 3

Where to act: The empty lines under the second and third TODOs.

Next step: Build the `UPDATE` in the example's order: the table, `SET` with the new city in quotes, the `WHERE` you just previewed, then `RETURNING` with the three columns, and only then the semicolon.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `WHERE` of your `DELETE`.

Next step: Student 4 has two enrollments. Name both columns of the primary key, joined so that both must hold.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `WHERE` of your `UPDATE`.

Next step: Aim it at Femi's row alone, as you aimed Activity 3's `UPDATE` at Ben; add `RETURNING` to see the changed row.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet INSERT, UPDATE and DELETE syntax from this topic, with generic examples Command or syntaxWhat it doesExample `INSERT INTO` t `(`cols`) VALUES (`…`), (`…`)`Adds rows, filling the named columns`INSERT INTO t (a, b) VALUES (1, 'x'), (2, NULL);` `SELECT * FROM` t `WHERE` …Previews the rows a `WHERE` matches`SELECT * FROM t WHERE id = 3;` `UPDATE` t `SET` … `WHERE` …Changes the matching rows`UPDATE t SET b = 'y' WHERE id = 3;` `DELETE FROM` t `WHERE` …Removes the matching rows`DELETE FROM t WHERE id = 3;` `RETURNING` colsEnds the statement and shows the rows it changed`… WHERE id = 3 RETURNING id, b;`

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: Inserting Data
- PostgreSQL: Updating Data
- PostgreSQL: Deleting Data
- PostgreSQL: Returning Data from Modified Rows
- PostgreSQL: INSERT, UPDATE and DELETE
- PostgreSQL: Transactions

## Static interaction alternatives

### predict

Question: a colleague meant to make one course free and ran UPDATE courses SET fee = 0; on the courses table, which has 5 rows. How many rows does it change? Options: 1 row, the first course; all 5 rows; no rows, because UPDATE needs a WHERE; an ERROR, because fee cannot be 0. Answer: all 5 rows. Without a WHERE clause, UPDATE changes every row in the table; WHERE is optional, and 0 is a valid fee.

### explore

Typed INSERT activity. students.sql starts with two TODO comments and ends with SELECT student_id, name, email, city FROM students ORDER BY student_id;. The students table starts with students 1 to 6. Write one INSERT that names the columns student_id, name, email and city and adds two rows: 7, Gus, gus@example.com, Hull; and 8, Hana, hana@example.com, with no city. A correct run prints INSERT 0 2 and the table with 8 rows, Hana's city empty because it is NULL.

### explore

Typed preview-and-update activity. move.sql starts with three TODO comments: preview the row, change its city, and return the changed row. Ben is student 2 and lives in York. Write a SELECT that lists only Ben's row, then an UPDATE that sets his city to Hull using the same WHERE and returns student_id, name and city. A correct run shows the preview row, then one returned row with city Hull, then UPDATE 1.

### explore

Typed final activity. fix-records.sql starts with two TODO comments. Student 4 is enrolled in courses 102 and 103; Femi is student 6. Write a DELETE that removes only student 4's enrollment in course 102, and an UPDATE that changes only Femi's email to femi.o@example.com. A correct run prints DELETE 1 and UPDATE 1.
