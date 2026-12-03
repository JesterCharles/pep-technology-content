# Pagination and sorting

## Objectives

- Accept page, size and sort query parameters as a Pageable and pass it to a repository method
- Predict the content and page metadata of a response for a given page, size and sort
- Return a stable paged JSON shape with PagedModel instead of serializing PageImpl directly

## Teaching

A `Page` holds the rows plus metadata. To compute the totals, Spring Data runs a second, count query. Page numbers run from 0 to `totalPages` minus 1, and the default size is 20.

| Field | What it holds |
| --- | --- |
| `content` | The rows on this page |
| `page.number` | This page's number, counted from 0 |
| `page.size` | The most rows a page holds |
| `page.totalElements` | How many rows match in all |
| `page.totalPages` | How many pages there are |

Serializing a Spring Data `PageImpl` directly has no stable JSON guarantee. Wrapping the page in a `PagedModel`, or setting `spring.data.web.pageable.serialization-mode=via-dto`, gives the shape in the table.

Always give a sort when paging, just as you used `ORDER BY` in the SQL course. Without a stable order, a row can appear on two pages or on none. A sort on a column with many equal values still leaves ties in an undefined order.

Spring Data's web support, which Boot turns on, builds a `Pageable` from the query parameters when a handler declares one. Pass it to a repository method and you get a `Page` back:

```
@GetMapping("/rooms")
Page<Room> rooms(Pageable pageable) {
  return repository.findAll(pageable);
}
```

A `Page` has its own `map` method, which converts the content and keeps the metadata. To get the stable JSON shape, wrap the result: `new PagedModel<>(page)`.

## Recap

- A `Pageable` parameter reads `page`, `size` and `sort`; page numbers start at 0.
- A `Page` includes totals, and needs a count query.
- `Page.map` converts the content and keeps the metadata.
- Wrap the page in `PagedModel` (or use via-dto) for a stable JSON shape, and always give a stable sort.

The Quick reference keeps this syntax handy.

## Cheat sheet

Count how many pages 23 rows make at each size, and remember pages are numbered from 0. Which request lands on the page that holds rows 21 to 23?

Rows that tie on `city` have no defined order between them. What would give every row one fixed place in the sort?

Work through the TODOs from the top, with the rooms example beside you. A `Page` has its own `map` method, so no stream is needed.

Quick reference Close Cheat sheet Paging syntax and settings from this topic, with generic examples Command or syntaxWhat it doesExample `?page=n&size=n&sort=field,dir`The query parameters a `Pageable` reads`?page=0&size=20&sort=name,desc` `Pageable name` parameterAsks Spring to build the paging request`Page<Room> rooms(Pageable p)` `repository.findAll(pageable)`Returns one `Page`; the database limits the rows`repository.findAll(p)` `page.map(fn)`Converts the content and keeps the metadata`page.map(RoomResponse::from)` `new PagedModel<>(page)`A stable JSON shape for a page`new PagedModel<>(page)` `spring.data.web.pageable.serialization-mode=via-dto`Stable JSON for a returned `Page`In `application.properties` Page numbers and sizePages count from 0; the default size is 20With size 8, page 0 is rows 1 to 8 The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Data JPA reference: Core concepts
- Spring Data JPA reference: Query methods
- Spring Data JPA reference: Core extensions (web support)

## Static interaction alternatives

### predict

Question: a table has 23 workshops, and a client calls GET /workshops?page=1&size=5&sort=title,asc on a handler that takes a Pageable. Which rows come back? Options: rows 1 to 5 by title, because page=1 is the first page; all 23, with only the first 5 displayed by the client; rows 6 to 10 by title, because page starts at 0; rows 5 to 9 in insertion order. Answer: rows 6 to 10 by title. Page 0 holds rows 1 to 5, so page 1 holds rows 6 to 10. Spring Data pages start at 0, the server limits the query itself, and the sort applies first.

### mcq

Question: which request returns exactly the last 3 of the 23 workshops? Options: page=4&size=5; page=5&size=5; page=2&size=5; page=3&size=10. Answer: page=4&size=5. With size 5 there are 5 pages numbered 0 to 4, and page 4 holds rows 21 to 23. Page 5 is past the end, page 2 holds rows 11 to 15, and with size 10 there are only pages 0 to 2.

### mcq

Question: a client pages through workshops sorted by city, where many workshops share a city, and some rows show up twice while others never appear. What should the team change? Options: increase the page size until the problem disappears; add a unique tie-breaker such as &sort=id,asc; load all rows into memory and then page them; remove the sort entirely. Answer: add a unique tie-breaker. Ties leave the row order undefined, so a unique tie-breaker makes page boundaries stable.

### explore

Practice editor. Starter, WorkshopController.java: a @GetMapping("/workshops") handler named list that takes no parameter, calls repository.findAll() for every row, maps the rows with a stream to WorkshopResponse, and returns the list, all in one return statement. Four TODOs sit above the signature and, in the body, above that return statement. Run checks the code against the four checklist items; it does not compile or run it.
