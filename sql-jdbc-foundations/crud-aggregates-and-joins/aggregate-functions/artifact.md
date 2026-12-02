# Aggregate functions

## Objectives

- Summarize rows with COUNT, SUM, AVG, MIN and MAX
- Explain how COUNT(\*) differs from COUNT(column) and how aggregate functions treat NULL values

## Teaching

An aggregate function reads many rows and returns one value. Used without anything else in the `SELECT` list, it turns the whole table into one summary row.

```
SELECT COUNT(grade) AS graded
FROM enrollments;
```

This returns one row with `graded` 6: `enrollments` has 9 rows, and 3 of them have no grade yet. `COUNT(column)`, `SUM`, `AVG`, `MIN` and `MAX` skip NULLs; `COUNT(*)` counts every row.

| Function | Returns, and what happens to NULLs | On `grade` |
| --- | --- | --- |
| `COUNT(*)` | How many rows there are; rows with NULLs count too | 9 |
| `COUNT(grade)` | How many rows have a grade; NULLs are skipped | 6 |
| `SUM(grade)` | The total of the known grades; NULL, not 0, if every grade is NULL | 417 |
| `AVG(grade)` | The average of the known grades: 417 divided by 6, not 9 | 69.5000000000000000 |
| `MIN(grade)`, `MAX(grade)` | The smallest and the largest known grade | 45 and 91 |

One `SELECT` list can hold several aggregates, separated by commas, each named with `AS`.

Starting rows of `students` (email not shown)

| student_id | name | city |
| --- | --- | --- |
| 1 | Ana | Leeds |
| 2 | Ben | York |
| 3 | Chen | NULL |
| 4 | Dina | Leeds |
| 5 | Eli | Bristol |
| 6 | Femi | NULL |

Several aggregates in one `SELECT` list give one summary row, with one column for each aggregate.

```
SELECT AVG(grade) AS average, MAX(grade) AS highest
FROM enrollments;
```

Its result, from the 6 grades that are not NULL

| average | highest |
| --- | --- |
| 69.5000000000000000 | 91 |

PostgreSQL shows an average with many decimal places; `ROUND(AVG(grade), 2)` shows 69.50. A missing value is not a zero: if the NULL grades were replaced with 0, the average would drop, because 417 would be divided by 9.

Starting rows of `courses` (other columns not shown)

| course_id | title | fee |
| --- | --- | --- |
| 101 | SQL Basics | 120.00 |
| 102 | Java Foundations | 150.00 |
| 103 | Data Modeling | NULL |
| 104 | Web Basics | 80.00 |
| 105 | Intro to Testing | 90.00 |

`COUNT` returns a whole number, and in PostgreSQL a whole number divided by a whole number drops the fraction: `4 / 6` is 0. A decimal such as `100.0` in the calculation keeps it. A real PostgreSQL server also accepts a type cast for this, but this practice editor does not run casts, so use a decimal such as `100.0` instead. Here are three ways to turn the 4 known cities out of 6 students into a percentage:

| Expression | Returns | Why |
| --- | --- | --- |
| `100 * COUNT(city) / COUNT(*)` | 66 | `400 / 6` is whole-number division, so the fraction is dropped |
| `COUNT(city) / COUNT(*) * 100` | 0 | `4 / 6` runs first and is already 0, so the multiply has nothing left |
| `100.0 * COUNT(city) / COUNT(*)` | 66.6666666666666667 | The decimal `100.0` makes the division keep its fraction |

`ROUND(x, 1)` rounds a decimal to one place: the last expression wrapped in it gives 66.7.

Starting rows of `enrollments`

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

## Recap

- `COUNT(*)` counts every row; `COUNT(column)` counts only the rows where that column is not NULL.
- `SUM`, `AVG`, `MIN` and `MAX` skip NULLs rather than treating them as zero, and several aggregates in one `SELECT` list give one summary row.
- For a percentage, bring a decimal such as `100.0` into the calculation before the division, and `ROUND` the result for display.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The empty line under the first TODO, where your `SELECT` starts.

Next step: The first count must include the students with no city. In the table in the reading column, find the form of `COUNT` that counts NULLs too.

Another hint Hint 2 of 2 for Activity 2

Where to act: The empty line under the second TODO.

Next step: After a comma, add a second count that skips the NULL cities, name it with `AS`, then end the statement with the table it reads.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO, where your `SELECT` starts.

Next step: The grade example uses two functions; this task needs one function for each of its four results, each reading `fee`. Leave the NULL fee as it is: the functions already skip it.

Another hint Hint 2 of 2 for Activity 3

Where to act: The empty line under the second TODO.

Next step: After a comma, add the lowest and the highest fee, each named with `AS` as the checklist names it, then end the statement with the table it reads.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO, where your `SELECT` starts.

Next step: Count the enrollment rows as you counted students in Activity 2, then count the grades as you counted known cities. Keep every row: the second count already skips the missing grades.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty line under the second TODO.

Next step: For `graded_pct`, divide the graded count by the row count. Check the table in the reading column for where the decimal goes so the fraction survives the division.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Aggregate function syntax from this topic, with generic examples Command or syntaxWhat it doesExample `COUNT(*)`Counts every row, NULLs included`SELECT COUNT(*) FROM orders;` `COUNT(`column`)`Counts the rows where the column is not NULL`SELECT COUNT(phone) FROM customers;` `SUM`, `AVG`Total and average of the values that are not NULL; NULL when there are none`SELECT SUM(price), AVG(price) FROM items;` `MIN`, `MAX`Smallest and largest value that is not NULL`SELECT MIN(price), MAX(price) FROM items;` aggregate `AS` nameNames the result column`SELECT COUNT(*) AS item_count FROM items;` Whole-number divisionDrops the fraction; a decimal on either side keeps it`7 / 2` is 3; `7.0 / 2` is 3.5000000000000000 `ROUND(`x`,`n`)`Rounds a decimal to n places`ROUND(7.0 / 3, 2)` is 2.33

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: Aggregate Functions
- PostgreSQL: Value Expressions (aggregate expressions)
- PostgreSQL: Aggregate Functions tutorial
- PostgreSQL: Mathematical Functions and Operators
- PostgreSQL: Conditional Expressions

## Static interaction alternatives

### predict

Question: the courses table has 5 rows, and one course, Web Basics, has a NULL instructor_id. What does SELECT COUNT(*) AS all_courses, COUNT(instructor_id) AS staffed_courses FROM courses; return? Options: all_courses 5, staffed_courses 5; all_courses 4, staffed_courses 4; all_courses 5, staffed_courses 4; all_courses 4, staffed_courses 5. Answer: all_courses 5, staffed_courses 4. COUNT(*) counts every row; COUNT(instructor_id) counts only the rows whose instructor_id is not NULL.

### explore

Typed COUNT activity. student-counts.sql starts with two TODO comments. Write one SELECT over students that returns student_count, counting every student, and known_city_count, counting only the students whose city is not NULL. A correct run shows one row: 6 and 4.

### explore

Typed aggregate activity. fee-summary.sql starts with two TODO comments. Write one SELECT over courses that returns total_fee and average_fee, the total and average of the known fees, and lowest_fee and highest_fee, the lowest and highest known fee. A correct run shows one row computed from the four known fees; the course with no fee is skipped.

### explore

Typed final activity. grade-coverage.sql starts with two TODO comments. enrollments has 9 rows, and 3 of them have a NULL grade. Write one SELECT over enrollments that returns enrollment_count, counting every row, graded_count, counting the rows with a grade, and graded_pct, the graded share as a percentage that keeps its decimals. A correct run shows one row: 9, 6 and about 66.7.
