---
title: HashMap Methods in Java | get | put | remove | clear | size | containsKey
channel: Code Crush
url: https://www.youtube.com/watch?v=SuKC_25hRsI
runtimeMinutes: 8.1
embeddable: true
checkedAt: 2026-12-01
covers:
  - A recap of HashMap properties (unique keys, no insertion order) and a String-to-Integer map filled with put (0:04 to 1:17)
  - put to add an entry, and get to read the value for a key (1:17 to 2:44)
  - containsKey returning false for a key that differs only in case, then true (2:44 to 3:46)
  - remove(key) returning the old value, and remove(key, value) returning a boolean (3:46 to 5:50)
  - size, including a second put on an existing key replacing its value rather than adding an entry (5:50 to 6:42)
  - clear to empty the map (6:42 to 7:55)
gaps:
  - get on a missing key returning null is not demonstrated, and getOrDefault is not shown (objective o2, in part)
  - Counting words or characters with a map is not covered (objective o3)
cautions:
  - Third-party educator channel (Code Crush), published 2024-07-19
  - It continues a previous video on what a HashMap is, and opens with a recap of it
  - Watch 0:04 to 3:46 and 5:50 to 6:42; remove, including the two-argument form (3:46 to 5:50), and clear (6:42 onward) go beyond this topic
  - Fit was judged from the description's method list and the video's auto-generated caption track; the video has no creator chapters and was not watched end to end
alternates:
  - title: "#4 Java HashMaps GetOrDefault - HashMap GetOrDefault method (Lemubit Academy)"
    url: https://www.youtube.com/watch?v=zz6fUusBSz4
    reason: 4:12 (252 s). getOrDefault returning a default when a key has no mapping, per its description (o2); captions not reviewed
rejected: []
---

# Video: HashMap Methods in Java

Code Crush, 8:03 (483 s), https://www.youtube.com/watch?v=SuKC_25hRsI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and captions: `put` and `get` (1:17), `containsKey` (2:44), both `remove` forms (3:46), `size` with a repeated key replacing its value (5:50), and `clear` (6:42).
It matches objective o1 and the `containsKey` half of o2.

## Gaps against the objectives

- o1: covered.
- o2: `containsKey` is covered; `get` returning `null` for a missing key and `getOrDefault` are not.
- o3: counting occurrences with a map is not covered.

## Alternates

- Lemubit Academy, "#4 Java HashMaps GetOrDefault - HashMap GetOrDefault method", https://www.youtube.com/watch?v=zz6fUusBSz4, 4:12 (252 s). `getOrDefault` for a missing key, per its description (o2).

## Rejected

None.
