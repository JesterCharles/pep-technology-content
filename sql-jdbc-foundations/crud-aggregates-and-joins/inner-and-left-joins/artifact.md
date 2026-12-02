# Inner and left joins

## Objectives

- Combine rows from two tables with INNER JOIN … ON a key relationship
- Use LEFT JOIN to keep rows that have no match, and predict where NULLs appear in the result
- Choose INNER JOIN or LEFT JOIN for a described report

## Teaching

A join reads two tables in one query and pairs their rows. Its `ON` condition says which rows belong together, usually a foreign key equal to the key it points at; the kind of join says what happens to a row that has no partner.

| Write | Which rows are kept | What fills a missing side |
| --- | --- | --- |
| `ON` a.key `=` b.key | Decides which rows pair up; the join type decides the rest | Nothing: it only states the match |
| `INNER JOIN`, or just `JOIN` | Only the pairs for which `ON` is true | Nothing: a row with no match is left out |
| `LEFT JOIN` | Every pair, plus each row of the left table that has no match, once | NULL in every column of the right table |

An alias is a short name written after a table: with `courses AS c`, `c.title` means the `title` column of `courses`. Writing the alias and a dot before a column is called qualifying it. A column name both tables share, such as `instructor_id` here, must be qualified, or PostgreSQL stops with `column reference "instructor_id" is ambiguous`.

```
SELECT c.title, i.name
FROM courses AS c
INNER JOIN instructors AS i
  ON c.instructor_id = i.instructor_id
ORDER BY c.course_id;
```

Its result

| title | name |
| --- | --- |
| SQL Basics | Tomas |
| Java Foundations | Priya |
| Data Modeling | Priya |
| Intro to Testing | Ken |

Priya appears twice, once per course. Web Basics has no `instructor_id`, so it is left out.

`students` (other columns not shown)

| student_id | name |
| --- | --- |
| 1 | Ana |
| 2 | Ben |
| 3 | Chen |
| 4 | Dina |
| 5 | Eli |
| 6 | Femi |

`enrollments` (other columns not shown)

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

A left join keeps every row of the table written before `LEFT JOIN`, called the left table. Rows of the right table are paired as usual. When a left row has no match, PostgreSQL still returns it once and fills the right table's columns with NULL.

```
SELECT c.title, e.student_id
FROM courses AS c
LEFT JOIN enrollments AS e
  ON c.course_id = e.course_id
WHERE c.course_id IN (103, 104)
ORDER BY c.course_id, e.student_id;
```

Its result

| title | student_id |
| --- | --- |
| Data Modeling | 2 |
| Data Modeling | 4 |
| Web Basics | NULL |

Nobody is enrolled in Web Basics, so it appears once with a NULL `student_id`. With `INNER JOIN` it would vanish.

Find the request's words about rows with no match. “Only instructors who teach a course”: `INNER JOIN`. “Every instructor, even those with no course”: `LEFT JOIN`, with `instructors` on the left. A wrong choice gives no error, only missing rows.

`instructors` (other columns not shown)

| instructor_id | name |
| --- | --- |
| 1 | Mara |
| 2 | Tomas |
| 3 | Priya |
| 4 | Ken |

`courses` (other columns not shown)

| course_id | title | instructor_id |
| --- | --- | --- |
| 101 | SQL Basics | 2 |
| 102 | Java Foundations | 3 |
| 103 | Data Modeling | 3 |
| 104 | Web Basics | NULL |
| 105 | Intro to Testing | 4 |

A report that counts something for every row, including rows with nothing to count, combines a join with `GROUP BY`. This one counts the students in every course, even courses nobody takes:

```
SELECT c.title, COUNT(e.student_id) AS student_count
FROM courses AS c
LEFT JOIN enrollments AS e
  ON e.course_id = c.course_id
GROUP BY c.course_id, c.title
ORDER BY c.course_id;
```

Its result

| title | student_count |
| --- | --- |
| SQL Basics | 4 |
| Java Foundations | 3 |
| Data Modeling | 2 |
| Web Basics | 0 |
| Intro to Testing | 0 |

Web Basics has no enrollment, so the `LEFT JOIN` gives it one row whose `enrollments` columns are NULL. What that row adds to the count depends on what you count:

| Write | Counts | Web Basics |
| --- | --- | --- |
| `COUNT(*)` | Every row in the group, the NULL-filled row included | 1 |
| `COUNT(e.student_id)` | Only the rows where that column is not NULL | 0 |

So count a column from the right-hand table that is never NULL in a real match, such as the join key. A column that can be NULL in a real match, such as a `grade` not given yet, would skip real enrollments too.

