---
title: Working with Flyway Migrations in a Spring Boot Application
channel: IntelliJ IDEA, a JetBrains IDE
url: https://www.youtube.com/watch?v=AMopB9C2bH8
runtimeMinutes: 7.75
embeddable: true
checkedAt: 2026-12-01
covers:
  - A Spring Boot application with Spring Data JPA, a PostgreSQL driver and the Flyway dependencies, against an empty database (0:26 to 0:51)
  - A first migration script for an entity's table, saved under src/main/resources/db/migration (0:51 to 2:18)
  - Starting the application, which applies the pending migration, and the flyway_schema_history table that records each script's version, description and checksum (2:18 to 3:05)
  - "Why an applied migration must not be edited: Flyway compares the checksum and throws an exception on a mismatch (3:05 to 3:20)"
  - Changing the entities and generating a new migration for the change instead of editing the first one (3:20 to the end)
gaps:
  - "o1: the V<version>__<description>.sql naming rule is not spelled out in the captions read"
  - "o2: what Flyway does with an already applied migration is shown through the history table; a new migration on restart is implied rather than run step by step in the captions read"
  - "o3: setting spring.jpa.hibernate.ddl-auto to validate or none once Flyway owns the schema is not mentioned in the captions read"
cautions:
  - First-party IDE vendor channel (IntelliJ IDEA by JetBrains), presented by Siva Katamreddy, published 2025-03-27 (the Spring Boot 3 era)
  - "It generates the migration scripts with an IntelliJ IDEA feature from the JPA entities; the page writes the SQL by hand, and the generator is not needed"
  - It uses PostgreSQL; the course uses an embedded H2 database
  - "In Spring Boot 4 the Flyway auto-configuration needs the spring-boot-starter-flyway starter; this Spring Boot 3-era video adds only the Flyway dependencies"
  - Fit was judged from the description and the English captions up to 5:42; the video has no chapter markers and was not watched end to end
alternates: []
rejected:
  - title: "Spring Boot 4: Why Flyway Silently Never Runs (Dan Vega)"
    url: https://www.youtube.com/watch?v=G4oiGPFD5iU
    reason: "Workbook candidate. A 0:49 Short on one Spring Boot 4 fact, that the Flyway dependency alone no longer runs migrations and spring-boot-starter-flyway is needed; it covers none of the three objectives, so it is a poor fit"
---

# Video: Working with Flyway Migrations in a Spring Boot Application

IntelliJ IDEA, a JetBrains IDE, 7:45 (465 s), https://www.youtube.com/watch?v=AMopB9C2bH8.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and English captions:

- A Spring Boot application with Spring Data JPA, a PostgreSQL driver and the Flyway dependencies, against an empty database (0:26 to 0:51).
- A first migration script for an entity's table, saved under `src/main/resources/db/migration` (0:51 to 2:18).
- Starting the application, which applies the pending migration, and the `flyway_schema_history` table that records each script's version, description and checksum (2:18 to 3:05).
- Why an applied migration must not be edited: Flyway compares the checksum and throws an exception on a mismatch (3:05 to 3:20).
- Changing the entities and generating a new migration for the change instead of editing the first one (3:20 to the end).

It matches parts of objectives o1, o2 and o3.

## Gaps against the objectives

- o1: the `V<version>__<description>.sql` naming rule is not spelled out.
- o2: a new migration being applied on restart is implied rather than shown step by step.
- o3: `spring.jpa.hibernate.ddl-auto` is not mentioned.

## Alternates

None recorded.

## Rejected

- Dan Vega, "Spring Boot 4: Why Flyway Silently Never Runs", https://www.youtube.com/watch?v=G4oiGPFD5iU: the workbook candidate. A 0:49 Short on one Spring Boot 4 fact, that the Flyway dependency alone no longer runs migrations and `spring-boot-starter-flyway` is needed. It covers none of the three objectives, so it is a poor fit.
