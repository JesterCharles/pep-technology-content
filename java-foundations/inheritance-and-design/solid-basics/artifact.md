# SOLID basics: single responsibility, dependency inversion

## Objectives

- Identify a class with more than one reason to change and split it
- Make a class depend on an interface passed in through its constructor rather than on a concrete class
- Explain how dependency inversion lets a test supply a different implementation

## Teaching

A class should answer to one group of decisions. When unrelated decisions share a class, a change for one risks breaking the others.

The single responsibility principle says a class should have one reason to change. `OrderManager` has three: tax rules, email layout and storage. A typo fix in the email could break tax calculation in the same file, and the class grows with every request.

Split it so that each class owns one concern, such as `OrderPricing`, `OrderEmail` and `OrderStore`, each changed only for its own reason.

A class that creates its own concrete helper is welded to it. A class that receives an interface can work with any implementation it is given.

The dependency inversion principle says high-level code should depend on abstractions, not concrete classes. `Greeter` builds its own `SystemClock`, so it always reads the real time.

When `Greeter` receives its `Clock` instead, a test can pass a `FixedClock`, which always reports the hour it was given, and check both greetings instantly, at any time of day.

Declare the field as the `Clock` interface, without creating one, and add a constructor `Greeter(Clock clock)` that stores the clock it receives. Whoever creates a `Greeter` now decides which `Clock` it uses.

These classes are compiled with your `Greeter`:

```
interface Clock { int hour(); }
class SystemClock implements Clock {
    public int hour() {
        return java.time.LocalTime
            .now().getHour();
    }
}
class FixedClock implements Clock {
    private final int h;
    FixedClock(int h) { this.h = h; }
    public int hour() { return h; }
}
```

## Recap

- Single responsibility: give a class one reason to change; split classes whose parts change for different reasons.
- Dependency inversion: depend on an interface, such as `Clock`, and receive it through the constructor instead of creating a concrete class inside.
- Whoever creates the object chooses the implementation, so a test can pass a fixed or fake one.
- Do not split ideas that always change together into many tiny classes.

The Quick reference keeps these rules handy.

## Cheat sheet

The method shown above the three buttons. Ask who would request a change to it: finance for prices and tax, marketing for wording and layout, or the database team for storing and loading.

A wall lamp wired straight into the house can only ever be that lamp. A lamp with a plug works with any socket, and the socket works with any lamp, a heater or a phone charger, because both sides agree only on the shape of the plug.

The interface is the plug shape: the class accepts any implementation that fits it.

Optional time: about 5 minutes, in addition to this topic's time.

Write the `Siren` interface, a `LoudSiren` stub and a `FakeSiren` that remembers how many times it sounded, then change `DoorAlarm` to receive a `Siren`. Try it in any Java 25 setup you already use.

Success criteria: `DoorAlarm` never mentions `LoudSiren`, and a `main` method can pass a `FakeSiren` and print the count it captured.

The field line under the first `TODO`. Keep the type `Clock` and the name, but delete the part that creates a concrete clock, so the field waits for one to be supplied.

Another hint Hint 2 of 2 for Activity 4

The second `TODO`, between the field and `greet()`. Write a constructor named after the class whose one parameter has the interface type, and store that parameter in the field using `this.`.

Quick reference Close Cheat sheet Single responsibility and dependency inversion from this topic IdeaWhat it looks like One reason to change`OrderPricing`, `OrderEmail`, `OrderStore` Depend on the interfaceA field typed as the interface, not as a concrete class Constructor injectionThe constructor takes the dependency as a parameter and stores it Who choosesThe code that creates the object passes the implementation in The practice compiler on this page models only the Java this task uses: your `Greeter` class with the `Clock` classes and two fixed lines of `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin). Single responsibility and dependency inversion are widely taught design principles rather than rules stated in these references; the Java behavior they rely on, interface types and final fields set in constructors, is.

- Dev.java: Using an Interface as a Type
- JLS 25, chapter 8: Classes
- JLS 25, chapter 16: Definite Assignment

## Static interaction alternatives

### predict

Question: class OrderManager has double total(Order o) for tax and discount rules, String toEmailText(Order o) for the customer email layout, and void save(Order o) for the database table and columns. How many independent reasons does it have to change? Options: one, it is all about orders; three, tax rules, email layout and storage; none, it already works; as many as its lines of code. Answer: three. Finance, marketing and the database team can each require a change for its own reason.

### drag

Sorting activity. double total(Order o): OrderPricing, totals follow the tax and discount rules. String toEmailText(Order o): OrderEmail, its wording and layout change for marketing reasons. void save(Order o): OrderStore, saving follows the database tables and columns. double applyDiscount(Order o, String code): OrderPricing, discount codes are a pricing rule. Order findById(long id): OrderStore, loading an order is storage. String subjectLine(Order o): OrderEmail, the subject line is part of the email's wording.

### mcq

Question: a test must check that Greeter says Good afternoon after noon and pass whenever it runs, even at 9 in the morning; Greeter has the constructor Greeter(Clock clock). What should the test do? Options: change the computer's clock to 3 p.m. before the test; create new Greeter(new FixedClock(15)) and check greet(); call greet() repeatedly until it says Good afternoon; run the test only in the afternoon. Answer: create new Greeter(new FixedClock(15)) and check greet(). The test supplies its own Clock, so the result is the same at any time of day.

### explore

Practice editor. Starter, Greeter.java: a TODO to declare the field as a Clock without creating one, above private final Clock clock = new SystemClock(); a TODO to add a constructor that receives a Clock and stores it; and a method greet() that returns Good morning when clock.hour() is below 12 and Good afternoon otherwise. Clock is an interface with int hour(); SystemClock reads the real time; FixedClock(int h) always returns h. main prints new Greeter(new FixedClock(9)).greet() and new Greeter(new FixedClock(15)).greet(). The expected output is Good morning, then Good afternoon. The starter does not compile: main passes a clock to new Greeter(...), but Greeter has only the default constructor. A field and constructor typed as FixedClock run, but tie Greeter to one concrete class.
