# DTOs and mapping

## Objectives

- Define request and response DTOs as Java records that expose only the fields the API contract needs
- Map between an entity and its DTOs in one place and keep entities out of controller signatures
- Explain how returning entities directly can leak internal fields or trigger lazy loading during serialization

## Teaching

A DTO is a class made for the API contract, and a record is the shortest way to write one. Each component becomes a JSON field:

```
record NewWorkshop(String title, int capacity) {}
record WorkshopResponse(long id, String title) {}
```

A request DTO holds only what a client may send, so a client cannot set a field by adding it to the JSON. A response DTO holds only what a client may see. Then the entity can change without changing the API.

JSON binding fills any field of the target type whose name matches a key in the request. Bound to an entity, that includes fields the client was never meant to set. Bound to a request DTO, only the DTO's components can be filled.

Map between entity and DTO in one place, so a change has one home. A static factory on the record is enough:

```
record WorkshopResponse(long id, String title) {
  static WorkshopResponse from(Workshop w) {
    return new WorkshopResponse(w.getId(), w.getTitle());
  }
}
```

The controller then returns the record and never names the entity in its signature. Returning an entity also lets the JSON writer load related data you never asked for while the response is written.

## Recap

- DTO records define the API contract in each direction: a request record for what a client may send, and a response record for what it may see.
- Map between entity and DTO in one place, such as a static `from` factory.
- Keep entities out of controller signatures: returning one can leak internal fields or load related data while the JSON is written.
- Binding straight to an entity lets a client fill any matching field.

The Quick reference keeps this syntax handy.

## Cheat sheet

Replace each `___` with record components, using the workshop records as a pattern. For each record, ask who fills it in: the client sending a request, or your server answering one.

Think about how JSON binding treats every field the entity has. If a client names a field the server owns, what stops it from being filled in?

Start with the method's return type; the lesson's factory is already written for `AttendeeResponse`. After changing the type, the return statement needs one more call around the entity.

Quick reference Close Cheat sheet DTO and mapping syntax from this topic, with generic examples Command or syntaxWhat it doesExample `record NewX(components) {}`A request DTO: only what a client may send`record NewTeam(String name) {}` `record XResponse(components) {}`A response DTO: only what a client may see`record TeamResponse(long id, String name) {}` `static XResponse from(X x)`One place that maps an entity to its response`static TeamResponse from(Team t)` `@RequestBody NewX body`Binds the JSON request body to the request DTO`@RequestBody NewTeam body` Handler return typeThe response DTO, never the entity`TeamResponse`, not `Team` Naming by purposeNames say which direction a DTO serves`NewTeam`, `TeamResponse` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Framework reference: @RequestBody
- Spring Data JPA reference: Projections
- Spring Boot reference: JSON

## Static interaction alternatives

### predict

Question: a controller returns the Attendee entity directly; the entity has an id, an email and a staffNotes field, each with a public getter. What JSON does the client get? Options: only id and email, because JPA hides internal fields; a generic error, because entities cannot be returned; only id, because it has @Id; id, email and staffNotes. Answer: id, email and staffNotes. Serialization writes the properties it can see, so an internal field leaks unless you shape the response. JPA does not know which fields are internal, returning entities works, and @Id only marks the primary key.

### explore

Practice editor. Starter, AttendeeDtos.java: a TODO above the request record NewAttendee with a ___ placeholder for its components, and a TODO above the response record AttendeeResponse with a ___ placeholder. The Attendee entity has an id, a name, an email, a vip flag and staffNotes; the request should carry a name and an email, and the response an id and an email. Run checks the code against the two checklist items; it does not compile or run it.

### mcq

Question: a client sends {"email":"a@b.c","vip":true} to an endpoint that binds straight to the Attendee entity, which has a vip field. What can happen? Options: vip becomes true, because binding fills any matching field, and a DTO without vip stops it; nothing happens, because JSON binding always skips a field that a client should not change; the request always fails, because entities reject unknown fields; the database rejects it, because the column has a default. Answer: the first. This is mass assignment: only bind what the client may set.

### explore

Practice editor. Starter, AttendeeController.java: a @GetMapping("/attendees/{id}") handler named one that returns the Attendee entity from service.get(id), and a comment that AttendeeResponse.from(Attendee) is already written. A TODO above the method signature asks for the entity to be replaced in the return type, and a TODO above the return line asks for the conversion. Run checks the code against the two checklist items; it does not compile or run it.
