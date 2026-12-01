---
title: "SQL Tutorial - INSTALLING POSTGRES and Using PSQL"
channel: "LinkedIn Learning"
url: https://www.youtube.com/watch?v=dVBNUow7GOE
runtimeMinutes: 13.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: the two parts of a setup - the PostgreSQL server that holds the data and a separate client that talks to it (0:00 to 0:31, again at 5:56); one server holds many databases (7:01)"
  - "o2: logging in with psql by giving the server (localhost), the database (postgres), the port (5432), the user (postgres) and its password (6:13 to 8:02), then SELECT version(); to see the server version (8:12 to 8:42)"
  - "o2: a statement runs when it ends with a semicolon; without one, psql waits on a second line (9:03 to 9:16)"
  - "o3 in part: \\l lists the databases, including postgres and the template databases (9:45 to 10:03)"
gaps:
  - "o2: psql is started from the Windows Start menu's SQL Shell (psql) prompt, not by typing psql practice in a terminal"
  - "o3: \\dt, \\d and \\q are not shown"
cautions:
  - "LinkedIn Learning, an excerpt from its PostgreSQL Essential Training course (instructor Adam Wilbert); a professional training vendor, not an official PostgreSQL source; published 2021-11-02"
  - "Recorded with PostgreSQL 12.2 on Windows through the EDB installer; the course targets PostgreSQL 18, where these psql steps and SELECT version(); work the same, but take the current version from the download page"
  - "At 9:52 it calls \\l 'an SQL command'; it is a psql meta-command, which is exactly why it needs no semicolon, as the learner page teaches"
  - "At 8:33 and 9:03 it says the semicolon tells the server, or Postgres, that you have finished typing; it is psql, the client, that waits for the semicolon and only then sends the statement to the server, as the learner page teaches"
  - "At 1:12 it says Linux usually comes with Postgres preinstalled; that depends on the distribution, so use the download page's Linux instructions"
  - "Goes beyond the lesson: the installer walkthrough (1:00 to 5:25), \\c to switch database (10:09), and CREATE DATABASE, CREATE TABLE, INSERT and SELECT * (9:20 and 10:36 to 12:52), which later topics teach"
  - "Fit was judged from the description's chapter list (0:00 Install Postgres, 5:32 Utilizing PSQL) and the full caption track; the video was not watched end to end"
alternates:
  - title: "How to Use PostgreSQL in the Terminal (psql Setup Explained) - PostgreSQL Tutorial #2 (KongsDevLab)"
    url: https://www.youtube.com/watch?v=d7_4rC9QUUM
    reason: "7:55 (475 s). Independent, 2025, Windows with PostgreSQL 17; adding PostgreSQL's bin folder to the Path, psql -U postgres and \\l, per its chapters and transcript; at 5:42-5:50 it wrongly says the first plain psql fails because it does not 'start the server' (without -U, psql connects as your operating-system user name)"
  - title: "SQL Tutorial for Beginners 1: Installing PostgreSQL and Creating Your First Database (Corey Schafer)"
    url: https://www.youtube.com/watch?v=xaWlS9HtWYw
    reason: "7:40 (460 s). Reputable educator; installing a server and creating a database per its description; recorded in 2015, and whether it uses psql is unconfirmed"
rejected:
  - title: "The psql Command-Line Client - PostgreSQL for Developers (The Software Mentor)"
    url: https://www.youtube.com/watch?v=5CqPpMzEPxc
    reason: "The previous pick, 2:13 (133 s). Labeled 'Made with AI' on its YouTube watch page. Its transcript was read: its 1:39-1:56 'classic script bug' says psql never sends a final statement that lacks a semicolon, but psql runs a non-terminated statement at the end of a script file (PostgreSQL 18 source, src/bin/psql/mainloop.c), so it fails the course's rule for AI-made videos"
  - title: "How To Connect To PostgreSQL Database Using PSQL By Manish Sharma (Manish Sharma)"
    url: https://www.youtube.com/watch?v=bDzs8IWkK34
    reason: "5:25 (325 s). Its transcript shows psql run inside a Docker container, which this course does not use, and it swaps the meanings of docker exec's -i and -t"
  - title: "How to Use PSQL Command Line Utility for PostgreSQL (Relational Databases and SQL for Beginners)"
    url: https://www.youtube.com/watch?v=0ClLxyP492Q
    reason: "4:59 (299 s). Creating a database and tables and inserting rows per its description, which belongs to later topics; no \\l, \\dt or \\d listed; judged from the description only"
  - title: "Set up a local PostgreSQL Database on macOS (Prisma)"
    url: https://www.youtube.com/watch?v=wTqosS71Dc4
    reason: "4:26 (266 s). macOS only, vendor channel, 2021; the chosen video and the KongsDevLab alternate cover the same steps"
  - title: "PostgreSQL (Postgres) - Installation & Overview (Socratica)"
    url: https://www.youtube.com/watch?v=fZQI7nBu32M
    reason: "8:56 (536 s); mainly pgAdmin rather than psql"
