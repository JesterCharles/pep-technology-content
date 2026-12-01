---
title: How HashMap in Java works internally? - Explained with animation.
channel: Live To Code
url: https://www.youtube.com/watch?v=f0n5-LPMSXU
runtimeMinutes: 4.5
embeddable: true
checkedAt: 2026-12-01
covers:
  - put on a new key adds an entry, and put on an existing key updates its value (0:22 to 0:43)
  - Each entry is a node holding the hash, key, value and a link to the next node, in a table of 16 buckets by default (0:43 to 1:08)
  - The key's hashCode gives a hash, and the bucket index is computed from it and the table size, here with a bitwise AND (1:16 to 2:13)
  - Two keys in the same bucket (a collision) are chained in a linked list (2:13 to 2:51)
  - get recomputes the bucket, then walks the chain comparing each node's hash and then its key until it finds the entry (2:51 to 4:01)
gaps:
  - Load factor, resizing and why get and put stay close to constant time (objective o2) are not covered, nor is the lack of an iteration-order guarantee
  - getOrDefault, merge and computeIfAbsent (objective o3) are not shown
cautions:
  - Third-party channel (Live To Code), published 2020-04-23; the animation shows Java 8 HashMap internals, which the page simplifies
  - At 3:00 it says the hash values are compared "using equals method"; HashMap compares the int hashes with == and uses equals only on the keys, which is the hashCode and equals split the page teaches
  - At 4:10 it says each bucket now stores a balanced tree instead of a linked list; HashMap converts a bucket to a tree only when its chain grows long and the table is large enough, and small buckets stay linked lists
  - The English caption track repeats many lines because of its animated captions; fit was judged from the description and the captions read on 2026-12-01, and the video was not watched end to end
alternates:
  - title: What is a bucket in a Map? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=1LzriAPWvXY
    reason: 1:00 (60 s). First-party; the hash chooses an array cell, collisions chain, and the map copies itself into a larger array at 75 percent full, rehashing every key (o2), per its captions; it does not mention equals
  - title: How is a HashSet working? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=fpq4SQKLPDs
    reason: 0:51 (51 s). First-party; listed by the 2026-10-14 channel search; captions not reviewed
rejected: []
---

# Video: How HashMap in Java works internally? - Explained with animation.

Live To Code, 4:30 (270 s), https://www.youtube.com/watch?v=f0n5-LPMSXU.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and captions: the node table (0:43), `hashCode` choosing the bucket (1:16), collisions chained in a bucket (2:13), and `get` comparing each node's hash and then its key (2:51); at 3:00 it wrongly says the hashes are compared with `equals`.
It matches objective o1.

## Gaps against the objectives

- o2: no load factor, resizing or iteration-order point.
- o3: no `getOrDefault`, `merge` or `computeIfAbsent`.

## Alternates

- Java, "What is a bucket in a Map? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=1LzriAPWvXY, 1:00 (60 s). First-party; resizing at 75 percent full (o2).
- Java, "How is a HashSet working? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=fpq4SQKLPDs, 0:51 (51 s). First-party; captions not reviewed.

## Rejected

- None.
