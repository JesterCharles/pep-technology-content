# Filtering and sorting

## Objectives

- Filter rows with WHERE using comparison operators, AND, OR, IN, BETWEEN and LIKE
- Sort results with ORDER BY on one or more columns, ascending or descending
- Predict the row order a query returns, and make it repeatable with explicit sort columns, including a tie-breaking column

## Teaching

Filtering in the query means only the rows a screen needs ever leave the database. `WHERE` keeps each row whose condition is true.

| Write | Keeps a row when | Example |
| --- | --- | --- |
| A comparison | `=`, `<>` (not equal), `<`, `<=`, `>` or `>=` is true | `credits >= 3` |
| `AND` | Both conditions are true | `credits = 3 AND fee < 130` |
| `OR` | Either condition is true | `credits = 2 OR credits = 4` |
| `IN (…)` | The value equals any in the list | `credits IN (2, 4)` |
| `BETWEEN` | The value is in the range, both ends included | `fee BETWEEN 80 AND 120` |
| `LIKE` | The text matches a pattern; `%` stands for any run of characters | `title LIKE '%Data%'` |

Mixed together, `AND` is applied before `OR`, so use brackets: `(a OR b) AND c`. `ORDER BY` sorts low to high; `DESC` after a column reverses it. A second sort column only orders rows that tie on the first.

```
SELECT title, credits FROM courses
WHERE fee BETWEEN 80 AND 120
  AND title LIKE '%Basics%'
ORDER BY credits DESC, title;
```

Its result

| title | credits |
| --- | --- |
| SQL Basics | 3 |
| Web Basics | 2 |

Starting rows of `students`

| student_id | name | email | city |
| --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Leeds |
| 2 | Ben | ben@example.com | York |
| 3 | Chen | chen@example.com | NULL |
| 4 | Dina | dina@example.com | Leeds |
| 5 | Eli | eli@example.com | Bristol |
| 6 | Femi | femi@example.com | NULL |

A report, a page of results or a test needs the same order every run. If rows tie on every sort column, PostgreSQL may return them in either order, and that order can change.

| Write | Effect | Example |
| --- | --- | --- |
| a column | Sorts low to high (ascending) | `ORDER BY credits` |
| `DESC` | Sorts the column before it high to low | `ORDER BY credits DESC` |
| `NULLS FIRST` or `NULLS LAST` | Puts that column's NULLs at the start or the end. NULL sorts as if larger than every value, so `DESC` puts it first | `ORDER BY fee NULLS FIRST` |
| a tie-breaker | A last column that is different on every row, usually the primary key, so ties keep one order | `ORDER BY credits DESC, course_id` |

`ORDER BY credits DESC, course_id` puts the 4-credit course first, then the two 3-credit courses in `course_id` order, then the 2-credit ones.

Starting rows of `courses`

| course_id | title | credits | fee |
| --- | --- | --- | --- |
| 101 | SQL Basics | 3 | 120.00 |
| 102 | Java Foundations | 4 | 150.00 |
| 103 | Data Modeling | 3 | NULL |
| 104 | Web Basics | 2 | 80.00 |
| 105 | Intro to Testing | 2 | 90.00 |

Real report requests mix both jobs. `WHERE` decides which rows stay; `ORDER BY` arranges the rows that stayed, and it always comes after `WHERE`.

The catalogue has grown to eight courses. Two of them cost the same and two have no fee yet.

Starting rows of `courses` for this activity

| course_id | title | credits | fee | instructor_id |
| --- | --- | --- | --- | --- |
| 101 | SQL Basics | 3 | 120.00 | 2 |
| 102 | Java Foundations | 4 | 150.00 | 3 |
| 103 | Data Modeling | 3 | NULL | 3 |
| 104 | Web Basics | 2 | 80.00 | NULL |
| 105 | Intro to Testing | 2 | 90.00 | 4 |
| 106 | Linux Basics | 3 | 120.00 | 1 |
| 107 | Cloud Basics | 4 | 160.00 | 2 |
| 108 | Git Basics | 2 | NULL | 4 |

## Recap

