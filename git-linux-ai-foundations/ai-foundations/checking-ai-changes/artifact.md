# Checking AI-made changes before merging

## Objectives

- Match each claim in an assistant's summary to the diff line that supports or contradicts it
- Run acceptance-criteria checks that turn a proposal into a verified or rejected result (simulated)
- Decide approve or request changes, citing specific evidence

## Teaching

Read the summary one sentence at a time: each sentence is a claim. For each claim, find the diff line that bears on it, and read removed lines as closely as added ones. In a settings change:

| What the line does | Claim | Line in the diff |
| --- | --- | --- |
| Supports it | “Raises the upload limit to 10 MB” | `+MAX_UPLOAD_MB = 10` |
| Contradicts it | “Keeps the 30-second timeout” | `+TIMEOUT_S = 60` |
| Weakens it | “All tests pass” | `-def test_timeout():`, a deleted test that can no longer fail |
| No line shows it | “Faster for every user” | None: only a measurement could |

Ana's team runs an online shop. Its story: orders of 50.00 or more ship free, and smaller orders pay a 4.99 flat rate. An assistant changed the code and summed up: “Orders of exactly 50.00 now ship free. Runs faster than before. Orders under 50.00 still pay 4.99. Every test still passes.”

In Python, a test is a function named `test_…` that calls the code with a known input; its `assert` line states the result it expects.

Its change, as `git diff` shows it:

```
diff --git a/shipping.py b/shipping.py
index f9e9019..b6ad002 100644
--- a/shipping.py
+++ b/shipping.py
@@ -2,6 +2,6 @@ FLAT_RATE = 4.99
 
 
 def shipping(total):
-    if total > 50:
+    if total >= 50:
         return 0.0
-    return FLAT_RATE
+    return 5.99
diff --git a/tests/test_shipping.py b/tests/test_shipping.py
index 8eb2873..ec9e1ed 100644
--- a/tests/test_shipping.py
+++ b/tests/test_shipping.py
@@ -7,7 +7,3 @@ def test_ac1_free_at_50():
 
 def test_ac2_rate_under_50():
     assert shipping(49.99) == 4.99
-
-
-def test_zero_total():
-    assert shipping(0) == FLAT_RATE
```

A matching line makes a claim supported, not verified. The story's acceptance criteria are its yes-or-no checks, and on Ana's team each one is a test. Running them turns the change into a result: verified when every output matches what the criterion expects, rejected when any does not.

| Criterion | Given … then … | Test in `tests/test_shipping.py` |
| --- | --- | --- |
| AC1 (acceptance criterion 1) | Given a 50.00 order, shipping is 0.00 | `test_ac1_free_at_50` |
| AC2 | Given a 49.99 order, shipping is 4.99 | `test_ac2_rate_under_50` |

pytest, a widely used test runner for Python, runs those tests and reports each one as passed or failed.

| Command | Runs |
| --- | --- |
| `python -m pytest` | Every test in the project |
| `python -m pytest` file | The tests in that file |
| `python -m pytest` file`::`test | One named test |

`-q` keeps the output short. Each passing test prints `.` and each failing one `F`, with its details after.

Running one cart test:

```
$ python -m pytest -q tests/test_cart.py::test_total_adds_items
.                                            [100%]
1 passed in 0.01s
```

A review decision is Approve or Request changes, and it names its evidence: the failed check, the line behind it and what to change. Who wrote the change does not decide it; the evidence does. Where you click is in the earlier topic Pull requests and review comments.

A review of the shipping change you just checked, with Request changes as its decision and this comment:

```
AC2 fails: shipping(49.99) returns 5.99, expected 4.99.
Cause: the added return 5.99 replaced return FLAT_RATE.
Please restore it, and the deleted test_zero_total.
```

A second change arrived. Story: gift wrap costs 3.00, and only when the shopper chooses it (AC1: chosen, 3.00; AC2: not chosen, 0.00). The summary: “Simplifies the gift-wrap fee. Orders without gift wrap still pay nothing.”

```
diff --git a/gift_wrap.py b/gift_wrap.py
index 9afe668..10f2f63 100644
--- a/gift_wrap.py
+++ b/gift_wrap.py
@@ -1,2 +1,2 @@
 def gift_wrap_fee(chosen):
-    return 3.00 if chosen else 0.00
+    return 3.00
```

Ana's run of the two checks (`…` marks lines left out):

