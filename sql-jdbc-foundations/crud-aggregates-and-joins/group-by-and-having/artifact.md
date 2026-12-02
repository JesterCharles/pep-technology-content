# GROUP BY and HAVING

## Objectives

- Group rows with GROUP BY and compute one aggregate value per group
- Filter groups with HAVING and explain why WHERE cannot filter on an aggregate
- Fix a query that selects a column that is neither grouped nor aggregated

## Teaching

`GROUP BY credits` puts the courses with the same `credits` value into one group, then runs the aggregate once per group. The result has one row per distinct value. When the column has NULLs, they form one group of their own.

```
SELECT credits, COUNT(*) AS course_count
FROM courses
GROUP BY credits
ORDER BY credits;
```

Its result

| credits | course_count |
| --- | --- |
| 2 | 2 |
| 3 | 2 |
| 4 | 1 |

Each result row stands for a whole group, so every item in a grouped `SELECT` list must have one value per group.

| In the `SELECT` list | Result | Example |
| --- | --- | --- |
| The grouping column | Allowed: it names the group | `city` |
| An aggregate | Allowed: it sums the whole group up in one value | `COUNT(*)` |
| Any other column | ERROR, unless `GROUP BY` holds that table's primary key, because then each group has one value of it | `email` |

Sorting puts a NULL group last by default; `NULLS LAST` after the sort column says so explicitly.

Starting rows of `students` (email not shown)

| student_id | name | city |
| --- | --- | --- |
| 1 | Ana | Leeds |
| 2 | Ben | York |
| 3 | Chen | NULL |
| 4 | Dina | Leeds |
| 5 | Eli | Bristol |
| 6 | Femi | NULL |

A query can filter at two moments: before the groups exist and after. Each clause can test only what exists at its moment.

| Clause | When it runs | What it can test |
| --- | --- | --- |
| `WHERE` | Before `GROUP BY`, once per row | A row's own columns, such as `fee IS NOT NULL`; never an aggregate such as `COUNT(*)` |
| `HAVING` | After `GROUP BY`, once per group | A group's aggregates, such as `COUNT(*)`, and the grouping columns; it keeps or drops whole groups |

```
SELECT credits, COUNT(*) AS priced_count
FROM courses
WHERE fee IS NOT NULL
GROUP BY credits
HAVING COUNT(*) >= 2
ORDER BY credits;
```

Its result

| credits | priced_count |
| --- | --- |
| 2 | 2 |

Read it in stages: `WHERE` drops course 103, which has no fee; `GROUP BY` makes one group per credits value; `COUNT(*)` counts each group; and `HAVING` keeps only the credit values with at least two priced courses. Only the two 2-credit courses, 104 and 105, make it.

Rows of `enrollments`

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

A report request often holds both kinds of condition, so sort each one before you write it. A condition on single rows goes in `WHERE`, before `GROUP BY`. A condition on a group's aggregate goes in `HAVING`, after `GROUP BY`, because no group exists until `GROUP BY` has run.

As in the aggregate functions topic, `COUNT(*)` counts every row in a group, while `COUNT(grade)` skips the rows whose `grade` is NULL.

Rows of `enrollments` (a NULL grade means not graded yet)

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

- Group rows with `GROUP BY`: one result row per distinct value, with NULLs in one group of their own, and an aggregate summing up each group.
- Fix a grouped `SELECT` list: it holds the grouping columns and aggregates, and any other column is an ERROR unless the table's primary key is grouped.
- Filter rows with `WHERE` before grouping, and keep or drop whole groups with `HAVING` after the aggregates are computed.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `SELECT` line under the two TODOs.

Next step: Each output row stands for one city, so nothing in the `SELECT` list may name a single student. Remove that column and keep the count.

Another hint Hint 2 of 2 for Activity 2

Where to act: The same line: the count, then the end of the line before the semicolon.

Next step: Give the count its name with `AS`, as the example in the reading column does. Then sort by the grouping column; ascending order already puts the NULL group last.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: Decide what each output row stands for: one course. Group by the column that names a course, and count the rows in each group. This task needs no `WHERE`.

Another hint Hint 2 of 2 for Activity 3

Where to act: The empty line under the second TODO, after `GROUP BY`.

Next step: The condition is about the size of each group, which exists only after `GROUP BY`. The reading column's table names the clause that filters groups.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: Each output row stands for one course. Keep the ungraded rows out of the count: drop them before grouping, or count a column that is NULL on exactly those rows.

Another hint Hint 2 of 2 for Activity 4

Where to act: The empty line under the second TODO.

Next step: “At least 2 graded enrollments” tests each group's count, so it belongs to the clause that runs after grouping. Then sort, as the TODO says.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet GROUP BY and HAVING syntax from this topic, with generic examples Command or syntaxWhat it doesExample `GROUP BY` columnOne result row per distinct value; NULLs form one group`GROUP BY region` `COUNT(*)`Counts every row in each group`SELECT region, COUNT(*)` `COUNT(`column`)`Counts the rows where that column is not NULL`COUNT(shipped_at)` grouped `SELECT` listGrouping columns and aggregates only; any other column is an ERROR unless the table's primary key is grouped`SELECT region, SUM(total)` `WHERE` conditionFilters rows before grouping; cannot use an aggregate`WHERE status = 'paid'` `HAVING` conditionKeeps or drops whole groups after grouping; can test aggregates`HAVING SUM(total) > 1000` `NULLS LAST`Puts that sort column's NULLs at the end, the default for ascending order`ORDER BY region NULLS LAST`

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: GROUP BY and HAVING clauses
- PostgreSQL: SELECT, GROUP BY and HAVING
- PostgreSQL: Aggregate Functions tutorial
- PostgreSQL: Sorting Rows (NULL placement)

## Static interaction alternatives

### predict

Question: in the six-row students table, two students, Ana and Dina, live in Leeds. What does PostgreSQL do with SELECT city, name, COUNT(*) FROM students GROUP BY city; ? Options: one name, picked at random, appears for each city; every name in each city is joined into one long text value; six rows appear, because name cancels the grouping; an ERROR, because name is not grouped or inside an aggregate. Answer: an ERROR. name is neither grouped nor inside an aggregate, and one Leeds row cannot show both Ana and Dina.

### explore

Typed GROUP BY fix activity. students-by-city.sql starts with two TODO comments directly above the failing query SELECT city, name, COUNT(*) FROM students GROUP BY city;. Fix that line so it returns city and student_count, counting all rows in each city group, sorted by city with the NULL group last. A correct run shows Bristol 1, Leeds 2, York 1 and the NULL group 2.

### explore

Typed HAVING activity. busy-courses.sql starts with two TODO comments: group enrollments by course with course_id and enrollment_count, then keep only the groups with at least 3 rows. Write one grouped SELECT over enrollments that does both, testing the count after grouping. A correct run shows course 101 with 4 and course 102 with 3.

### explore

Typed final activity. graded-courses.sql starts with two TODO comments. Write one grouped SELECT over enrollments that shows course_id and graded_count, counting only the enrollments that have a grade, keeps only courses with at least 2 graded enrollments and sorts by course_id. A correct run shows course 101 with 3 and course 102 with 2.
