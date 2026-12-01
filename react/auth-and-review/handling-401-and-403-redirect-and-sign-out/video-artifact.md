---
title: 401 Unauthorized vs 403 Forbidden
channel: NimblePros
url: https://www.youtube.com/watch?v=TFAWOf0W6vg
runtimeMinutes: 4.15
embeddable: true
checkedAt: 2026-12-01
covers:
  - 401 Unauthorized means missing or invalid credentials, an authentication failure despite the name (0:00 to 1:06)
  - Many web applications answer an unauthenticated request for a protected page by redirecting to the login page, then returning to the requested page after sign-in (1:06 to 2:07)
  - 403 Forbidden, where a signed-in user without the right role is refused, shown in the browser's developer tools (2:07 to 3:25)
  - A summary of 401 against 403 (3:25 to 3:41)
gaps:
  - "o1: only the general meanings are given; this project's contract (401 means sign in again, 403 means stay signed in) is the page's own"
  - "o2: clearing client-side authentication state, and how that differs from the server ending an HttpOnly cookie session, are not covered; the redirect shown is done by a server-rendered app, not by client code"
  - "o3: showing a not-allowed message without signing the user out is not covered; the 403 is only seen in developer tools"
cautions:
  - NimblePros, published 2025-03-11; the demo uses the eShopOnWeb ASP.NET sample, not a React client
  - It cites RFC 7235 for the 401 definition; RFC 9110 (June 2022) replaced RFC 7235 and RFC 7231 (where 403 was defined), with the same meanings for 401 and 403
  - Its summary (3:25 to 3:41) says a 403 means you are authenticated; RFC 9110 does not say that, and a 403 alone does not prove who you are. Depending on its security configuration, a back end may answer an unauthenticated request with 401 or 403, so follow the page and this project's API contract
  - At 1:14 to 1:43 it calls redirecting to the login page the modern alternative to answering 401. That is a server-rendered app handling a browser page load. In this project the API answers 401 and the React client does the redirect; fetch follows redirects by default, so an API that redirected would hand the client the login page instead of a 401
  - Around 1:52 it calls a failed login with wrong credentials the 401 case, although no 401 response is shown there
  - The assigned segment stops at 3:41, before plugs for the channel's paid courses (3:41 to 4:09)
  - A small channel (about 1.5 thousand subscribers and 975 views on 2026-12-01)
  - Fit was judged from the description and the caption track; the video has no chapters and was not watched end to end
alternates: []
rejected: []
---

# Video: 401 Unauthorized vs 403 Forbidden

NimblePros, 4:09 (249 s), https://www.youtube.com/watch?v=TFAWOf0W6vg.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:00 to 3:41 of the 4:09 video: 3.68 optional watch minutes.

## What it covers

Per its description and captions (the video has no chapters):

- 401 Unauthorized means missing or invalid credentials, an authentication failure despite the name (0:00 to 1:06).
- Many web applications answer an unauthenticated request for a protected page by redirecting to the login page, then returning to the requested page after sign-in (1:06 to 2:07).
- 403 Forbidden, where a signed-in user without the right role is refused, shown in the browser's developer tools (2:07 to 3:25).
- A summary of 401 against 403 (3:25 to 3:41).

## Gaps against the objectives

- o1: only the general meanings are given; this project's contract (401 means sign in again, 403 means stay signed in) is the page's own.
- o2: clearing client-side authentication state, and how that differs from the server ending an HttpOnly cookie session, are not covered; the redirect shown is done by a server-rendered app, not by client code.
- o3: showing a not-allowed message without signing the user out is not covered; the 403 is only seen in developer tools.

## Cautions

- NimblePros, published 2025-03-11; the demo uses the eShopOnWeb ASP.NET sample, not a React client.
- It cites RFC 7235 for the 401 definition; RFC 9110 (June 2022) replaced RFC 7235 and RFC 7231 (where 403 was defined), with the same meanings for 401 and 403.
- Its summary (3:25 to 3:41) says a 403 means you are authenticated; RFC 9110 does not say that, and a 403 alone does not prove who you are. Depending on its security configuration, a back end may answer an unauthenticated request with 401 or 403, so follow the page and this project's API contract.
- At 1:14 to 1:43 it calls redirecting to the login page the modern alternative to answering 401. That is a server-rendered app handling a browser page load. In this project the API answers 401 and the React client does the redirect; fetch follows redirects by default, so an API that redirected would hand the client the login page instead of a 401.
- Around 1:52 it calls a failed login with wrong credentials the 401 case, although no 401 response is shown there.
- The assigned segment stops at 3:41, before plugs for the channel's paid courses (3:41 to 4:09).
- A small channel (about 1.5 thousand subscribers and 975 views on 2026-12-01).
- Fit was judged from the description and the caption track; the video has no chapters and was not watched end to end.

## Alternates

- None recorded.

## Rejected

- None recorded.
