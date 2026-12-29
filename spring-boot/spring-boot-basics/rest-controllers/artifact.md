# REST controllers

## Objectives

- Write a @RestController with @GetMapping and @PostMapping methods that return Java records serialized as JSON
- Map a Javalin route and handler from Java Foundations to the equivalent Spring MVC controller method and request mapping
- Send GET and POST requests to a running controller with curl and read each response

## Teaching

Four annotations turn a class into an HTTP API:

| Annotation | What it does |
| --- | --- |
| `@RestController` on the class | Every method's return value becomes the response body. Records and lists are written as JSON; a `String` goes out as plain text. |
| `@GetMapping("/path")` | Sends GET requests for that path to the method. |
| `@PostMapping("/path")` | Sends POST requests for that path to the method. |
| `@RequestBody` on a parameter | Reads the JSON request body into that parameter's type. |

A record gives the JSON its shape: each component becomes a field. The workshops controller:

```
record Workshop(String code, int seats) {}

@GetMapping("/workshops")
List<Workshop> all() {
  return service.all();
}

@PostMapping("/workshops")
Workshop add(@RequestBody Workshop w) {
  return service.add(w);
}
```

A GET and a POST can share a path: Spring picks the method by HTTP method and path together.

From a terminal, `curl` sends a request and prints the response body.

| Part | What it does |
| --- | --- |
| `curl url` | Sends a GET to the URL. |
| `-d 'json'` | Sends that text as the request body. With a body, curl sends a POST. |
| `-H "Content-Type: application/json"` | Says the body is JSON. Without it, Spring does not read the body and answers 415. |
| `-X POST` | Names the method outright; optional once `-d` is there. |

Against a rooms API, a GET and then a POST (`\` continues the command on the next line):

```
curl localhost:8080/rooms
curl localhost:8080/rooms \
  -H "Content-Type: application/json" \
  -d '{"name":"Lab 2","seats":16}'
```

Porting a Javalin route is a fixed set of swaps:

| Javalin | Spring |
| --- | --- |
| `config.routes.post("/items", ctx -> …)` | `@PostMapping("/items")` on a method |
| The lambda body | The method body |
| `ctx.bodyAsClass(Item.class)` | A parameter marked `@RequestBody`, of type `Item` |
| `ctx.json(value)` | `return value;`, with the value's type as the return type |

## Recap

- Mark a class `@RestController`, so each method's return value becomes the response body, as JSON for records and lists.
- Map methods with `@GetMapping` and `@PostMapping`; Spring picks one by HTTP method and path together.
- Shape JSON with a record, and read a JSON request body with `@RequestBody`.
- Call an API with `curl`: a plain URL sends GET, and a body with the JSON content type sends a POST.
- Port a Javalin route: the path moves into an annotation, `ctx.bodyAsClass` becomes `@RequestBody`, and `ctx.json(value)` becomes `return value;`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top, with the workshops example beside you. Each TODO needs one row of the table. Which annotation turns the class into a REST controller, and which one lets the POST method read the booking?

The rooms example shows both requests. The GET needs only the URL. The POST needs a body and the header that says the body is JSON.

Each TODO is one row of the swap table. Once nothing reads `ctx`, the method no longer needs it: what should it take, and what should it return?

Quick reference Close Cheat sheet Controller annotations and curl options from this topic, with generic examples Command or syntaxWhat it doesExample `@RestController`Return values become the response body: JSON for records and lists, plain text for a `String`On `class TeamController` `@GetMapping("/path")`Sends GET requests for the path to a method`@GetMapping("/teams")` `@PostMapping("/path")`Sends POST requests for the path to a method`@PostMapping("/teams")` `@RequestMapping("/path")` on the classA path every method in the class starts from`@RequestMapping("/teams")` `@RequestBody Type name`Reads the JSON request body into the parameter`@RequestBody Team team` `record Name(components) {}`A JSON shape: each component is a field`record Team(String name, int size) {}` `curl url`Sends a GET and prints the response body`curl localhost:8080/teams` `-H "Content-Type: application/json" -d 'json'`Sends a JSON body; with a body, curl sends a POST`-d '{"name":"Ops","size":4}'` `-i`Prints the status line and headers before the body`curl -i localhost:8080/teams` `415 Unsupported Media Type`The body was sent without a content type the method readsA POST with `-d` but no JSON header The practice editors on this page check code against each task's checklist; they do not compile or run it. The practice terminal answers with canned responses.

## Sources

Checked against these live sources on 2026-11-30.

- Spring guide: Building a RESTful Web Service
- Spring Boot reference: Servlet web applications
- Spring Framework reference: Mapping requests
- Javalin documentation
- Spring Boot reference: JSON

## Static interaction alternatives

### predict

Question: a client sends GET /workshops to a @RestController whose @GetMapping("/workshops") method returns service.all() as a List of Workshop. What does the client get back? Options: a view template named after the method; an empty body, because nothing calls ctx.json; JSON for the list, with status 200; a 404, because no route was registered in main. Answer: JSON for the list, with status 200. A @RestController writes the return value to the response body as JSON, and a normal return answers 200. Choosing a view is what a plain @Controller does; Spring writes the returned value itself; and annotated handler methods are found when the application starts.

### explore

Practice editor. Starter, BookingController.java: a TODO to declare the Booking record with a long id and a String email; a TODO above the class to mark it as a REST controller; the class with a BookingService field set by its constructor, and a comment that BookingService has all() and save(Booking); a TODO for GET /bookings returning every booking; and a TODO for POST /bookings saving the posted booking and returning it. Run checks the code against the four checklist items; it does not compile or run it.

### terminal

Practice terminal for the workshops API on localhost:8080, with canned responses. curl localhost:8080/workshops prints [{"code":"SB-101","seats":12},{"code":"SB-102","seats":20}]. A POST to localhost:8080/workshops with -H "Content-Type: application/json" and a JSON body such as -d '{"code":"SB-201","seats":8}' prints the saved workshop, {"code":"SB-201","seats":8}. The same POST without the content type header prints a 415 Unsupported Media Type error; a POST with no body, a body that is not JSON, or one without a number of seats prints a 400 Bad Request error.

### explore

Practice editor. Starter, RoomController.java: a @RestController with a RoomService field set by its constructor (a comment notes that RoomService.add(Room) returns the saved room), the original Javalin route in a comment, and a method void add(Context ctx) whose body calls ctx.json on service.add(ctx.bodyAsClass(Room.class)). Three TODOs mark where the POST /rooms mapping goes, the parameter line to change so the Room comes from the JSON body, and the body line to change so the method returns what the service adds. Run checks the code against the three checklist items; it does not compile or run it.
