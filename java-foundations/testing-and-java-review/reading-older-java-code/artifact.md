# Reading older Java code (8, 11, 17)

## Objectives

- Recognize which Java release a feature needs, such as lambdas (8), var (10), switch expressions (14) and records (16)
- Rewrite an older idiom, such as an anonymous class or a colon switch, in its modern form
- Inspect a short Java 8, 11 or 17 example, predict whether it compiles on JDK 25, and name the feature or migration issue behind the prediction

## Teaching

Old source often compiles on a new JDK unchanged, but not always. When you inspect old code, look for three kinds of trouble:

| Trouble | Example |
| --- | --- |
| Removed APIs and modules | JDK 11 removed the Java EE and CORBA modules, including JAXB (`javax.xml.bind`); code importing them no longer compiles without adding a library. |
| Removed tools and options | `javah`, removed in JDK 10. |
| New reserved words | `var` is only a reserved type name, so a variable called `var` still compiles. |

Name the cause, not just “old code”.

Each release added features you will meet in older code:

| Release | Feature |
| --- | --- |
| 8 | Lambdas |
| 10 | `var` for local variables |
| 14 | Switch expressions with `case X ->` labels |
| 15 | Text blocks |
| 16 | Records and `instanceof` patterns |

Before Java 8, a one-method interface such as `Runnable` was filled in with an anonymous class: `new Runnable() { public void run() { … } }`. A lambda states the same thing as parameters, an arrow and a body: `Runnable hello = () -> System.out.println("hi");`. Likewise, a colon `switch` with `break`s often becomes a switch expression.

Refactor with tests in place: the behavior must not change.

## Recap

- Feature releases to recognize: lambdas 8, `var` 10, switch expressions 14, text blocks 15, records and `instanceof` patterns 16.
- An anonymous class for a one-method interface usually becomes a lambda; a colon `switch` with `break`s often becomes a switch expression.
- Refactor under tests: run them before and after, and keep them unchanged.
- Old code often compiles on JDK 25, but removed APIs such as JAXB (gone since JDK 11), removed tools and options can break it; name the cause.

The Quick reference keeps this syntax handy.

## Cheat sheet

The `import` line. Ask which part of the JDK the package `javax.xml.bind` belonged to, and whether that part still ships with JDK 25.

An old recipe card says: take the stand mixer down from the shelf, plug it in, fit the whisk, and whisk two eggs. A newer card in the same box just says: whisk two eggs. Both make the same omelette; the second leaves out the ceremony.

A lambda is the shorter card: it keeps the one action and drops the surrounding boilerplate.

Optional time: about 3 minutes, in addition to the required activity.

On paper or in your IDE, rewrite this colon `switch` as a switch expression that assigns `label` directly:

```
String label;
switch (day) {
    case 6:
    case 7:
        label = "weekend";
        break;
    default:
        label = "weekday";
}
```

Success criteria: Your version has no `break`, uses `case … ->` labels, and gives the same label for every day from 1 to 7.

The `return` line of `byLength()`, where `null` is. Keep only the parts that carry meaning: the two parameter names from `compare`, then an arrow, then what the method returns.

Another hint Another hint, 2 of 2 for Activity 3

After the arrow in your lambda. A lambda whose body is one expression needs no braces and no `return`. That expression decides the order of two names: negative, zero or positive by their lengths, the same answer the old comparator gives for every pair.

Quick reference Close Cheat sheet Older and newer Java syntax from this topic, with generic examples SyntaxSinceExample Anonymous classBefore 8`Runnable old = new Runnable() { @Override public void run() { System.out.println("hi"); } };` Lambda8`Runnable now = () -> System.out.println("hi");` `var` for local variables10`var names = new ArrayList<String>();` Switch expression14`String size = switch (n) { case 1, 2 -> "small"; default -> "large"; };` The practice runner on this page reads a small Java subset: classes and interfaces with fields, constructors and methods; `if`/`else`, for-each over a `List`, `return` and `throw`; `String`, `int`, `long`, `double`, `boolean`, `List` and `Map`; and lambdas. It knows JUnit Jupiter `@Test`, `@BeforeEach` and the common `Assertions` methods, plus Mockito `mock`, `when`/`thenReturn`, `verify`, `times`, `never` and a few argument matchers. Anything else shows Not supported here: that is a limit of this page, not a claim that the Java is wrong. Error is used only where javac or JUnit certainly rejects the code. It is not javac or the JUnit Platform: it runs tests in source order (JUnit itself does not promise an order), shortens failure messages, and does not perform every compile-time check. Confirm real projects with Maven or your IDE.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-12-03. Release numbers come from each feature’s JEP. The practice runner checks behavior with the provided test; it does not know every javac rule.

- Dev.java: The Evolution of the Java Language
- JEP 126: Lambda Expressions
- JEP 286: Local-Variable Type Inference
- JEP 361: Switch Expressions
- JEP 378: Text Blocks
- JEP 394: Pattern Matching for instanceof
- JEP 395: Records
- JDK 25 Migration Guide: Removed Tools and Components
- JDK 25 Migration Guide: Preparing for Migration

## Static interaction alternatives

### predict

Question: you find this code in a project: var label = switch (day) with case 6, 7 arrow "weekend" and default arrow "weekday". What is the oldest release that accepts it without preview features? Options: Java 8; Java 10; Java 14; Java 17. Answer: Java 14. var arrived in Java 10, and switch expressions with arrow labels became standard in Java 14, so Java 14 is the oldest release with both.

### mcq

Question: does this Java 8 program, which imports javax.xml.bind.DatatypeConverter and prints a byte array as hexadecimal text, compile on JDK 25 with no extra libraries? Options: yes, Java keeps every old API, so Java 8 code always compiles unchanged; no, javax.xml.bind is JAXB, a Java EE module removed from the JDK in JDK 11, so javac reports that the package does not exist; no, array initializers such as {10, 11} were removed in a later release; yes, JDK 25 downloads a missing package the first time it is imported.

### explore

Practice JUnit editor. NamesTest.java holds class Names with a static method byLengthOld that returns an anonymous Comparator of String whose compare method compares the two lengths with Integer.compare, a static method byLength that returns null with a TODO to replace null with a lambda that compares the way byLengthOld does, and a provided test, NamesTest, with a TODO to keep it unchanged: it checks that Bo sorts before Ada, Grace after Ada, and Ada equal to Eve. Task: run the tests and see the provided test fail, then make byLength return a lambda that compares the same way, and run again until it passes. Checks: byLength returns a lambda, not an anonymous class; NamesTest is unchanged apart from comments and spacing and passes, and the checker's own comparisons of other names also hold.
