---
title: "Java JDBC Tutorial - Part 7: JDBC Transactions with MySQL"
channel: luv2code
url: https://www.youtube.com/watch?v=X6BiTCQTFDk
runtimeMinutes: 6.0
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1 in part: a transaction as one unit of work that is either committed as a whole or rolled back (caption at 0:32)"
  - "o2 in part: auto-commit is true by default, setAutoCommit(false) hands control to the developer, then commit() or rollback() (caption at 0:58; code at 1:17)"
  - "o2 in part: a two-statement change, deleting the HR employees and raising Engineering salaries, run as one transaction (chapter at 1:44)"
  - "o3 in part: after a rollback a separate SQL tool still shows the original rows; after a commit it shows the deleted and updated rows (chapters at 3:27 and 4:48)"
gaps:
  - "o1: consistency, isolation and durability are never named; only the all-or-nothing idea is explained"
  - "o2: the rollback is chosen by a yes/no prompt, not by catching an SQLException from a failed statement; no catch, rollback and rethrow is shown"
  - "o3: another session is never shown reading while the transaction is still open, so what it sees before the commit is not demonstrated"
cautions:
  - "luv2code, an independent Java training channel, not an official Java, Oracle or PostgreSQL source; published 2014-09-08"
  - "Uses MySQL with Eclipse, not PostgreSQL 18; the JDBC calls it uses (setAutoCommit(false), commit(), rollback()) are unchanged in the current Java SE Connection API and work the same with pgJDBC 42.7.x, so the dialect matters little here"
  - "The demo holds the transaction open while it waits for keyboard input; do not copy that pattern, since a real transaction should finish without waiting on a user"
  - "Around 0:43 it says that on a problem none of the statements are executed; strictly, the statements run and the rollback undoes their effects"
  - "Fit was judged from the chapter markers, the description (which includes a transcript) and the manual English caption track; the video was not watched end to end"
alternates:
  - title: "Transactions & ACID: BEGIN, COMMIT, ROLLBACK | PostgreSQL #9 (WhizzBytes)"
    url: https://www.youtube.com/watch?v=tKK8hTwpRfE
    reason: "3:10 (190 s). Independent, 2026; PostgreSQL in SQL rather than JDBC; chapters for BEGIN, COMMIT and ROLLBACK, ACID (o1) and isolation levels (o3); judged from the chapter markers and description only"
  - title: "JDBC Transactions in Java | Commit, Rollback & Auto-Commit Explained (Medha XL)"
    url: https://www.youtube.com/watch?v=waWcHof2S-g
    reason: "4:58 (298 s). Independent, 2025; setAutoCommit(false), commit() and rollback() per its description (o2); database not stated; judged from the description only. The same channel's PreparedStatement video promised a code demo its captions do not show"
rejected:
  - title: "Transactions: BEGIN, COMMIT, ROLLBACK - PostgreSQL for Developers (The Software Mentor)"
    url: https://www.youtube.com/watch?v=47Ob1GQTF-M
    reason: "2:01 (121 s). Labeled 'Made with AI' on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; PostgreSQL in SQL; BEGIN and COMMIT, auto-commit outside a block, and ROLLBACK undoing an insert, per its chapter markers and description"
---

# Video: Java JDBC Tutorial - Part 7: JDBC Transactions with MySQL

luv2code, Java JDBC Tutorial part 7, 5:57 (357 s), https://www.youtube.com/watch?v=X6BiTCQTFDk.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2014-09-08).

## What it covers

Per its chapter markers and manual caption track: a transaction as one unit of work, auto-commit on by default, `setAutoCommit(false)`, then `commit()` or `rollback()`.
An Eclipse demo deletes the HR employees and raises the Engineering salaries in one transaction, rolls it back, checks the table in a separate SQL tool, then runs it again and commits.
Matches parts of objectives o1, o2 and o3.
The video is from 2014 and uses MySQL, but the three JDBC calls it teaches are unchanged in current Java and work the same with the PostgreSQL driver.

## Gaps against the objectives

- o1: consistency, isolation and durability are never named.
- o2: the rollback follows a yes/no prompt, not a caught `SQLException`; no catch, rollback and rethrow.
- o3: no other session reads while the transaction is still open.

## Alternates

- WhizzBytes, "Transactions & ACID: BEGIN, COMMIT, ROLLBACK | PostgreSQL #9", https://www.youtube.com/watch?v=tKK8hTwpRfE, 3:10 (190 s). Independent; PostgreSQL in SQL rather than JDBC; ACID (o1) and isolation levels (o3); judged from the chapter markers and description only.
- Medha XL, "JDBC Transactions in Java | Commit, Rollback & Auto-Commit Explained", https://www.youtube.com/watch?v=waWcHof2S-g, 4:58 (298 s). Independent; `setAutoCommit(false)`, `commit()` and `rollback()` (o2); database not stated; judged from the description only.

## Rejected

- The Software Mentor, "Transactions: BEGIN, COMMIT, ROLLBACK - PostgreSQL for Developers", https://www.youtube.com/watch?v=47Ob1GQTF-M, 2:01 (121 s): labeled "Made with AI" on its YouTube watch page and its transcript was not read, so it cannot be recommended under the course's rule for AI-made videos; PostgreSQL in SQL; `BEGIN`, `COMMIT` and `ROLLBACK`, per its chapter markers and description.

The workbook's candidate is kept: it fits the 12-minute budget; no newer JDBC or PostgreSQL alternate could be verified as better, since none has a caption track available here.
