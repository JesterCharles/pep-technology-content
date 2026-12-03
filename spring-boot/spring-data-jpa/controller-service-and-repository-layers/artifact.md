# Controller, service and repository layers

## Objectives

- Assign each responsibility of a described feature (HTTP mapping, business rule, persistence) to the controller, service or repository layer
- Refactor a controller that calls the repository directly so that it calls a service that owns the business rule
- Explain why the controller depends on the service and the service on the repository interface, never the reverse

## Teaching

Each layer owns one kind of work and calls only the layer below it:

| Layer | Owns | Calls |
| --- | --- | --- |
| Controller | HTTP mapping, status codes, turning requests and responses into method calls | The service |
| Service | Business rules and transaction boundaries | Repositories |
| Repository | Reading and writing data | The database |

A useful test: would this code still be needed if a scheduled job called the same operation? If so, it does not belong in the controller.

Dependencies point down: the controller calls the service, and the service calls the repository, never the reverse. A service that imports HTTP types such as `HttpSession` can only run inside a web request. A plain value passed down keeps it callable from anywhere.

A controller that calls a repository directly tends to collect rules over time. The refactor is mechanical: move the rule into a service method, and make the controller call only that method.

```
@Service
class BookingService {
  private final BookingRepository bookings;
  private final WorkshopRepository workshops;
  // constructor
  Booking book(long workshopId, String email) { ... }
}
```

The service throws its own exception, such as `WorkshopFull`, when the rule fails; a later module shows how the web layer turns it into an HTTP status.

## Recap

- The controller handles HTTP, the service holds rules and transactions, and the repository handles data.
- Dependencies point down: controller to service to repository, never the reverse.
- A rule lives where every caller shares it: in the service.
- To move a rule, the controller keeps one service field and calls one service method.

The Quick reference keeps this syntax handy.

## Cheat sheet

Read each job against the table in the reading. Ask whether it is about HTTP, a rule of the business, or storage.

Look at what `HttpServletRequest` belongs to, and who else might call the service. If a scheduled job called this service, would it have a request to read?

Work through the TODOs from the top; the service in the reading already holds the rule. A thin controller needs one collaborator. What should the method body shrink to?

Quick reference Close Cheat sheet Layer annotations and dependency rules from this topic, with generic examples Command or syntaxWhat it doesExample `@RestController` classController layer: HTTP mapping and the response`class TeamController` `@Service` classService layer: business rules and transaction boundaries`class TeamService` Repository interfacePersistence layer: reads and writes data`interface TeamRepository extends JpaRepository<Team, Long>` Constructor injectionEach layer receives the layer below it`TeamController(TeamService service)` Dependency directionCalls go down onlyController, then service, then repository Scheduled-job testAsks who else will call this codeA job calls the service, never a controller The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring guide: Building a RESTful Web Service
- Spring Boot reference: Structuring your code
- Spring Framework reference: Classpath scanning and managed components

## Static interaction alternatives

### predict

Question: a team checks whether a workshop is full inside a controller, then adds a scheduled job that also books workshops. What goes wrong? Options: nothing, because controllers run first for everything; the rule gets copied or skipped in the new paths, because it lives in the HTTP layer; the database rejects the booking itself, because it already knows the full-workshop rule; Spring moves the check to the service automatically. Answer: the rule gets copied or skipped in the new paths. A scheduled job never goes through a controller, a database only knows the rules you put in it, and Spring never relocates your code.

### mcq

Question: a service class imports HttpServletRequest and reads a header to decide a discount. Which review comment fits? Options: read the header in the controller and pass a plain value down, because controller code runs faster; keep it in the service, because a service may use anything on the classpath; read the header in the controller and pass a plain value down, so a job or plain test can call the service; move it to the repository, because the lowest layer should see every request. Answer: the third. Dependencies point down, so the service stays callable without HTTP.

### explore

Practice editor. Starter, BookingController.java: a @RestController with BookingRepository and WorkshopRepository fields set by its constructor, and a POST /workshops/{id}/bookings method that looks the workshop up, throws WorkshopFull when it is full, and saves a new booking. Four TODOs sit above the fields, the constructor, the lookup and rule lines, and the return line. Run checks the code against the four checklist items; it does not compile or run it.
