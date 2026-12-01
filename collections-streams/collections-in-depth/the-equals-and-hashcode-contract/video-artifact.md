---
title: Core Java - Equals and Hashcode Contract
channel: crackIT
url: https://www.youtube.com/watch?v=WJ45jPqhgPI
runtimeMinutes: 6.1
embeddable: true
checkedAt: 2026-12-01
covers:
  - equals and hashCode come from java.lang.Object, and the default equals compares references (0:15 to 1:05)
  - The contract: equal objects must have equal hash codes, so overriding equals means overriding hashCode as well (1:54 to 2:14)
  - The hash code stays consistent within one run of the program provided no information in the object changes, and unequal objects may share a hash code (2:14 to 3:08)
  - A demo class without overrides, then with equals only, where two equal objects still give a HashSet of size 2, then with both, where the size is 1 (3:08 to 5:50)
gaps:
  - The equals properties (reflexive, symmetric, transitive, consistent, false for null) are not listed, so o1 is only half covered
  - The demo's equals and hashCode bodies are not explained, and Objects.equals, Objects.hash and records (objective o2) are not mentioned in the captions
  - Changing a field used by equals and hashCode while the object is a HashMap key (the second half of o3) is not covered
cautions:
  - Third-party interview-preparation channel (crackIT), published 2023-10-17
  - At 1:09 it calls the default hash code a "unique" value derived from the memory address, then adds that this is not mandatory; the Object documentation does not say how the default hash code is computed and does not require distinct hash codes for distinct objects, so do not treat it as a memory address, and the video itself later says unequal objects can share one
  - At 1:58 it says objects are equal "only if" they have the same hash codes; that does not mean a shared hash code makes two objects equal, as it says clearly at 2:41
  - The video says the hash code stays the same while no information in the object changes; the Java contract covers only information used in equals comparisons, so changing an unrelated field leaves the hash code and lookups unaffected, as the page shows
  - Fit was judged from the chapter markers and the auto-generated English caption track read on 2026-12-01; the video was not watched end to end
alternates:
  - title: What about equals() and hashCode()? - Cracking the Java Coding Interview (Java)
    url: https://www.youtube.com/watch?v=RIynixWWkXk
    reason: 0:54 (54 s). First-party; equal objects must have equal hash codes but not the reverse, override both, and let the IDE generate them, per its captions
rejected: []
---

# Video: Core Java - Equals and Hashcode Contract

crackIT, 6:05 (365 s), https://www.youtube.com/watch?v=WJ45jPqhgPI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: the default reference-comparing `equals` (0:41), the `equals`/`hashCode` contract (1:54), and a demo where overriding `equals` alone leaves two equal objects in a `HashSet`, fixed by also overriding `hashCode` (3:08).
It matches the hash-code rule in o1 and the first half of o3.

## Gaps against the objectives

- o1: the five `equals` properties are not listed.
- o2: `Objects.equals`, `Objects.hash` and records are not mentioned.
- o3: the mutated-key bug is not covered.

## Alternates

- Java, "What about equals() and hashCode()? - Cracking the Java Coding Interview", https://www.youtube.com/watch?v=RIynixWWkXk, 0:54 (54 s). First-party; the one-way hash-code rule.

## Rejected

- None.
