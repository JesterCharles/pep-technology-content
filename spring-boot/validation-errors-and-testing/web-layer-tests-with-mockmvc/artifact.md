# Web-layer tests with MockMvc

## Objectives

- Write a @WebMvcTest that performs a request with MockMvc and asserts the status, headers and JSON body
- Test a controller's 404 and 400 responses in a @WebMvcTest, supplying the service bean from a @TestConfiguration fake
- Read a failing MockMvc assertion to tell an expected status mismatch from a wrong JSON value

## Teaching

Web-layer tests are new here, so guess; the next activity explains.

A test performs a request with no server running:

```
@WebMvcTest(WorkshopController.class)
class T {
  @Autowired MockMvc mvc;
}
```

Use a `@TestConfiguration` to give the slice a simple fake service. `MockMvc` then performs requests without a network, and you assert on status, headers and JSON.

```
mvc.perform(get("/bookings/3"))
   .andExpect(status().isOk())
   .andExpect(header().string("Content-Type", containsString("json")))
   .andExpect(jsonPath("$.email").value("a@b.c"));
```

Register the fake as a bean in a nested test configuration:

```
@TestConfiguration
static class Fakes {
  @Bean WorkshopService service() { return new FakeWorkshopService(); }
}
```

`FakeWorkshopService` returns Intro for id 7 and throws `WorkshopNotFound` for any other id.

A failure message says what kind of problem you have:

```
Status expected:<200> but was:<404>

JSON path "$.title" expected:<Intro> but was:<Other>
```

A status failure usually means routing, a thrown exception or an error handler. A JSON value failure means the request succeeded, and the data or mapping is wrong. Test the error paths too, for example a 404 from a fake service that finds nothing, and a 400 from an invalid body.

A 400 usually means the request input was rejected, for example by validation, before the handler ran.

You need a test that a controller returns 404 when `service.get(99)` finds nothing. No database is involved, and the team wants a hand-written fake here (like the in-memory ones you wrote in Java Foundations, registered as a bean), so the test needs no mocking library.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `@WebMvcTest` loads the web layer for a controller; you supply its collaborators.
- Assert status, headers and JSON with `andExpect`.
- Status failures and JSON failures point to different causes.

## Cheat sheet

Where to act: Start after `mvc`.

Next step: Use `perform`, then one `andExpect` per assertion.

Printed alternative: Perform the GET, and assert the status and the JSON title with andExpect. Starter file: `WorkshopWebTest.java`.

Where to act: Compare each row with the teaching panel.

Next step: Is it a status or a JSON value? For a status, did the request even reach the handler?

- `jsonPath("$.field").value(...)`
- `MockMvcTester` is an alternative with fluent assertions.
- Test modules: `spring-boot-starter-webmvc-test`.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
- https://docs.spring.io/spring-framework/reference/testing/mockmvc.html
- https://docs.spring.io/spring-framework/reference/testing/mockmvc/assertj.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** That is `@SpringBootTest`.
- **B. Correct answer:** Right. It is a slice: the service must be supplied by a fake or mock bean.
- **C. Not this one:** It does start a Spring context, limited to the web layer.
- **D. Not this one:** MockMvc calls the MVC layer directly with no real network.

### terminal

**Printed alternative:** Perform the GET, and assert the status and the JSON title with andExpect. Starter file: `WorkshopWebTest.java`.

### drag

**Answer and reason for each row**

- **`Status expected:<200> but was:<404>`: Routing or handler outcome.** The path may not match, or a handler answered 404.
- **`JSON path "$.title" expected:<Intro> but was:<Other>`: Data or mapping.** The request succeeded with a different value.
- **`Status expected:<201> but was:<400>` on a POST with a blank title: Request input.** Validation rejected the body before the handler ran.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** That turns a focused web test into a far heavier one.
- **B. Not this one:** The slice does not load services, so startup fails without a bean.
- **C. Correct answer:** Right. A simple fake in the slice proves the mapping, with no real service or database.
- **D. Not this one:** That is not how controllers work.
