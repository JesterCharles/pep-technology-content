---
title: Java Streams Intermediate vs Terminal Operations | Last-Minute Java Interview Guide
channel: Java Guides
url: https://www.youtube.com/watch?v=fCamyWJ6JNk
runtimeMinutes: 4.3
embeddable: true
checkedAt: 2026-12-01
covers:
  - Intermediate operations such as map, filter, sorted and distinct return another stream; terminal operations such as collect, forEach, reduce, count and anyMatch produce a result (0:18 to 2:13)
  - Intermediate operations are lazy and nothing runs until a terminal operation pulls the data through the pipeline, often in a single pass (0:43 to 1:20 and 2:13 to 2:45)
  - After its terminal operation a stream is consumed and cannot be used again (0:35 to 0:43)
  - Keeping intermediate operations free of side effects (2:45 to 3:13)
gaps:
  - Loading JDBC ResultSet rows into a list of records (objective o1) is not covered
  - It says a consumed stream cannot be reused but does not show the IllegalStateException that reuse throws (the second half of o2)
  - Whether a filter or aggregation belongs in SQL or in the stream (objective o3) is not covered
cautions:
  - Third-party channel (Java Guides), published 2025-06-12; narrated slides with no code run
  - At 1:05, 3:30 and 4:00 it says the stream is "closed" after the terminal operation; the stream is consumed, which is different from calling close on it
  - At 1:05 and 2:31 it says the terminal operation runs the entire pipeline, pulling the data through every intermediate step; a terminal operation reads only the elements it needs; the Stream.count() API note says count may skip the steps entirely when it can compute the count from the source
  - Fit was judged from the chapter markers and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates:
  - title: What is the difference between a Collection and a Stream? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=Nq9Z1KSlVVg
    reason: 0:56 (56 s). First-party; a stream holds no elements, is connected to a source such as a collection and processes elements lazily one by one (o2), per its captions
rejected: []
---

# Video: Java Streams Intermediate vs Terminal Operations

Java Guides, Last-Minute Java Interview Guide, 4:19 (259 s), https://www.youtube.com/watch?v=fCamyWJ6JNk.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: intermediate operations return a stream and are lazy, terminal operations produce the result and trigger the pipeline, and a consumed stream cannot be used again.
It matches most of objective o2.

## Gaps against the objectives

- o1: no `ResultSet`-to-records loading.
- o2: the `IllegalStateException` on reuse is not named.
- o3: no SQL-or-stream decision.

## Alternates

- Java, "What is the difference between a Collection and a Stream? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=Nq9Z1KSlVVg, 0:56 (56 s). First-party; streams process lazily from a source (o2).

## Rejected

- None.
