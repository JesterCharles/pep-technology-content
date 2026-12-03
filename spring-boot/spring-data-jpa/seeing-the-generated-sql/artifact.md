# Seeing the generated SQL

## Objectives

- Turn on SQL logging with spring.jpa.show-sql or the org.hibernate.SQL logger and bind parameter logging
- Match each SQL statement in a log to the repository call that issued it
- Spot an unexpected extra query in a log and name the repository or entity code that caused it

## Teaching

There are two ways to see SQL. `spring.jpa.show-sql=true` prints to standard output. The better choice is a logger, because it goes through normal logging, where any logger's level is set like this:

```
logging.level.com.acme.booking=debug
```

Two Hibernate loggers matter here:

| Logger | Level | Shows |
| --- | --- | --- |
| `org.hibernate.SQL` | `debug` | Each statement, with `?` placeholders like your JDBC `PreparedStatement` |
| `org.hibernate.orm.jdbc.bind` | `trace` | The values bound to each `?` |

Bound values may contain personal data, so keep this off in production.

Read a log with the code beside it. Each call has an expected statement, and a statement you cannot explain is a finding. A service method to read the log against:

```
service.rename(7L, "New"):
  Workshop w = repository.findById(7L);
  w.setTitle("New");
  // the transaction commits
```

What each kind of code usually puts in the log:

| Code | Statement in the log |
| --- | --- |
| `repository.findById(7L)` | A `select` on the entity's table, `where id=?` |
| A setter on a loaded entity | No statement at the setter; an `update` when Hibernate flushes |
| The first read of a lazy collection, such as `w.getSessions()` | A `select` on the collection's table, `where workshop_id=?` |

A lazy association is a related collection, such as a workshop's sessions, that loads only when code first reads it.

Hibernate usually flushes, that is, sends pending writes to the database, at commit, so the `update` comes after your last line of Java, not at the setter. Hibernate compares the loaded entity with its snapshot to find changes. This is called dirty checking.

Within one transaction Hibernate keeps every entity it has loaded in its persistence context (also called the first-level cache), so a second `findById(7L)` is answered from memory, and that same copy is what dirty checking compares with its snapshot.

An endpoint returns 12 workshops. The log shows 1 select on `workshops` and 12 selects on `sessions`, each with a different `workshop_id`:

```
select w1_0.id,w1_0.title from workshops w1_0
select s1_0.workshop_id,s1_0.id from sessions s1_0 where s1_0.workshop_id=?   -- 12 times
```

This pattern is called the N+1 query problem: one select for the list, then one more for each row. Interviewers ask about it often. The next module shows how to fetch that data in one query when a response needs it; here the response does not.

## Recap

- Use the `org.hibernate.SQL` logger for statements, and the bind logger only in development.
- Match each statement to a call; an unexplained statement is a finding.
- Expect an `update` at flush, from dirty checking, not at the setter.
- Recognise one select per row as the N+1 pattern, and find the code that reads the lazy collection.

The Quick reference keeps the loggers handy.

## Cheat sheet

Add one line per logger, with the table beside you. Read the Level column: which logger shows its values only at a more detailed level than debug?

Compare each line with the code and the table in the reading. The code loads one workshop and changes its title. Does anything in it touch another table?

The extra selects are on `sessions`. Which call in the starter reads a workshop's sessions, and does a list of titles need it?

Quick reference Close Cheat sheet SQL logging settings and log patterns from this topic, with generic examples Setting or patternWhat it doesExample `logging.level.logger=level`Sets one logger's level`logging.level.com.acme.booking=debug` `spring.jpa.show-sql=true`Prints each statement to standard output; a logger is the better choiceA line such as `select ... where id=?` `org.hibernate.SQL`The logger for each statement, with `?` placeholders`select w1_0.id from workshops w1_0 where w1_0.id=?` `org.hibernate.orm.jdbc.bind`The logger for the values bound to each `?`; they may contain personal data`binding parameter (1:BIGINT) <- [7]` FlushHibernate sends pending writes at commit, so an `update` follows your last line of JavaA setter, then an `update` at commit N+1 queriesOne select for a list, then one more per row, from reading a lazy collection in a loop1 select on `workshops`, 12 on `sessions` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Logging
- Spring Boot reference: SQL databases
- Hibernate ORM 7.4: Introduction to Hibernate
- Hibernate ORM 7.4: User Guide

## Static interaction alternatives

### predict

Question: a repository's findById(7L) is called twice in a row inside one transaction. How many selects appear in the SQL log? Options: one select; two selects, one per call; no selects, because repositories read from memory; you cannot know without a profiler. Answer: one select. Within one transaction Hibernate already holds entity 7 in memory after the first call. A repository call does not always reach the database, the first read must reach it, and the SQL log shows the count directly.

### explore

Practice editor. Starter, application-dev.properties: a TODO above the spring.jpa.show-sql=true line to replace it with the logger that prints each statement, and a TODO below it to log the values bound to each statement. Run checks the entries against the two checklist items; it does not start an application.

### explore

Practice editor. Starter, WorkshopListService.java: a service with a WorkshopRepository field set by its constructor, and a titles method that loads every workshop with findAll and maps each one to a String made from its title and the size of its sessions. A TODO above the mapping line asks for each entry to be built without the extra read. Run checks the code against the checklist item; it does not compile or run it.
