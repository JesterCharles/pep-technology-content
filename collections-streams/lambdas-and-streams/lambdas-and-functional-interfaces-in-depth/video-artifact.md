---
title: "New to Java 8: Functional Interfaces (Function, Consumer, Predicate, Supplier) - Tutorial"
channel: Aneesh Mistry
url: https://www.youtube.com/watch?v=0zcnv4hVvVw
runtimeMinutes: 9.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - Function and its apply method, from T to R, used as the lambda passed to Stream.map (0:39 to 2:20)
  - Predicate and its test method returning a boolean, used with Stream.filter (2:20 to 3:44)
  - Consumer and its accept method returning nothing, used with forEach (3:44 to 5:12)
  - Supplier and its get method taking no argument, written as a Supplier<Integer> lambda (5:12 to 6:36)
  - BiFunction, BiPredicate and BiConsumer for two arguments, and UnaryOperator and BinaryOperator as same-type forms of Function and BiFunction (6:36 to 9:25)
gaps:
  - Combining lambdas with and, negate and andThen (the second half of o1) is not shown
  - The single-abstract-method rule is described only as "a single method", and the @FunctionalInterface annotation (objective o2) is not mentioned
  - Effectively final captured variables (objective o3) are not covered
cautions:
  - Third-party educator channel (Aneesh Mistry), published 2021-10-18 for Java 8; the functional methods shown (apply, test, accept and get) are unchanged in Java SE 25
  - At 1:28 and 6:49 it says these interfaces have "a single method"; each has exactly one abstract method plus default methods such as and, negate and andThen, which the page teaches
  - At 3:38 it says Function always returns an integer; that is true only of its example, because Function<T, R> returns any type R
  - At 8:53 it says "accept" for BinaryOperator; its method, inherited from BiFunction, is apply
  - The two-argument and operator variants (6:36 to 9:25) are extras the page does not teach
  - Fit was judged from the chapter markers and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates:
  - title: What does it mean to capture a variable? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=DIXeOiF52JA
    reason: 0:56 (56 s). First-party; since JDK 8, captured local variables must be final or effectively final, which is what a capturing lambda relies on (o3), per its captions
  - title: Lambda Expressions in Java - Full Simple Tutorial (Coding with John)
    url: https://www.youtube.com/watch?v=tj5sLSFjVj4
    reason: 13:05 (785 s), within the 15-minute budget; a longer general tutorial on lambda syntax per its title (o1); captions not reviewed
rejected: []
---

# Video: New to Java 8: Functional Interfaces (Function, Consumer, Predicate, Supplier)

Aneesh Mistry, 9:25 (565 s), https://www.youtube.com/watch?v=0zcnv4hVvVw.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: `Function` with `map` (0:39), `Predicate` with `filter` (2:20), `Consumer` with `forEach` (3:44), `Supplier` (5:12), then the two-argument and operator variants (6:36).
It matches the first half of objective o1.

## Gaps against the objectives

- o1: no `and`, `negate` or `andThen`.
- o2: no `@FunctionalInterface`.
- o3: no effectively final rule.

## Alternates

- Java, "What does it mean to capture a variable? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=DIXeOiF52JA, 0:56 (56 s). First-party; final or effectively final captures (o3).
- Coding with John, "Lambda Expressions in Java - Full Simple Tutorial", https://www.youtube.com/watch?v=tj5sLSFjVj4, 13:05 (785 s). A longer general lambda tutorial per its title (o1); captions not reviewed.

## Rejected

- None.
