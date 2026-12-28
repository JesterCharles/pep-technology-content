# Schema migrations with Flyway

## Objectives

- Write versioned Flyway migrations named V\<version\>\_\_\<description\>.sql that create and change tables, and let Spring Boot apply them at startup
- Predict what Flyway does on startup for a new migration, an already applied migration and an edited applied migration (checksum mismatch)
- Explain why schema changes go in a new migration and why Hibernate must not change the schema through spring.jpa.hibernate.ddl-auto once Flyway owns it

## Teaching

A migration is a SQL file with a strict name. Each part of `V2__add_floor_to_room.sql` has a job:

| Part | What it does |
| --- | --- |
| `V` | Marks a versioned migration. |
| `2` | The version. Flyway applies versions in number order. |
| `__` | Two underscores separate the version from the description. |
| `add_floor_to_room` | The description, words joined by single underscores. |
| `.sql` | The file extension. |

Boot looks in `src/main/resources/db/migration` (`classpath:db/migration`) by default, and with `spring-boot-starter-flyway` on the classpath it applies pending migrations at startup. Here is V1, already applied:

```
-- V1__create_workshop.sql
CREATE TABLE workshop (
  id BIGINT PRIMARY KEY,
  title VARCHAR(200) NOT NULL
);
```

A later migration changes a table like this, here on another table:

```
-- V2__add_floor_to_room.sql
ALTER TABLE room
  ADD COLUMN floor INT NOT NULL DEFAULT 1;
```

A team has Flyway migrations but leaves `spring.jpa.hibernate.ddl-auto=update` turned on in every environment.

Hibernate is the library that maps Java classes to tables (next module). With `update`, it changes the tables itself to fit the classes. With `validate` it only compares the two and stops the startup when they differ, and with `none` it does neither.

At startup Flyway compares the files with its history table, `flyway_schema_history`:

| File state | What happens |
| --- | --- |
| A new version | Applied, then recorded with its checksum. |
| Applied and unchanged | Skipped. |
| Applied but edited | Validation fails with a checksum mismatch. |
| Two files with one version | Startup fails. |

So an applied file is never edited: every change, even a correction, ships as the next version. A statement such as `ALTER TABLE t ALTER COLUMN c SET NOT NULL` fails if any row still holds `NULL` in that column.

Once Flyway owns the schema, keep `spring.jpa.hibernate.ddl-auto` at `none`, Boot's default with Flyway, or set `validate`, so Hibernate never changes tables itself.

Given, applied everywhere: `V3__add_level_to_workshop.sql` holds `ALTER TABLE workshop ADD COLUMN level VARCHAR(20);`, so older rows hold `NULL`.

## Recap

- A migration is `V<version>__<description>.sql` in `db/migration`; Boot runs new ones at startup and records each in `flyway_schema_history`.
- An applied migration is never edited; every change, even a correction, ships as the next version.
- Startup stops when two files share a version or an applied file was edited (a checksum mismatch).
- Once Flyway owns the schema, `spring.jpa.hibernate.ddl-auto` stays `none` or is set to `validate`.

The Quick reference keeps this syntax handy.

## Cheat sheet

V1 already created the table, so this file changes it. What does a required column need for the rows that already exist?

Two tools could change the schema here: Flyway and Hibernate. Which one should own every schema change, and what does that leave the other one allowed to do?

Which rows lack a level? What would the constraint do if any of them were still empty?

Quick reference Close Cheat sheet Flyway and schema syntax from this topic, with generic examples Command or syntaxWhat it doesExample `Vversion__description.sql`A versioned migration; two underscores follow the version`V2__add_floor_to_room.sql` `src/main/resources/db/migration`Where Boot looks for migrations by default (`classpath:db/migration`)`db/migration/V2__add_floor_to_room.sql` `flyway_schema_history`Flyway's table of applied migrations and their checksumsOne row per applied file `spring-boot-starter-flyway`The dependency that makes Boot apply pending migrations at startupAdded to the build file `ALTER TABLE t ALTER COLUMN c SET NOT NULL`Makes a column required; fails while any row holds `NULL``ALTER TABLE talk ALTER COLUMN room SET NOT NULL` `spring.jpa.hibernate.ddl-auto`Hibernate setting for schema handling; once Flyway owns the schema, Hibernate should not change tablesSet in `application.properties` The practice editors on this page check SQL against each task's checklist; they do not run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: SQL databases
- Spring Boot how-to: Database initialization
- Redgate Flyway documentation
- Redgate Flyway: How Flyway works
- Redgate Flyway: Migrations

## Static interaction alternatives

### predict

Question: two teammates each added a migration on their own branch, V2__add_speaker_to_talk.sql and V2__add_room_to_talk.sql, and both branches merged. What happens at the next startup? Options: both run, in name order; Flyway renumbers one of them to V3; startup fails, because two migrations have version 2; the later file replaces the earlier one. Answer: startup fails. A version identifies one migration, so Flyway refuses to start when two files share it. Flyway never renumbers files, and nothing is replaced.

### explore

Practice editor. Starter, V2__add_capacity_to_workshop.sql: a comment that V1 created workshop with id and title; a TODO to add an integer capacity column to workshop; and a TODO to make it required, with 20 for rows lacking one. Run checks the SQL against the two checklist items; it does not run it.

### mcq

Question: A team has Flyway migrations but leaves spring.jpa.hibernate.ddl-auto=update on in every environment. Which review comment fits? Options: validate or none so only migrations change the schema; keep update because Hibernate matches Flyway exactly; switch to create because Flyway refuses to run with update; remove Flyway because update rebuilds the data. Answer: Ask for validate or none, so only migrations change the schema and environments do not drift.

### explore

Practice editor. Starter, V4__require_workshop_level.sql: a comment that V3 added level VARCHAR(20) so old rows hold NULL; a TODO to give workshops with no level 'beginner'; and a TODO to make level required. Run checks the SQL against the two checklist items; it does not run it.
