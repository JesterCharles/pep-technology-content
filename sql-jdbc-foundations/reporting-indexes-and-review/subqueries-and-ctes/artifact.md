# Subqueries and CTEs

## Objectives

- Use a scalar subquery and an IN or EXISTS subquery inside a query
- Rewrite a nested query as a WITH query (common table expression) with named steps

## Teaching

The model: a subquery is a whole `SELECT` in parentheses that answers a question for the outer query. What it may return depends on where it sits.

A scalar subquery must return one column and at most one row; PostgreSQL uses that value, takes no rows as `NULL`, and raises an error for more than one row.

`x IN (subquery)` is true when `x` equals any row the subquery returns; that subquery must return exactly one column. `EXISTS (subquery)` is true when the subquery returns at least one row. An `EXISTS` subquery usually refers to the outer row, so it is evaluated again for each one:

```
SELECT name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customer_id = c.id);
```

`customers(id, name)` holds 1 ana, 2 ben, 3 cy and 4 dee; orders belong to customers 1, 1, 3 and 2.

A subquery can also stand in `FROM` as a derived table, but nesting soon becomes hard to read. A WITH query, or common table expression (CTE), moves that step to the top and names it, like a temporary table that exists only for this one query:

```
SELECT c.name
FROM (SELECT customer_id, SUM(total) AS spent
      FROM orders GROUP BY customer_id) AS t
JOIN customers c ON c.id = t.customer_id
WHERE t.spent > 50;
```

The rewrite starts with `WITH name AS (…)`, then the main `SELECT` uses that name like a table. Later steps may refer to earlier ones, separated by commas. The query returns ana (130) and ben (60).

Rows of `customers`

| id | name |
| --- | --- |
| 1 | ana |
| 2 | ben |
| 3 | cy |
| 4 | dee |

Rows of `orders`

| id | customer_id | total |
| --- | --- | --- |
| 10 | 1 | 40 |
| 11 | 1 | 90 |
| 12 | 3 | 30 |
| 13 | 2 | 60 |

Customer 4, dee, has placed no orders. This scalar subquery in the select list is evaluated once for dee's row:

```
SELECT name,
       (SELECT MAX(total) FROM orders o
        WHERE o.customer_id = c.id) AS biggest
FROM customers c
WHERE c.id = 4;
```

It returns one row: `dee`, `NULL`. The outer query still finds dee, and the subquery only supplies a column value. An aggregate without `GROUP BY` returns one row, and `MAX` over no matching rows is `NULL`.

## Recap

- A scalar subquery returns one value; no rows gives `NULL`, and more than one row is an error.
- `IN (subquery)` tests membership in a one-column result; `EXISTS (subquery)` tests whether any row comes back, usually checked per outer row.
- A `WITH` query names each step at the top, and the main query uses those names like tables.

The Quick reference keeps this syntax handy.

## Cheat sheet

A receptionist checks each visitor against the guest list. For one visitor they only need to know whether the name appears anywhere on the list; they do not care how many times. Asking a colleague for the single guest of honour is different: if the colleague hands back three names, the question was wrong.

Membership and existence checks ask yes-or-no questions about many rows; a single-value question must get exactly one answer.

Where to act: The condition at the top of each card.

Next step: First name the form: is the subquery compared with `=`, used with `IN`, or wrapped in `EXISTS`? Each form has its own rule about rows and columns.

Another hint Hint 2 of 2 for Activity 2

Where to act: The `WHERE` inside the subquery, if it has one.

Next step: If an `EXISTS` subquery never mentions `c`, its answer is the same for every customer; ask whether the orders table is empty.

Where to act: The first line and the final `WHERE` of each option.

Next step: Check that the named step comes before the main query, and that the main query only uses columns the named step actually outputs.

Where to act: The select list, after `c.name`.

Next step: Add a `SELECT` in parentheses that reads `orders`, keeps only the orders of the outer row's customer, as the `MAX` example in the reading column does, and name the column `placed`.

Another hint Hint 2 of 2 for Activity 4

Where to act: The aggregate inside your subquery.

