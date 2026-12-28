# Lazy and eager loading

## Objectives

- State the default fetch type for @ManyToOne and @OneToMany and predict when Hibernate loads the associated data
- Explain a LazyInitializationException from a stack trace and where the session closed
- Choose lazy loading with an explicit fetch for the use case instead of switching an association to eager

## Teaching

JPA has two fetch types. LAZY loads an association when it is first read; EAGER loads it before the owner is returned, by a join or an immediate second select. The defaults depend on the annotation:

| Annotation | Default |
| --- | --- |
| `@ManyToOne` | EAGER |
| `@OneToOne` | EAGER |
| `@OneToMany` | LAZY |
| `@ManyToMany` | LAZY |

A lazy read needs an open persistence context: the set of entities Hibernate tracks during a transaction, with its database connection. Hibernate's own name for it is the `Session`, not to be confused with the workshop sessions here. Many teams set `@ManyToOne(fetch = FetchType.LAZY)` too, so loading stays explicit and predictable.

If a lazy association is read after the persistence context has closed, Hibernate cannot query, so it throws:

```
org.hibernate.LazyInitializationException: Cannot lazily initialize collection of role
  'com.example.Workshop.sessions' with key '1' (no session)
```

Boot enables Open EntityManager in View by default for web apps, which keeps the context open during rendering (while the JSON response is written) and hides many of these. With `spring.jpa.open-in-view=false`, the failure appears at the code that reads after the transaction.

The fix is to fetch what the use case needs inside the service, and map to a DTO before returning, as in DTOs and mapping. Switching to EAGER only moves the cost everywhere.

With `open-in-view` off, an endpoint throws `LazyInitializationException` when it reads `workshop.getSessions()` in a controller. A teammate suggests adding `fetch = FetchType.EAGER` to the mapping to make the error go away.

## Recap

- `@ManyToOne` defaults to EAGER, and `@OneToMany` to LAZY.
- A lazy read after the session closes throws `LazyInitializationException`, and Open EntityManager in View hides many of them.
- Prefer lazy mappings plus an explicit fetch for each use case, instead of switching the mapping to EAGER.

The Quick reference keeps this syntax handy.

## Cheat sheet

Find the row of the table that matches the mapping. When does a lazy association run its own query?

Read the lines top to bottom, as they happened in time. A lazy read fails only after the persistence context has closed. Which line still needs it afterwards?

Think about who pays for the data once the mapping is EAGER. Which fix keeps the data access where the use case can see it?

Quick reference Close Cheat sheet Fetch types and lazy-loading terms from this topic, with generic examples Command or syntaxWhat it doesExample `@ManyToOne`, `@OneToOne`Default fetch type is EAGER`@ManyToOne` on `OrderLine.order` `@OneToMany`, `@ManyToMany`Default fetch type is LAZY`@OneToMany` on `Order.lines` `fetch = FetchType.LAZY`Loads the association when it is first read`@ManyToOne(fetch = FetchType.LAZY)` `LazyInitializationException`A lazy association was read after the persistence context closedA controller reading a collection after the service returned `spring.jpa.open-in-view`Keeps the context open while the web response is written, hiding many late reads`spring.jpa.open-in-view=false` DTOA plain object built inside the transaction, so nothing lazy is read later`OrderDto` built in the service The questions on this page are graded: a wrong first pick gets one retry, then every option is explained.

## Sources

Checked against these live sources on 2026-11-30.

- Jakarta Persistence 3.2 specification
- Hibernate ORM 7.4: Introduction to Hibernate
- Hibernate ORM 7.4: User Guide

## Static interaction alternatives

### predict

Question: a Workshop has @OneToMany(mappedBy = "workshop") List sessions, and you call workshops.findById(1L) with SQL logging on without touching sessions. Which SQL runs? Options: a select on workshops and a select on sessions; one select with a join to sessions; no statement; a select on workshops only. Answer: a select on workshops only, because a @OneToMany collection defaults to LAZY and loads when first read.

### mcq

Question: with the default fetch type on Workshop.sessions, findById loads a workshop and the code then calls getSessions().size(). Which statements run? Options: a select on workshops, then a select on sessions when the code reads them; one select that joins workshops to sessions before the read; only a select on workshops; a select on sessions then workshops. Answer: a select on workshops, then a select on sessions when the code reads them. A lazy collection runs its own query on first read.

### mcq

Question: with open-in-view off, a request logs four lines in order: 1 a transaction is created for WorkshopService.get; 2 the JPA transaction is committed; 3 the stack trace line at WorkshopController.one reading w.getSessions().size(); 4 Tomcat started on port 8080. Which line is the late read? Answer: line 3, the controller reads the lazy collection after the service has returned and the commit has closed the context.

### mcq

Question: an endpoint throws LazyInitializationException when it reads workshop.getSessions() in a controller, and a teammate suggests fetch = FetchType.EAGER. Which fix do you suggest instead? Options: fetch the sessions for this use case inside the service and return a DTO; accept EAGER as always safe; catch the exception and return an empty list; add @Transactional to the controller class. Answer: fetch inside the service and return a DTO, so only this use case pays and the mapping stays lazy for every other caller.
