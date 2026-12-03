# Java review: core language, HTTP with Javalin, testing

## Objectives

- Retrieve core language rules for types, control flow, methods and classes to predict a program's output
- Trace a Javalin request through route, handler and status code
- Choose the right assertion or test double for a unit test

## Teaching

In Javalin 7 you register routes inside `config.routes` when you create the app. A route pairs an HTTP method and a path with a handler, a lambda that receives a `Context` named `ctx`.

When a request arrives, Javalin finds the endpoint whose method and path match. `{id}` matches one path segment, and `ctx.pathParam("id")` reads it. The handler builds the response: `ctx.result(...)` sets the body and `ctx.status(201)` sets the status; if it sets none, the status stays 200. If no endpoint and no static file matches, the answer is 404.

The app

```
var app = Javalin.create(config -> {
    config.routes.get("/books/{id}",
        ctx -> ctx.result("Book "
            + ctx.pathParam("id")));
    config.routes.post("/books",
        ctx -> {
            ctx.status(201);
            ctx.result("Created");
        });
}).start(7070);
```

Pick the assertion from the behavior:

| Behavior | Assertion |
| --- | --- |
| A returned value | `assertEquals(expected, actual)` |
| A yes-or-no condition | `assertTrue` |
| A call that must be refused | `assertThrows(Type.class, () -> call)` |

Pick the double from the dependency:

| Dependency | Test double |
| --- | --- |
| A fixed answer | A stub, or a mock with `when(...).thenReturn(...)` |
| Data saved and read back | An in-memory fake |
| An outgoing call you cannot see in a return value | A mock with `verify` |

## Recap

- `==` compares references and `equals` compares content; `int` division drops the fraction; trace loops value by value.
- In Javalin 7, `config.routes` pairs a method and path with a handler; `ctx.pathParam`, `ctx.result` and `ctx.status` read the request and build the response.
- A handler that sets no status answers 200; no matching endpoint answers 404 with the default settings.
- Assert on returned values with `assertEquals`, on conditions with `assertTrue`, on refusals with `assertThrows`; verify only interactions you cannot observe otherwise.

The Quick reference keeps this syntax handy.

## Cheat sheet

The method and path choices in the tracer. Pick the combination that exactly matches the first route, then the one that matches the second; read which status each handler sets or leaves.

Another hint Another hint, 2 of 2 for Activity 2

The tracer, for the last status in the list. Choose a method and path pair that no route in the app registers, for example the right path with the wrong method, and see what Javalin answers.

The `if` inside `discount`. Decide what the method does for an unknown code: does it return something to compare, or refuse the call? Then decide what the repository must answer for that path to run.

Quick reference Close Cheat sheet Core Java, Javalin 7 and test syntax from this review, with generic examples SyntaxWhat it doesExample `==` on objectsCompares references`"pep" == new String("pep")` is `false`: different objects `equals`Compares characters`"pep".equals(new String("pep"))` is `true`: same characters `int` divisionDrops the fraction`7 / 2` is `3` `config.routes.get(path, handler)`Registers a GET route inside `Javalin.create(config -> { … })``config.routes.get("/items/{id}", ctx -> ctx.result(ctx.pathParam("id")));` `config.routes.post(path, handler)`Registers a POST route`config.routes.post("/items", ctx -> ctx.status(201));` `assertEquals(expected, actual)`Checks a returned value`assertEquals(expected, actual);` `assertThrows(Type.class, () -> call)`Checks that a call is refused with that exception type`assertThrows(IllegalArgumentException.class, () -> call());` `when(...).thenReturn(...)`Gives a mock a fixed answer`when(repo.find("A")).thenReturn(item);` `verify(mock)`Checks an outgoing call on a mock`verify(mailer).send("to@example.com", "text");`

## Sources

Claims on this page were checked against these official sources, retrieved 2026-12-03 (Javalin 7.2.3, JUnit 6.1.3, Mockito 5.24.0). The request tracer follows only the two routes shown; it is not Javalin.

- Java Language Specification, Java SE 25
- Java SE 25 API: Object
- Javalin documentation
- JUnit User Guide: Assertions
- Mockito 5 API: class Mockito

## Static interaction alternatives

### predict

Question: a method countOdd(int limit) counts the odd values of i in a for loop from 0 while i < limit. main sets String a = "pep" and String b = new String("pep"), then prints a == b, a.equals(b) and countOdd(5) / 2. What are the three printed lines? Options: false, true, 1; true, true, 1; false, true, 1.5; false, true, 2. Answer: false, true, 1. new String creates a separate object, so ==, which compares references, is false while equals, which compares characters, is true. The loop visits 0 to 4 and counts 1 and 3, so countOdd(5) is 2, and 2 / 2 is 1.

### explore

Request tracer for the Javalin app on this page. GET /books/42 matches config.routes.get with path parameter id equal to 42; the handler sets the body Book 42 and no status, so the response is 200 OK. POST /books matches config.routes.post; the handler calls ctx.status(201) and sets the body Created, so the response is 201 Created. GET /books, DELETE /books/42, POST /books/42 and GET or POST /authors/7 match no endpoint, so Javalin answers 404 Not Found by default (prefer405over404 is false). Task: send requests until 200, 201 and 404 have all been seen.

### mcq

Question: which test body fits a test of PriceService.discount for a code that does not exist? Options: a mock CouponRepository, a PriceService built with it, then assertThrows(IllegalArgumentException.class, () -> service.discount("NOPE")); a PriceService built with null, then assertEquals(0, service.discount("NOPE")); a mock CouponRepository, a call to discount("NOPE") on a new PriceService, then verify(coupons).find("NOPE"); a mock CouponRepository, a PriceService built with it, then assertTrue(service.discount("NOPE") < 0).
