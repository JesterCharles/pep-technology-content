---
title: JavaScript typeof Operator
channel: Steve Griffith - Prof3ssorSt3v3
url: https://www.youtube.com/watch?v=JXdvbHuKfdI
runtimeMinutes: 4.75
embeddable: true
checkedAt: 2026-12-01
covers:
  - typeof on the string, number and boolean primitives (0:00 to 0:45)
  - typeof gives "object" for both an object and an array, and Array.isArray tells them apart (0:45 to 1:55)
  - A Date object is "object", calling Date() without new returns a string, and a function is "function" (1:55 to 3:05)
  - The special cases NaN ("number"), undefined ("undefined") and null ("object") (3:05 to 4:45)
gaps:
  - "o1: dynamic typing is only implied, and neither BigInt nor a comparison with Java's static numeric types is covered"
  - "o2: typeof for a BigInt value, which gives bigint, is not shown, because the video predates BigInt"
  - "o3: running a JavaScript file with Node.js is not covered"
cautions:
  - Steve Griffith (Prof3ssorSt3v3), published 2017-10-14, before BigInt was added to JavaScript
  - From 4:07 it recommends testing for NaN by comparing the variable with NaN using equality; that test is always false, because NaN is unequal to every value, itself included. Use Number.isNaN(value) instead. Its === null and === undefined comparisons are fine
  - Fit was judged from the description and the caption track; the video has no chapters and was not watched end to end
alternates:
  - title: JavaScript data types in 9 minutes (The Way Tech Works)
    url: https://www.youtube.com/watch?v=C9FXSd6Uua4
    reason: 9:23, 2026; labelled by YouTube as made with AI. Its transcript, read on 2026-12-01, accurately covers typeof, number as one 64-bit floating-point type with a largest safe whole number, NaN and Infinity, but it never shows BigInt or typeof for objects, arrays and null (o2)
  - title: Static vs Dynamic Typing (Boot dev)
    url: https://www.youtube.com/watch?v=GqXpFycPWLE
    reason: 5:34, 2023. Contrasts dynamic and static typing (o1) with Python and Go examples rather than JavaScript, and says Java lacks type inference, which is wrong; Java infers generic type arguments (the diamond since Java SE 7) and, since JDK 10, local variable types with var
rejected:
  - title: JavaScript Course for Beginners – Your First Step to Web Development (Programming with Mosh)
    url: https://www.youtube.com/watch?v=W6NZfCO5SIk
    reason: Its 48:17 runtime exceeds the 14-minute topic budget, which applies to the whole video rather than a segment
  - title: Data Types - Beau teaches JavaScript (freeCodeCamp.org)
    url: https://www.youtube.com/watch?v=808eYu9B9Yw
    reason: 6:33 fits, but it lists seven types without BigInt, never uses typeof, and says undefined can mean a variable "has not been declared", although reading an undeclared name throws a ReferenceError
  - title: JavaScript Primitive Data Types: The 7 Primitives & The typeof null Bug (Coding With JS)
    url: https://www.youtube.com/watch?v=7_Dh-H4WA2Q
    reason: Its description covers typeof and bigint, but on 2026-12-01 the channel had 62 subscribers and the video 8 views, too small a track record to recommend
  - title: JavaScript in 100 Seconds (Fireship)
    url: https://www.youtube.com/watch?v=DHjqpvDnNGE
    reason: Checked on 2026-11-09, a general overview whose captions cover neither typeof nor Number versus BigInt
---

# Video: JavaScript typeof Operator

Steve Griffith - Prof3ssorSt3v3, 4:45 (285 s), https://www.youtube.com/watch?v=JXdvbHuKfdI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 4:45: 4.75 optional watch minutes.

## What it covers

Per its description and captions (the video has no chapters):

- typeof on the string, number and boolean primitives (0:00 to 0:45).
- typeof gives "object" for both an object and an array, and Array.isArray tells them apart (0:45 to 1:55).
- A Date object is "object", calling Date() without new returns a string, and a function is "function" (1:55 to 3:05).
- The special cases NaN ("number"), undefined ("undefined") and null ("object") (3:05 to 4:45).

## Gaps against the objectives

- o1: dynamic typing is only implied, and neither BigInt nor a comparison with Java's static numeric types is covered.
- o2: typeof for a BigInt value, which gives bigint, is not shown, because the video predates BigInt.
- o3: running a JavaScript file with Node.js is not covered.

## Cautions

- Steve Griffith (Prof3ssorSt3v3), published 2017-10-14, before BigInt was added to JavaScript.
- From 4:07 it recommends testing for NaN by comparing the variable with NaN using equality; that test is always false, because NaN is unequal to every value, itself included. Use Number.isNaN(value) instead. Its === null and === undefined comparisons are fine.
- Fit was judged from the description and the caption track; the video has no chapters and was not watched end to end.

## Alternates

- The Way Tech Works, "JavaScript data types in 9 minutes", https://www.youtube.com/watch?v=C9FXSd6Uua4: 9:23, 2026; labelled by YouTube as made with AI. Its transcript, read on 2026-12-01, accurately covers typeof, number as one 64-bit floating-point type with a largest safe whole number, NaN and Infinity, but it never shows BigInt or typeof for objects, arrays and null (o2).
- Boot dev, "Static vs Dynamic Typing", https://www.youtube.com/watch?v=GqXpFycPWLE: 5:34, 2023. Contrasts dynamic and static typing (o1) with Python and Go examples rather than JavaScript, and says Java lacks type inference, which is wrong; Java infers generic type arguments (the diamond since Java SE 7) and, since JDK 10, local variable types with var.

## Rejected

- Programming with Mosh, "JavaScript Course for Beginners – Your First Step to Web Development", https://www.youtube.com/watch?v=W6NZfCO5SIk: its 48:17 runtime exceeds the 14-minute topic budget, which applies to the whole video rather than a segment.
- freeCodeCamp.org, "Data Types - Beau teaches JavaScript", https://www.youtube.com/watch?v=808eYu9B9Yw: 6:33 fits, but it lists seven types without BigInt, never uses typeof, and says undefined can mean a variable "has not been declared", although reading an undeclared name throws a ReferenceError.
- Coding With JS, "JavaScript Primitive Data Types: The 7 Primitives & The typeof null Bug", https://www.youtube.com/watch?v=7_Dh-H4WA2Q: its description covers typeof and bigint, but on 2026-12-01 the channel had 62 subscribers and the video 8 views, too small a track record to recommend.
- Fireship, "JavaScript in 100 Seconds", https://www.youtube.com/watch?v=DHjqpvDnNGE: checked on 2026-11-09, a general overview whose captions cover neither typeof nor Number versus BigInt.
