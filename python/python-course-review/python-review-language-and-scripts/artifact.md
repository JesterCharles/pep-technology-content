# Review scenarios: Python values, functions and scripts

## Objectives

- Predict the output of code that slices a list, builds a list with a comprehension and floor division, tests a zero count in a condition and looks up a missing dict key with get
- Predict what each parameter of a function with a default, \*args and \*\*kwargs receives when a call unpacks a list and a dict, given that type hints are not enforced at run time
- Predict the exit status of a script whose main(argv) catches a specific exception, and the pytest result of a parametrized pytest.raises test that imports the same file

## Teaching

A teammate's stock report script runs on Python 3.

```
prices = [12, 5, 30, 8, 25]
last_three = prices[-3:]
halves = [p // 2 for p in last_three if p > 10]
stock = {"pen": 3, "ink": 0}
print(last_three[::-1], halves)
if stock["ink"]:
    print("ink in stock", stock.get("pad"))
else:
    print("ink sold out", stock.get("pad"))
```

Revisit: Python syntax for Java developers; Lists, dicts, sets and tuples; Slicing and comprehensions.

The shop's label helper takes an item, an optional quantity, any number of extra notes and any keyword options. A teammate calls it twice, the first time by unpacking a list and a dict into the call.

```
def line(item: str, qty: int = 1,
         *notes, **extra):
    print(item, qty * 2, notes, extra)


args = ["ink", "3"]
opts = {"gift": True}
line(*args, "fragile", **opts)
line("pen", gift=False)
```

Two reminders: `print` separates its arguments with spaces and shows a tuple, list or dict the way you would type it in code; and `* 2` doubles a number but repeats a string, so `"ab" * 2` is `"abab"`.

Revisit: Functions and arguments.

The order tool is a script with a `main(argv)` function and a test file beside it. Both sit in the project folder, with the project's virtual environment active.

`order.py`

```
import logging
import sys

logger = logging.getLogger(__name__)


def parse_qty(text):
    qty = int(text)
    if qty < 1:
        raise ValueError(
            "quantity must be at least 1")
    return qty


def main(argv):
    if len(argv) < 2:
        print("usage: python order.py QTY",
              file=sys.stderr)
        return 2
    try:
        qty = parse_qty(argv[1])
    except ValueError:
        logger.exception("rejected quantity")
        return 1
    print("ordering", qty)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

`test_order.py`

```
import pytest
from order import parse_qty


@pytest.mark.parametrize(
    "text", ["0", "abc", "-4"])
def test_rejects_bad_quantity(text):
    with pytest.raises(ValueError):
        parse_qty(text)
```

You run these three commands in bash, in that folder:

```
python3 order.py abc
echo $?
python -m pytest -q
```

Revisit: Writing and running script files; Exceptions and logging; Testing with pytest.

## Recap

- Read a slice and a comprehension in order: the positions or the value to keep first, then the filter. Zero, empty collections and `None` are false in a condition.
- `*` and `**` spread a list and a dict into a call; `*args` gathers a tuple and `**kwargs` a dict. Type hints document intent, but Python does not enforce them.
- `main(argv)` returns the exit status, `sys.exit(main(sys.argv))` hands it to the shell, and the `__name__` guard keeps an import from running it.
- Catch the specific exception you expect and log it with `logger.exception`; test each bad input with `parametrize` and `pytest.raises`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The slice that builds `last_three` and the comprehension that builds `halves`.

Next step: Write out `last_three` as a list first, remembering that a negative start counts from the end. Then keep only its values over 10 and apply `//` to each one.

Another hint Hint 2 of 2 for Activity 2

Where to act: The `if` test on `stock["ink"]` and the `stock.get("pad")` call.

Next step: Decide whether the number 0 counts as true or false in a condition. Then decide what `get` gives back for a key the dict does not have when you pass no default.

Where to act: The first call, `line(*args, "fragile", **opts)`.

Next step: Rewrite the call the way Python sees it once `*` and `**` have spread `args` and `opts` into separate arguments, then give each value to a parameter from left to right.

Another hint Hint 2 of 2 for Activity 3

