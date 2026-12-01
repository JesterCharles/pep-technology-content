---
title: Validate REST API Input in Spring Boot 4 with Jakarta Bean Validation
channel: LeetJourney
url: https://www.youtube.com/watch?v=0l199suNnzA
runtimeMinutes: 5.97
embeddable: true
checkedAt: 2026-12-01
covers:
  - "@NotBlank and @Size with custom messages on a request class's fields, with @NotNull, @Email and @Pattern named as other constraints (0:00 to 1:38)"
  - "@Valid on the @RequestBody parameter switches the checks on; without it nothing is checked, and a failure returns 400 Bad Request before the method runs (2:03 to 2:53)"
  - An exception handler for MethodArgumentNotValidException that lists each failing field with its message (2:53 to 4:11)
  - Postman requests showing which field fails for a too-short title, then for a description once a minimum size is added (4:11 to 5:58)
gaps:
  - "o1: @Positive is not shown, and adding spring-boot-starter-validation is not shown (the series project already has it)"
  - "o2: the failing fields are shown through the video's own handler body, not the response Spring Boot gives without that handler"
  - "o3: validating a path variable or query parameter is not covered; such a constraint raises HandlerMethodValidationException, which the video's MethodArgumentNotValidException handler does not catch"
cautions:
  - LeetJourney, published 2026-01-04, part of a Spring Boot 4 course playlist; 765 views when checked
  - 1:38 to 2:03 is a channel promotion
  - In the 2:53 to 4:11 chapter the narration says the handler is still going to return a 404; a validation failure is a 400, as the video itself says at about 2:40
  - The 2:53 to 4:11 handler is added to a global exception handler class from an earlier episode of the playlist; Global error handling, later in this module, teaches that class, so treat this chapter as a preview
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: Spring Boot Request Validation on the Way In | Spring Web MVC Unit 12 (Learn Programming With Vivek)
    url: https://www.youtube.com/watch?v=OnTti1WZYsU
    reason: 6:01, 2026. Part of a Spring Boot 4 series from a small channel; captions not reviewed
  - title: "Spring Boot Tutorial 10: Validation in depth: custom validators and groups (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=A63SHRSNuK8
    reason: 5:32, 2026. Custom validators and groups go beyond this topic; captions not reviewed
rejected:
  - title: Spring Boot - JSR 303 - The Right Way To Validate Objects (Ali Bouali)
    url: https://www.youtube.com/watch?v=oZgP-9S1Otc
    reason: 43:41 (2621 s) exceeds the 13-minute budget. Workbook pick (segment 13:29 to 22:40), published 2022
---

# Video: Validate REST API Input in Spring Boot 4 with Jakarta Bean Validation

LeetJourney, 5:58 (358 s), https://www.youtube.com/watch?v=0l199suNnzA.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 5:58: 5.97 optional watch minutes. 1:38 to 2:03 is a channel promotion and can be skipped.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- @NotBlank and @Size with custom messages on a request class's fields, with @NotNull, @Email and @Pattern named as other constraints (0:00 to 1:38).
- @Valid on the @RequestBody parameter switches the checks on; without it nothing is checked, and a failure returns 400 Bad Request before the method runs (2:03 to 2:53).
- An exception handler for MethodArgumentNotValidException that lists each failing field with its message (2:53 to 4:11).
- Postman requests showing which field fails for a too-short title, then for a description once a minimum size is added (4:11 to 5:58).

## Gaps against the objectives

- o1: @Positive is not shown, and adding spring-boot-starter-validation is not shown (the series project already has it).
- o2: the failing fields are shown through the video's own handler body, not the response Spring Boot gives without that handler.
- o3: validating a path variable or query parameter is not covered; such a constraint raises HandlerMethodValidationException, which the video's MethodArgumentNotValidException handler does not catch.

## Cautions

- LeetJourney, published 2026-01-04, part of a Spring Boot 4 course playlist; 765 views when checked.
- 1:38 to 2:03 is a channel promotion.
- In the 2:53 to 4:11 chapter the narration says the handler is still going to return a 404; a validation failure is a 400, as the video itself says at about 2:40.
- The 2:53 to 4:11 handler is added to a global exception handler class from an earlier episode of the playlist; Global error handling, later in this module, teaches that class, so treat this chapter as a preview.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Learn Programming With Vivek, "Spring Boot Request Validation on the Way In | Spring Web MVC Unit 12", https://www.youtube.com/watch?v=OnTti1WZYsU: 6:01, 2026. Part of a Spring Boot 4 series from a small channel; captions not reviewed.
- Shaaban Ebrahim, "Spring Boot Tutorial 10: Validation in depth: custom validators and groups", https://www.youtube.com/watch?v=A63SHRSNuK8: 5:32, 2026. Custom validators and groups go beyond this topic; captions not reviewed.

## Rejected

- Ali Bouali, "Spring Boot - JSR 303 - The Right Way To Validate Objects", https://www.youtube.com/watch?v=oZgP-9S1Otc: 43:41 (2621 s) exceeds the 13-minute budget. Workbook pick (segment 13:29 to 22:40), published 2022.
