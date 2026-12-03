# Standard error responses with ProblemDetail

## Objectives

- Return RFC 9457 problem details with ProblemDetail, setting type, title, status, detail and an extra property
- Enable Spring MVC's built-in problem details for framework exceptions and predict the body of a validation failure
- Explain why one standard error shape helps API clients compared with ad hoc error JSON

## Teaching

Spring's `ProblemDetail` models RFC 9457. Its media type is `application/problem+json`, and extra properties are allowed. The standard members:

| Member | What it holds |
| --- | --- |
| `type` | A URI that names the kind of problem, so programs can branch on it |
| `title` | A short summary of the kind of problem |
| `status` | The HTTP status code |
| `detail` | An explanation of this occurrence, for people |
| `instance` | A URI that identifies this occurrence |

```
ProblemDetail pd = ProblemDetail.forStatusAndDetail(
    HttpStatus.NOT_FOUND, "Workshop 99 not found");
pd.setTitle("Workshop not found");
pd.setType(URI.create("https://example.com/problems/workshop-not-found"));
pd.setProperty("workshopId", 99);
```

Returning a `ProblemDetail` from a handler sets the status and body.

Framework exceptions such as validation failures or a wrong method can use the same format. Set the Boot property:

```
spring.mvc.problemdetails.enabled=true
```

A validation failure then answers `400`, and the body uses the problem detail members; there is no `type` member, so the type is `about:blank`, and the default body names no fields.

To add field errors, extend `ResponseEntityExceptionHandler` in your advice and override its handler.

The practice terminal takes these commands. Run them in order, and before the second POST predict the status, the `Content-Type` and the members of the body.

| Command | What it does |
| --- | --- |
| `java -jar app.jar` | Starts the app with Boot's default error body |
| `java -jar app.jar --spring.mvc.problemdetails.enabled=true` | Starts the app with problem details on for framework errors |
| `curl -i -X POST localhost:8080/workshops -H "Content-Type: application/json" -d '{}'` | Sends an empty JSON object, which fails validation, and prints the status line and headers before the body |

A mobile app must show a special message when a booking fails because a workshop is full, and a generic message otherwise. The question is what it can safely branch on:

| Signal | Safe to branch on? |
| --- | --- |
| The words inside `detail` | No: that text is for people and can be reworded or translated |
| The length of the response body | No: length has no meaning |
| The order of the JSON fields | No: field order has no contract |
| A stable `type` URI | Yes: it names the kind of problem and does not change with the wording |

## Recap

- `ProblemDetail` models RFC 9457 with `type`, `title`, `status`, `detail` and `instance`.
- `spring.mvc.problemdetails.enabled=true` covers framework exceptions.
- One standard shape lets clients parse every error the same way, and a stable `type` is what they branch on.

The Quick reference keeps this syntax handy.

## Cheat sheet

Use the factory shown in the reading, with the status for a conflict. After creating the problem, add two more lines: one sets the title, and the other adds the extra property.

Use the command box under the log. After each POST, compare the `Content-Type` header and the member names in the body; the status is the same both times.

Each TODO is one problem that still has no type. The type is a URI that names the kind of problem; look at how the reading builds one, and make the two different.

Quick reference Close Cheat sheet ProblemDetail calls, media type and property from this topic, with generic examples Command or syntaxWhat it doesExample `ProblemDetail.forStatusAndDetail(status, detail)`Creates a problem with that status and a detail message`ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Name is missing")` `pd.setProperty(name, value)`Adds an extra member to the problem`pd.setProperty("orderId", 7)` `application/problem+json`The media type of a problem detail responseA `Content-Type` header `spring.mvc.problemdetails.enabled=true`Gives Spring MVC's own exceptions the problem detail shapeIn `application.properties` `curl -i`Prints the status line and headers before the body`curl -i localhost:8080/orders` The practice editors on this page check code against each task's checklist; they do not compile or run it. The practice terminal answers with canned responses.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot 4.1 reference: Servlet web applications
- Spring Framework 7.0 reference: Error Responses
- RFC 9457: Problem Details for HTTP APIs

## Static interaction alternatives

### predict

Question: one service returns {"error":"nope"}, another {"message":"bad","code":12} and a third {"errors":["x"]}. A client calls all three. What would a shared standard give the client? Options: fewer errors overall; automatic retries on every failure; one known JSON shape with type, title, status and detail; encrypted error messages. Answer: one known JSON shape. A client can parse every error the same way, because RFC 9457 problem details is a format, not a way to prevent failures, retry or encrypt.

### explore

Practice editor. Starter, ApiErrors.java: an @ExceptionHandler(WorkshopFull.class) method full(WorkshopFull e) that returns a ProblemDetail. A TODO above the line var pd = ___ is to replace ___ with a 409 problem with a detail; a TODO to set the title Workshop full; and a TODO to add the workshopId property, above return pd. Run checks the code against the three checklist items; it does not compile or run it.

### terminal

Practice terminal for a workshops app, with canned responses. java -jar app.jar starts it with the default error body. java -jar app.jar --spring.mvc.problemdetails.enabled=true starts it with problem details on. curl -i -X POST localhost:8080/workshops -H "Content-Type: application/json" -d '{}' prints 400 with application/json and the default Boot error body (timestamp, status, error, path) when the setting is off, and 400 with application/problem+json and the members title, status, detail and instance when it is on.

### explore

Practice editor. Starter, ApiErrors.java: two handlers that return a ProblemDetail, full(WorkshopFull e) with status 409 and cancelled(SessionCancelled e) with status 410, each with a detail from the exception's message. A TODO above each return pd line is to give that problem a type URI, and the cancelled one must have its own. Run checks the code against the two checklist items; it does not compile or run it.
