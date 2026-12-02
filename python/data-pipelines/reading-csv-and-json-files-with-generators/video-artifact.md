---
title: Generator functions in Python
channel: Python Morsels
url: https://www.youtube.com/watch?v=_Dn5W8aGzQ8
runtimeMinutes: 4.0
embeddable: true
checkedAt: 2026-12-01
covers:
  - "A yield statement is what makes a function a generator function (0:00 to 0:48)"
  - "Calling a generator function runs none of its body and returns a generator object, a lazy iterable (0:48 to 1:00)"
  - "next() runs the function to the next yield and pauses it there; at the end it raises StopIteration (1:00 to 2:00)"
  - "In a for loop the generator's body runs between loop iterations, one item at a time (2:00 to 3:08)"
  - "A generator object can be looped over only once: after it is exhausted, a second loop gets nothing (3:08 to 3:58)"
gaps:
  - "o1: csv.DictReader, JSON Lines, json.load and opening files with an explicit encoding are not covered"
  - "o2: writing a generator with yield is covered; bounded memory when reading a file record by record is not discussed"
  - "o3: a second iteration getting nothing is covered; chaining generators into a read, parse and filter pipeline is not"
cautions:
  - Python Morsels is Trey Hunner's Python teaching site; the video was published 2023-05-01 and the behavior shown is unchanged in Python 3.14
  - It uses small number examples, not files
  - Fit was judged from the video's chapters, description and caption track; the video was not watched end to end
alternates:
  - title: Learn Python generators in 8 minutes! 🚰 (Bro Code)
    url: https://www.youtube.com/watch?v=G1lJeEIl05o
    reason: "8:02 (482 s). Includes a generator that reads a text file line by line (o2). Per its captions it opens the file without an explicit encoding and calls a function that returns a list an iterator, which is imprecise"
  - title: Generators are Awesome in Python (Indently)
    url: https://www.youtube.com/watch?v=uVX4yWJpKgg
    reason: "9:07 (547 s). Basic generator mechanics per its chapters (first half of o2), then return values and send(), which go beyond this topic; captions not reviewed"
  - title: "Python Tutorial: Generators - How to use them and the benefits you receive (Corey Schafer)"
    url: https://www.youtube.com/watch?v=bD05uGo_sVI
    reason: "11:14 (674 s). Converting a list-building function into a generator and its memory benefits, per its chapters (o2); published 2015; captions not reviewed"
rejected:
  - title: Python Generators Explained (Tech With Tim)
    url: https://www.youtube.com/watch?v=u3T7hmLthUU
    reason: "The workbook's pick (segment 19:22 to 26:58). The whole video runs 28:36 (1716 s), over the 14-minute budget that T17 applies to the full runtime"
---

# Video: Generator functions in Python

Python Morsels, 3:58 (238 s), https://www.youtube.com/watch?v=_Dn5W8aGzQ8.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the video compares a regular function with a generator function:

- A `yield` statement is what makes a function a generator function (0:23).
- Calling it runs none of its body and returns a generator object, which is a lazy iterable (0:48).
- `next()` runs the function to the next `yield` and pauses it; at the end it raises `StopIteration` (1:00).
- In a `for` loop the generator's body runs between loop iterations, one item at a time (2:00).
- A generator object can be looped over only once; a second loop gets nothing (3:08).

It matches the first half of objective o2 (writing a generator) and the second-iteration part of o3.

## Gaps against the objectives

- o1: `csv.DictReader`, JSON Lines, `json.load` and explicit file encodings are not covered.
- o2: writing a generator is covered; bounded memory when reading a file record by record is not discussed.
- o3: a second iteration getting nothing is covered; chaining generators into a pipeline is not.

## Alternates

- Bro Code, "Learn Python generators in 8 minutes! 🚰", https://www.youtube.com/watch?v=G1lJeEIl05o, 8:02 (482 s). It includes a generator that reads a file line by line (o2).
- Indently, "Generators are Awesome in Python", https://www.youtube.com/watch?v=uVX4yWJpKgg, 9:07 (547 s). It covers basic generator mechanics (o2), then return values and `send()`, which this topic does not teach.
- Corey Schafer, "Python Tutorial: Generators - How to use them and the benefits you receive", https://www.youtube.com/watch?v=bD05uGo_sVI, 11:14 (674 s). It covers a generator's memory benefits (o2).

## Rejected

- Tech With Tim, "Python Generators Explained", https://www.youtube.com/watch?v=u3T7hmLthUU: the workbook's pick, but 28:36 exceeds the 14-minute budget.
