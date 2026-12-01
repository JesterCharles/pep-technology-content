---
title: Java Generics Finally Explained (Wildcards, PECS & More) | Geekific
channel: Geekific
url: https://www.youtube.com/watch?v=NAZkukK5zX0
runtimeMinutes: 9.2
embeddable: true
checkedAt: 2026-12-01
covers:
  - A generic class with a type parameter T, the K and V naming conventions, and using it with String (0:50 to 1:40)
  - A raw list holding mixed types that compiles and then fails at run time, and the advice to avoid raw types (1:40 to 2:26)
  - Bounded wildcards and bounded type parameters such as T extends Number & Comparable (2:26 to 2:56)
  - Type erasure as the reason primitives cannot be type arguments (2:56 to 3:18)
  - Covariant arrays against invariant generics, so a List<String> is not a List<Object> (3:18 to 4:54)
  - Reading from a Collection<? extends Number> to sum it, adding to a Collection<? super Integer>, and the PECS rule with a summary table (4:54 to 8:08)
  - Why a method should not return a wildcard type (8:12 to 9:00)
gaps:
  - A generic method with its own type parameter, such as <T> void sort(List<T> list), is never shown (from 1:03 it says the class must be generic instead), so the generic-method half of o1 is not covered
  - The compiler rejecting add of a non-String to a List<String> and the removed cast on reading (o2) are implied rather than demonstrated
cautions:
  - Third-party educator channel (Geekific), published 2026-07-25; the generics rules shown are unchanged in current Java
  - From 1:03 it says a generic method needs a generic class, and at 1:42 it offers wildcards instead; in Java a generic method declares its own type parameter, which the page teaches
  - At 2:20 it offers bounded wildcards as a second fix for the raw mixed list; the page's fix is to avoid raw types, as the video also says at 2:11
  - At 2:42 it says wildcards can take multiple bounds such as Number & Comparable; only a type parameter can have several bounds, and a wildcard has at most one
  - Fit was judged from the creator chapters and the English caption track read on 2026-12-01; the video was not watched end to end
alternates:
  - title: When should you use ? extends T? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=d650vebo2JY
    reason: 0:59 (59 s). First-party; a List<Double> is not a List<Number>, and a List<? extends Number> parameter accepts it (o3), per its captions
  - title: What is a generic type? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=8hrwY3gflSw
    reason: 1:00 (60 s). First-party; listed by the 2026-10-14 channel search; captions not reviewed
rejected:
  - title: Generics In Java - Full Simple Tutorial (Coding with John)
    url: https://www.youtube.com/watch?v=K1iu1kXkVoA
    reason: 17:34 (1,054 s) exceeds the 13-minute budget
---

# Video: Java Generics Finally Explained (Wildcards, PECS & More)

Geekific, 9:09 (549 s), https://www.youtube.com/watch?v=NAZkukK5zX0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: a generic class with a type parameter (0:50), the runtime failure of a raw mixed list (1:59), bounded wildcards (2:26), invariance (3:18), then `? extends` for reading, `? super` for writing and the PECS rule (4:54 to 8:08).
It matches objective o3 and the generic-class half of o1.

## Gaps against the objectives

- o1: no generic method with its own type parameter; from 1:03 it says the class must be generic, and at 1:42 it points to wildcards instead.
- o2: compile-time rejection and the removed cast are not demonstrated.

## Alternates

- Java, "When should you use ? extends T? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=d650vebo2JY, 0:59 (59 s). First-party; `? extends` for a parameter (o3).
- Java, "What is a generic type? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=8hrwY3gflSw, 1:00 (60 s). First-party; captions not reviewed.

## Rejected

- Coding with John, "Generics In Java - Full Simple Tutorial", https://www.youtube.com/watch?v=K1iu1kXkVoA: 17:34 exceeds the 13-minute budget.
