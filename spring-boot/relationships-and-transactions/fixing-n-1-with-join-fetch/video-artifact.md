---
title: JOIN FETCH with Hibernate - The end of n+1 select issues
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=QAaTLLYdHJ0
runtimeMinutes: 6.52
embeddable: true
checkedAt: 2026-12-01
covers:
  - An N+1 select issue in the log, one extra query per author (0:30 to 1:56)
  - "Adding a JOIN FETCH clause to the JPQL query: the log then shows one query that joins both tables and selects the columns of both entities (1:56 to 2:51)"
  - That the result now has one row per author and book pair, and that Hibernate 4 and 5 needed DISTINCT to avoid duplicate authors, fixed in Hibernate 6 (2:51 to 3:41)
  - Estimating the result size before adding JOIN FETCH (3:41 to 4:13)
  - Several JOIN FETCH clauses, and modelling to-many associations as a Set to avoid a MultipleBagFetchException (4:13 to 5:16)
gaps:
  - "o1: the @EntityGraph alternative is not covered"
  - "o3: why JOIN FETCH on a collection does not combine safely with database pagination, and a separate batch query instead, are not covered"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2024-10-17; it mentions Hibernate 6, and the course targets Hibernate ORM 7.4
  - "The example is a many-to-many relationship between authors and books; the page uses a one-to-many relationship, and the JOIN FETCH fix is the same"
  - Multiple JOIN FETCH clauses and MultipleBagFetchException (4:13 to 5:16) go beyond this topic
  - The N+1 topic uses the same video for its first two minutes
  - Fit was judged from the chapter markers, the description and the auto-generated English captions up to 5:23; the video was not watched end to end
alternates:
  - title: Fix N+1 Select Issues with Hibernate’s EntityGraphs (Thorben Janssen)
    url: https://www.youtube.com/watch?v=7gm30iX3Nfw
    reason: "6:56, 2024. Fixing N+1 with an EntityGraph so that the entity and its relationships load in one query (the other half of o1); whether it uses Spring Data's @EntityGraph annotation is unconfirmed"
rejected: []
---

# Video: JOIN FETCH with Hibernate - The end of n+1 select issues

Thorben Janssen, 6:31 (391 s), https://www.youtube.com/watch?v=QAaTLLYdHJ0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers, description and English captions:

- An N+1 select issue in the log, one extra query per author (0:30 to 1:56).
- Adding a `JOIN FETCH` clause to the JPQL query. The log then shows one query that joins both tables and selects the columns of both entities (1:56 to 2:51).
- That the result now has one row per author and book pair, and that Hibernate 4 and 5 needed `DISTINCT` to avoid duplicate authors, fixed in Hibernate 6 (2:51 to 3:41).
- Estimating the result size before adding `JOIN FETCH` (3:41 to 4:13).
- Several `JOIN FETCH` clauses, and modelling to-many associations as a `Set` to avoid a `MultipleBagFetchException` (4:13 to 5:16).

It matches objective o2 and the `JOIN FETCH` half of o1.

## Gaps against the objectives

- o1: `@EntityGraph` is not covered.
- o3: pagination with a fetched collection is not covered.

## Alternates

- Thorben Janssen, "Fix N+1 Select Issues with Hibernate’s EntityGraphs", https://www.youtube.com/watch?v=7gm30iX3Nfw, 6:56 (416 s), 2024. Fixing N+1 with an EntityGraph, so that the entity and its relationships load in one query (the other half of o1). Whether it uses Spring Data's `@EntityGraph` annotation is unconfirmed.

## Rejected

None. The workbook candidate is live, embeddable and within the 14-minute budget.
