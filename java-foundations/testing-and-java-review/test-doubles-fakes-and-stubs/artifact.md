# Test doubles: fakes and stubs

## Objectives

- Replace a dependency with a hand-written fake that works in memory
- Write a stub that returns canned answers for a test
- Explain why depending on an interface makes a class testable

## Teaching

The fix: let the class receive what it depends on. `GreetingService` now asks a `Clock` interface for the hour, and the caller passes one in through the constructor, so any class that implements `Clock` will do.

A test can pass a stub: a tiny class written for the test that returns a fixed, canned answer and has no real logic. With a stub that always says hour 9, the test gives the same result at any time of day.

A stub or a fake can stand in because the service depends on an interface it receives, not on a class it creates with `new`. It cannot tell a stub or fake from the real thing, so the test chooses what to pass in. A class that creates its own dependency, like the first `greet()` reading the system clock, gives a test no way to swap it.

A canned answer is not enough when the code saves something and later asks about it, as with a store of users.

A fake is a working but simplified implementation, written by hand for tests: a fake user store can keep names in a `List` in memory instead of a database. It runs in milliseconds and needs no setup.

A fake answers later questions from what it was given earlier, not from a fixed reply. The collections you already know are enough to hold that memory.

## Recap

- A class that receives its dependencies through an interface can be tested with a stand-in; one that creates them itself cannot.
- A stub returns fixed, canned answers chosen by the test, such as hour 9.
- A fake is a simple working implementation, such as a store that keeps names in a `List` in memory.
- Use a real dependency, in an integration test, when the behavior you need to prove lives in that dependency.

The Quick reference keeps this syntax handy.

## Cheat sheet

A flight school trains pilots in a simulator. The instructor dials in a storm at a fixed moment, so every trainee meets the same weather on a calm, sunny day.

A stub works like that dial: it hands the code the exact answer the test needs, every time.

The blank line under the first TODO, above `class GreetingServiceTest`. Start the header with `class`, a name you choose such as `MorningClock`, then `implements Clock`, then braces.

Another hint Another hint, 2 of 3 for Activity 2

Inside your stub class. Copy the method from the `Clock` interface, add `public` in front because interface methods are public, and give it a body with a single `return` of a whole number below 12.

Another hint Another hint, 3 of 3 for Activity 2

Inside `greetsInTheMorning`. Pass `new` followed by your stub’s name to the `GreetingService` constructor, then compare `"Good morning"` with what `greet()` returns using `assertEquals`, expected value first.

The constructor of `SignupService` in the production code. Look at the type of the parameter it receives, and ask who decides which object is passed in.

The body of `save`, under its TODO. Call a method on the `names` field that puts the `name` parameter into the list; one statement is enough.

Another hint Another hint, 2 of 2 for Activity 4

The `return` line in `exists`. Return what the list says when you ask whether it holds the `name` parameter, instead of always returning `false`.

Quick reference Close Cheat sheet A dependency interface, a stub and a fake, with generic examples Command or syntaxWhat it doesExample `interface Name { … }`The dependency a class receives, so a test can pass in any implementation`interface RateSource { double rate(String currency); }` Stub: `class X implements Name`A canned answer: each method returns a fixed value`class FixedRates implements RateSource`, whose `rate` returns `1.25` Fake: `class X implements Name`Works in memory: it keeps what it is given in a collection`class InMemoryStock implements Stock`, whose `receive` adds to a `Map<String, Integer>` that `level` reads The practice runner on this page reads a small Java subset: classes and interfaces with fields, constructors and methods; `if`/`else`, for-each over a `List`, `return` and `throw`; `String`, `int`, `long`, `double`, `boolean`, `List` and `Map`; and lambdas. It knows JUnit Jupiter `@Test`, `@BeforeEach` and the common `Assertions` methods. Anything else shows Not supported here: that is a limit of this page, not a claim that the Java is wrong. Error is used only where javac or JUnit certainly rejects the code. It is not javac or the JUnit Platform. Confirm real projects with Maven or your IDE.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-12-03. The words fake and stub have no first-party definition in the JUnit or Mockito documentation; this page defines them as course vocabulary.

- Dev.java: Using an Interface as a Type
- JUnit User Guide: Test Classes and Methods
- JUnit User Guide: Assertions

## Static interaction alternatives

### predict

Question: this greet() method reads the real time of day itself: it returns Good morning when LocalTime.now().getHour() is below 12, otherwise Good afternoon. Its test expects the morning greeting. What happens when the build server runs the test at 15:00? Options: it passes, because JUnit sets the clock to midnight for tests; it fails, because greet() returns Good afternoon at 15:00; it does not compile, because tests cannot call code that reads the clock; it passes at any time, because the if is checked only once. Answer: it fails. The hour is 15, so the if is false.

### explore

Practice JUnit editor. Read-only production code, GreetingService.java: interface Clock with int hour(), and GreetingService, which takes a Clock in its constructor and returns Good morning when clock.hour() is below 12, otherwise Good afternoon. GreetingServiceTest.java starts with a TODO to write a stub class that implements Clock and whose hour() always returns one morning hour, and an empty test method greetsInTheMorning with a TODO to arrange a GreetingService with the stub, call greet() and assert the result. Checks: the stub's public int hour() returns a fixed whole number from 0 to 11; the test uses the stub, asserts on greet() and passes; it fails if greet() does nothing or always gives the afternoon greeting.

### mcq

Why can SignupService be tested without a database? Options: it receives the UserStore interface in its constructor, so the test can pass in a fake; JUnit swaps database classes for in-memory ones automatically; its store field is private, and tests skip private fields; a database is fast enough that no double is needed. Answer: it receives the UserStore interface in its constructor, so the test can pass in a fake. The service only calls the interface, so any implementation works, including an in-memory fake.

### explore

Practice JUnit editor. Read-only production code, SignupService.java: interface UserStore with save(String name) and exists(String name), and SignupService, which returns taken when store.exists(name) is true, otherwise saves the name and returns welcome. SignupServiceTest.java holds InMemoryUserStore, a fake with a List of names whose save body has a TODO to remember the name and whose exists has a TODO to answer from the list above return false, and a provided test expecting welcome then taken for two signups of ada. Checks: save keeps each name in the list; every test passes, and a checker-owned test on a fresh store signs up two names in turn and then each again, and finds each name welcome the first time and taken the second.
