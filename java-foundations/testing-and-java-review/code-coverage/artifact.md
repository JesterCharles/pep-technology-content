# Reading: code coverage

## Objectives

- Read a JaCoCo report for line and branch coverage
- Explain why high coverage does not prove code is correct
- Find an untested branch and add a test for it

## Teaching

Coverage tells you what ran, not whether the result was right. A test that calls a method and checks nothing still executes every line it reaches, so the report turns green.

A wrong expected value is just as invisible: coverage counts the line the same way whether the assertion is correct, wrong or missing. Use coverage to find code no test reaches; use assertions, and tests that fail when you break the code on purpose, to judge correctness.

JaCoCo is a coverage tool for Java. During a test run it records what executed, then its HTML report colors each source line. Lines with an `if` or `switch` also get a diamond for branch coverage.

| Color | Line | Diamond on `if` or `switch` |
| --- | --- | --- |
| Green | All of the line’s instructions ran | Every branch was taken |
| Yellow | Only some instructions ran | Some branches were taken |
| Red | None of them ran | No branch was taken |

A hint such as “1 of 2 branches missed” tells you which test is still to write. To raise branch coverage, add a test whose inputs send a decision the other way, and still assert the expected result.

## Recap

- JaCoCo marks lines green (all instructions ran), yellow (some ran) or red (none ran).
- Branch coverage counts the outcomes of each `if` or `switch`; “1 of 2 branches missed” means one outcome was never taken.
- To cover a missed branch, add a test whose inputs take that branch, and assert the expected result.
- High coverage shows code ran, not that it is right: a test with no assertion, or a wrong one, covers lines just as well.

The Quick reference keeps this syntax handy.

## Cheat sheet

The body of `runsEveryLine`. Look for the line that would fail if `cost` returned the wrong number; ask what happens when there is none.

The body of `largeOrderShipsFree`, aimed at the first partly covered `if` line in the coverage view. Its missing side is the true branch: choose an order total that makes `orderTotal >= 50` true and work out the cost by hand before you assert it.

Another hint Another hint, 2 of 2 for Activity 3

The body of `expressOrderAddsTen`, aimed at the second `if`, on `express`. Every call so far passes `false`; in this test pass `true`, and decide what cost that order should have when you assert it.

Quick reference Close Cheat sheet Reading a coverage report, and a test written for a missed branch Report mark or syntaxWhat it means Green lineEvery instruction ran Yellow lineSome instructions ran Red lineNothing ran Diamond on `if`/`switch`Branches taken; “1 of 2 branches missed” names an outcome still untested `assertEquals(90, new Pricing().price(100, true));`A test with inputs chosen to take a missed branch, and the expected result worked out by hand The practice runner on this page reads a small Java subset: classes and interfaces with fields, constructors and methods; `if`/`else`, for-each over a `List`, `return` and `throw`; `String`, `int`, `long`, `double`, `boolean`, `List` and `Map`; and lambdas. It knows JUnit Jupiter `@Test`, `@BeforeEach` and the common `Assertions` methods. Anything else shows Not supported here: that is a limit of this page, not a claim that the Java is wrong. Error is used only where javac or JUnit certainly rejects the code. It is not javac or the JUnit Platform: it runs tests in source order and shortens its messages. Confirm real projects with Maven or your IDE.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-12-03. The practice coverage view marks statement lines and if-branches from the runner; JaCoCo measures bytecode instructions and branches, so a real report can also mark lines such as a method’s closing brace.

- JaCoCo: Coverage Counters
- JaCoCo documentation
- JaCoCo Maven plug-in
- JUnit User Guide: Assertions

## Static interaction alternatives

### predict

Question: Shipping.cost(orderTotal, express) starts the cost at 5, sets it to 0 when orderTotal is 50 or more, and adds 10 when express is true. Its only test asserts that cost(20, false) is 5. How does a coverage tool mark the line if (orderTotal >= 50) { after the test runs? Options: fully covered, the line ran; partly covered, the line ran but only one of its two branches was taken; not covered, no test reached it; not marked at all, because coverage tools ignore if lines. Answer: partly covered. With 20 the condition is false every time, so the true branch never runs.

### mcq

What does runsEveryLine prove? The test creates a Shipping, calls cost(60, true) and cost(20, false), and asserts nothing. Options: that cost returns the right value for every input, because coverage is 100%; only that both calls finish without throwing, and it would still pass if cost returned wrong numbers; nothing, because JUnit fails any test that has no assertion; that the coverage tool reports 0%, because coverage counts only assertions. Answer: only that both calls finish without throwing. With no assertion, the test passes whatever the method returns.

### explore

Practice JUnit editor with a coverage view. Shipping.cost(orderTotal, express) starts at 5, sets the cost to 0 when orderTotal is 50 or more, and adds 10 when express is true. ShippingTest.java has one passing test, smallStandardOrderPaysBaseCost, asserting that cost(20, false) is 5, which leaves the line cost = 0 and the line cost = cost + 10 not covered and each if partly covered (one of two branches). It also has two empty test methods, largeOrderShipsFree and expressOrderAddsTen, each with a TODO to choose inputs that take the untested side of an if and assert the cost expected. The coverage view below the editor marks each statement line of Shipping.java as fully, partly or not covered after the last run. Checks: each new test passes and fails when the branch it covers is broken on purpose; every test passes and runs an assertion; every line runs and both if lines show 2 of 2 branches.