`students` (other columns not shown)

| student_id | name |
| --- | --- |
| 1 | Ana |
| 2 | Ben |
| 3 | Chen |
| 4 | Dina |
| 5 | Eli |
| 6 | Femi |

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

- `INNER JOIN` returns only the pairs of rows whose `ON` condition is true; a row with no match is left out.
- `LEFT JOIN` keeps every row of the left table and fills the right table's columns with NULL when nothing matches; the request's words about rows with no match decide which join you need.
- To count per row, rows with nothing included, join with `LEFT JOIN`, group, and count a right-hand column that is never NULL in a real match; `COUNT(*)` counts the NULL-filled row as 1.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The empty line under the first TODO.

Next step: Copy the shape of the courses example: start `FROM students` with an alias, then `INNER JOIN enrollments` with a second alias.

Another hint Hint 2 of 2 for Activity 2

Where to act: The `ON` line, then the empty line under the second TODO.

Next step: Both tables have `student_id`, so `ON` compares it through the two aliases. `ORDER BY` takes two sort columns separated by a comma.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The `FROM` and `LEFT JOIN` lines under the first TODO.

Next step: The table written first is the one whose rows all stay, so write `instructors` before `LEFT JOIN` and `courses` after it.

Another hint Hint 2 of 2 for Activity 3

Where to act: The `ON` line, then the empty line under the second TODO.

Next step: `ON` compares the column the two tables share, qualified on each side. For the sort, the instructor's id decides first and the course's id only breaks ties.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The lines under the second TODO, starting with `FROM`.

Next step: Femi has no enrollment, and the list must still show her. Write first the table whose rows must all stay, choose the join that keeps rows with no match, then group by the student's id and name, as the courses example groups by course.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `COUNT` in your `SELECT` line, under the first TODO.

Next step: Femi's NULL-filled row must count as 0. Use the reading's table to choose what goes inside `COUNT`, and name the result with `AS`.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. Functions: count, sum, avg, min, max, coalesce, round, lower, upper, length, and generate_series in FROM.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, transactions and CREATE TABLE are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Join syntax from this topic, with generic examples Command or syntaxWhat it doesExample a `INNER JOIN` b `ON` …Returns only the pairs of rows for which `ON` is true; `JOIN` alone means the same`FROM a INNER JOIN b ON b.a_id = a.id` a `LEFT JOIN` b `ON` …Every row of a; b's columns are NULL where nothing matches`FROM a LEFT JOIN b ON b.a_id = a.id` t `AS` xGives a table a short alias`FROM items AS i` x`.`columnQualifies a column: says which table it comes from; needed when two tables share the name`i.id` `COUNT(*)`, `COUNT(`column`)`Counts every row, or only the rows where the column is not NULL`SELECT COUNT(*), COUNT(phone) FROM t;`

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The practice editor runs only the subset listed under it.

- PostgreSQL: Table Expressions (Joined Tables)
- PostgreSQL: Joins Between Tables
- PostgreSQL: Aggregate Functions (COUNT)
- PostgreSQL: The GROUP BY and HAVING Clauses

## Static interaction alternatives

### predict

Question: Mara is instructor 1, and no row of courses has instructor_id 1. Does she appear in the result of SELECT instructors.name, courses.title FROM instructors INNER JOIN courses ON instructors.instructor_id = courses.instructor_id;? Options: Mara appears once with a NULL title; Mara appears once with every course; the query fails because Mara has no match; Mara does not appear. Answer: Mara does not appear. An inner join returns only the pairs of rows for which ON is true, and no course row has her instructor_id.

### explore

Typed join activity. enrolled-students.sql starts with two TODO comments. Write one SELECT that inner-joins students to enrollments on student_id, shows name and course_id, and sorts by name, then course_id. A correct run shows 9 rows, one per enrollment, each with its student's name.

### explore

Typed left join activity. instructor-courses.sql starts with two TODO comments. Write one SELECT with instructors on the left of LEFT JOIN courses, joined on instructor_id, with result columns named instructor and course, where course is the course's title, sorted by the instructor's id, then the course's id. A correct run shows Mara with a NULL course, Tomas once, Priya twice and Ken once.

### explore

Typed final activity. student-load.sql starts with two TODO comments. Write one SELECT that lists every student, including a student with no enrollment, with student_id, name and course_count, the number of courses each student takes, sorted by student_id. A correct run shows six rows: Ana, Ben, Chen and Dina with 2, Eli with 1 and Femi with 0.
