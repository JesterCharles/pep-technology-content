# Functional interfaces and anonymous classes

## Objectives

- Recognize a functional interface as an interface with exactly one abstract method
- Implement an interface inline with an anonymous class
- Use a standard functional interface such as Predicate, Function or Supplier

## Teaching

A functional interface has exactly one abstract method. `@FunctionalInterface` asks the compiler to check that rule.

Count only abstract methods. Default and static methods have bodies, so they never count. A method that matches a public method of `Object`, such as `boolean equals(Object o)`, does not count either, because every class already has it. Abstract methods inherited from another interface do count.

`java.util.function` provides standard functional interfaces. Match the shape of the job:

| Interface | Its abstract method | The job |
| --- | --- | --- |
| `Predicate<T>` | `boolean test(T t)` | Answers yes or no about a value |
| `Function<T, R>` | `R apply(T t)` | Turns one value into another |
| `Supplier<T>` | `T get()` | Produces a value from nothing |

An anonymous class is a one-off class written where it is used. It implements an interface and creates its single object in one expression.

Write `new Supplier<String>() { ... };` with the method body inside the braces. The method must be `public`, and the whole expression ends with `;`. Later, lambdas give a shorter form for the same idea.

```
// java.util.function.Supplier<T>
public interface Supplier<T> {
    T get();
}
```

## Recap

- A functional interface has exactly one abstract method; defaults, statics and `Object`'s public methods do not count.
- `@FunctionalInterface` asks the compiler to check that rule.
- An anonymous class implements an interface inline, as an expression: `new`, the interface type, empty parentheses, then a class body that implements the abstract method.
- Standard shapes: `Predicate<T>` tests, `Function<T, R>` converts, `Supplier<T>` produces.

The Quick reference keeps this syntax handy.

## Cheat sheet

The interface shown above the two buttons. Cross out every method with a body and every method that `Object` already provides, add any abstract method inherited with `extends`, then count what is left: exactly one means functional.

A wedding needs one extra waiter for a single evening. Instead of hiring and naming a permanent employee, the caterer sends someone who learns just one instruction at the door, serves the cake, and is never on the staff list.

An anonymous class is that one-evening helper: an unnamed class created once, right where its single job is needed.

Optional time: about 4 minutes, in addition to this topic's time.

Write a `Predicate<String>` as an anonymous class that tests whether a word is longer than 4 characters, and call its `test` method on `"tree"` and `"elephant"` in any Java 25 setup you already use.

Success criteria: it prints `false`, then `true`, and you can name the one abstract method you implemented.

The word `null` after `status =`. Start the anonymous class the way the reading shows: `new`, the interface with its type argument, empty parentheses, then an opening brace. The statement still needs to end with `;` after the closing brace.

Another hint Hint 2 of 2 for Activity 4

Between the braces of your anonymous class. Declare the one abstract method of `Supplier<String>`: `public`, returning `String`, named as in the interface, with no parameters, and return the text the expected output shows.

Quick reference Close Cheat sheet Functional interfaces and anonymous classes from this topic IdeaSyntax or rule Functional interfaceExactly one abstract method Anonymous class`new`, the interface type, `()`, then a class body; its method is `public` `Predicate``boolean test(T t)` `Function``R apply(T t)` `Supplier``T get()` The practice compiler on this page models only the Java this task uses: one `Supplier<String> status = ...;` statement inside `main`, followed by `System.out.println(status.get());`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language and API facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin).

- Dev.java: Using Functional Interfaces
- Dev.java: Nested Classes
- FunctionalInterface (Java SE 25 API)
- java.util.function (Java SE 25 API)
- JLS 25, chapter 9: Interfaces
- JLS 25, chapter 15: Expressions

## Static interaction alternatives

### predict

Question: an interface Shout marked @FunctionalInterface declares two abstract methods, String loud(String s) and String quiet(String s). What does the compiler do with it? Options: it compiles, the annotation is only documentation; it does not compile, a functional interface has exactly one abstract method; it compiles with a warning and quiet is ignored; it compiles and only loud counts as the function. Answer: it does not compile. Shout has two abstract methods, so compilation fails with Unexpected @FunctionalInterface annotation.

### drag

Sorting activity. interface Check with boolean test(String s): functional, one abstract method. interface Pair with int first() and int second(): not functional, two abstract methods. interface Named with String name() and a default method hello(): functional, the default method does not count. interface Rule with boolean ok(int x) and boolean equals(Object o): functional, equals matches a public method of Object. interface Marker with no methods: not functional, no abstract method. interface Task extends Runnable with an empty body: functional, it inherits run().

### mcq

Question: you need an object that receives a String and returns its length as an Integer. Which interface fits? Options: Predicate of String; Supplier of Integer; Function of String, Integer; Function of Integer, String. Answer: Function of String, Integer. Integer apply(String s) takes the word and returns its length.

### explore

Practice editor. Starter, one statement of main: a TODO to replace null with an anonymous class that implements Supplier of String, a TODO to implement get() in its body so that it returns Ready, then Supplier of String status = null;. Supplier is the interface with one abstract method, T get(). After your statement, main runs System.out.println(status.get());. The expected output is Ready. The starter compiles but stops with a NullPointerException, because status is null. Writing new Supplier of String with empty parentheses and no class body does not compile, because an interface cannot be created with new alone, and a get() that is not public does not compile either.
