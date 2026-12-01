---
title: Best Practices for Many-To-One and One-To-Many Association Mappings
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=tciSOIQngig
runtimeMinutes: 9.57
embeddable: true
checkedAt: 2026-12-01
covers:
  - Pitfalls of many-to-one and one-to-many mappings and the best practices that avoid them
  - Why to avoid CascadeType.REMOVE on to-many associations, and what to do instead
gaps:
  - "o1: orphanRemoval, and the effect of each cascade type when a parent is saved or a child is removed, are not named in its description; unconfirmed"
  - "o2: infinite recursion when serializing a bidirectional relationship, and returning DTOs to avoid it, are not covered"
  - "o3: why toString, equals and hashCode must not traverse lazy associations is not covered"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2017-11-27 (the Hibernate 5 era); the course targets Hibernate ORM 7.4 and Jakarta Persistence 3.2
  - The one-to-many and many-to-one topic uses the same video; here only its cascade advice applies
  - The video has no chapter markers, so no times are given here; fit was judged from the description only, and the video was not watched end to end and no transcript was read
alternates:
  - title: "JPA orphanRemoval vs CascadeType.REMOVE, Measured | Data with JPA & Hibernate Unit 11 (Learn Programming With Vivek)"
    url: https://www.youtube.com/watch?v=M2bioUK0RoM
    reason: "6:07, 2026. Cascade types and orphanRemoval run against H2, per its description (o1); a new channel with very few views, written as a dense narrated trace rather than a beginner explanation"
rejected: []
---

# Video: Best Practices for Many-To-One and One-To-Many Association Mappings

Thorben Janssen, 9:34 (574 s), https://www.youtube.com/watch?v=tciSOIQngig.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description:

- Pitfalls of many-to-one and one-to-many mappings and the best practices that avoid them.
- Why to avoid `CascadeType.REMOVE` on to-many associations, and what to do instead.

It matches part of objective o1.

## Gaps against the objectives

- o1: `orphanRemoval` and each cascade type's effect are unconfirmed.
- o2: serialization recursion and DTOs are not covered.
- o3: `toString`, `equals` and `hashCode` on lazy associations are not covered.

## Alternates

- Learn Programming With Vivek, "JPA orphanRemoval vs CascadeType.REMOVE, Measured | Data with JPA & Hibernate Unit 11", https://www.youtube.com/watch?v=M2bioUK0RoM, 6:07 (367 s), 2026. Cascade types and `orphanRemoval` run against H2, per its description (o1); a new channel with very few views, written as a dense narrated trace rather than a beginner explanation.

## Rejected

None. The workbook candidate is live, embeddable and within the 14-minute budget.
