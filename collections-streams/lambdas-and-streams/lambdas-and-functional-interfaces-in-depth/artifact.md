# Lambdas and functional interfaces in depth

## Objectives

- Write lambdas for Predicate, Function, Consumer and Supplier, and combine them with and, negate and andThen
- Explain what makes an interface functional (exactly one abstract method) and what @FunctionalInterface makes the compiler check
- Explain why a lambda can use only effectively final local variables, and fix code that breaks this rule

## Teaching

Four interfaces from `java.util.function` cover most of the behaviour you pass around, so knowing their shapes saves you from writing your own.

| Interface | Takes, returns | Example |
| --- | --- | --- |
| `Predicate<T>` | A `T`, returns `boolean`: `test` | `s -> s.isEmpty()` |
| `Function<T, R>` | A `T`, returns an `R`: `apply` | `s -> s.length()` |
| `Consumer<T>` | A `T`, returns nothing: `accept` | `s -> System.out.println(s)` |
| `Supplier<T>` | Nothing, returns a `T`: `get` | `() -> "n/a"` |

A lambda is its parameters, `->`, then a body: one expression, or a block in braces. The declared type says which method it implements, and you call it through that method: `rule.test("x")`.

Building a new rule from existing ones keeps each rule in one place, so a fix to one reaches every rule built from it.

| Call | Gives |
| --- | --- |
| `p.and(q)` | True when both tests are true |
| `p.or(q)` | True when either test is true |
| `p.negate()` | The opposite of `p`; `Predicate.not(p)` does the same |
| `f.andThen(g)` | Applies `f`, then `g` to its result |

A rule built from two others, and a function chained to another:

```
Predicate<String> isDraft = s -> s.startsWith("d-");
Predicate<String> isSigned = s -> s.endsWith("-ok");
Predicate<String> needsReview =
    isDraft.or(isSigned.negate());

Function<String, String> upper = s -> s.toUpperCase();
Function<String, String> shout =
    upper.andThen(s -> s + "!");
```

You will write your own functional interfaces too, so you need the rule that decides whether a lambda can target one.

An interface is functional when it has exactly one abstract method. These do not count toward that one:

| Method | Why it does not count |
| --- | --- |
| A `default` method | It has a body |
| A `static` method | It has a body and belongs to the interface |
| An abstract method that matches a public `Object` method, such as `equals(Object)` | Every class already has it from `Object` |

The `@FunctionalInterface` annotation is optional. When it is present, the compiler reports an error if the interface does not have exactly one abstract method.

This is the compile error lambdas cause most often, and it points at the lambda while the cause is elsewhere.

A lambda may use a local variable from the method around it only if that variable is `final` or effectively final: assigned once and never changed. A lambda may run later, so a changing variable would give it no single value; the compiler rejects it:

```
error: local variables referenced from a lambda
expression must be final or effectively final
```

Two fixes work: give the variable its value once, before the lambda, and delete the later change; or copy the value you need into a new local that is never changed, and use that copy in the lambda. Fields are not limited this way, only locals.

## Recap

- Pick the interface by shape: `Predicate` tests, `Function` turns a value into another, `Consumer` uses one, `Supplier` makes one.
- Combine rules with `and`, `or` and `negate`, and functions with `andThen`, instead of rewriting them.
- Tell whether an interface is functional by counting its abstract methods, leaving out default, static and `Object` methods.
- Fix "must be final or effectively final" by setting the captured local once, or by capturing a copy that never changes.

The Quick reference keeps this syntax handy.

## Cheat sheet

The Example column of the table on the left, one row per lambda. Keep each declared type and name; change only what comes after `->`. A `String` compares with `equals`, and `trim` removes outer spaces.

The table on the left, and the `needsReview` example under it. `allowed` needs one rule as it is and the other reversed, joined so both must hold. For `cleanLength`, call one method on `clean` and pass it a function from a `String` to its length.

Each listing, one method at a time. Cross out every method the table on the left says does not count, then count what is left in each.

