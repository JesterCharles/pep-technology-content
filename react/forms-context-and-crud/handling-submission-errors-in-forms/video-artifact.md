---
title: Full React Tutorial #19 - Handling Fetch Errors
channel: Net Ninja
url: https://www.youtube.com/watch?v=DTBta08fXGU
runtimeMinutes: 7.65
embeddable: true
checkedAt: 2026-12-01
covers:
  - A catch block for network failures, tested by stopping the mock server so fetch fails (0:00 to 1:51)
  - A server error response does not reject fetch, so the code checks res.ok and throws its own error (1:51 to 5:19)
  - Storing the error message in state, rendering it, hiding the loading message, and clearing the error after a later success (5:19 to 7:39)
gaps:
  - "o1: field-level validation errors from a 400 response are not covered"
  - "o2: the example loads data rather than submitting a form, so keeping what the user typed is not shown"
  - "o3: client-side checks of required fields are not covered"
cautions:
  - Net Ninja Full React Tutorial episode 19, published 2021-01-11; uses the json-server mock API from earlier episodes
  - The same video is the companion for react/effects-routing-and-rendering/loading-and-error-states; here it is a refresher on the network-failure versus error-response split that a failed submit also needs, and no form-specific video met the bar
  - Its code throws one generic error for every non-ok status before reading the body (3:48 to 4:30) and shows err.message for network and server errors alike (5:42 to 5:57). For a form, check res.status before throwing: read a 400's field errors and show them by their fields, as the page does; only other statuses and network failures get your own form-level message
  - Fit was judged from the description and the caption track; the video has no chapters and was not watched end to end
alternates: []
rejected:
  - title: How to Handle Form Validation in React | Validate Inputs, Show Errors, and Improve User Experience (ProgrammingKnowledge)
    url: https://www.youtube.com/watch?v=wqzv-CzJy5k
    reason: Its 22:34 runtime exceeds the 12-minute topic budget, which applies to the whole video rather than a segment
  - title: React Form Validation: No Library Needed! (Dev Tutorials)
    url: https://www.youtube.com/watch?v=5d-DNgsMFVA
    reason: 11:43 fits, but its captions cover client-side required-field checks only, much of it has no narration, and on 2026-12-01 the channel had 57 subscribers
  - title: React Hook Form Tutorial - 22 - Handle Submission Error (Codevolution)
    url: https://www.youtube.com/watch?v=sNOBn6nSJFw
    reason: Teaches React Hook Form, a library this course does not use; captions not reviewed
---

# Video: Full React Tutorial #19 - Handling Fetch Errors

Net Ninja, 7:39 (459 s), https://www.youtube.com/watch?v=DTBta08fXGU.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 7:39: 7.65 optional watch minutes.

## What it covers

Per its description and captions (the video has no chapters):

- A catch block for network failures, tested by stopping the mock server so fetch fails (0:00 to 1:51).
- A server error response does not reject fetch, so the code checks res.ok and throws its own error (1:51 to 5:19).
- Storing the error message in state, rendering it, hiding the loading message, and clearing the error after a later success (5:19 to 7:39).

## Gaps against the objectives

- o1: field-level validation errors from a 400 response are not covered.
- o2: the example loads data rather than submitting a form, so keeping what the user typed is not shown.
- o3: client-side checks of required fields are not covered.

## Cautions

- Net Ninja Full React Tutorial episode 19, published 2021-01-11; uses the json-server mock API from earlier episodes.
- The same video is the companion for react/effects-routing-and-rendering/loading-and-error-states; here it is a refresher on the network-failure versus error-response split that a failed submit also needs, and no form-specific video met the bar.
- Its code throws one generic error for every non-ok status before reading the body (3:48 to 4:30) and shows err.message for network and server errors alike (5:42 to 5:57). For a form, check res.status before throwing: read a 400's field errors and show them by their fields, as the page does; only other statuses and network failures get your own form-level message.
- Fit was judged from the description and the caption track; the video has no chapters and was not watched end to end.

## Alternates

- None recorded.

## Rejected

- ProgrammingKnowledge, "How to Handle Form Validation in React | Validate Inputs, Show Errors, and Improve User Experience", https://www.youtube.com/watch?v=wqzv-CzJy5k: its 22:34 runtime exceeds the 12-minute topic budget, which applies to the whole video rather than a segment.
- Dev Tutorials, "React Form Validation: No Library Needed!", https://www.youtube.com/watch?v=5d-DNgsMFVA: 11:43 fits, but its captions cover client-side required-field checks only, much of it has no narration, and on 2026-12-01 the channel had 57 subscribers.
- Codevolution, "React Hook Form Tutorial - 22 - Handle Submission Error", https://www.youtube.com/watch?v=sNOBn6nSJFw: teaches React Hook Form, a library this course does not use; captions not reviewed.
