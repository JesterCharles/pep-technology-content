---
title: "Java DTO Guide: Fix Your API Design with One Simple Pattern"
channel: CyberJAR
url: https://www.youtube.com/watch?v=cZ0duxFoU0w
runtimeMinutes: 14.42
embeddable: true
checkedAt: 2026-12-01
covers:
  - What a DTO is in Spring Boot (0:00 to 0:22)
  - Why you should not return entities from the API (0:22 to 1:00), and the benefits of DTOs (1:00 to 1:24)
  - Creating a DTO class and mapping to it by hand (1:24 to 2:41)
  - Updating the service and controller to use the DTO (2:41 to 2:57)
  - Kinds of DTO (2:57 to 4:12)
gaps:
  - "o1: whether its DTOs are Java records is not stated in its chapters"
  - "o3: that returning entities can leak fields is the subject of 0:22 to 1:00, but lazy loading during serialization is not named; unconfirmed"
cautions:
  - CyberJAR, a third-party channel, published 2025-06-19
  - "Over nine minutes (4:12 to 13:34) are about generating the mapping with MapStruct; the page maps by hand in one mapper, so the part that matches this topic is 0:00 to 4:12"
  - Where DTOs are used beyond REST, such as Kafka (13:34 to 13:59), is beyond this topic
  - Fit was judged from the chapter markers and the description; the video was not watched end to end and no transcript was read
alternates: []
rejected: []
---

# Video: Java DTO Guide

CyberJAR, 14:25 (865 s), https://www.youtube.com/watch?v=cZ0duxFoU0w.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers and description:

- What a DTO is in Spring Boot (0:00 to 0:22).
- Why you should not return entities from the API (0:22 to 1:00), and the benefits of DTOs (1:00 to 1:24).
- Creating a DTO class and mapping to it by hand (1:24 to 2:41).
- Updating the service and controller to use the DTO (2:41 to 2:57).
- Kinds of DTO (2:57 to 4:12).

The part that matches this topic runs from 0:00 to 4:12; the rest is mostly MapStruct. It matches objective o2 and parts of o1 and o3.

## Gaps against the objectives

- o1: whether the DTOs are records is not stated.
- o3: lazy loading during serialization is unconfirmed.

## Alternates

None recorded.

## Rejected

None. The workbook candidate is live, embeddable and within the 15-minute budget.
