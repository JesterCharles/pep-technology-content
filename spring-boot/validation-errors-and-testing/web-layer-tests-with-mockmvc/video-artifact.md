---
title: "Spring Boot 4 Controller Test: @WebMvcTest and MockMvc Tutorial"
channel: TheCodeStorm
url: https://www.youtube.com/watch?v=1TXWhMgjbss
runtimeMinutes: 3.42
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Recap of the previous episode: the service tested with Mockito stand-ins and no Spring (0:00 to 0:14)"
  - "The controller under test: @RestController, @PostMapping and @Valid, answering 201, 400 or 409 (0:14 to 1:02)"
  - "@WebMvcTest starts only the web layer, and MockMvc sends requests without a real server (1:02 to 1:31)"
  - "@MockitoBean puts a stand-in BookingService into the Spring test context (1:31 to 1:51)"
  - Test 1 stubs the service, posts JSON and asserts 201 Created and a JSON total of 720 (1:51 to 2:15)
  - Test 2 posts zero seats, expects 400 and verifies the service is never called; with @Valid deleted it fails with status expected 400 but was 201 (2:15 to 2:55)
gaps:
  - "o1: the status and one JSON value are asserted; headers are not"
  - "o2: the 400 test is shown and a 409 case is described, but there is no 404 test, and the service comes from @MockitoBean rather than the page's @TestConfiguration fake"
  - "o3: only one failing assertion is read (status expected 400 but was 201); a wrong JSON value is not shown"
cautions:
  - TheCodeStorm, published 2026-11-03, episode 4 of a Spring Boot 4 testing series; 49 views when checked, a small channel
  - It uses classic MockMvc with @MockitoBean, the previous topic, Mockito in Spring; the page supplies the service from a @TestConfiguration fake
  - Also the companion for Mockito in Spring
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: Spring Boot @WebMvcTest and MockMvc Testing Tutorial | Spring Web MVC Unit 28 (Learn Programming With Vivek)
    url: https://www.youtube.com/watch?v=esyC8eLqTyQ
    reason: 6:06, 2026. Small channel; captions not reviewed
  - title: Setup MockMvc to Test Your Spring MVC @Controller and @RestController in Isolation (Philip Riecks)
    url: https://www.youtube.com/watch?v=sxWNJJ4dKJo
    reason: 10:00, 2020. Established Spring testing author; predates @MockitoBean, so any mocked bean it shows would be @MockBean, which Spring Boot 4.0 removed; captions not reviewed
rejected:
  - title: "MockMvcTester vs RestTestClient: Which one Should You Use in Spring Boot 4? (Dan Vega)"
    url: https://www.youtube.com/watch?v=xWcqvrpj2PM
    reason: 20:46 (1246 s) exceeds the 13-minute budget. Workbook pick (segment 3:30 to 10:45)
---

# Video: Spring Boot 4 Controller Test: @WebMvcTest and MockMvc Tutorial

TheCodeStorm, 3:25 (205 s), https://www.youtube.com/watch?v=1TXWhMgjbss.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 3:25: 3.42 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Recap of the previous episode: the service tested with Mockito stand-ins and no Spring (0:00 to 0:14).
- The controller under test: @RestController, @PostMapping and @Valid, answering 201, 400 or 409 (0:14 to 1:02).
- @WebMvcTest starts only the web layer, and MockMvc sends requests without a real server (1:02 to 1:31).
- @MockitoBean puts a stand-in BookingService into the Spring test context (1:31 to 1:51).
- Test 1 stubs the service, posts JSON and asserts 201 Created and a JSON total of 720 (1:51 to 2:15).
- Test 2 posts zero seats, expects 400 and verifies the service is never called; with @Valid deleted it fails with status expected 400 but was 201 (2:15 to 2:55).

## Gaps against the objectives

- o1: the status and one JSON value are asserted; headers are not.
- o2: the 400 test is shown and a 409 case is described, but there is no 404 test, and the service comes from @MockitoBean rather than the page's @TestConfiguration fake.
- o3: only one failing assertion is read (status expected 400 but was 201); a wrong JSON value is not shown.

## Cautions

- TheCodeStorm, published 2026-11-03, episode 4 of a Spring Boot 4 testing series; 49 views when checked, a small channel.
- It uses classic MockMvc with @MockitoBean, the previous topic, Mockito in Spring; the page supplies the service from a @TestConfiguration fake.
- Also the companion for Mockito in Spring.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Learn Programming With Vivek, "Spring Boot @WebMvcTest and MockMvc Testing Tutorial | Spring Web MVC Unit 28", https://www.youtube.com/watch?v=esyC8eLqTyQ: 6:06, 2026. Small channel; captions not reviewed.
- Philip Riecks, "Setup MockMvc to Test Your Spring MVC @Controller and @RestController in Isolation", https://www.youtube.com/watch?v=sxWNJJ4dKJo: 10:00, 2020. Established Spring testing author; predates @MockitoBean, so any mocked bean it shows would be @MockBean, which Spring Boot 4.0 removed; captions not reviewed.

## Rejected

- Dan Vega, "MockMvcTester vs RestTestClient: Which one Should You Use in Spring Boot 4?", https://www.youtube.com/watch?v=xWcqvrpj2PM: 20:46 (1246 s) exceeds the 13-minute budget. Workbook pick (segment 3:30 to 10:45).
