# Spring Data JPA with Hibernate

## Objectives

- Explain how Spring Data JPA, Jakarta Persistence and Hibernate divide the work between repository interfaces, the persistence API and the provider that issues SQL
- Configure a Boot project with the Data JPA starter and an embedded H2 database, and predict the datasource Boot auto-configures when no URL is set
- Compare a repository call with the equivalent hand-written JDBC code from the SQL course

## Teaching

Three layers sit between your code and the database, and each has one job:

| Layer | What it is | What it does for you |
| --- | --- | --- |
| Spring Data JPA | A Spring project on top of the specification | Generates the implementation of your repository interface, so you write only the interface. |
| Jakarta Persistence (JPA) | The specification | Defines the names every provider must support, such as `@Entity`, `EntityManager` and JPQL. |
| Hibernate | The provider that implements the specification | Turns entity operations into SQL and sends it over JDBC to the database. |

A call from your service passes through them in that order: Spring Data JPA, the Jakarta Persistence API, Hibernate, JDBC and the database. A restaurant is a fair picture: the specification is the menu, Hibernate is the kitchen and Spring Data is the waiter who handles the routine trip.

A new service needs two dependencies and no connection settings. The starter brings Spring Data, the Jakarta Persistence API and Hibernate:

```
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

The second dependency is an embedded database driver, such as `com.h2database:h2`. The app only needs it when it runs, so it takes `runtime` scope. With an embedded database on the classpath and no `spring.datasource.url`, Boot starts an in-memory database with a generated unique name. Setting a URL tells Boot exactly where to connect, so it no longer builds an embedded one.

With no migration tool such as Flyway, Hibernate's `ddl-auto` setting (whether it builds tables from your entity classes) defaults to `create-drop` for an embedded database: the schema is built from the entities at startup and dropped at shutdown.

Here are two ways to count the workshops. First your JDBC code from the SQL course:

```
try (Connection c = dataSource.getConnection();
     PreparedStatement ps = c.prepareStatement(
         "select count(*) from workshops");
     ResultSet rs = ps.executeQuery()) {
  rs.next();
  long n = rs.getLong(1);
}
```

And the same count with a repository:

```
long n = repository.count();
```

## Recap

- Spring Data JPA generates your repository implementation, Jakarta Persistence is the standard it uses, and Hibernate is the provider that issues the SQL.
- The Data JPA starter, an embedded database such as H2 and no `spring.datasource.url` give Boot everything it needs to start an in-memory database.
- A repository call removes the connection, statement and result-set code of JDBC; you still provide the `@Entity` class and the repository interface.
- The SQL is still there, and you will read it in a later topic.

The Quick reference keeps this syntax handy.

## Cheat sheet

Use the table in the reading column. Look for a named Java type or annotation: which layer defines names that every provider must support?

Check each option for the starter, a database and the URL. Which options have JPA, and of those, which leave Boot free to build the database itself?

Compare the two snippets in the reading column. Ask who writes the SQL in each version, and whether a database can run anything else.

Quick reference Close Cheat sheet Layers and settings from this topic, with generic examples Command or syntaxWhat it doesExample `JpaRepository<T, ID>`An interface to extend; Spring Data generates the implementation`interface TeamRepository extends JpaRepository<Team, Long>` Jakarta Persistence (JPA)The specification: names every provider supports`@Entity`, `EntityManager`, JPQL HibernateThe provider that implements the specification and issues SQLA `select` in the SQL log Embedded databaseAn in-memory database the app starts itself; needs its driver on the classpathH2, HSQLDB `spring.datasource.url`An explicit connection; Boot uses it instead of an embedded database`jdbc:postgresql://localhost/app` `spring.jpa.hibernate.ddl-auto`Whether Hibernate builds tables from entity classes`create-drop`, `validate`, `none` The activities on this page ask questions with feedback; nothing here compiles or runs code.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Data JPA project page
- Spring Boot reference: SQL databases
- Spring Data JPA reference
- Spring Data JPA: Getting started
- H2 Database Engine
- Jakarta Persistence 3.2
- Hibernate ORM 7.4: Introduction

## Static interaction alternatives

### predict

Question: a WorkshopRepository extends JpaRepository<Workshop, Long> and has no SQL anywhere; repository.findAll() is called. Who writes the SQL? Options: you, in an annotation you forgot to add; Hibernate, behind a repository that Spring Data generates; the H2 database, which guesses what you want; nobody, because JPA stores the objects directly. Answer: Hibernate. You declare the interface, Spring Data supplies the implementation and Hibernate issues the SQL.

### mcq

Question: which setup gives a new service repositories and an in-memory database? Options: the Data JPA starter and h2 with a PostgreSQL URL set; the Data JPA starter and h2 in runtime scope with no URL; the JDBC starter and h2 with no URL; the Data JPA starter alone with no database dependency and no URL. Answer: the Data JPA starter and h2 in runtime scope with no URL.

### mcq

Question: a teammate says the repository version of counting workshops contains no SQL at all. Which reply is accurate? Options: right, JPA stores the objects directly; right, and it is always faster; only on H2; not quite, you write none but Hibernate still issues a SQL count. Answer: Hibernate still issues a SQL count, which you can read in the log.
