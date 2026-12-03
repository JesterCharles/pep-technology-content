# Transactions and ACID

## Objectives

- Describe atomicity, consistency, isolation and durability by what you can observe in the database
- Turn auto-commit off and end a multi-statement change with commit, or with rollback when any statement fails
- Predict what another session sees before and after a transaction commits or rolls back

## Teaching

A transaction bundles several statements into one all-or-nothing change. A new JDBC connection is in auto-commit mode: each statement is committed the moment it finishes, so a failure halfway leaves the first half saved.

| ACID | What you observe |
| --- | --- |
| Atomicity | Every statement in the transaction is kept, or none is. |
| Consistency | Constraints such as the `CHECK` still hold after each commit. |
| Isolation | Other sessions do not see your changes until you commit. PostgreSQL's default, Read Committed, shows each statement only data committed before it began. |
| Durability | Once `commit()` returns, the change survives a crash. |

```
conn.setAutoCommit(false);
try (...) {
    first.executeUpdate();
    second.executeUpdate();
    conn.commit();
} catch (SQLException e) {
    conn.rollback();
    throw e;
}
```

Turn auto-commit off before the first statement. Commit only after the last one succeeds. If any statement throws, `rollback()` undoes everything since the transaction began, and rethrowing tells the caller the change failed.

| Call | What it does |
| --- | --- |
| `setAutoCommit(true)` during a transaction | Commits it at once. Restore auto-commit only after `commit()` or `rollback()`, for example in a `finally`. |
| `commit()` or `rollback()` in auto-commit mode | Throws an `SQLException`: there is no transaction to end. |
| A `catch` on the statements' `try` | Runs after the statements close. That is fine: `conn` is still open, so it can still roll back. |

Enrolling a student is two changes. `ADD` is `INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)`, and `TAKE` is `UPDATE courses SET seats_left = seats_left - 1 WHERE course_id = ?`. The `courses` table has `CHECK (seats_left >= 0)`. Course 101 has 3 seats left; course 104 has none.

| Call | What it should leave committed |
| --- | --- |
| `enroll(conn, 5, 101)` | One new enrollment, and `seats_left` 3 → 2 |
| `enroll(conn, 5, 104)` | Nothing: no enrollment, no seat taken, and the exception reaches the caller |

## Recap

- Auto-commit saves each statement on its own; a transaction keeps all of its statements or none.
- `setAutoCommit(false)` first, `commit()` after the last statement, `rollback()` in the `catch`, then rethrow.
- Other sessions see the old values until you commit, and see the new values after.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The two prediction choices above the scenario buttons.

Next step: Another session sees only committed data.

Another hint Hint 2 of 2 for Activity 2

Where to act: The rollback scenario.

Next step: Compare the committed balances before and after it runs.

Where to act: The empty line under the first TODO.

Next step: The reading's first step, called on `conn`.

Another hint Hint 2 of 2 for Activity 3

Where to act: The closing brace under the last TODO.

Next step: Extend that brace into a `catch` for `SQLException`. Roll back first, then rethrow.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Where to act: The empty line under the first TODO.

Next step: The change that stops each statement committing on its own.

Another hint Hint 2 of 2 for Activity 4

Where to act: The last two TODOs.

Next step: The commit goes after the second `executeUpdate`; the closing brace becomes a `catch` that rolls back, then rethrows.

- This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.
- Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Transaction calls from this topic, with generic examples Command or syntaxWhat it doesExample `conn.setAutoCommit(`on`)``false` starts grouping statements into one transaction; `true` commits any open one and returns to one commit per statement`conn.setAutoCommit(false);` `conn.commit()`Saves every change since the transaction began, togetherAfter the last `ps2.executeUpdate();` `conn.rollback()`Undoes every change not yet committedInside a `catch` `catch (SQLException e)` … `throw e;`Lets the caller know the change failed, after cleaning up`throw new IllegalStateException("save failed", e);` The question each ACID letter answers LetterQuestion it answers ADid all of it happen, or none of it? CDo the constraints still hold? IWhat can other sessions see before I commit? DIs a committed change still there after a crash?

## Sources

Checked against these live official sources on 2026-11-09 for PostgreSQL 18 and Java SE 25. This page never runs Java, JDBC or a database: the timeline and the editors are simulated, and the editors read your method's text rather than compiling it.

- PostgreSQL: Transactions (tutorial)
- PostgreSQL: Transaction Isolation (Read Committed is the default)
- The Java Tutorials: Using Transactions
- Java SE 25 API: Connection (setAutoCommit, commit, rollback)

## Static interaction alternatives

### predict

Question: the table is accounts(id, owner, balance) with CHECK (balance >= 0). A has 100 and B has 20. With JDBC's default settings, the code adds 150 to B, then takes 150 from A, which breaks the CHECK. What do the balances end as? Options: A 100 and B 20, because the error undoes both statements; A -50 and B 170, because both statements run; A 100 and B 170, because the first statement was already saved; A -50 and B 20, because only the debit runs. Answer: A 100 and B 170. With auto-commit on, the credit committed on its own; the debit failed and changed nothing.

### explore

Timeline: four scenarios from A 100, B 20. Auto-commit, move 150: B +150 commits at once, A -150 fails the CHECK, so A 100, B 170: half a transfer, atomicity missing. Transaction, move 150, then rollback: B +150 not committed, A -150 fails, rollback undoes the credit, so A 100, B 20: atomicity. Transaction, move 50, session 2 reads before commit: session 2 sees A 100, B 20, the old committed values: isolation. Transaction, move 50, commit, session 2 reads: session 2 now sees A 50, B 70. Before each session 2 scenario, predict whether session 2 reads the old committed balances or the new ones; the goal is met only when the prediction matches.

### explore

Typed editor activity. TransferService.java holds transfer(conn, from, to, amount), which runs a credit and a debit UPDATE under auto-commit. One TODO sits above an empty line before the try, one above an empty line after the second executeUpdate, and one directly above the try's closing brace. Turn auto-commit off before the first update, commit both after the second, and extend the closing brace into a catch for SQLException that rolls back and rethrows. Run simulates moving 150 from A (100) to B (20), where the debit breaks the CHECK, then moving 50, where both succeed.

### explore

Typed final activity. EnrollmentService.java holds enroll(conn, studentId, courseId), which runs ADD then TAKE under auto-commit. One TODO sits above an empty line before the try, one above an empty line after the second executeUpdate, and one directly above the try's closing brace. Turn auto-commit off before the first change, commit both after the second, and extend the closing brace into a catch for SQLException that rolls back and rethrows. Run simulates enroll(conn, 5, 104), where TAKE breaks the CHECK on a full course, then enroll(conn, 5, 101), where both changes succeed.
