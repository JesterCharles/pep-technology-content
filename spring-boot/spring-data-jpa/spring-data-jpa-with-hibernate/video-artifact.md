---
title: JDBC vs JPA vs Hibernate vs Spring Data JPA in 9 minutes
channel: Java Master
url: https://www.youtube.com/watch?v=GX3D0OIFOhE
runtimeMinutes: 9.1
embeddable: true
checkedAt: 2026-12-01
covers:
  - The differences between JDBC, JPA, Hibernate and Spring Data JPA, and how each relates to connecting Java to a database
gaps:
  - "o1: how the repository interface, the persistence API and the provider divide the work is the video's subject, but how far it goes is unconfirmed"
  - "o2: configuring the Data JPA starter with an embedded H2 database, and the datasource Boot auto-configures when no URL is set, are not covered"
  - "o3: a side-by-side comparison of a repository call with hand-written JDBC code is unconfirmed"
cautions:
  - "Java Master, a third-party channel, published 2021-01-04; that is before Spring Boot 3 moved to the jakarta.persistence package, so any imports it shows may use javax.persistence, and the course targets Spring Boot 4.1 with Hibernate ORM 7.4"
  - The video has no chapter markers and a one-line description, so no times are given here
  - Fit was judged from the title and description only; the video was not watched end to end and no transcript was read
alternates:
  - title: "Hibernate or JPA: Which One is Right for You? (in28minutes)"
    url: https://www.youtube.com/watch?v=hM9wkQBFdDw
    reason: "6:14, 2023. Hibernate against JPA (part of o1), without Spring Data; screened by title and runtime only"
  - title: "Difference Between Hibernate and Spring Data JPA | Hibernate vs Spring Data JPA (Java Guides)"
    url: https://www.youtube.com/watch?v=4Py9RTVWyvE
    reason: "4:34, 2022. Hibernate against Spring Data JPA (part of o1); screened by title and runtime only"
rejected:
  - title: "Hibernate vs Spring Data vs jOOQ: Understanding Java Persistence | Thorben Janssen – The Marco Show (IntelliJ IDEA, a JetBrains IDE)"
    url: https://www.youtube.com/watch?v=t4h6l-HlMJ8
    reason: "Workbook candidate (segment 18:57 to 27:26). The whole interview is 1:30:10, which exceeds the 14-minute topic budget"
---

# Video: JDBC vs JPA vs Hibernate vs Spring Data JPA in 9 minutes

Java Master, 9:06 (546 s), https://www.youtube.com/watch?v=GX3D0OIFOhE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its title and description: the differences between JDBC, JPA, Hibernate and Spring Data JPA, and how each relates to connecting Java to a database.

It matches objective o1 in outline.

## Gaps against the objectives

- o1: how far it goes into the division of work is unconfirmed.
- o2: the Data JPA starter, embedded H2 and the auto-configured datasource are not covered.
- o3: a side-by-side comparison with hand-written JDBC code is unconfirmed.

## Alternates

- in28minutes, "Hibernate or JPA: Which One is Right for You?", https://www.youtube.com/watch?v=hM9wkQBFdDw, 6:14 (374 s), 2023. Hibernate against JPA (part of o1), without Spring Data; screened by title and runtime only.
- Java Guides, "Difference Between Hibernate and Spring Data JPA | Hibernate vs Spring Data JPA", https://www.youtube.com/watch?v=4Py9RTVWyvE, 4:34 (274 s), 2022. Hibernate against Spring Data JPA (part of o1); screened by title and runtime only.

## Rejected

- IntelliJ IDEA, a JetBrains IDE, "Hibernate vs Spring Data vs jOOQ: Understanding Java Persistence | Thorben Janssen – The Marco Show", https://www.youtube.com/watch?v=t4h6l-HlMJ8: the workbook candidate (segment 18:57 to 27:26). The whole interview is 1:30:10, which exceeds the 14-minute budget.
