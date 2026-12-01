---
title: What is API Gateway?
channel: ByteByteGo
url: https://www.youtube.com/watch?v=6ULyxuHKxg8
runtimeMinutes: 3.43
embeddable: true
checkedAt: 2026-12-01
covers:
  - An API gateway as the single entry point that sits between clients and a collection of backend services, and its common functions (0:07 to 0:42)
  - "A request's path through the gateway: validation, allow and deny lists, rate limits, and authentication through an identity provider (0:42 to 1:57)"
  - The gateway finding the right backend service through a service discovery component and path matching, then translating the protocol (1:57 to 2:31)
  - Circuit breaking, logging and monitoring, and deploying the gateway to several regions (2:31 to 3:06)
gaps:
  - "o2: service discovery appears only as the gateway's own lookup (server-side discovery); client-side discovery and the comparison between the two are not covered"
  - "o3: Compose's service-name DNS resolution is not covered"
cautions:
  - ByteByteGo, published 2022-11-01; an animated system-design explainer
  - Lists gateway features this topic does not teach, such as caching, billing and translation to gRPC; the last 20 seconds (3:06 to 3:26) promote the channel's newsletter
  - Fit was judged from the chapter markers on the YouTube watch page and from the transcript panel (the video's English caption track); the video was not watched end to end
alternates:
  - title: Service Discovery in Microservices | Microservices Primer Course (sudoCODE)
    url: https://www.youtube.com/watch?v=3UDJvF0CMkQ
    reason: 7:54 (474 s), 2023. A service registry, then server-side discovery (2:58 to 4:40) and client-side discovery (4:40 to 6:10), which matches o2; says little about what a gateway does for clients
rejected:
  - title: What is an API Gateway? (Gaurav Sen)
    url: https://www.youtube.com/watch?v=RbMxB_Cyx6A
    reason: Workbook candidate (segment 0:00 to 5:32). The whole video runs 15:01 (901 s), over the 10-minute budget that T17 applies to the full runtime
  - title: What is an API Gateway? (IBM Technology)
    url: https://www.youtube.com/watch?v=hWRRdICvMNs
    reason: 10:19 exceeds the 10-minute budget
---

# Video: What is API Gateway?

ByteByteGo, 3:26 (206 s), https://www.youtube.com/watch?v=6ULyxuHKxg8.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 3:26: 3.43 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page and its transcript:

- An API gateway as the single entry point that sits between clients and a collection of backend services, and its common functions (0:07 to 0:42).
- A request's path through the gateway: validation, allow and deny lists, rate limits, and authentication through an identity provider (0:42 to 1:57).
- The gateway finding the right backend service through a service discovery component and path matching, then translating the protocol (1:57 to 2:31).
- Circuit breaking, logging and monitoring, and deploying the gateway to several regions (2:31 to 3:06).

This matches objective o1.

## Gaps against the objectives

- o2: service discovery appears only as the gateway's own lookup (server-side discovery); client-side discovery and the comparison between the two are not covered.
- o3: Compose's service-name DNS resolution is not covered.

## Cautions

- ByteByteGo, published 2022-11-01; an animated system-design explainer.
- Lists gateway features this topic does not teach, such as caching, billing and translation to gRPC; the last 20 seconds (3:06 to 3:26) promote the channel's newsletter.
- Fit was judged from the chapter markers on the YouTube watch page and from the transcript panel (the video's English caption track); the video was not watched end to end.

## Alternates

- sudoCODE, "Service Discovery in Microservices | Microservices Primer Course", https://www.youtube.com/watch?v=3UDJvF0CMkQ: 7:54 (474 s), 2023. A service registry, then server-side discovery (2:58 to 4:40) and client-side discovery (4:40 to 6:10), which matches o2; says little about what a gateway does for clients.

## Rejected

- Gaurav Sen, "What is an API Gateway?", https://www.youtube.com/watch?v=RbMxB_Cyx6A: workbook candidate (segment 0:00 to 5:32). The whole video runs 15:01 (901 s), over the 10-minute budget that T17 applies to the full runtime.
- IBM Technology, "What is an API Gateway?", https://www.youtube.com/watch?v=hWRRdICvMNs: 10:19 exceeds the 10-minute budget.
