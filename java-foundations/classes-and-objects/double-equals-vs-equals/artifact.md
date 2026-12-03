# == vs equals

## Objectives

- Predict the result of == and equals on primitives, strings and other objects
- Compare strings for content with equals instead of ==
- Explain why a class must override equals to compare its objects by content

## Teaching

`==` compares what the two variables hold. For primitives such as `int`, that is the value. For references, that is the arrow: `==` is `true` only when both sides refer to the same object, which is called comparing identity. `equals` is a method that asks whether two objects are meaningfully equal. `String` overrides it (supplies its own version) to compare characters. A class that does not override `equals` inherits the version from `Object`, the class every class builds on, which behaves exactly like `==`.

```
String a = "hi";
String b = new String("hi");
// Pixel does not override equals
Pixel p1 = new Pixel(1, 2);
Pixel p2 = new Pixel(1, 2);
Pixel p3 = p1;
```

For your own class to be compared by content, it must override `equals` to say which fields matter. Classes that override `equals` must also override `hashCode` (a number Java uses to find objects quickly) so the two agree; you will meet that rule with collections in a later course.

To compare the text of two strings, call `equals`:

```
if (answer.equals("ok")) { ... }
// also safe when answer is null:
if ("ok".equals(answer)) { ... }
```

Keep `==` for primitives such as `int`, `char` and `boolean`; a primitive has no methods, so `count.equals(0)` does not even compile. Two identical literals such as `"stop"` in your code share one object, so `==` can seem to work in a quick test; text typed while the program runs is a new object.

## Recap

- For primitives, `==` compares values.
- For references, `==` is `true` only when both sides refer to the same object.
- Compare string text with `equals`; never rely on `==` between strings.
- A class compares by content only if it overrides `equals`; otherwise `Object.equals` behaves like `==`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The scenario card, just above the two lane buttons. Ask whether the two sides are primitives or references. For references, decide whether `==` or an `equals` is used, and whether that class overrides `equals`.

Optional time: about 4 minutes, in addition to this topic's time.

In your fixed `Menu` from this task, call `choose(null, 1)` in your IDE. Predict first whether it returns `unknown` or throws, then change only the order of the operands in your `equals` calls so that a `null` command safely reaches the last line.

Success criteria: `choose(null, 1)` returns `unknown` without an exception, and you can explain why the operand order matters.

The three `if` conditions in `choose`. Decide for each condition whether its operands are strings or primitives. Only the string ones change.

Another hint Another hint, 2 of 2 for Activity 4

Each string condition. For each test, ask which object the comparison method from the teaching is called on, and what goes in its brackets.

Quick reference Close Cheat sheet Comparison syntax from this topic TaskSyntax Primitives`count == 0` String text`answer.equals("ok")` Null-safe text test`"ok".equals(answer)` Same object?`a == b`, or `x == null` The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-30, for Java SE 25.

- Java Language Specification SE 25, chapter 15: Expressions
- Java Language Specification SE 25, chapter 3: Lexical Structure
- Object (Java SE 25 API)
- String (Java SE 25 API)

## Static interaction alternatives

### predict

Question: a is the String literal hi and b is new String("hi"); the program prints a == b. What does the last line print? Options: true; a compile error; hi; false. Answer: false. == on references compares identity, and new String("hi") is a different object from the literal, even though the characters are equal.

### drag

Expected results and why. 5 == 5: true. a == b: false. a.equals(b): true. p1 == p2: false. p1.equals(p2): false, because Pixel does not override equals. p1 == p3: true.

### mcq

Expected results and why. Without an override, x.equals(y) prints false: Coin inherits Object.equals, which compares identity. With the override, the code prints true false: equals now compares cents, while == still compares references.

### explore

Practice editor. Starter, Menu.java: class Menu with static String choose(String command, int count); it returns bye when command == "stop", empty when count == 0, showing help when command == "help", and unknown otherwise. Three TODOs: compare the text of command with stop, keep the int test as it is, compare the text of command with help. Check reads the classes, fields and methods and compares them with the task; it does not compile or run the code.
