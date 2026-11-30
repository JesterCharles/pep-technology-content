# Spring Data JPA with Hibernate

## Objectives

- Explain how Spring Data JPA, Jakarta Persistence and Hibernate divide the work between repository interfaces, the persistence API and the provider that issues SQL
- Configure a Boot project with the Data JPA starter and an embedded H2 database, and predict the datasource Boot auto-configures when no URL is set
- Compare a repository call with the equivalent hand-written JDBC code from the SQL course

## Teaching

Spring Data is new here, so guess; the next activity explains.

In the SQL course you wrote JDBC by hand: get a connection, prepare a statement, loop over a `ResultSet`, close everything. Now look at this:

```
interface WorkshopRepository extends JpaRepository<Workshop, Long> { }

List<Workshop> all = repository.findAll();
```

Jakarta Persistence (JPA) is the specification: `@Entity`, `EntityManager` and JPQL. Hibernate is the provider that implements it and issues SQL. Spring Data JPA sits on top and generates repository implementations from your interfaces.

A repository call passes through three layers to the databaseYour code calls a Spring Data repository, which uses the Jakarta Persistence API, implemented by Hibernate, which sends SQL over JDBC to the database. Your service calls repository Spring Data JPA Jakarta Persistence API Hibernate issues SQL Database

Hibernate is the layer that actually writes the SQL.

Add `spring-boot-starter-data-jpa` and the `com.h2database:h2` runtime dependency. With an embedded database on the classpath and no `spring.datasource.url` set, Boot auto-configures an in-memory database with a generated unique name.

```
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

With no migration tool such as Flyway, Hibernate's `ddl-auto` setting (whether it builds tables from your entity classes) defaults to `create-drop` for an embedded database, so the schema is built from entities at startup and dropped at shutdown.

Compare two ways of counting workshops. From your SQL course JDBC work:

```
try (Connection c = dataSource.getConnection();
     PreparedStatement ps = c.prepareStatement("select count(*) from workshops");
     ResultSet rs = ps.executeQuery()) {
  rs.next();
  long n = rs.getLong(1);
}
```

With the repository:

```
long n = repository.count();
```

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- Spring Data generates repositories; JPA is the standard; Hibernate issues the SQL.
- With the starter and H2 and no URL, Boot configures an embedded database.
- The SQL is still there, and you will read it in a later topic.

## Cheat sheet

A restaurant guest orders from a waiter. The menu is the agreed standard, the kitchen does the real work, and the waiter handles the routine trip so the guest does not visit the kitchen.

The specification is the menu, Hibernate the kitchen, and Spring Data the waiter.

Where to act: Use the layers in the diagram.

Next step: Look for a named Java type or annotation: which layer defines names that every provider must support?

Where to act: Read the simulated output after each change.

Next step: Turn on one switch at a time from all-off and note which change makes the startup error go away.

Printed alternative: Starter and H2 with no URL: embedded in-memory H2 with a unique generated name. No starter: no repository support. No H2 and no URL: Failed to configure a DataSource. A URL set: Boot uses that URL instead of an embedded database.

- Starter: `spring-boot-starter-data-jpa`.
- Embedded default: `ddl-auto=create-drop` when no schema manager is present.

## Sources

Status: Sources checked on 30 November 2026.

- https://spring.io/projects/spring-data-jpa/
- https://docs.spring.io/spring-boot/reference/data/sql.html
- https://docs.spring.io/spring-data/jpa/reference/index.html
- https://docs.spring.io/spring-data/jpa/reference/jpa/getting-started.html
- https://www.h2database.com/html/main.html
- https://jakarta.ee/specifications/persistence/3.2/
- https://docs.hibernate.org/orm/7.4/introduction/html_single/

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** Inherited methods such as `findAll` need no query from you.
- **B. Correct answer:** Right. You declare the interface; Spring Data supplies the implementation; Hibernate issues the SQL.
- **C. Not this one:** A database only runs the SQL it is given.
- **D. Not this one:** A relational database still runs SQL. You can see it in the log.

### drag

**Answer and reason for each row**

- **Generates an implementation of your repository interface: Spring Data JPA.** You write only the interface; Spring Data creates the implementation.
- **Defines the `@Entity` annotation and `EntityManager`: Jakarta Persistence.** These belong to the specification.
- **Issues the SQL statements seen in the log: Hibernate.** The provider translates entity operations into SQL.

### explore

**Printed alternative:** In `pom.xml`, add `spring-boot-starter-data-jpa` and `com.h2database:h2` with `runtime` scope, and no other data starter. With no `spring.datasource.url`, Boot then auto-configures an embedded in-memory H2 database.

### explore

**Printed alternative:** Starter and H2 with no URL: embedded in-memory H2 with a unique generated name. No starter: no repository support. No H2 and no URL: Failed to configure a DataSource. A URL set: Boot uses that URL instead of an embedded database.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** SQL still runs. A careless JPA call can even be slower than a tuned query.
- **B. Not this one:** The data stays in the database.
- **C. Correct answer:** Right. The SQL still exists, and you can see it in the log.
- **D. Not this one:** Spring Data JPA works with relational databases that Hibernate supports.

### drag

**Your comparison, row by row**

- **JDBC version: you write the SQL.** You prepare the statement, read the result set and close everything yourself.
- **Repository version: Hibernate writes the SQL.** Spring Data implements the interface, and Hibernate issues the statement.
- **What you still provide: the @Entity class and the interface.** Connections, statements and result-set loops move into the framework.
