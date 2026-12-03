# Recursion: base case and the call stack

## Objectives

- Write a recursive method with a base case and a recursive step that moves toward it
- Trace the call stack of a recursive method, frame by frame, including the returns
- Explain why a missing or unreachable base case ends in StackOverflowError

## Teaching

Each time a method is called, the Java Virtual Machine pushes a new frame onto the call stack: a private area holding that call's parameters and local variables. A recursive call therefore gets its own `n`. The calling frame waits, paused in the middle of its return line, until the call it made returns. When a call returns, its frame is popped and the returned value is handed to the frame below.

A recursive method has a base case, which returns without calling itself, and a recursive step, which calls itself on a smaller problem.

The call stack while sum(3) runs Four stacked frames. main is at the bottom, then sum(3), sum(2) and sum(1), with sum(0) on top marked as the base case. Arrows on the right show the returns flowing back down: sum(0) returns 0, sum(1) returns 1, sum(2) returns 3 and sum(3) returns 6. sum(0): base case sum(1): n = 1 sum(2): n = 2 sum(3): n = 3 main returns 0 returns 1 returns 3 returns 6

Calls push frames upward until the base case; each return pops one frame and hands its value down. Text version: `main` calls `sum(3)`, which calls `sum(2)`, `sum(1)` and `sum(0)`; `sum(0)` returns 0, then `sum(1)` returns 1 + 0 = 1, `sum(2)` returns 2 + 1 = 3 and `sum(3)` returns 3 + 3 = 6.

To write a recursive method, first decide the base case: the simplest input you can answer directly. Then write the recursive step so that every call moves toward it. Here, use an `int n` parameter, the base case `n == 0`, and the step `n - 1`.

If the base case is missing, or the step never reaches it (such as passing `n + 1`), every call pushes another frame. The stack has a limited size, so the program ends with `java.lang.StackOverflowError`, which Java throws when an application recurses too deeply.

## Recap

- A recursive method has a base case that returns directly and a recursive step that calls itself on a smaller problem.
- Every call pushes a frame with its own parameters; every return pops it and hands the value to the waiting frame below.
- A missing or unreachable base case keeps pushing frames until the stack runs out: `StackOverflowError`.

The Quick reference keeps this syntax handy.

## Cheat sheet

People wait in a queue and the last person wants to know how many people stand ahead. They ask the person in front, who asks the person in front of them, and so on. The person at the very front answers "nobody". Each answer then travels back down the queue, with every person adding one before passing it on.

Each waiting person is a frame, and the front of the queue is the base case.

Step until the status line says that `sum` returns 1, then look at the Call stack pane at that exact step. Count only the `sum` frames, not `main`, and remember that the frame for `sum(0)` was popped when it returned, one step earlier.

Optional time: about 5 minutes, in addition to the required activity.

Success criteria: Write a recursive method that counts the digits of a positive `int` (for example 4096 has 4 digits) using `/ 10`, and test it with 7, 10 and 4096.

Start with an `if` that tests for the simplest input, `n == 0`, and returns an answer directly inside it. After that `if`, call the method itself with `n - 1`, and combine that result with `n` or print `n`. Afterwards, try `n + 1` and press Run to see why direction matters.

Quick reference Close Cheat sheet Recursion terms from this topic, with the sum example Command or syntaxWhat it doesExample Base caseAnswers the simplest input directly, without calling itself`if (n == 0) { return 0; }` Recursive stepCalls itself on a smaller problem`return n + sum(n - 1);` FrameOne call's parameters and local variables on the call stack`sum(2)` waits for `sum(1)` `StackOverflowError`Thrown when calls never reach a base case and the stack runs outa step that passes `n + 1` The practice compiler reads one class `Main`. It stops a runaway recursion sooner than a full JDK does, with the same `StackOverflowError`.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-10-16.

- Java Virtual Machine Specification SE 25, Chapter 2 (2.5.2 Java Virtual Machine Stacks, 2.6 Frames)
- Java Language Specification SE 25, Chapter 15 (15.12.4 Run-Time Evaluation of Method Invocation)
- Java SE 25 API: java.lang.StackOverflowError

## Static interaction alternatives

### predict

Question: static int sum(int n) { if (n == 0) { return 0; } return n + sum(n - 1); } then System.out.println(sum(3)); What does it print? Options: 6; 3; 0; it never stops and ends in StackOverflowError. Answer: 6. sum(0) returns 0, so sum(1) is 1 + 0, sum(2) is 2 + 1 and sum(3) is 3 + 3 = 6.

### explore

Tracer on a 12-line program: sum(int n) returns 0 when n == 0, otherwise it returns n + sum(n - 1); main prints sum(3). Controls: Step back, Step and Back to start; panes show the call stack with a frame count, the variables in the top frame and the console output.

### explore

Question: when sum(1) is about to return 1, how many sum frames are on the stack? Options: 1; 2; 3; 4.

### explore

Practice editor. Starter, Main.java: a TODO above main to add a static method with one int n, base case first, then a call of itself with n - 1; inside main, a TODO to call your method with 3 or more and print the result. Run it: the call must go at least 3 calls deep, finish without StackOverflowError and print output.
