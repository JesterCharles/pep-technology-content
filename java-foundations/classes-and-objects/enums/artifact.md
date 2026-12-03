# Enums

## Objectives

- Declare an enum for a fixed set of constants and use it in a switch
- Add a field, constructor and method to an enum
- Choose an enum over int or String constants and explain the type safety it adds

## Teaching

```
enum Volume { QUIET, LOUD }
void setVolume(Volume v) { ... }

static final int GAIN_QUIET = 0;
static final int GAIN_LOUD = 2;
void setGain(int gain) { ... }
```

With `int` constants, the names are just labels for numbers, so any `int` is accepted. With the enum, only `Volume` values are accepted.

An enum is a class, so it can have fields, a constructor and methods. Each constant passes arguments to the constructor in parentheses. The constant list comes first and ends with a semicolon, and an enum constructor is never `public`: only the constants call it.

```
enum Planet {
    MERCURY(0.38), EARTH(1.0);

    private final double gravity;

    Planet(double gravity) {
        this.gravity = gravity;
    }

    double gravity() {
        return gravity;
    }

    String label() {
        return switch (this) {
            case MERCURY -> "closest";
            case EARTH -> "home";
        };
    }
}
```

`Planet.EARTH.gravity()` returns `1.0`. Here `switch (this)` picks the case for the constant the method was called on.

## Model

An enum declares a type whose only values are a fixed list of named constants. A variable of type `Size` can hold only `Size.SMALL`, `Size.MEDIUM`, `Size.LARGE` or `null`, and the compiler enforces that (this is called type safety). Compare two ways to say how loud a speaker is:

A `switch` expression, one that produces a value, must cover every constant or have a `default`, so the compiler can promise a result. An ordinary `switch` statement over enum constants may leave some out; for those, nothing runs.

## Recap

- An enum declares a type with a fixed set of named constants; `ordinal()` counts from 0 and `valueOf` needs the exact name.
- An enum parameter accepts only its constants (or `null`), which `int` or `String` constants cannot promise.
- Enum constants can carry data through a field, a non-public constructor and methods.
- A switch expression over an enum must cover every constant or have a `default`; a plain switch statement need not.

The Quick reference keeps this syntax handy.

## Cheat sheet

The scenario card, just above the two lane buttons. Find the parameter type of the method being called, then ask whether the argument's type matches it exactly. A name spelled in a `String` is not a constant.

Optional time: about 2 minutes, in addition to this topic's time.

In your IDE, add a fifth constant, `BISHOP(3)`, to your `Piece` enum without changing `label()`, and read the compiler's message.

Success criteria: the compiler rejects `label()` until it has a case for the new constant, and you can say why that is a benefit.

The constant list, then the space under the other `TODO`s. Follow the `Planet` example in the same order: arguments in parentheses after each constant, then the field, the constructor and the two methods.

Another hint Another hint, 2 of 2 for Activity 4

The constructor, under the third `TODO`. Its name is the enum's name, it takes one `int`, and it has no access modifier; use `this.` because the parameter can share the field's name.

Quick reference Close Cheat sheet Enum syntax from this topic TaskSyntax Declare`enum Light { RED, YELLOW, GREEN }` With data`MERCURY(0.38), EARTH(1.0);` plus field, constructor, method Name lookup`Size.valueOf("LARGE")` Switch`case RED -> "stop";` The practice checker on this page reads the classes, enums, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-30, for Java SE 25.

- Java Language Specification SE 25, chapter 8: Classes
- Java Language Specification SE 25, chapter 14: Blocks, Statements, and Patterns
- Java Language Specification SE 25, chapter 15: Expressions
- Enum (Java SE 25 API)
- Dev.java: Enums

## Static interaction alternatives

### predict

Question: enum Size { SMALL, MEDIUM, LARGE }; in main, System.out.println(Size.valueOf("LARGE").ordinal());. What does the last line print? Options: 3; LARGE; 2; an exception. Answer: 2. valueOf("LARGE") returns the constant named exactly LARGE, and ordinal() counts from 0 in declaration order.

### drag

Expected results and why. Compiles: setVolume(Volume.LOUD) and also setGain(42), because any int fits. Rejected: setVolume("LOUD") and setVolume(2) because the types do not match.

### mcq

Expected results and why. The switch expression is a compile error: it has no case for GREEN and no default, and a switch expression must cover every constant. Retry: the switch statement compiles and prints nothing for GREEN, because a plain switch statement over enum constants need not be exhaustive.

### explore

Practice editor. Starter, Piece.java: enum Piece with the constants PAWN, KNIGHT, ROOK and QUEEN and five TODOs: give each constant its points 1, 3, 5 and 9; add a private final int field named points; add a constructor that stores the value; add int points() that returns it; add String label() that returns switch (this) with one case per constant and no default. Check reads the enum's constants, fields, constructor and methods and compares them with the task; it does not compile or run the code.
