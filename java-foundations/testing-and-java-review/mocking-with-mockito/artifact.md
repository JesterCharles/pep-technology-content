# Mocking with Mockito

## Objectives

- Create a mock and stub a method with when(...).thenReturn(...)
- Verify that a method was called with expected arguments
- Decide when a hand-written fake is clearer than a mock

## Teaching

A mock is quick when the test cares about one or two calls: a payment that succeeds, a receipt that must be sent. Each extra call the code makes needs another `when` line, though, and every `verify` ties the test to how the code works inside.

When the dependency stores data that the code saves and then reads back, a hand-written fake usually reads more clearly: it simply remembers, and the test asserts on results. Mockito’s own documentation warns that over-specified interaction checks make tests harder to maintain.

Mockito builds stand-ins for you. `mock(Mailer.class)` creates a mock that remembers every call made to it. Two tools then do the work:

- Stub a result: `when(rates.rate("EUR")).thenReturn(1.25);` makes that call return 1.25 from now on.
- Verify a call: `verify(audit).record("refund", 30);` fails the test unless that method was called with exactly those arguments. Add `times(2)` or `never()` as a second argument to `verify` to check a count.

Use `verify` for calls whose effect you cannot see in a return value, such as sending a message.

## Recap

- `mock(Type.class)` creates a stand-in; unstubbed methods return defaults such as `false`, `0`, `null` or an empty collection.
- `when(call).thenReturn(value)` stubs a result; `verify(mock).method(args)` checks a call happened with those arguments, once by default.
- `verify(mock, never())` and `verify(mock, times(n))` check other counts; with argument matchers, every argument must be a matcher.
- Prefer a hand-written fake when the code saves and reads back data; prefer a mock for one or two fixed answers or outgoing calls.

The Quick reference keeps this syntax handy.

## Cheat sheet

The sentence describing how `CartService` uses the repository. Count how many saves and finds the test triggers, and notice that each find must return what the previous save stored.

A stage rehearsal uses a stand-in actor who reads cue cards: when asked a question, they give the scripted reply. Afterwards, the director checks the notebook to confirm the lead actually handed over the letter at the right moment.

The scripted reply is stubbing; checking the notebook afterwards is verification.

Optional time: about 3 minutes, in addition to the required activity.

Add a second test where `charge` is stubbed to return `false`. Assert that `pay` returns `false` and verify that `send` was `never()` called with any arguments, using `anyString()` for both.

Success criteria: Both tests pass, and the second fails if you change `never()` to `times(1)`.

The blank line under the first TODO. The `gateway` field above the test shows how a mock is created. Do the same for the other interface that `Checkout` needs.

Another hint Another hint, 2 of 3 for Activity 3

The blank line under the second TODO. A stub names one exact call and the answer to give. Read `pay` to see which call it makes on the gateway with your card and amount, and which answer lets the payment go through.

Another hint Another hint, 3 of 3 for Activity 3

The blank line under the last TODO. Verification comes after the act. Read `pay` again to work out which address and receipt text it sends for your values, then check that the mailer received exactly those.

Quick reference Close Cheat sheet Mockito calls for creating, stubbing and verifying a mock, with generic examples Command or syntaxWhat it doesExample `import static org.mockito.Mockito.*;`Brings in `mock`, `when`, `verify`, `times`, `never` and the matchersA line at the top of a test file `mock(Type.class)`Creates a stand-in that remembers every call`RateSource rates = mock(RateSource.class);` `when(call).thenReturn(value)`Stubs a result: that call returns the value from now on`when(rates.rate("EUR")).thenReturn(1.25);` `verify(mock).method(args)`Fails unless that call happened with those arguments, once by default`verify(audit).record("refund", 30);` `verify(mock, times(n))`, `verify(mock, never())`Checks another count; with matchers, every argument must be a matcher`verify(audit, times(2)).flush();` `verify(audit, never()).record(anyString(), anyInt());` The practice runner on this page reads a small Java subset: classes and interfaces with fields, constructors and methods; `if`/`else`, for-each over a `List`, `return` and `throw`; `String`, `int`, `long`, `double`, `boolean`, `List` and `Map`; and lambdas. It knows JUnit Jupiter `@Test`, `@BeforeEach` and the common `Assertions` methods, plus Mockito `mock`, `when`/`thenReturn`, `verify`, `times`, `never` and a few argument matchers, for interfaces only. Anything else shows Not supported here: that is a limit of this page, not a claim that the Java is wrong. Error is used only where javac or JUnit certainly rejects the code. It is not javac or the JUnit Platform: it runs tests in source order and shortens its messages. Confirm real projects with Maven or your IDE.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-12-03. The Mockito site links its current API documentation on javadoc.io (mockito-core 5.24.0); the older javadoc copy on site.mockito.org shows version 2.2.7 and was not used. The practice runner imitates Mockito interfaces only and shortens its messages.

- Mockito home page
- Mockito 5 API: Mockito
- JUnit User Guide: Assertions

## Static interaction alternatives

### predict

Question: mock(...) comes from Mockito and creates a stand-in object for the PaymentGateway interface, whose method is boolean charge(String card, int cents). Nothing has told the mock what charge should return. A test calls gateway.charge with card 4111 and 500 cents and prints the result. What is printed? Options: true; false; a NullPointerException; a compile error, because the interface has no method body. Answer: false. An unstubbed Mockito method returns a default value, and for a boolean that is false.

### mcq

Which test double makes this test clearest? Options: a Mockito mock, with a when(repository.find(id)) line for each of the three states the cart passes through; a hand-written in-memory fake repository that stores carts in a Map; a mock with verify(repository, times(3)).save(cart) and no assertion on the total; the production database, so the test needs no double. Answer: the in-memory fake. It remembers each save, so every find returns the latest cart and the test only asserts on the final total.

### explore

Practice JUnit editor with Mockito. Read-only production code, Checkout.java: interfaces PaymentGateway (boolean charge(String card, int cents)) and Mailer (void send(String to, String text)), and Checkout, whose pay(card, cents, email) charges the card and, when the charge succeeds, sends email the text Paid followed by the cents, then returns true. CheckoutTest.java has a mock gateway field and one empty test, paidOrderSendsReceipt, with four TODOs. Task: create a mock Mailer, stub the gateway so the charge that pay makes succeeds, build a Checkout from both mocks and assert that pay reports success, then verify that the mailer was sent the receipt pay builds; the learner chooses the card, amount and address. Checks: each step runs; the assertion fails if pay reports failure; the test passes, and it fails if pay does nothing or never sends the receipt.
