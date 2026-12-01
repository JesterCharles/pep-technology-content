---
title: "Spring & Spring Data JPA: Managing Transactions"
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=SUQxXg229Xg
runtimeMinutes: 10.55
embeddable: true
checkedAt: 2026-12-01
covers:
  - What a database transaction guarantees (ACID, all or nothing) and how JDBC starts, commits and rolls back one on a Connection (1:21 to 4:31)
  - "Spring Boot needs only @Transactional; Spring wraps the service in a proxy that starts the transaction before the annotated method, commits it when the method returns normally, and rolls it back when the method throws a RuntimeException or Error (4:31 to 5:51)"
  - "The propagation attribute and its seven values, with REQUIRED as the default (6:05 to 7:27)"
  - "readOnly = true for read paths: since Spring 5.1 it sets Hibernate's read-only hint and skips dirty checks on loaded entities (7:27 to 7:53)"
  - "rollbackFor and noRollbackFor to change which exceptions roll back (7:53 to 8:34)"
gaps:
  - "o1: the transaction boundary is explained, but no service method with several repository writes is shown rolling back together"
  - "o2: it says the proxy rolls back for a RuntimeException or Error but does not say in so many words that a checked exception commits; self-invocation through this, which skips the proxy, is not covered"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2020-06-11 (the Spring Framework 5 era); the course targets Spring Boot 4.1 and Spring Framework 7
  - The seven propagation values (6:05 to 7:27) and its advice to prefer DTO projections for reads are beyond this topic; the page uses only the default propagation
  - It also mentions distributed transactions and @EnableTransactionManagement for Spring without Boot; neither is needed in this course
  - Fit was judged from the chapter markers, the description and the creator-uploaded English transcript; the video was not watched end to end; the times given come from the transcript, not the chapter markers
alternates:
  - title: "Why @Transactional Doesn't Work in Spring Boot: Proxy Bypass, Private Methods & Checked Exceptions (The Java Loom)"
    url: https://www.youtube.com/watch?v=lVxPDRkveHY
    reason: "6:07, 2026. Its title names the self-invocation and checked-exception cases that this video leaves out (o2); a new, little-known channel, screened by title and runtime only"
rejected:
  - title: "[QUESTION] Why doesn't @Transactional work when called within the same class? (Laur Spilca)"
    url: https://www.youtube.com/watch?v=gDpmbUoEpPQ
    reason: "15:35 exceeds the 13-minute topic budget"
---

# Video: Spring & Spring Data JPA: Managing Transactions

Thorben Janssen, 10:33 (633 s), https://www.youtube.com/watch?v=SUQxXg229Xg.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers (3:34 Database Transactions, 4:36 Transaction Management, 6:16 Propagation, 8:34 Summary), description and English transcript; the finer times below come from the transcript:

- What a database transaction guarantees (ACID, all or nothing) and how JDBC starts, commits and rolls back a transaction on a `Connection` (1:21 to 4:31).
- In Spring Boot, `@Transactional` is all you add. Spring wraps the service in a proxy that starts the transaction before the annotated method, commits it when the method returns normally, and rolls it back when the method throws a `RuntimeException` or `Error` (4:31 to 5:51).
- The `propagation` attribute and its seven values, with `REQUIRED` as the default (6:05 to 7:27).
- `readOnly = true` for read paths, which skips Hibernate's dirty checks on loaded entities (7:27 to 7:53).
- `rollbackFor` and `noRollbackFor` to change which exceptions roll back (7:53 to 8:34).

The part that matches this topic runs from 4:31 to 8:34. It matches objective o3 and parts of o1 and o2.

## Gaps against the objectives

- o1: no service method with several repository writes is shown rolling back together.
- o2: that a checked exception commits by default is only implied, and self-invocation through `this` is not covered.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2020-06-11 (the Spring Framework 5 era); the course targets Spring Boot 4.1 and Spring Framework 7.
- The seven propagation values (6:05 to 7:27) and its advice to prefer DTO projections for reads are beyond this topic; the page uses only the default propagation.
- It also mentions distributed transactions and @EnableTransactionManagement for Spring without Boot; neither is needed in this course.
- Fit was judged from the chapter markers, the description and the creator-uploaded English transcript; the video was not watched end to end; the times given come from the transcript, not the chapter markers.

## Alternates

- The Java Loom, "Why @Transactional Doesn't Work in Spring Boot: Proxy Bypass, Private Methods & Checked Exceptions", https://www.youtube.com/watch?v=lVxPDRkveHY, 6:07 (367 s), 2026. Its title names the self-invocation and checked-exception cases that this video leaves out (o2); a new, little-known channel, screened by title and runtime only.

## Rejected

- Laur Spilca, "[QUESTION] Why doesn't @Transactional work when called within the same class?", https://www.youtube.com/watch?v=gDpmbUoEpPQ: 15:35 exceeds the 13-minute budget.
