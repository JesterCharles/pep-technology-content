---
title: Learn the STATIC keyword in 8 minutes! 🤝
channel: Bro Code
url: https://www.youtube.com/watch?v=qULACa4D_vg
runtimeMinutes: 8
embeddable: true
checkedAt: 2026-12-01
covers:
  - Instance members, one copy per object (0:23 to 2:58)
  - A static numOfFriends field shared by every Friend object (2:58 to 4:53)
  - A static showFriends method called through the class name (4:53 to 6:21)
  - Static utility methods (6:21 to 8:00)
gaps:
  - "o1: why main is static is not named; see the alternate"
  - "o2: the video contrasts a static field with instance fields, not with a local variable"
  - "o3: that a static method cannot use an instance field without an object is unconfirmed"
cautions:
  - Third-party educator channel (Bro Code), published 2024-12-05
  - Fit was judged from the video description and the chapter markers on its YouTube watch page (YouTube generates some markers automatically); captions were not read and the video was not watched end to end
alternates:
  - title: Java Main Method Explained - What Does All That Stuff Mean? (Coding with John)
    url: https://www.youtube.com/watch?v=P-_Nzi_mCRo
    reason: "7:10 (430 s). Its chapter on the purpose of static (1:56 to 2:52) explains why main is static (o1); the workbook's second candidate. Published 2020, before Java 25 also allowed an instance main method (JEP 512), so treat its static main as the traditional form"
rejected: []
---

# Video: Learn the STATIC keyword in 8 minutes!

Bro Code, 8:00 (480 s), https://www.youtube.com/watch?v=qULACa4D_vg.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description (which carries the example code) and chapter markers: instance members (0:23), a static field shared by every object (2:58), a static method called as `Friend.showFriends()` (4:53) and static utility methods (6:21).
It matches objective o2 and part of o1.

## Gaps against the objectives

- o1: why main is static is not named; see the alternate.
- o2: the video contrasts a static field with instance fields, not with a local variable.
- o3: that a static method cannot use an instance field without an object is unconfirmed.

## Alternates

- Coding with John, "Java Main Method Explained - What Does All That Stuff Mean?", https://www.youtube.com/watch?v=P-_Nzi_mCRo, 7:10 (430 s). Why `main` is static (1:56 to 2:52, o1); recorded before Java 25 also allowed an instance `main` (JEP 512).

## Rejected

- None: the workbook candidate was live, public, embeddable and within the topic's minute budget, and no other inspected video was set aside.