---

# Video: SQL Tutorial - INSTALLING POSTGRES and Using PSQL

LinkedIn Learning, 13:25 (805 s), https://www.youtube.com/watch?v=dVBNUow7GOE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2021-11-02).

This replaces the previous pick, which is labeled "Made with AI" and makes a wrong claim about psql (see Rejected).

## What it covers

Per its description's chapter list and its caption track:

- The server that holds the data and the separate client that talks to it (0:00 to 0:31, again at 5:56); one server holds many databases (7:01).
- Logging in with psql: server `localhost`, database `postgres`, port 5432, user `postgres` and its password (6:13 to 8:02), then `SELECT version();` (8:12 to 8:42).
- A statement runs when it ends with a semicolon; without one, psql waits on a second line (9:03 to 9:16).
- `\l` lists the databases, including `postgres` and the template databases (9:45 to 10:03).

It supports objectives o1 and o2, and o3 in part. The learner page teaches every objective without the video; watching it is optional.

## Gaps against the objectives

- o2: psql is started from the Windows Start menu's SQL Shell (psql) prompt, not by typing `psql practice` in a terminal.
- o3: `\dt`, `\d` and `\q` are not shown.

## Cautions

- LinkedIn Learning, an excerpt from its PostgreSQL Essential Training course (instructor Adam Wilbert); a professional training vendor, not an official PostgreSQL source; published 2021-11-02.
- Recorded with PostgreSQL 12.2 on Windows through the EDB installer. The course targets PostgreSQL 18, where these psql steps and `SELECT version();` work the same, but take the current version from the download page.
- At 9:52 it calls `\l` "an SQL command"; it is a psql meta-command, which is exactly why it needs no semicolon, as the learner page teaches.
- At 8:33 and 9:03 it says the semicolon tells the server, or Postgres, that you have finished typing; it is psql, the client, that waits for the semicolon and only then sends the statement to the server, as the learner page teaches.
- At 1:12 it says Linux usually comes with Postgres preinstalled; that depends on the distribution, so use the download page's Linux instructions.
- Goes beyond the lesson: the installer walkthrough (1:00 to 5:25), `\c` to switch database (10:09), and `CREATE DATABASE`, `CREATE TABLE`, `INSERT` and `SELECT *` (9:20 and 10:36 to 12:52), which later topics teach.
- Fit was judged from the description's chapter list and the full caption track; the video was not watched end to end.

## Alternates

- How to Use PostgreSQL in the Terminal (psql Setup Explained) - PostgreSQL Tutorial #2 (KongsDevLab), https://www.youtube.com/watch?v=d7_4rC9QUUM: 7:55 (475 s). Independent, 2025, Windows with PostgreSQL 17; adding PostgreSQL's `bin` folder to the Path, `psql -U postgres` and `\l`, per its chapters and transcript; at 5:42-5:50 it wrongly says the first plain `psql` fails because it does not "start the server" (without `-U`, psql connects as your operating-system user name).
- SQL Tutorial for Beginners 1: Installing PostgreSQL and Creating Your First Database (Corey Schafer), https://www.youtube.com/watch?v=xaWlS9HtWYw: 7:40 (460 s). Reputable educator; installing a server and creating a database per its description; recorded in 2015, and whether it uses psql is unconfirmed.

## Rejected

- The psql Command-Line Client - PostgreSQL for Developers (The Software Mentor), https://www.youtube.com/watch?v=5CqPpMzEPxc: the previous pick, 2:13 (133 s). Labeled "Made with AI" on its YouTube watch page. Its transcript was read: its 1:39-1:56 "classic script bug" says psql never sends a final statement that lacks a semicolon, but psql runs a non-terminated statement at the end of a script file (PostgreSQL 18 source, `src/bin/psql/mainloop.c`), so it fails the course's rule for AI-made videos.
- How To Connect To PostgreSQL Database Using PSQL By Manish Sharma (Manish Sharma), https://www.youtube.com/watch?v=bDzs8IWkK34: 5:25 (325 s). Its transcript shows psql run inside a Docker container, which this course does not use, and it swaps the meanings of `docker exec`'s `-i` and `-t`.
- How to Use PSQL Command Line Utility for PostgreSQL (Relational Databases and SQL for Beginners), https://www.youtube.com/watch?v=0ClLxyP492Q: 4:59 (299 s). Creating a database and tables and inserting rows per its description, which belongs to later topics; no `\l`, `\dt` or `\d` listed; judged from the description only.
- Set up a local PostgreSQL Database on macOS (Prisma), https://www.youtube.com/watch?v=wTqosS71Dc4: 4:26 (266 s). macOS only, vendor channel, 2021; the chosen video and the KongsDevLab alternate cover the same steps.
- PostgreSQL (Postgres) - Installation & Overview (Socratica), https://www.youtube.com/watch?v=fZQI7nBu32M: 8:56 (536 s); mainly pgAdmin rather than psql.
