---
title: A Fundamental React.js Concept - Lifting State
channel: Code Ryan
url: https://www.youtube.com/watch?v=HKlbVheOx4k
runtimeMinutes: 9.55
embeddable: true
checkedAt: 2026-12-01
covers:
  - A list of dropdowns that each keep their own open state, and the goal of letting only one be open at a time (0:00 to 1:23)
  - Moving the state into the parent list as an open index held with useState, plus a toggle handler (1:23 to 5:05)
  - Passing isOpen and an onToggle handler prop to each dropdown, and removing the dropdown's own state (5:05 to 6:21)
  - Lifting to the closest common parent, and when context or a state library suits deep prop drilling better (6:21 to 9:33)
gaps:
  - "o3: removing the duplicated child state is shown, but removing state that can be computed from props or other state is not"
cautions:
  - Code Ryan, published 2024-12-02, part of a "Learn Modern React.js In 2025" playlist; it runs inside a Next.js app, but the code is plain React with function components
  - It names Redux and Recoil as alternatives for shared state; this course does not use them
  - Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end
alternates: []
rejected:
  - title: React 19 Tutorial - 26 - Sharing State Between Components (Codevolution)
    url: https://www.youtube.com/watch?v=YpjvL5SvVhM
    reason: The workbook candidate; its 12:16 (736 s) runtime exceeds the 12-minute (720 s) topic budget by 16 seconds (T17 checks the full runtime, so the workbook's 2:16 to 12:16 segment does not help)
  - title: Lifting State Up React.js - Part 14 (Ben Awad)
    url: https://www.youtube.com/watch?v=ZluNj0-NpNI
    reason: Per the 2026-11-09 curation, a 2018 video that uses class components
---

# Video: A Fundamental React.js Concept - Lifting State

Code Ryan, 9:33 (573 s), https://www.youtube.com/watch?v=HKlbVheOx4k.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 9:33: 9.55 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its captions:

- A list of dropdowns that each keep their own open state, and the goal of letting only one be open at a time (0:00 to 1:23).
- Moving the state into the parent list as an open index held with useState, plus a toggle handler (1:23 to 5:05).
- Passing isOpen and an onToggle handler prop to each dropdown, and removing the dropdown's own state (5:05 to 6:21).
- Lifting to the closest common parent, and when context or a state library suits deep prop drilling better (6:21 to 9:33).

## Gaps against the objectives

- o3: removing the duplicated child state is shown, but removing state that can be computed from props or other state is not.

## Cautions

- Code Ryan, published 2024-12-02, part of a "Learn Modern React.js In 2025" playlist; it runs inside a Next.js app, but the code is plain React with function components.
- It names Redux and Recoil as alternatives for shared state; this course does not use them.
- Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end.

## Alternates

- None recorded.

## Rejected

- Codevolution, "React 19 Tutorial - 26 - Sharing State Between Components", https://www.youtube.com/watch?v=YpjvL5SvVhM: the workbook candidate; its 12:16 (736 s) runtime exceeds the 12-minute (720 s) topic budget by 16 seconds (T17 checks the full runtime, so the workbook's 2:16 to 12:16 segment does not help).
- Ben Awad, "Lifting State Up React.js - Part 14", https://www.youtube.com/watch?v=ZluNj0-NpNI: per the 2026-11-09 curation, a 2018 video that uses class components.
