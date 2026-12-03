# Python syntax for Java developers

## Objectives

- Rewrite a short Java method body that uses variables, if/elif/else and for and while loops as Python, using indentation instead of braces and no type declarations
- Predict the output of short Python snippets that depend on dynamic typing, truthiness and true division (/) versus floor division (//)
- Compare values with == and test for None with is None, and explain how this differs from Java's equals(), == and null

## Teaching

Python blocks need no braces, lines need no semicolons and names need no declared type; a colon and indentation make each block.

| Java | Python |
| --- | --- |
| `{ … }` around a block | `:` at the end of the line, then the block indented (4 spaces by convention) |
| `int steps = 0;` | `steps = 0` |
| `steps++` | `steps += 1` |
| `else if` | `elif` |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| `for (String s : scores)` | `for s in scores:` |

Division changes too. Java's `/` on two ints drops the fraction. In Python `/` always gives a float; for non-negative numbers, `//` drops the fraction as Java does.

A teammate is porting this Java method:

```
String describe(int n) {
    int steps = 0;
    while (n > 1) {
        n = n / 2;
        steps++;
    }
    if (steps == 0) {
        return "tiny";
    } else if (steps < 4) {
        return "small";
    } else {
        return "large";
    }
}
```

| Call | Java returns |
| --- | --- |
| `describe(1)` | `"tiny"` |
| `describe(10)` | `"small"` |
| `describe(100)` | `"large"` |

A name can hold any type, and the type travels with the value: `count = 5` then `count = "five"` is legal; `type(count)` reports it.

`/` is true division and always returns a float. `//` is floor division: it rounds down, toward negative infinity, so it differs from Java once a number is negative.

| Write | Gives |
| --- | --- |
| `10 / 4` | `2.5`, always a float |
| `10 // 4` | `2` |
| `-10 // 4` | `-3` (Java's `-10 / 4` is `-2`) |
| `10 % 4` | `2`, the remainder |

In `if` and `while`, zero and empty values count as false: `0`, `0.0`, `""`, `[]` and `None`. Almost everything else counts as true, including `"0"` and a list that holds one item.

`range(start, stop)` counts from `start` up to, but not including, `stop`; `range(stop)` starts at 0.

`==` compares values, like Java's `equals()`: `"ab" == "a" + "b"` is `True`. `is` asks whether two names point to the very same object, like Java's `==` on references.

`None` plays the role of `null`. There is only one `None` object, so test it with `x is None` or `x is not None`. Do not use `is` to compare strings or numbers: the answer depends on how objects happen to be stored, not on their values, and Python warns when one side is a literal such as `"admin"`.

| Question | Java | Python |
| --- | --- | --- |
| Same value? | `a.equals(b)` | `a == b` |
| Same object? | `a == b` | `a is b` |
| No value? | `x == null` | `x is None` |

Two separate lists with equal items are `==` but not `is`.

You are porting this Java method; `findName` returns `null` for an unknown code:

```
String greeting(String code) {
    String name = findName(code);
    if (name == null) {
        return "Hello, guest";
    } else if (name.equals("Ana")) {
        return "Welcome back, Ana";
    }
    return "Hello, " + name;
}
```

| Call | Java returns |
| --- | --- |
| `greeting("zz")` | `"Hello, guest"` |
| `greeting("a1")` | `"Welcome back, Ana"` |
| `greeting("b2")` | `"Hello, Lee"` |

## Model

Expressions you have run

| Expression | Result | Type |
| --- | --- | --- |
| Nothing run yet. |  |  |

## Recap

- Blocks are a colon plus indentation: `elif`, `+= 1`, no type declarations.
- `/` always gives a float; `//` floors toward negative infinity.
- Zero, empty values and `None` count as false in a condition.
- `==` compares values, `is` compares identity, and `is None` tests for no value.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `def`, `while`, `if` and `else if` lines.

Next step: End each block line with a colon instead of a brace; the indentation under it is the block. The table in the reading names the Python spelling of each Java habit.

Another hint Hint 2 of 2 for Activity 2

Where to act: The halving line.

Next step: `/` gives a float, so the loop runs once more than the Java does. The paragraph under the table names the operator that drops the fraction.

- Reads only this exercise's Python: `def`, `=`, `+=`, `while`, `if`/`elif`/`else`, `return`, calls, arithmetic and comparisons.
- Error marks lines Python certainly rejects. Lesson simulator marks code it cannot read, which may still be valid Python; a run stopped only by that does not use a try.
- Runs stop after 20,000 steps, 60 nested calls or 200 output lines. For any other Python, use a real interpreter, as in the coding lab.

Where to act: The `range(___)` part of the loop.

Next step: The Java loop starts at 1, and its test `i <= 5` includes 5. `range()` includes its start but stops before its stop, so choose both numbers with that in mind.

Where to act: The `if name == null` line.

Next step: Java's `null` is Python's `None`, and the table in the reading names the Python test for “no value”.

Another hint Hint 2 of 2 for Activity 4

Where to act: The `else if` line.

Next step: Python spells `else if` as one keyword, and it compares text with the operator that `equals()` stands for in the same table.

- Reads only this exercise's Python: `def`, `=`, `+=`, `while`, `if`/`elif`/`else`, `return`, calls, arithmetic and comparisons.
- Error marks lines Python certainly rejects. Lesson simulator marks code it cannot read, which may still be valid Python; a run stopped only by that does not use a try.
- Runs stop after 20,000 steps, 60 nested calls or 200 output lines. For any other Python, use a real interpreter, as in the coding lab.

Quick reference Close Cheat sheet Python syntax for Java developers, with generic examples Command or syntaxWhat it doesExample `if …:` / `elif …:` / `else:`Branches; the indented lines are the block`elif size > 9:` `for` x `in` items`:`For-each loop`for row in rows:` `range(`a`,`b`)`a up to b - 1`for day in range(1, 8):` `while` test`:`Loops while the test is true`while left > 0:` n `+= 1`Adds 1; there is no `++``hits += 1` a `/` b, a `//` b, a `%` bFloat division, floor division, remainder`avg = total / count` `and`, `or`, `not`Java's `&&`, `||`, `!``if ok and not done:` a `==` bSame value, like `equals()``if city == "Oslo":` x `is None`Tests for no value`if row is None:`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-13. Error and warning text shown is from Python 3.14 and can differ slightly in older versions.

- Python tutorial: An informal introduction (numbers, / and //, while)
- Python tutorial: More control flow tools (if, elif, for, range)
- Language reference: Lexical analysis (indentation)
- Built-in types: truth value testing and numeric operations
- Language reference: Expressions (value and identity comparisons)
- Programming FAQ: relying on identity tests with is

## Static interaction alternatives

### predict

Question: In Java, 7 / 2 on two ints gives 3. What does print(7 / 2) show in Python? Options: 3; 3.5; 4; an error because there is no declared type. Answer: 3.5. Python's / is true division and always returns a float; rounding down needs //.

### explore

Editor activity in a lesson simulator. describe.py is a half-finished translation of a Java method with Java habits left in: braces after the def and while lines, an int type declaration, steps++, and else if. The Problems panel flags each line Python rejects, and Run refuses to run while any syntax error remains, as Python does. Once the file is valid, Run calls describe(1), describe(10) and describe(100), which the Java returns as tiny, small and large. With n = n / 2 the result is tiny, large, large: / makes n a float, so 10 halves to 5.0, 2.5, 1.25 and 0.625 in 4 steps. An operator that keeps n a whole number halves 10 to 5, 2 and 1 in 3 steps, as the Java does.

### explore

For-loop translation activity: translate Java for (int i = 1; i <= 5; i++) { total += i; } as a Python for statement using range, a colon and an indented total += i body. The Java adds 1, 2, 3, 4 and 5, so with total starting at 0 it ends with total = 15.

### explore

Division activity, with results from real Python 3: 7 / 2 is 3.5; 6 / 2 is 3.0 (a float even when it divides evenly); 7 // 2 is 3; -7 // 2 is -4 (floor rounds toward negative infinity; Java's -7 / 2 is -3); 7.0 // 2 is 3.0; 7 % 2 is 1; -7 % 2 is 1.

### explore

Truthiness activity, with results from real Python 3: in an if, 0, 0.0, the empty string, the empty list and None are treated as false; "0" (a one-character string) and [None] (a list holding one item) are treated as true.

### explore

Editor activity in a lesson simulator. greeting.py has a finished find_name, which returns "Ana" for "a1", "Lee" for "b2" and None for any other code, and a half-ported greeting that still tests name == null and uses else if with name.equals("Ana"). Python has no null and no equals() on strings, and else if is a SyntaxError. Run calls greeting("zz"), greeting("a1") and greeting("b2"), which the Java returns as Hello, guest; Welcome back, Ana; and Hello, Lee. The no-value test must be written the Python way: == None happens to give the right results, but Python tests for None by identity.
