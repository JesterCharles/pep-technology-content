# Wrapper types and autoboxing

## Objectives

- Identify where autoboxing and unboxing happen when primitive values go into and come out of a collection
- Predict the result of comparing two Integer objects with == and with equals, and of unboxing a null Integer

## Teaching

Reading counts and prices out of maps is everyday work, and the conversion back to a plain number is where a missing key crashes it.

A type argument must be a reference type, so a list of whole numbers is `List<Integer>`, and each primitive type has a wrapper class, such as `Integer` for `int` and `Double` for `double`. The compiler converts between them for you:

| Code on `seats` | What happens |
| --- | --- |
| `seats.put("A", 4)` | Autoboxing: the `int` 4 is wrapped in an `Integer` |
| `int a = seats.get("A")` | Unboxing: the `Integer` is unwrapped into an `int`, here 4 |
| `int b = seats.get("B")` | Unboxing `null`: `get` returns `null` for the missing key, so this throws `NullPointerException` |
| `seats.getOrDefault("B", 0)` | No `null`: returns the default, `0` |

Arithmetic unboxes too, so `seats.get("A") + 1` is the `int` 5. A plain `Integer` variable can hold the `null` from `get`, but it still throws the moment you use it as a number.

Comparing two numbers read from collections is common, and `==` gives a check that passes with small test numbers and fails with real ones.

| Comparison | What it asks |
| --- | --- |
| `x == y` | The same object? Java promises the same object only for values from -128 to 127, so this is not a value check. |
| `x.equals(y)` | The same value? Right for every number; throws if `x` is `null`. |
| `Objects.equals(x, y)` | The same value? Right for every number, and `null`-safe. |

When one side is a plain `int`, `==` unboxes the other side and compares values, so `int n = ids.get(0);` followed by `n == ids.get(1)` compares numbers.

A stock audit brings both rules together: a missing count must read as a number, and two counts must be compared by value.

The shop expects a count for every item, but the count map has nothing for an item nobody has counted yet. Reading that item with `get` gives `null`, so give it a default first, then compare the two numbers the way the table in Activity 3 says is right for every value.

## Recap

- Spot the conversions: an `int` is boxed going into a collection and unboxed coming out into an `int` or into arithmetic.
- Read a key that may be missing with `getOrDefault`, because unboxing `null` throws `NullPointerException`.
- Compare two `Integer` objects with `equals` or `Objects.equals`; `==` is guaranteed only from -128 to 127.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run it and read Output: which line throws, and what does `get` return for a key that is not there? Use the map method from the left that takes a default value. Then add `ink` and `tape` in one more print line.

The table on the left: which comparison asks about the value and is right for every number? Use it on the line that sets `same`. Inside the loop, add one to `matches` only when `same` is true.

Each TODO sits above the line it is about. Start with the line that reads `got`: which map method from Activity 2 gives a default? Then change the `if` condition to a value comparison, and print `item`, `got`, `want` and `verdict` joined with `": "`, `" of "` and `", "`.

Quick reference Close Cheat sheet Wrapper-type syntax from this topic, with generic examples Command or syntaxWhat it doesExample `List<Integer>`A list of whole numbers; a type argument is a wrapper type, never `int``List<Integer> ids` `list.add(n)`Autoboxing: the `int` n is wrapped in an `Integer``ids.add(5)` `int v = list.get(i)`Unboxing: the `Integer` is unwrapped; throws if it is `null``int v = ids.get(0);` `map.getOrDefault(k, d)`The value under k, or d instead of `null``seats.getOrDefault("B", 0)` `x.equals(y)`Compares two wrappers' values; throws if x is `null``x.equals(y)` `Objects.equals(x, y)`Compares values; `true` when both are `null``Objects.equals(x, y)` `x == y`On two `Integer` objects: the same object? Promised only from -128 to 127`x == y` The practice compiler on this page treats `==` on two `Integer` objects as a value comparison, which matches Java only for values from -128 to 127. The tasks keep their numbers in that range and read your code for `==`. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day. `==` printing `false` for 1000 is what JDK 25 prints with default settings; the specification allows either result.

- Dev.java, Numbers and Strings tutorial: autoboxing and unboxing
- Dev.java, Numbers and Strings tutorial: numbers and the wrapper classes
- Dev.java, Generics tutorial: restrictions on generics
- Integer, Java SE 25 API
- Java Language Specification, Java SE 25, chapter 5: boxing and unboxing conversion

## Static interaction alternatives

### predict

Question: a List<Integer> ids gets add(1000) twice; what does ids.get(0) == ids.get(1) print? Options: true, both hold 1000; false on a standard JDK, and Java promises neither result; a compile error; NullPointerException. Answer: false on a standard JDK, and Java promises neither result. == on two Integer objects asks whether they are the same object; Java promises the same object only for boxed values from -128 to 127, and OpenJDK 25 prints false for 1000. It compiles, and nothing is null.

### explore

Practice editor. Starter, StockReport.java: a HashMap stock gets put("ink", 40); int ink = stock.get("ink"); then int tape = stock.get("tape"); which throws NullPointerException because get returns null for the missing key tape and storing null in an int unboxes it. Worked result: int tape = stock.getOrDefault("tape", 0); prints tape=0, then System.out.println("total=" + (ink + tape)); prints total=40.

### explore

Practice editor. Starter, OrderCheck.java: sent = List.of(7, 12, 30) and got = List.of(7, 12, 31); a loop sets boolean same = sent.get(i) == got.get(i); prints i: same, and never changes matches, so the last line is matches=0. == compares two Integer objects; it gives the right answer here only because Java reuses boxes for -128 to 127. Worked result: same = sent.get(i).equals(got.get(i)); and, inside the loop, if (same) matches++; which prints 0: true, 1: true, 2: false and matches=2.

### explore

Practice editor. Starter, Audit.java: items ink, pen and tape; expected counts ink 40, pen 12, tape 5; counted counts ink 40 and pen 9, with no count for tape. For each item, Integer got = counted.get(item); Integer want = expected.get(item); the verdict is ok when got == want, which compares two Integer objects; nothing is printed yet. Worked result: Integer got = counted.getOrDefault(item, 0); if (got.equals(want)) verdict = "ok"; then System.out.println(item + ": " + got + " of " + want + ", " + verdict); which prints ink: 40 of 40, ok, then pen: 9 of 12, recount, then tape: 0 of 5, recount.
