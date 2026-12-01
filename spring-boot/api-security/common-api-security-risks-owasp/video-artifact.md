---
title: "OWASP API Security Top Ten 2023 Update: What has changed?"
channel: Erik Wilde
url: https://www.youtube.com/watch?v=GOo387csZaU
runtimeMinutes: 11.13
embeddable: true
checkedAt: 2026-12-01
covers:
  - "The OWASP API Security Top 10 and its 2023 edition: authorization and authentication still at the top (1:33 to 3:11)"
  - "Changes from 2019 to 2023: merged categories, and new entries named as server-side request forgery, lack of protection from automated threats and unsafe consumption of APIs (3:11 to 5:01)"
  - "The Coinbase case: a trade request that sold one currency as another succeeded because the back end lacked a check (5:01 to 7:02)"
  - Relying on the user interface to enforce rules fails when clients call the API directly; the case is named as broken object level authorization, number one on the list (7:02 to 8:53)
gaps:
  - "o1: broken authentication (API2) and broken function level authorization (API5) are not explained"
  - "o2: the ownership check that fixes broken object level authorization is not shown"
  - "o3: no link to the course's own practices (validation, DTOs, error bodies, hashing, role checks)"
cautions:
  - "Erik Wilde's channel, published 2023-08-08: a conversation with Dan Barahona of APIsec University, not an OWASP recording"
  - Lack of protection from automated threats is the name from the 2023 release candidate; the final 2023 list names that entry API6 Unrestricted Access to Sensitive Business Flows
  - The Coinbase case is arguably a business-logic validation flaw as much as object-level authorization; the page's own BOLA example is a cleaner one
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Spring Boot Tutorial 23: Roles, authorization and method security | Spring Boot & Microservices (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=7vVRpr-Qxbs
    reason: "5:47 (347 s), 2026. For o2, watch 2:44 to 3:27: an ownership check in which a bean compares the post's author with the caller, so another user gets 403 and a missing post 404. It enforces ownership with @PreAuthorize method security, not in the service or query as the page does. Labelled \"AI: Content was made with AI\" on YouTube; the 2:44 to 3:27 claims were checked against its transcript"
rejected: []
---

# Video: OWASP API Security Top Ten 2023 Update: What has changed?

Erik Wilde, 11:08 (668 s), https://www.youtube.com/watch?v=GOo387csZaU.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 1:33 to 8:53 of the 11:08 video: 7.33 optional watch minutes. You can skip the 2019 versus 2023 comparison (3:11 to 5:01) if you have not seen the 2019 list.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- The OWASP API Security Top 10 and its 2023 edition: authorization and authentication still at the top (1:33 to 3:11).
- Changes from 2019 to 2023: merged categories, and new entries named as server-side request forgery, lack of protection from automated threats and unsafe consumption of APIs (3:11 to 5:01).
- The Coinbase case: a trade request that sold one currency as another succeeded because the back end lacked a check (5:01 to 7:02).
- Relying on the user interface to enforce rules fails when clients call the API directly; the case is named as broken object level authorization, number one on the list (7:02 to 8:53).

## Gaps against the objectives

- o1: broken authentication (API2) and broken function level authorization (API5) are not explained.
- o2: the ownership check that fixes broken object level authorization is not shown.
- o3: no link to the course's own practices (validation, DTOs, error bodies, hashing, role checks).

## Cautions

- Erik Wilde's channel, published 2023-08-08: a conversation with Dan Barahona of APIsec University, not an OWASP recording.
- Lack of protection from automated threats is the name from the 2023 release candidate; the final 2023 list names that entry API6 Unrestricted Access to Sensitive Business Flows.
- The Coinbase case is arguably a business-logic validation flaw as much as object-level authorization; the page's own BOLA example is a cleaner one.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Shaaban Ebrahim, "Spring Boot Tutorial 23: Roles, authorization and method security | Spring Boot & Microservices", https://www.youtube.com/watch?v=7vVRpr-Qxbs: 5:47 (347 s), 2026. For o2, watch 2:44 to 3:27: an ownership check in which a bean compares the post's author with the caller, so another user gets 403 and a missing post 404. It enforces ownership with @PreAuthorize method security, not in the service or query as the page does. Labelled "AI: Content was made with AI" on YouTube; the 2:44 to 3:27 claims were checked against its transcript.

## Rejected

- None recorded.
