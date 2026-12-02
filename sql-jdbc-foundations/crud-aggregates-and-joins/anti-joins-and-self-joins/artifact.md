# Anti-joins and self-joins

## Objectives

- Find rows that have no matching row in another table with LEFT JOIN ... IS NULL or NOT EXISTS
- Join a table to itself with table aliases to relate rows of the same table, such as an employee and their manager
- Explain why NOT IN with a subquery that returns a NULL selects no rows

## Teaching

An anti-join returns the rows of one table that have no matching row in another. One way to write it: `LEFT JOIN`, which you met in the previous topic, then keep only the rows where the right table's key came back NULL.

```
SELECT c.course_id, c.title
FROM courses AS c
LEFT JOIN enrollments AS e
  ON c.course_id = e.course_id
WHERE e.course_id IS NULL
ORDER BY c.course_id;
```

The other way uses a subquery, a `SELECT` in brackets inside the query. `NOT EXISTS (...)` is true when the inner `SELECT` returns no rows, and the inner `WHERE` can name the outer row, so it checks each course in turn. `SELECT 1` is a placeholder: only whether a row exists matters.

```
SELECT c.course_id, c.title
FROM courses AS c
WHERE NOT EXISTS (
  SELECT 1 FROM enrollments AS e
  WHERE e.course_id = c.course_id
)
ORDER BY c.course_id;
```

Both return the courses nobody has enrolled in

| course_id | title |
| --- | --- |
| 104 | Web Basics |
| 105 | Intro to Testing |

| Form | How it finds unmatched rows | What a NULL does to it |
| --- | --- | --- |
| `LEFT JOIN` … `WHERE` right.key `IS NULL` | Joins every left row, then keeps those whose right-side columns came back NULL | Test a right-side column that is never NULL in a real row, such as its key, so NULL can only mean “no match” |
| `NOT EXISTS (SELECT 1 …)` | For each outer row, looks for a matching row in the inner `SELECT` | Nothing: only whether a matching row exists counts |
| `NOT IN (SELECT` col …`)` | Compares the value with the list the inner `SELECT` returns | Safe only when that column cannot be NULL; a NULL in the list keeps no row, as in Activity 1 |

`students` (other columns not shown)

| student_id | name |
| --- | --- |
| 1 | Ana |
| 2 | Ben |
| 3 | Chen |
| 4 | Dina |
| 5 | Eli |
| 6 | Femi |

`enrollments` (`student_id` and `course_id` are never NULL; other columns not shown)

| student_id | course_id |
| --- | --- |
| 1 | 101 |
| 1 | 102 |
| 2 | 101 |
| 2 | 103 |
| 3 | 101 |
| 3 | 102 |
| 4 | 102 |
| 4 | 103 |
| 5 | 101 |

In `instructors`, `lead_id` points at another row of the same table: the instructor's lead. A self-join joins a table to itself. Two aliases give the two copies different roles: one copy for the person, one for their lead. An alias can be a whole word, such as `employee`.

```
SELECT w.name, l.name
FROM instructors AS w
INNER JOIN instructors AS l
  ON w.lead_id = l.instructor_id
WHERE w.name = 'Ken';
```

Its result: Ken's row stores `lead_id` 2, which is Tomas's `instructor_id`

| name | name |
| --- | --- |
| Ken | Tomas |

Both result columns are called `name`, so a real report names them with `AS`. Mara has no lead (NULL), so an inner self-join would drop her; `LEFT JOIN` keeps her. The same shape answers “list each employee with their manager”.

`instructors`

| instructor_id | name | lead_id |
| --- | --- | --- |
| 1 | Mara | NULL |
| 2 | Tomas | 1 |
| 3 | Priya | 1 |
| 4 | Ken | 2 |

`NOT IN (SELECT ...)` compares a value with the list the inner `SELECT` returns. If that list holds a NULL, the comparison with it is unknown, so `NOT IN` is never true and `WHERE` keeps no row, as in Activity 1. `NOT EXISTS` looks for a real matching row instead, so a NULL elsewhere in the table cannot spoil it.

Here is the trap on a question about courses: which instructors teach no course? Course 104 has no instructor, so `courses.instructor_id` holds a NULL. In each test below, `i` is the alias of `instructors` in the outer query.

| WHERE test | Returns here | Why |
| --- | --- | --- |
| `i.instructor_id NOT IN (SELECT instructor_id FROM courses)` | No rows | The list holds course 104's NULL, so `NOT IN` is unknown for Mara and false for everyone else |
| `i.instructor_id NOT IN (SELECT instructor_id FROM courses WHERE instructor_id IS NOT NULL)` | Mara | The inner `WHERE` keeps the NULL out of the list |
| `NOT EXISTS (SELECT 1 FROM courses AS c WHERE c.instructor_id = i.instructor_id)` | Mara | No course row matches Mara, and the NULL row matches no one |

`courses` (other columns not shown)

