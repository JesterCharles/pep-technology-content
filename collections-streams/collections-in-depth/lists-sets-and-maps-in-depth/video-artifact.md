---
title: Collections Framework Enhancements in JDK 9 by Stuart Marks
channel: Java
url: https://www.youtube.com/watch?v=nem4QUXepTc
runtimeMinutes: 9.5
embeddable: true
checkedAt: 2026-12-01
covers:
  - Creating a small set in JDK 8 with Collections.unmodifiableSet against JDK 9 Set.of (slide at 1:00)
  - The List.of, Set.of and Map.of factory methods, Map.ofEntries and Map.entry (slides at 2:10 and 3:20)
  - The new collections are unmodifiable, with add, remove and set throwing UnsupportedOperationException, and reject null; Set.of and Map.of also reject duplicate elements and keys at creation and have a randomized iteration order, while List.of keeps the argument order and allows duplicates (slide at 5:00 to 6:00)
  - Space efficiency of the new implementations (slide at 7:20)
gaps:
  - No ArrayList, HashSet, LinkedHashSet, TreeSet, HashMap, LinkedHashMap or TreeMap behavior after add and put calls (objective o1), apart from the randomized order of the new sets and maps
  - No getOrDefault, entrySet, Iterator.remove, removeIf or ConcurrentModificationException (objective o2)
cautions:
  - First-party source, the official Java channel, a talk by Stuart Marks (published 2017-09-26); the factory methods are unchanged in Java SE 25
  - There are no English captions: the only caption track is an unrelated Russian auto-generated one, so keep captions off, or use the List.of alternate if you need captions; the spoken content was not checked
  - Fit was judged from the description and from slides seen at 1:00, 2:10, 3:20, 5:00, 6:00, 7:20 and 8:50 on 2026-12-01; the video was not watched end to end
alternates:
  - title: How is List.of() working? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=uOKgixLEgcs
    reason: 1:00 (60 s). First-party; List.of makes an unmodifiable defensive copy, rejects null with an exception at run time, and Set.of works the same way (o3), per its captions
rejected: []
---

# Video: Collections Framework Enhancements in JDK 9 by Stuart Marks

Java (official channel), 9:28 (568 s), https://www.youtube.com/watch?v=nem4QUXepTc.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and sampled slides: the `List.of`, `Set.of` and `Map.of` factories (2:10), and their rules: unmodifiable with `UnsupportedOperationException` and nulls rejected; for `Set.of` and `Map.of`, duplicates rejected at creation and an iteration order the slide calls randomized (5:00), while `List.of` keeps argument order.
It matches objective o3.

## Gaps against the objectives

- o1: the mutable implementations' order and duplicate behavior are not shown.
- o2: no everyday methods or safe removal during iteration.

## Alternates

- Java, "How is List.of() working? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=uOKgixLEgcs, 1:00 (60 s). First-party; unmodifiable copy and null rejection (o3).

## Rejected

- None.
