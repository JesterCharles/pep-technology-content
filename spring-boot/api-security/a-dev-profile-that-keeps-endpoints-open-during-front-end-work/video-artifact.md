---
title: "Spring Boot Tutorial 26: CORS, CSRF and security best practices | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=SlQmRDSFUww
runtimeMinutes: 6.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - "The same-origin rule: a dev front end on port 5173 and the API on 8080 are different origins, and CORS is how the server lets one origin read its answers; it does not protect the server (2:20 to 3:00)"
  - A CORS configuration bean with the exact front-end origin, never a wildcard with credentials, and cors() in the filter chain so preflights are answered before authentication (3:00 to 3:30)
  - A preflight OPTIONS request allowed from the front end and refused from another origin; the bean must be named corsConfigurationSource (3:30 to 4:15)
  - Security headers and a content security policy (4:15 to 4:36)
gaps:
  - "o1: no profile: the CORS rules are not tied to a dev profile and nothing is opened with permitAll"
  - "o2: running the security tests without the dev profile is not covered"
  - "o3: the risk of shipping an open profile is not covered; the checklist after 4:36 (secrets, HTTPS, actuator not public) is general"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 26 of a free Spring Boot 4 course (Spring Security 7); 1 views when checked, a small new channel
  - In this episode CORS applies to a protected API with session cookies, not to a dev profile that opens every endpoint
  - Fit was judged from the description and the transcript shown on the YouTube watch page (the video has no chapter markers); the video was not watched end to end
alternates:
  - title: Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL (Spring Universe)
    url: https://www.youtube.com/watch?v=Gdzp28_5FaQ
    reason: 8:22, 2026. Profiles in Spring Boot 4 (o1's profile half), without security; small channel; captions not reviewed
  - title: CORS in 100 Seconds (Fireship)
    url: https://www.youtube.com/watch?v=4KHiSt0oLJ0
    reason: 2:31, 2021. What CORS is; no Spring; captions not reviewed
rejected:
  - title: "Spring Security CORS: How to configure CORS in Spring Boot & Spring Security (Dan Vega)"
    url: https://www.youtube.com/watch?v=HRwlT_etr60
    reason: 22:47 (1367 s) exceeds the 14-minute budget. Workbook pick (segment 5:00 to 15:35), published 2022
---

# Video: Spring Boot Tutorial 26: CORS, CSRF and security best practices | Spring Boot & Microservices

Shaaban Ebrahim, 6:48 (408 s), https://www.youtube.com/watch?v=SlQmRDSFUww.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 2:20 to 4:36 of the 6:48 video: 2.27 optional watch minutes. The CSRF demonstration before 2:20 and the production checklist after 4:36 are extra.

## What it covers

Per its description and the transcript shown on its YouTube watch page:

- The same-origin rule: a dev front end on port 5173 and the API on 8080 are different origins, and CORS is how the server lets one origin read its answers; it does not protect the server (2:20 to 3:00).
- A CORS configuration bean with the exact front-end origin, never a wildcard with credentials, and cors() in the filter chain so preflights are answered before authentication (3:00 to 3:30).
- A preflight OPTIONS request allowed from the front end and refused from another origin; the bean must be named corsConfigurationSource (3:30 to 4:15).
- Security headers and a content security policy (4:15 to 4:36).

## Gaps against the objectives

- o1: no profile: the CORS rules are not tied to a dev profile and nothing is opened with permitAll.
- o2: running the security tests without the dev profile is not covered.
- o3: the risk of shipping an open profile is not covered; the checklist after 4:36 (secrets, HTTPS, actuator not public) is general.

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 26 of a free Spring Boot 4 course (Spring Security 7); 1 views when checked, a small new channel.
- In this episode CORS applies to a protected API with session cookies, not to a dev profile that opens every endpoint.
- Fit was judged from the description and the transcript shown on the YouTube watch page (the video has no chapter markers); the video was not watched end to end.

## Alternates

- Spring Universe, "Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL", https://www.youtube.com/watch?v=Gdzp28_5FaQ: 8:22, 2026. Profiles in Spring Boot 4 (o1's profile half), without security; small channel; captions not reviewed.
- Fireship, "CORS in 100 Seconds", https://www.youtube.com/watch?v=4KHiSt0oLJ0: 2:31, 2021. What CORS is; no Spring; captions not reviewed.

## Rejected

- Dan Vega, "Spring Security CORS: How to configure CORS in Spring Boot & Spring Security", https://www.youtube.com/watch?v=HRwlT_etr60: 22:47 (1367 s) exceeds the 14-minute budget. Workbook pick (segment 5:00 to 15:35), published 2022.
