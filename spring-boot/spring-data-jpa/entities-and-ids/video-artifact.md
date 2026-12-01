---
title: How to generate primary keys with JPA and Hibernate
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=qn9SbW44rQ8
runtimeMinutes: 9.12
embeddable: true
checkedAt: 2026-12-01
covers:
  - The primary key generation strategies JPA defines (0:59 to 1:27)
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
  - "Which generator Hibernate picks for GenerationType.AUTO has changed since Hibernate 5, so treat what the video says about AUTO as historical and follow the page, which uses IDENTITY"
  - Any imports it shows predate the move to the jakarta.persistence package
  - The TABLE strategy (6:10 to 7:48) is beyond this topic
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates: []
rejected: []
---

# Video: How to generate primary keys with JPA and Hibernate

Thorben Janssen, 9:07 (547 s), https://www.youtube.com/watch?v=qn9SbW44rQ8.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- The primary key generation strategies JPA defines (0:59 to 1:27).
- `GenerationType.AUTO` (1:27 to 2:20).
- `GenerationType.IDENTITY` (2:20 to 4:00).
- `GenerationType.SEQUENCE` (4:00 to 6:10).
- `GenerationType.TABLE` (6:10 to 7:48), and a summary (7:48 to the end).

The part that matches this topic runs from 0:59 to 6:10. It matches the strategy choice in objective o2.

## Gaps against the objectives

- o1: the other mapping annotations and the no-argument constructor are not covered.
- o2: the id before and after save is unconfirmed.
- o3: insert or update on save, and `equals` and `hashCode`, are not covered.

## Alternates

None recorded.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
