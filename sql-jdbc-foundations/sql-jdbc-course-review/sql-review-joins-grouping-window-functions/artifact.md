# Review: Joins, grouping and window functions

## Objectives

- Retrieve which join keeps unmatched rows and where NULLs appear
- Choose between WHERE, GROUP BY with HAVING, and a window function for a described report
- Predict the rows a query that combines a join, grouping and a window function returns

## Teaching

The model: a query works in stages. `FROM` and joins build the rows, `WHERE` removes single rows, `GROUP BY` folds rows into groups and `HAVING` removes groups; window functions then add a value to each surviving row without folding anything.

| Tool | Use it for | Rows in the result |
| --- | --- | --- |
| `WHERE` | A condition on one row | The rows that pass |
| `GROUP BY` with `HAVING` | A condition on a group's total or count | One row per group that passes |
| Window function | A group value, rank or running total beside each row | Every row stays |

Follow the stages for the same two tables. `COUNT(e.name)` counts only non-null values; `COUNT(*)` counts rows. The window function ranks the groups after grouping.

The report in the editor joins the tables, groups by department and ranks the groups. Run as it is, it counts legal's unmatched row from the `LEFT JOIN`, so legal shows one employee and ties with support.

Rows of `departments` in the practice editor

| id | name |
| --- | --- |
| 1 | sales |
| 2 | support |
| 3 | legal |

Rows of `employees` in the practice editor

| name | dept_id | salary |
| --- | --- | --- |
| ana | 1 | 50 |
| ben | 1 | 40 |
| cy | 2 | 45 |
| dee | NULL | 30 |

## Recap

- An inner `JOIN` keeps matched rows only; a `LEFT JOIN` keeps every left row and puts `NULL` in the right side's columns when nothing matches.
- `WHERE` filters rows, `HAVING` filters groups after `GROUP BY`, and a window function adds a group value or rank to every row.
- `COUNT(column)` skips `NULL`; `COUNT(*)` counts rows, including a `LEFT JOIN`'s unmatched row.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The report at the top of each card.

Next step: Ask two questions: does the result have one row per employee or one row per department, and is the condition about one row or about a whole group?

Where to act: The `COUNT` in the `staff` line and the one inside `OVER`.

Next step: Write down the joined rows first, including legal's row from the `LEFT JOIN`; then decide what each `COUNT` should count in each department before ranking.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.
- EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as `EXPLAIN (COSTS OFF)` prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Optional time: about 5 minutes, in addition to this topic's time.

On your own PostgreSQL database, create the two tables from this page. Write one query that lists every employee, including dee, with their department name and the highest salary in that department beside them.

Success criteria: the result has 4 rows; ana and ben show sales and 50, cy shows support and 45, and dee shows `NULL` for the department and 30 as the highest salary in that group.

Quick reference Close Cheat sheet Join, grouping and window syntax reviewed on this page TaskWhat it doesExample Keep unmatched left rowsKeeps every left row; `NULL` where nothing matches`FROM a LEFT JOIN b ON …` Filter rowsTests one row at a time`WHERE salary > 40` Filter groupsTests a group's total or count`GROUP BY dept_id HAVING COUNT(*) >= 2` Group value on every rowAdds a group value and keeps every row`AVG(salary) OVER (PARTITION BY dept_id)`

## Sources

Claims on this page were checked against the live official PostgreSQL 18 documentation below on 7 November 2026 (UTC). Every query result was confirmed on PostgreSQL 17.5. The practice editor runs only the subset listed under it.

- 2.6 Joins Between Tables: inner and left outer joins.
- 7.2 Table Expressions: joined tables, `WHERE`, `GROUP BY` and `HAVING`, and window function processing.
- 3.5 Window Functions.
- 9.21 Aggregate Functions: `count(*)` and `count(value)` for non-null inputs.

## Static interaction alternatives

### predict

Question: departments holds 1 sales, 2 support and 3 legal; employees holds ana (1, 50), ben (1, 40), cy (2, 45) and dee (NULL, 30). Which rows does SELECT d.name AS department, e.name AS employee FROM departments d LEFT JOIN employees e ON e.dept_id = d.id; return? Options: 4 rows, legal appears with NULL as employee; 3 rows, legal does not appear; 4 rows, dee appears with NULL as department; 5 rows, both legal and dee appear. Answer: 4 rows, legal appears with NULL as employee. A LEFT JOIN keeps every row of departments, and the join never reaches dee.

### explore

Sorting activity with answers. Employees earning more than 40: WHERE, a condition on single rows. Departments whose salaries add up to more than 80: GROUP BY with HAVING, a condition on a group total. Every employee with their department's average salary beside them: a window function, because every row stays. Only the employees of the sales department: WHERE. Departments with at least two employees: GROUP BY with HAVING. Each employee's salary rank within their department: a window function.

### explore

Typed final activity. staff-report.sql starts with comments listing departments 1 sales, 2 support, 3 legal and employees ana (1, 50), ben (1, 40), cy (2, 45), dee (NULL, 30). Then the report: SELECT d.name AS department, COUNT(*) AS staff, RANK() OVER (ORDER BY COUNT(*) DESC) AS place FROM departments d LEFT JOIN employees e ON e.dept_id = d.id GROUP BY d.name ORDER BY place, department;. A TODO comment sits above the staff line: make staff count employees, so that legal shows 0. Another sits above the place line: make place rank the departments by that same count. A correct run lists sales 2 1, support 1 2 and legal 0 3 (department, staff, place).
