# Testing with pytest

## Objectives

- Write test functions with plain assert statements in a test\_\*.py file and run them with python -m pytest
- Read a pytest failure report to locate the failing assertion and the values it compared
- Use pytest.raises, a fixture and @pytest.mark.parametrize to test error cases and several inputs without repeating code

## Teaching

One command finds and runs every test; options shorten the report or pick one test.

| Command | What it does |
| --- | --- |
| `python -m pytest` | Collects `test_*.py` files and their `test*` functions, then runs them; it prints `.` for a pass and `F` for a fail |
| `-q` | A shorter report Example: `python -m pytest -q` |
| file`::`test | Runs one test by its node id Example: `python -m pytest test_api.py::test_login` |

The exit status is 0 when no test failed, and 1 when any did.

Read a failure from the top: each part of the report answers one question.

| Report part | What it tells you |
| --- | --- |
| The underlined name | Which test failed |
| The line marked `>` | The `assert` that failed |
| The `E` lines | The values pytest compared and, after `where`, which call produced them |
| file`:`line | Where to look, such as `test_seats.py:9` |

Sam is extending `test_seats.py` with an error case, shared setup and many inputs, and `test_some_taken` needs a check for a room with nothing taken. The code under test, `seats.py`:

```
def seats_left(capacity, taken):
    if taken < 0:
        raise ValueError(
            "taken must not be negative")
    return capacity - taken
```

| Tool | Use it for |
| --- | --- |
| `assert got == want` | A check; a failure shows both values Example: `assert len(items) == 3` |
| `with pytest.raises(`Error`):` | Passes only if the block raises that error Example: `with pytest.raises(KeyError):` |
| `@pytest.fixture` | Setup written once; a test receives it by naming it as a parameter Example: `def test_count(inbox):` |
| `@pytest.mark.parametrize("a, b", cases)` | Runs the test once per tuple; the test takes `a` and `b` Example: `("word, size", [("hi", 2)])` |

## Model

`test_seats.py` in Sam's project, `/home/sam/shop`

```
from seats import seats_left


def test_some_taken():
    assert seats_left(10, 3) == 7


def test_overbooked():
    assert seats_left(10, 12) == 0
```

## Recap

- Tests are `test_*` functions in `test_*.py` files, checked with a plain `assert`.
- Run them with `python -m pytest`: `-q` for less output, a node id for one test; status 0 means no test failed.
- In a failure, find the name, the `>` line and the `E` values.
- `pytest.raises` for errors, fixtures for shared setup, parametrize for many inputs.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `with ___:` line in `test_bad_input`.

Next step: `seats.py` shows which error a negative count raises; name it inside the pytest helper that expects an error.

Another hint Hint 2 of 2 for Activity 4

Where to act: The placeholder above `test_left`.

Next step: A test that needs several inputs takes them as parameters, so a decorator above it lists the parameter names and one tuple per case.

- Checks only the marked parts of this starter; it is not a full Python interpreter, and it never runs your tests.
- A missing required part shows as Still needed; it is not a claim that other Python is invalid.
- It reads indentation in steps of four spaces, the names string and the list of cases.

Quick reference Close Cheat sheet pytest commands and syntax from this topic, with generic examples Command or syntaxWhat it doesExample `python -m pytest`Runs every collected test`python -m pytest -q` file`::`testRuns one test`python -m pytest test_api.py::test_login` `assert got == want`A check with both values shown on failure`assert len(items) == 3` `with pytest.raises(`Error`):`Expects that error`with pytest.raises(KeyError):` `@pytest.fixture`Shared setup, requested by parameter name`def test_count(inbox):` `@pytest.mark.parametrize("a, b", cases)`One run per tuple`("word, size", [("hi", 2)])`

## Sources

Checked against these live official pytest pages on 2026-10-13. Every report shown is real output of pytest 9.1.1 on CPython 3.14 for these exact files (the platform line and timings will differ on your machine).

- pytest: Get started
- pytest: How to write and report assertions in tests
- pytest: How to invoke pytest
- pytest: How to use fixtures
- pytest: How to parametrize fixtures and test functions
- pytest documentation home

## Static interaction alternatives

### predict

Question: test_seats.py imports seats_left and holds one function, test_some_taken(), whose body is assert seats_left(10, 3) == 7. What does python -m pytest do? Options: finds the test and reports 1 passed; nothing runs because tests must be inside a class; an error because assert needs assertEquals; skipped because it needs @Test. Answer: 1 passed. pytest collects test_* functions from test_*.py files, with no class or annotation needed, and a plain assert is the check.

### terminal

Terminal activity in /home/sam/shop with the venv active, seats.py and test_seats.py, with real pytest 9.1.1 output. python -m pytest prints a session header, collected 2 items, test_seats.py .F, then a FAILURES section for test_overbooked showing > assert seats_left(10, 12) == 0, E assert -2 == 0 and E + where -2 = seats_left(10, 12), and ends with 1 failed, 1 passed; echo $? then prints 1. python -m pytest -q prints .F, the same failure details and the counts, without the header. python -m pytest test_seats.py::test_some_taken runs only that test: 1 passed, exit status 0.

### explore

Report-reading activity on real pytest 9.1.1 output. The report's lines: a FAILURES separator; the underlined name test_overbooked, which names the failing test; def test_overbooked():; > assert seats_left(10, 12) == 0, the line marked > that failed; E assert -2 == 0, the values compared (actual -2, expected 0); E + where -2 = seats_left(10, 12), which call produced -2; test_seats.py:9: AssertionError, the file and line; the short test summary FAILED test_seats.py::test_overbooked - assert -2 == 0; and 1 failed, 1 passed in 0.01s.

### explore

Coding activity: complete test_seats.py with a plain assert in test_some_taken, a check that test_bad_input's negative count raises its error, capacity made a fixture, and test_left run once per input case. Run checks only the structure of these parts.
