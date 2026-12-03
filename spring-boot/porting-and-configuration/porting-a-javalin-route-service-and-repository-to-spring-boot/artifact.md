# Applying Spring MVC: Controllers and Error Handling

## Objectives

- Port the Java Foundations Javalin route, service and in-memory repository to a Spring Boot controller, @Service and @Repository with the same JSON responses
- Replace Javalin exception mapping with a Spring handler that returns the same 400 and 404 responses
- Verify the port by running the same requests against both versions and comparing status codes and bodies

## Teaching

The old app wired its layers by hand in `main` and registered the route on a Javalin instance:

```
var repo = new InMemoryToolRepository();
var service = new ToolService(repo);
Javalin.create(config -> {
  config.routes.get("/tools/{id}", ctx ->
    ctx.json(service.get(Long.parseLong(
      ctx.pathParam("id")))));
}).start(7070);
```

In Spring, each of those lines becomes an annotation or a parameter:

| Javalin | Spring |
| --- | --- |
| `new InMemoryToolRepository()` in `main` | `@Repository` on the class |
| `new ToolService(repo)` | `@Service` on the class, with the repository as a constructor parameter |
| `config.routes.get(path, ctx -> …)` | `@GetMapping(path)` on a method of a `@RestController` |
| `ctx.pathParam("id")` and `Long.parseLong` | A `@PathVariable long id` parameter |
| `ctx.json(value)` | `return value;` |

The service and repository method bodies never touched Javalin, so they stay as they are.

The Javalin version still runs on port 7070 and your port on 8080, so the same request can go to both.

`curl -i` prints the status line and headers before the body; plain `curl` prints only the body, which hides the status.

The old app mapped its two exceptions inside the `Javalin.create` block:

```
config.routes.exception(ToolNotFound.class,
  (e, ctx) -> ctx.status(404)
    .json(new Err(e.getMessage())));
config.routes.exception(
  NumberFormatException.class,
  (e, ctx) -> ctx.status(400)
    .json(new Err("id must be a number")));
```

| Javalin | Spring |
| --- | --- |
| `config.routes.exception(X.class, …)` | `@ExceptionHandler(X.class)` on a controller method |
| `ctx.status(n)` | `@ResponseStatus(HttpStatus.…)` on that method, or a `ResponseEntity` return |
| `ctx.json(body)` | `return body;` |

Here is one on a different case, in the `ResponseEntity` shape:

```
@ExceptionHandler(ToolOnLoan.class)
ResponseEntity<Err> onLoan(ToolOnLoan e) {
  return ResponseEntity
    .status(HttpStatus.CONFLICT)
    .body(new Err(e.getMessage()));
}
```

A non-numeric id now fails while Spring converts the path variable, which throws `MethodArgumentTypeMismatchException`, with the `NumberFormatException` further down its cause chain. A handler matches an exception or any of its causes, so either type works. Handlers in a controller cover only that controller.

## Recap

- The service and repository keep their method bodies; `@Repository` and `@Service` plus a constructor parameter replace the wiring in `main`.
- `@GetMapping` with a `@PathVariable` replaces the route lambda, and the return value replaces `ctx.json`.
- An exception nothing handles answers 500 with Spring Boot's default error body.
- `@ExceptionHandler` with `@ResponseStatus` (or a `ResponseEntity`) replaces `config.routes.exception`.
- A port is finished when both versions give the same status and body; `curl -i` shows both.

The Quick reference keeps this syntax handy.

## Cheat sheet

Each TODO is one row of the table; the controller's field and constructor are already done. Which type should the service's constructor ask for: the interface the field holds, or the in-memory class?

Only the port changes between the two commands. What makes curl show the status line, and which ids does the service not know?

Port each `config.routes.exception` line with the table; the Quick ref lists the `HttpStatus` names. Which status does each Javalin line set, and what does it put in the body?

Quick reference Close Cheat sheet Spring port annotations and curl options from this topic, with generic examples Command or syntaxWhat it doesExample `@Repository`Marks a data-access class as a Spring beanOn `class InMemoryLampRepository` `@Service`Marks a service class as a Spring beanOn `class LampService` A constructor parameterSpring passes the bean in when it builds the class`LampService(LampRepository repo)` `@GetMapping("/path/{id}")` with `@PathVariable`Sends GET requests to a method and binds the path part to a parameter`@GetMapping("/lamps/{id}")` and `@PathVariable long id` `@ExceptionHandler(X.class)`Runs a method when `X` is thrown in this controller`@ExceptionHandler(LampBroken.class)` `@ResponseStatus(HttpStatus.NAME)`Sets the status a handler answers with`@ResponseStatus(HttpStatus.CONFLICT)` `HttpStatus` namesThe constant for a status code`BAD_REQUEST` is 400, `NOT_FOUND` is 404, `CONFLICT` is 409 `curl -i url`Prints the status line and headers before the body`curl -i localhost:8080/lamps/1` The practice editors on this page check code against each task's checklist; they do not compile or run it. The practice terminal answers with canned responses.

## Sources

Checked against these live sources on 2026-11-30.

- Spring guide: Building a RESTful Web Service
- Spring Boot reference: Servlet web applications
- Spring Framework reference: Mapping requests
- Spring Framework reference: Exceptions
- Javalin documentation

## Static interaction alternatives

### predict

Question: your Spring port of the tool library answers GET /tools/{id}, and its service throws ToolNotFound for an id it does not know, but nothing handles that exception yet. What does a client get for GET /tools/57? Options: a 404 with Javalin's error body; a 500 with Spring Boot's default error body; a 200 with an empty body; the app fails to start because ToolNotFound has no handler. Answer: a 500 with Spring Boot's default error body. An exception nothing handles reaches Spring Boot's error handling, which answers 500 with its own JSON. Spring reads no meaning from an exception's name, a thrown exception never becomes a normal 200, and handlers are optional, so the app starts.

### explore

Practice editor. Starter, Tools.java: a TODO above InMemoryToolRepository to mark it with the data-access stereotype; a TODO above ToolService to make it a service bean; ToolService with a final ToolRepository field and a constructor with no parameters that builds an InMemoryToolRepository, with a TODO to take the repository as a constructor parameter; and a finished @RestController ToolController with a ToolService field and constructor, plus a TODO for GET /tools/{id} returning that tool. Run checks the code against the four checklist items; it does not compile or run it.

### terminal

Practice terminal for the Javalin app on localhost:7070 and the Spring port on localhost:8080, with canned responses. With curl -i, a missing tool such as /tools/57 prints 404 and {"error":"tool 57 not found"} from Javalin but 500 and Spring Boot's default error body from the port; a non-numeric id such as /tools/hammer prints 400 from both, with {"error":"id must be a number"} from Javalin and Spring Boot's default error body from the port. Without -i only the body prints.

### explore

Practice editor. Starter, ToolController.java: a @RestController ToolController, a comment that its field, constructor and GET route are as ported in Activity 2, a TODO to port the ToolNotFound mapping (404), and a TODO to port the bad-id mapping (400). Run checks the code against the two checklist items; it does not compile or run it.
