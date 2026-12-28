# Entities and IDs

## Objectives

- Map a class to a table with @Entity, @Table, @Id, @GeneratedValue and @Column, with the no-argument constructor Jakarta Persistence requires
- Choose an ID generation strategy and predict the ID before and after save
- Explain how Spring Data decides whether save inserts or updates an entity and why equals and hashCode based on a generated ID need care

## Teaching

Each annotation maps one part of the class:

| Annotation | What it does |
| --- | --- |
| `@Entity` | Marks a persistent class. |
| `@Table(name = "table")` | Names the table when the default does not fit. |
| `@Id` | Marks the primary key, as in your SQL course `CREATE TABLE`. |
| `@GeneratedValue` | Lets the database or provider assign the id. |
| `@Column(options)` | Renames a column or adds constraints, such as `nullable = false`. |

JPA also needs a no-argument constructor, `public` or `protected`, so it can create instances when loading rows. A mapped workshop:

```
@Entity
@Table(name = "workshops")
class Workshop {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 80)
  private String title;

  protected Workshop() { }
}
```

`save` first asks whether the entity is new. For an entity without a version field, a `null` id (or a primitive `0`) counts as new. Otherwise it is treated as an existing row:

| State before save | What save calls | SQL that follows |
| --- | --- | --- |
| Id is `null` | `persist`, JPA's call for a new entity | An insert; the database or provider assigns the id. |
| Id of an existing row, a field changed | `merge`, JPA's call that copies your object onto the stored row | An update. |
| Id of an existing row, nothing changed | `merge` | A select, and no write. |

How the id is generated is a separate choice:

| Strategy | How the id is assigned |
| --- | --- |
| `IDENTITY` | The database assigns it when the row is inserted. |
| `SEQUENCE` | Hibernate reads a database sequence first, which lets it batch inserts. |
| `AUTO` | Hibernate chooses a strategy for the database. |

Always use the entity that `save` returns: it carries the generated id.

A generated id is `null` until `save` runs, so an `equals` and `hashCode` built on it change at that moment. That breaks hash-based collections:

```
Set<Booking> set = new HashSet<>();
Booking b = new Booking("ana@example.com");
set.add(b);               // id is null: hashed as null
b = repository.save(b);   // the insert sets the id
set.contains(b);          // false: the hash changed
```

The set stored the entity in the bucket for its old hash, so the lookup after saving looks in a different bucket and misses it. Base `equals` and `hashCode` on a stable business key: a field that is unique, set before saving and never changed afterwards. Here each person has one booking, so the email is that key. (Some projects instead keep the id in `equals` and return a constant from `hashCode`; this task uses the business key.)

## Recap

- `@Entity`, `@Id` and a no-argument constructor make a class persistent; `@Table` and `@Column` rename things or add constraints.
- `save` inserts a new entity and merges an existing one, based on whether the entity counts as new.
- A generated id is `null` before saving, so `equals` and `hashCode` built on it change when `save` runs; use a stable field, and always use the entity `save` returns.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top of the class down. The first TODO has two parts, being an entity and naming its table. For the last one, JPA creates objects when loading rows, before it sets any field: what must exist for that?

Find the row of the table that matches the state in the question. Which id value makes save think the entity is not new?

Read both methods and ask which field changes when save runs. The other field is set before saving and does not change afterwards.

Quick reference Close Cheat sheet Mapping annotations and save behaviour from this topic, with generic examples Command or syntaxWhat it doesExample `@Entity`Marks a persistent classOn `class Team` `@Table(name = "table")`Names the table when the default does not fit`@Table(name = "teams")` `@Id`Marks the primary key`@Id private Long id;` `@GeneratedValue(strategy = S)`Lets the database or provider assign the id`GenerationType.IDENTITY` `@Column(options)`Adds constraints to a column`@Column(nullable = false, length = 80)` No-argument constructorLets JPA create instances when it loads rows; `public` or `protected``protected Team() { }` `save`Inserts when the entity is new, otherwise merges; use the returned entity`team = repository.save(team);` `Persistable<ID>`Lets an entity with a client-assigned id tell `save` whether it is new`boolean isNew()` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Data JPA: Persisting entities
- Jakarta Persistence 3.2
- Hibernate ORM 7.4: Introduction
- Hibernate ORM 7.4: User guide

## Static interaction alternatives

### predict

Question: a Workshop entity has a Long id with IDENTITY generation. Code creates new Workshop("Intro"), prints getId(), calls repository.save(w), and prints getId() again. What do the two lines show? Options: 0 then a generated number; a number both times; null both times; null then a generated number. Answer: null, then a generated number. A new entity has no id until the insert runs and returns one.

### explore

Practice editor. Starter, Booking.java: a TODO above the class to make it an entity mapped to the table bookings; the class Booking with a TODO for a generated Long id, a TODO above a private String email field for a required column, a TODO for the constructor JPA needs, and a constructor Booking(String email). Run checks the code against the four checklist items; it does not compile or run it.

### mcq

Question: a Booking with the id of an existing row (7) has a changed number of seats, and repository.save(booking) is called. What does Hibernate do? Options: inserts a second row; does nothing; treats it as existing and updates row 7; throws because the id is taken. Answer: it updates row 7. An existing id means the entity is not new, so save merges it and an update follows because a field changed.

### explore

Practice editor. Starter, Booking.java: a class with a Long id and a String email field, a protected no-argument constructor and a constructor taking the email; a TODO and an equals method that compares the id; a TODO and a hashCode method that hashes the id. Run checks the code against the two checklist items; it does not compile or run it.
