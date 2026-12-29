# Web-layer tests with MockMvc

## Objectives

- Write a @WebMvcTest that performs a request with MockMvc and asserts the status, headers and JSON body
- Test a controller's 404 and 400 responses in a @WebMvcTest, supplying the service bean from a @TestConfiguration fake
- Read a failing MockMvc assertion to tell an expected status mismatch from a wrong JSON value

## Teaching

A `@WebMvcTest` loads the controller but not its service, so the test supplies one. A hand-written fake in a nested `@TestConfiguration` registers it as a bean for this test only:

```
@TestConfiguration
static class Fakes {
  @Bean WorkshopService service() {
    return new FakeWorkshopService();
  }
}
```

`FakeWorkshopService` returns the workshop `Intro` for id 7 and throws `WorkshopNotFound` for any other id. The controller answers that exception with a 404.

A failure message says what kind of problem you have:

```
Status expected:<200> but was:<404>
JSON path "$.title" expected:<Intro> but was:<Other>
```

A status failure usually means routing, a thrown exception or an error handler. A JSON value failure means the status check passed, and the data or mapping is wrong. Test the error paths too, for example a 404 from a fake service that finds nothing, and a 400 from an invalid body.

MockMvc performs requests without a network, and you assert on the status, headers and JSON of the result:

```
mvc.perform(get("/bookings/3"))
  .andExpect(status().isOk())
  .andExpect(header().string("Content-Type",
      containsString("json")))
  .andExpect(jsonPath("$.email").value("a@b.c"));
```

| Matcher | What it reads |
| --- | --- |
| `status()` | The HTTP status of the response |
| `header()` | A response header, such as the content type |
| `jsonPath()` | A value in the JSON body, found with a path such as `$.email` |

The `Fakes` configuration from Activity 2 also belongs in the test class below; it is left out to keep the class short. Its `FakeWorkshopService` returns `Intro` for id 7 and throws `WorkshopNotFound` for any other id, which the controller answers with a 404.

## Recap

- Test a controller with `@WebMvcTest` and `MockMvc`: the slice loads the web layer, and you supply its collaborators.
- Assert the status, headers and JSON with `andExpect`.
- Supply a fake service from a `@TestConfiguration`, so the 404 path is testable with no database.
- Tell a status failure from a JSON value failure, and read a 400 on a POST as rejected input.

The Quick reference keeps this syntax handy.

## Cheat sheet

The slice starts only the web layer, and the controller still needs a service. What is the simplest way to put a service you control into that slice with no real database?

Compare each row with the teaching panel. Is it a status or a JSON value? For a status, did the request even reach the handler?

Work through the TODOs from the top, with the bookings example beside you. Each assertion is one `andExpect` call. Which matcher reads the status, and which reads a value in the JSON? The second test follows the same pattern.

Quick reference Close Cheat sheet MockMvc test syntax and failure messages from this topic, with generic examples Command or syntaxWhat it doesExample `@WebMvcTest(`Controller`.class)`Loads only the web layer for that controller`@WebMvcTest(TeamController.class)` `@Autowired MockMvc mvc;`The object that sends requests into the slice, with no server`mvc.perform(get("/teams/1"))` `@TestConfiguration`Registers beans, such as a fake service, for the test onlyOn a nested `static class` `.andExpect(status().`isX`())`Asserts the response status`.andExpect(status().isCreated())` `header().string("`name`",`matcher`)`Asserts a response header`header().string("Content-Type", containsString("json"))` `jsonPath("$.`field`").value(`x`)`Asserts one value in the JSON body`jsonPath("$.name").value("Ops")` `MockMvcTester`An AssertJ alternative with fluent assertions`assertThat(mvc.get().uri("/teams/1"))` `spring-boot-starter-webmvc-test`The test module that provides these classesA `test`-scope dependency `Status expected:<a> but was:<b>`A status failure: check routing, a thrown exception or an error handlerA request answered something else `JSON path ... expected ... but was`A value failure: the status passed, so check the data or mappingThe right status with a wrong field The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Testing Spring Boot applications
- Spring Framework reference: MockMvc
- Spring Framework reference: MockMvc with AssertJ

## Static interaction alternatives

### predict

Question: a test class is annotated @WebMvcTest(WorkshopController.class) and has an @Autowired MockMvc. What does @WebMvcTest load? Options: the whole application, including the database; only the web layer for that controller, no services or repositories; nothing from Spring at all; a real Tomcat on port 8080. Answer: only the web layer for that controller. It is a slice, so the service must be supplied by a fake or mock bean. The whole application is what @SpringBootTest loads, the slice does start a Spring context, and MockMvc calls the MVC layer directly with no real network.

### mcq

Question: a controller must answer 404 when its service finds nothing for id 99. There is no database, and the team wants a hand-written fake. How do you supply the service? Options: start the real database and insert data; leave the service out because @WebMvcTest creates a real one; a @TestConfiguration with a fake service that throws not found for 99; make the controller static. Answer: the @TestConfiguration fake. A simple fake in the slice proves the mapping with no real service or database; a database makes the test far heavier, the slice does not load services so startup fails without a bean, and controllers are not static.

### explore

Practice editor. Starter, WorkshopWebTest.java: a @WebMvcTest class for WorkshopController with an autowired MockMvc and a comment that the Fakes configuration supplies the fake service. A readsOne test has a TODO to perform GET /workshops/7 above a ResultActions line, a TODO to assert status 200, and a TODO to assert that $.title is Intro. A last TODO asks for a second test that GET /workshops/99 gives 404. Run checks the code against the four checklist items; it does not compile or run it.
