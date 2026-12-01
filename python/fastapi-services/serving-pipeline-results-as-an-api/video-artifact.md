---
title: "FastAPI Tutorial #11 - Pydantic Response Models"
channel: Tisfoulla Academy
url: https://www.youtube.com/watch?v=4WeTHD3kwIM
runtimeMinutes: 7.0
embeddable: true
checkedAt: 2026-12-01
covers:
  - "The difference between a request model (input) and a response model (output) (0:00 to 1:03)"
  - "The problem: a private_note field leaks out through both the POST and the GET responses (1:03 to 2:13)"
  - "A TaskOut model with only the public fields, set with response_model= on the GET and POST routes (2:13 to 3:45)"
  - "Checking in /docs that the private field is gone, and that it still exists in the server's own data (3:45 to 6:06)"
  - "Field(...) in a response model to mark a field required (6:06 to 6:57)"
gaps:
  - "o1: covered"
  - "o2: returning 404 with HTTPException and paging with limit and offset are not covered"
  - "o3: providing the connection as a dependency and replacing it with a dependency override in tests are not covered"
cautions:
  - "Lesson 11 of a numbered FastAPI series (published 2026-09-06); it builds on the series' earlier task API, so the first minute recaps lesson 10"
  - The data is an in-memory list of tasks, not database rows
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: "FastAPI Tutorial #12 -HTTP Status Codes & Error Handling (Tisfoulla Academy)"
    url: https://www.youtube.com/watch?v=u2y_99doAPI
    reason: "8:40 (520 s). The next lesson: HTTPException with 404 for a missing task, 201 and 204, per its chapters and description (o2); captions not reviewed"
  - title: Mastering API Pagination with Python & FastAPI (Limit-Offset & Cursor Explained) (Turtle Code)
    url: https://www.youtube.com/watch?v=powvddxPs_c
    reason: "3:38 (218 s). Limit and offset paging in FastAPI, per its description (o2); captions not reviewed"
  - title: "Don't Test FastAPI The Hard Way (Use Dependency Overrides!) (Analytics Vidhya)"
    url: https://www.youtube.com/watch?v=x5RD6C1Hsus
    reason: "5:17 (317 s). Dependency overrides in tests, per its title (o3); captions not reviewed"
  - title: Overriding Dependencies During Testing Fastapi Application | Tutorial 4 (Code Collider)
    url: https://www.youtube.com/watch?v=Qtn_mQeW7hc
    reason: "3:21 (201 s). app.dependency_overrides, per its description (o3); captions not reviewed"
rejected:
  - title: "Python FastAPI Tutorial (Part 13): Pagination - Loading More Data with Query Parameters (Corey Schafer)"
    url: https://www.youtube.com/watch?v=f1zggIOxmJg
    reason: "The workbook's pick (segment 5:57 to 15:51). The whole video runs 36:32 (2192 s), over the 13-minute budget that T17 applies to the full runtime"
  - title: How Response Models Work in FastAPI Using Pydantic (Yash Jain)
    url: https://www.youtube.com/watch?v=BPOZHGVhi18
    reason: "7:41 (461 s). On topic for o1 per its description, but its only caption track on 2026-12-01 was auto-generated Hindi, so there are no English captions"
---

# Video: FastAPI Tutorial #11 - Pydantic Response Models

Tisfoulla Academy, 6:57 (417 s), https://www.youtube.com/watch?v=4WeTHD3kwIM.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the video uses a response model to stop a task API from returning a private field:

- A request model controls input; a response model controls output (0:27).
- A `private_note` field leaks out through both the POST and the GET responses (1:03).
- A `TaskOut` model lists only the public fields and is set with `response_model=` on both routes. Fields that are not in the response model are left out of the response (2:13).
- In `/docs` the private field is gone, while the server's own data still has it (3:45).
- `Field(...)` in a response model marks a field required (6:06).

It matches objective o1.

## Gaps against the objectives

- o1: covered.
- o2: 404 with `HTTPException` and limit and offset paging are not covered.
- o3: dependencies and dependency overrides in tests are not covered.

## Alternates

- Tisfoulla Academy, "FastAPI Tutorial #12 - HTTP Status Codes & Error Handling", https://www.youtube.com/watch?v=u2y_99doAPI, 8:40 (520 s). It returns 404 with `HTTPException` for a missing task (o2).
- Turtle Code, "Mastering API Pagination with Python & FastAPI (Limit-Offset & Cursor Explained)", https://www.youtube.com/watch?v=powvddxPs_c, 3:38 (218 s). It pages with limit and offset (o2).
- Analytics Vidhya, "Don't Test FastAPI The Hard Way (Use Dependency Overrides!)", https://www.youtube.com/watch?v=x5RD6C1Hsus, 5:17 (317 s). It uses dependency overrides in tests (o3).
- Code Collider, "Overriding Dependencies During Testing Fastapi Application", https://www.youtube.com/watch?v=Qtn_mQeW7hc, 3:21 (201 s). It uses `app.dependency_overrides` (o3).

## Rejected

- Corey Schafer, "Python FastAPI Tutorial (Part 13): Pagination - Loading More Data with Query Parameters", https://www.youtube.com/watch?v=f1zggIOxmJg: the workbook's pick, but 36:32 exceeds the 13-minute budget.
- Yash Jain, "How Response Models Work in FastAPI Using Pydantic", https://www.youtube.com/watch?v=BPOZHGVhi18: on topic for o1, but it has no English captions.
