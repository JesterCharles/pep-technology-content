# Pass-by-value

## Objectives

- Predict that reassigning a primitive parameter leaves the caller's variable unchanged
- Predict that reassigning a String parameter inside a method leaves the caller's variable referring to its original String
- Explain that Java passes every argument by value, and that for an object the value copied is the reference

## Teaching

Each method call gets its own frame: a private set of local variables, including its parameters. When a method is called, Java evaluates each argument and copies the resulting value into the matching parameter of the new frame. This is pass-by-value.

A `String` variable holds a reference to a `String` object, and `String` objects are constant: their text never changes. So `name = "Dog"` inside a method points that method's own `name` at a different `String`; the caller's variable still refers to the original one.

An array is an object that holds several values; `scores[0]` is its first element. A variable such as `int[] scores` holds a reference to that object, not the object itself.

Java passes every argument by value. For an object, the value copied into the parameter is the reference. Both frames then refer to the same object, so a change made through the parameter, like `values[0] = 42`, is visible to the caller. Reassigning the parameter itself, like `values = new int[3]`, only redirects the method's copy of the reference. The tracer shows each reference as `ref #` with a number, so you can see when two variables share one object.

## Recap

- Every call copies each argument's value into a new frame's parameter: Java passes every argument by value.
- Reassigning a primitive or `String` parameter changes only the method's copy; the caller's variable is unchanged.
- For an object such as an array, the copied value is the reference: changes through it are shared, but reassigning the parameter is not.

The Quick reference keeps these cases handy.

## Cheat sheet

You read your phone number aloud and a friend writes it on a napkin. Later they cross it out and write a different number on the napkin. Your phone, and the number on your own contact card, are unchanged: only their copy was rewritten.

A parameter is the napkin copy: reassigning it never rewrites the caller's variable.

Step until the call stack shows `rename` on top. Read the Variables pane: the new frame has its own `name`, holding the value copied from `pet`.

Another hint Hint 2 of 2 for Activity 2

Step past line 3 and then back into `main`. Compare the top frame's `name` with `pet` once `main` is on top again.

In the tracer, compare `scores` in `main` with `values` in `setFirst`. Notice that both show the same `ref #` number, so they refer to one array.

Another hint Hint 2 of 2 for Activity 3

Now read the first line of `replace`, `values = new int[] {7, 7, 7};`. Ask whether, after that line, `values` still refers to the array that `scores` refers to.

Quick reference Close Cheat sheet What a method's assignment to its parameter does to the caller MethodEffect on the caller `void a(int n) { n = 9; }`Caller unchanged `void b(String s) { s = "x"; }`Caller unchanged `void c(int[] arr) { arr[0] = 9; }`Caller sees the change `void d(int[] arr) { arr = new int[1]; }`Caller unchanged The tracer's `ref #` numbers are practice labels for object identity, not values a real JVM prints.

## Sources

Checked against these live sources on 2026-10-16; the tracer's steps and values come from the page's practice interpreter.

- Dev.java: Calling Methods and Constructors (Passing Information to a Method or a Constructor)
- Java Language Specification SE 25, Chapter 15 (15.12.4.2 Evaluate Arguments, 15.12.4.5 Create Frame)
- Java Language Specification SE 25, Chapter 4 (4.3.1 Objects)
- Java SE 25 API: java.lang.String

## Static interaction alternatives

### predict

Question: a method static void bump(int n) runs n = n + 1;. main sets int count = 5;, calls bump(count); and prints count. What does the program print? Options: 5; 6; A compile error, because a parameter cannot be assigned; 1. Answer: 5. The call copies the value 5 into the parameter n, and n = n + 1 changes only that copy.

### explore

Tracer on an 11-line program: rename(String name) runs name = "Dog"; and prints inside: plus name; main sets String pet = "Cat";, calls rename(pet); and prints after: plus pet. Controls: Step back, Step and Back to start; panes show the call stack, the variables in the top frame and the console output.

### mcq

Question: Which variable does name = "Dog" change? Options: both name and pet, because they refer to the same String; only rename's own parameter name; the text of the "Cat" object, which becomes "Dog"; nothing, because assigning to a String parameter does not compile.

### explore

Tracer on a 10-line program: setFirst(int[] values) runs values[0] = 42;; main sets int[] scores = {1, 2, 3};, calls setFirst(scores); and prints scores[0]. Controls: Step back, Step and Back to start; panes show the call stack, the variables in the top frame with each array's ref number, and the console output.

### mcq

Question: What does the replace version print? Options: 1; 8; 7; 42.
