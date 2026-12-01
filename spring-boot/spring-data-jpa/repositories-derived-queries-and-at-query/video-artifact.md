---
title: "Ultimate Guide: Derived Queries with Spring Data JPA"
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=GVeY08vUiPE
runtimeMinutes: 10.22
embeddable: true
checkedAt: 2026-12-01
covers:
  - Derived queries, where Spring Data builds the query from the repository method's name (1:28 to 3:41)
  - Derived queries that traverse associations (3:41 to 5:51)
  - Ordering, limiting and paginating the result (5:51 to 8:35)
gaps:
  - "o1: declaring a repository that extends JpaRepository and using its inherited CRUD methods is not a chapter of its own"
  - "o3: a JPQL @Query with a named parameter is not covered"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2019-07-25 (the Spring Data 2 era); the course targets Spring Boot 4.1
  - Any entity code it shows predates the move to the jakarta.persistence package; the derived-query method-name rules work the same
  - Traversing associations, limits and pagination (3:41 to 8:35) go beyond this topic; pagination returns in the pagination and sorting topic
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Entities, repositories and derived queries with Hibernate 7 in Spring Boot 4 (Spring Universe)
    url: https://www.youtube.com/watch?v=CMZvBfrT7Og
    reason: "4:28, 2026. Spring Boot 4 and Hibernate 7: an entity, a Spring Data repository with saveAll, findAll and findById, and a derived findByName (o1, o2); a new channel with very few subscribers"
rejected: []
---

# Video: Ultimate Guide: Derived Queries with Spring Data JPA

Thorben Janssen, 10:13 (613 s), https://www.youtube.com/watch?v=GVeY08vUiPE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- Derived queries, where Spring Data builds the query from the repository method's name (1:28 to 3:41).
- Derived queries that traverse associations (3:41 to 5:51).
- Ordering, limiting and paginating the result (5:51 to 8:35).

The part that matches this topic runs from 1:28 to 3:41. It matches objective o2.

## Gaps against the objectives

- o1: extending `JpaRepository` and its inherited CRUD methods is not a chapter of its own.
- o3: a JPQL `@Query` is not covered.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2019-07-25 (the Spring Data 2 era); the course targets Spring Boot 4.1.
- Any entity code it shows predates the move to the jakarta.persistence package; the derived-query method-name rules work the same.
- Traversing associations, limits and pagination (3:41 to 8:35) go beyond this topic; pagination returns in the pagination and sorting topic.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Entities, repositories and derived queries with Hibernate 7 in Spring Boot 4", https://www.youtube.com/watch?v=CMZvBfrT7Og, 4:28 (268 s), 2026. Spring Boot 4 and Hibernate 7: an entity, a Spring Data repository with `saveAll`, `findAll` and `findById`, and a derived `findByName` (o1, o2); a new channel with very few subscribers.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
