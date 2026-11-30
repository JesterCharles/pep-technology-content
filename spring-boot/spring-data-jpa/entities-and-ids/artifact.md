# Entities and IDs

## Objectives

- Map a class to a table with @Entity, @Table, @Id, @GeneratedValue and @Column, with the no-argument constructor Jakarta Persistence requires
- Choose an ID generation strategy and predict the ID before and after save
- Explain how Spring Data decides whether save inserts or updates an entity and why equals and hashCode based on a generated ID need care

## Teaching

Entities are new here, so guess.

An entity uses a database-generated id:

```
@Entity
class Workshop {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private String title;
  protected Workshop() { }
  Workshop(String title) { this.title = title; }
}

Workshop w = new Workshop("Intro");
System.out.println(w.getId());
w = repository.save(w);
System.out.println(w.getId());
```

`@Entity` marks a persistent class. `@Id` marks the primary key, as in your SQL course `CREATE TABLE`. `@GeneratedValue` lets the database or provider assign it. `@Table` and `@Column` rename things or add constraints when defaults do not fit.

JPA needs a no-argument constructor (public or protected) so that it can create instances when loading rows.

```
@Entity
@Table(name = "workshops")
class Workshop {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  protected Workshop() { }

  @Column(nullable = false, length = 80)
  private String title;
}
```

`save` asks whether the entity is new. For an entity without a version field, a `null` id (or a primitive `0`) counts as new, so it calls `persist` (JPA's call for a new entity) and an insert follows. Otherwise it calls `merge` (JPA's call that copies your object onto the stored row), and an update follows if something changed.

`IDENTITY`: the database assigns the id on insert; `SEQUENCE`: Hibernate reads a sequence first; `AUTO`: Hibernate chooses.

A generated id is `null` until saved, so `equals` and `hashCode` based on the id change after saving and break a `HashSet`. Base them on a stable business key, or on the id with a constant `hashCode`.

An entity overrides `equals` and `hashCode` using only `id`. Code adds a new, unsaved entity to a `HashSet`, saves it, then asks `set.contains(entity)`.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `@Entity`, `@Id` and a no-argument constructor make a class persistent.
- `save` inserts a new entity and merges an existing one, based on `isNew`.
- A generated id is `null` before saving, so be careful with `equals` and `hashCode`.

## Cheat sheet

Where to act: Work from the top of the class down.

Next step: The first TODO has two parts, being an entity and naming its table; each later TODO needs one annotation or one member.

Another hint Hint 2 of 2 for Activity 2

Where to act: Look at the last TODO.

Next step: JPA creates objects when loading rows, before it sets fields. What must exist for that?

Printed alternative: Add the entity and table annotations, a generated Long id, a non-null column for email, and a no-argument constructor. Starter file: `Booking.java`.

Where to act: Change one control at a time.

Next step: Which id value makes `save` think the entity is not new?

Printed alternative: Null id: insert. Existing id with changed title: update. Existing id with no change: a select, and no write.

- `IDENTITY`, `SEQUENCE` and `AUTO` are the common strategies.
- Always use the entity `save` returns.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html
- https://jakarta.ee/specifications/persistence/3.2/
- https://docs.hibernate.org/orm/7.4/introduction/html_single/
- https://docs.hibernate.org/orm/7.4/userguide/html_single/

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** The type is `Long`, a reference, so unset is `null`. A primitive `long` would be 0.
- **B. Not this one:** `new` runs your constructor. Nothing assigns an id there.
- **C. Not this one:** `save` returns the saved entity, with its id set.
- **D. Correct answer:** Right. A new entity has no id until the insert runs and returns one.

### terminal

**Printed alternative:** Add the entity and table annotations, a generated Long id, a non-null column for email, and a no-argument constructor. Starter file: `Booking.java`.

### explore

**Printed alternative:** Null id: insert. Existing id with changed title: update. Existing id with no change: a select, and no write.

### drag

**Strategy and save, row by row**

- **Strategy for an auto-increment column: `IDENTITY`.** The database assigns the id during the insert. `SEQUENCE` asks a sequence before the insert, and `AUTO` lets the provider choose.
- **How save chooses: by asking whether the entity is new.** A null id means new, so `persist` and an insert follow; otherwise `merge`, and an update if something changed.

### mcq

**Why each option is right or wrong**

- **A. Correct answer:** Right. The entity sits in the bucket for its old hash, so the lookup misses it.
- **B. Not this one:** A hash set first looks in the bucket for the current hash, which has changed.
- **C. Not this one:** Saving works. The problem appears later, in the hash lookup.
- **D. Not this one:** JPA does not rearrange your Java collections this way.
