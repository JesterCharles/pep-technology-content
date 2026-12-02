# Method overloading

## Objectives

- Overload a method by changing its parameter list
- Predict which overload the compiler picks for a given call, including a widening conversion
- Explain why a different return type alone cannot overload a method

## Teaching

A method's signature is its name plus its parameter types. The return type is not part of it. Two methods in one class may not have the same signature, so changing only the return type does not create an overload.

The reason is how calls are resolved: javac chooses a method from the name and the argument types alone. A call can even ignore the result, as in `size("hi");`, so the return type gives no way to tell two such methods apart.

Overloading means declaring several methods with the same name but different parameter lists: a different number of parameters, different types, or types in a different order. `Math.max(int, int)` and `Math.max(double, double)` are overloads in the Java library.

javac picks the overload at compile time from the arguments' types. An exact match wins. Otherwise it allows widening, a conversion that never loses range: `byte` → `short` → `int` → `long` → `float` → `double`, and `char` → `int`. If several overloads fit, it chooses the most specific one; if none is more specific, the call is ambiguous and does not compile.

## Recap

- Overloads share a name and differ in their parameter lists: number, types or order.
- javac picks the overload at compile time from the argument types: exact match first, then widening such as `int` → `long` → `double`, choosing the most specific fit.
- A signature is the name plus parameter types; the return type is not part of it, so a return type alone cannot overload.

The Quick reference keeps this syntax handy.

## Cheat sheet

Write out the signature of each method: its name plus its parameter types. Compare the two signatures you wrote, ignoring the return types.

Another hint Hint 2 of 2 for Activity 2

Now think about a call such as `size("hi")`. Ask what javac could use to choose between the two methods when only the name and argument type are known.

A post office has one counter labelled “Send”. Hand over a letter and the clerk weighs it and adds a stamp; hand over a parcel and the clerk measures it and prints a label. You say the same word each time, and what you hand over decides which routine the clerk follows.

Overloads share one name, and the arguments you pass decide which body runs.

Optional time: about 4 minutes, in addition to the required activity.

Success criteria: Add a third overload that takes a `double`, call `describe('x')` with a `char`, and explain from the Output which overload ran and why widening chose it.

Copy the header of the existing `describe` under its TODO; keep the name and the return type, and change only what is inside the parentheses. In `main`, write a call whose argument types match your new parameter list and no other overload exactly, then wrap it in `System.out.println(…)`.

Quick reference Close Cheat sheet Method overloading syntax and rules from this topic, with generic examples Command or syntaxWhat it doesExample Same name, other parameter listDeclares an overload`static int add(int a, int b)` and `static int add(int a, int b, int c)` SignatureThe name plus the parameter types, not the return type`add(int,int)` Exact matchChosen first`add(1, 2)` runs `add(int a, int b)` WideningUsed when no exact match existsWith `add(double a, double b)` declared too, `add(1, 2.5)` runs it: `1` widens to `double` The practice compiler on this page reads small programs with `static` methods. Real Java has much more.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-10-16. The practice tasks' printed values and javac messages were compared with a JDK 25.0.5 run on 2026-12-02.

- Dev.java: Defining Methods (Overloading Methods)
- JLS SE 25, chapter 8 (§8.4.2 Method Signature, §8.4.9 Overloading)
- JLS SE 25, chapter 15 (§15.12.2 Determine Method Signature)
- JLS SE 25, chapter 5 (§5.1.2 Widening Primitive Conversion)

## Static interaction alternatives

### predict

Question: two methods share the name show: show(int n) prints int and n, and show(double n) prints double and n. main calls show(5), then show(5L); the L makes 5 a long. What are the two printed lines? Options: int 5 then int 5; int 5 then double 5.0; a compile error, because no method takes a long; int 5 then long 5. Answer: int 5 then double 5.0. 5 is an int, an exact match. No method takes a long, but a long widens to double, and a double prints with a decimal point.

### mcq

Question: What happens when the class is compiled? Options: it compiles, and calls use the int version because it is declared first; javac reports method size(String) is already defined in class Main; it compiles, and double d = size("hi"); picks the double version; it compiles, but calling size throws an exception at run time.

### explore

Practice editor. Starter, Main.java: static String describe(int n) returns "a number: " + n; then a TODO to add an overload of describe; main prints describe(4), then a TODO to call your overload and print it. The run should print a number: 4, then one line from your overload.
