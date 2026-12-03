# Path, query and body parameters

## Objectives

- Bind a path variable, a required and an optional query parameter and a JSON request body to handler method parameters with @PathVariable, @RequestParam and @RequestBody
- Predict the response status when a required query parameter is missing or a path variable cannot be converted to the declared type
- Choose whether a value belongs in the path, the query string or the body for a described request

## Teaching

Each annotation reads a different part of the request.

| Annotation | What it reads |
| --- | --- |
| `@PathVariable` | A named `{segment}` of the path. |
| `@RequestParam` | A query parameter. It is required unless it has `required = false` or a `defaultValue`; a missing one gets a 400 before your method runs. |
| `@RequestBody` | The JSON body, converted to the parameter's type. |

Two requests, a GET and a POST:

```
GET /rooms/12/bookings?limit=20
POST /rooms {"row":"C","number":4}
```

A handler that uses all three kinds of value:

```
@GetMapping("/rooms/{roomId}/bookings")
List<Booking> bookings(
    @PathVariable long roomId,
    @RequestParam int limit,
    @RequestParam(required = false)
        String guest) { ... }
```

| Part of the request | Use it for | Example |
| --- | --- | --- |
| Path | Identifying which resource | `/rooms/12` |
| Query string | Filtering, sorting or paging what comes back | `?year=2026` |
| Body | Structured data the client creates or changes | `{"name":"Lab 2"}` |

A GET normally carries no meaningful body, so its inputs go in the path and the query string. Secrets never go in a URL, because URLs reach logs and browser history.

A `defaultValue` makes a query parameter optional: a request that leaves it out gets that value, and the parameter keeps its non-null type.

## Recap

- `@PathVariable`, `@RequestParam` and `@RequestBody` each read one part of the request.
- A query parameter is required unless it has `required = false` or a `defaultValue`.
- A value that is missing or will not convert gets a 400 before your method runs.
- The path identifies, the query string refines, and the body carries what the client creates or changes.
- Secrets never go in a URL.

The Quick reference keeps this syntax handy.

## Cheat sheet

Start with the first `___`. Each placeholder is one whole annotated parameter. Compare `min` and `sort`: one of them must not fail when it is absent.

Read each row and ask what the value does. Ask whether the request would still point at the same thing if you removed this value.

Each TODO says what the parameter is, not which annotation to use. Ask where each value lives in the request, and what should happen when the app leaves `page` out.

Quick reference Close Cheat sheet Request binding annotations from this topic, with generic examples Command or syntaxWhat it doesExample `@PathVariable long id`Reads `{id}` from the path`GET /rooms/{id}` `@RequestParam int limit`A required query parameter`?limit=20` `@RequestParam(required = false) String q`Optional; `null` when absent`?q=java` `@RequestParam(defaultValue = "20") int size`Optional; absent means 20`?size=50` `@RequestBody NewRoom room`Reads the JSON body into the type`{"name":"Lab 2"}` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Framework reference: Mapping requests
- Spring Framework reference: @RequestParam
- Spring Framework reference: @RequestBody
- RFC 9110: HTTP Semantics

## Static interaction alternatives

### predict

Question: a handler maps GET /rooms/{roomId}/bookings with a @PathVariable long roomId and a required @RequestParam int limit. A client sends GET /rooms/12/bookings?limit=ten. What does it get back? Options: a 400, because ten cannot become an int; a 200 with limit set to 0; a 200 with every booking, ignoring limit; a 500, because the handler throws. Answer: a 400. Spring converts the value before the handler runs, and a value that cannot be converted is a client error.

### explore

Practice editor. Starter, SeatController.java: a @RestController with a GET /workshops/{id}/seats method seats(___, ___, ___) that returns service.seats(id, min, sort), and a POST create method that takes @PathVariable long id and a ___ for the seat. Each ___ sits under a TODO that says what the parameter is: id, the path segment, as a long; min, a required query parameter, as an int; sort, an optional String query parameter; seat, the NewSeat sent as JSON. Run checks the code against the four checklist items; it does not compile or run it.

### explore

Practice editor. Starter, EventController.java: a @RestController with an EventService field set by its constructor, a GET /venues/{id}/events method events(___, ___) that returns service.events(id, page), and a POST add method that takes @PathVariable long id and a ___ for the event. Each ___ sits under a TODO: the venue whose events are listed; which page, with page 1 when left out; the new event the app sends. Run checks the code against the three checklist items; it does not compile or run it.
