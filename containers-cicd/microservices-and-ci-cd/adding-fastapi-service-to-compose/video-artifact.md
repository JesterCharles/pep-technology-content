---
title: "localhost vs 127.0.0.1 vs 0.0.0.0: Why Your App Works Locally But Not in Docker"
channel: SynapByte
url: https://www.youtube.com/watch?v=N2ydIO3NcPU
runtimeMinutes: 5.85
embeddable: true
checkedAt: 2026-12-01
covers:
  - "The symptom: an app that works on the host refuses connections once it runs in a container (0:00 to 0:26)"
  - "localhost as a name in /etc/hosts, 127.0.0.1 as the loopback address that never leaves the machine, and binding to 0.0.0.0 as listening on every interface (0:53 to 2:33)"
  - "Why a container's own loopback is unreachable through a published port, and the fix of binding the server to 0.0.0.0, shown for Vite, Flask and Rails (2:33 to 3:43)"
  - "The IPv6 ::1 variant of the same error, the exposure that 0.0.0.0 brings, publishing a port on 127.0.0.1 only, and a one-screen summary (3:43 to 5:51)"
gaps:
  - "o1: adding a FastAPI service built from its own Dockerfile, and its own database service, to compose.yaml is not covered"
  - "o2: setting the service's database URL from environment variables that name its database service is not covered"
  - "o3: the fix is shown for Vite, Flask and Rails, not for Uvicorn's --host 0.0.0.0, and only for a published port reached from the host, not a call from another service on the Compose network"
cautions:
  - SynapByte, published 2026-09-25; a third-party animated explainer, not an official source
  - Uses docker run -p rather than Compose; the IPv6 and firewall points (3:43 to 5:01) go beyond this topic
  - Fit was judged from the chapter markers in the description and on the YouTube watch page and from the transcript panel (YouTube's automatic caption track); the video was not watched end to end
alternates:
  - title: What is Docker Compose? | Docker Concepts (Docker)
    url: https://www.youtube.com/watch?v=f3xb7kt_dH4
    reason: 2:33 (153 s), 2024. First-party; a general introduction to defining several services in one Compose file, with no FastAPI service, database URL or 0.0.0.0 binding
rejected:
  - title: Ultimate Docker Compose Tutorial (TechWorld with Nana)
    url: https://www.youtube.com/watch?v=SXwC9fSwct8
    reason: Workbook candidate (segment 27:18 to 40:36). The whole video runs 1:03:14 (3794 s), over the 13-minute budget that T17 applies to the full runtime
  - title: Docker Compose Tutorial - Docker in Practice || Docker Tutorial 9 (TechWorld with Nana)
    url: https://www.youtube.com/watch?v=MVIcrmeV_6c
    reason: 13:01 exceeds the 13-minute budget
---

# Video: localhost vs 127.0.0.1 vs 0.0.0.0

SynapByte, 5:51 (351 s), https://www.youtube.com/watch?v=N2ydIO3NcPU.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 5:51: 5.85 optional watch minutes.

## What it covers

Per the chapter markers in its description and on its YouTube watch page, and its transcript:

- The symptom: an app that works on the host refuses connections once it runs in a container (0:00 to 0:26).
- `localhost` as a name in `/etc/hosts`, `127.0.0.1` as the loopback address that never leaves the machine, and binding to `0.0.0.0` as listening on every interface (0:53 to 2:33).
- Why a container's own loopback is unreachable through a published port, and the fix of binding the server to `0.0.0.0`, shown for Vite, Flask and Rails (2:33 to 3:43).
- The IPv6 `::1` variant of the same error, the exposure that `0.0.0.0` brings, publishing a port on `127.0.0.1` only, and a one-screen summary (3:43 to 5:51).

This matches objective o3.

## Gaps against the objectives

- o1: adding a FastAPI service built from its own Dockerfile, and its own database service, to `compose.yaml` is not covered.
- o2: setting the service's database URL from environment variables that name its database service is not covered.
- o3: the fix is shown for Vite, Flask and Rails, not for Uvicorn's `--host 0.0.0.0`, and only for a published port reached from the host, not a call from another service on the Compose network.

## Cautions

- SynapByte, published 2026-09-25; a third-party animated explainer, not an official source.
- Uses `docker run -p` rather than Compose; the IPv6 and firewall points (3:43 to 5:01) go beyond this topic.
- Fit was judged from the chapter markers in the description and on the YouTube watch page and from the transcript panel (YouTube's automatic caption track); the video was not watched end to end.

## Alternates

- Docker, "What is Docker Compose? | Docker Concepts", https://www.youtube.com/watch?v=f3xb7kt_dH4: 2:33 (153 s), 2024. First-party; a general introduction to defining several services in one Compose file, with no FastAPI service, database URL or `0.0.0.0` binding.

## Rejected

- TechWorld with Nana, "Ultimate Docker Compose Tutorial", https://www.youtube.com/watch?v=SXwC9fSwct8: workbook candidate (segment 27:18 to 40:36). The whole video runs 1:03:14 (3794 s), over the 13-minute budget that T17 applies to the full runtime.
- TechWorld with Nana, "Docker Compose Tutorial - Docker in Practice || Docker Tutorial 9", https://www.youtube.com/watch?v=MVIcrmeV_6c: 13:01 exceeds the 13-minute budget.
