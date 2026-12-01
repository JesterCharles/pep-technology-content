---
title: "Spring Boot REST API Explained | @RequestBody vs @PathVariable vs @RequestParam"
channel: devllabs
url: https://www.youtube.com/watch?v=4-6Qa88rJw4
runtimeMinutes: 12.75
embeddable: true
checkedAt: 2026-12-01
covers:
  - "@RequestBody: receiving JSON data from the request body"
  - "@PathVariable: extracting a value from the URL path, such as /users/101"
  - "@RequestParam: reading a query parameter, such as /users?city=Delhi"
  - When to use each annotation, with REST API examples
gaps:
  - "o1: required and optional query parameters are not named in its description"
  - "o2: the response status for a missing required query parameter or an unconvertible path variable is not mentioned"
cautions:
  - "devllabs is a small third-party channel; the video was published 2026-11-23 and had few views when checked; its description frames it partly as interview preparation"
  - The description gives no Spring Boot version and the video has no chapter markers, so no times are given here
  - Fit was judged from the description only; the video was not watched end to end and no transcript was read
alternates:
  - title: "@PathVariable Vs @RequestParam. Difference between @PathVariable and @RequestParam In Spring Boot (Infybuzz)"
    url: https://www.youtube.com/watch?v=OROTCvW1lZE
    reason: "6:23, 2021. Path variables against query parameters only, without request bodies; screened by title and runtime only"
rejected:
  - title: Build a Spring Boot 4 REST API in Minutes (Dan Vega)
    url: https://www.youtube.com/watch?v=klnxzL8oQdM
    reason: "Workbook candidate (segment 8:58 to 23:56). The whole video is 25:32, which exceeds the 14-minute topic budget"
---

# Video: @RequestBody vs @PathVariable vs @RequestParam

devllabs, 12:45 (765 s), https://www.youtube.com/watch?v=4-6Qa88rJw4.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description:

- `@RequestBody`: receiving JSON data from the request body.
- `@PathVariable`: extracting a value from the URL path, such as `/users/101`.
- `@RequestParam`: reading a query parameter, such as `/users?city=Delhi`.
- When to use each annotation, with REST API examples.

It matches objective o3 and most of o1.

## Gaps against the objectives

- o1: required and optional query parameters are not named.
- o2: the status for a missing parameter or a path variable that cannot be converted is not mentioned.

## Alternates

- Infybuzz, "@PathVariable Vs @RequestParam. Difference between @PathVariable and @RequestParam In Spring Boot", https://www.youtube.com/watch?v=OROTCvW1lZE, 6:23 (383 s), 2021. Path variables against query parameters only; screened by title and runtime only.

## Rejected

- Dan Vega, "Build a Spring Boot 4 REST API in Minutes", https://www.youtube.com/watch?v=klnxzL8oQdM: the workbook candidate (segment 8:58 to 23:56). The whole video is 25:32, which exceeds the 14-minute budget.
