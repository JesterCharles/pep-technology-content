# An integration test

## Objectives

- Write a @SpringBootTest that starts the full application context with the embedded H2 database and exercises an endpoint end to end
- Choose between @SpringBootTest, @WebMvcTest and @DataJpaTest for a described test by what each loads
- Keep integration tests independent with a known database state for each test

## Teaching

`@SpringBootTest` starts the full context. By default no real server starts (a mock web environment): `MockMvc` calls your controllers directly. `@AutoConfigureMockMvc` then gives you `MockMvc`, so requests pass through your filters, controllers, services and repositories into H2.

```
@Test
void createsAndReads() throws Exception {
  mvc.perform(post("/workshops")
      .contentType(APPLICATION_JSON)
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

Activity 3's teaching on tests that share a database applies here. A setup method that clears a table looks like this:

```
@BeforeEach
void clean() {
  workshops.deleteAll();
}
```

## Recap

- `@SpringBootTest` loads the full context; `@AutoConfigureMockMvc` adds `MockMvc`.
- Choose the smallest annotation that can prove the behavior.
- Keep tests independent with a known database state for each test.

The Quick reference keeps this syntax handy.

## Cheat sheet

Start above the class, then work inside the test method. The first TODO needs the two annotations from the reading. For the second, copy the shape of the worked example's `mvc.perform` line and change only the request method and the status matcher to fit a list request that succeeds.

Use the table in the reading. Ask which real parts the check actually depends on.

The two TODOs sit above the setup method and inside it. The worked example in the reading shows the annotation that runs a method before each test and the repository call that clears a table. Use the same two pieces with the `bookings` repository.

Quick reference Close Cheat sheet Test annotations and MockMvc calls from this topic, with generic examples Command or syntaxWhat it doesExample `@SpringBootTest`Loads the full application context`@SpringBootTest class OrderFlowTest` `@AutoConfigureMockMvc`Provides a `MockMvc` bean to the testOn the same class, with `@Autowired MockMvc mvc;` `@WebMvcTest`Loads only the web layer`@WebMvcTest(TeamController.class)` `@DataJpaTest`Loads only the JPA layer`@DataJpaTest class TeamRepositoryTest` `mvc.perform(request)`Sends a request through `MockMvc`; `andExpect` checks the result`.andExpect(status().isNotFound())` `@BeforeEach`Runs a method before every testOn a `void` method in the test class `@Transactional`Rolls each test back at its end, in the default mock environmentOn the test class The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Testing
- Spring Boot reference: Testing Spring Boot applications
- Spring Framework reference: MockMvc
- H2 Database Engine
- Spring Boot reference: SQL databases

## Static interaction alternatives

### predict

Question: a test class is annotated @SpringBootTest and @AutoConfigureMockMvc, has an autowired MockMvc, and uses no @MockitoBean. H2 is on the classpath and no datasource URL is configured. The test calls GET /workshops, which reads from the database. Where do the rows the endpoint returns come from? Options: an embedded H2 database that Boot starts; a mock repository the annotation adds automatically; your production database; no rows, because MockMvc reaches only the web layer. Answer: an embedded H2 database that Boot starts. @SpringBootTest loads the full context with real beans, and with H2 on the classpath and no datasource URL Boot starts an embedded H2. Nothing is mocked unless you ask; the datasource comes from configuration, so a production database is not reached; and MockMvc is how the request is sent, not what is loaded.

### explore

Practice editor. Starter, WorkshopIntegrationTest.java: a TODO above the class to load the whole app and provide MockMvc; the class WorkshopIntegrationTest with an autowired MockMvc named mvc; and a @Test method listsWorkshops with a TODO to perform GET /workshops and expect 200. Run checks the code against the two checklist items; it does not compile or run it.

### explore

Practice editor. Starter, BookingFlowTest.java: a @SpringBootTest class with an autowired BookingRepository named bookings, a setup method resetBookings with a TODO above it to run it before every test and a TODO inside it to remove every row from the bookings table, then two tests: createsBooking saves a booking and asserts the count is 1, and countsBookings asserts the count is 0. Run checks the code against the two checklist items; it does not compile or run it.
