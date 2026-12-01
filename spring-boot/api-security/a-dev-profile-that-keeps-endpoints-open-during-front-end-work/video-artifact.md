---
title: "Spring Boot Tutorial 26: CORS, CSRF and security best practices | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=SlQmRDSFUww
runtimeMinutes: 6.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - "The same-origin rule: a dev front end on port 5173 and the API on 8080 are different origins, and CORS is how the server lets one origin read its answers; it does not protect the server (2:26 to 2:52)"
  - A CORS configuration bean with the exact front-end origin, never a wildcard with credentials, and cors() in the filter chain so preflights are answered before authentication (2:52 to 3:23)
  - A preflight OPTIONS request allowed from the front end and refused from another origin (3:23 to 3:48)
  - "The trap: a bean with another name made every preflight return 200 without CORS headers, because cors() looks for a bean named corsConfigurationSource and otherwise falls back to Spring MVC's CORS settings (3:48 to 4:12)"
gaps:
  - "o1: no profile: the CORS rules are not tied to a dev profile and nothing is opened with permitAll"
  - "o2: running the security tests without the dev profile is not covered"
  - "o3: the risk of shipping an open profile is not covered; the checklist from 4:39 (secrets, HTTPS, actuator not public) is general"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 26 of a free Spring Boot 4 course (Spring Security 7); 1 view when checked, a small new channel
  - "YouTube labels this video \"AI: Content was made with AI\" (seen 2026-12-01); the claims in 2:26 to 4:12 were checked against its transcript and the Spring Security 7.1 CORS reference and source and are accurate and current for Spring Boot 4.1 and Spring Security 7"
  - The video's CORS bean allows credentials and the CSRF header because its API uses session cookies (2:52 to 3:23); the page's dev chain permits every request without cookies, so it needs only the exact front-end origin and the methods and headers the front end sends
  - The bean name matters only when cors() looks the source up itself; passing the source with cors(c -> c.configurationSource(...)) skips the lookup, which the video does not show
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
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

Watch 2:26 to 4:12 of the 6:48 video: 1.77 optional watch minutes. The CSRF demonstration before 2:26, and the security headers and production checklist from 4:12, are extra.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- The same-origin rule: a dev front end on port 5173 and the API on 8080 are different origins, and CORS is how the server lets one origin read its answers; it does not protect the server (2:26 to 2:52).
- A CORS configuration bean with the exact front-end origin, never a wildcard with credentials, and cors() in the filter chain so preflights are answered before authentication (2:52 to 3:23).
- A preflight OPTIONS request allowed from the front end and refused from another origin (3:23 to 3:48).
- The trap: a bean with another name made every preflight return 200 without CORS headers, because cors() looks for a bean named corsConfigurationSource and otherwise falls back to Spring MVC's CORS settings (3:48 to 4:12).

## Gaps against the objectives

- o1: no profile: the CORS rules are not tied to a dev profile and nothing is opened with permitAll.
- o2: running the security tests without the dev profile is not covered.
- o3: the risk of shipping an open profile is not covered; the checklist from 4:39 (secrets, HTTPS, actuator not public) is general.

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 26 of a free Spring Boot 4 course (Spring Security 7); 1 view when checked, a small new channel.
- YouTube labels this video "AI: Content was made with AI" (seen 2026-12-01); the claims in 2:26 to 4:12 were checked against its transcript and the Spring Security 7.1 CORS reference and source and are accurate and current for Spring Boot 4.1 and Spring Security 7.
- The video's CORS bean allows credentials and the CSRF header because its API uses session cookies (2:52 to 3:23); the page's dev chain permits every request without cookies, so it needs only the exact front-end origin and the methods and headers the front end sends.
- The bean name matters only when cors() looks the source up itself; passing the source with cors(c -> c.configurationSource(...)) skips the lookup, which the video does not show.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Spring Universe, "Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL", https://www.youtube.com/watch?v=Gdzp28_5FaQ: 8:22, 2026. Profiles in Spring Boot 4 (o1's profile half), without security; small channel; captions not reviewed.
- Fireship, "CORS in 100 Seconds", https://www.youtube.com/watch?v=4KHiSt0oLJ0: 2:31, 2021. What CORS is; no Spring; captions not reviewed.

## Rejected

- Dan Vega, "Spring Security CORS: How to configure CORS in Spring Boot & Spring Security", https://www.youtube.com/watch?v=HRwlT_etr60: 22:47 (1367 s) exceeds the 14-minute budget. Workbook pick (segment 5:00 to 15:35), published 2022.
