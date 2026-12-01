---
title: Stop returning custom error responses from your API. Do this instead.
channel: Amichai Mantinband
url: https://www.youtube.com/watch?v=4NfflZilTvk
runtimeMinutes: 12.12
embeddable: true
checkedAt: 2026-12-01
covers:
  - The problem details standard, RFC 7807, now obsoleted by RFC 9457 (3:08 to 3:35)
  - The application/problem+json content type, which tells a client that an error body follows the standard (4:21 to 5:00)
  - The type, title, detail and instance members, with status carrying the HTTP status code (5:00 to 6:12)
  - Extension members that give a client extra machine-readable data without parsing detail (6:12 to 6:58)
gaps:
  - "o1: telling a network failure from an HTTP error response in fetch code is not covered"
  - "o3: choosing the learner-facing message for a 4xx or 5xx response is not covered"
cautions:
  - Amichai Mantinband, published 2024-03-11; the video builds its API in ASP.NET, and the assigned segment stops at 6:58, where the .NET implementation begins
  - At 5:48 it says instance points to the object you are working on; RFC 9457 defines instance as a URI reference that identifies this occurrence of the problem, not the resource the request acted on. The page reads type, title, status and detail
  - The segment includes a plug for the creator's paid courses (3:35 to 4:18)
  - Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end
alternates:
  - title: Your API Errors Suck (Here’s How to Fix Them) (CodeOpinion)
    url: https://www.youtube.com/watch?v=XXagEUbrIc8
    reason: 8:16, about a year old according to YouTube's search listing. Problem details from the API designer's side; captions not reviewed
rejected:
  - title: Your REST API Errors Are Wrong. Problem Details Will Fix This (Milan Jovanović)
    url: https://www.youtube.com/watch?v=eN4GX5WW87s
    reason: 16:14 exceeds the 14-minute topic budget
---

# Video: Stop returning custom error responses from your API. Do this instead.

Amichai Mantinband, 12:07 (727 s), https://www.youtube.com/watch?v=4NfflZilTvk.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 3:08 to 6:58 of the 12:07 video: 3.83 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its captions:

- The problem details standard, RFC 7807, now obsoleted by RFC 9457 (3:08 to 3:35).
- The application/problem+json content type, which tells a client that an error body follows the standard (4:21 to 5:00).
- The type, title, detail and instance members, with status carrying the HTTP status code (5:00 to 6:12).
- Extension members that give a client extra machine-readable data without parsing detail (6:12 to 6:58).

## Gaps against the objectives

- o1: telling a network failure from an HTTP error response in fetch code is not covered.
- o3: choosing the learner-facing message for a 4xx or 5xx response is not covered.

## Cautions

- Amichai Mantinband, published 2024-03-11; the video builds its API in ASP.NET, and the assigned segment stops at 6:58, where the .NET implementation begins.
- At 5:48 it says instance points to the object you are working on; RFC 9457 defines instance as a URI reference that identifies this occurrence of the problem, not the resource the request acted on. The page reads type, title, status and detail.
- The segment includes a plug for the creator's paid courses (3:35 to 4:18).
- Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end.

## Alternates

- CodeOpinion, "Your API Errors Suck (Here’s How to Fix Them)", https://www.youtube.com/watch?v=XXagEUbrIc8: 8:16, about a year old according to YouTube's search listing. Problem details from the API designer's side; captions not reviewed.

## Rejected

- Milan Jovanović, "Your REST API Errors Are Wrong. Problem Details Will Fix This", https://www.youtube.com/watch?v=eN4GX5WW87s: 16:14 exceeds the 14-minute topic budget.
