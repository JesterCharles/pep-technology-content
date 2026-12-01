---
title: Spring Boot Profiles Explained: Dev, Test and Prod Without Changing Code
channel: TheCodeStorm
url: https://www.youtube.com/watch?v=xjhjYBFxHBA
runtimeMinutes: 3.87
embeddable: true
checkedAt: 2026-12-01
covers:
  - What a profile is, a way to choose configuration and beans by environment (0:00 to 0:33)
  - Profile-specific application-dev.properties and application-prod.properties files beside the default application.properties, and @Profile on a bean (0:33 to 2:00)
  - Three ways to set the active profile, in the default application.properties, as a VM option in the IDE run configuration, and on a Gradle or Maven command line, then switching from dev to prod (2:00 to 3:52)
gaps:
  - "o1: why a dev profile that leaves endpoints open must never be active outside local development is not covered"
  - "o2: the SPRING_PROFILES_ACTIVE environment variable and the startup-log check are not shown (it uses a Gradle command and checks an endpoint), and pointing the front end at the back end with a Vite environment variable is not covered"
  - "o3: checking that an unauthenticated request is refused after the switch is not covered"
cautions:
  - TheCodeStorm, published 2024-07-20; a small channel (about 2.4 thousand subscribers and 112 views on 2026-12-01)
  - The example switches message-topic settings (partition and replica counts), not security; the dev profile in this course belongs to the course's own back end
  - Its first method (2:03 to 2:20) sets spring.profiles.active=dev in the default application.properties. That file ships with the application, so dev would be active wherever it runs unless something overrides it; for this course's open dev profile, choose dev only per local run (a run command or environment variable, as the page shows) and remove any such line from the committed default file
  - The video does not state which Spring Boot version it uses
  - Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end
alternates: []
rejected:
  - title: Spring Boot Profiles: Manage Dev, Staging & Production Environments Easily (Philipp Lackner)
    url: https://www.youtube.com/watch?v=mGo_IToQ7EE
    reason: Its 22:47 runtime exceeds the 11-minute topic budget, which applies to the whole video rather than a segment
  - title: Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL (Spring Universe)
    url: https://www.youtube.com/watch?v=Gdzp28_5FaQ
    reason: Its chapters match the topic well, but on 2026-12-01 the channel had 21 subscribers and the video 23 views, too small a track record to recommend
  - title: Spring Boot 4 Profiles: Separate Dev and Production Configuration (LeetJourney)
    url: https://www.youtube.com/watch?v=463tdBdTw04
    reason: 3:26, Spring Boot 4. It shows overriding the profile with the SPRING_PROFILES_ACTIVE environment variable (1:55 to 2:11) and the startup line that names the active profile (2:16 to 2:25), but it presents dev in the default application YAML as the typical setup, overridden in production (1:36 to 1:50), the opposite of keeping dev opt-in for local runs; it has no chapters
---

# Video: Spring Boot Profiles Explained: Dev, Test and Prod Without Changing Code

TheCodeStorm, 3:52 (232 s), https://www.youtube.com/watch?v=xjhjYBFxHBA.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 3:52: 3.87 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its captions:

- What a profile is, a way to choose configuration and beans by environment (0:00 to 0:33).
- Profile-specific application-dev.properties and application-prod.properties files beside the default application.properties, and @Profile on a bean (0:33 to 2:00).
- Three ways to set the active profile, in the default application.properties, as a VM option in the IDE run configuration, and on a Gradle or Maven command line, then switching from dev to prod (2:00 to 3:52).

## Gaps against the objectives

- o1: why a dev profile that leaves endpoints open must never be active outside local development is not covered.
- o2: the SPRING_PROFILES_ACTIVE environment variable and the startup-log check are not shown (it uses a Gradle command and checks an endpoint), and pointing the front end at the back end with a Vite environment variable is not covered.
- o3: checking that an unauthenticated request is refused after the switch is not covered.

## Cautions

- TheCodeStorm, published 2024-07-20; a small channel (about 2.4 thousand subscribers and 112 views on 2026-12-01).
- The example switches message-topic settings (partition and replica counts), not security; the dev profile in this course belongs to the course's own back end.
- Its first method (2:03 to 2:20) sets spring.profiles.active=dev in the default application.properties. That file ships with the application, so dev would be active wherever it runs unless something overrides it; for this course's open dev profile, choose dev only per local run (a run command or environment variable, as the page shows) and remove any such line from the committed default file.
- The video does not state which Spring Boot version it uses.
- Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end.

## Alternates

- None recorded.

## Rejected

- Philipp Lackner, "Spring Boot Profiles: Manage Dev, Staging & Production Environments Easily", https://www.youtube.com/watch?v=mGo_IToQ7EE: its 22:47 runtime exceeds the 11-minute topic budget, which applies to the whole video rather than a segment.
- Spring Universe, "Spring Boot 4 Profiles for dev, test and prod, plus a Little SpEL", https://www.youtube.com/watch?v=Gdzp28_5FaQ: its chapters match the topic well, but on 2026-12-01 the channel had 21 subscribers and the video 23 views, too small a track record to recommend.
- LeetJourney, "Spring Boot 4 Profiles: Separate Dev and Production Configuration", https://www.youtube.com/watch?v=463tdBdTw04: 3:26, Spring Boot 4. It shows overriding the profile with the SPRING_PROFILES_ACTIVE environment variable (1:55 to 2:11) and the startup line that names the active profile (2:16 to 2:25), but it presents dev in the default application YAML as the typical setup, overridden in production (1:36 to 1:50), the opposite of keeping dev opt-in for local runs; it has no chapters.
