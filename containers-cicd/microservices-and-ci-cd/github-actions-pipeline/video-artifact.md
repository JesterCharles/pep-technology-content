---
title: How to use GitHub Actions | GitHub for Beginners
channel: GitHub
url: https://www.youtube.com/watch?v=BQrohJ3PT7I
runtimeMinutes: 8.07
embeddable: true
checkedAt: 2026-12-01
covers:
  - "What GitHub Actions is, and the core terms: events, hosted runners, and jobs made of steps that run on one runner, each step a shell command or a prebuilt action (0:30 to 1:54)"
  - The name, on and jobs sections of a workflow file stored in .github/workflows (1:54 to 3:10)
  - "Building a workflow: an issues trigger, a job that runs on ubuntu-latest, and steps that either use an action or run a command (3:10 to 6:16)"
  - Running the workflow and reading its job and steps in the Actions tab (6:16 to 7:26)
gaps:
  - "o2: the example has one job, so needs and a build job that waits for a test job are not shown"
  - "o3: actions/checkout is named only as an example of uses; docker/build-push-action, and building an image versus also pushing it, are not covered"
  - The example workflow labels new issues; it does not run tests
cautions:
  - First-party source, the GitHub channel, GitHub for Beginners (published 2026-03-16)
  - The example also sets permissions issues write and passes secrets.GITHUB_TOKEN, which the Secrets in CI topic teaches later
  - Fit was judged from the chapter markers in the description and on the YouTube watch page and from the transcript panel (the video's English caption track); the video was not watched end to end
alternates:
  - title: Build and Push Docker Images with GitHub Actions (Rishab in Cloud)
    url: https://www.youtube.com/watch?v=x7f9x30W_dI
    reason: 13:14, about two years old. Title and length from YouTube search results only; aimed at objective o3, content not reviewed
rejected:
  - title: Streamlining CI/CD with Modern Container Builds (DockerCon 2023) (Docker)
    url: https://www.youtube.com/watch?v=y9XssbBRIi4
    reason: Workbook candidate (segment 0:00 to 7:29). The whole talk runs 40:24 (2424 s), over the 15-minute budget that T17 applies to the full runtime
  - title: Building a Docker Image Pipeline Using GitHub Actions (Docker)
    url: https://www.youtube.com/watch?v=6Roj4l4MdtE
    reason: 22:28 exceeds the 15-minute budget
  - title: GitHub Actions Tutorial - Basic Concepts and CI/CD Pipeline with Docker (TechWorld with Nana)
    url: https://www.youtube.com/watch?v=R8_veQiYBjI
    reason: 32:31 exceeds the 15-minute budget
---

# Video: How to use GitHub Actions

GitHub, GitHub for Beginners, 8:04 (484 s), https://www.youtube.com/watch?v=BQrohJ3PT7I.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 8:04: 8.07 optional watch minutes.

## What it covers

Per the chapter markers in its description and on its YouTube watch page, and its transcript:

- What GitHub Actions is, and the core terms: events, hosted runners, and jobs made of steps that run on one runner, each step a shell command or a prebuilt action (0:30 to 1:54).
- The `name`, `on` and `jobs` sections of a workflow file stored in `.github/workflows` (1:54 to 3:10).
- Building a workflow: an `issues` trigger, a job that runs on `ubuntu-latest`, and steps that either `uses` an action or `run`s a command (3:10 to 6:16).
- Running the workflow and reading its job and steps in the Actions tab (6:16 to 7:26).

This matches objective o1.

## Gaps against the objectives

- o2: the example has one job, so `needs` and a build job that waits for a test job are not shown.
- o3: `actions/checkout` is named only as an example of `uses`; `docker/build-push-action`, and building an image versus also pushing it, are not covered.
- The example workflow labels new issues; it does not run tests.

## Cautions

- First-party source, the GitHub channel, GitHub for Beginners (published 2026-03-16).
- The example also sets `permissions: issues: write` and passes `secrets.GITHUB_TOKEN`, which the Secrets in CI topic teaches later.
- Fit was judged from the chapter markers in the description and on the YouTube watch page and from the transcript panel (the video's English caption track); the video was not watched end to end.

## Alternates

- Rishab in Cloud, "Build and Push Docker Images with GitHub Actions", https://www.youtube.com/watch?v=x7f9x30W_dI: 13:14, about two years old. Title and length from YouTube search results only; aimed at objective o3, content not reviewed.

## Rejected

- Docker, "Streamlining CI/CD with Modern Container Builds (DockerCon 2023)", https://www.youtube.com/watch?v=y9XssbBRIi4: workbook candidate (segment 0:00 to 7:29). The whole talk runs 40:24 (2424 s), over the 15-minute budget that T17 applies to the full runtime.
- Docker, "Building a Docker Image Pipeline Using GitHub Actions", https://www.youtube.com/watch?v=6Roj4l4MdtE: 22:28 exceeds the 15-minute budget.
- TechWorld with Nana, "GitHub Actions Tutorial - Basic Concepts and CI/CD Pipeline with Docker", https://www.youtube.com/watch?v=R8_veQiYBjI: 32:31 exceeds the 15-minute budget.
