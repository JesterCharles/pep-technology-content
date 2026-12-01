---
title: Learn Java arraylists in 9 minutes! 📃
channel: Bro Code
url: https://www.youtube.com/watch?v=wsTSREgCE5E
runtimeMinutes: 9.7
embeddable: true
checkedAt: 2026-12-01
covers:
  - An ArrayList as a resizable array of objects, against an array's fixed size (0:00 to 0:21)
  - Creating an ArrayList with the diamond operator, and storing numbers through the Integer and Double wrapper classes (0:21 to 1:51)
  - add, remove by index, set, get and size on a list of fruit names (2:00 to 4:15)
  - Sorting with Collections.sort and printing each element with an enhanced for loop (4:15 to 5:16)
gaps:
  - The variable is declared as ArrayList<Integer>, not with the List interface type the lesson uses (List<Integer> nums = new ArrayList<>())
  - Autoboxing is named and the wrapper class is used, but it never says why List<int> will not compile (objective o3)
  - Choosing a list over an array (objective o2) is one opening sentence, not a worked decision
cautions:
  - Third-party educator channel (Bro Code), published 2024-12-08
  - Watch 0:00 to 5:16; the exercise after 5:16 reads input with Scanner, which this topic does not use
  - At 0:07 it says you can store primitives through autoboxing; strictly, the list holds wrapper objects and autoboxing converts each int to an Integer
  - Collections.sort at 4:15 is beyond this topic
  - Fit was judged from the creator's chapter markers (example 0:00, exercise 5:16), the description's code and the video's auto-generated caption track; the video was not watched end to end
alternates: []
rejected: []
---

# Video: Learn Java arraylists in 9 minutes!

Bro Code, 9:40 (580 s), https://www.youtube.com/watch?v=wsTSREgCE5E.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the assigned segment is 0:00 to 5:16. It covers creating an `ArrayList` with the diamond operator, wrapper classes for numbers, `add`, `remove(index)`, `set`, `get` and `size`, then `Collections.sort` and an enhanced `for` loop.
It matches objective o1.

## Gaps against the objectives

- o1: covered, with the variable typed as `ArrayList<...>` rather than `List<...>`.
- o2: one sentence contrasts fixed-size arrays with growable lists; there is no worked choice.
- o3: wrapper classes and autoboxing are named, but it never says why `List<int>` is rejected.

## Alternates

None recorded; the workbook selected one candidate for this topic.

## Rejected

None.
