# Functions and arguments

## Objectives

- Define a function with positional and default parameters and call it with keyword arguments in any order
- Write a function that accepts \*args and \*\*kwargs, and unpack a list or dict into a call with \* and \*\*
- Add type hints to parameters and the return value, and explain that Python does not enforce them at run time

## Teaching

`def` starts a function; no return or parameter types are required.

| Kind | In the `def` | In a call |
| --- | --- | --- |
| Required | `room` | Must be passed: `book("A12")` |
| Default | `nights=1` | Left out, it is `1` |
| Keyword | Any parameter | `book(breakfast=True, room="A12")`, in any order |

In a `def` like `book`'s, required parameters come before the ones with defaults. In a call, put positional arguments before named ones, and never give one parameter two values.

| Where | `*` | `**` |
| --- | --- | --- |
| In a `def` | Collects extra positional arguments into a tuple | Collects extra keyword arguments into a dict |
| In a call | Spreads a list into positional arguments | Spreads a dict into keyword arguments |

Without a star, the whole list arrives as one argument. The names are up to you; `*args` and `**kwargs` are the common ones.

| Hint | Write | Example |
| --- | --- | --- |
| Parameter | `name: type` | `capacity: int` |
| Default | `name: type = value` | `tries: int = 3` |
| Return | `-> type` before the colon | `-> int` |

Unlike Java types, these hints are not checked when the code runs. Python stores them in `__annotations__` and runs the body with whatever arguments arrive. Their value is for readers and for tools such as type checkers and editors, which can flag a mismatch before you run anything.

All of it fits in one signature. Here `*parts` goes after `nights=1`, and `**fields` always comes last; the return hint comes last, before the colon. A generic example:

```
def note(text: str = "", *words, **tags) -> list:
```

A call can spread a list and a dict at once, and a keyword call can name its arguments in any order.

## Model

What the last call bound

```
def book(room, nights=1, breakfast=False):
    return (room, nights, breakfast)
```

- **room**: not bound yet
- **nights**: not bound yet
- **breakfast**: not bound yet

What the last call received

```
def log(*parts, **fields):
    print(parts, fields)

values = [3, 4]
opts = {"sep": "-", "end": "!"}
```

- **parts**: not bound yet
- **fields**: not bound yet

## Recap

- Defaults fill parameters a call leaves out, and keyword arguments match by name in any order, after any positional ones.
- In a `def`, `*args` gathers extras into a tuple and `**kwargs` into a dict; in a call, `*` and `**` spread a list and a dict.
- Type hints document intent; Python does not enforce them at run time.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `def` line.

Next step: The return line names `parts` and `fields`: give each the star that collects its kind, then add a hint after `room`, after `nights` (before its default) and after the `)`.

Another hint Hint 2 of 2 for Activity 5

Where to act: The `result` line.

Next step: Activity 3's last call spread a list and a dict at once; do the same with `values` and `options`.

- Checks only the marked parts of this starter; it is not a full Python interpreter.
- A missing required pattern shows as Still needed; it is not a claim that other Python is invalid.
- While any `___` remains, Problems asks only for the placeholders.
- Run reads your file's structure only; it never runs your code.

Quick reference Close Cheat sheet Python function syntax from this topic, with generic examples Command or syntaxWhat it doesExample `def f(a, b=2):``a` is required, `b` has a default`def ping(host, tries=3):` `f(b=5, a=1)`Keyword arguments, in any order`ping(tries=1, host="db")` `def f(*args):`Collects extra positional arguments as a tuple`def note(*words):` `def f(**kwargs):`Collects extra keyword arguments as a dict`def tag(**labels):` `f(*a_list)`Spreads a list into positional arguments`box = make_box(*size)` `f(**a_dict)`Spreads a dict into keyword arguments`ping(**settings)` `def f(n: int) -> str:`Type hints, not enforced`def label(n: int) -> str:`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-13. Error text shown is from Python 3.14 and can differ slightly in older versions.

- Python tutorial: Defining functions and more on defining functions
- Language reference: Function definitions
- typing: Support for type hints

## Static interaction alternatives

### predict

Question: def greet(name, greeting="Hello") returns greeting + ", " + name + "!". What does print(greet(greeting="Hi", name="Ana")) print? Options: Hi, Ana!; Hello, Ana!; Ana, Hi!; an error because the arguments are in the wrong order. Answer: Hi, Ana!. Keyword arguments are matched by parameter name, so their order in the call does not matter, and the passed greeting replaces the default "Hello".

### explore

Call activity for def book(room, nights=1, breakfast=False): return (room, nights, breakfast). Real Python 3 results: book("A12") gives ('A12', 1, False): defaults fill nights and breakfast. book("A12", 3) gives ('A12', 3, False). book(breakfast=True, nights=2, room="A12") gives ('A12', 2, True): keyword order does not matter. book("A12", breakfast=True) gives ('A12', 1, True). book() raises TypeError: book() missing 1 required positional argument: 'room'. book("A12", 2, nights=3) raises TypeError: book() got multiple values for argument 'nights'. book(room="A12", 2) is rejected before running: SyntaxError: positional argument follows keyword argument.

### explore

Call activity for def log(*parts, **fields): print(parts, fields), with values = [3, 4] and opts = {"sep": "-", "end": "!"}. Real Python 3 output: log(1, 2) prints (1, 2) {}. log(values) prints ([3, 4],) {}: the list arrives as one argument. log(*values) prints (3, 4) {}: the star spreads the list. log(level="info") prints () {'level': 'info'}. log(**opts) prints () {'sep': '-', 'end': '!'}. log(*values, **opts) prints (3, 4) {'sep': '-', 'end': '!'}.

### mcq

Question: def double(x: int) -> int: return x * 2. What does double("ab") return? Options: 'abab'; TypeError: x must be int; 0; SyntaxError when the def runs. Answer: 'abab'. The hint is not enforced, and a string times 2 repeats the string; Python never checks the hint, never converts the argument, and the hint syntax is valid.

### mcq

Second form: which statement about def seats_left(capacity: int, taken: int) -> int: is true? Answer: the hints document intent for readers and tools; Python does not enforce them at run time. Python does not check argument types on each call, does not convert "10" to 10, and -> int does not change what is returned.

### explore

Coding activity: complete functions.py so describe has a type hint on room, on nights before its default and on the return, plus one parameter that collects extra positional arguments and one that collects extra keyword arguments, as the return line names them; then call it so the items of values arrive as positional arguments and the entries of options as keyword arguments, and call it again by keyword with nights named before room. Run checks only the structure of these parts.
