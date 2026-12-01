---
title: Jenkinsfile - Jenkins Pipeline Tutorial for Beginners 3/4
channel: TechWorld with Nana
url: https://www.youtube.com/watch?v=MY1w7sWW5ms
runtimeMinutes: 10.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - Scripted pipeline syntax against declarative pipeline syntax in a Jenkinsfile (0:32 to 1:52)
  - "The required declarative structure: pipeline, agent any, stages, and a stage with steps, written as build, test and deploy stages (1:52 to 4:34)"
  - Running the Jenkinsfile from a multibranch pipeline and reading each stage's log, including the checkout stage Jenkins adds (4:34 to 7:09)
gaps:
  - "o1: Jenkins is not compared with a GitHub Actions workflow; the stages-and-steps versus jobs-and-steps mapping is left to the page"
  - "o2: container registries and reading an image reference as registry, repository and tag are not covered"
  - "o3: Kubernetes Deployments and Services, and continuous delivery against continuous deployment, are not covered"
cautions:
  - TechWorld with Nana, published 2020-02-15; part 3 of a four-part series that relies on the multibranch pipeline built in part 2, and the Jenkins interface has changed since it was recorded
  - Assigned segment ends at 7:09; Replay and Restart from stage after that point are beyond this topic
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript panel (YouTube's automatic caption track); the video was not watched end to end
alternates:
  - title: Continuous Deployment vs. Continuous Delivery (IBM Technology)
    url: https://www.youtube.com/watch?v=LNLKZ4Rvk8w
    reason: 5:35, about seven years old. Title and length from YouTube search results only; aimed at the delivery-versus-deployment half of o3, content not reviewed
rejected:
  - title: Complete Jenkins Pipeline Tutorial | Jenkinsfile explained (TechWorld with Nana)
    url: https://www.youtube.com/watch?v=7KCS70sCoK0
    reason: Workbook candidate (segment 0:11 to 8:40). The whole video runs 35:05 (2105 s), over the 12-minute budget that T17 applies to the full runtime
---

# Video: Jenkinsfile - Jenkins Pipeline Tutorial for Beginners 3/4

TechWorld with Nana, 10:24 (624 s), https://www.youtube.com/watch?v=MY1w7sWW5ms.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:00 to 7:09 of the 10:24 video: 7.15 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its transcript:

- Scripted pipeline syntax against declarative pipeline syntax in a Jenkinsfile (0:32 to 1:52).
- The required declarative structure: `pipeline`, `agent any`, `stages`, and a `stage` with `steps`, written as build, test and deploy stages (1:52 to 4:34).
- Running the Jenkinsfile from a multibranch pipeline and reading each stage's log, including the checkout stage Jenkins adds (4:34 to 7:09).

This supports the Jenkins half of objective o1.

## Gaps against the objectives

- o1: Jenkins is not compared with a GitHub Actions workflow; the stages-and-steps versus jobs-and-steps mapping is left to the page.
- o2: container registries and reading an image reference as registry, repository and tag are not covered.
- o3: Kubernetes Deployments and Services, and continuous delivery against continuous deployment, are not covered.

## Cautions

- TechWorld with Nana, published 2020-02-15; part 3 of a four-part series that relies on the multibranch pipeline built in part 2, and the Jenkins interface has changed since it was recorded.
- Assigned segment ends at 7:09; Replay and Restart from stage after that point are beyond this topic.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript panel (YouTube's automatic caption track); the video was not watched end to end.

## Alternates

- IBM Technology, "Continuous Deployment vs. Continuous Delivery", https://www.youtube.com/watch?v=LNLKZ4Rvk8w: 5:35, about seven years old. Title and length from YouTube search results only; aimed at the delivery-versus-deployment half of o3, content not reviewed.

## Rejected

- TechWorld with Nana, "Complete Jenkins Pipeline Tutorial | Jenkinsfile explained", https://www.youtube.com/watch?v=7KCS70sCoK0: workbook candidate (segment 0:11 to 8:40). The whole video runs 35:05 (2105 s), over the 12-minute budget that T17 applies to the full runtime.
