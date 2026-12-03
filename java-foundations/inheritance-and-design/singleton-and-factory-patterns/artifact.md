# Singleton and factory patterns

## Objectives

- Recognize a singleton and explain the risk of hidden global state
- Recognize a static factory method and explain what it hides from the caller
- Decide when passing a dependency in is simpler than using a singleton

## Teaching

Both patterns take object creation away from `new` at the call site. A singleton always hands back the same object; a factory decides what to hand back.

A singleton allows exactly one instance: a `private` constructor, a `static final` field holding the instance, and a static method such as `getInstance()`. An `enum` with one constant is the simplest single-instance form.

A static factory method is a static method that returns an object, such as `List.of(1, 2)`, `Integer.valueOf(42)` or `Money.ofDollars(3)`. Unlike a constructor it has a descriptive name, and it may return a cached object or a subtype without the caller knowing.

```
class Counter {
    private static final Counter
        INSTANCE = new Counter();
    private int count;
    private Counter() { }
    static Counter getInstance() {
        return INSTANCE;
    }
    int next() { return ++count; }
}
```

A singleton is global state in disguise: any code can reach it, so a change in one place silently affects another, and a test cannot swap it. Passing the object in through a constructor makes the dependency visible and replaceable.

A factory method is a named doorway. Callers ask for what they mean; the class decides how to build it.

`Money` stores cents, and its constructor is `private`, so other classes cannot call `new Money(...)` and pass dollars by mistake. A static factory method, declared `static` and returning `Money`, is the public way in.

`Money.ofDollars(3)` says what the number means and hides how the amount is stored. If `Money` later stores its value differently, callers do not change.

## Recap

- A singleton has a private constructor, one stored instance and a static accessor; a one-constant `enum` is the simplest form.
- A singleton with changing state is hidden global state: one part of a program can silently affect another, and tests cannot swap it.
- A static factory method, such as `List.of` or `Money.ofDollars`, names the creation and hides which object, class or representation the caller gets.
- Passing a dependency in through a constructor is usually simpler than a singleton: it is visible and replaceable.

The Quick reference keeps these patterns handy.

## Cheat sheet

An office has one shared whiteboard in the corridor. Anyone can write on it or wipe it, so a note left on Monday may be gone by Tuesday, and nobody can tell who changed it. Each team's own notebook, handed to whoever needs it, has no such surprises.

A singleton with changing state is the shared whiteboard; passing an object to whoever needs it is the notebook.

The code shown above the three buttons. Look for how the object is obtained: a direct `new` call is neither pattern; a static method returning an object is a factory; a design that only ever allows one instance is a singleton.

Optional time: about 4 minutes, in addition to this topic's time.

Turn `Counter` from activity 1 into an ordinary class with a public constructor, and pass one `Counter` to the two parts that should share it and a separate one to a third part that should not.

Success criteria: the shared parts print `1 2`, the separate part prints `1`, and you can point to the line where each part receives its counter.

The first `TODO`, between the constructor and `toString()`. Declare a method that `main` can call on the class itself, without an object: it needs the keyword `static`, the return type `Money`, the name `ofDollars` and one `long` parameter.

Another hint Hint 2 of 2 for Activity 4

The body of `ofDollars`, at the second `TODO`. Inside the class, the private constructor is allowed. Call it with the amount converted from dollars to cents, which is 100 cents per dollar.

Quick reference Close Cheat sheet Singleton and static factory forms from this topic FormWhat it looks like Singleton`private` constructor, `static final INSTANCE`, `getInstance()` Single-instance enum`enum Registry { INSTANCE; }` Static factoryA `static` method, often named `of...`, `from...` or `valueOf`, that returns an object of its class Library factories`List.of(...)`, `Integer.valueOf(...)` The practice compiler on this page models only the Java this task uses: your `Money` class with two fixed lines of `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language and API facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin). The risks of singletons and the advice to pass dependencies in are widely taught design practice rather than rules stated in these references; the Java mechanics shown are.

- Dev.java: Enums
- JLS 25, chapter 8: Classes
- List (Java SE 25 API)
- Integer (Java SE 25 API)

## Static interaction alternatives

### predict

Question: Counter keeps one private static final instance and returns it from getInstance(); next() returns ++count. Two unrelated parts of the program each call Counter.getInstance().next() and store the result in a and b. What does System.out.println(a + " " + b) print? Options: 1 1; 1 2; 2 2; a compile error because the constructor is private. Answer: 1 2. Both parts share the same object and its count, and a stores 1 before the second call runs.

### drag

Sorting activity. A class with a private constructor, a private static final INSTANCE field and static getInstance(): singleton. enum Registry { INSTANCE; }: singleton. List.of(1, 2, 3): static factory method. Integer.valueOf(42): static factory method, which may return a cached object. Money.ofDollars(3): static factory method. new ArrayList<>(): neither, a constructor call. new Greeter(new SystemClock()): neither, a constructor call that passes a dependency in.

### mcq

Question: ReportService.run() calls Database.getInstance() to load data; tests must run against a small in-memory database. What is the simplest change? Options: add Database.setInstanceForTests(...) and reset it after each test; give ReportService a constructor that takes the database and pass an in-memory one in the tests; add a second singleton TestDatabase.getInstance() and an if that picks one; keep the singleton and test against the real database. Answer: give ReportService a constructor that takes the database. Retry: Checkout reads ShippingRates.getInstance() and one program now runs two stores whose shipping rates differ; pass each Checkout the ShippingRates object for its own store.

### explore

Practice editor. Starter, Money.java: a private final long field cents, a private constructor Money(long cents), a TODO to add a static method ofDollars that takes a long dollars, a TODO to return a new Money holding that amount in cents, and toString() returning cents plus the word cents. main runs Money m = Money.ofDollars(3); System.out.println(m); and the expected output is 300 cents. The starter does not compile: cannot find symbol, method ofDollars. Without static, main cannot call the method on the class: non-static method cannot be referenced from a static context.