| course_id | instructor_id |
| --- | --- |
| 101 | 2 |
| 102 | 3 |
| 103 | 3 |
| 104 | NULL |
| 105 | 4 |

`instructors` (`lead_id` is the `instructor_id` of the instructor's lead)

| instructor_id | name | lead_id |
| --- | --- | --- |
| 1 | Mara | NULL |
| 2 | Tomas | 1 |
| 3 | Priya | 1 |
| 4 | Ken | 2 |

## Recap

- Find the rows of one table with no match in another: `LEFT JOIN`, then test the right table's key with `IS NULL`, or use `NOT EXISTS` with a subquery that looks for a match of the outer row.
- `NOT IN` keeps no row when its list or subquery holds a NULL, because the comparison becomes unknown; `NOT EXISTS` has no such trap.
- Join a table to itself with two aliases so each copy plays one role, such as employee and manager; `LEFT JOIN` keeps the rows with no partner.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The empty line under the second TODO.

Next step: Which table holds every student, and which one may have no row for a student? Pick one form from the table: a `LEFT JOIN` from the first to the second, or `NOT EXISTS` with a subquery on the second.

Another hint Hint 2 of 2 for Activity 2

Where to act: The `WHERE` line.

Next step: After a `LEFT JOIN`, a student with no enrollment gets NULL in every `enrollments` column, so test the enrollments key. With `NOT EXISTS`, the inner `WHERE` compares an enrollment's `student_id` with the outer student's.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the second TODO.

Next step: Write `instructors` twice, the second time after `LEFT JOIN`, and give each copy an alias of its own, as the Ken example does.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `ON` line and the `SELECT` list.

Next step: In the Ken example, one copy's `lead_id` was compared with the other copy's `instructor_id`. Decide which of your aliases plays each part, then take one name from each copy.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: An instructor leads nobody when no row of `instructors` names them as its lead. Look for such a row in a second copy of `instructors`, with an alias of its own, as Activity 3 did.

Another hint Hint 2 of 2 for Activity 4

Where to act: The condition that compares the two copies.

Next step: Check its direction: the other copy's row is the one that names a lead. If you test with `NOT IN`, look again at Mara's `lead_id` in the table.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Anti-join and self-join syntax from this topic, with generic examples Command or syntaxWhat it doesExample `LEFT JOIN` u … `WHERE` u.key `IS NULL`Keeps the rows of t with no match in u`FROM t LEFT JOIN u ON u.t_id = t.id WHERE u.t_id IS NULL` `WHERE NOT EXISTS (SELECT 1 FROM` u `WHERE` …`)`Keeps a row when the inner `SELECT` finds no match; safe with NULLs`WHERE NOT EXISTS (SELECT 1 FROM u WHERE u.t_id = t.id)` `WHERE` x `NOT IN (SELECT` …`)`Keeps no row if the subquery returns a NULL`WHERE t.id NOT IN (SELECT t_id FROM u WHERE t_id IS NOT NULL)` t `AS` a … t `AS` bJoins a table to itself, one alias per role`FROM t AS a LEFT JOIN t AS b ON a.parent_id = b.id`

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: Table Expressions (joined tables and aliases)
- PostgreSQL: Subquery Expressions (EXISTS and NOT IN)
- PostgreSQL: Joins Between Tables (self and outer joins)

## Static interaction alternatives

### predict

Question: instructors holds four rows, with instructor_id 1 Mara, 2 Tomas, 3 Priya and 4 Ken. Which names does SELECT name FROM instructors WHERE instructor_id NOT IN (2, 3, NULL); return? Options: Mara and Ken; Mara only; an ERROR, because NULL is in the list; no rows. Answer: no rows. For Mara and Ken, the comparisons with 2 and 3 are false, but the comparison with NULL is unknown, so NOT IN is unknown rather than true, and WHERE keeps no row.

### explore

Typed anti-join activity. unenrolled-students.sql starts with two TODO comments: show student_id and name sorted by student_id, and keep only students for whom no enrollment row matches. Write one SELECT over students that keeps only students with no enrollment, with a LEFT JOIN to enrollments and an IS NULL test on its key, or with NOT EXISTS. A correct run shows only Femi.

### explore

Typed self-join activity. reporting-lines.sql starts with two TODO comments: show each instructor's name as employee and their lead's name as manager, keeping Mara, in instructor_id order; and give each copy of instructors its own alias. Write one SELECT that joins instructors to itself with a LEFT JOIN and one alias per copy. A correct run shows Mara with NULL, Tomas and Priya with Mara, and Ken with Tomas.

### explore

Typed final activity. no-reports.sql starts with two TODO comments: show instructor_id and name for the instructors that no instructor names as their lead, and sort by instructor_id. Mara leads Tomas and Priya, Tomas leads Ken, and Mara's lead_id is NULL. Write one SELECT over instructors that finds the instructors no one reports to, safely despite the NULL. A correct run shows Priya and Ken.
