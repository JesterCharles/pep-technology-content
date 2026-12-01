---
title: How can you create a Comparator? - Cracking the Java Coding Interview
channel: Java
url: https://www.youtube.com/watch?v=CvsMHdYLg5c
runtimeMinutes: 1
embeddable: true
checkedAt: 2026-12-01
covers:
  - Creating a comparator with a factory method of the Comparator interface, shown on screen as var userComparator = Comparator.comparing(User::lastName) (0:08 to 0:20)
  - Default methods that change a comparator: comparing people by last name and then by first name, and reversed for the reverse order, shown as Comparator.comparing(User::lastName).thenComparing(User::firstName).reversed() (0:20 to 0:46)
  - nullsFirst and nullsLast for lists that contain null values, with Comparator.nullsLast(userComparator) on screen (0:46 to 0:59)
gaps:
  - List.sort is never named or shown; at 0:39 the captions only say the comparator can sort a list of people
  - Natural ordering through Comparable.compareTo, the other half of o2, is not covered
cautions:
  - First-party source, the official Java channel, question 38 of the "Cracking the Java Coding Interview" series (published 2023-03-22); the Comparator methods shown are unchanged in Java SE 25
  - The auto-generated captions hear "nurse first" and "nurse last" at 0:50; the methods are nullsFirst and nullsLast
  - A one-minute overview that shows each step as a single line of code; the page's editor is where learners write and run the comparators
  - Fit was judged from the description, the auto-generated English caption track and paused frames at 0:10, 0:22, 0:28, 0:39, 0:45, 0:54 and 0:57 checked on 2026-12-01; the video was not watched end to end
alternates: []
rejected:
  - title: "Java Comparator Explained: Sort a List by Runs, by Team, by Anything | Java Course L71 (The Modern SDE)"
    url: https://www.youtube.com/watch?v=O_AOLysK6Ts
    reason: earlier planning pick, 8:12 (492 s). It covers Comparable against Comparator and list.sort with a hand-written comparator class, but never Comparator.comparing, thenComparing, reversed or nullsFirst (o1), and it compares by subtracting runs (b minus a), a pattern that can overflow
  - title: "Write Efficient Bug-free and Simple Comparators in Java - JEP Café #17 (Java)"
    url: https://www.youtube.com/watch?v=lFbBI85oTnY
    reason: first-party, but 19:38 (1,178 s) exceeds the 13-minute budget
---

# Video: How can you create a Comparator?

Java (official channel), Cracking the Java Coding Interview question 38, 0:59 (59 s), https://www.youtube.com/watch?v=CvsMHdYLg5c.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions and on-screen code: the `Comparator` factory methods that compare by a field, chaining a second key, `reversed`, and `nullsFirst` and `nullsLast`.
It shows `comparing`, `thenComparing` and `reversed` in code (o1), and `nullsLast` for the null-ordering half of o2; `List.sort` is not shown.

## Gaps against the objectives

- o1: `List.sort` is never named or shown.
- o2: natural ordering with `Comparable` is not covered.

## Alternates

- None under the 13-minute budget that adds `Comparable` without the subtraction pattern; the rejected earlier planning pick covers natural ordering.

## Rejected

- The Modern SDE, "Java Comparator Explained: Sort a List by Runs, by Team, by Anything | Java Course L71", https://www.youtube.com/watch?v=O_AOLysK6Ts: the earlier planning pick; no `Comparator.comparing` family and a subtraction comparator.
- Java, "Write Efficient Bug-free and Simple Comparators in Java - JEP Café #17", https://www.youtube.com/watch?v=lFbBI85oTnY: 19:38 exceeds the 13-minute budget.
