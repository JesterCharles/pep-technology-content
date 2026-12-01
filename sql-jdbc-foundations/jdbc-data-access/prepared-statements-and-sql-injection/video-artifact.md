---
title: "JDBC PreparedStatement in Java | Secure & Efficient Database Queries"
channel: Medha XL
url: https://www.youtube.com/watch?v=z8424lVq4fI
runtimeMinutes: 5.6
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: SQL injection through a login form, where typed SQL is stitched into the command and the database runs it (captions at 0:47-1:28)"
  - "o1: why concatenation is the problem, with code and user data glued into one string the database cannot tell apart (captions at 1:49-2:10)"
  - "o1: the ? placeholder as a fill-in-the-blank template, so the bound value is only ever data, never part of the command (captions at 2:58-3:08 and 3:39-4:03)"
gaps:
  - "o2: no code is narrated; no setter call such as setString, no 1-based parameter index and no rewrite of a concatenated query is described"
  - "o3: executeQuery, executeUpdate and the row count executeUpdate returns are never mentioned"
cautions:
  - "Medha XL, an independent Java tutorial channel, not an official Java, Oracle or PostgreSQL source; published 2025-09-03"
  - "No database or driver is named in the captions or the description; the PreparedStatement API is the same with pgJDBC 42.7.x and PostgreSQL 18, so this matters little for this conceptual video"
  - "The description promises a hands-on Insert, Update and Delete coding demo, but the captions describe only concepts and narrate no code; the demo is unconfirmed"
  - "Around 1:39-1:53 it blames the Statement object itself; the cause is concatenation, and as the learner page says, prepareStatement on text built with + is still injectable"
  - "Around 4:21-4:30 it says the database plans the query once and reuses that plan. With pgJDBC the driver switches to a server-side prepared statement only from the fifth execution of the same PreparedStatement (prepareThreshold, default 5); the protection against injection does not depend on this; even then, PostgreSQL by default (plan_cache_mode = auto) plans the first five executions of a prepared statement individually and switches to a reusable generic plan only if its estimated cost is not much higher, so \"plan once, reuse\" is not guaranteed"
  - "Auto-generated captions render PreparedStatement as 'pre-statement' in places"
  - "Fit was judged from the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "PreparedStatement | JDBC Tutorial for Beginners (Java Code Junkie)"
    url: https://www.youtube.com/watch?v=T0P-cfsD45o
    reason: "8:30 (510 s). Independent, 2021; chapters for SQL with parameters, setting parameter values and executing the query (o2); database not stated; judged from the chapter markers and description only"
rejected:
  - title: "JDBC Connection + PreparedStatement Explained | Day 13 (Be Software Engineer)"
    url: https://www.youtube.com/watch?v=rQGMpq2hjq8
    reason: "5:30 (330 s). Labeled 'Made with AI' on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; independent, 2026; per its description (no chapters), PostgreSQL, a worked injection example, setString and setInt, and SELECT, INSERT, UPDATE and DELETE with PreparedStatement; may cover o1 and o2, and o3 in part (the description names no executeQuery, executeUpdate or row count); judged from the description only, no captions read"
  - title: "SQL Injection and Parameterized Queries: OR 1=1, UNION, Second-Order Attacks and the Fixes (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=vql0s77lMlY
    reason: "9:12 (552 s), within budget but a poor fit: injection and its fixes are shown in PL/pgSQL on PostgreSQL 16, and JDBC placeholders are only cited from the documentation, not run"
  - title: "JDBC Tutorial #8 | PreparedStatement in JDBC | Stop SQL Injection Forever (Mukul Saini Skills)"
    url: https://www.youtube.com/watch?v=Nd6t6nja6yc
    reason: "8:02 (482 s), within budget, but fit could not be judged: the description says nothing about the content, there are no chapters and no captions were available"
---

# Video: JDBC PreparedStatement in Java | Secure & Efficient Database Queries

Medha XL, 5:36 (336 s), https://www.youtube.com/watch?v=z8424lVq4fI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2025-09-03).

## What it covers

Per its caption track: how SQL injection works through a login form, why gluing user input into the SQL string lets the database run it, and how a `?` placeholder fixes the statement's structure so the bound value is only ever data.
It ends with a performance claim and the rule to use `PreparedStatement` by default.
Matches objective o1 as a conceptual explainer.

## Gaps against the objectives

- o2: no code is narrated; no `setString`, no 1-based index, no rewrite of a concatenated query.
- o3: `executeQuery`, `executeUpdate` and the returned row count are never mentioned.

## Alternates

- Java Code Junkie, "PreparedStatement | JDBC Tutorial for Beginners", https://www.youtube.com/watch?v=T0P-cfsD45o, 8:30 (510 s). Independent, 2021; chapters for parameters, setting values and executing (o2); judged from the chapter markers and description only.

## Rejected

- Be Software Engineer, "JDBC Connection + PreparedStatement Explained | Day 13", https://www.youtube.com/watch?v=rQGMpq2hjq8, 5:30 (330 s): labeled "Made with AI" on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos. Per its description (no chapters): PostgreSQL, a worked injection example, `setString` and `setInt`, and `SELECT`, `INSERT`, `UPDATE` and `DELETE` with `PreparedStatement`; may cover o1 and o2, and o3 in part (no `executeQuery`, `executeUpdate` or row count named); judged from the description only.
- Prateek Goel | GrowAsEngineers, "SQL Injection and Parameterized Queries: OR 1=1, UNION, Second-Order Attacks and the Fixes", https://www.youtube.com/watch?v=vql0s77lMlY, 9:12 (552 s): within budget, but injection and its fixes are shown in PL/pgSQL, and JDBC placeholders are only cited, not run.
- Mukul Saini Skills, "JDBC Tutorial #8 | PreparedStatement in JDBC | Stop SQL Injection Forever", https://www.youtube.com/watch?v=Nd6t6nja6yc, 8:02 (482 s): fit could not be judged, since the description says nothing about the content and there are no chapters or captions.

The workbook's candidate is kept: it fits the 11-minute budget and its captions confirm o1; the alternate was judged from its chapter markers and description only.
