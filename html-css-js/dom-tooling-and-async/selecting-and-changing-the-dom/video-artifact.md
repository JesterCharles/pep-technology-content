---
title: Selecting & Changing Website Elements (DOM manipulation) - Beau teaches JavaScript
channel: freeCodeCamp.org
url: https://www.youtube.com/watch?v=eaLKqoB9Fu0
runtimeMinutes: 5.63
embeddable: true
checkedAt: 2026-12-01
covers:
  - getElementById, getElementsByClassName and getElementsByTagName, which can also be called on an element to search only inside it (0:00 to 1:50)
  - querySelector returns the first element that matches a CSS selector, and querySelectorAll returns every match (1:50 to 2:52)
  - Replacing an element's content with innerHTML, first for one element and then for every match in a loop (2:52 to 4:40)
  - Why textContent, not innerHTML, is the safe way to insert plain text (4:40 to 5:38)
gaps:
  - "o2: changing classes and attributes, and adding or removing elements, are not covered; only an element's text and HTML content change"
  - "o3: each change is shown on its own, so predicting the page after a sequence of changes is not practised"
cautions:
  - freeCodeCamp.org (Beau Carnes), published 2017-04-17; the examples declare variables with var and run in CodePen
  - At 2:35 it says querySelectorAll returns "an array of elements"; it returns a NodeList, which has a length and can be looped over but lacks array methods such as map
  - Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end
alternates: []
rejected:
  - title: Learn DOM Manipulation In 18 Minutes (Web Dev Simplified)
    url: https://www.youtube.com/watch?v=y17RuWkWdn8
    reason: The workbook candidate; its 18:37 runtime exceeds the 14-minute topic budget (T17 checks the full runtime, so the workbook's 1:01 to 11:54 segment does not help)
  - title: JavaScript DOM manipulation in 10 minutes (The Way Tech Works)
    url: https://www.youtube.com/watch?v=7TmAsjv9u3s
    reason: Its chapters and captions match all three objectives, but YouTube labels it as made with AI, and on 2026-12-01 the channel had 15 subscribers and the video 11 views, below the publisher bar
  - title: The JavaScript DOM Explained: querySelector & Changing a Page (Code Launchpad)
    url: https://www.youtube.com/watch?v=ZF5jW-4C9Zg
    reason: On 2026-12-01 the channel had 31 subscribers and the video 1 view, below the publisher bar
  - title: The DOM in 4 minutes (Aaron Jack)
    url: https://www.youtube.com/watch?v=KShnPYN-voI
    reason: Conceptual only; it changes an inline style rather than classes and says a DOM change updates the HTML, blurring the page's distinction between the source file and the live DOM
  - title: The JavaScript DOM explained in 5 minutes! (Bro Code)
    url: https://www.youtube.com/watch?v=NO5kUNxGIu0
    reason: Per the 2026-11-09 curation, its captions never use querySelector or classList
---

# Video: Selecting & Changing Website Elements (DOM manipulation) - Beau teaches JavaScript

freeCodeCamp.org, 5:38 (338 s), https://www.youtube.com/watch?v=eaLKqoB9Fu0.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 5:38: 5.63 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its captions:

- getElementById, getElementsByClassName and getElementsByTagName, which can also be called on an element to search only inside it (0:00 to 1:50).
- querySelector returns the first element that matches a CSS selector, and querySelectorAll returns every match (1:50 to 2:52).
- Replacing an element's content with innerHTML, first for one element and then for every match in a loop (2:52 to 4:40).
- Why textContent, not innerHTML, is the safe way to insert plain text (4:40 to 5:38).

## Gaps against the objectives

- o2: changing classes and attributes, and adding or removing elements, are not covered; only an element's text and HTML content change.
- o3: each change is shown on its own, so predicting the page after a sequence of changes is not practised.

## Cautions

- freeCodeCamp.org (Beau Carnes), published 2017-04-17; the examples declare variables with var and run in CodePen.
- At 2:35 it says querySelectorAll returns "an array of elements"; it returns a NodeList, which has a length and can be looped over but lacks array methods such as map.
- Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end.

## Alternates

- None recorded.

## Rejected

- Web Dev Simplified, "Learn DOM Manipulation In 18 Minutes", https://www.youtube.com/watch?v=y17RuWkWdn8: the workbook candidate; its 18:37 runtime exceeds the 14-minute topic budget (T17 checks the full runtime, so the workbook's 1:01 to 11:54 segment does not help).
- The Way Tech Works, "JavaScript DOM manipulation in 10 minutes", https://www.youtube.com/watch?v=7TmAsjv9u3s: its chapters and captions match all three objectives, but YouTube labels it as made with AI, and on 2026-12-01 the channel had 15 subscribers and the video 11 views, below the publisher bar.
- Code Launchpad, "The JavaScript DOM Explained: querySelector & Changing a Page", https://www.youtube.com/watch?v=ZF5jW-4C9Zg: on 2026-12-01 the channel had 31 subscribers and the video 1 view, below the publisher bar.
- Aaron Jack, "The DOM in 4 minutes", https://www.youtube.com/watch?v=KShnPYN-voI: conceptual only; it changes an inline style rather than classes and says a DOM change updates the HTML, blurring the page's distinction between the source file and the live DOM.
- Bro Code, "The JavaScript DOM explained in 5 minutes!", https://www.youtube.com/watch?v=NO5kUNxGIu0: per the 2026-11-09 curation, its captions never use querySelector or classList.
