---
title: "Spring Boot Tutorial 47: Actuator and health checks | Spring Boot & Microservices"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=of7I8NdG79g
runtimeMinutes: 5.3
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Adding Actuator: over HTTP only health is exposed by default, and it says only UP (0:00 to 0:49)"
  - Choosing what to expose; why exposing every endpoint with a wildcard reveals beans, configuration, mappings, thread dumps and loggers; never on a public port (0:49 to 1:16)
  - "Health components: the database contributor checks a borrowed connection, disk space, liveness and readiness, and the overall status is the worst of them (1:16 to 1:46)"
  - A custom health indicator, and why it should extend AbstractHealthIndicator so an exception becomes DOWN rather than a 500 (1:46 to 2:36)
  - Status-to-HTTP mapping replaces the defaults, so test the down case (2:36 to 3:03)
  - Liveness asks whether to restart, readiness whether to send traffic; the video adds the database check to the readiness group (Spring Boot does not do this by default), so a database outage then marks readiness down but not liveness; external systems never belong in liveness (3:03 to 3:32)
  - The info endpoint (3:32 to 3:54)
  - A separate management port (3:54 to 4:13)
  - A recap (4:13 to 4:38)
gaps:
  - "o1: the episode shows details with show-details always for the lesson; the page uses show-components and keeps details hidden"
  - "o3: the liveness and readiness chapter (3:03 to 3:32) is brief, about 30 seconds"
cautions:
  - Shaaban Ebrahim, published 2026-11-19, episode 47 of a free Spring Boot 4 course; 4 views when checked, a small new channel
  - "YouTube labels this video 'AI: Content was made with AI'. Its Actuator claims were checked against the Spring Boot 4.1 reference and match; the database check is in the readiness group because the video adds it there, not by default"
  - It sets show-details to always only for the lesson and says to use when-authorized with Spring Security in production
  - Custom indicators, status mapping, build info and a separate management port go beyond this topic
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: "Spring Boot Health Checks: Liveness and Readiness | Spring Boot Unit 22 (Learn Programming With Vivek)"
    url: https://www.youtube.com/watch?v=tR_TVlCJ7Ek
    reason: 6:15, 2026. Liveness and readiness groups (o3); small channel; captions not reviewed
  - title: Expose & Enable Spring Boot Actuator Endpoints (Cameron McKenzie)
    url: https://www.youtube.com/watch?v=7CgPNkpEtyY
    reason: 4:34 (274 s), 2024. Exposing and enabling endpoints (o2) only; captions not reviewed
rejected:
  - title: Spring Boot Actuator Full Tutorial (Cameron McKenzie)
    url: https://www.youtube.com/watch?v=CCMAhpVvpyk
    reason: 27:23 (1643 s) exceeds the 12-minute budget. Workbook pick (segment 3:45 to 13:04)
---

# Video: Spring Boot Tutorial 47: Actuator and health checks | Spring Boot & Microservices

Shaaban Ebrahim, 5:18 (318 s), https://www.youtube.com/watch?v=of7I8NdG79g.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:00 to 4:38 of the 5:18 video: 4.63 optional watch minutes. Stop before the next-episode preview at 4:38 (a Kafka indicator, a secured actuator and a startup check).

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Adding Actuator: over HTTP only health is exposed by default, and it says only UP (0:00 to 0:49).
- Choosing what to expose; why exposing every endpoint with a wildcard reveals beans, configuration, mappings, thread dumps and loggers; never on a public port (0:49 to 1:16).
- Health components: the database contributor checks a borrowed connection, disk space, liveness and readiness, and the overall status is the worst of them (1:16 to 1:46).
- A custom health indicator, and why it should extend AbstractHealthIndicator so an exception becomes DOWN rather than a 500 (1:46 to 2:36).
- Status-to-HTTP mapping replaces the defaults, so test the down case (2:36 to 3:03).
- Liveness asks whether to restart, readiness whether to send traffic; the video adds the database check to the readiness group (Spring Boot does not do this by default), so a database outage then marks readiness down but not liveness; external systems never belong in liveness (3:03 to 3:32).
- The info endpoint (3:32 to 3:54).
- A separate management port (3:54 to 4:13).
- A recap (4:13 to 4:38).

## Gaps against the objectives

- o1: the episode shows details with show-details always for the lesson; the page uses show-components and keeps details hidden.
- o3: the liveness and readiness chapter (3:03 to 3:32) is brief, about 30 seconds.

## Cautions

- Shaaban Ebrahim, published 2026-11-19, episode 47 of a free Spring Boot 4 course; 4 views when checked, a small new channel.
- YouTube labels this video 'AI: Content was made with AI'. Its Actuator claims were checked against the Spring Boot 4.1 reference and match; the database check is in the readiness group because the video adds it there, not by default.
- It sets show-details to always only for the lesson and says to use when-authorized with Spring Security in production.
- Custom indicators, status mapping, build info and a separate management port go beyond this topic.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Learn Programming With Vivek, "Spring Boot Health Checks: Liveness and Readiness | Spring Boot Unit 22", https://www.youtube.com/watch?v=tR_TVlCJ7Ek: 6:15, 2026. Liveness and readiness groups (o3); small channel; captions not reviewed.
- Cameron McKenzie, "Expose & Enable Spring Boot Actuator Endpoints", https://www.youtube.com/watch?v=7CgPNkpEtyY: 4:34 (274 s), 2024. Exposing and enabling endpoints (o2) only; captions not reviewed.

## Rejected

- Cameron McKenzie, "Spring Boot Actuator Full Tutorial", https://www.youtube.com/watch?v=CCMAhpVvpyk: 27:23 (1643 s) exceeds the 12-minute budget. Workbook pick (segment 3:45 to 13:04).
