---
title: "Spring Boot Tutorial 23: Roles, authorization and method security | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=7vVRpr-Qxbs
runtimeMinutes: 5.78
embeddable: true
checkedAt: 2026-12-01
covers:
  - Authentication answers who you are (401 Unauthorized when unknown); authorization answers whether you may (403 Forbidden) (0:00 to 0:44)
  - "Granted authorities and the ROLE_ prefix; URL rules in the filter chain: public reads, hasRole for the admin area, a permission for creating posts, with each user's 401 or 403 shown (0:44 to 1:37)"
  - hasRole adds the prefix itself and Spring refuses to start if you write it too; a role hierarchy (1:37 to 2:18)
gaps:
  - "o1: rules by HTTP method are implied (reading posts is public while creating a post needs a permission, and at 2:18 it says URL rules see only the path and the method) but HttpMethod matchers are not explained"
  - "o3: testing with MockMvc and Spring Security's test support is not in this episode; the alternates cover it: Philip Riecks 1:30 to 6:41, or episode 31"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 23 of a free Spring Boot 4 course (Spring Security 7); 7 views when checked, a small new channel
  - "YouTube labels this video \"AI: Content was made with AI\" (seen 2026-12-01); the claims in 0:00 to 2:18 were checked against its transcript and the Spring Security 7.1 reference and source and are accurate and current for Spring Boot 4.1 and Spring Security 7"
  - Permissions such as post:write and the role hierarchy go beyond the page
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: Test Protected (Spring Security) Controller Endpoints With MockMvc (Philip Riecks)
    url: https://www.youtube.com/watch?v=oLtXe1wgSC8
    reason: "6:41 (401 s), 2020. Workbook pick. Its setup at 0:00 to 1:30 shows a security configuration from before Spring Security 6 (the captions do not show its exact style; 2020-era WebSecurityConfigurerAdapter or antMatchers code does not compile on Spring Security 7). From 1:30 its test techniques still apply on Spring Security 7: @WithMockUser (about 2:28), the user(...).roles(...) request post-processor (about 4:37) and csrf() (about 5:31 to 5:56), with a test whose 401 becomes a 403 (o2, o3). The csrf() step is not needed on the page's stateless API, where CSRF is off"
  - title: "Spring Boot Tutorial 31: Integration tests and testing security | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=J-_ztgjeqEc
    reason: "4:46, 2026. Spring Boot 4: @WithMockUser and user() in a web slice, and 401 and 403 checked over real HTTP (o3); it warns that a web slice must import your security config"
rejected:
  - title: "Authorization in Spring Security: permissions, roles and beyond by Daniel Garnier-Moiroux @Spring IO (Spring I/O)"
    url: https://www.youtube.com/watch?v=-x8-s3QnhMQ
    reason: 49:34 exceeds the 15-minute budget
---

# Video: Spring Boot Tutorial 23: Roles, authorization and method security | Spring Boot & Microservices

Shaaban Ebrahim, 5:47 (347 s), https://www.youtube.com/watch?v=7vVRpr-Qxbs.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:00 to 2:18 of the 5:47 video: 2.30 optional watch minutes. Method security after 2:18 is beyond this topic.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Authentication answers who you are (401 Unauthorized when unknown); authorization answers whether you may (403 Forbidden) (0:00 to 0:44).
- Granted authorities and the ROLE_ prefix; URL rules in the filter chain: public reads, hasRole for the admin area, a permission for creating posts, with each user's 401 or 403 shown (0:44 to 1:37).
- hasRole adds the prefix itself and Spring refuses to start if you write it too; a role hierarchy (1:37 to 2:18).

## Gaps against the objectives

- o1: rules by HTTP method are implied (reading posts is public while creating a post needs a permission, and at 2:18 it says URL rules see only the path and the method) but HttpMethod matchers are not explained.
- o3: testing with MockMvc and Spring Security's test support is not in this episode; the alternates cover it: Philip Riecks 1:30 to 6:41, or episode 31.

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 23 of a free Spring Boot 4 course (Spring Security 7); 7 views when checked, a small new channel.
- YouTube labels this video "AI: Content was made with AI" (seen 2026-12-01); the claims in 0:00 to 2:18 were checked against its transcript and the Spring Security 7.1 reference and source and are accurate and current for Spring Boot 4.1 and Spring Security 7.
- Permissions such as post:write and the role hierarchy go beyond the page.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Philip Riecks, "Test Protected (Spring Security) Controller Endpoints With MockMvc", https://www.youtube.com/watch?v=oLtXe1wgSC8: 6:41 (401 s), 2020. Workbook pick. Its setup at 0:00 to 1:30 shows a security configuration from before Spring Security 6 (the captions do not show its exact style; 2020-era WebSecurityConfigurerAdapter or antMatchers code does not compile on Spring Security 7). From 1:30 its test techniques still apply on Spring Security 7: @WithMockUser (about 2:28), the user(...).roles(...) request post-processor (about 4:37) and csrf() (about 5:31 to 5:56), with a test whose 401 becomes a 403 (o2, o3). The csrf() step is not needed on the page's stateless API, where CSRF is off.
- Shaaban Ebrahim, "Spring Boot Tutorial 31: Integration tests and testing security | Spring Boot & Microservices", https://www.youtube.com/watch?v=J-_ztgjeqEc: 4:46, 2026. Spring Boot 4: @WithMockUser and user() in a web slice, and 401 and 403 checked over real HTTP (o3); it warns that a web slice must import your security config.

## Rejected

- Spring I/O, "Authorization in Spring Security: permissions, roles and beyond by Daniel Garnier-Moiroux @Spring IO", https://www.youtube.com/watch?v=-x8-s3QnhMQ: 49:34 exceeds the 15-minute budget.
