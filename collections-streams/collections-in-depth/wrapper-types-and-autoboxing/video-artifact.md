---
title: What is Autoboxing and Unboxing in Java? - 045
channel: Deege
url: https://www.youtube.com/watch?v=VbMWqfEtbMo
runtimeMinutes: 6.3
embeddable: true
checkedAt: 2026-12-01
covers:
  - The wrapper class for each number primitive in java.lang, all subclasses of Number (0:15 to 1:48)
  - Why wrappers exist, including that collection classes hold objects rather than primitives (1:48 to 2:42)
  - Autoboxing, where the compiler turns Integer i = 42 into Integer.valueOf(42), and where a primitive is passed to a method that expects an object (2:48 to 4:07)
  - Unboxing through intValue when a wrapper is used where a primitive is expected, such as an if test (4:07 to 4:45)
  - Unboxing a null Integer throws a NullPointerException (5:06 to 5:41)
gaps:
  - Boxing into and out of a collection is explained in words rather than with a List<Integer> example (objective o1)
  - Comparing two Integer objects with == against equals (the first half of o2) is not shown; at 4:45 it notes that boxed values have identities and defers the quirk to another video, and the page's own activity teaches it
cautions:
  - Third-party educator channel (Deege), published 2016-03-28
  - At 3:08 it creates an Integer with new Integer(42); that constructor has been deprecated since Java 9, so use Integer.valueOf or autoboxing
  - At 1:28 it lists BigInteger, BigDecimal, AtomicInteger and AtomicLong among the number classes; they are not wrappers for a primitive and are never autoboxed
  - At 2:26 the captions read "MAX_INT"; the Java constant is Integer.MAX_VALUE
  - Fit was judged from the chapter markers and the creator's English caption track read on 2026-12-01; the video was not watched end to end
alternates: []
rejected: []
---

# Video: What is Autoboxing and Unboxing in Java?

Deege, part 45 of a Java course, 6:17 (377 s), https://www.youtube.com/watch?v=VbMWqfEtbMo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: the number wrapper classes (0:15), autoboxing as a compiler-inserted `Integer.valueOf` (2:48), unboxing through `intValue` (4:07), and the `NullPointerException` from unboxing `null` (5:06).
It matches objective o1 and the null half of o2.

## Gaps against the objectives

- o1: no `List<Integer>` example.
- o2: `==` against `equals` on two `Integer` objects is not shown; the page's own activity teaches it.

## Alternates

- None: the 2026-10-14 search of the official Java channel found no autoboxing candidate, and this pass did not search further.

## Rejected

- None.
