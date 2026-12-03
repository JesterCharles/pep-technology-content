# The N+1 query problem: spotting it in SQL logs

## Objectives

- Recognize the N+1 pattern in a SQL log: one query for the parents followed by one query per parent for its children
- Count the queries a listing endpoint issues for a given number of rows from the log or Hibernate statistics
- Explain why N+1 stays hidden with small test data and grows with real data

## Teaching

N+1 means 1 query for the parents, followed by N queries for children, one per parent. In the log it shows as a repeating statement with a different bound value each time:

```
select w1_0.id,w1_0.title from workshops w1_0
select s1_0.workshop_id,s1_0.id from sessions s1_0 where s1_0.workshop_id=?
select s1_0.workshop_id,s1_0.id from sessions s1_0 where s1_0.workshop_id=?
select s1_0.workshop_id,s1_0.id from sessions s1_0 where s1_0.workshop_id=?
```

The statement is identical each time. Only the bound value changes.

With 3 rows, N+1 costs four quick queries, and tests pass. With 1,000 rows, it costs 1,001 round trips (a request to the database and its reply) per request, so the time grows with the data.

Count queries rather than guess: read the SQL log you turned on in Seeing the generated SQL, or turn on Hibernate statistics and their per-session log:

```
spring.jpa.properties.hibernate.generate_statistics=true
logging.level.org.hibernate.session.metrics=debug
```

Statistics report JDBC statements per unit of database work, which makes a clear before-and-after number.

An integration test with 2 rows shows 3 queries and passes in 40 ms. In staging (the shared test server that runs the app with real-sized data), with 8,000 rows, the same endpoint times out.

## Recap

- N+1 is one parent query followed by one child query per parent.
- Identical statements with changing bound values are the signature in the log.
- Small test data hides it, so count queries with the SQL log or Hibernate statistics.

The Quick reference keeps this syntax handy.

## Cheat sheet

Compare the lines for one that repeats. The first query returned the parents. Which statement repeats once per parent?

Work out what changes when the row count grows. How many statements did 3 workshops cost, and what did each extra workshop add?

Compare what grows with the row count in each option. Which cause explains why the endpoint was fast with 2 rows?

Quick reference Close Cheat sheet Statistics settings and the log pattern from this topic, with generic examples Command or syntaxWhat it doesExample `spring.jpa.properties.hibernate.generate_statistics=true`Makes Hibernate count the JDBC statements of each sessionIn `application.properties` `logging.level.org.hibernate.session.metrics=debug`Prints that count to the log after each sessionIn `application.properties` Repeated selectThe same statement with a different bound value is the log signature of N+1`where s1_0.workshop_id=?` on every line Test data sizeA few rows hide the extra queries; count them instead of guessingA 2-row test and an 8,000-row staging database The questions on this page are graded: a wrong first pick gets one retry, then every option is explained.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Logging
- Hibernate ORM 7.4: Introduction to Hibernate
- Hibernate ORM 7.4: User Guide

## Static interaction alternatives

### predict

Question: a listing endpoint loads 3 workshops with findAll, then reads each one's lazy sessions while mapping to DTOs. How many selects run? Options: 2; 4; 1; 3. Answer: 4, one for the workshops and one per workshop, which is the N+1 pattern with N equal to 3.

### mcq

Question: a SQL log from one GET /workshops call has five lines: 1 a select on workshops; 2, 3 and 4 the same select on sessions with bound values 1, 2 and 3; 5 an update on audit. Which lines are the repeated N part? Options: lines 2 to 4; lines 1 to 4; line 1 only; lines 2 to 5. Answer: lines 2 to 4, the same statement once per workshop.

### mcq

Question: the same listing now runs against 450 workshops, each with a lazy session collection read once. How many queries does one request issue? Options: 451; 450; 2; 4. Answer: 451, one for the workshops and one per workshop.

### mcq

Question: an integration test with 2 rows shows 3 queries and passes in 40 ms, but in staging with 8,000 rows the same endpoint times out. What is the likely cause? Options: the staging network is slow; tests should have used more threads; N+1 that small data hid; JSON writing is the only cost that grows. Answer: N+1 that small data hid, 2 rows gave 3 queries and 8,000 give 8,001.
