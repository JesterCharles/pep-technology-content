# String immutability

## Objectives

- Predict that String methods return new strings and leave the original unchanged
- Use StringBuilder to build a string inside a loop
- Explain why immutability makes strings safe to share between references

## Teaching

A `String` object is immutable: once created, its characters never change. Methods such as `toUpperCase`, `replace` (swap characters), `concat` (join text) and `trim` (drop outer spaces) return the result as a string and leave the original untouched; when there is nothing to change, some may simply return the same string. To keep a result, assign it: `s = s.trim();`. That moves the variable to the result; the old string is not altered.

A `StringBuilder` is the mutable partner. Its `append` (add to the end), `insert` (add at a position) and `reverse` methods change the builder object itself; `toString()` only reads it and returns a new `String`.

Because no code can change a `String` object, any number of variables can safely share one: a change always means a new string, and the other variables keep the old one. A shared mutable object, such as a `StringBuilder`, behaves differently.

Because a `String` cannot change, `line = line + i + ","` inside a loop builds a whole new string on every pass and drops the old one. A `StringBuilder` keeps one piece of text that grows in place. `append` returns the same builder, so calls can be chained:

```
StringBuilder sb =
    new StringBuilder();
for (String w : words) {
    sb.append(w).append(' ');
}
String sentence = sb.toString();
```

`toString()` copies the finished contents into an ordinary `String`.

## Recap

- A `String` never changes; its methods return results, so keep one with an assignment such as `s = s.trim();`.
- Reassigning a `String` variable moves that variable to a new string; other variables keep the old one.
- Because strings cannot change, sharing one among many references is always safe.
- Use one `StringBuilder` to build text in a loop, then call `toString()` once.

The Quick reference keeps this syntax handy.

## Cheat sheet

The scenario card, just above the two lane buttons. Ask whether the call edits the object it is made on, or only reads it and hands back a result. A `String` can only do the second; a `StringBuilder` can do either.

The line `String line = "";` and the loop body under it. Replace the empty string with a new builder, and turn the reassignment inside the loop into calls on that builder, one for each piece the old line added.

Another hint Another hint, 2 of 2 for Activity 4

The `return` line. The method promises a `String`, but your builder is a `StringBuilder`; use the method from the teaching that turns the finished contents into a `String`.

Quick reference Close Cheat sheet String and StringBuilder syntax from this topic TaskSyntax Keep a result`s = s.toUpperCase();` Builder`StringBuilder sb = new StringBuilder();` Add`sb.append(x);` Finish`String text = sb.toString();` Few pieces`"Hi " + name` is fine The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-30, for Java SE 25.

- String (Java SE 25 API)
- StringBuilder (Java SE 25 API)
- Dev.java: Strings
- Dev.java: String Builders

## Static interaction alternatives

### predict

Question: s is the String java; the program calls s.toUpperCase() and then prints s. What does the last line print? Options: java; JAVA; a compile error; an empty line. Answer: java. toUpperCase() returns its result instead of changing the string, and the result is ignored. Keeping the result needs s = s.toUpperCase();.

### drag

Expected results and why. Original unchanged, result returned: s.toUpperCase(), sb.toString(), s.concat("!"), s.trim(). Changes the object itself: sb.append("!"), sb.reverse(), sb.insert(0, "x").

### mcq

Expected results and why. The String version prints hi: a + "!" makes a new string and moves only a, so the shared string is untouched. The StringBuilder version prints hi!: both variables refer to one builder, and append changed it. Immutability is what makes sharing a String safe.

### explore

Practice editor. Starter, Report.java: class Report with static String numbers(int n), which starts with String line = "" and, in a loop from 1 to n, reassigns line = line + i + ",", then returns line; numbers(3) must still return 1,2,3,. Three TODOs: create one StringBuilder in place of the String, append to it inside the loop instead of rebuilding line, and return its contents as a String after the loop. Check reads the classes, fields and methods and compares them with the task; it does not compile or run the code.