Next step: `MAX` and `SUM` over no rows give `NULL`. Use the aggregate that counts rows.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.
- EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as `EXPLAIN (COSTS OFF)` prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as `copy`, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.
- Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.
- Run is deterministic and bounded: no network, no files and no real database.

Optional time: about 5 minutes, in addition to this topic's time.

On your own PostgreSQL database, recreate the four customers and four orders from this page. Write one `WITH` query with two named steps: the first totals each customer's orders, the second keeps only totals above the average of those totals. The main query then lists the names.

Success criteria: the query starts with `WITH`, the second step refers to the first by name, and the result is ana alone, because the per-customer totals are 130, 60 and 30 and their average is about 73.3.

Quick reference Close Cheat sheet Subquery and WITH syntax from this topic FormWhat it doesExample ScalarUses one value; no rows gives `NULL``WHERE total > (SELECT AVG(total) FROM orders)` MembershipTrue when the value is in a one-column result`WHERE id IN (SELECT customer_id FROM orders)` ExistenceTrue when the subquery returns any row`WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` Named stepNames a step at the top; the main query uses it like a table`WITH step AS (SELECT …) SELECT … FROM step;`

## Sources

Claims on this page were checked against the live official PostgreSQL 18 documentation below on 7 November 2026 (UTC). Every query result and error message was confirmed on PostgreSQL 17.5. The practice editor runs only the subset listed under it.

- 4.2.11 Scalar Subqueries: one row and one column; no rows gives null; more than one row is an error.
- 9.24 Subquery Expressions: `EXISTS` and `IN`.
- 7.8.1 SELECT in WITH: common table expressions.
- CREATE VIEW: a stored, reusable query.

## Static interaction alternatives

### predict

Question: orders hold totals 40, 90, 30 and 60. Which orders does SELECT id, total FROM orders WHERE total > (SELECT AVG(total) FROM orders); return? Options: orders 11 and 13; only order 11; all four orders; an error, because a query cannot sit inside WHERE. Answer: orders 11 and 13. The subquery computes the average total, 55, and 90 and 60 are greater.

### explore

Sorting activity with answers. Goal: customers who placed at least one order, from customers 1 ana, 2 ben, 3 cy, 4 dee and orders for customers 1, 1, 3 and 2. id IN (SELECT customer_id FROM orders) returns the intended customers ana, ben and cy. EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) returns the intended customers, because it is checked for each customer. EXISTS (SELECT 1 FROM orders) returns every customer, including dee, because the subquery never refers to the customer and orders is not empty. id = (SELECT customer_id FROM orders) raises ERROR: more than one row returned by a subquery used as an expression. id IN (SELECT customer_id, total FROM orders) raises ERROR: subquery has too many columns.

### mcq

Apply question: rewrite the derived-table query as a WITH query. Correct: WITH spending AS (SELECT customer_id, SUM(total) AS spent FROM orders GROUP BY customer_id) SELECT c.name FROM spending s JOIN customers c ON c.id = s.customer_id WHERE s.spent > 50. Wrong: putting the WITH clause after the main SELECT (syntax error at or near WITH); filtering on s.total (ERROR: column s.total does not exist, because the step outputs customer_id and spent); a WITH step with no name and no AS (syntax error). Retry form: biggest order per customer over 50 uses WITH biggest AS (SELECT customer_id, MAX(total) AS top FROM orders GROUP BY customer_id) and then filters b.top > 50, returning ana and ben.

### mcq

Retry question, shown only after one wrong answer: a second form of the same question, with its own options and an explanation for each option.

### explore

Typed final activity. orders-placed.sql starts with comments listing customers 1 ana, 2 ben, 3 cy, 4 dee and orders 10 (customer 1, total 40), 11 (1, 90), 12 (3, 30), 13 (2, 60), then two TODO comments: add a column, placed, where a subquery in the select list counts each customer's orders; make sure dee, who has no orders, shows 0 rather than NULL. The query below them is SELECT c.name FROM customers c ORDER BY c.id;. A correct run lists ana 2, ben 1, cy 1 and dee 0.
