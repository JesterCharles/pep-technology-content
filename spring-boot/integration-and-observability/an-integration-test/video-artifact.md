---
title: "Spring Boot Testing Mini-Series #6: Integration Tests"
channel: Code With Arho
url: https://www.youtube.com/watch?v=N6ZaSNhzsGo
runtimeMinutes: 12.88
embeddable: true
checkedAt: 2026-12-01
covers:
  - Narrow integration tests (@WebMvcTest, @DataJpaTest slices) versus broad ones that run the whole application (0:28 to 2:20)
  - "@SpringBootTest loads the entire application context, with @AutoConfigureMockMvc added to send requests through MockMvc (2:20 to 3:05)"
  - Overriding the database with @TestPropertySource, here to a PostgreSQL Testcontainers database (3:05 to 3:40)
  - Sharing test properties through an application-test file and @ActiveProfiles (3:40 to 4:38)
  - "@SpringBootTest is not transactional by default, so @Transactional rolls each test's changes back and keeps tests independent (4:38 to 5:28)"
gaps:
  - "o1: the embedded H2 database this course uses is not shown; the video switches to PostgreSQL"
  - "o2: the three annotations are named and compared briefly; there is no choosing exercise"
  - "o3: covered by the rollback chapter for the default mock environment; @Sql data set-up is mentioned only in passing. The clean-up chapter (7:58 to 9:10), outside the segment, explains that @Transactional cannot roll back once a real server handles the request on another thread, and clears data in @AfterEach instead"
cautions:
  - Code With Arho, published 2022-02-01 (Spring Boot 2 era), part 6 of a Spring Boot testing mini-series; 23,954 views when checked
  - Spring Boot 4 moved the slice and MockMvc test annotations (@WebMvcTest, @DataJpaTest, @AutoConfigureMockMvc) into separate test modules such as spring-boot-webmvc-test and spring-boot-data-jpa-test, with new package names; the annotation names and ideas carry over, but take imports and test dependencies from the topic page, not from the video or its example repository
  - Testcontainers (named at about 1:17 and used at 3:05 to 3:40) needs a container engine, which this course does not use; the page stays on embedded H2. References back to earlier parts of the series (WebClient with MockWebServer at about 1:25, @TestPropertySource at about 3:08, @Sql at about 4:40) can be skipped
  - The mock beans chapter after 5:28 uses @MockBean (about 6:28), which Spring Boot 3.4 deprecated and Spring Boot 4.0 removed in favour of @MockitoBean; it is outside the assigned segment
  - The narration says @SpringBootTest sets up an in-memory database by default (about 3:08); Spring Boot does that only when an embedded database such as H2 is on the classpath and no other is configured, through ordinary DataSource auto-configuration rather than anything @SpringBootTest adds
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Spring Boot Tutorial 31: Integration tests and testing security | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=J-_ztgjeqEc
    reason: "4:46 (286 s), 2026. Spring Boot 4: @SpringBootTest on a random port with RestTestClient, which Boot 4 makes opt-in; most of it tests security, which this course reaches later; small channel"
rejected:
  - title: "Spring Boot testing: Zero to Hero by Daniel Garnier-Moiroux (Devoxx)"
    url: https://www.youtube.com/watch?v=u5foQULTxHM
    reason: 2:42:32 (9752 s) exceeds the 14-minute budget. Workbook pick (segment 1:08:48 to 1:22:32)
  - title: Spring Boot Integration Test with TDD | JUnit5  & H2 | JavaTechie (Java Techie)
    url: https://www.youtube.com/watch?v=Hh17JDpsKqc
    reason: 45:27 exceeds the 14-minute budget
---

# Video: Spring Boot Testing Mini-Series #6: Integration Tests

Code With Arho, 12:53 (773 s), https://www.youtube.com/watch?v=N6ZaSNhzsGo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:28 to 5:28 of the 12:53 video: 5.00 optional watch minutes. Stop before the mock beans chapter at 5:28.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Narrow integration tests (@WebMvcTest, @DataJpaTest slices) versus broad ones that run the whole application (0:28 to 2:20).
- @SpringBootTest loads the entire application context, with @AutoConfigureMockMvc added to send requests through MockMvc (2:20 to 3:05).
- Overriding the database with @TestPropertySource, here to a PostgreSQL Testcontainers database (3:05 to 3:40).
- Sharing test properties through an application-test file and @ActiveProfiles (3:40 to 4:38).
- @SpringBootTest is not transactional by default, so @Transactional rolls each test's changes back and keeps tests independent (4:38 to 5:28).

## Gaps against the objectives

- o1: the embedded H2 database this course uses is not shown; the video switches to PostgreSQL.
- o2: the three annotations are named and compared briefly; there is no choosing exercise.
- o3: covered by the rollback chapter for the default mock environment; @Sql data set-up is mentioned only in passing. The clean-up chapter (7:58 to 9:10), outside the segment, explains that @Transactional cannot roll back once a real server handles the request on another thread, and clears data in @AfterEach instead.

## Cautions

- Code With Arho, published 2022-02-01 (Spring Boot 2 era), part 6 of a Spring Boot testing mini-series; 23,954 views when checked.
- Spring Boot 4 moved the slice and MockMvc test annotations (@WebMvcTest, @DataJpaTest, @AutoConfigureMockMvc) into separate test modules such as spring-boot-webmvc-test and spring-boot-data-jpa-test, with new package names; the annotation names and ideas carry over, but take imports and test dependencies from the topic page, not from the video or its example repository.
- Testcontainers (named at about 1:17 and used at 3:05 to 3:40) needs a container engine, which this course does not use; the page stays on embedded H2. References back to earlier parts of the series (WebClient with MockWebServer at about 1:25, @TestPropertySource at about 3:08, @Sql at about 4:40) can be skipped.
- The mock beans chapter after 5:28 uses @MockBean (about 6:28), which Spring Boot 3.4 deprecated and Spring Boot 4.0 removed in favour of @MockitoBean; it is outside the assigned segment.
- The narration says @SpringBootTest sets up an in-memory database by default (about 3:08); Spring Boot does that only when an embedded database such as H2 is on the classpath and no other is configured, through ordinary DataSource auto-configuration rather than anything @SpringBootTest adds.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot Tutorial 31: Integration tests and testing security | Spring Boot & Microservices", https://www.youtube.com/watch?v=J-_ztgjeqEc: 4:46 (286 s), 2026. Spring Boot 4: @SpringBootTest on a random port with RestTestClient, which Boot 4 makes opt-in; most of it tests security, which this course reaches later; small channel.

## Rejected

- Devoxx, "Spring Boot testing: Zero to Hero by Daniel Garnier-Moiroux", https://www.youtube.com/watch?v=u5foQULTxHM: 2:42:32 (9752 s) exceeds the 14-minute budget. Workbook pick (segment 1:08:48 to 1:22:32).
- Java Techie, "Spring Boot Integration Test with TDD | JUnit5  & H2 | JavaTechie", https://www.youtube.com/watch?v=Hh17JDpsKqc: 45:27 exceeds the 14-minute budget.
