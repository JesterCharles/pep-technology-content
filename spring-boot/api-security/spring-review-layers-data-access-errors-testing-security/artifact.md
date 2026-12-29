# Spring review: layers, data access, errors, testing, security

## Objectives

- Retrieve and apply layering, JPA mapping and query, validation and error handling, testing and security skills on mixed practice tasks without new material
- Trace one request through security, controller, service, repository and error handling, and locate where a described defect (N+1 query, missing validation, open endpoint) would surface

## Teaching

Four defects turned up in one booking feature. Each one points at the layer that owns the missing piece.

| # | Defect |
| --- | --- |
| 1 | A listing issues 201 queries for 200 rows |
| 2 | A blank title is saved because nothing checks the request body |
| 3 | Anyone can call `DELETE /workshops/3` |
| 4 | A booking succeeds on a full workshop |

A new endpoint must let a customer read their own booking. It has no tests yet, and it uses `findById`.

Good work includes the right proof: the smallest test that loads only what the change needs. Four fixes now need one each.

| # | Fix |
| --- | --- |
| 1 | A blank email now returns 400 |
| 2 | A capacity rule refuses a full workshop |
| 3 | A fetch join loads sessions in one statement |
| 4 | An anonymous `DELETE` now returns 401 end to end |

A reviewer blocks the booking handler for breaking the rules this course set. Each habit below is one thing reviewers check.

| Habit | Why a reviewer asks for it |
| --- | --- |
| Request DTO at the boundary | A client should not choose the fields of a stored entity. |
| Validate at the edge | Bad input is refused before any business rule runs. |
| Rules in the service | A controller that calls the repository skips them and is hard to test. |
| A status that says what happened | A created resource answers 201 and tells the client where it lives. |

## Recap

- A request passes security, then the controller and validation, then the service, then the repository; errors map at the edge.
- Keep DTOs at the boundary and rules in the service, and read the SQL log for surprises.
- Choose the smallest test that proves each change.

The Quick reference keeps this syntax handy.

## Cheat sheet

Trace the request order from the first activity. For each defect, ask what is missing: an access rule, an annotation on the handler parameter, a business rule, or a query shape.

The endpoint must show a customer only their own booking, yet `findById` looks a row up by its id alone. Which change closes that gap and also shows it is closed?

Recall what each test style loads. Does the proof need security, web, persistence or just one class?

Each TODO says what is wrong with one line, not what to write. Start with the parameter: what replaces an entity that binds from JSON, and what triggers its constraints?

Quick reference Close Cheat sheet Handler syntax from this review, with generic examples Command or syntaxWhat it doesExample `@Valid @RequestBody NewRoom room`Reads the JSON body into a DTO and runs its constraints`POST /rooms` with `{"name":"Lab 2"}` `ResponseEntity.created(uri).body(dto)`Answers 201 with a `Location` header and a body`Location: /rooms/7` `URI.create("/rooms/" + saved.id())`Builds the `Location` from the new id`/rooms/7` The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Testing Spring Boot applications
- Spring Framework reference: Error responses
- Spring Framework reference: MockMvc
- Spring Data JPA reference: Query methods
- Spring Security reference: Authorize HTTP requests
- OWASP API Security Top 10 (2023)

## Static interaction alternatives

### predict

Question: a client sends POST /workshops/3/bookings with a bearer token and a JSON body. In what order do the parts of the app handle it? Options: repository, then service, then controller, and security last; controller, then security, then service; security filters, controller and validation, service, repository, then error handling; service first, because rules matter most. Answer: security filters, controller and validation, service, repository, then error handling. Security runs before the controller, validation runs at binding, and rules and data sit below that.

### mcq

Question: a new endpoint must let a customer read their own booking. It has no tests yet, and it uses findById. What must change first? Options: return the entity directly from the controller to save time on mapping code; filter by owner, and add a test where another user gets 404; add hasRole(USER) and stop there; increase the JWT lifetime. Answer: filter by owner and add the test. This closes broken object level authorization, and the test proves it.

### explore

Practice editor. Starter, BookingController.java: a @RestController with BookingService and BookingRepository fields and a POST /workshops/{id}/bookings method create that returns the Booking entity, takes the entity from the request body, saves it with a repository call and returns it. Four TODOs sit above the lines to change: the return type, the body parameter, the repository call and the returned response. Run checks the code against the four checklist items; it does not compile or run it.
