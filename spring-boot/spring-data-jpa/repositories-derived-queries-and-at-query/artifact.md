# Repositories, derived queries and @Query

## Objectives

- Declare a repository interface extending JpaRepository and use its inherited CRUD methods
- Write derived query methods such as findByTitleContainingIgnoreCase and predict the query a method name produces
- Write a JPQL @Query with a named parameter for a query a method name cannot express clearly

## Teaching

Extending `JpaRepository<Workshop, Long>` gives you these methods without writing them:

| Method | What it does |
| --- | --- |
| `save(entity)` | Inserts or updates one entity. |
| `findById(id)` | Finds one entity by its id. |
| `findAll()` | Returns every entity. |
| `deleteById(id)` | Deletes the entity with that id. |
| `count()` | Counts the entities. |

A derived query is built from the method name: `findBy`, a property of the entity, and keywords:

| Keyword | What it adds | Example |
| --- | --- | --- |
| `And`, `Or` | Combines two conditions. | `findByCityAndOpenTrue(String city)` |
| `Containing` | Matches part of a text. | `findByTitleContaining(String text)` |
| `IgnoreCase` | Ignores letter case. | `findByTitleIgnoreCase(String title)` |
| `GreaterThan`, `LessThan` | Compares a number. | `findByCapacityGreaterThan(int n)` |
| `OrderBy…Desc` | Sorts the result. | `findByCityOrderByTitleDesc(String city)` |

A property name that does not exist fails at startup, so typos surface early. The `Booking` in the task has the fields `id`, `email` and `note`.

When a name stops being readable, write the query yourself with `@Query`. JPQL talks about entity classes and fields, not tables and columns. `Workshop` has the fields `title`, `city`, `capacity` and a boolean `open`.

```
@Query("select w from Workshop w where w.city = :city and w.capacity >= :min")
List<Workshop> findLargeIn(
    @Param("city") String city,
    @Param("min") int min);
```

Like the `?` placeholders in your JDBC `PreparedStatement` from the SQL course, a named parameter keeps user text out of the query string, so it cannot inject SQL. Never build a query by joining user text.

Spring Data reads each derived name when it creates the repository, so a bad name stops the app at startup, not at the first call and not at compile time: the compiler sees only a method name.

| Part of the name | How Spring Data reads it | Example |
| --- | --- | --- |
| `findBy` | Starts a query. | `findBy…` |
| A property of the entity | Must be a field the entity has; otherwise startup fails. | `Title` for the field `title` |
| A keyword | Changes the condition on that property. | `GreaterThan`, `IgnoreCase` |

## Recap

- `JpaRepository` gives you the CRUD methods, and a method name can define a query.
- A derived name is a property of the entity plus keywords, and Spring Data checks it when the repository is created, so a typo stops startup.
- Use `@Query` with JPQL and named parameters when a name stops being readable.
- Never join user text into a query string; a bound parameter keeps it out of the query.

The Quick reference keeps this syntax handy.

## Cheat sheet

Add the extends clause first, then each finder on its own line. Which method does every JpaRepository already have for removing a row by its id?

Replace each blank with the part the TODO above it describes. List the two conditions in the ticket: which one's value comes from the caller?

Compare each name with the fields of Workshop. A name is a property plus a keyword that Spring Data knows; which part of each name does it not recognise?

Quick reference Close Cheat sheet Derived query keywords and @Query syntax from this topic, with generic examples Command or syntaxWhat it doesExample `interface X extends JpaRepository<T, ID>`Declares a repository with the inherited CRUD methods`interface TeamRepository extends JpaRepository<Team, Long>` `findByProperty`Builds a query from the method name; the property must exist on the entity`findByName(String name)` `And`, `Or`Combine conditions`findByCityAndOpenTrue(String city)` `Containing`, `IgnoreCase`Match part of a text; ignore letter case`findByNameContainingIgnoreCase(String s)` `GreaterThan`, `LessThan`Compare a number`findBySizeGreaterThan(int n)` `OrderByPropertyDesc`Sorts the result`findByCityOrderByNameDesc(String c)` `@Query("JPQL")`Writes the query yourself, in terms of entities and fields`@Query("select t from Team t where t.size > :n")` `:name` and `@Param("name")`A named parameter, bound separately from the query text`List<Team> big(@Param("n") int n);` The practice editors on this page check code against each task's checklist; they do not compile or run it, and queries are not executed.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Data JPA: Core concepts
- Spring Data JPA: Defining query methods
- Spring Data JPA: Query methods
- Spring Data Commons: Core concepts
- Hibernate ORM 7.4: Query language

## Static interaction alternatives

### predict

Question: a WorkshopRepository extends JpaRepository<Workshop, Long> and declares List<Workshop> findByTitleContainingIgnoreCase(String text) with no body. What happens at startup? Options: startup fails because the method has no body; it always returns an empty list until you add an @Query; Spring Data builds a query from the name, title contains text; it does a full-text search index lookup. Answer: Spring Data builds a query from the name. The method name is the query definition.

### explore

Practice editor. Starter, Bookings.java: a comment that Booking has id, email and note; a TODO above the interface BookingRepository to make it a repository for Booking; two TODOs inside it for a finder by email and a finder by note text ignoring case; and a class BookingCleanup with a BookingRepository field set by its constructor and a method cancel(long id) with a TODO to delete the booking with that id. Run checks the code against the four checklist items; it does not compile or run it.

### explore

Practice editor. Starter, WorkshopRepository.java: an interface WorkshopRepository extending JpaRepository<Workshop, Long>, a TODO above an @Query whose text is a blank, and a TODO above a method List<Workshop> findOpenIn whose parameter list is a blank. Run checks the code against the two checklist items; it does not compile or run it.

### explore

Practice editor. Starter, WorkshopRepository.java: an interface WorkshopRepository extending JpaRepository<Workshop, Long>, a comment that Workshop has title, city, capacity and open, a TODO above List<Workshop> findByTitel(String t) to make the name match a property, and a TODO above List<Workshop> findByCapacityLess(int n) to finish the name. Run checks the code against the two checklist items; it does not compile or run it.
