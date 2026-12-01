---
title: Which Is Better? SQL vs NoSQL
channel: Web Dev Simplified
url: https://www.youtube.com/watch?v=t0GlGbtMTio
runtimeMinutes: 9.7
embeddable: true
checkedAt: 2026-12-01
covers:
  - "SQL databases: one shared query language, tables of rows and columns, and data related through primary and foreign keys (0:40 to 1:46)"
  - "NoSQL stores: MongoDB documents of JSON with no built-in joins, Redis as an in-memory key-value cache, and graph databases (1:46 to 3:53)"
  - "When a SQL database fits: structured data, a fixed schema and complex reads with joins (3:53 to 5:52)"
  - "When a NoSQL store fits: write-heavy data, many connections, scaling across servers and unstructured data such as user settings (5:52 to 7:50)"
  - A JSON column in PostgreSQL, and one application using both a SQL database and a NoSQL store for different data (7:50 to 8:57)
gaps:
  - "o1: consistency (transactions against weaker or eventual consistency) is not discussed; the contrast is schema, querying and scaling"
  - "o2: the advice is general rules of thumb, not a worked choice for a described service's access pattern"
  - "o3: database-per-service is not named; the nearest point is one application using a SQL database and Redis side by side (8:23 to 8:57)"
cautions:
  - Web Dev Simplified, published 2021-03-13
  - Several claims are broad generalisations that depend on the product, for example that NoSQL reads are slower and that a SQL database handles fewer simultaneous connections; the topic page is the authority
  - Assigned segment ends at 8:57; the conclusion after it says the choice hardly matters and to use whichever database you know, which works against objective o2
  - Fit was judged from the chapter markers in the description and on the YouTube watch page and from the transcript panel (YouTube's automatic caption track); the video was not watched end to end
alternates: []
rejected: []
---

# Video: Which Is Better? SQL vs NoSQL

Web Dev Simplified, 9:42 (582 s), https://www.youtube.com/watch?v=t0GlGbtMTio.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:40 to 8:57 of the 9:42 video: 8.28 optional watch minutes.

## What it covers

Per the chapter markers in its description and on its YouTube watch page, and its transcript:

- SQL databases: one shared query language, tables of rows and columns, and data related through primary and foreign keys (0:40 to 1:46).
- NoSQL stores: MongoDB documents of JSON with no built-in joins, Redis as an in-memory key-value cache, and graph databases (1:46 to 3:53).
- When a SQL database fits: structured data, a fixed schema and complex reads with joins (3:53 to 5:52).
- When a NoSQL store fits: write-heavy data, many connections, scaling across servers and unstructured data such as user settings (5:52 to 7:50).
- A JSON column in PostgreSQL, and one application using both a SQL database and a NoSQL store for different data (7:50 to 8:57).

## Gaps against the objectives

- o1: consistency (transactions against weaker or eventual consistency) is not discussed; the contrast is schema, querying and scaling.
- o2: the advice is general rules of thumb, not a worked choice for a described service's access pattern.
- o3: database-per-service is not named; the nearest point is one application using a SQL database and Redis side by side (8:23 to 8:57).

## Cautions

- Web Dev Simplified, published 2021-03-13.
- Several claims are broad generalisations that depend on the product, for example that NoSQL reads are slower and that a SQL database handles fewer simultaneous connections; the topic page is the authority.
- Assigned segment ends at 8:57; the conclusion after it says the choice hardly matters and to use whichever database you know, which works against objective o2.
- Fit was judged from the chapter markers in the description and on the YouTube watch page and from the transcript panel (YouTube's automatic caption track); the video was not watched end to end.

## Alternates

- None recorded.

## Rejected

- None recorded.
