# Mockito in Spring: @MockitoBean

## Objectives

- Replace a service bean in a Spring test context with @MockitoBean and stub its behavior with when(...).thenReturn(...)
- Verify an interaction on a @MockitoBean and explain how it differs from a plain Mockito mock created without Spring
- Choose between a plain unit test with a fake, a @MockitoBean slice test and a full context test for a described class

## Teaching

`@MockitoBean` is a Spring Framework test annotation that defines a Mockito mock as a bean in the `ApplicationContext`, replacing any existing bean of that type. A plain Mockito mock, made with `@Mock` or `mock(...)`, is created by Mockito inside the test.

A `@WebMvcTest`, from the previous topic, starts only the web layer, so the controller's service has to come from somewhere.

Pick the smallest style that can prove the behavior; slices and plain tests run much faster than a full context.

| Test style | Good for |
| --- | --- |
| Plain test with a fake | One class of logic |
| `@MockitoBean` slice | A controller, with a mocked service |
| `@SpringBootTest` | The whole app wired together |

With a mocked bean you decide what the mock answers, then check how it was used:

| Code | What it does |
| --- | --- |
| `when(bookings.find(3L)).thenReturn(new Booking(3, "a@b.c"))` | Stubs a call to return a value |
| `when(bookings.find(99L)).thenThrow(new BookingNotFound(99))` | Stubs a call to throw |
| `verify(service).book(3L, "a@b.c")` | Checks the call happened once, after the request |
| `verify(service, never()).delete(anyLong())` | Checks the call never happened |

A method with no stub returns a default such as `null` or an empty list, so a test with an unstubbed call can pass or fail for the wrong reason. `@MockitoBean` puts the same kind of mock you used in Java Foundations into Spring's context.

## Recap

- `@MockitoBean` puts a mock into the Spring test context, replacing the bean of that type.
- Stub with `when(...).thenReturn(...)`, and check an interaction with `verify`.
- A plain `@Mock` is not a bean, so a `@WebMvcTest` still needs `@MockitoBean`.
- Pick the smallest test style that can prove the behavior.

The Quick reference keeps this syntax handy.

## Cheat sheet

The test class uses a plain Mockito annotation inside a slice that loads only part of the context. Does Spring know about an object that Mockito created on its own?

Use the table in the teaching panel. Does the test need Spring at all? If so, how much of it?

Work through the TODOs from the top, with the table beside you. Which annotation puts a mock into the Spring context? Then write the stub for the exact call, and after the request check that same call with `verify`.

Quick reference Close Cheat sheet Mock bean annotations and Mockito calls from this topic, with generic examples Command or syntaxWhat it doesExample `@MockitoBean`Type name`;`Puts a Mockito mock in the Spring context, replacing a bean of that type`@MockitoBean TeamService teams;` `@MockitoSpyBean`Wraps a real bean in a Mockito spy; both come from Spring Framework test support`@MockitoSpyBean TeamService teams;` `when(`mock.call()`).thenReturn(`value`)`Stubs a call to return a value`when(teams.find(2L)).thenReturn(team)` `when(`mock.call()`).thenThrow(`exception`)`Stubs a call to throw`when(teams.find(9L)).thenThrow(new TeamNotFound(9))` `verify(`mock`).`call()Checks that the call happened once`verify(teams).rename(2L, "Ops")` `verify(`mock`, never()).`call()Checks that the call never happened`verify(teams, never()).delete(anyLong())` `@Mock` or `mock(...)`A plain Mockito mock that lives in the test alone`TeamRepo repo = mock(TeamRepo.class);` The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Testing
- Spring Boot reference: Testing Spring Boot applications
- Spring Framework reference: @MockitoBean and @MockitoSpyBean
- Mockito 5.24.0 API documentation

## Static interaction alternatives

### predict

Question: a @WebMvcTest class for WorkshopController declares @MockitoBean WorkshopService service, stubs service.all() with when(...).thenReturn(...), then performs GET /workshops. What is injected into WorkshopController? Options: a Mockito mock of WorkshopService, added as a bean; the real service plus a separate mock nothing uses; null, because @WebMvcTest skips services; a new real service created with new. Answer: a Mockito mock of WorkshopService, added as a bean. @MockitoBean places a mock in the Spring context, so the controller receives it; it replaces the bean of that type rather than sitting beside it, without a mock or fake the context would fail to start, and nothing in the test creates a real service.

### mcq

Question: a @WebMvcTest class declares @Mock WorkshopService service and startup fails because no WorkshopService bean was found. Why? Options: @WebMvcTest does not allow mocks; the controller must be static; @Mock needs an extra annotation that marks it as the primary bean; @Mock is unknown to Spring, so the context still needs a bean. Answer: @Mock is unknown to Spring, so the context still has no WorkshopService, and @MockitoBean registers one. Slices commonly use @MockitoBean, controllers are ordinary instances, and a primary marker would not put the mock in the context.

### explore

Practice editor. Starter, WorkshopControllerTest.java: a @WebMvcTest class for WorkshopController with an autowired MockMvc. A TODO sits above the WorkshopService service field, to make it a mock bean. In the returnsOne test, a TODO above a ___ placeholder line asks to stub get(7L) to return the Intro workshop, then the request GET /workshops/7 expects status 200, and a final TODO asks to check that get(7L) was called. Run checks the code against the three checklist items; it does not compile or run it.
