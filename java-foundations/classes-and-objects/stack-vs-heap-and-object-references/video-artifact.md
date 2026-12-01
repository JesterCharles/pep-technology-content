---
title: Primitive and Reference (Object) Types in Memory (Java Tutorial)
channel: Bill Barnum
url: https://www.youtube.com/watch?v=LTnp79Ke8FI
runtimeMinutes: 5.18
embeddable: true
checkedAt: 2026-12-01
covers:
  - Primitive (value) and reference variables compared in stack and heap memory, per the description
  - Value types and reference types (0:03 to 0:30)
  - Object types (0:30 to 1:07)
  - An Integer example (1:07 to 1:55)
  - A reference that points to an object (1:55 to 3:30)
  - Arrays (3:30 to 4:02) and Strings (4:02 to 5:11) as objects
gaps:
  - "o2: two references to the same object, and a change seen through both, are not named; unconfirmed"
  - "o3: garbage collection is not covered; see the alternate"
cautions:
  - Third-party educator channel (Bill Barnum), published 2017-11-10 and aligned to AP Computer Science A
  - A chapter is titled Pointer; Java calls these references and has no pointer arithmetic
  - "The video sorts variables by type (primitive or reference); what decides the place is where a variable is declared: local variables, primitive or reference, sit in the method's frame on the stack, and fields, primitive ones included, sit inside their object on the heap"
  - If the Integer example (1:07) uses new Integer(...), that constructor is deprecated and marked for removal; current code writes Integer.valueOf(5) or lets autoboxing do it
  - Fit was judged from the video description and the chapter markers on its YouTube watch page (YouTube generates some markers automatically); captions were not read and the video was not watched end to end
alternates:
  - title: Java's Garbage Collection Explained - How It Saves your Lazy Programmer Butt (Coding with John)
    url: https://www.youtube.com/watch?v=Mlbyft_MFYM
    reason: "9:01 (541 s). Why Java needs a garbage collector, how it chooses what to remove, and other ways an object becomes abandoned, per its chapters (o3); if short on time, watch 0:00 to 5:17"
rejected: []
---

# Video: Primitive and Reference (Object) Types in Memory

Bill Barnum, 5:11 (311 s), https://www.youtube.com/watch?v=LTnp79Ke8FI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and chapter markers: primitive and reference variables in stack and heap memory, value and reference types (0:03), object types (0:30), a reference pointing to an object (1:55), arrays (3:30) and `String` (4:02).
It matches objective o1; for o2 it shows one reference pointing to an object (1:55).

## Gaps against the objectives

- o2: two references to the same object, and a change seen through both, are not named; unconfirmed.
- o3: garbage collection is not covered; see the alternate.

## Alternates

- Coding with John, "Java's Garbage Collection Explained - How It Saves your Lazy Programmer Butt", https://www.youtube.com/watch?v=Mlbyft_MFYM, 9:01 (541 s). When an object becomes unreachable and is collected (o3).

## Rejected

- None: the workbook candidate was live, public, embeddable and within the topic's minute budget, and no other inspected video was set aside.
