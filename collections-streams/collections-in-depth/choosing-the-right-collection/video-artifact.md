---
title: Difference between a sorted and an ordered collection? - Cracking the Java Coding Interview
channel: Java
url: https://www.youtube.com/watch?v=Xjm1ESl_Sm0
runtimeMinutes: 0.9
embeddable: true
checkedAt: 2026-12-01
covers:
  - A sorted collection iterates from the smallest element to the largest, so adding an element can change the iteration order (0:16 to 0:30)
  - An ordered collection keeps the order in which elements were added (0:30 to 0:39)
  - Ordered collections are modeled by List (ArrayList) and sorted ones by NavigableSet, implemented by TreeSet (0:39 to 0:56)
gaps:
  - Only the order part of choosing is covered; duplicates, lookup by key and access pattern (the rest of o1) are not
  - No ArrayList against LinkedList cost comparison (objective o2)
  - Maps are not mentioned, so LinkedHashMap and TreeMap (objective o3) are left to the page
cautions:
  - First-party source, the official Java channel, question 41 of the "Cracking the Java Coding Interview" series (published 2023-03-31)
  - At 0:09 it ties "ordered" to access by index and calls a List the model of an ordered collection; LinkedHashSet and LinkedHashMap, which the page teaches, also keep insertion order without an index
  - Fit was judged from the description and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates:
  - title: What is an ArrayList? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=vJUDlDq82kE
    reason: 0:49 (49 s). First-party; an array-backed list that grows by copying and calls ArrayList the best list choice over LinkedList (o2), per its captions. It also says linked lists are good for stacks, where the page recommends ArrayDeque
rejected:
  - title: LinkedList vs ArrayList in Java (The Comparison Channel)
    url: https://www.youtube.com/watch?v=wWfKorqcxXA
    reason: earlier planning pick, 5:02 (302 s). Its captions say inserting at the start of an ArrayList is efficient (2:54) and that inserting at any position of a LinkedList is efficient (3:19); both contradict the stated costs the page teaches for o2
  - title: LinkedList vs ArrayList in Java Tutorial - Which Should You Use? (Coding with John)
    url: https://www.youtube.com/watch?v=5dscMs2hnDI
    reason: 11:43 (703 s), within budget and clear on indexed get, but it says an ArrayList insert builds a whole new array (8:58) and recommends LinkedList for adding or removing at the ends (11:05), which contradicts the page's ArrayList and ArrayDeque advice
  - title: "Choosing between ArrayList and LinkedList - JEP Cafe #20 (Java)"
    url: https://www.youtube.com/watch?v=ul4wHrbJ8Fk
    reason: first-party and on o2, but 30:49 (1,849 s) exceeds the 12-minute budget
---

# Video: Difference between a sorted and an ordered collection?

Java (official channel), Cracking the Java Coding Interview question 41, 0:56 (56 s), https://www.youtube.com/watch?v=Xjm1ESl_Sm0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions: a sorted collection iterates from smallest to largest and can reorder when you add, while an ordered collection keeps insertion order; List models an ordered collection, and NavigableSet, implemented by TreeSet, models a sorted one.
It supports the sorted-or-insertion-order choice in objective o3.

## Gaps against the objectives

- o1: duplicates, lookup by key and access pattern are not covered.
- o2: no ArrayList against LinkedList costs.
- o3: maps (`LinkedHashMap`, `TreeMap`) are not mentioned.

## Alternates

- Java, "What is an ArrayList? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=vJUDlDq82kE, 0:49 (49 s). First-party; calls `ArrayList` the best list choice over `LinkedList` (o2). It says linked lists suit stacks, where the page uses `ArrayDeque`.

## Rejected

- The Comparison Channel, "LinkedList vs ArrayList in Java", https://www.youtube.com/watch?v=wWfKorqcxXA: the earlier planning pick; its insertion-cost claims contradict the stated costs.
- Coding with John, "LinkedList vs ArrayList in Java Tutorial - Which Should You Use?", https://www.youtube.com/watch?v=5dscMs2hnDI: recommends `LinkedList` for adding and removing, against the page's advice.
- Java, "Choosing between ArrayList and LinkedList - JEP Cafe #20", https://www.youtube.com/watch?v=ul4wHrbJ8Fk: 30:49 exceeds the 12-minute budget.
