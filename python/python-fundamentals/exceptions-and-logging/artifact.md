# Exceptions and logging

## Objectives

- Handle an expected error with try, except, else and finally, catching a specific exception instead of using a bare except
- Raise an exception with a clear message, including a custom exception class, and explain how Python exceptions differ from Java's checked exceptions
- Use the logging module instead of print: get a module logger, choose a level and log a caught exception with its traceback

## Teaching

Put the risky call in `try`, and catch only the exception you expect.

| Block | Runs when |
| --- | --- |
| `try:` | Always, first |
| `except ValueError:` | `try` raised that type, or a subclass of it |
| `else:` | `try` raised nothing |
| `finally:` | Every time, even while an error escapes |

A bare `except:` also swallows unrelated bugs, and even Ctrl+C (`KeyboardInterrupt`). An exception that no `except` matches keeps travelling up to the caller, after `finally` has run.

Keep `print` for a script's normal output. For events, use `logging`: each module gets `logger = logging.getLogger(__name__)`, and every message carries a level.

| Level | Use for |
| --- | --- |
| `debug` | Detail for diagnosing a problem |
| `info` | Normal milestones |
| `warning` | Something unexpected, but the program still works |
| `error` | An operation failed |
| `critical` | The program may not be able to continue |

The program's entry point sets the threshold once, for example `logging.basicConfig(level=logging.INFO)`; messages below it are dropped. The default threshold is WARNING.

Inside an `except` block, `logger.exception("...")` logs at ERROR level and adds the traceback.

`raise ValueError("quantity must be positive")` stops the function and hands the error to the caller; always give a clear message.

For a domain error, define a class: `class EmptyCart(Exception): pass`, then `raise EmptyCart("add an item first")`. Callers can catch it by name with `except EmptyCart:`.

Python has no checked exceptions: there is no `throws` clause, and nothing forces a caller to catch. An uncaught exception stops the program with a traceback, so document what a function raises.

An order system can't fix a stock shortage where it happens, but the handler can record it. Keep only the risky step in `try`: code in `else` runs only on success, so its own errors are not caught by the wrong handler, and `finally` holds work that must always happen. Inside a handler, a log call that includes the traceback shows a teammate where the error started.

Here the raise and its handler share one function so you can see every block; in real code the raise usually sits in a helper and the handler in its caller.

## Model

Highlighted lines ran on the last call. Examples use Python 3.10 or later.

```
def parse_qty(text):
    try:
        qty = int(text)
    except ValueError:
        print("not a number")
        return None
    else:
        print("parsed")
        return qty
    finally:
        print("done")
```

The two files; the threshold is set by `basicConfig` in `app.py`

inventory.py

```
import logging
logger = logging.getLogger(__name__)
def parse_qty(text):
    try:
        return int(text)
    except ValueError:
        logger.exception("could not parse %r", text)
        return None
```

app.py

```
import logging
import inventory

logging.basicConfig(level=logging.INFO)
inventory.logger.debug("starting")
inventory.logger.info("loading stock")
inventory.logger.warning("low stock: pen")
inventory.parse_qty("abc")
```

## Recap

- `try` / `except SpecificError` / `else` / `finally`; avoid bare `except:`.
- `raise` an exception with a clear message; subclass `Exception` for your own.
- No checked exceptions: nothing forces a caller to catch.
- `logger = logging.getLogger(__name__)`; set the level once; `logger.exception()` inside `except` adds the traceback.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The text = choice.

Next step: Each item needs a different input: one that converts, one that is text but not a number, and one that is not text at all.

- Checks only the marked parts of this starter; it is not a full Python interpreter.
- A missing required pattern shows as Still needed; it is not a claim that other Python is invalid.
- Run reads your file's structure only; it never runs your code.

Quick reference Close Cheat sheet Python exception and logging syntax from this topic, with generic examples Command or syntaxWhat it doesExample `except` Type `as` e`:`Catches one type and keeps the exception object`except KeyError as e:` `else:`, `finally:`Runs when no error was raised, or always`finally:` `f.close()` `raise` Type`("why")`Raises an exception with a message`raise ValueError("empty name")` `class` Name`(Exception): pass`Defines a custom exception`class EmptyCart(Exception): pass` `logging.basicConfig(level=`…`)`Sets the threshold once, at the entry point`logging.basicConfig(level=logging.INFO)` `logging.getLogger(__name__)`One logger per module`log = logging.getLogger(__name__)` logger`.exception("msg")`Logs at ERROR plus the traceback, inside `except``log.exception("sync failed")`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-13. Every output shown was produced by running the exact code in CPython 3.14; traceback layout differs slightly between versions.

- Python tutorial: Errors and exceptions
- Built-in exceptions
- Logging HOWTO
- logging: Logging facility for Python

## Static interaction alternatives

### predict

Question: Java's Integer.parseInt("abc") throws NumberFormatException. What happens when qty = int("abc"); print(qty) runs? Options: it prints 0; ValueError: invalid literal for int() with base 10: 'abc'; NumberFormatException; it prints None. Answer: ValueError. int() raises ValueError when the text is not a whole number; nothing is printed because the program stops at that line unless the error is caught. NumberFormatException is the Java name; Python never substitutes 0 or None.

### explore

Flow activity for parse_qty(text), whose try block runs qty = int(text), except ValueError prints not a number and returns None, else prints parsed and returns qty, and finally prints done. Real Python 3 runs: parse_qty("5") prints parsed then done and returns 5 (try, else, finally). parse_qty("abc") prints not a number then done and returns None (try, except ValueError, finally). parse_qty(None) prints done, then the TypeError int() argument must be a string, a bytes-like object or a real number, not 'NoneType' escapes to the caller, because except ValueError does not match a TypeError; finally still ran.

### explore

Logging activity. app.py calls logging.basicConfig(level=...), then inventory.logger.debug("starting"), .info("loading stock"), .warning("low stock: pen") and inventory.parse_qty("abc"), which catches the ValueError and calls logger.exception. Real Python 3 output at level INFO: INFO:inventory:loading stock, WARNING:inventory:low stock: pen, ERROR:inventory:could not parse 'abc', followed by the traceback ending ValueError: invalid literal for int() with base 10: 'abc'. At WARNING the INFO line is dropped too. At DEBUG the first line DEBUG:inventory:starting also appears. The default format is LEVEL:logger name:message, and the logger name is the module name, inventory.

### mcq

Question: translate Java void reserve(int n) throws OutOfStockException, which throws when stock is short. Options: def reserve(n) throws OutOfStock:; class OutOfStock(Exception): pass, then raise OutOfStock("only 2 left") inside reserve; raise "only 2 left"; return OutOfStock("only 2 left"). Answer: the custom exception class, raised with a message.

### mcq

Retry question: which statement about Python exceptions is true? Options: every caller must catch OutOfStock or the module will not load; a caller may leave OutOfStock uncaught, and it then travels up and stops the program with a traceback; custom exceptions must be declared in a throws clause; raise only works with built-in exception classes. Answer: a caller may leave it uncaught; it travels up and stops the program with a traceback.

### explore

Coding activity: complete inventory.py. Keep the supplied logging import, module logger, OutOfStock class and reserve function. Replace the first placeholder so a short stock raises OutOfStock with a message; the second with a handler for OutOfStock that logs the error with its traceback; the third with a branch that logs at INFO when try raised nothing and a branch that always logs at DEBUG. Run checks only the structure of these parts; it never runs the code.
