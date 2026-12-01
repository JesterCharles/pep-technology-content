---
title: Learn Java arrays in 9 minutes! 🍎
channel: Bro Code
url: https://www.youtube.com/watch?v=9dr2mHYYoug
runtimeMinutes: 9.2
embeddable: true
checkedAt: 2026-12-01
covers:
  - Declaring a String array with an initializer list in braces, and why printing the array name does not print its elements (0:00 to 1:39)
  - Reading elements by index from 0, and the ArrayIndexOutOfBoundsException for index 4 of a four-element array (1:39 to 2:59)
  - Writing an element by index, and the length property (2:59 to 4:24)
  - An index-based for loop bounded by length (4:24 to 6:17)
  - An enhanced for loop over the same array (6:17 to 7:28)
gaps:
  - Arrays are only created with an initializer list; new int[n] and default values are not shown (objective o1, in part)
  - It shows both loops but does not say when to choose one over the other (objective o2, in part)
  - Reversing an array in place with two indexes is not covered (objective o3)
cautions:
  - Third-party educator channel (Bro Code), published 2024-12-05
  - At 1:30 to 1:47 it calls the printed text a memory address; it is the array's type name, @ and its hash code in hex (Object.toString). Use Arrays.toString to print the elements
  - Watch 0:00 to 7:28; Arrays.sort and Arrays.fill after 7:28 are beyond this topic
  - Fit was judged from the description's code and the video's auto-generated caption track; the video has no creator chapters and was not watched end to end
alternates: []
rejected: []
---

# Video: Learn Java arrays in 9 minutes!

Bro Code, 9:09 (549 s), https://www.youtube.com/watch?v=9dr2mHYYoug.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions, the assigned segment is 0:00 to 7:28. It covers an array declared with an initializer list, reading and writing by index, `ArrayIndexOutOfBoundsException` (2:36), `length`, an index-based `for` loop (4:24) and an enhanced `for` loop (6:17).
It matches objective o1 in part, o2 in part and the exception half of o3.

## Gaps against the objectives

- o1: creation with `new int[n]` is not shown.
- o2: both loops are shown, but choosing between them is not discussed.
- o3: the out-of-bounds exception is covered; reversing in place with two indexes is not.

## Alternates

None recorded; the workbook selected one candidate for this topic.

## Rejected

None.
