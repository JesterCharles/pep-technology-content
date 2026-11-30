# An integration test

## Objectives

- Write a @SpringBootTest that starts the full application context with the embedded H2 database and exercises an endpoint end to end
- Choose between @SpringBootTest, @WebMvcTest and @DataJpaTest for a described test by what each loads
- Keep integration tests independent with a known database state for each test

## Teaching

Full-context tests are new here, so guess; the next activity explains.

A test class has these annotations and calls an endpoint that reads from the database:

```
@SpringBootTest
@AutoConfigureMockMvc
class BookingIntegrationTest {
  @Autowired MockMvc mvc;
}
```

No `@MockitoBean` is present, and H2 is on the classpath and no datasource URL is configured.

`@SpringBootTest` starts the full context. By default no real server starts (a mock web environment): `MockMvc` calls your controllers directly. `@AutoConfigureMockMvc` then gives you `MockMvc`, so requests pass through your filters, controllers, services and repositories into H2.

```
@Test
void createsAndReads() throws Exception {
  mvc.perform(post("/workshops").contentType(APPLICATION_JSON)
        .content("{\"title\":\"Intro\",\"capacity\":10}"))
     .andExpect(status().isCreated());
}
```

Compare it with the `@WebMvcTest` slice you wrote in Web-layer tests with MockMvc: more realistic and slower, and a failure can be anywhere.

| Annotation | Loads | Use for |
| --- | --- | --- |
| `@SpringBootTest` | Whole app | Wiring across layers |
| `@WebMvcTest` | MVC layer | Status, JSON, validation |
| `@DataJpaTest` | JPA layer | Queries and mappings |

Tests sharing a context also share its database. Leftover rows make a test pass alone and fail in a suite. Give each test a known state: insert what it needs at the start, clear it in `@BeforeEach` (the JUnit setup method from Java Foundations), or mark it `@Transactional` so a test in that default mock environment rolls back at the end.

`createsBooking` passes on its own. When the whole class runs, `countsBookings` fails, expecting 0 and finding 1.

Activity 3's teaching on tests that share a database applies here.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- `@SpringBootTest` loads the full context; `@AutoConfigureMockMvc` adds `MockMvc`.
- Choose the smallest annotation that can prove the behavior.
- Keep tests independent with a known database state for each test.

## Cheat sheet

Where to act: Start above the class.

Next step: Step 1 is the two annotations from Activity 1's code. For step 2, copy the shape of the worked example's `mvc.perform` line and change only the request method and the status matcher to fit a list request that succeeds.

Printed alternative: Add @SpringBootTest and @AutoConfigureMockMvc, then perform GET /workshops and expect 200. Starter file: `WorkshopIntegrationTest.java`.

Where to act: Use the table in the teaching panel.

Next step: Ask which real parts the check actually depends on.

- `@SpringBootTest`: all beans.
- `@WebMvcTest`: web slice.
- `@DataJpaTest`: persistence slice.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/reference/testing/index.html
- https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
- https://docs.spring.io/spring-framework/reference/testing/mockmvc.html
- https://www.h2database.com/html/main.html
- https://docs.spring.io/spring-boot/reference/data/sql.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** `MockMvc` is how the request is sent. `@SpringBootTest` decides what is loaded.
- **B. Correct answer:** Right. `@SpringBootTest` loads the full application context, so all the real beans are used.
- **C. Not this one:** Nothing is mocked unless you ask.
- **D. Not this one:** By default no real server starts (a mock web environment). It uses whatever database your configuration names; with no URL set, as here, Boot starts the embedded H2.

### terminal

**Printed alternative:** Add @SpringBootTest and @AutoConfigureMockMvc, then perform GET /workshops and expect 200. Starter file: `WorkshopIntegrationTest.java`.

### drag

**Answer and reason for each row**

- **A blank title returns 400 with the right body: @WebMvcTest.** Only the web layer and validation are involved.
- **A custom JPQL query returns the right rows: @DataJpaTest.** Only persistence is under test.
- **Creating a booking then reading it through the API: @SpringBootTest.** The behavior depends on several real layers together.
- **A controller maps not found to 404: @WebMvcTest.** The service can be a fake, and the mapping is web-layer behavior.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** That hides the coupling, and it breaks as soon as the order changes.
- **B. Not this one:** That removes a check rather than fixing the isolation.
- **C. Correct answer:** Right. Tests should not depend on what others left behind.
- **D. Not this one:** Size has nothing to do with leftover rows.
