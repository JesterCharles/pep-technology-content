---
title: JavaScript DOM manipulation in 10 minutes
channel: The Way Tech Works
url: https://www.youtube.com/watch?v=7TmAsjv9u3s
runtimeMinutes: 9.57
embeddable: true
checkedAt: 2026-12-01
covers:
  - The browser builds a tree of nodes, the DOM, from the HTML file and draws the page from the tree, not the file (1:02 to 2:28)
  - querySelector with tag, class and id selectors returns the element itself, or null when nothing matches (2:28 to 3:19)
  - Changing text with textContent, and keeping innerHTML for HTML you wrote yourself (3:19 to 4:36)
  - Attributes as element properties, and getAttribute and setAttribute (4:36 to 5:18)
  - querySelectorAll returns a NodeList, which a for...of loop can walk but which has no map until it is spread into an array (5:18 to 5:56)
  - classList add, remove and toggle, with the stylesheet deciding how a class looks (5:56 to 6:42)
  - createElement, append and remove, including building a list from an array (6:42 to 7:22)
  - Why a script in the head finds null, and three fixes, the end of the body, defer or a module script (7:22 to 8:11)
  - After the changes the file and the live tree differ, and a reload rebuilds the tree from the file (8:11 to 8:56)
gaps:
  - "o3: it explains the result of each change, but does not ask the viewer to predict the page after a sequence of changes"
cautions:
  - The Way Tech Works, episode 13 of its JavaScript series, published 2026-11-11; YouTube labels the video as made with AI, and on 2026-12-01 the channel had 15 subscribers and the video 11 views
  - Because of that label the whole transcript was read on 2026-12-01 and its statements were checked against current documentation before it was recommended
  - At 4:58 to 5:13 it says getAttribute always returns a string; it returns null when the attribute is missing
  - A short request to subscribe runs from 8:47 to 8:56
  - Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end
alternates:
  - title: Selecting & Changing Website Elements (DOM manipulation) - Beau teaches JavaScript (freeCodeCamp.org)
    url: https://www.youtube.com/watch?v=eaLKqoB9Fu0
    reason: 5:38, 2017. Covers querySelector, querySelectorAll, innerHTML and textContent, but spends its first half on getElementById and the getElementsBy methods, changes content mostly with innerHTML, calls the results arrays, and never changes classes or adds elements
rejected:
  - title: Learn DOM Manipulation In 18 Minutes (Web Dev Simplified)
    url: https://www.youtube.com/watch?v=y17RuWkWdn8
    reason: Its 18:37 runtime exceeds the 14-minute topic budget, which applies to the whole video rather than a segment
  - title: The JavaScript DOM Explained: querySelector & Changing a Page (Code Launchpad)
    url: https://www.youtube.com/watch?v=ZF5jW-4C9Zg
    reason: On 2026-12-01 the channel had 31 subscribers and the video 1 view, too small a track record to recommend
  - title: The DOM in 4 minutes (Aaron Jack)
    url: https://www.youtube.com/watch?v=KShnPYN-voI
    reason: Conceptual only; it changes an inline style rather than classes and says a DOM change updates the HTML, blurring the page's distinction between the source file and the live DOM
  - title: The JavaScript DOM explained in 5 minutes! (Bro Code)
    url: https://www.youtube.com/watch?v=NO5kUNxGIu0
    reason: Checked on 2026-11-09, its captions never use querySelector or classList
---

# Video: JavaScript DOM manipulation in 10 minutes

The Way Tech Works, 9:34 (574 s), https://www.youtube.com/watch?v=7TmAsjv9u3s.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 9:34: 9.57 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and its captions:

- The browser builds a tree of nodes, the DOM, from the HTML file and draws the page from the tree, not the file (1:02 to 2:28).
- querySelector with tag, class and id selectors returns the element itself, or null when nothing matches (2:28 to 3:19).
- Changing text with textContent, and keeping innerHTML for HTML you wrote yourself (3:19 to 4:36).
- Attributes as element properties, and getAttribute and setAttribute (4:36 to 5:18).
- querySelectorAll returns a NodeList, which a for...of loop can walk but which has no map until it is spread into an array (5:18 to 5:56).
- classList add, remove and toggle, with the stylesheet deciding how a class looks (5:56 to 6:42).
- createElement, append and remove, including building a list from an array (6:42 to 7:22).
- Why a script in the head finds null, and three fixes, the end of the body, defer or a module script (7:22 to 8:11).
- After the changes the file and the live tree differ, and a reload rebuilds the tree from the file (8:11 to 8:56).

## Gaps against the objectives

- o3: it explains the result of each change, but does not ask the viewer to predict the page after a sequence of changes.

## Cautions

- The Way Tech Works, episode 13 of its JavaScript series, published 2026-11-11; YouTube labels the video as made with AI, and on 2026-12-01 the channel had 15 subscribers and the video 11 views.
- Because of that label the whole transcript was read on 2026-12-01 and its statements were checked against current documentation before it was recommended.
- At 4:58 to 5:13 it says getAttribute always returns a string; it returns null when the attribute is missing.
- A short request to subscribe runs from 8:47 to 8:56.
- Fit was judged from the chapter markers on the YouTube watch page (YouTube generates some of these automatically, so they need not appear in the description) and from the caption track; the video was not watched end to end.

## Alternates

- freeCodeCamp.org, "Selecting & Changing Website Elements (DOM manipulation) - Beau teaches JavaScript", https://www.youtube.com/watch?v=eaLKqoB9Fu0: 5:38, 2017. Covers querySelector, querySelectorAll, innerHTML and textContent, but spends its first half on getElementById and the getElementsBy methods, changes content mostly with innerHTML, calls the results arrays, and never changes classes or adds elements.

## Rejected

- Web Dev Simplified, "Learn DOM Manipulation In 18 Minutes", https://www.youtube.com/watch?v=y17RuWkWdn8: its 18:37 runtime exceeds the 14-minute topic budget, which applies to the whole video rather than a segment.
- Code Launchpad, "The JavaScript DOM Explained: querySelector & Changing a Page", https://www.youtube.com/watch?v=ZF5jW-4C9Zg: on 2026-12-01 the channel had 31 subscribers and the video 1 view, too small a track record to recommend.
- Aaron Jack, "The DOM in 4 minutes", https://www.youtube.com/watch?v=KShnPYN-voI: conceptual only; it changes an inline style rather than classes and says a DOM change updates the HTML, blurring the page's distinction between the source file and the live DOM.
- Bro Code, "The JavaScript DOM explained in 5 minutes!", https://www.youtube.com/watch?v=NO5kUNxGIu0: checked on 2026-11-09, its captions never use querySelector or classList.
