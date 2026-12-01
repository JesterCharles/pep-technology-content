---
title: Best Practices for Many-To-One and One-To-Many Association Mappings
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=tciSOIQngig
runtimeMinutes: 9.57
embeddable: true
checkedAt: 2026-12-01
covers:
  - Modelling many-to-one and one-to-many associations as entity attributes annotated with @ManyToOne or @OneToMany
  - Best practices that avoid the pitfalls of these mappings, including why to avoid CascadeType.REMOVE on to-many associations
gaps:
  - "o2: the owning side and which change Hibernate saves when only the inverse side is updated are not named in its description; unconfirmed"
  - "o3: helper methods that keep both sides of a bidirectional relationship in sync are not named in its description; unconfirmed"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2017-11-27 (the Hibernate 5 era); the course targets Hibernate ORM 7.4 and Jakarta Persistence 3.2
  - Any code it shows predates the move to the jakarta.persistence package; treat the concepts, not the imports, as current
  - The relationship pitfalls topic uses the same video for its cascade advice
  - The video has no chapter markers, so no times are given here; fit was judged from the description only, and the video was not watched end to end and no transcript was read
alternates: []
rejected: []
---

# Video: Best Practices for Many-To-One and One-To-Many Association Mappings

Thorben Janssen, 9:34 (574 s), https://www.youtube.com/watch?v=tciSOIQngig.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description:

- Modelling many-to-one and one-to-many associations as entity attributes annotated with `@ManyToOne` or `@OneToMany`.
- Best practices that avoid the pitfalls of these mappings, including why to avoid `CascadeType.REMOVE` on to-many associations.

It matches objective o1.

## Gaps against the objectives

- o2: the owning side is unconfirmed.
- o3: helper methods that keep both sides in sync are unconfirmed.

## Alternates

None recorded.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
