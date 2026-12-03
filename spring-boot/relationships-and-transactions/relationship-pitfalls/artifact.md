# Relationship pitfalls

## Objectives

- Predict the effect of cascade types and orphanRemoval when a parent is saved or deleted or a child is removed from a collection
- Avoid infinite recursion when serializing bidirectional relationships by returning DTOs
- Explain why toString, equals and hashCode must not traverse lazy associations

## Teaching

Cascade passes an operation from a parent to its children, and orphan removal reacts when a child leaves the collection:

| Setting | What it does |
| --- | --- |
| `cascade = CascadeType.PERSIST` | A new child is saved along with its parent. |
| `cascade = CascadeType.REMOVE` | Deleting the parent deletes its children. |
| `cascade = CascadeType.ALL` | Every operation passes down, including `PERSIST` and `REMOVE`. |
| `orphanRemoval = true` | A child removed from the collection is deleted. |

Use these only for children that truly belong to one parent, such as an order and its lines. Cascading `REMOVE` from a child to a shared parent, such as `Session` to `Workshop`, can delete far more than you meant.

Bidirectional entities point at each other: a workshop holds its sessions, and each session points back at its workshop. Serializing one directly loops: workshop, sessions, workshop, until a `StackOverflowError` or a JSON failure.

Return DTOs instead (plain records holding only the fields the response needs; DTOs and mapping covers them). A DTO has no field that points back, so the cycle never reaches JSON.

The same trap hides in `toString`, `equals` and `hashCode`. A lazy collection is one Hibernate loads only when it is first read, so a method that touches it runs SQL, and an entity that is detached (no longer tracked by Hibernate) can throw instead. What goes wrong for a `Workshop` that reads its sessions:

| Method | What goes wrong |
| --- | --- |
| `toString` | A log line runs SQL, or throws once the entity is detached; a logging line can load half the database. |
| `equals` | Each comparison may load the collection, and the answer changes as sessions are added. |
| `hashCode` | It changes when the sessions change, so a `HashSet` can lose the entity. |

Keep these methods to simple fields, and never include associations.

## Recap

- Cascade passes parent operations down to children; orphan removal deletes a child removed from the collection.
- Bidirectional entities loop when serialized directly, so return DTOs.
- `toString`, `equals` and `hashCode` must not traverse lazy associations.

The Quick reference keeps this syntax handy.

## Cheat sheet

Match each part of the goal to a row of the table. One setting is about saving a new child; the other is about a child leaving the list.

Read what the endpoint returns. Which choice removes the cycle instead of tolerating it or making it bigger?

The two TODOs sit above the `return` line. Which part of that line can trigger a query or a loop?

Quick reference Close Cheat sheet Relationship settings and entity-method rules from this topic, with generic examples Command or syntaxWhat it doesExample `cascade = CascadeType.PERSIST`Saves a new child along with its parent`@OneToMany(mappedBy = "team", cascade = CascadeType.PERSIST)` `cascade = CascadeType.REMOVE`Deleting the parent deletes its children; avoid it from a child to a shared parentA team's own notes, not its shared members `orphanRemoval = true`Deletes a child removed from the collection`team.getNotes().remove(note)` A response DTOA record with only the fields a response needs, and no field that points back`record TeamView(long id, String name) {}` `toString`, `equals`, `hashCode`Use simple fields only; never an associationLeave a `List` field out of the text The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Jakarta Persistence 3.2 specification
- Hibernate ORM 7.4: Introduction to Hibernate
- Hibernate ORM 7.4: User Guide

## Static interaction alternatives

### predict

Question: a Workshop has a @OneToMany list of Session with mappedBy = "workshop", cascade = CascadeType.ALL and orphanRemoval = true; Session.workshop holds the workshop_id foreign key. Inside a transaction, code runs workshop.getSessions().remove(session) and never calls delete. What happens to that session row? Options: nothing, because no delete was called; its workshop_id is set to NULL and the row stays; it is deleted, because orphanRemoval deletes a child removed from the collection; the whole workshop is deleted. Answer: it is deleted. Removing it from the collection makes it an orphan. With mappedBy the workshop_id is never set to NULL, and removing one child does not delete the parent.

### mcq

Question: which mapping on the @OneToMany list of sessions saves a new session with its workshop, with no separate save, and deletes a session removed from the list? Options: cascade = CascadeType.PERSIST only; orphanRemoval = true only; cascade = CascadeType.PERSIST and orphanRemoval = true; neither, the defaults already do both. Answer: PERSIST and orphanRemoval together. PERSIST alone leaves a removed session in the table, orphanRemoval alone does not save a new session with its workshop, and by default you save and delete the children yourself.

### mcq

Question: an API returns a Workshop entity directly. It works in a small test, but in production the endpoint fails while writing JSON with: Document nesting depth (501) exceeds the maximum allowed (500, ...); older Jackson versions threw StackOverflowError. What is the most direct fix? Options: raise the JSON nesting-depth limit; return a response DTO, so the cycle never reaches JSON; make every association EAGER before writing; remove @Id from the child. Answer: return a response DTO. A cycle exceeds any limit, EAGER leaves the cycle and loads more data, and an entity needs an id.

### explore

Practice editor. Starter, Workshop.java: an @Override public String toString() method whose return line joins the workshop's id, title and sessions into one string. Two TODOs above the return line ask to stop the log line from reading the sessions and to keep the id and title in the text. Run checks the code against the two checklist items; it does not compile or run it.
