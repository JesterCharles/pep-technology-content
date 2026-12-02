# Handling NULLs: COALESCE and CASE

## Objectives

- Predict the result of comparing a value with NULL, and filter missing values with IS NULL and IS NOT NULL
- Replace NULL with a fallback value using COALESCE
- Derive a labelled column from conditions with a CASE expression

## Teaching

Any ordinary comparison with `NULL`, such as `= NULL` or `<> NULL`, gives unknown rather than true or false, and `WHERE` keeps only true rows. SQL has its own tools for missing values.

| Write | What it gives | Example |
| --- | --- | --- |
| `IS NULL` | True when the value is missing, false otherwise | `fee IS NULL` |
| `IS NOT NULL` | True when the value is present, false otherwise | `fee IS NOT NULL` |
| `COALESCE` | The first of its values that is not NULL | `COALESCE(NULL, 'backup', 'last')` gives `backup` |
| `CASE` | One value per row, from the first `WHEN` that is true; `ELSE` covers the rest and `END` closes it | `CASE WHEN credits >= 4 THEN 'Long' ELSE 'Short' END` |

Put a column first in `COALESCE` and a fallback after it, and every row gets something readable: a recorded value wins, and the fallback fills only the gaps. `COALESCE` changes only the query's result. The stored value stays NULL, so the database still records that nothing is known.

Starting rows of `students`

| student_id | name | email | city |
| --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Leeds |
| 2 | Ben | ben@example.com | York |
| 3 | Chen | chen@example.com | NULL |
| 4 | Dina | dina@example.com | Leeds |
| 5 | Eli | eli@example.com | Bristol |
| 6 | Femi | femi@example.com | NULL |

A `CASE` expression builds a new column from conditions. It checks its `WHEN` conditions from top to bottom and returns the result of the first one that is true; `ELSE` covers every row left over. `END` closes it, and `AS` names the new column.

```
SELECT course_id,
  CASE
    WHEN grade IS NULL THEN 'Awaiting grade'
    WHEN grade >= 70 THEN 'Pass'
    ELSE 'Review'
  END AS status
FROM enrollments
WHERE student_id = 1
ORDER BY course_id;
```

Its result: student 1 has grade 82 in course 101 and no grade yet in 102

| course_id | status |
| --- | --- |
| 101 | Pass |
| 102 | Awaiting grade |

No ordinary comparison with NULL is true, so without its own `IS NULL` branch the missing grade would skip `grade >= 70` and land in `ELSE` as Review. `CASE` changes only the result, never the stored row.

Starting rows of `courses` (other columns not shown)

| course_id | title | fee |
| --- | --- | --- |
| 101 | SQL Basics | 120.00 |
| 102 | Java Foundations | 150.00 |
| 103 | Data Modeling | NULL |
| 104 | Web Basics | 80.00 |
| 105 | Intro to Testing | 90.00 |

A report that lists only recorded values needs a test that is true for them. `= NULL` and `<> NULL` are never true: each gives unknown for every row, so a `WHERE` built on either keeps nothing. `NOT` in front does not help, because `NOT` of unknown is still unknown.

| In the WHERE | Gives, row by row | Keeps |
| --- | --- | --- |
| `fee = NULL` | Unknown for every row | No courses |
| `fee <> NULL` | Unknown for every row | No courses |
| `fee IS NOT NULL` | True for a recorded fee, false for NULL | 101, 102, 104 and 105 |

Starting rows of `students`

| student_id | name | email | city |
| --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Leeds |
| 2 | Ben | ben@example.com | York |
| 3 | Chen | chen@example.com | NULL |
| 4 | Dina | dina@example.com | Leeds |
| 5 | Eli | eli@example.com | Bristol |
| 6 | Femi | femi@example.com | NULL |

## Recap

