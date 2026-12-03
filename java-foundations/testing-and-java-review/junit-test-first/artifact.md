# Unit tests with JUnit, written test-first: arrange, act, assert, assertThrows

## Objectives

- Write a failing JUnit test before the code, then make it pass
- Structure a test as arrange, act and assert with assertEquals and assertTrue
- Test that code throws the expected exception with assertThrows

## Teaching

A unit test is a small method that checks one behavior. In JUnit you mark it with `@Test` and give it a `void` return type; it may leave out `public`, but it must not be `private`.

Write it in three parts:

| Part | What it does |
| --- | --- |
| Arrange | Create the object and inputs. |
| Act | Call the one method being tested. |
| Assert | Compare the result with `assertEquals(expected, actual)`, or check a condition with `assertTrue(condition)`. |

Test-first means writing that test before the code. Run it and watch it fail (red), which proves it can catch the missing behavior. Then write just enough code to make it pass (green).

Some behavior is “this call must be refused”. `assertThrows(ExpectedType.class, () -> call)` runs the code inside the lambda and passes only if it throws that exception type or a subtype. It fails when nothing is thrown or when a different type is thrown, and it returns the exception so you can check its message.

The lambda matters: written as `() -> ticket.cancel()`, the call happens inside `assertThrows`. A bare call on the line before would throw first and stop the test with an error.

For example, `assertThrows(ArithmeticException.class, () -> divide(1, 0));` passes when dividing by zero throws.

## Recap

- A JUnit test is a non-private `void` method marked `@Test`; static imports from `Assertions` give you `assertEquals`, `assertTrue` and `assertThrows`.
- Arrange the objects, act with one call, then assert: `assertEquals(expected, actual)` puts the expected value first.
- Test-first: write the test, watch it fail (red), then write just enough code to pass (green).
- `assertThrows(Type.class, () -> call)` passes only when the lambda throws that type or a subtype, and returns the exception.

The Quick reference keeps this syntax handy.

## Cheat sheet

Before cutting a shelf to length, a carpenter pencils a mark on the wall where it must end. Each trial fit shows the gap until the board finally meets the mark, and then the job is done.

A failing test is that pencil mark: it states the goal first, and the work is finished when the code meets it.

Inside the braces of `class WalletTest`, under its TODO. Start with the annotation `@Test` on its own line, then a method header such as `void depositAddsToBalance()` with an empty pair of braces; the three parts go inside.

Another hint Another hint, 2 of 3 for Activity 2

Inside your new test method. Arrange: declare a `Wallet` variable set to a new `Wallet`. Act: on the next line, call `deposit` on that variable with a positive number you choose.

Another hint Another hint, 3 of 3 for Activity 2

The last line of your test, and later the body of `deposit`. Assert with `assertEquals`: the amount you deposited is the expected value, and calling `balance()` on the same wallet is the actual. After the red run, make `deposit` add its parameter to the `balance` field.

The body of `withdrawingTooMuchIsRefused` inside `class AccountTest`. Arrange an `Account` opened with a small balance, such as 100, so that some withdrawal is clearly too large.

Another hint Another hint, 2 of 2 for Activity 3

The assert line of that test. Call `assertThrows` with the exception class from `withdraw`’s `throw` statement followed by `.class`, then a lambda `() ->` that calls `withdraw` with more than the balance.

Optional time: about 3 minutes, in addition to the required activity.

In the same editor, add a second test that keeps the exception `assertThrows` returns and checks its message with `assertEquals`.

Success criteria: Both tests pass, and the second one fails if you change the expected message text by one letter.

Quick reference Close Cheat sheet JUnit syntax from this topic, with generic examples Command or syntaxWhat it doesExample `import org.junit.jupiter.api.Test;` `import static org.junit.jupiter.api.Assertions.*;`Brings in `@Test` and the assertionsThe first two lines of a test file `@Test`Marks a `void`, non-private method as a test`@Test void addsTax() { … }` `assertEquals(expected, actual)`Fails when the two values differ; expected first`assertEquals(120, total);` `assertTrue(condition)`Fails when the condition is false`assertTrue(total > 100);` `assertThrows(Type.class, () -> call)`Passes only when the call throws that type or a subtype; returns the exception`assertThrows(IllegalArgumentException.class, () -> price.withTax(-1));` The practice runner on this page reads a small Java subset: classes and interfaces with fields, constructors and methods; `if`/`else`, for-each over a `List`, `return` and `throw`; `String`, `int`, `long`, `double`, `boolean`, `List` and `Map`; and lambdas. It knows JUnit Jupiter `@Test`, `@BeforeEach` and the common `Assertions` methods. Anything else shows Not supported here: that is a limit of this page, not a claim that the Java is wrong. Error is used only where javac or JUnit certainly rejects the code. It is not javac or the JUnit Platform: it runs tests in source order (JUnit itself does not promise an order), shortens failure messages, and does not perform every compile-time check. Confirm real projects with Maven or your IDE.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-12-03 (JUnit 6.1.3). The practice runner imitates JUnit Jupiter for a small Java subset; it is not the JUnit Platform.

- JUnit User Guide: Test Classes and Methods
- JUnit User Guide: Assertions
- JUnit API: Assertions
- JUnit User Guide: Test Execution Order

## Static interaction alternatives

### predict

Question: a bug means counter.total() returns 3 after two scans. The test creates a Counter, calls scan() twice and then assertEquals(2, counter.total()). What does JUnit report? Options: the test passes, because assertEquals only checks that both values are numbers; the test fails: expected: <2> but was: <3>; the test fails: expected: <3> but was: <2>; the test does not compile, because total() has a bug. Answer: the test fails: expected: <2> but was: <3>. The first argument is the expected value and the second is the actual value the code produced.

### explore

Practice JUnit editor. WalletTest.java holds a Wallet class whose deposit method is empty, with a TODO to add amount to balance after the test fails, and an empty WalletTest class with a TODO to write one @Test method: arrange, act, assert. Task: write one @Test method that arranges a new Wallet, acts by calling deposit with a positive amount and asserts balance() with assertEquals or assertTrue; run it and see it fail because deposit is empty; then write deposit so it adds amount to balance and run again until the test passes. Checks: arrange, act and assert appear in order and the test fails while deposit is empty; every test passes with your deposit, and the checker's own tests with other amounts also pass.

### explore

Practice JUnit editor. Account.java (read-only) has a withdraw method that throws IllegalStateException with the message insufficient funds when the amount is greater than the balance. AccountTest.java starts with one empty test method, withdrawingTooMuchIsRefused, with a TODO to arrange an Account with an opening balance and a TODO to use assertThrows to check that a too-large withdrawal is refused. Checks: the test arranges an Account; assertThrows uses IllegalStateException.class with a lambda calling withdraw, the test passes, and it fails if withdraw did nothing.
