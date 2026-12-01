---
title: "Connecting Python to PostgreSQL: A Beginner's Guide with Psycopg & PyCharm"
channel: Learn Python With Dan
url: https://www.youtube.com/watch?v=dqraxmxD514
runtimeMinutes: 11.2
embeddable: true
checkedAt: 2026-12-01
covers:
  - "What PostgreSQL and psycopg are, and that the video uses psycopg 3 rather than an ORM (0:00 to 2:59)"
  - "Setting up the project, then a PostgreSQL data source, schema and users table in PyCharm's database tools (2:59 to 7:09)"
  - SQL templates with placeholders, run first inside PyCharm, which asks for the values (7:09 to 8:55)
  - "Python code: connect with host, port and database name, manage the connection and the cursor with with blocks, insert a user, then select it back (8:55 to 10:31)"
gaps:
  - "o1: connecting with psycopg is covered, but the connection settings are passed as separate arguments in the code, not read from an environment variable"
  - "o2: queries with placeholders are shown; fetching rows is shown only briefly, and why formatting values into the SQL string invites SQL injection is not explained"
  - "o3: the with block is said to close the connection; when psycopg commits and when it rolls back is not covered"
cautions:
  - "The database tool window used from 4:20 to 8:55 is only in PyCharm Professional, as the narrator says. The psycopg code from 8:55 does not need it"
  - The local database in the demo uses no password. The course page asks you to read the connection string from an environment variable instead of writing it in the code
  - "The narrator pronounces psycopg as \"psycho-P-G\"; the package is psycopg (version 3), not psycopg2"
  - "Published 2024-04-03; the course targets psycopg 3.3 and PostgreSQL 18, and the calls shown are unchanged there"
  - "The video says the with block closes the connection. In psycopg 3, leaving the connection block also commits on success and rolls back on an exception; the course page teaches this (o3)"
  - "The narrator calls the placeholders markers where psycopg inserts values. psycopg 3 sends the values to the server separately from the SQL text, which is why placeholders prevent SQL injection; the course page explains this (o2)"
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: "SQL Injection Prevention: Security Simplified (Vickie Li Dev)"
    url: https://www.youtube.com/watch?v=WONbg6ZjiXk
    reason: "9:44 (584 s). Why parameterized queries prevent SQL injection, per its title (o2); not specific to Python; captions not reviewed"
rejected:
  - title: "Pydantic & Psycopg: Clean & Fast PostgreSQL in Python (Learn Python With Dan)"
    url: https://www.youtube.com/watch?v=WfLC0rH1FIU
    reason: "11:44 (704 s). The same channel's follow-up: Pydantic models and CRUD with psycopg, per its chapters and description, which name none of the three gaps (connection string from the environment, SQL injection, commit and rollback); captions not reviewed"
---

# Video: Connecting Python to PostgreSQL: A Beginner's Guide with Psycopg & PyCharm

Learn Python With Dan, 11:13 (673 s), https://www.youtube.com/watch?v=dqraxmxD514.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the video connects a Python project to a local PostgreSQL database with psycopg 3:

- What PostgreSQL is, and why psycopg works closer to SQL than an ORM. It says the tutorial uses psycopg 3 (0:00).
- Creating a data source, a `demo` schema and a `users` table with PyCharm's database tools (2:59).
- SQL templates with placeholders, run first inside PyCharm, which asks for the values (7:09).
- The Python code. It connects with host, port and database name, and uses `with` blocks for the connection and the cursor, which close them even when an error occurs. It inserts a user and reads it back (8:55).

It matches parts of objectives o1, o2 and o3.

## Gaps against the objectives

- o1: the connection settings are written in the code, not read from an environment variable.
- o2: queries with placeholders are shown, but SQL injection is not explained.
- o3: when psycopg commits and when it rolls back is not covered.

## Alternates

- Vickie Li Dev, "SQL Injection Prevention: Security Simplified", https://www.youtube.com/watch?v=WONbg6ZjiXk, 9:44 (584 s). It explains why parameterized queries prevent SQL injection (o2).

## Rejected

- Learn Python With Dan, "Pydantic & Psycopg: Clean & Fast PostgreSQL in Python", https://www.youtube.com/watch?v=WfLC0rH1FIU: 11:44, the same channel's follow-up on Pydantic models and CRUD, but per its chapters and description it covers none of the three gaps.
