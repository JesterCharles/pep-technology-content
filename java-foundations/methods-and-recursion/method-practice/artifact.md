# Method practice

## Objectives

- Decompose a small problem into methods with clear inputs and outputs
- Test a method by calling it with ordinary, boundary and invalid inputs and checking the results
- Refactor duplicated code into one reusable method without changing behavior

## Teaching

A method is easy to test when it has clear inputs (its parameters) and one clear output (its return value). Test it by calling it and comparing each result with the result you expected. Choose three kinds of input:

| Kind | What it is | Example score |
| --- | --- | --- |
| Ordinary | A typical value | 85 |
| Boundary | A value at the edge where behavior changes; off-by-one bugs live here | 0, 100, 80 or 90 |
| Invalid | A value the method must reject | -1 or 101 |

Decomposing a problem means giving each part its own method with clear inputs and one output. When the same steps are duplicated, extract them into one method and call it twice. A refactor must keep the behavior: the same inputs must still print the same results, so run your tests before and after.

The starter repeats a price rule, 2 off any total over 10, for two input pairs and prints 10 twice. Move the shared steps into one method, then compare the refactored output with those two known results.

## Recap

- Decompose a problem into methods with clear inputs (parameters) and one clear output (the return value).
- Test a method with ordinary, boundary and invalid inputs, comparing each result with what you expected.
- Refactor duplicated code into one method, then re-run the same tests to show the behavior did not change.

The Quick reference keeps this syntax handy.

## Cheat sheet

Before trusting a new kettle, you boil a normal cupful, then fill it right to the max line, then switch it on empty to make sure it refuses to heat. Three quick tries tell you far more than ten normal cupfuls would.

Ordinary, boundary and invalid inputs are the cupful, the max line and the empty kettle.

Optional time: about 5 minutes, in addition to the required activity.

Success criteria: Add a test that shows a bug if the condition were written `score > 90` instead of `score >= 90`, and explain in a comment which input exposes it.

Read the two `if` conditions that compare the score with 90 and 80, and the first one that rejects scores. Pick a boundary from a number in one of those conditions, an ordinary score well between them, and an invalid score outside 0 to 100. Write each test as `System.out.println(…)` around a call with your number, adding a short text label with `+` so you can match each line to its expectation.

Add a method above `main`: the two values that vary between the blocks, the quantity and the unit price, become its typed parameters. Move the multiplication, the boundary decision and the returned price into the new method, then replace each old block with one printed call that keeps its original pair of numbers.

Quick reference Close Cheat sheet Method syntax and testing ideas from this topic, with generic examples Command or syntaxWhat it doesExample `static int name(int a, int b)`Declares a method: two inputs in, one `int` back`static int area(int w, int h)` `return value;`Hands the result back to the caller`return w * h;` `System.out.println("label -> " + call);`One test: prints a call's result next to a label`System.out.println("4 x 5 -> " + area(4, 5));` Ordinary, boundary, invalidThree kinds of test inputA typical value; a value where behavior changes; a value the method must reject The practice compiler on this page reads one class `Main` with `static` methods, `if`, loops, `int`, `double`, `boolean` and `String`.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-10-16.

- Dev.java: Defining Methods
- Dev.java: Calling Methods and Constructors
- Java Language Specification SE 25, Chapter 8 (8.4 Method Declarations)
- Java Language Specification SE 25, Chapter 15 (15.17.2 Division Operator /)

## Static interaction alternatives

### predict

Question: static double average(int a, int b) { return (a + b) / 2; } then System.out.println(average(90, 85)); What does it print? Options: 87.5; 87.0; 87; a compile error. Answer: 87.0. 90 + 85 is 175, and 175 / 2 is integer division, giving 87, which the double return type widens to 87.0.

### explore

Practice editor. Starter, Main.java: a method static String letterGrade(int score) that returns invalid for a score below 0 or above 100, A from 90, B from 80, and C or below otherwise. In main, three TODOs, each above a blank line: print letterGrade for an ordinary score, for a boundary score, and for an invalid score. The method must stay unchanged.

### explore

Practice editor. Starter, Main.java: a TODO above main to add one static int method that takes a quantity and a unit price; in main, a TODO to replace both blocks with printed calls of your method, above two duplicated blocks: int priceA = 3 * 4; if priceA is over 10, subtract 2; print priceA; then the same for priceB with 5 * 2. Expected output: 10, then 10. The check also calls your method with other quantities and prices, so it must keep the rule exactly.