```
$ python -m pytest -q tests/test_gift_wrap.py
.F                                           [100%]
…
>       assert gift_wrap_fee(False) == 0.0
E       assert 3.0 == 0.0
E        +  where 3.0 = gift_wrap_fee(False)
…
FAILED tests/test_gift_wrap.py::test_ac2_no_fee
1 failed, 1 passed in 0.02s
```

## Recap

- Treat an assistant's summary as claims, and match each to the diff line that supports, contradicts or weakens it, removed lines included.
- Run the acceptance checks: output that matches verifies a claim, and any failed check rejects the change.
- Approve or request changes by citing the failed check and the line behind it, whoever wrote the change.

## Cheat sheet

For each claim, find the line that changes what the claim is about: the free-shipping rule, the price or the tests. Then ask whether that line makes the claim true, false or less certain. Some claims are about things a diff cannot show.

Each check is one test, and the table gives its file and name. If pytest says it found nothing, compare your path and test name with the table letter by letter.

Start from the run: which test failed, and what did it expect and get? Then find the line in the diff that explains that value, and quote it or say what it changed.

Quick reference Close Cheat sheet Commands and review terms from this topic, with generic examples Command or syntaxWhat it doesExample `git diff`Shows changed lines: `-` taken out, `+` put in`git diff app.py` `python -m pytest`Runs every test in the project`python -m pytest -q` `python -m pytest` fileRuns the tests in one file`python -m pytest tests/test_login.py` file`::`testNames one test to run`python -m pytest tests/test_login.py::test_bad_password` Supports, contradicts, weakensHow a diff line bears on a claim`+RETRIES = 1` contradicts “keeps three retries” Approve or Request changesA review decision, with the failed check, the line and the fix“Request changes: `test_bad_password` fails; `+return True` skips the check.” pytest's exact output depends on its version, your terminal's width and options such as `-q`. GitHub calls the two decisions Approve and Request changes, and also offers Comment, which gives feedback without a decision; other hosting sites use similar names.

## Sources

Partly checked against these live sources on 2026-12-02.

- pytest documentation: how to invoke pytest (python -m pytest, node IDs, -k)
- pytest documentation: managing pytest's output (-q, -v, --tb, short test summary)
- Git documentation: git-diff
- GitHub Docs: reviewing proposed changes in a pull request
- GitHub Docs: best practices for using GitHub Copilot (check Copilot's work)

Terminal output follows pytest 9.2 on Python 3.12. Not confirmed by these sources: the supports, contradicts and weakens labels, which are this topic's teaching model rather than a standard, and that assistants sometimes change more than their summary says, which is this course's framing.

## Static interaction alternatives

### predict

Question: an assistant's summary says “Fixes a typo in the help text. Nothing else changes.” Its diff removes the line Contcat us at help@example.test, adds Contact us at help@example.test, and removes the line Refunds take 5 working days. Does the diff back up the summary? Options: yes, the typo is fixed; only running the tests can tell; no, it also deletes a line; yes, the assistant knows what it changed. Answer: no, it also deletes a line. The removed refunds line contradicts “nothing else changes”.

### drag

Matching activity: four claims go to a diff line or to none. Orders of exactly 50.00 now ship free: supported by the added if total >= 50:. Runs faster than before: no line shows it. Orders under 50.00 still pay 4.99: contradicted by the added return 5.99, which replaced return FLAT_RATE. Every test still passes: false and weakened, because the added return 5.99 makes the kept test_ac2_rate_under_50 fail (that lane is accepted too) and the removed def test_zero_total(): can no longer fail.

### terminal

Terminal activity: run the two acceptance tests, for example python -m pytest tests/test_shipping.py::test_ac1_free_at_50 and python -m pytest tests/test_shipping.py::test_ac2_rate_under_50, or the whole file, or python -m pytest. AC1 passes: a 50.00 order ships free. AC2 fails: shipping(49.99) returns 5.99 where 4.99 is expected, so the change is rejected. git diff shows the change but runs nothing.

### terminal

Review activity: choose a decision, Approve or Request changes, and write a review comment of at least 40 characters, not counting spaces, on the gift-wrap change; Check then shows a model answer to compare with. The model answer chooses Request changes, names the failed check (AC2, test_ac2_no_fee: gift_wrap_fee(False) returns 3.0 where 0.0 is expected) and points to the added line return 3.00, which dropped the if chosen else 0.00 part, so every order pays for gift wrap.
