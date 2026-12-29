# Bean Validation on requests

## Objectives

- Annotate a request DTO with constraints such as @NotBlank, @Size, @Email and @Positive and trigger validation with @Valid on a @RequestBody parameter
- Predict the status code and which fields fail for a given invalid request body
- Validate a path variable or query parameter with a constraint on the method parameter

## Teaching

Add `spring-boot-starter-validation`. Constraints from `jakarta.validation.constraints` go on request DTO fields, and `@Valid` on the parameter turns checking on.

| Constraint | Fails when |
| --- | --- |
| `@NotBlank` | null, empty or only whitespace |
| `@Size(max = 80)` | length is over the limit |
| `@Email` | not shaped like an email |
| `@Positive` | zero or negative |

With no `@Valid`, annotations are ignored for a request body, and bad data reaches your service.

Like `NOT NULL` and `CHECK` in your SQL tables, these constraints state the rule once; a failure becomes the 400 you chose by hand in Java Foundations.

Validation checks every constraint and collects every failure, so the exception lists every failing field; an error handler (later in this module) can return them in the 400 body. A `@RequestBody` failure raises `MethodArgumentNotValidException`, which becomes 400.

The bodies below are sent to this record:

```
record NewWorkshop(
    @NotBlank @Size(max = 10) String title,
    @Positive int capacity) {}
```

Constraints can also sit directly on method parameters:

```
@GetMapping("/workshops/{id}")
Workshop one(@PathVariable @Positive long id) { ... }
```

That uses Spring method validation, which raises `HandlerMethodValidationException`, also 400 by default.

A record with constraints does nothing on its own: without a trigger, a blank name reaches your code and the service runs as if nothing were wrong. The code compiles normally, which is why the mistake is easy to miss.

The two places a rule can sit are applied differently:

| Where the rule is | What applies it |
| --- | --- |
| A field of a request record | `@Valid` on the handler's `@RequestBody` parameter |
| A single method parameter, such as a path variable | The constraint on that parameter itself, through Spring method validation |

## Recap

- Constraints describe the rule; `@Valid` on a request body triggers it.
- Failures produce 400 before the handler body runs, and the exception lists every failing field.
- A constraint on a single method parameter, such as a path variable, uses method validation.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top, with the constraint table beside you. Each constraint goes right before the component it checks; the trigger goes beside `@RequestBody` on the handler's parameter.

Test each request against each constraint in turn. Check the title rule first, then the capacity rule, and remember the size limit.

Each TODO is one row of the table above. The record already has its rules: which handler parameter still ignores them, and which parameter has no rule of its own yet?

Quick reference Close Cheat sheet Validation annotations and exceptions from this topic, with generic examples Command or syntaxWhat it doesExample `spring-boot-starter-validation`Starter that adds Bean Validation to the buildAdd it as a dependency `@NotBlank`Rejects null, empty and whitespace-only text`@NotBlank String city` `@Size(max = n)`Rejects text longer than n`@Size(max = 40) String note` `@Email`Rejects text that is not shaped like an email`@Email String contact` `@Positive`Rejects zero and negative numbers`@Positive int quantity` `@Valid` beside `@RequestBody`Checks the body against its record's constraints`@Valid @RequestBody NewItem item` `MethodArgumentNotValidException`Raised when a request body fails validationStatus 400 by default `HandlerMethodValidationException`Raised when a method-parameter constraint failsStatus 400 by default The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Validation
- Spring Framework reference: Java Bean Validation
- Spring Framework reference: Validation in Spring MVC controllers
- Jakarta Bean Validation 3.1 specification

## Static interaction alternatives

### predict

Question: a client sends {"title":" ","capacity":-3} to a handler create(@Valid @RequestBody NewWorkshop body), where NewWorkshop is record NewWorkshop(@NotBlank String title, @Positive int capacity). What does it get back? Options: status 200 because the JSON parsed; status 400 because validation fails before the handler body runs; status 500 because -3 throws inside the service; status 400 but only for capacity because blank strings are allowed. Answer: status 400 because validation fails before the handler body runs. @Valid triggers validation while Spring turns the JSON into the parameter, so the service is never called, and both fields fail.

### explore

Practice editor. Starter, NewBooking.java: the record NewBooking with a String email and an int seats, each with a TODO above it, and a POST /bookings handler create(@RequestBody NewBooking body) that returns service.book(body), with a TODO above it. Run checks the code against the three checklist items; it does not compile or run it.

### explore

Practice editor. Starter, RoomController.java: the record NewRoom with a @NotBlank String name and a @Positive int seats; a POST /rooms handler addRoom(@RequestBody NewRoom body) that returns service.add(body), with a TODO above it; and a GET /rooms/{id} handler room(@PathVariable long id) that returns service.find(id), with a TODO above it. Run checks the code against the two checklist items; it does not compile or run it.
