---
title: "9.11 JDBC Explained: Connect Java to PostgreSQL in 5 Steps"
channel: "SPS Tech | Learn Java | Empower Yourself"
url: https://www.youtube.com/watch?v=T-A-GWrdxrE
runtimeMinutes: 4.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1 in part: connecting to a local PostgreSQL database with DriverManager.getConnection, a JDBC URL, a username and a password (chapters at 1:00 and 2:00)"
  - "o3 in part: running a SELECT and looping through the ResultSet, then closing the ResultSet, Statement and Connection (chapter at 3:00)"
gaps:
  - "o1: the description never mentions environment variables; reading host, port, database, user and password from the environment is not shown, and the credentials may be typed into the code"
  - "o2: none of the four connection failures (missing driver, refused host and port, unknown database, rejected password) is listed; the one error it shows is a duplicate primary key on the second run (chapter at 4:00), which is an SQL error after a successful connection"
  - "o3: whether each row is mapped into a Java object, rather than printed, is not stated"
cautions:
  - "SPS Tech, an independent Java course channel, not an official Java, Oracle or PostgreSQL source; lesson 9.11 of its free Java course; published 2026-04-04"
  - "Neither the PostgreSQL server version nor the pgJDBC version is stated; the course targets PostgreSQL 18 with pgJDBC 42.7.x on modern Java. The connection API is the same, so this matters little for this topic"
  - "Its first step is to load the driver. The pgJDBC documentation says explicit loading has not been needed since Java 6 (the driver registers itself when its jar is on the classpath); if the video calls Class.forName, treat that line as optional; the learner page does not use it"
  - "The connection step may type the JDBC URL, user name and password into the code as literals (unconfirmed: no caption track was read); do not copy that. The learner page reads PGHOST, PGPORT, PGDATABASE, PGUSER and PGPASSWORD from the environment and never commits a password"
  - "It closes the ResultSet, Statement and Connection by hand and reads with a plain Statement; the learner page uses try-with-resources and a PreparedStatement"
  - "Beyond the lesson: the JDBC, Hibernate and JPA framing (chapters at 0:00 and 4:30) and an INSERT with PreparedStatement, ? placeholders and executeUpdate (chapter at 2:30), which is the next topic"
  - "A replacement for the workbook candidate, which runs over the 9-minute budget"
  - "Fit was judged from the title, the description and the chapter list in the description only; no caption track was read and the narration was not checked; the video was not watched"
alternates:
  - title: "Java JDBC Tutorial In 5 MIN with PostgreSql and Maven (Books by bytes)"
    url: https://www.youtube.com/watch?v=lmgRATYq-CI
    reason: "5:40 (340 s). Independent; a JDBC connection to PostgreSQL with Maven; the description says only that a simple database was created beforehand; judged from the title and the short description only"
rejected:
  - title: "How to Use the JDBC Library for PostgreSQL in Java | Complete Tutorial With Examples (Soham Kamani)"
    url: https://www.youtube.com/watch?v=4X4Vb1Qak_w
    reason: "Workbook candidate. 9:22 (562 s) exceeds the 9-minute (540 s) budget; the budget applies to the full runtime, so the workbook's 0:52-4:47 segment does not help"
  - title: "PostgreSQL 18 in Docker in 1 Command (+ the New Volume Error) - Install Docker & Connect from Java (Shaaban Ebrahim)"
    url: https://www.youtube.com/watch?v=b2M3rE8gmAw
    reason: "5:28 (328 s). Labeled 'Made with AI' on its watch page. Poor fit: per its description and chapters, mostly about running PostgreSQL in Docker, which this course does not use; connecting from Java is one 40-second chapter"
  - title: "How To Connect Java to PostgreSQL Database (2025) - Step by Step (AZ Digital)"
    url: https://www.youtube.com/watch?v=K8QaIJOKKEI
    reason: "2:13 (133 s). Poor fit as far as can be judged: the description never mentions JDBC, a URL or a ResultSet, and there are no chapters; judged from the title and description only"
---

# Video: 9.11 JDBC Explained: Connect Java to PostgreSQL in 5 Steps

SPS Tech | Learn Java | Empower Yourself, lesson 9.11 of its Java course, 4:45 (285 s), https://www.youtube.com/watch?v=T-A-GWrdxrE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-04-04).

This replaces the workbook candidate, which runs over the 9-minute budget (see Rejected).

## What it covers

Per its description and the chapter list in the description: the five steps of a JDBC call (load the driver, open a connection, run the SQL, read the result, close), a connection to a local PostgreSQL database with `DriverManager.getConnection`, a JDBC URL, a username and a password, then a `SELECT` whose `ResultSet` is read in a loop.
Matches the connection half of objective o1 and the cursor loop of o3.
No caption track was available, so the narration was not checked.

## Gaps against the objectives

- o1: environment variables are not mentioned; the credentials may be typed into the code (unconfirmed). Do not copy that: the learner page reads every setting from the environment.
- o2: no connection failures are shown; the one error is a duplicate primary key after the connection succeeds (chapter at 4:00).
- o3: mapping each row into a Java object is not stated.

## Alternates

- Books by bytes, "Java JDBC Tutorial In 5 MIN with PostgreSql and Maven", https://www.youtube.com/watch?v=lmgRATYq-CI, 5:40 (340 s). Independent; a JDBC connection to PostgreSQL with Maven; judged from the title and the short description only.

## Rejected

- Soham Kamani, "How to Use the JDBC Library for PostgreSQL in Java | Complete Tutorial With Examples", https://www.youtube.com/watch?v=4X4Vb1Qak_w: the workbook candidate. 9:22 (562 s) exceeds the 9-minute (540 s) budget, and the budget applies to the full runtime, so the workbook's 0:52-4:47 segment does not help.
- Shaaban Ebrahim, "PostgreSQL 18 in Docker in 1 Command (+ the New Volume Error) - Install Docker & Connect from Java", https://www.youtube.com/watch?v=b2M3rE8gmAw, 5:28 (328 s): labeled "Made with AI" on its watch page; per its description and chapters, mostly about Docker, which this course does not use; connecting from Java is one short chapter.
- AZ Digital, "How To Connect Java to PostgreSQL Database (2025) - Step by Step", https://www.youtube.com/watch?v=K8QaIJOKKEI, 2:13 (133 s): the description never mentions JDBC, a URL or a `ResultSet`; judged from the title and description only.
