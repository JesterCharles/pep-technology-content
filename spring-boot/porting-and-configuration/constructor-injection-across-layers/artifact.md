# Constructor injection across layers

## Objectives

- Wire a controller to a service and the service to a repository interface through final constructor fields with no @Autowired field injection
- Unit-test the service with a hand-written fake repository passed to its constructor, without starting Spring
- Explain how depending on the repository interface lets the in-memory implementation be replaced by a JPA repository later without changing the service

## Teaching

Field injection is new here, so guess; the next activity explains.

Two classes wire their dependencies differently:

```
@Service class FieldService {
  @Autowired private OrderRepository repo;
}
@Service class ConstructorService {
  private final OrderRepository repo;
  ConstructorService(OrderRepository repo) { this.repo = repo; }
}
```

You write a unit test with no Spring context and a fake repository.

Each layer holds the next as a `final` field, set in the only constructor: controller to service, service to repository interface, like ConstructorService in Activity 1.

The service depends on the interface, `WorkshopRepository`, not on `InMemoryWorkshopRepository`. Spring injects whichever single implementation is a bean.

Avoid `@Autowired` fields: they hide the dependency, cannot be `final`, and leave the object half-built without Spring.

With constructor injection, a unit test is plain Java. A hand-written fake, like those in Java Foundations' test doubles topic, implements the interface:

```
class FakeRates implements RateRepository {
  public double rateFor(String code) { return 1.5; }
}

var prices = new PriceService(new FakeRates());
```

Next month, the team replaces the in-memory repository with a JPA repository (database storage, next module). `WorkshopService` depends on the `WorkshopRepository` interface.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- Every layer takes the next through one constructor into a `final` field.
- Depend on the repository interface, not an implementation.

## Cheat sheet

Where to act: Start at the two field lines.

Next step: Think about which type the service should know: the behavior it needs, or one storage choice?

Printed alternative: Replace field injection with a final field of the repository interface type, assigned in a constructor. Starter file: `Workshops.java`.

Where to act: Replace the first `___`.

Next step: The constructor you wrote earlier tells you what to pass.

Another hint Hint 2 of 2 for Activity 3

Where to act: Replace the second `___`.

Next step: The task says how many workshops the fake holds. Which assertion compares that expected number with what `all()` returned?

Printed alternative: Create the service with a fake repository and assert the result size, with no Spring context. Starter file: `WorkshopServiceTest.java`.

- No `@Autowired` is needed with a single constructor.
- Controller to service to repository, never the reverse.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html
- https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html
- https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** Having no constructor is what makes `FieldService` hard to test: nothing sets the field.
- **B. Not this one:** A plain test has no Spring container, so nothing fills the field.
- **C. Not this one:** A service is plain Java. Only the wiring needs the container.
- **D. Correct answer:** Right. `FieldService` has no way to accept a fake without special tools or starting Spring.

### terminal

**Printed alternative:** Replace field injection with a final field of the repository interface type, assigned in a constructor. Starter file: `Workshops.java`.

### terminal

**Printed alternative:** Create the service with a fake repository and assert the result size, with no Spring context. Starter file: `WorkshopServiceTest.java`.

### mcq

**Why each option is right or wrong**

- **A. Correct answer:** Right. The service only knows the interface, so the storage choice stays outside it.
- **B. Not this one:** The change is right but the reason is not: Spring never rewrites your class. The service is untouched because it depends only on the interface.
- **C. Not this one:** Spring injects by the declared interface type. Naming the JPA class would undo the benefit of depending on the interface.
- **D. Not this one:** Queries belong in the repository. The service keeps calling the same interface.
