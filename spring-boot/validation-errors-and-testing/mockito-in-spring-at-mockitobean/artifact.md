# Mockito in Spring: @MockitoBean

## Objectives

- Replace a service bean in a Spring test context with @MockitoBean and stub its behavior with when(...).thenReturn(...)
- Verify an interaction on a @MockitoBean and explain how it differs from a plain Mockito mock created without Spring
- Choose between a plain unit test with a fake, a @MockitoBean slice test and a full context test for a described class

## Teaching

`@MockitoBean` is new here, so guess; the next activity explains.

`@WebMvcTest` starts only the web layer for one controller, a slice of the app, and `MockMvc` sends that controller requests without a server; the topic Web-layer tests with MockMvc covers both.

A test replaces a bean in the context:

```
@WebMvcTest(WorkshopController.class)
class WorkshopControllerTest {
  @Autowired MockMvc mvc;
  @MockitoBean WorkshopService service;

  @Test void lists() throws Exception {
    when(service.all()).thenReturn(List.of(new Workshop(1, "Intro")));
    mvc.perform(get("/workshops")).andExpect(status().isOk());
  }
}
```

`@MockitoBean` is a Spring Framework test annotation that defines a Mockito mock as a bean in the `ApplicationContext`, replacing any existing bean of that type.

```
when(bookings.find(3L)).thenReturn(new Booking(3, "a@b.c"));
when(bookings.find(99L)).thenThrow(new BookingNotFound(99));
```

A method with no stub returns a default such as `null` or an empty list, so a test with an unstubbed call can pass or fail for the wrong reason.

`verify` checks that a call happened: `verify(service).book(3L, "a@b.c");` and `verify(service, never()).delete(anyLong());`.

You stubbed and verified plain Mockito mocks in Java Foundations; `@MockitoBean` puts the same kind of mock into Spring's context.

A plain Mockito mock made with `@Mock` or `mock(...)` lives in the test alone, and Spring knows nothing about it. `@MockitoBean` is needed only when Spring builds the object under test.

| Test style | Good for |
| --- | --- |
| Plain test with a fake | One class of logic |
| `@MockitoBean` slice | A controller, with a mocked service |
| `@SpringBootTest` | The whole app wired together |

A test has `@Mock WorkshopService service;` on a `@WebMvcTest` class. Startup fails with a message that no `WorkshopService` bean was found.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `@MockitoBean` puts a mock into the Spring test context.
- Stub with `when(...).thenReturn(...)`, and check with `verify`.
- Pick the smallest test style that can prove the behavior.

## Cheat sheet

Where to act: Start with the field marked by the TODO.

Next step: Which annotation puts a mock into the Spring context here?

Another hint Hint 2 of 2 for Activity 2

Where to act: Then fill the `___`.

Next step: Write a stub with `when` for the exact call and say what it returns; after the request, check the same call with `verify`.

Printed alternative: Replace the service bean with a mock, stub get(7L) to return the workshop, and after the request check that get(7L) was called. Starter file: `WorkshopControllerTest.java`.

Where to act: Use the table in the teaching panel.

Next step: Does the test need Spring at all? If so, how much of it?

- `@MockitoBean` and `@MockitoSpyBean` come from Spring Framework test support.
- `verify(mock, never()).method(...)`

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/reference/testing/index.html
- https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
- https://docs.spring.io/spring-framework/reference/testing/annotations/integration-spring/annotation-mockitobean.html
- https://javadoc.io/doc/org.mockito/mockito-core/5.24.0/index.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Correct answer:** Right. `@MockitoBean` places a mock in the Spring context, so the controller receives it.
- **B. Not this one:** A `@MockitoBean` replaces the bean of that type in the context.
- **C. Not this one:** Without a mock or fake, the context would fail to start; with it, the mock is injected.
- **D. Not this one:** Nothing in the test creates a real service.

### terminal

**Printed alternative:** Replace the service bean with a mock, stub get(7L) to return the workshop, and after the request check that get(7L) was called. Starter file: `WorkshopControllerTest.java`.

### drag

**Answer and reason for each row**

- **A pricing service with discount rules and one repository: Plain test with fake.** No Spring behavior is under test.
- **A controller that returns 404 when the service throws: @MockitoBean slice.** The mapping needs the web layer, and the service can be mocked.
- **A request flowing through the controller, service and an H2 database: Full context test.** The behavior is several real parts working together.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** Slices commonly use `@MockitoBean`.
- **B. Not this one:** Controllers are ordinary instances.
- **C. Not this one:** That would not put it in the context.
- **D. Correct answer:** Right. `@Mock` is not a bean, so the context still has no `WorkshopService`; `@MockitoBean` registers one.
