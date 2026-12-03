# static members and methods

## Objectives

- Call a static method through its class name and explain why main is static
- Use a static field shared by all calls and tell it from a local variable
- Explain why a static method cannot use an instance field without an object

## Teaching

A field declared without `static` is an instance field: every object made with `new` gets its own copy. A `static` method runs without any particular object, so it has no copy of an instance field to read. Code in a `static` method reaches instance fields only through an object, for example `Main game = new Main();` then `game.score`, or the field is made `static` when one shared value really is intended.

A `static` field belongs to the class itself: there is exactly one copy, shared by every call and every object. A local variable belongs to one call of a method and disappears when that call returns.

A `static` method also belongs to the class, so you call it through the class name, such as `Math.max(3, 7)` or `Temperature.toFahrenheit(20)`; inside the same class the name may be left out. That is why `main` is classically `static`: no `Main` object is required, so the launcher calls `Main.main` through the class. (Since Java 25 a `main` method may also be an instance method; the launcher then first creates an object with a no-argument constructor. This course uses the `static` form.)

## Recap

- A `static` field has one copy for the whole class, shared by every call; a local variable is new on every call.
- Call a `static` method through its class name, such as `Math.max(3, 7)`; a traditional `main` is `static` so the launcher can call it without first creating a `Main` object.
- An instance field belongs to each object, so `static` code reaches it only through an object such as `new Main().score`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Look at the declaration `int score = 10;`. Note whether it says `static`, and so whether it belongs to the class or to each object.

Another hint Hint 2 of 2 for Activity 2

Now look at the header of `main`. Ask which object `score` would belong to while `main` runs, given that no `new Main()` appears.

An office keeps one whiteboard on the wall where everyone tallies finished orders. During each meeting people also scribble on sticky notes, which go in the bin when the meeting ends. The next meeting starts with fresh notes, but the whiteboard still shows every tally so far.

A static field is the shared whiteboard; local variables are each call’s sticky notes.

Write the class name, a dot and the method name, then a Celsius value in parentheses, all inside `System.out.println(…)`. For the last line, reach the field declared at the top of `Temperature` the same way, class name then a dot, and compare the printed number with how many calls you made.

Quick reference Close Cheat sheet static and instance members from this topic, with generic examples Command or syntaxWhat it doesExample `static type name;` in the classOne copy for the class`static int count = 0;` `type name;` in the classOne copy per object`int mine = 0;` `Class.member`Reaches a `static` field or method through the class name`Counter.count++;` `new Class()`Makes an object`Counter c = new Counter();` `object.field`Reaches an instance field through an object`c.mine++;` The practice compiler on this page reads small programs with a few classes in one file. Real Java has much more.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-10-16. The practice tasks' printed values and javac messages were compared with a JDK 25.0.5 run on 2026-12-02.

- Dev.java: Understanding Class Members
- Dev.java: Getting Started with Java (the main method)
- JLS SE 25, chapter 8 (§8.3.1.1 static Fields, §8.4.3.2 static Methods)
- JLS SE 25, chapter 12 (§12.1.4 Invoke a main Method)
- JEP 512: Compact Source Files and Instance Main Methods

## Static interaction alternatives

### predict

Question: a class has static int calls = 0; and static void ping(), which does calls++, declares int local = 0, does local++ and prints calls, a space and local. main calls ping() three times. What is the last line printed? Options: 3 3; 3 1; 1 1; a compile error, because local is declared three times. Answer: 3 1. The one static field calls keeps counting across calls (1, 2, 3), while each call gets a fresh local that goes from 0 to 1.

### mcq

Question: What happens, and why? Options: it prints 10; javac reports non-static variable score cannot be referenced from a static context; it prints 0, the default value; it compiles but throws NullPointerException when run.

### mcq

Explanation question 1: Why can the launcher call a traditional static main? Options: static methods run faster; no Main object is needed to call it; no objects exist until main returns; the launcher first creates a Main object.

### mcq

Explanation question 2, about class Temperature, which has static int conversions = 0; and static double toFahrenheit(double celsius) that does conversions++ and returns celsius * 9 / 5 + 32. How do conversions and the parameter celsius differ? Options: both keep their values between calls; each call gets its own conversions, while celsius is shared; conversions is one shared count, while celsius, like a local, belongs to one call; both reset to 0 on every call.

### explore

Practice editor. Starter, Main.java: class Temperature has static int conversions = 0; and static double toFahrenheit(double celsius), which adds 1 to conversions and returns celsius * 9 / 5 + 32. public class Main has a main method with a TODO to print two toFahrenheit results, called through the class name, and a TODO to then print Temperature.conversions. With 20 and 100, Output reads 68.0, 212.0 and 2.
