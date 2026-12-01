---
title: Learn Big O notation in 6 minutes 📈
channel: Bro Code
url: https://www.youtube.com/watch?v=XMUe3zFhM5c
runtimeMinutes: 6.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - Big O as how running time grows with the amount of data n, ignoring smaller terms such as n + 1 (0:14 to 1:10)
  - A loop that adds up to n is linear, and the formula n(n + 1) / 2 does the same sum in constant time (1:12 to 2:33)
  - A growth graph of O(1), O(log n), O(n), O(n log n), O(n^2) and O(n!) with an example of each, such as array index access for O(1) and binary search for O(log n) (2:34 to 5:33)
  - Quadratic growth worked through for n = 1,000, which takes about 1,000,000 steps against 1,000 for linear time (4:46 to 5:17)
gaps:
  - No Java API operation costs (ArrayList get, contains on a list, HashMap get, TreeMap get), so objective o1 is not covered
  - It never asks what happens when the input size doubles; o2 is covered only through the growth graph and the n = 1,000 example
  - No rewrite of a nested-loop lookup as a HashSet or HashMap lookup (objective o3)
cautions:
  - Third-party educator channel (Bro Code), published 2021-05-13; it explains Big O in general terms rather than through Java collections
  - At 3:35 it says an O(log n) algorithm takes "increasingly less time" as data grows; read that as each extra element adding less time, because the total still grows
  - At 5:42 it grades O(n log n) a "D", just barely passing; the page treats n log n as only a little slower than linear, which is how sorting usually costs
  - Fit was judged from the chapter markers and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates: []
rejected:
  - title: "Choosing between ArrayList and LinkedList - JEP Cafe #20 (Java)"
    url: https://www.youtube.com/watch?v=ul4wHrbJ8Fk
    reason: first-party and on ArrayList against LinkedList, but 30:49 (1,849 s) exceeds the 12-minute budget
---

# Video: Learn Big O notation in 6 minutes

Bro Code, 6:24 (384 s), https://www.youtube.com/watch?v=XMUe3zFhM5c.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: Big O as how code slows as data grows (0:14), a linear loop against a constant-time formula (1:12), then a growth graph with an example for each class from O(1) to O(n!) (2:34).
It matches the growth half of objective o2.

## Gaps against the objectives

- o1: no Java API operation costs.
- o2: the doubling prediction is never asked directly.
- o3: no nested-loop-to-HashSet rewrite.

## Alternates

- None: the 2026-10-14 search of the official Java channel found no Big O candidate under the 12-minute budget, and this pass did not search third-party channels further.

## Rejected

- Java, "Choosing between ArrayList and LinkedList - JEP Cafe #20", https://www.youtube.com/watch?v=ul4wHrbJ8Fk: 30:49 exceeds the 12-minute budget.
