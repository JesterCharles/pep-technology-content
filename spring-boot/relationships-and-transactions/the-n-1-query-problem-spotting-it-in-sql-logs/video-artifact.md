---
title: JOIN FETCH with Hibernate - The end of n+1 select issues
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=QAaTLLYdHJ0
runtimeMinutes: 6.52
embeddable: true
checkedAt: 2026-12-01
covers:
  - "A typical N+1 select issue caused by a lazily fetched relationship: the log shows one query for the authors, then one more query per author when its books are used (0:30 to 1:33)"
  - Counting the queries in the log, 11 extra queries for 11 authors in a small test database (1:10 to 1:41)
  - Why the problem grows with the data, to thousands of queries on a production database (1:41 to 1:56)
gaps:
  - "o2: counting with Hibernate statistics, as opposed to the log, is not shown"
  - "o3: it says the problem scales with the number of rows, but not that small test data hides it"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2024-10-17; it mentions Hibernate 6
  - "The example is a lazily fetched many-to-many relationship between authors and books; the page uses a one-to-many relationship, and the N+1 pattern is the same"
  - From the 1:58 chapter marker the video shows the fix, JOIN FETCH, which is the next topic; the fixing topic uses the same video
  - Fit was judged from the chapter markers, the description and the auto-generated English captions; the video was not watched end to end
alternates: []
rejected:
  - title: Hibernate's Best Logging Configuration (Thorben Janssen)
    url: https://www.youtube.com/watch?v=tsJRRzeC9ak
    reason: "Workbook's first candidate (segment 5:00 to 8:54). Within the 11-minute budget, but a poorer fit: it shows how to log SQL and count queries with statistics, and the N+1 pattern is not named in its chapters or description; it is the video for the seeing-the-generated-SQL topic. This topic uses the workbook's second candidate instead"
---

# Video: JOIN FETCH with Hibernate - The end of n+1 select issues

Thorben Janssen, 6:31 (391 s), https://www.youtube.com/watch?v=QAaTLLYdHJ0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers (0:31 and 1:58), description and English captions; the finer times below come from the captions:

- A typical N+1 select issue caused by a lazily fetched relationship: the log shows one query for the authors, then one more query per author when its books are used (0:30 to 1:33).
- Counting the queries in the log: 11 extra queries for 11 authors in a small test database (1:10 to 1:41).
- Why the problem grows with the data, to thousands of queries on a production database (1:41 to 1:56).

The part that matches this topic runs from 0:31 to 1:58 (chapter markers). It matches objective o1 and parts of o2 and o3.

## Gaps against the objectives

- o2: Hibernate statistics are not used to count.
- o3: that small test data hides the problem is not said.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2024-10-17; it mentions Hibernate 6.
- The example is a lazily fetched many-to-many relationship between authors and books; the page uses a one-to-many relationship, and the N+1 pattern is the same.
- From the 1:58 chapter marker the video shows the fix, JOIN FETCH, which is the next topic; the fixing topic uses the same video.
- Fit was judged from the chapter markers, the description and the auto-generated English captions; the video was not watched end to end.

## Alternates

None recorded.

## Rejected

- Thorben Janssen, "Hibernate's Best Logging Configuration", https://www.youtube.com/watch?v=tsJRRzeC9ak: the workbook's first candidate (segment 5:00 to 8:54). Within the 11-minute budget, but a poorer fit: it shows how to log SQL and count queries with statistics, and the N+1 pattern is not named in its chapters or description. It is the video for the seeing-the-generated-SQL topic. This topic uses the workbook's second candidate instead.
