# Fixing N+1 with JOIN FETCH

## Objectives

- Rewrite a repository query with JOIN FETCH or an @EntityGraph so that a listing loads parents and children in one query
- Verify the fix by counting queries in the SQL log before and after
- Explain when a collection JOIN FETCH pages in the database with Hibernate 7.4 and when it falls back to paging in memory, and choose a portable alternative such as a separate batch query

## Teaching

Verify by counting statements before and after. N+1 is fixed when the count stops growing with the rows. The same listing of 10 workshops, before and after a `join fetch` (simulated logs):

```
before: select ... from workshops
before: select ... from sessions where workshop_id=?
        (10 times, one per workshop)
after:  select ... from workshops join sessions ...
```

`join fetch` in JPQL tells Hibernate to load an association in the same query. An `@EntityGraph` says the same on a method without writing the join:

```
@EntityGraph(attributePaths = "sessions")
List<Workshop> findByOpenTrue();
```

Both give the one use case what it needs while the mapping stays `LAZY` (loaded only when first read) for everyone else.

Paging needs care. A collection fetch join multiplies rows, so a plain database `LIMIT` would cut through a parent's children. Hibernate 7.4, which Spring Boot 4.1 manages, pages the parents in a subquery on databases that support limits and offsets in subqueries. On a database that does not, it warns and applies the limit in memory.

The portable choice for paged lists, which pages in the database on any database, is to page the parents, then load the children with a second query, or set `spring.jpa.properties.hibernate.default_batch_fetch_size` so lazy loads run in batches. For a page of 20 workshops:

| Fix | Statements | Where paging happens |
| --- | --- | --- |
| No fix | 1 + 20 | In the database |
| `join fetch` on the sessions | 1 | In the database where limits in subqueries are supported; in memory, with a warning, where they are not |
| `default_batch_fetch_size=50` | 1 for the page + 1 for the batch | In the database, on any database |

A paged query can also log a warning. Read it, because it says where Hibernate applied the limit.

A plain `join` only filters the parents. `fetch` is what fills the collection, and `left` keeps parents that have no children, as `LEFT JOIN` does in the SQL course (Inner and left joins). Three forms, for a `Team` with `members`:

| Query | Teams returned | Members loaded |
| --- | --- | --- |
| `from Team t join t.members` | Only teams that have members | No: the join only filters |
| `from Team t join fetch t.members` | Only teams that have members | Yes, in the same statement |
| `from Team t left join fetch t.members` | Every team | Yes, in the same statement |

You no longer need `distinct` for this: Hibernate 6 and later return each parent once.

## Recap

- Load an association in one statement with `join fetch` or an `@EntityGraph`, and use `left join fetch` to keep parents with no children.
- Prove the fix by counting statements before and after: the count must stop growing with the rows.
- Hibernate 7.4 pages a collection fetch join in the database only where limits in subqueries are supported; batching or a two-step query is the portable choice.

The Quick reference keeps this syntax handy.

## Cheat sheet

Count the lines in the log before the fix: one select, then one per workshop. After the join fetch, does the count depend on how many workshops the table holds? For the paging row, ask where the limit is applied when the children come from the same query as the parents.

Read the end of the warning line. Where does Hibernate say it applies the limit, and what does that cost with real data?

The two TODOs sit above the query that holds the `___`. The query has two jobs: fill each workshop's sessions, and keep every workshop. Which word in the join does each job?

Quick reference Close Cheat sheet Fetch joins, entity graphs and batch fetching from this topic, with generic examples Command or syntaxWhat it doesExample `join fetch t.children`Loads the association in the same query`select t from Team t join fetch t.members` `left join fetch t.children`Same, and keeps parents that have no children`from Team t left join fetch t.members` `@EntityGraph(attributePaths = "name")`Fetches the named association for one repository method, without writing the join`@EntityGraph(attributePaths = "members")` `spring.jpa.properties.hibernate.default_batch_fetch_size`Lazy loads run in batches of that size`=50` `hibernate.query.fail_on_pagination_over_collection_fetch=true`Fails the query instead of falling back when a collection fetch is paged`=true` The practice editor on this page checks code against the task's checklist; it does not compile or run it, and JPQL is not executed.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Data JPA reference: Query methods
- Hibernate ORM 7.4: Introduction to Hibernate
- Hibernate ORM 7.4: Query Language
- Spring Boot reference: Dependency versions
- Hibernate ORM 7.4: User Guide

## Static interaction alternatives

### predict

Question: a repository method is rewritten as @Query("select w from Workshop w join fetch w.sessions") List<Workshop> findAllWithSessions(), and the listing maps each workshop's sessions to a DTO, with 3 workshops in the table. How many selects run? Options: 4, because the lazy mapping still loads each collection; 2, because join fetch always needs a second query; 0, because the data comes from a cache; 1, because join fetch loads workshops and sessions together. Answer: 1. The association is initialized by the same query, so no lazy load follows; the other options assume a second query or no query at all.

### mcq

Question: your application runs on a database that does not support limits in subqueries. After adding join fetch w.sessions and Pageable to the same query, staging logs: firstResult/maxResults specified with collection fetch; applying in memory. What does the warning mean? Options: Hibernate loads every matching row and pages in memory, the cost you meant to avoid; nothing important, the warning can be ignored; the database cannot run this SQL; pagination is switched off for this table from now on, for every query that reads it. Answer: Hibernate loads every matching row and pages in memory. With real data that loads the whole result into memory, so use a separate query or batching for paged lists. The SQL runs, and the warning concerns only this query.

### explore

Practice editor. Starter, WorkshopRepository.java: an interface that extends JpaRepository<Workshop, Long>. Two TODOs sit above an @Query whose text is ___, on the method List<Workshop> findAllWithSessions(): one to fill each workshop's sessions in the same query, one to keep workshops that have no sessions. Run checks the code against the two checklist items; it does not compile or run it.
