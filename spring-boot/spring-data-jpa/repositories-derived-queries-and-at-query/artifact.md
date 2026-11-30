# Repositories, derived queries and @Query

## Objectives

- Declare a repository interface extending JpaRepository and use its inherited CRUD methods
- Write derived query methods such as findByTitleContainingIgnoreCase and predict the query a method name produces
- Write a JPQL @Query with a named parameter for a query a method name cannot express clearly

## Teaching

Derived queries are new here, so guess; the next activity explains.

You declare this method and write no implementation:

```
interface WorkshopRepository extends JpaRepository<Workshop, Long> {
  List<Workshop> findByTitleContainingIgnoreCase(String text);
}
```

Extending `JpaRepository<Workshop, Long>` gives `save`, `findById`, `findAll`, `deleteById`, `count` and more.

A derived query is built from the method name: `findBy` plus property expressions and keywords such as `And`, `Or`, `Containing`, `IgnoreCase`, `GreaterThan` and `OrderBy...Desc`.

```
List<Workshop> findByCapacityGreaterThan(int n);
List<Workshop> findByCityAndOpenTrue(String city);
List<Workshop> findByCityOrderByTitleDesc(String city);
```

A property name that does not exist fails at startup, so typos surface early.

When a name stops being readable, write JPQL with `@Query`. JPQL talks about entity classes and fields, not tables and columns.

Workshop has the fields title, city, capacity and a boolean open.

```
@Query("select w from Workshop w where w.city = :city and w.capacity >= :min")
List<Workshop> findLargeIn(@Param("city") String city, @Param("min") int min);
```

Like the `?` placeholders in your JDBC `PreparedStatement` from the SQL course, a named parameter keeps user text out of the query string, so it cannot inject SQL. Never build a query by joining user text.

A teammate writes `findByTitel(String t)`. The entity field is `title`.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `JpaRepository` gives CRUD; a method name can define a query.
- Use `@Query` with JPQL and named parameters when a name stops being readable.
- Never concatenate user text into a query.

## Cheat sheet

Where to act: Add the `extends` clause first, then each method on its own line.

Next step: Which method does every `JpaRepository` already have for removing a row by its id?

Printed alternative: Declare the interface as a JpaRepository, add the two derived query methods, and delete by id in cancel with an inherited method. Starter file: `Bookings.java`.

Where to act: Replace the `___` in the annotation.

Next step: List the two conditions in the ticket; which one's value comes from the caller?

Printed alternative: Write a JPQL query that selects open workshops in a city by the named parameter :city, and bind it. Starter file: `WorkshopRepository.java`.

- Keywords: `And`, `Or`, `Containing`, `IgnoreCase`, `GreaterThan`, `OrderBy`.
- JPQL uses entity names, not table names.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-data/jpa/reference/repositories/core-concepts.html
- https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html
- https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
- https://docs.spring.io/spring-data/commons/reference/repositories/core-concepts.html
- https://docs.hibernate.org/orm/7.4/querylanguage/html_single/

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** Repository interfaces have no bodies. Spring Data supplies the implementation.
- **B. Not this one:** `@Query` is optional. The name alone is enough here.
- **C. Correct answer:** Right. The method name is the query definition.
- **D. Not this one:** It builds an ordinary query with a case-insensitive `like`.

### terminal

**Printed alternative:** Declare the interface as a JpaRepository, add the two derived query methods, and delete by id in cancel with an inherited method. Starter file: `Bookings.java`.

### terminal

**Printed alternative:** Write a JPQL query that selects open workshops in a city by the named parameter :city, and bind it. Starter file: `WorkshopRepository.java`.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** A method name is just a name to the compiler.
- **B. Correct answer:** Right. Derived queries are validated while the repository is created.
- **C. Not this one:** Derived queries are created eagerly, so it fails earlier.
- **D. Not this one:** An unknown property is an error, not an empty result.
