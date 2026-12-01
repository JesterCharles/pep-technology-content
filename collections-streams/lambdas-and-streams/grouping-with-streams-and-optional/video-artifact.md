---
title: Exploring Collectors - groupingBy, mapping, and counting Functions
channel: Byte Pint
url: https://www.youtube.com/watch?v=M6-hsRfl8OQ
runtimeMinutes: 8.1
embeddable: true
checkedAt: 2026-12-01
covers:
  - Collectors.groupingBy with a classifier, turning a stream of products into a Map<String, List<Product>> by category (0:01 to 1:54)
  - The groupingBy overloads with a downstream collector such as toSet, and with a map factory such as TreeMap (1:54 to 3:38)
  - Collectors.mapping as the downstream collector to keep only product names per category (5:06 to 6:30)
  - Collectors.counting as the downstream collector to build a frequency map of strings, a Map<String, Long> (6:30 to 7:57)
gaps:
  - Optional from findFirst, max or min, and orElse, orElseThrow, map or ifPresent (objective o2) are not covered
  - Collectors.toMap, its merge function and the IllegalStateException on a duplicate key (objective o3) are not covered
cautions:
  - Third-party channel (Byte Pint), published 2024-05-10; a live-coding walkthrough in an IDE with no chapter markers, recorded on Java 8; groupingBy, mapping and counting are unchanged in Java SE 25
  - At 2:45 it says groupingBy creates a HashMap; Java SE 25 promises no particular Map type, so when the type or order matters pass a map factory such as TreeMap::new, as the video does at 2:56
  - At 7:50 the narration says c appears twice, but the list holds three c values and the printed map is {a=2, b=1, c=3}; trust the printed output
  - groupingByConcurrent (3:47 to 4:33) is an extra the page does not teach
  - Fit was judged from the description and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates:
  - title: What is a toMap()? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=oXOdQiyUlQ0
    reason: 0:52 (52 s). First-party; toMap with key and value functions, the run-time exception on a repeated key without a merge function, and groupingBy as the alternative (o3), per its captions
  - title: "Why do you need Optional? - Cracking the Java Coding Interview #java #javatips (Java)"
    url: https://www.youtube.com/watch?v=_AdrYSsFtS8
    reason: 1:00 (60 s). First-party; why min and max on a possibly empty stream return an Optional (o2 context), per its captions; it does not show orElse or ifPresent
rejected: []
---

# Video: Exploring Collectors - groupingBy, mapping, and counting Functions

Byte Pint, 8:08 (488 s), https://www.youtube.com/watch?v=M6-hsRfl8OQ.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and captions: `groupingBy` by category (0:01), its downstream-collector and map-factory overloads (1:54), `mapping` to names (5:06), and `counting` into a frequency map (6:30).
It matches objective o1.

## Gaps against the objectives

- o2: no `Optional` handling.
- o3: no `toMap` merge function or duplicate-key exception.

## Alternates

- Java, "What is a toMap()? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=oXOdQiyUlQ0, 0:52 (52 s). First-party; duplicate keys and the merge function (o3).
- Java, "Why do you need Optional? - Cracking the Java Coding Interview #java #javatips", https://www.youtube.com/watch?v=_AdrYSsFtS8, 1:00 (60 s). First-party; why `min` and `max` return `Optional` (o2).

## Rejected

- None.
