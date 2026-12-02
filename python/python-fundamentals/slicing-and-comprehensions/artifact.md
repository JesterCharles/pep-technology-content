# Slicing and comprehensions

## Objectives

- Predict the result of slices with start, stop, negative indices and a step on lists and strings
- Rewrite a for loop that filters and transforms a list as a list comprehension, and build a dict or set with a comprehension
- Decide between a comprehension and an explicit loop for a given task, rejecting a comprehension used only for its side effects

## Teaching

One slice replaces a hand-written index loop. `s[start:stop:step]` takes items from `start` up to, but not including, `stop`.

| Write | Takes | Example |
| --- | --- | --- |
| `s[start:stop]` | From `start` up to, not including, `stop` | `word[1:3]` is `'yt'` |
| A part left out | From the beginning, or to the end | `word[:3]` is `'pyt'` |
| A negative index | Counts from the end; `-1` is the last item | `word[-2:]` is `'on'` |
| A step | Every step-th item; a negative step walks backwards | `word[1::2]` is `'yhn'` |

Slicing works on strings and lists and gives a value of the same type; a list slice is a new list. Out-of-range bounds do not raise `IndexError`: they just give fewer items.

A loop that only fills a new collection reads better as one expression. Read a comprehension as: the value to keep, then the `for` part, then an optional `if` filter.

| Brackets | Builds | Example |
| --- | --- | --- |
| `[ ]` | A list; duplicates stay | `big = [n * 10 for n in counts if n < 5]` |
| `{ }` | A set; duplicates drop | `rems = {n % 3 for n in counts}` |
| `{ }` with `key: value` | A dict | `squares = {n: n * n for n in counts}` |

A `key: value` inside square brackets is a `SyntaxError`. Your task starts from this loop, which builds `[24, 24, 60]`:

```
prices = [4, 12, 12, 30]
result = []
for p in prices:
    if p > 10:
        result.append(p * 2)
```

Choosing between a comprehension and a loop is a code-review question you will meet weekly. Use a comprehension when the point is the new collection it builds. Use an ordinary `for` loop when the point is an action: printing, writing a file, sending a request.

`shown = [print(n) for n in names]` prints every name, but `shown` is a throw-away list of `None` values and the line hides its intent. A loop says what it does:

```
for name in names:
    print(name)
```

The loop body is indented under the `for` line, four spaces by convention; the body ends at the first line that is not indented.

## Model

Positions of `word`, with the items your last slice took

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| From the end | -6 | -5 | -4 | -3 | -2 | -1 |
| Item | p | y | t | h | o | n |

Taken, in order: nothing yet

## Recap

- Slice with `s[start:stop:step]`: the start is included, the stop excluded, and negatives count from the end.
- Write a comprehension as the value, the `for` part and an optional `if`: square brackets build a list, curly braces a set, or a dict with `key: value`.
- Build collections with comprehensions and do actions with loops.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The start, stop and step choices.

Next step: Change one part per run and leave the others as (none): two of the items depend only on the step, and the third needs a negative start or stop.

Where to act: The first placeholder, after `result =`.

Next step: Name the value the loop appends on each qualifying pass. That expression comes first, right after the opening square bracket.

Another hint Hint 2 of 4 for Activity 3

Where to act: The same placeholder, straight after the collected value.

Next step: Add the `for` part: the same loop variable and collection as the loop's own `for` line, without the colon.

Another hint Hint 3 of 4 for Activity 3

Where to act: The end of that placeholder, before the closing square bracket.

Next step: The loop's `if` line keeps only some prices, so add that same condition after the `for` part, again without a colon.

Another hint Hint 4 of 4 for Activity 3

Where to act: The second placeholder, after `doubled =`.

Next step: Reuse the same three parts inside curly braces. A set keeps each doubled value once; a dict instead maps each kept price to its double, written as key, colon, value before the `for` part.

- Reads only a list comprehension in square brackets, or a set or dict comprehension in curly braces, each with one `for` part over `prices` and at most one `if` comparison, using whole numbers, `+ - * // %` and parentheses.
- Anything else shows as Still needed; it is not a claim that other Python is invalid. Error is used only where Python certainly rejects the code.
- A set's members are shown in ascending order, because a set has no display order to rely on.
- Run is deterministic and bounded: no network, file or arbitrary-code execution.

