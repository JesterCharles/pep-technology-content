# Global error handling

## Objectives

- Handle a custom not-found exception and validation failures for all controllers in one @RestControllerAdvice with @ExceptionHandler methods
- Predict which handler runs for a thrown exception when local and global handlers both match
- Return error responses that never expose stack traces or internal details to the client while logging them on the server

## Teaching

`@RestControllerAdvice` gives every controller shared handlers, so each error maps to one response in one place.

```
@RestControllerAdvice
class BillingErrors {
  @ExceptionHandler(CardDeclined.class)
  @ResponseStatus(HttpStatus.PAYMENT_REQUIRED)
  ProblemBody declined(CardDeclined e) {
    return new ProblemBody(e.getReason());
  }
}
```

Throw domain exceptions from the service (custom exceptions like those you wrote in Java Foundations); here you decide which response each one becomes. Validation failures can be handled the same way, through `MethodArgumentNotValidException`.

Spring checks the throwing controller first, then one advice class after the other. Inside one class it prefers the closest exception match, so a handler for `WorkshopNotFound` beats one for `RuntimeException`. Across classes, the first class with any match answers. So keep the handlers in one class, or mark the class with the specific ones `@Order(1)` so that it is asked first.

A catch-all handler for `Exception` protects clients from stack traces. It also catches Spring's own errors, such as a validation 400, so give those their own handlers first. Log the details on the server, and return a generic message:

```
log.error("Unhandled error", e);
return new ErrorBody("Something went wrong");
```

A handler that sends `e.toString()` or the stack trace "to make debugging easier" hands internals to every client. Those details belong in the server log, where developers can find them.

A safe catch-all does three things:

| It | Why |
| --- | --- |
| Logs the exception on the server | The log is where the stack trace belongs |
| Returns one fixed, generic message | A client needs to know the request failed, not how |
| Sets a server-error status | A body returned from a handler answers 200 unless a status is set |

## Recap

- `@RestControllerAdvice` shares handlers across all controllers.
- A local handler outranks advice. Inside one advice class the closest exception type wins; between classes, `@Order` decides which is asked first.
- Log details on the server; never send stack traces to clients.

The Quick reference keeps this syntax handy.

## Cheat sheet

Compare the first line of `BillingErrors` with the first line of your class. Each TODO sits above the line it changes: the annotations go above the method, and the message goes into the `ErrorBody`.

Change one answer at a time and read which handler answered. Say which handler answered, then ask what outranks the one you want, and whether the one you want exists.

Each TODO is one row of the table above. Look at what the handler returns and what it never does: where do the details go, and what is the response status when nothing sets one?

Quick reference Close Cheat sheet Error handling annotations and rules from this topic, with generic examples Command or syntaxWhat it doesExample `@RestControllerAdvice`Shares its handlers with every controllerOn `class ShopErrors` `@ExceptionHandler(X.class)`Marks the method that answers that exception`@ExceptionHandler(OrderMissing.class)` `@ResponseStatus(HttpStatus.X)`Sets the status of a handler's response`@ResponseStatus(HttpStatus.GONE)` `ResponseEntity.status(n).body(x)`Sets the status and body in code`ResponseEntity.status(409).body(msg)` Order of handlersA controller's own handler first, then the advice classes by `@Order`; inside one class, the closest exception type winsA handler for `OrderMissing` beats one for `RuntimeException` Catch-all for `Exception`Protects clients from internals; also catches Spring's own errorsGive framework errors their own handlers first The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Servlet web applications
- Spring Framework reference: Controller Advice
- Spring Framework reference: Exceptions

## Static interaction alternatives

### predict

Question: a controller SeatController has its own @ExceptionHandler for SeatTaken that answers 409 with the body "local", and a @RestControllerAdvice class ApiErrors has an @ExceptionHandler for SeatTaken that answers 409 with the body "global". The controller throws SeatTaken. Which handler answers? Options: the global one because advice is always checked first; both, with their bodies joined; neither, because startup fails on the duplicate; the local one in the controller. Answer: the local one. A controller's own @ExceptionHandler is checked before any advice.

### explore

Practice editor. Starter, ApiErrors.java: a TODO above the class to apply it to every controller; the class ApiErrors with a comment that ErrorBody has one String field; two TODOs above a method notFound(WorkshopNotFound e) that returns ErrorBody, one to handle WorkshopNotFound and one to answer status 404; and inside the method a TODO to build the ErrorBody from the exception's message, above return null. Run checks the code against the four checklist items; it does not compile or run it.

### explore

Practice editor. Starter, CatchAll.java: a @RestControllerAdvice class CatchAll with a Logger field named log and an @ExceptionHandler(Exception.class) method handleAll(Exception e) that returns ErrorBody. A TODO above the method is to answer with status 500; a TODO in the body is to log the exception on the server; a TODO above the return line is to return a generic message, because the line currently returns new ErrorBody(e.toString()). Run checks the code against the three checklist items; it does not compile or run it.
