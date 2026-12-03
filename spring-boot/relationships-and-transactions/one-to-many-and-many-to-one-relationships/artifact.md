# One-to-many and many-to-one relationships

## Objectives

- Map a bidirectional one-to-many and many-to-one relationship with @OneToMany(mappedBy) and @ManyToOne
- Identify the owning side as the side that holds the foreign key, and predict which change Hibernate saves when only the inverse side is updated
- Keep both sides of a bidirectional relationship in sync with helper methods

## Teaching

A relationship is one foreign key, mapped from two Java sides. The side that holds the foreign key is the owning side, and Hibernate writes the column from it alone. The other side is the inverse side.

| Annotation | What it does |
| --- | --- |
| `@ManyToOne` | Marks the many side, which holds the foreign key. This is the owning side. |
| `@JoinColumn(name = "column")` | Names the foreign key column the owning side writes. |
| `@OneToMany(mappedBy = "field")` | Marks the inverse side. `mappedBy` names the field on the other class that owns the link. |

An order and its lines:

```
// in OrderLine
@ManyToOne
@JoinColumn(name = "order_id")
private Order order;

// in Order
@OneToMany(mappedBy = "order")
private List<OrderLine> lines = new ArrayList<>();
```

A `@OneToMany` on its own, with no `mappedBy`, is mapped through a separate join table.

Java objects do not update each other. After `w.getSessions().add(s)`, `s.getWorkshop()` is still `null`, and code that reads either side in the same transaction can see stale data. What each call changes:

| The code calls | Saved in `workshop_id` | The Java sides |
| --- | --- | --- |
| Only `w.getSessions().add(s)` | `NULL` | The collection has `s`; `s.getWorkshop()` is `null`. |
| Only `s.setWorkshop(w)` | `1` | `s.getWorkshop()` is `w`; a collection already loaded on `w` is stale. |
| Both calls | `1` | Both sides agree. |

A helper on the parent keeps both sides right in one place, as on `Order`:

```
void addLine(OrderLine line) { lines.add(line); line.setOrder(this); }
```

A `@OneToMany` with no `mappedBy` is not the other end of the `@ManyToOne` on the other class. Hibernate maps them as two separate relationships:

| The collection is mapped | What Hibernate creates |
| --- | --- |
| With `mappedBy` | One relationship and one foreign key, on the many side. |
| Without `mappedBy` | A second relationship, saved through its own join table. |

The code still compiles and may start, which is why the mistake is easy to miss in review.

## Recap

- The owning side holds the foreign key, and it is the side Hibernate writes.
- `mappedBy` marks the inverse side and names the owning field; without it, the collection gets a join table of its own.
- A helper method on the parent keeps both Java sides in sync, so no caller can forget one.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top, with the order and its lines beside you. Which class holds the foreign key, and what does the other class need to name so Hibernate knows they are one relationship?

Each TODO is one of the two calls in the table. Which call writes the foreign key, and which keeps the Java collection right?

Compare the two classes with the mapping from Activity 2. What does the collection need to name so Hibernate reads it as the other end of `Member.team`, and which two calls does the helper make?

Quick reference Close Cheat sheet Relationship annotations and the sync helper from this topic, with generic examples Command or syntaxWhat it doesExample `@ManyToOne`Marks the owning side, which holds the foreign keyOn `OrderLine.order` `@JoinColumn(name = "column")`Names the foreign key column the owning side writes`@JoinColumn(name = "order_id")` `@OneToMany(mappedBy = "field")`Marks the inverse side and names the owning field`@OneToMany(mappedBy = "order")` Owning sideThe side Hibernate writes the foreign key fromThe `@ManyToOne` field Sync helperA method on the parent that changes both Java sides in one placeAn `addLine` method on `Order` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Jakarta Persistence 3.2 specification
- Hibernate ORM 7.4: Introduction to Hibernate
- Hibernate ORM 7.4: User Guide

## Static interaction alternatives

### predict

Question: a Workshop has many Sessions, mapped on both sides, and the sessions table holds a workshop_id foreign key. Inside a transaction, code loads workshop 1, creates a Session, calls w.getSessions().add(s) only, and saves the session. What lands in workshop_id? Options: 1; NULL; the insert fails; Hibernate sets both sides at commit. Answer: NULL. Hibernate writes the foreign key from the owning side, the Session.workshop field, which was never set.

### explore

Practice editor. Starter, Session.java and Workshop.java shown together: an @Entity class Session with a generated id, a TODO above the workshop field, and the field private Workshop workshop; then an @Entity class Workshop with a generated id, a TODO above the sessions field, and the field private List sessions initialised to a new ArrayList. Run checks the code against the two checklist items; it does not compile or run it.

### explore

Practice editor. Starter, Workshop.java: a class Workshop with a sessions list, a comment that Session has setWorkshop(Workshop), and an empty method void addSession(Session s) with two TODOs inside it: one to add the session to the workshop's sessions, one to point the session back at this workshop. Check runs the code against the two checklist items; it does not compile or run it.

### explore

Practice editor. Starter, Member.java and Team.java shown together: an @Entity class Member with a generated id, a @ManyToOne @JoinColumn(name = "team_id") field private Team team, and a setTeam method; then an @Entity class Team with a generated id, a TODO above a bare @OneToMany on private List members, and a TODO to write an addMember(Member m) helper. Run checks the code against the two checklist items; it does not compile or run it.
