---
title: "Spring Boot Tutorial 23: Roles, authorization and method security | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=7vVRpr-Qxbs
runtimeMinutes: 5.78
embeddable: true
checkedAt: 2026-12-01
covers:
  - Authentication answers who you are (401 Unauthorized when unknown); authorization answers whether you may (403 Forbidden) (0:00 to 0:48)
  - "Granted authorities and the ROLE_ prefix; URL rules in the filter chain: public reads, hasRole for the admin area, a permission for creating posts, with each user's 401 or 403 shown (0:48 to 1:32)"
  - hasRole adds the prefix itself and Spring refuses to start if you write it too; a role hierarchy (1:32 to 2:18)
gaps:
  - "o1: rules by HTTP method are not shown separately from paths"
  - "o3: testing with MockMvc and Spring Security's test support is not in this episode; its episode 31 (an alternate) covers it"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 23 of a free Spring Boot 4 course (Spring Security 7); 7 views when checked, a small new channel
  - Permissions such as post:write and the role hierarchy go beyond the page
  - Fit was judged from the description and the transcript shown on the YouTube watch page (the video has no chapter markers); the video was not watched end to end
alternates:
  - title: Test Protected (Spring Security) Controller Endpoints With MockMvc (Philip Riecks)
    url: https://www.youtube.com/watch?v=oLtXe1wgSC8
    reason: "6:41 (401 s), 2020. Workbook pick: @WithMockUser, the user(...).roles(...) and csrf() request post-processors, and a test whose 401 becomes a 403 (o2, o3). Kept as an alternate because its security configuration predates Spring Security 6 and the captions do not show which style it uses"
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

Per its description and the transcript shown on its YouTube watch page:

- Authentication answers who you are (401 Unauthorized when unknown); authorization answers whether you may (403 Forbidden) (0:00 to 0:48).
- Granted authorities and the ROLE_ prefix; URL rules in the filter chain: public reads, hasRole for the admin area, a permission for creating posts, with each user's 401 or 403 shown (0:48 to 1:32).
- hasRole adds the prefix itself and Spring refuses to start if you write it too; a role hierarchy (1:32 to 2:18).

## Gaps against the objectives

- o1: rules by HTTP method are not shown separately from paths.
- o3: testing with MockMvc and Spring Security's test support is not in this episode; its episode 31 (an alternate) covers it.

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 23 of a free Spring Boot 4 course (Spring Security 7); 7 views when checked, a small new channel.
- Permissions such as post:write and the role hierarchy go beyond the page.
- Fit was judged from the description and the transcript shown on the YouTube watch page (the video has no chapter markers); the video was not watched end to end.

## Alternates

- Philip Riecks, "Test Protected (Spring Security) Controller Endpoints With MockMvc", https://www.youtube.com/watch?v=oLtXe1wgSC8: 6:41 (401 s), 2020. Workbook pick: @WithMockUser, the user(...).roles(...) and csrf() request post-processors, and a test whose 401 becomes a 403 (o2, o3). Kept as an alternate because its security configuration predates Spring Security 6 and the captions do not show which style it uses.
- Shaaban Ebrahim, "Spring Boot Tutorial 31: Integration tests and testing security | Spring Boot & Microservices", https://www.youtube.com/watch?v=J-_ztgjeqEc: 4:46, 2026. Spring Boot 4: @WithMockUser and user() in a web slice, and 401 and 403 checked over real HTTP (o3); it warns that a web slice must import your security config.

## Rejected

- Spring I/O, "Authorization in Spring Security: permissions, roles and beyond by Daniel Garnier-Moiroux @Spring IO", https://www.youtube.com/watch?v=-x8-s3QnhMQ: 49:34 exceeds the 15-minute budget.
