---
title: Learn FastAPI In Only 10 Minutes
channel: Indently
url: https://www.youtube.com/watch?v=v6G_JJK01zU
runtimeMinutes: 10.2
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Importing FastAPI, Uvicorn and Pydantic, creating the app and a Pydantic model for a joke (1:09 to 2:41)"
  - "GET routes: one at /, one at /joke with an optional tag query parameter, and one with a typed joke_id path parameter; the last two raise HTTPException with 404 when nothing matches (2:41 to 5:08)"
  - "A POST route whose request body is validated against the Pydantic model (5:08 to 5:39)"
  - "Running the app with uvicorn.run on localhost port 8000 and calling the routes in a browser (5:39 to 7:00)"
  - "The generated /docs page, used to send a POST request (7:00 to 8:28)"
  - "Running with uvicorn main:app --reload during development (8:28 to 10:09)"
gaps:
  - "o1: covered"
  - "o2: the status code and error body FastAPI returns when a parameter or body fails validation (422) are not shown"
  - "o3: testing routes with TestClient and pytest is not covered"
cautions:
  - "Published 2026-08-19 and sponsored by the Zed editor (mentioned at 0:52); any editor works"
  - The course's routes are plain def functions, which FastAPI runs in a thread pool; you do not need async def for this topic
  - "The video starts the server with uvicorn; the course page uses fastapi dev main.py, which also runs Uvicorn with auto-reload. Either works for this topic"
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: "FastAPI Path Parameters: Types, 422 Errors, Enum, :path and the Route Order Trap | FastAPI Ep. 7 (The Build Room Dev)"
    url: https://www.youtube.com/watch?v=2UOCct99JXg
    reason: "10:15 (615 s). Typed path parameters and reading a 422 error body key by key, per its chapters and description (o2); a new channel, published 2026-11-19; captions not reviewed"
  - title: "Python Unit Testing | FastAPI with Pytest Tutorial (fast & easy) (Eric Roby)"
    url: https://www.youtube.com/watch?v=jM-zWp8dNQA
    reason: "9:04 (544 s). Testing FastAPI routes with pytest, per its title (o3); published 2023; captions not reviewed"
  - title: "FastAPI Testing with TestClient: A Step-by-Step Tutorial (Analytics Vidhya)"
    url: https://www.youtube.com/watch?v=u6wrTOuHwGk
    reason: "4:03 (243 s). TestClient, per its title (o3); captions not reviewed"
rejected:
  - title: "Python FastAPI Tutorial (Part 4): Pydantic Schemas - Request and Response Validation (Corey Schafer)"
    url: https://www.youtube.com/watch?v=9GHxnttXxrA
    reason: "The workbook's pick (segment 12:51 to 20:40). The whole video runs 24:22 (1462 s), over the 13-minute budget that T17 applies to the full runtime"
---

# Video: Learn FastAPI In Only 10 Minutes

Indently, 10:09 (609 s), https://www.youtube.com/watch?v=v6G_JJK01zU.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the video builds a small joke API:

- The app object and a Pydantic model for a joke (1:09).
- GET routes at `/`, at `/joke` with an optional `tag` query parameter, and at `/joke/{joke_id}` with a typed path parameter. The last two raise `HTTPException` with status 404 when nothing matches (2:41).
- A POST route whose request body is validated against the Pydantic model (5:08).
- Running the app with `uvicorn.run` on localhost port 8000 and calling the routes from a browser (5:39).
- Sending a POST request from the generated `/docs` page (7:00).
- `uvicorn main:app --reload` for development (8:28).

It matches objective o1.

## Gaps against the objectives

- o1: covered.
- o2: the 422 status code and error body for failed validation are not shown.
- o3: testing with `TestClient` and pytest is not covered.

## Alternates

- The Build Room Dev, "FastAPI Path Parameters: Types, 422 Errors, Enum, :path and the Route Order Trap", https://www.youtube.com/watch?v=2UOCct99JXg, 10:15 (615 s). It reads a 422 error body key by key (o2).
- Eric Roby, "Python Unit Testing | FastAPI with Pytest Tutorial (fast & easy)", https://www.youtube.com/watch?v=jM-zWp8dNQA, 9:04 (544 s). It tests routes with pytest (o3).
- Analytics Vidhya, "FastAPI Testing with TestClient: A Step-by-Step Tutorial", https://www.youtube.com/watch?v=u6wrTOuHwGk, 4:03 (243 s). It uses `TestClient` (o3).

## Rejected

- Corey Schafer, "Python FastAPI Tutorial (Part 4): Pydantic Schemas - Request and Response Validation", https://www.youtube.com/watch?v=9GHxnttXxrA: the workbook's pick, but 24:22 exceeds the 13-minute budget.
