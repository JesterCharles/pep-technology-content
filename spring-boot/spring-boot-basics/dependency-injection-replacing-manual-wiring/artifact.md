# Dependency injection replacing manual wiring

## Objectives

- Replace the manual new-based wiring of a controller, service and repository with Spring-managed components that receive their dependencies through constructors
- Predict the startup outcome when a required bean is missing or when two beans match one injection point, and resolve the ambiguity with @Primary or @Qualifier
- Explain why constructor injection keeps a class testable with plain new in a unit test

## Teaching

Spring wiring is new here, so guess; the next activity explains.

Your handler builds its own collaborators:

```
var repo = new InMemoryWorkshopRepository();
var service = new WorkshopService(repo);
var controller = new WorkshopController(service);
```

You mark the three classes as Spring components and delete those lines. Each class now asks for what it needs through its constructor.

Spring finds classes marked with stereotype annotations, labels that name a class's role, such as `@RestController`, `@Service` and `@Repository`. Each one becomes a bean in the container.

A class states its dependencies as constructor parameters and keeps them in `final` fields. With a single constructor, no `@Autowired` is required.

```
@Service
class WorkshopService {
  private final WorkshopRepository repo;
  WorkshopService(WorkshopRepository repo) { this.repo = repo; }
}
```

Because the dependency is a plain parameter, a unit test can pass a fake with `new`, with no Spring at all.

The container resolves each constructor parameter by type at startup, so wiring problems stop the app before it serves a request.

- No matching bean: startup fails naming the missing type.
- Two matching beans: startup fails because the injection point is ambiguous.
- Fix for ambiguity: mark one bean `@Primary`, or name the wanted bean with `@Qualifier` at the injection point.

JPA is taught in a later module; here it is just a second repository.

A class uses field injection: Spring sets a field directly, as in `@Autowired private ReportRepository repo;`, so no constructor takes it. A colleague wants to unit-test it without starting Spring, using a fake repository.

A plain unit test builds the object itself: `new ReportService(new FakeReportRepository())`.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- Stereotype annotations register beans; constructors declare what each bean needs.
- Missing or ambiguous beans stop startup with a message naming the problem.
- Constructor injection lets a unit test call `new` with a fake.

## Cheat sheet

Where to act: Start at the line with `new WorkshopService`.

Next step: That line must go; think about what replaces it so the field still gets a value.

Another hint Hint 2 of 2 for Activity 2

Where to act: Look at the constructor signature in the teaching panel.

Next step: The parameter type is what the container uses to find the bean.

Printed alternative: Change the class so the container supplies `WorkshopService` through a constructor, with a final field and no `new` call. Starter file: `WorkshopController.java`.

Where to act: Change the Beans present control first.

Next step: Decide how many repository beans exist; with two, you must also pick a resolution.

Printed alternative: None present fails: no qualifying bean. Both present with no resolution fails: expected single matching bean but found 2. Both present with @Primary on the JPA bean or a @Qualifier naming it succeeds. Only the JPA bean present succeeds.

Where to act: The `___` line.

Next step: The constructor you wrote in Activity 2 is how the fake gets in.

- One constructor needs no `@Autowired`.
- Ambiguity: `@Primary` for a default, `@Qualifier` at the injection point.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html
- https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html
- https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html
- https://docs.spring.io/spring-framework/reference/core/beans/basics.html
- https://jakarta.ee/specifications/dependency-injection/2.0/

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** Constructor parameters are filled by the container, so the service is not null.
- **B. Not this one:** The point of the change is that your code no longer calls `new` for these beans.
- **C. Correct answer:** Right. The container builds the graph in dependency order and injects through constructors.
- **D. Not this one:** The JVM creates nothing by itself. The Spring container does this.

### terminal

**Printed alternative:** Change the class so the container supplies `WorkshopService` through a constructor, with a final field and no `new` call. Starter file: `WorkshopController.java`.

### explore

**Printed alternative:** None present fails: no qualifying bean. Both present with no resolution fails: expected single matching bean but found 2. Both present with @Primary on the JPA bean or a @Qualifier naming it succeeds. Only the JPA bean present succeeds.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** That works but is slow, and it is the opposite of a plain unit test.
- **B. Not this one:** `@Primary` belongs on a bean and does not change how a test can supply a value.
- **C. Not this one:** A shared static dependency makes tests order-dependent and hides the requirement.
- **D. Correct answer:** Right. A constructor parameter lets the test pass the fake directly, with no container.

### terminal

**Printed alternative:** Replace the placeholder so the test builds the controller with `new`, passing a `FakeWorkshopService` through its constructor, without starting Spring. The starter is the test shown in the editor; this reading does not include a finished answer.

### explore

**Printed alternative:** Record the exception name that the simulated run reports for the field-injected version.
