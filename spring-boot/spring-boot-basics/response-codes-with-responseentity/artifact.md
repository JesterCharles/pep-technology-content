# Response codes with ResponseEntity

## Objectives

- Return 200, 201 with a Location header, 204 and 404 from handler methods with ResponseEntity
- Choose the status code for a described outcome (created, found, not found, no content, invalid input) by its HTTP meaning
- Predict the status, headers and body a client receives from a given ResponseEntity expression

## Teaching

A handler that returns `ResponseEntity<T>` chooses its status, headers and body itself, and the builder you call sets the status.

| Builder | Status | What it sends |
| --- | --- | --- |
| `ResponseEntity.ok(body)` | 200 | The body |
| `ResponseEntity.created(uri).body(b)` | 201 | A `Location` header set to the URI, and the body |
| `ResponseEntity.noContent().build()` | 204 | No body |
| `ResponseEntity.notFound().build()` | 404 | No body |

The `Location` header tells the client where the new resource lives. Build it from the new id, for example `URI.create("/invoices/" + inv.id())`.

Pick the status by what happened:

| Outcome | Status |
| --- | --- |
| Found and returned | 200 |
| Created | 201 with `Location` |
| Succeeded, nothing to return | 204 |
| Client sent invalid input | 400 |
| Resource does not exist | 404 |

A 200 whose body says `error` hides failure from clients, proxies and monitoring. Let the status carry the outcome.

Choose the status by what happened, and let it say so: a 200 whose body says error hides the failure from clients, proxies and monitoring.

| Outcome | Status | Builder |
| --- | --- | --- |
| Found and returned | 200 | `ok(body)` |
| Created | 201 with a `Location` | `created(uri).body(b)` |
| Done, nothing to send | 204 | `noContent().build()` |
| The client sent invalid input | 400 | `badRequest().build()` |
| The resource does not exist | 404 | `notFound().build()` |

## Recap

- A plain return answers 200; `ResponseEntity` lets you choose.
- 201 pairs with a `Location` header; 204 and 404 finish with `.build()` and no body.
- Read a builder chain from left to right: the status, then headers, then the body or `build()`. `ok(body)` sets the status and the body at once.
- Choose the status by what happened: 400 when the client must fix the input, 404 when the thing does not exist.
- Never hide a failure in a 200.

The Quick reference keeps these builders handy.

## Cheat sheet

Work through the TODOs from the top, with the builder table beside you. Each TODO needs one row of the table. Which builder carries the location you built, and which one sends no body?

Compare each row with the table in the teaching panel. Ask who needs to act next: a success, a client mistake or a missing resource.

Each TODO names an outcome; the outcome table lists its status and builder. Match each TODO to a row of the outcome table, then use that row's builder.

Quick reference Close Cheat sheet ResponseEntity builders and statuses from this topic, with generic examples Command or syntaxWhat it doesExample `ResponseEntity.ok(x)`200 with a body`ok(invoice)` `created(uri).body(x)`201 with a `Location` header and a body`created(where).body(inv)` `noContent().build()`204 with no bodyAfter a delete `badRequest().build()`400 with no bodyA booking whose end date is before its start date `notFound().build()`404 with no body`GET /files/report.pdf` when no such file exists `status(s).header(n, v).body(x)`Any status, with extra headers`status(HttpStatus.ACCEPTED)` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Framework reference: Mapping requests
- Spring Framework reference: ResponseEntity
- RFC 9110: HTTP Semantics

## Static interaction alternatives

### predict

Question: a POST handler, @PostMapping("/orders") Order create(@RequestBody NewOrder request), returns service.place(request) as a plain Order. A client calls it successfully. Which status does it get? Options: 201, because the handler created something; 200, because nothing here says otherwise; 204, because it is a POST; 202, because writes are accepted later. Answer: 200. Spring cannot tell that the method created something, so a plain return answers 200; to send 201 with a Location header the handler has to say so.

### explore

Practice editor. Starter, OrderController.java: a create method that places the order and builds its location, with a TODO above a placeholder return for the 201 response; a remove method that cancels the order, with a TODO above a placeholder return for the success case and another above the placeholder return for the no-such-order case. Run checks the code against the three checklist items; it does not compile or run it.

### explore

Practice editor. Starter, OrderController.java: an update method for PUT /orders/{id}/quantity that takes an id and a QtyChange. A TODO above a placeholder return in the negative-quantity branch, another above the placeholder return in the branch where the service finds no order, and a third above the placeholder return for the successful change. Run checks the code against the three checklist items; it does not compile or run it.