Where to act: The `recent` and `doubled` lines.

Next step: A negative start counts from the end, and a stop left out runs to the end. Then reuse activity 3's list comprehension, walking `recent` instead of `prices`.

Another hint Hint 2 of 2 for Activity 4

Where to act: The last placeholder.

Next step: Printing is an action, so write a `for` line over `doubled` that ends with a colon, and an indented `print` line under it.

- Reads only this file's shape: the `prices` line, `recent` as one slice of `prices` with whole-number parts, `doubled` as one list comprehension, then one `for` loop whose indented body is `print(…)` lines using the loop name, whole numbers and `+ - * // %`.
- Anything else shows as Still needed; it is not a claim that other Python is invalid. Error is used only where Python certainly rejects the code, such as a missing indent.
- Run is deterministic and bounded: no network, file or arbitrary-code execution.

Quick reference Close Cheat sheet Python slicing, comprehension and loop syntax from this topic, with generic examples Command or syntaxWhat it doesExample s`[`start`:`stop`]`Items from start up to, not including, stop`lines[2:5]` s`[:`n`]`, s`[-`n`:]`The first n items, the last n items`logs[-10:]` s`[::`step`]`Every step-th item; `-1` walks backwards`text[::-1]` name `= [`value `for` x `in` items `if` test`]`Builds a list`sizes = [len(w) for w in words]` name `= {`value `for` … `}`Builds a set; duplicates drop`unique = {w.lower() for w in words}` name `= {`key`:` value `for` … `}`Builds a dict`lengths = {w: len(w) for w in words}` `for` x `in` items`:` plus an indented bodyRuns the body once per item; use it for actions`for user in users:` `notify(user)`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-16. Every slice and comprehension result shown was produced by running the exact expression in CPython 3.14.

- Python tutorial: An informal introduction (indexing and slicing)
- Python tutorial: List comprehensions and dict and set comprehensions
- Language reference: Displays, comprehensions, generator expressions and slicings
- Built-in types: common sequence operations

## Static interaction alternatives

### predict

Question: Java's list.subList(1, 3) takes positions 1 and 2. With nums = [10, 20, 30, 40, 50], what does nums[1:3] give? Options: [20, 30]; [20, 30, 40]; [10, 20, 30]; [20]. Answer: [20, 30]. Indexes start at 0; the start, 1 (the value 20), is included and the stop, 3 (the value 40), is excluded, like subList(1, 3).

### explore

Slice activity with real Python 3 results. word = "python" has positions 0 to 5 (p y t h o n) and -6 to -1 from the end. word[:3] is 'pyt'; word[-3:] is 'hon'; word[1:-1] is 'ytho'; word[::2] is 'pto'; word[1::2] is 'yhn'; word[::-1] is 'nohtyp'. nums = [10, 20, 30, 40, 50]: nums[1:3] is [20, 30]; nums[-2:] is [40, 50]; nums[::2] is [10, 30, 50]; nums[::-1] is [50, 40, 30, 20, 10]. With a negative step, start defaults to the end, so word[:3:-1] is 'no'. An empty result such as word[:-1:-1] is '' and raises no error.

### explore

Typed comprehension activity. comprehensions.py starts with prices = [4, 12, 12, 30] and two placeholders. The loop beside it keeps p * 2 for each price p greater than 10, which gives [24, 24, 60]. Replace the result placeholder with a list comprehension that has the same value, and the doubled placeholder with a set comprehension of the doubled prices over 10, giving {24, 60}, or a dict comprehension mapping each price over 10 to its double, giving {12: 24, 30: 60}. Leaving out the filter gives [8, 24, 24, 60]. A key and value inside square brackets is a SyntaxError.

### explore

Typed receipt activity. receipt.py starts with prices = [40, 4, 12, 12, 30] and three placeholders. Set recent to a slice holding the last three prices, [12, 12, 30]; set doubled to a list comprehension over recent that doubles each price over 10, [24, 24, 60]; then write a for loop over doubled whose indented body prints each price, giving 24, 24 and 60 on separate lines. A comprehension that only calls print builds a throw-away list of None and does not count; a body that is not indented is an IndentationError.