Where to act: The expression `qty * 2` and the parameter `*notes`.

Next step: Check the type of the value `qty` receives in the first call and what `* 2` does to a value of that type. Then recall which collection type `*notes` gathers extra positional arguments into.

Where to act: `main` and the `parse_qty` call inside its `try` block.

Next step: Follow `argv[1]`, which is `"abc"`, into `int()`, decide which exception that raises, then find the `except` clause and the `return` that handle it.

Another hint Hint 2 of 2 for Activity 4

Where to act: The last two lines of `order.py` and the parametrize list in `test_order.py`.

Next step: Decide what `__name__` is when pytest imports `order` instead of running it. Then take each of the three strings through `parse_qty` and ask whether it ends in `ValueError`.

Quick reference Close Cheat sheet Python syntax from these scenarios, with generic examples Command or syntaxWhat it doesExample xs`[`start`:`stop`:`step`]`A slice: start included, stop excluded, negatives count from the end`tail = names[-2:]` `[`value `for` x `in` xs `if` cond`]`A comprehension: the value, the for part, an optional filter`big = [n * 2 for n in nums if n > 3]` a `//` b and a `/` bFloor division and true division`pages = total // per_page` d`.get(`k`,`default`)`Reads a key; `d[k]` raises `KeyError` instead`n = hits.get(url, 0)` `def f(a, b=1, *args, **kwargs)`A default, extra positionals, extra keyword options`def log(msg, level=1, *tags, **opts):` `f(*`xs`, **`opts`)`Spreads a list and a dict into a call`log(*parts, **flags)` `sys.exit(main(sys.argv))`Hands `main`'s return value to the shell as the exit status`if __name__ == "__main__":` `pytest.raises(`Error`)`Passes only when the block raises that error`with pytest.raises(KeyError):`

## Sources

Checked against these live official documentation pages on 2026-11-19. Python behaviour is from Python 3.14.

- Python tutorial: An informal introduction
- Python tutorial: Data structures
- Python: Built-in types
- Python reference: Function definitions
- Python tutorial: More control flow tools
- Python: typing
- Python: __main__
- Python tutorial: Errors and exceptions
- Python: logging
- pytest: Assertions about expected exceptions
- pytest: How to parametrize

## Static interaction alternatives

### predict

Question: with x = [1, 2, 3] and y = x, what does y.append(4) then print(x) show? Options: [1, 2, 3]; [1, 2, 3, 4]; [4]; an error. Answer: [1, 2, 3, 4]. y = x makes two names for one list, so appending through y shows in x.

### mcq

Question: what does the script print? Options: A [25, 8, 30] [15.0, 12.5] then ink sold out None; B [25, 8, 30] [15, 12] then ink sold out None; C [25, 8, 30] [15, 12] then ink in stock None; D the first line then KeyError: 'pad'. Answer: B. prices[-3:] is [30, 8, 25] and [::-1] reverses it; the comprehension keeps 30 and 25 and floors their halves to 15 and 12; 0 is false so the else branch runs; get returns None for a missing key.

### mcq

Question: what do the two calls print? Options: A ink 6 ('fragile',) {'gift': True} then pen 2 () {'gift': False}; B the first call raises TypeError; C ink 33 ('fragile',) {'gift': True} then pen 2 () {'gift': False}; D ink 33 ['fragile'] {'gift': True} then pen 2 [] {'gift': False}. Answer: C. *args spreads "ink" and "3" into item and qty, "fragile" lands in notes as a tuple, **opts passes gift=True into extra; type hints are not enforced, so "3" * 2 is "33"; the second call uses the default qty=1.

### mcq

Question: what does echo $? print, and what does pytest report? Options: A 1 and 3 passed; B 2 and 3 passed; C 1 and 3 failed because main catches every ValueError; D 1, and pytest stops because importing order runs main. Answer: A. int("abc") raises ValueError; main catches it, logs it and returns 1, which sys.exit hands to the shell. Importing order runs no main, because __name__ is "order" there. "0" and "-4" fail the range check and "abc" fails int(), so all three raise ValueError and pass.