- Test for a missing value with `IS NULL` and a present one with `IS NOT NULL`; `= NULL` and `<> NULL` are unknown, so `WHERE` drops every row.
- `COALESCE` returns its first value that is not NULL, which gives a readable fallback in the result without changing the table.
- `CASE` checks its `WHEN` conditions in order and returns one value per row; give NULL a branch of its own.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The empty line under the first TODO.

Next step: Start one `SELECT` over `students` with `student_id` and `name`. Every student should appear, so it needs no `WHERE`.

Another hint Hint 2 of 2 for Activity 2

Where to act: The empty line under the second TODO, the third item of your select list.

Next step: `COALESCE` returns the first of its values that is not NULL. Put the stored city first so a recorded city always wins, the fallback text second, then name the result with `AS`.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the second TODO, the first `WHEN` of your `CASE`.

Next step: A NULL fee never passes a comparison such as “at least 100”, so it would fall through to `ELSE` and read Standard. It needs a branch of its own that tests for NULL.

Another hint Hint 2 of 2 for Activity 3

Where to act: The lines after that first branch, under the second TODO.

Next step: One more `WHEN` tests “at least 100”, `ELSE` covers the remaining fees, and `END AS fee_band` closes the column. The sort from the first TODO goes at the very end.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `WHERE` line of your query.

Next step: Chen and Femi must drop out. Pick the row from the reading column's table whose test is true for a recorded value, and use it on `city`.

Another hint Hint 2 of 2 for Activity 4

Where to act: The third item of your select list, under the second TODO.

Next step: Build `city_group` with a `CASE` as in Activity 3: one `WHEN` that is true for both Leeds and York, and `ELSE` for the rest. Name it with `AS`, and sort at the end.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet NULL tests, COALESCE and CASE syntax from this topic, with generic examples Command or syntaxWhat it doesExample value `IS NULL`True when the value is missing`WHERE phone IS NULL` value `IS NOT NULL`True when the value is present`WHERE phone IS NOT NULL` `= NULL`, `<> NULL`Unknown for every row, never true; use the `IS` forms instead`WHERE phone = NULL` keeps no rows `COALESCE(`a, b, …`)`Returns the first value that is not NULL, in the result only`COALESCE(nickname, 'none')` `CASE WHEN` … `THEN` … `ELSE` … `END`One value per row, from the first true `WHEN`; `ELSE` covers the rest`CASE WHEN qty > 10 THEN 'bulk' ELSE 'single' END AS size`

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: Comparison predicates (IS NULL and IS NOT NULL)
- PostgreSQL: Logical operators
- PostgreSQL: CASE and COALESCE

## Static interaction alternatives

### predict

Question: in the students table, Chen and Femi have no city recorded, so their city is NULL. Which names does SELECT name FROM students WHERE city = NULL; return? Options: Chen only; Chen and Femi, because both cities are NULL; no rows; an ERROR, because NULL cannot appear in WHERE. Answer: no rows. Comparing anything with NULL using = gives unknown, not true, and WHERE keeps only rows where its condition is true.

### explore

Typed COALESCE activity. student-cities.sql starts with two TODO comments. Write one SELECT over students that shows student_id, name and a city_label column for every student, where city_label is the stored city, or Not recorded when the city is NULL, without changing the table. A correct run shows all six students, with Not recorded for Chen and Femi.

### explore

Typed CASE activity. course-fees.sql starts with two TODO comments. Write one SELECT that shows course_id, title and fee_band, sorted by course_id, where a CASE makes fee_band Not priced when fee is NULL, Premium when fee is at least 100 and Standard otherwise. A correct run shows 101 and 102 as Premium, 103 as Not priced, and 104 and 105 as Standard.

### explore

Typed final activity. city-report.sql starts with two TODO comments. Write one SELECT over students that shows student_id, name and a city_group column for the students with a recorded city only, sorted by student_id, where city_group reads Yorkshire for Leeds and York and Elsewhere for any other city. A correct run shows four rows: Ana, Ben and Dina in Yorkshire, then Eli in Elsewhere.
