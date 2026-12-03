# Dependency injection replacing manual wiring

## Objectives

- Replace the manual new-based wiring of a controller, service and repository with Spring-managed components that receive their dependencies through constructors
- Predict the startup outcome when a required bean is missing or when two beans match one injection point, and resolve the ambiguity with @Primary or @Qualifier
- Explain why constructor injection keeps a class testable with plain new in a unit test

## Teaching

Spring finds classes marked with a stereotype annotation and makes each one a bean in its container.

| Annotation | Role it names |
| --- | --- |
| `@RestController` | Answers HTTP requests |
| `@Service` | Holds business logic |
| `@Repository` | Stores and loads data |

A class states its dependencies as constructor parameters and keeps them in final fields. With a single constructor, no `@Autowired` is needed.

```
@Service
class WorkshopService {
  private final WorkshopRepository repo;
  WorkshopService(WorkshopRepository repo) {
    this.repo = repo;
  }
}
```

The container matches each constructor parameter to a bean by type at startup, so a wiring problem stops the app before it serves a request.

| Beans that match the parameter | Startup |
| --- | --- |
| None | Fails: `Parameter 0 of constructor in com.acme.workshops.WorkshopService required a bean of type 'com.acme.workshops.WorkshopRepository' that could not be found.` |
| One | Succeeds: that bean is injected. |
| Two | Fails: `Parameter 0 of constructor in com.acme.workshops.WorkshopService required a single bean, but 2 were found:` followed by both bean names, unless the parameter is named after one of the beans (Spring 6.1+ falls back to the parameter name). |

A scanned class's bean name is its class name starting lowercase. Two ways to settle a tie:

| Fix | Where it goes | Effect |
| --- | --- | --- |
| `@Primary` | On one bean's class | That bean is the default for every consumer. |
| `@Qualifier("beanName")` | At one injection point | Only that consumer gets the named bean. |

```
@Primary
@Service
class SmtpMailer implements Mailer {}

InvoiceService(
    @Qualifier("smsSender") Mailer m) {}
```

JPA is taught in a later module; here it is just a second repository.

|  | Field injection | Constructor injection |
| --- | --- | --- |
| How the dependency arrives | Spring sets the field after the object exists | The constructor receives it as a parameter |
| What `new` gives a plain test | An object with a null field, so `list()` throws `NullPointerException` | An object holding whatever you passed in |
| Can the field be `final`? | No | Yes |

`FakeWorkshopService` is a `WorkshopService` that returns one fixed workshop.

## Recap

- Stereotype annotations register beans; constructors declare what each bean needs.
- Missing or ambiguous beans stop startup with a message naming the problem.
- `@Primary` marks a default bean; `@Qualifier` names the bean one injection point needs.
- Constructor injection lets a unit test call `new` with a fake.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top, with the `WorkshopService` example beside you. Each TODO is one change to the class. Which annotation makes it a REST controller, and what must the constructor do with the service it receives?

Change the Beans present row first. Decide how many repository beans exist; with two, you must also pick a resolution.

The constructor you wrote in Activity 2 is how the fake gets in. A plain test builds the object itself. What does the controller's constructor need, and which class here can stand in for it?

Quick reference Close Cheat sheet Dependency injection syntax and startup failures from this topic, with generic examples Command or syntaxWhat it doesExample `@Service`, `@Repository`, `@RestController`Register the class as a bean through scanning`@Service class TaxRules` Constructor parameterNames what the bean needs; the container supplies it by type`InvoiceService(Mailer mailer)` `@Autowired`Needed only when a class has several constructors; mark the one to use`@Autowired InvoiceService(Mailer m)` `@Primary`Makes one bean the default when several match`@Primary @Service class SmtpMailer` `@Qualifier("beanName")`Names the bean one injection point needs`@Qualifier("smsSender") Mailer m` No matching beanStartup fails naming the missing type`Parameter 0 of constructor in com.acme.billing.InvoiceService required a bean of type 'com.acme.billing.Mailer' that could not be found.` Two matching beansStartup fails because the choice is ambiguous`Parameter 0 of constructor in com.acme.billing.InvoiceService required a single bean, but 2 were found:` `new` with a fakeA plain test builds the class itself`new InvoiceService(new FakeMailer())` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Spring beans and dependency injection
- Spring Framework reference: Dependency injection
- Spring Framework reference: Classpath scanning and managed components
- Spring Framework reference: Bean overview
- Jakarta Dependency Injection 2.0 specification

## Static interaction alternatives

### predict

Question: three Spring-managed classes, an in-memory room repository with no constructor parameters, a RoomService whose constructor takes a RoomRepository, and a RoomController whose constructor takes a RoomService. Whose constructor can finish first? Options: the repository's; the controller's, because it handles requests; whichever class comes first in the source file; none, because Spring creates every object first and fills the fields afterwards. Answer: the repository's. A constructor can finish only once every parameter exists, so Spring builds what a class asks for before the class itself.

### explore

Practice editor. Starter, WorkshopController.java: a TODO above the class to make Spring manage it as a REST controller; a private WorkshopService field built with new WorkshopService(new InMemoryWorkshopRepository()) under a TODO to keep it in a final field and stop building it; and a TODO for a constructor that receives the service. Run checks the code against the three checklist items; it does not compile or run it.

### explore

Practice editor. Starter, WorkshopControllerTest.java: a test class with one @Test method, listsWorkshopsWithoutSpring, that has a TODO above a line declaring a WorkshopController named controller with a ___ placeholder, then asserts that controller.list().size() is 1. Run checks the code against the checklist item; it does not compile or run it.