Problems names the lambda's line, but the cause is the later line that changes `limit`. Give `over` a variable that is set once to `10`, then loop over `totals` and print each one `over` accepts.

Quick reference Close Cheat sheet Lambda and functional-interface syntax from this topic, with generic examples Command or syntaxWhat it doesExample `(params) -> expr`A lambda; one parameter needs no parentheses`s -> s.isEmpty()` `Predicate<T>`, `test`Takes a `T`, returns `boolean``p.test("x")` `Function<T, R>`, `apply`Takes a `T`, returns an `R``f.apply("x")` `Consumer<T>`, `accept`Takes a `T`, returns nothing`c.accept("x")` `Supplier<T>`, `get`Takes nothing, returns a `T``s.get()` `p.and(q)`, `or`, `negate()`Combine or reverse predicates`p.or(q)` `f.andThen(g)`Apply `f`, then `g``trim.andThen(upper)` `@FunctionalInterface`Compiler checks there is exactly one abstract methodAbove `interface Rule` Effectively finalA local assigned once and never changed; only these can be captured`int max = 3;` The practice compiler on this page reads small programs with collections, lambdas and streams. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-12-02, for Java SE 25, and every program output and compiler message on this page against a real JDK 25.0.5 run on the same day.

- FunctionalInterface, Java SE 25 API
- java.util.function package, Java SE 25 API
- Predicate (and, negate, not), Java SE 25 API
- Function (andThen), Java SE 25 API
- Java Language Specification, Java SE 25: 15.27 Lambda Expressions
- Java Language Specification, Java SE 25: 4.12.4 final Variables (effectively final)

## Static interaction alternatives

### predict

Question: which argument makes names.removeIf(...) remove the blank names? Options: name.isBlank(); name -> name.isBlank(); boolean test(String name) { return name.isBlank(); }; isBlank. Answer: the lambda name -> name.isBlank(), which removeIf calls for each element. name.isBlank() calls the method at once on a variable that does not exist; a method declaration cannot be an argument; a bare method name is not an expression (the method reference String::isBlank is).

### terminal

Practice editor. Starter, Rules.java: inside main, an audit list, then four declarations with placeholder lambdas, each under a TODO: Predicate<String> isBlocked = name -> false (true only for root); Function<String, String> clean = name -> name (remove outer spaces); Consumer<String> log = name -> { } (add the name to audit); Supplier<String> guest = () -> "" (supply guest). Three print lines then show isBlocked on root and ana, clean on "  ana ", and audit with guest. Worked result: name -> name.equals("root"), name -> name.trim(), name -> audit.add(name), () -> "guest", which prints true false, [ana], then [ana] guest.

### terminal

Practice editor. Starter, Access.java: hasText, isBlocked and clean are given; allowed = name -> true and cleanLength = name -> 0 are placeholders under TODOs asking to combine hasText and isBlocked so allowed has text and is not blocked, and to chain clean with a function giving the length. Worked result: allowed = hasText.and(isBlocked.negate()) and cleanLength = clean.andThen(String::length), which print true false false and 3.

### mcq

Question: three interfaces carry @FunctionalInterface; which compiles? Options: Pair with abstract methods first() and second(); Area with abstract area(), abstract equals(Object) and a default isEmpty(); Marker with only a default hello(). Answer: Area. equals(Object) matches a public Object method and isEmpty is default, so area() is its one abstract method. Pair has two abstract methods and Marker has none, so the annotation makes both compile errors.

### terminal

Practice editor. Starter, Over.java: totals = List.of(4, 12, 10, 30); int limit = 5; Predicate<Integer> over = n -> n > limit; then limit = 10;, which does not compile: a lambda may capture only an effectively final local. A TODO asks to set limit once to 10, another to print each total over the limit. Worked result: int limit = 10; with the later assignment removed, then for (int t : totals) if (over.test(t)) System.out.println(t); which prints 12 and 30.
