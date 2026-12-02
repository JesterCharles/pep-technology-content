# Method references

## Objectives

- Rewrite a lambda as each kind of method reference: static, bound, unbound and constructor
- Decide when a method reference is clearer than the equivalent lambda, and recognize a lambda that cannot become one

## Teaching

What goes before `::` depends on what the lambda calls its method on, so read that part first.

| Kind | Lambda, then reference |
| --- | --- |
| Static | `n -> Math.abs(n)` `Math::abs` |
| Bound | `t -> seen.contains(t)` `seen::contains` |
| Unbound | `s -> s.isEmpty()` `String::isEmpty` |
| Constructor | `c -> new HashSet<>(c)` `HashSet::new` |

The declared type decides the arguments and result. A static reference names a class; a bound one, one object it always uses; an unbound one, a type, and runs the method on each call's first argument.

A reference is clearer only when the lambda adds nothing.

| The lambda | Example, then what to write |
| --- | --- |
| Passes its input straight on | `s -> s.isEmpty()` `String::isEmpty` |
| Adds a value of its own | `s -> s.endsWith(".")` Keep the lambda |
| Changes the result | `s -> !s.isEmpty()` Keep the lambda |

## Recap

- Write static, bound, unbound and constructor references from their lambdas.
- Keep the lambda when it adds a value or does more than forward its input.

## Cheat sheet

The part of each lambda before the method name. Is it a class name, one fixed object, the lambda's own parameter, or `new`? The matching row of the table in the reading tells you what goes before `::`.

The table in the reading, one rule at a time. For each rule, ask whether its lambda would only pass `t` to one method. If it must also supply a value of its own, that rule stays a lambda.

Quick reference Close Cheat sheet Method reference syntax from this topic, with generic examples Command or syntaxWhat it doesExample `Type::staticMethod`Static reference: calls the class's static method with the arguments`Math::abs` `object::method`Bound reference: always calls the method on that one object`seen::contains` `Type::instanceMethod`Unbound reference: calls the method on the first argument`String::isEmpty` `Type::new`Constructor reference: makes a new object from the arguments`HashSet::new` Keep the lambdaWhen it adds a value, changes the result or does several steps`s -> s.endsWith(".")` The practice compiler on this page reads small programs with collections, lambdas and streams. Real `javac` checks much more.

## Sources

Checked against these live sources for Java SE 25 on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- Writing lambda expressions as method references, dev.java
- Java Language Specification, Java SE 25: 15.13 Method Reference Expressions

## Static interaction alternatives

### predict

Question: tags is a new ArrayList of db, an empty string, and ui; the code runs tags.removeIf(String::isEmpty) and prints tags. What does it print? Options: [db, , ui]; [db, ui]; [], because isEmpty asks whether the list is empty; a compile error, because isEmpty needs parentheses. Answer: [db, ui]. removeIf calls isEmpty on each element, so only the empty string is removed. The reference names the method without calling it, so it needs no parentheses, and isEmpty runs on each tag, not on the list.

### terminal

Practice editor. Starter, Intake.java: four declarations, each under a TODO naming the kind of method reference to write: Function<Integer, String> label = n -> String.valueOf(n) (static); Consumer<String> print = s -> System.out.println(s) (bound); Function<String, Integer> size = s -> s.length() (unbound); Function<List<String>, Set<String>> unique = c -> new TreeSet<>(c) (constructor). Three print lines then show 42, 2 and [db, ui]. Worked result: String::valueOf, System.out::println, String::length and TreeSet::new, which print the same three lines.

### terminal

Practice editor. Starter, Tags.java: tags is a new ArrayList of db, a single space, #ui, api and an empty string. A first TODO asks to write each rule that only passes the tag on as a method reference. Three placeholder rules then sit under their own TODOs: Predicate<String> blank = t -> false (true for an empty or all-space tag); Predicate<String> hashed = t -> false (true only for a tag that starts with #); Consumer<String> show = t -> { } (print the tag). The program then removes the tags blank and hashed accept and passes each remaining tag to show. Worked result: blank = String::isBlank, hashed = t -> t.startsWith("#"), which stays a lambda because it adds the value "#", and show = System.out::println, which print db and api.
