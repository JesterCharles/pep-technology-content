---
title: Best Practices for Many-To-One and One-To-Many Association Mappings
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=tciSOIQngig
runtimeMinutes: 9.57
embeddable: true
checkedAt: 2026-12-01
covers:
  - Pitfalls of many-to-one and one-to-many mappings and the best practices that avoid them
  - "Cascade remove on to-many associations: its accompanying post, linked from the description, has the section 'Think twice before using CascadeType.Remove', so the video probably discusses it, but its description does not say so; unconfirmed"
gaps:
  - "o1: orphanRemoval and the effect of each cascade type are not named in its description; its accompanying post has a section on orphanRemoval for parent-child associations, so the video probably covers it, but this is unconfirmed"
  - "o2: infinite recursion when serializing a bidirectional relationship, and returning DTOs to avoid it, are not covered"
  - "o3: why toString, equals and hashCode must not traverse lazy associations is not covered"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2017-11-27 (the Hibernate 5 era); the course targets Hibernate ORM 7.4 and Jakarta Persistence 3.2
  - The one-to-many and many-to-one topic uses the same video; here only its cascade and orphanRemoval advice applies, if the video follows its accompanying post
  - Its description's line about avoiding CascadeType.REMOVE labels a link to a different video, not a summary of this one
  - Any code it shows predates the move to the jakarta.persistence package; treat the concepts, not the imports, as current
  - "The page's CascadeType.ALL includes REMOVE, with orphanRemoval, for sessions that belong to one workshop; that suits a small parent-child collection. The accompanying post's concern is large to-many collections, where Hibernate selects every child and deletes it one statement at a time, and it calls cascade remove most dangerous on many-to-many associations"
  - The video has no chapter markers, so no times are given here; fit was judged from the description only, and the video was not watched end to end and no transcript was read
alternates:
  - title: Why you should avoid CascadeType.REMOVE for to-many associations and what to do instead (Thorben Janssen)
    url: https://www.youtube.com/watch?v=GFy8dJNCRcY
    reason: "8:46, 2017. Screened 2026-12-01: live, public and embeddable; per its description, why REMOVE and ALL cause issues on to-many associations and should be used only for to-one relationships, and what to do instead (o1); the Hibernate 5 era, before jakarta.persistence; this is the author's advice, stricter than Jakarta Persistence, which allows cascade remove on one-to-many; the page's ALL with orphanRemoval on a small parent-child collection is fine (see the cautions)"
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
- Cascade remove on to-many associations: its accompanying post, linked from the description, has the section "Think twice before using CascadeType.Remove", so the video probably discusses it, but its description does not say so; unconfirmed.

It probably matches part of objective o1; this is unconfirmed. It stays the primary video because its accompanying post weighs cascade remove by collection size, as the page does; the dedicated alternate below advises against cascade remove on every to-many association, which is stricter than the page and the specification.

## Gaps against the objectives

- o1: `orphanRemoval` and each cascade type's effect are unconfirmed for the video; its accompanying post covers `orphanRemoval`.
- o2: serialization recursion and DTOs are not covered.
- o3: `toString`, `equals` and `hashCode` on lazy associations are not covered.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2017-11-27 (the Hibernate 5 era); the course targets Hibernate ORM 7.4 and Jakarta Persistence 3.2.
- The one-to-many and many-to-one topic uses the same video; here only its cascade and orphanRemoval advice applies, if the video follows its accompanying post.
- Its description's line about avoiding CascadeType.REMOVE labels a link to a different video, not a summary of this one.
- Any code it shows predates the move to the jakarta.persistence package; treat the concepts, not the imports, as current.
- The page's CascadeType.ALL includes REMOVE, with orphanRemoval, for sessions that belong to one workshop; that suits a small parent-child collection. The accompanying post's concern is large to-many collections, where Hibernate selects every child and deletes it one statement at a time, and it calls cascade remove most dangerous on many-to-many associations.
- The video has no chapter markers, so no times are given here; fit was judged from the description only, and the video was not watched end to end and no transcript was read.

## Alternates

- Thorben Janssen, "Why you should avoid CascadeType.REMOVE for to-many associations and what to do instead", https://www.youtube.com/watch?v=GFy8dJNCRcY, 8:46 (526 s), 2017. Screened 2026-12-01: live, public and embeddable. Per its description, why `REMOVE` and `ALL` cause issues on to-many associations and should be used only for to-one relationships, and what to do instead (o1); the Hibernate 5 era, before `jakarta.persistence`; this is the author's advice, stricter than Jakarta Persistence, which allows cascade remove on one-to-many; the page's ALL with orphanRemoval on a small parent-child collection is fine (see the cautions).
- Learn Programming With Vivek, "JPA orphanRemoval vs CascadeType.REMOVE, Measured | Data with JPA & Hibernate Unit 11", https://www.youtube.com/watch?v=M2bioUK0RoM, 6:07 (367 s), 2026. Cascade types and `orphanRemoval` run against H2, per its description (o1); a new channel with very few views, written as a dense narrated trace rather than a beginner explanation.

## Rejected

None. The workbook candidate is live, embeddable and within the 14-minute budget.
