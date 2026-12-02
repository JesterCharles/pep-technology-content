---
title: How easy it is to Upsert in PostgreSQL
channel: Supabase
url: https://www.youtube.com/watch?v=RAADJSqlyNg
runtimeMinutes: 1.0
embeddable: true
checkedAt: 2026-12-01
covers:
  - "A users table with a unique username and a unique email, where inserting the same user a second time fails (0:07 to 0:24)"
  - "Adding ON CONFLICT on the username so a repeat insert updates the email instead of failing (0:24 to 0:49)"
  - A change that breaks a different unique constraint still fails, as it should (0:49 to 0:57)
gaps:
  - "o1: connecting with psycopg and loading in batches with executemany or COPY are not covered"
  - "o2: covered for INSERT ... ON CONFLICT ... DO UPDATE keyed on a unique constraint; predicting the table after the same load runs twice is not shown"
  - "o3: idempotent loads are implied by the repeat insert but not explained"
cautions:
  - "Supabase is a hosted PostgreSQL vendor; the SQL shown is plain PostgreSQL and works in a local PostgreSQL 18 database"
  - "Under a minute long and fast: pause it to read the SQL on screen"
  - Fit was judged from the video's description and auto-generated captions (it has no chapters); the video was not watched end to end
alternates:
  - title: How to perform an upsert (insert or update) operation in PostgreSQL using the INSERT ON CONFLICT (Software Nuggets)
    url: https://www.youtube.com/watch?v=QMJYq5G42As
    reason: "6:38 (398 s). INSERT ON CONFLICT in PostgreSQL, per its title (o2); published 2022; captions not reviewed"
  - title: "SQL Upserts: INSERT ON CONFLICT, EXCLUDED, MERGE and MySQL ON DUPLICATE KEY (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=osSuo0c349o
    reason: "9:47 (587 s). ON CONFLICT with EXCLUDED, and MERGE, per its chapters (o2); captions not reviewed"
rejected: []
---

# Video: How easy it is to Upsert in PostgreSQL

Supabase, 0:57 (57 s), https://www.youtube.com/watch?v=RAADJSqlyNg.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and captions, Jon Meyers of Supabase shows an upsert on a small users table:

- The table has an ID, a unique username and a unique email, so inserting the same user twice fails (0:07).
- An `ON CONFLICT` clause on the username turns the repeat insert into an update of the email (0:24).
- Changing the username of an existing email still fails, because the email must stay unique (0:49).

It matches objective o2.

## Gaps against the objectives

- o1: psycopg and batch loading with `executemany` or `COPY` are not covered.
- o2: covered; predicting the table after a repeated load is not shown.
- o3: idempotent loads are implied but not explained.

## Alternates

- Software Nuggets, "How to perform an upsert (insert or update) operation in PostgreSQL using the INSERT ON CONFLICT", https://www.youtube.com/watch?v=QMJYq5G42As, 6:38 (398 s). It covers `INSERT ... ON CONFLICT` (o2).
- Prateek Goel | GrowAsEngineers, "SQL Upserts: INSERT ON CONFLICT, EXCLUDED, MERGE and MySQL ON DUPLICATE KEY (PostgreSQL)", https://www.youtube.com/watch?v=osSuo0c349o, 9:47 (587 s). It covers `ON CONFLICT` with `EXCLUDED` (o2).

## Rejected

- None. The workbook's pick is kept.
