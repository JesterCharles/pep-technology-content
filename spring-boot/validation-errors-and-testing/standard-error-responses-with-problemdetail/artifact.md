# Standard error responses with ProblemDetail

## Objectives

- Return RFC 9457 problem details with ProblemDetail, setting type, title, status, detail and an extra property
- Enable Spring MVC's built-in problem details for framework exceptions and predict the body of a validation failure
- Explain why one standard error shape helps API clients compared with ad hoc error JSON

## Teaching

Problem details are new here, so guess; the next activity explains.

One service returns `{"error":"nope"}`, another `{"message":"bad","code":12}`, and a third `{"errors":["x"]}`. A client calls all three.

You chose status codes and wrote JSON bodies by hand in Java Foundations; here every error body gets one shape.

Spring's `ProblemDetail` models RFC 9457. Its media type is `application/problem+json`. Standard members are `type`, `title`, `status`, `detail` and `instance`, and extra properties are allowed.

```
ProblemDetail pd = ProblemDetail.forStatusAndDetail(
    HttpStatus.NOT_FOUND, "Workshop 99 not found");
pd.setTitle("Workshop not found");
pd.setType(URI.create("https://example.com/problems/workshop-not-found"));
pd.setProperty("workshopId", 99);
```

Returning a `ProblemDetail` from a handler sets the status and body.

`type` is a URI that names the kind of problem, so programs can branch on it; `title` is a short summary; `detail` explains this occurrence for people.

Framework exceptions such as validation failures or a wrong method can use the same format. Set the Boot property:

```
spring.mvc.problemdetails.enabled=true
```

A validation failure then answers `400`, and the body uses the problem detail members; there is no `type` member, so the type is `about:blank`, and the default body names no fields.

To add field errors, extend `ResponseEntityExceptionHandler` in your advice and override its handler.

A mobile client must show a special message when a booking fails because a workshop is full, and a generic message otherwise.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `ProblemDetail` models RFC 9457 with `type`, `title`, `status`, `detail` and `instance`.
- `spring.mvc.problemdetails.enabled=true` covers framework exceptions.
- One standard shape lets clients parse every error the same way.

## Cheat sheet

Where to act: Replace the `___`.

Next step: Use the factory shown in the teaching panel, with the status for a conflict.

Another hint Hint 2 of 2 for Activity 2

Where to act: After creating it, add two more lines.

Next step: One sets the title, and the other adds the extra property.

Printed alternative: Return a ProblemDetail with status 409, a detail, a title and a workshopId property. Starter file: `ApiErrors.java`.

Where to act: Use the command box under the log.

Next step: After each POST, compare the Content-Type header and the member names in the body; the status is the same both times.

Printed alternative: Setting off: 400 with application/json and the default Boot error body (timestamp, status, error, path). Setting on: 400 with application/problem+json; title Bad Request, status 400, instance /workshops and detail Invalid request content.

- `ProblemDetail.forStatusAndDetail(status, detail)`
- Media type: `application/problem+json`.
- Extra data: `setProperty`.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/4.1/reference/web/servlet.html
- https://docs.spring.io/spring-framework/reference/7.0/web/webmvc/mvc-ann-rest-exceptions.html
- https://www.rfc-editor.org/rfc/rfc9457.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** It changes how failures are described, not how often they occur.
- **B. Not this one:** Retries are a client decision.
- **C. Correct answer:** Right. A client can parse every error the same way.
- **D. Not this one:** Problem details is a format with no encryption in it.

### terminal

**Printed alternative:** Return a ProblemDetail with status 409, a detail, a title and a workshopId property. Starter file: `ApiErrors.java`.

### terminal

**Printed alternative:** Setting off: 400 with application/json and the default Boot error body (timestamp, status, error, path). Setting on: 400 with application/problem+json; title Bad Request, status 400, instance /workshops and detail Invalid request content.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** Wording can change at any time.
- **B. Correct answer:** Right. `type` identifies the problem kind; `detail` can be reworded or translated.
- **C. Not this one:** Length has no meaning.
- **D. Not this one:** JSON field order has no contract.
