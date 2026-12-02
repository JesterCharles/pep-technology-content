# Mutability and aliasing

## Objectives

- Predict when two names refer to the same object after assignment, list append and passing a list to a function, and confirm it with is
- Classify list, dict and set as mutable and int, str and tuple as immutable by predicting whether an operation changes the original object
- Fix an aliasing bug by copying (slice, list(), dict.copy() or copy.deepcopy), and explain why a mutable default argument leaks state between calls, and fix it

## Teaching

A Python variable is a name that points at an object, much like a Java reference.

| Write | What happens | Then |
| --- | --- | --- |
| `b = a` | `b` becomes a second name for `a`'s list; nothing is copied | A change through `b` shows in `a` |
| `fresh = list(a)` | A new list with the same items | Appending to `fresh` leaves `a` alone |
| `x is y` | `True` only when both names point at one object | `==` compares values instead |

Passing a list to a function works the same way: the parameter is another name for the caller's list, so `items.append(0)` inside the function changes it.

Whether an operation changes the original depends on the type of the object it works on.

| Type | Changes in place? | Example |
| --- | --- | --- |
| list, dict, set | Yes: methods and item assignment change the object, so every name for it sees the change | `items.sort()` |
| int, float, str, tuple | Never: operations build a new object | `title.lower()` returns a new string |

`x += 1` on an int moves only the name on the left to a new object; other names keep the old one.

To change a list without touching the caller's, copy it first.

| Write | Gives |
| --- | --- |
| `b = a` | No copy: one object with two names |
| `a[:]`, `list(a)`, `d.copy()` | A shallow copy: a new outer object, with nested items still shared |
| `copy.deepcopy(a)` | A deep copy: nested objects are copied too |

A default value is created once, when `def` runs, so a mutable default is shared by every call that leaves it out:

```
def add_item(item, cart=[]):
    cart.append(item)
    return cart
```

## Model

Names and the lists they point at, redrawn after each statement; results match real Python 3

Names and the objects they point toNames and objects now: a points at list #1 [1, 2]. list #1 [1, 2] a

a points at list #1 [1, 2].

```
def add_zero(items):
    items.append(0)
```

## Recap

- Assignment and argument passing never copy; they add another name for the same object.
- `is` asks “same object?”; `==` asks “equal values?”.
- list, dict and set change in place; int, str and tuple never do.
- Copy with `[:]`, `list()`, `dict.copy()` or `copy.deepcopy()`; a mutable default is created once and shared by every call.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The statement buttons.

Next step: Each item needs its own pair of statements: give `a`'s list a second name before changing it through that name, and make both a second name and a copy before comparing them with `is`.

Quick reference Close Cheat sheet Python names, identity and copying from this topic, with generic examples Command or syntaxWhat it doesExample name `=` otherA second name for the same object; nothing is copied`alias = cart` x `is` ySame object? (`==` compares values)`same = a is b` `list(`old`)`, old`[:]`A shallow copy of a list`snapshot = list(cart)` d`.copy()`A shallow copy of a dict`prefs = defaults.copy()` `copy.deepcopy(`obj`)`Copies nested objects too (`import copy`)`grid2 = copy.deepcopy(grid)` lst`.sort()`, `sorted(`lst`)`Sorts in place, or returns a new sorted list`ranked = sorted(times)`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-13. Every result shown was produced by running the exact statements in CPython 3.14.

- Language reference: Data model (objects, identity, mutability)
- Programming FAQ: shared default values and changing lists through other names
- Python tutorial: Default argument values are evaluated only once
- copy: Shallow and deep copy operations

## Static interaction alternatives

### predict

Question: in Java, two variables can refer to one ArrayList. After a = [1, 2]; b = a; b.append(3); print(a), what does print(a) show? Options: [1, 2]; [1, 2, 3]; [3]; an error. Answer: [1, 2, 3]. b = a makes b a second name for the same list, so appending through b changes the one list that a also refers to. Assignment never copies.

### explore

Names activity starting from a = [1, 2], with real Python 3 results. b = a points b at the same list. b.append(3) then makes a show [1, 2, 3]. fresh = list(a) builds a new list with the same items; fresh.append(4) changes only fresh. add_zero(a), where add_zero appends 0 to its parameter, changes a itself to end in 0, because the parameter is another name for the same list. print(a is b, a is fresh) prints True False after b = a and fresh = list(a): b shares a's list, fresh is a separate copy even though its items started equal.

### drag

Sorting activity, real Python 3 behaviour. nums.append(4) on a list: changes the original. name.upper() on a str: makes a new string; name is unchanged. point + (3,) on a tuple: makes a new tuple. prices["pen"] = 3 on a dict: changes the original. count += 1 on an int: makes a new int and moves count to it. tags.add("py") on a set: changes the original. sorted(nums) on a list: makes a new sorted list and leaves nums unchanged (nums.sort() would change it).

### mcq

Question: def add_tag(tag, tags=[]): tags.append(tag); return tags keeps tags between calls. Which fix gives each call that omits tags its own new list? Options: tags=list(); tags=None, then if tags is None: tags = []; keep tags=[] and call tags.clear() at the end; keep tags=[] and return tags.copy(). Answer: tags=None, then a new list inside the call.

### mcq

Retry question: def remember(key, seen={}): seen[key] = True; return seen keeps keys between calls. Which fix gives each call that omits seen its own new dict? Options: seen=dict(); keep seen={} and call seen.clear() first; seen=None, then if seen is None: seen = {}; keep seen={} and return dict(seen). Answer: seen=None, then a new dict inside the call.
