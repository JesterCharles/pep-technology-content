---
title: "What Is REST API? Examples And How To Use It: Crash Course System Design #3"
channel: ByteByteGo
url: https://www.youtube.com/watch?v=-mN3VyJuCjM
runtimeMinutes: 5.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - Resources named by nouns in URIs, such as /products rather than /getAllProducts (0:56 to 1:27)
  - The request line, with POST to create, GET to read, PUT to update (replace) and DELETE to remove, mapped to CRUD (1:27 to 2:10)
  - Optional request and response bodies, usually encoded as JSON (2:10 to 2:23, 3:26)
  - The status code on the response's first line, with 2xx for success, 4xx for a problem with the request and 5xx for a server failure (2:23 to 2:59)
  - Idempotency, where repeating a request has the same effect as making it once, and why a POST that creates a resource usually is not idempotent (2:59 to 3:26)
gaps:
  - Safe methods are not named, and only POST is discussed for idempotency (objective o1, in part)
  - Only the status code classes are given; specific codes such as 201, 404 or 400 are not chosen for a response (objective o2, in part)
  - JSON is named as the usual body format, but no JSON object with nested values or arrays is read or written (objective o3, in part)
cautions:
  - Third-party system-design channel (ByteByteGo), published 2022-08-24; language-neutral, no Java
  - Watch 0:47 to 3:34; statelessness, pagination and versioning (3:34 onward) and the closing points after them go beyond this topic
  - It says PUT updates an existing resource; HTTP defines PUT as creating or replacing the whole resource at that path, as the page does
  - Fit was judged from the description and the video's creator-provided English caption track; the video was not watched end to end
alternates:
  - title: HTTP Status Codes Explained In 5 Minutes (ByteByteGo)
    url: https://www.youtube.com/watch?v=qmpUfWN7hh4
    reason: 5:06 (306 s). Workbook second candidate for o2, assigned segment 0:26 to 4:07; captions not reviewed
  - title: What is JSON? (Explained in 5 minutes) (Hostinger Academy)
    url: https://www.youtube.com/watch?v=cj3h3Fb10QY
    reason: 5:43 (343 s). Workbook second candidate for o3, assigned segment 0:12 to 3:44; JSON syntax and storing data, per its description; captions not reviewed
rejected: []
---

# Video: What Is REST API? Examples And How To Use It

ByteByteGo, 5:21 (321 s), https://www.youtube.com/watch?v=-mN3VyJuCjM.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions, the assigned segment is 0:47 to 3:34. It covers HTTP verbs mapped to CRUD (1:27), JSON request and response bodies (2:10), status code classes (2:23), and idempotency (2:59).
It matches objectives o1, o2 and o3, each in part.

## Gaps against the objectives

- o1: safe methods are not named.
- o2: status code classes only; no specific codes.
- o3: JSON is named, not read or written.

## Alternates

- ByteByteGo, "HTTP Status Codes Explained In 5 Minutes", https://www.youtube.com/watch?v=qmpUfWN7hh4, 5:06 (306 s). The workbook's second candidate for o2.
- Hostinger Academy, "What is JSON? (Explained in 5 minutes)", https://www.youtube.com/watch?v=cj3h3Fb10QY, 5:43 (343 s). The workbook's second candidate for o3.

## Rejected

None.
