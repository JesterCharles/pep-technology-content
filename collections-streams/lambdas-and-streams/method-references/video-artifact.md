---
title: What is a method reference? - Cracking the Java Coding Interview
channel: Java
url: https://www.youtube.com/watch?v=n1EAf759DwA
runtimeMinutes: 1
embeddable: true
checkedAt: 2026-12-01
covers:
  - A method reference as another way of writing a lambda expression (0:01 to 0:10)
  - The four kinds, each shown on screen as a lambda beside its method reference - static (Math::sqrt), bound (System.out::println), unbound (String::length), which looks like a static call but is not, and constructor (ArrayList::new) (0:10 to 0:43)
  - Translating a method reference back to a lambda requires knowing its exact type (0:41 to 0:48)
  - Use a method reference only when it makes the code more readable (0:48 to 0:58)
gaps:
  - The static example is Math::sqrt; the page uses Math::abs and String::valueOf
  - A lambda that cannot become a method reference (the second half of o2) is not discussed
cautions:
  - First-party source, the official Java channel, question 23 of the "Cracking the Java Coding Interview" series (published 2023-01-27); method reference forms are unchanged in Java SE 25
  - A one-minute overview; only System.out::println is named aloud, while the static, unbound and constructor pairs are on screen only, so pause the video to read each pair; the page carries the worked rewrites
  - Fit was judged from the description and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates: []
rejected:
  - title: Overview of Java Method References (Douglas Schmidt)
    url: https://www.youtube.com/watch?v=df5xfKT3G8Y
    reason: earlier planning pick; its chapters cover the kinds of method and constructor references and their benefits, but 8:51 (531 s) exceeds the 8-minute budget
---

# Video: What is a method reference?

Java (official channel), Cracking the Java Coding Interview question 23, 0:58 (58 s), https://www.youtube.com/watch?v=n1EAf759DwA.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions and on-screen code: a method reference is another way to write a lambda, in four kinds (static `Math::sqrt`, bound `System.out::println`, unbound `String::length` and constructor `ArrayList::new`), and it is worth using only when it reads better.
It matches objective o1 and the first half of o2.

## Gaps against the objectives

- o1: the static example is `Math::sqrt`; the page uses `Math::abs` and `String::valueOf`.
- o2: lambdas that cannot become method references are not discussed.

## Alternates

- None found under the 8-minute budget in the official Java channel search on 2026-12-01.

## Rejected

- Douglas Schmidt, "Overview of Java Method References", https://www.youtube.com/watch?v=df5xfKT3G8Y: the earlier planning pick; 8:51 exceeds the 8-minute budget.
