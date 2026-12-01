---
title: Binary Search (Java Tutorial)
channel: Bill Barnum
url: https://www.youtube.com/watch?v=hKI93hOfeIk
runtimeMinutes: 6.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - Binary search works only on a sorted list, halves the list after every miss, and on large lists runs much faster than a linear search (0:22 to 0:58)
  - A method with left and right bounds and a middle index, comparing the target with the middle element and returning its index or -1 (1:00 to 2:10)
  - A step-by-step trace for 3 in a five-element array, where right moves to middle minus one, left to middle plus one, integer division rounds the middle down, and the loop stops when left passes right, returning -1 (2:18 to 6:09)
gaps:
  - Writing a linear search is not covered; it refers back to an earlier linear search lesson (objective o1)
  - That binary search needs sorted input is stated but not explained, and how its step count grows with input size is not given; it only says it is much faster on large lists (objective o3, in part)
cautions:
  - Third-party educator channel (Bill Barnum), published 2018-07-31, aligned to AP Computer Science A
  - It names the bounds left and right; the lesson calls them low and high
  - The closing segment (6:21) only points to other videos in the series
  - Fit was judged from the description, YouTube's auto-generated chapters and the video's auto-generated caption track; the video was not watched end to end
alternates: []
rejected:
  - title: Linear Search (Sequential Search) in Java (Bill Barnum)
    url: https://www.youtube.com/watch?v=aqFTmGbKajI
    reason: 5:42 (342 s). Workbook candidate. Per its captions it writes and traces a linear search that returns the index or -1 (o1), but binary search, two of the three objectives, is not covered; the same channel's binary search video covers o2 and part of o3
---

# Video: Binary Search (Java Tutorial)

Bill Barnum, 6:50 (410 s), https://www.youtube.com/watch?v=hKI93hOfeIk.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions: sorted input and halving (0:22), a method with `left`, `right` and `middle` (1:00), and a full trace of a search for a missing value (2:18).
It matches objective o2 and, in part, o3.

## Gaps against the objectives

- o1: writing a linear search is not covered.
- o2: covered.
- o3: sorted input and halving are stated; step-count growth is not given.

## Alternates

None.

## Rejected

- Bill Barnum, "Linear Search (Sequential Search) in Java", https://www.youtube.com/watch?v=aqFTmGbKajI: the workbook candidate. It covers linear search (o1) only; binary search is not covered.
