# Writing methods: parameters and return values

## Objectives

- Declare a method with typed parameters and a return type, and call it with matching arguments
- Return a compatible value on every path that can finish normally, and use void when nothing is returned
- Extract a repeated block of code into a well-named method

## Teaching

When the same steps appear in several places, extract them into one well-named method and call it from each place. The behavior must not change: the extracted method receives what varies as parameters and returns what the caller needs. This code repeats one calculation three times:

```
System.out.println(2 * 3 + 5);
System.out.println(4 * 3 + 5);
System.out.println(7 * 3 + 5);
```

Each line multiplies a quantity by a price of 3 and adds a fee of 5. Only the quantity changes, so it becomes the parameter. A value-returning method must not finish by running off the end of its body; a path that throws, or never finishes, needs no `return`. In the candidate on the right that returns only when `qty > 0`, the other path falls off the end, so it still needs one.

A method declaration names a job once so the program can call it many times. Read `static int computeArea(int width, int height)` from left to right:

| Part | In the header | What it tells you |
| --- | --- | --- |
| Return type | `int` | The type of value the method hands back |
| Name | `computeArea` | By convention it starts with a lowercase verb |
| Parameter list | `(int width, int height)` | Each parameter has its own type and name |

A call such as `computeArea(3, 4)` must pass one argument per parameter, in order, of a compatible type. Inside the body, `return width * height;` ends the method and sends the value back. A method that sends nothing back, such as one that only prints, uses `void` as its return type. In a non-`void` method, every path that can finish normally must reach a `return` with a compatible value; otherwise javac reports `missing return statement`. A path that ends by throwing an exception, or that can never finish, needs no `return`.

## Recap

- A method header gives the return type, the name and a typed parameter list; a call passes matching arguments in order.
- `return` ends the method and hands a value back; `void` means nothing is handed back.
- In a non-`void` method, every path that can finish normally must return a compatible value, or javac reports `missing return statement`; a path that throws or never finishes needs no `return`.
- Extract repeated steps into one well-named method: what varies becomes parameters, and behavior stays the same.

The Quick reference keeps this syntax handy.

## Cheat sheet

Compare each candidate's header with the call `computeTotal(2)`. Rule out any candidate whose parameter list or return type cannot accept one `int` and give back a printable value.

Another hint Hint 2 of 2 for Activity 2

Now read the body of each remaining candidate. Check two things: the body computes quantity × 3 + 5, and no path can reach the end of the body without a `return`.

A café keeps one recipe card called “flat white”. A barista follows the card each time an order arrives, using the milk and beans handed over for that order, and passes a finished cup back across the counter.

A method is that card: arguments go in, the body runs, and one returned value comes back.

Optional time: about 4 minutes, in addition to the required activity.

Success criteria: In your own IDE, not this graded editor, write an `int` method whose only statement throws an exception, confirm that javac accepts it without a `return`, and explain why in one sentence.

Start on the blank lines above `main`: write `static`, a return type such as `int`, a name, then parentheses holding one type-and-name pair. Return the shared calculation from the first method, print a call of it inside the `void` method, then call the `void` method with each line's quantity.

Quick reference Close Cheat sheet Java method syntax from this topic, with generic examples Command or syntaxWhat it doesExample `static type name(type p, …)`Declares a method: return type, name, typed parameters`static int computeArea(int width, int height)` `return value;`Ends the method and hands the value back`return width * height;` `void`The method hands nothing back`static void banner(String title)` `name(arguments)`Calls a method: arguments match by count, order and type`int a = computeArea(3, 4);` The practice compiler on this page reads small programs with `static` methods. Real Java has much more.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-10-16. The practice tasks' printed values and javac messages were compared with a JDK 25.0.5 run on 2026-12-02.

- Dev.java: Defining Methods
- JLS SE 25, chapter 8: Classes (§8.4 method declarations, §8.4.7 method body)

## Static interaction alternatives

### predict

Question: static int computeArea(int w, int h) returns w * h. In main: int a = computeArea(3, 4); then System.out.println(a + computeArea(2, 5)); What does the last line print? Options: 1210; 22; 12; nothing, because computeArea has no println. Answer: 22. computeArea(3, 4) returns 12, so a is 12; computeArea(2, 5) returns 10; 12 + 10 is 22.

### mcq

Question: Which extracted method keeps the behavior? Option A: static void computeTotal(int qty) { return qty * 3 + 5; }. Option B: static int computeTotal(int qty) { if (qty > 0) { return qty * 3 + 5; } }. Option C: static int computeTotal(int qty) { return qty * 3 + 5; }. Option D: static int computeTotal(int qty, int fee) { return qty * 3 + fee; }.

### explore

Practice editor. Starter, Main.java: a TODO above main to declare a method that takes a quantity and returns its price, a TODO to declare a void method that prints that price for one quantity, and inside main a TODO to call the void method for 2, 4 and 7, above three lines that print 2 * 3 + 5, 4 * 3 + 5 and 7 * 3 + 5. Expected output: 11, 17 and 26, one per line. The check also calls both methods with their own values.