- Filter rows with `WHERE`: `AND` narrows, `OR` widens, `IN` lists choices, `BETWEEN` includes both ends and `LIKE` matches a pattern.
- Sort with `ORDER BY`, low to high unless you add `DESC`; `NULLS LAST` moves NULLs to the end.
- Without `ORDER BY` row order is not promised; end `ORDER BY` with a tie-breaker to make it repeatable.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `WHERE` line of your query.

Next step: Use `city IN (...)`; the two city names go inside the brackets, each in single quotes.

Another hint Hint 2 of 2 for Activity 2

Where to act: The `ORDER BY` line, at the end of the query.

Next step: `ORDER BY` takes a comma-separated list: `city` first, then `student_id` with `DESC` after it.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `WHERE` line of your query.

Next step: “At least 3” includes 3 itself; one comparison operator from the reading column says exactly that.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `ORDER BY` line.

Next step: After `fee`, write a direction word, then the words from the reading column that move NULL to the end; the tie-breaker comes after a comma.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `WHERE` line of your query.

Next step: Both conditions must hold, one on `credits` and one on `title`, so join them with `AND`. If you write the credit choice with `OR`, put it in brackets.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `ORDER BY` line.

Next step: Activity 3's report sorted the same way: fee first, with its direction and the NULL words, then the tie-breaker after a comma.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet SQL filtering and sorting syntax from this topic, with generic examples Command or syntaxWhat it doesExample `WHERE` conditionKeeps only the rows where the condition is true`WHERE price > 10` `=` `<>` `<` `<=` `>` `>=`Compare two values; `<>` is not equal`WHERE status <> 'paid'` `AND`, `OR`Both must hold, or either is enough; `AND` is applied first, so bracket an `OR``WHERE (a = 1 OR a = 2) AND b = 3` `IN (`…`)`Equal to any value in the list`WHERE region IN ('EU', 'US')` `BETWEEN` a `AND` bIn a range, both ends included`WHERE qty BETWEEN 1 AND 5` `LIKE` with `%`Text matches a pattern; `%` is any run of characters`WHERE name LIKE 'A%'` `ORDER BY` columnSorts low to high`ORDER BY last_name` `DESC`Sorts the column before it high to low`ORDER BY created_at DESC` `NULLS FIRST`, `NULLS LAST`Puts that column's NULLs at the start or the end`ORDER BY due_date NULLS FIRST` tie-breakerA last sort column that is different on every row`ORDER BY total DESC, order_id` Text sorts by character code in the practice editor; a real server sorts by its collation, so mixed-case text can sort differently.

## Sources

Checked against current official PostgreSQL documentation on 2026-11-30. The practice editor runs only the subset listed under it.

- PostgreSQL: the WHERE clause
- PostgreSQL: Sorting Rows
- PostgreSQL: Comparison operators and BETWEEN
- PostgreSQL: LIKE

## Static interaction alternatives

### predict

Question: Ana's row was added to students before Dina's, and both live in Leeds. In what order does SELECT name FROM students WHERE city = 'Leeds'; return them? Options: Ana first, because her row was added first; Dina first, because her id is larger; both rows, in an order PostgreSQL does not promise; no rows, because WHERE needs ORDER BY. Answer: both rows, in an order PostgreSQL does not promise. Without ORDER BY, matching rows may come back in any order, and that order can change between runs.

### explore

Typed filter-and-sort activity. student-report.sql starts with two TODO comments. Write one SELECT over students that shows student_id, name and city, keeps Leeds and York, and sorts by city, then student_id descending. A correct run shows Dina and Ana (Leeds, Dina first), then Ben (York).

### explore

Typed sort activity. course-report.sql starts with two TODO comments. Write one SELECT over courses that shows course_id, title, credits and fee for courses with at least 3 credits, sorted by fee descending with the NULL fee last, then by course_id. A correct run shows Java Foundations, SQL Basics, then Data Modeling.

### explore

Typed report activity on an eight-course catalogue. basics-shelf.sql starts with two TODO comments. Write one SELECT over courses that shows course_id, title, credits and fee for the 2- and 3-credit courses with Basics in the title, sorted by fee from high to low with the NULL fee last and a stable tie-breaker. A correct run shows SQL Basics, Linux Basics, Web Basics, then Git Basics.
