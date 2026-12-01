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
  - "o2: verify with never() is shown; the difference from a plain Mockito mock is stated in one line (about 1:40: Spring now puts the stand-in in place) after the 0:00 to 0:14 recap, with no worked contrast"
  - "o3: no comparison of a plain unit test with a fake, a @MockitoBean slice test and a full context test"
cautions:
  - TheCodeStorm, published 2026-11-03, episode 4 of a Spring Boot 4 testing series; 49 views when checked, a small channel
  - Taught through a cinema booking analogy (the controller is the front desk, the service the manager)
  - Also the companion for Web-layer tests with MockMvc
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Mockito Tutorial for Beginners: Test a Spring Boot Service Without a Database (TheCodeStorm)"
    url: https://www.youtube.com/watch?v=z1-FXAmbkLQ
    reason: "3:40, 2026. The previous episode: plain Mockito with no Spring, the other side of o2; captions not reviewed"
  - title: "Spring Boot Tutorial 28: Unit tests with JUnit and Mockito | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=RObKoztzxo0
    reason: 5:51, 2026. Small channel; captions not reviewed
rejected:
  - title: "MockMvcTester vs RestTestClient: Which one Should You Use in Spring Boot 4? (Dan Vega)"
    url: https://www.youtube.com/watch?v=xWcqvrpj2PM
    reason: 20:46 (1246 s) exceeds the 14-minute budget. Workbook pick (segment 3:30 to 10:45)
  - title: "Spring Boot Testing part 3: MockBean (code215)"
    url: https://www.youtube.com/watch?v=hFXcIAqGm8I
    reason: 4:15, 2024. Teaches @MockBean, deprecated in Spring Boot 3.4 and removed in Spring Boot 4.0 in favour of @MockitoBean; its code does not compile on Spring Boot 4.1
---

# Video: Spring Boot 4 Controller Test: @WebMvcTest and MockMvc Tutorial

TheCodeStorm, 3:25 (205 s), https://www.youtube.com/watch?v=1TXWhMgjbss.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 3:25: 3.42 optional watch minutes. @MockitoBean is at 1:31 to 2:55.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Recap of the previous episode: the service tested with Mockito stand-ins and no Spring (0:00 to 0:14).
- The controller under test: @RestController, @PostMapping and @Valid, answering 201, 400 or 409 (0:14 to 1:02).
- @WebMvcTest starts only the web layer, and MockMvc sends requests without a real server (1:02 to 1:31).
- @MockitoBean puts a stand-in BookingService into the Spring test context (1:31 to 1:51).
- Test 1 stubs the service, posts JSON and asserts 201 Created and a JSON total of 720 (1:51 to 2:15).
- Test 2 posts zero seats, expects 400 and verifies the service is never called; with @Valid deleted it fails with status expected 400 but was 201 (2:15 to 2:55).

## Gaps against the objectives

- o2: verify with never() is shown; the difference from a plain Mockito mock is stated in one line (about 1:40: Spring now puts the stand-in in place) after the 0:00 to 0:14 recap, with no worked contrast.
- o3: no comparison of a plain unit test with a fake, a @MockitoBean slice test and a full context test.

## Cautions

- TheCodeStorm, published 2026-11-03, episode 4 of a Spring Boot 4 testing series; 49 views when checked, a small channel.
- Taught through a cinema booking analogy (the controller is the front desk, the service the manager).
- Also the companion for Web-layer tests with MockMvc.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- TheCodeStorm, "Mockito Tutorial for Beginners: Test a Spring Boot Service Without a Database", https://www.youtube.com/watch?v=z1-FXAmbkLQ: 3:40, 2026. The previous episode: plain Mockito with no Spring, the other side of o2; captions not reviewed.
- Shaaban Ebrahim, "Spring Boot Tutorial 28: Unit tests with JUnit and Mockito | Spring Boot & Microservices", https://www.youtube.com/watch?v=RObKoztzxo0: 5:51, 2026. Small channel; captions not reviewed.

## Rejected

- Dan Vega, "MockMvcTester vs RestTestClient: Which one Should You Use in Spring Boot 4?", https://www.youtube.com/watch?v=xWcqvrpj2PM: 20:46 (1246 s) exceeds the 14-minute budget. Workbook pick (segment 3:30 to 10:45).
- code215, "Spring Boot Testing part 3: MockBean", https://www.youtube.com/watch?v=hFXcIAqGm8I: 4:15, 2024. Teaches @MockBean, deprecated in Spring Boot 3.4 and removed in Spring Boot 4.0 in favour of @MockitoBean; its code does not compile on Spring Boot 4.1.
