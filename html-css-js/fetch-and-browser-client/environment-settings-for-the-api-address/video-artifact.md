---
title: Builds with Vite #16 - Environment variables
channel: Igor Babko
url: https://www.youtube.com/watch?v=jqCjflIGH1o
runtimeMinutes: 9.32
embeddable: true
checkedAt: 2026-12-01
covers:
  - import.meta.env and its built-in MODE and PROD values, in the dev server and in a production build (0:00 to 1:16)
  - Defining variables such as an API URL in a .env file; only names with the VITE_ prefix reach client code, which guards against exposing values such as a database password (1:16 to 3:00)
  - Changing the prefix with envPrefix in the Vite config (3:00 to 3:54)
  - Mode files such as .env.production, and a custom staging mode built with --mode (3:54 to 6:34)
  - The build replaces import.meta.env with the values themselves, which can be read in the bundled JavaScript (6:34 to 7:11)
gaps:
  - "o2: it shows that prefixed values end up in the bundled JavaScript, but never says outright that anyone who loads the page can read them, so a VITE_ variable must never hold a secret"
cautions:
  - Igor Babko, "Builds with Vite" series episode 16, published 2023-08-31; examples use plain JavaScript, not React
  - From 3:00 the video changes the prefix to APP_ with envPrefix; this course keeps the default VITE_ prefix
  - The assigned segment stops at 7:11, before %VAR% replacement in index.html and command-line overrides, which this topic does not use
  - Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end
alternates:
  - title: Environment variables in Vite (Joseph Garrone)
    url: https://www.youtube.com/watch?v=wsY7VDUIZM0
    reason: 3:28, about two years old per the YouTube search listing. Shorter; captions not reviewed
rejected:
  - title: Access Environment Variables in Vite for React Project (Engineers Hub)
    url: https://www.youtube.com/watch?v=mnZamJ2MucA
    reason: The workbook candidate; 5:06 fits the budget and its captions show .env, import.meta.env and the VITE_ prefix, but it never says why the prefix exists (o2), stores a database name in a client-exposed variable, and had 534 views on 2026-12-01; the selected video covers the same steps and the reason for the prefix
---

# Video: Builds with Vite #16 - Environment variables

Igor Babko, 9:19 (559 s), https://www.youtube.com/watch?v=jqCjflIGH1o.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 0:00 to 7:11 of the 9:19 video: 7.18 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its captions:

- import.meta.env and its built-in MODE and PROD values, in the dev server and in a production build (0:00 to 1:16).
- Defining variables such as an API URL in a .env file; only names with the VITE_ prefix reach client code, which guards against exposing values such as a database password (1:16 to 3:00).
- Changing the prefix with envPrefix in the Vite config (3:00 to 3:54).
- Mode files such as .env.production, and a custom staging mode built with --mode (3:54 to 6:34).
- The build replaces import.meta.env with the values themselves, which can be read in the bundled JavaScript (6:34 to 7:11).

## Gaps against the objectives

- o2: it shows that prefixed values end up in the bundled JavaScript, but never says outright that anyone who loads the page can read them, so a VITE_ variable must never hold a secret.

## Cautions

- Igor Babko, "Builds with Vite" series episode 16, published 2023-08-31; examples use plain JavaScript, not React.
- From 3:00 the video changes the prefix to APP_ with envPrefix; this course keeps the default VITE_ prefix.
- The assigned segment stops at 7:11, before %VAR% replacement in index.html and command-line overrides, which this topic does not use.
- Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end.

## Alternates

- Joseph Garrone, "Environment variables in Vite", https://www.youtube.com/watch?v=wsY7VDUIZM0: 3:28, about two years old per the YouTube search listing. Shorter; captions not reviewed.

## Rejected

- Engineers Hub, "Access Environment Variables in Vite for React Project", https://www.youtube.com/watch?v=mnZamJ2MucA: the workbook candidate; 5:06 fits the budget and its captions show .env, import.meta.env and the VITE_ prefix, but it never says why the prefix exists (o2), stores a database name in a client-exposed variable, and had 534 views on 2026-12-01; the selected video covers the same steps and the reason for the prefix.
