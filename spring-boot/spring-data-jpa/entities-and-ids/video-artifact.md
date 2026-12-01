---
title: How to generate primary keys with JPA and Hibernate
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=qn9SbW44rQ8
runtimeMinutes: 9.12
embeddable: true
checkedAt: 2026-12-01
covers:
  - The four primary key generation strategies JPA defined in 2017 (0:59 to 1:27)
  - "GenerationType.AUTO (1:27 to 2:20)"
  - "GenerationType.IDENTITY (2:20 to 4:00)"
  - "GenerationType.SEQUENCE (4:00 to 6:10)"
  - "GenerationType.TABLE (6:10 to 7:48), and a summary (7:48 to the end)"
gaps:
  - "o1: mapping a class with @Entity, @Table and @Column, and the required no-argument constructor, is not covered"
  - "o2: predicting the id before and after save is not named in its chapters; unconfirmed"
  - "o3: how Spring Data decides between insert and update on save, and equals and hashCode based on a generated id, are not covered"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2017-11-06 (the Hibernate 5 era); the course targets Hibernate ORM 7.4 and Jakarta Persistence 3.2
  - Since Hibernate 6, GenerationType.AUTO on a numeric id expects one sequence per entity (for example workshop_seq) instead of one shared hibernate_sequence, and implicit sequences now default to an allocation size of 50; treat what the video shows about AUTO's sequence as historical and follow the page, which uses IDENTITY
  - Any imports it shows predate the move to the jakarta.persistence package
  - The TABLE strategy (6:10 to 7:48) is beyond this topic
  - It predates GenerationType.UUID, added in Jakarta Persistence 3.1; Jakarta Persistence 3.2 defines TABLE, SEQUENCE, IDENTITY, UUID and AUTO
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates:
  - title: Entities, repositories and derived queries with Hibernate 7 in Spring Boot 4 (Spring Universe)
    url: https://www.youtube.com/watch?v=CMZvBfrT7Og
    reason: "4:28, 2026. Spring Boot 4 and Hibernate 7: it maps an entity with current versions (o1); whether it shows @Table, @Column and the no-argument constructor is unconfirmed; a new channel with very few subscribers"
rejected: []
---

# Video: How to generate primary keys with JPA and Hibernate

Thorben Janssen, 9:07 (547 s), https://www.youtube.com/watch?v=qn9SbW44rQ8.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- The four primary key generation strategies JPA defined in 2017 (0:59 to 1:27).
- `GenerationType.AUTO` (1:27 to 2:20).
- `GenerationType.IDENTITY` (2:20 to 4:00).
- `GenerationType.SEQUENCE` (4:00 to 6:10).
- `GenerationType.TABLE` (6:10 to 7:48), and a summary (7:48 to the end).

The part that matches this topic runs from 0:59 to 6:10. It matches the strategy choice in objective o2.

## Gaps against the objectives

- o1: the other mapping annotations and the no-argument constructor are not covered.
- o2: the id before and after save is unconfirmed.
- o3: insert or update on save, and `equals` and `hashCode`, are not covered.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2017-11-06 (the Hibernate 5 era); the course targets Hibernate ORM 7.4 and Jakarta Persistence 3.2.
- Since Hibernate 6, GenerationType.AUTO on a numeric id expects one sequence per entity (for example workshop_seq) instead of one shared hibernate_sequence, and implicit sequences now default to an allocation size of 50; treat what the video shows about AUTO's sequence as historical and follow the page, which uses IDENTITY.
- Any imports it shows predate the move to the jakarta.persistence package.
- The TABLE strategy (6:10 to 7:48) is beyond this topic.
- It predates GenerationType.UUID, added in Jakarta Persistence 3.1; Jakarta Persistence 3.2 defines TABLE, SEQUENCE, IDENTITY, UUID and AUTO.
- Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read.

## Alternates

- Spring Universe, "Entities, repositories and derived queries with Hibernate 7 in Spring Boot 4", https://www.youtube.com/watch?v=CMZvBfrT7Og, 4:28 (268 s), 2026. Spring Boot 4 and Hibernate 7: it maps an entity with current versions (o1); whether it shows `@Table`, `@Column` and the no-argument constructor is unconfirmed. A new channel with very few subscribers.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
