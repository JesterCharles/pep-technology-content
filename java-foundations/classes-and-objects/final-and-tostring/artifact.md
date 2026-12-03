# Reading: final and toString

## Objectives

- Tell what final means on a variable, a method and a class
- Explain that final stops reassignment of a reference but not changes to the object it points to
- Override toString to give an object a readable text form

## Teaching

| Where | What `final` means |
| --- | --- |
| Variable or field | Assigned once; a final instance field, by the end of every constructor |
| Method | Cannot be overridden (replaced) by a subclass |
| Class, such as `String` | Cannot be extended |

`class LoudBell extends Bell` makes `LoudBell` a subclass of `Bell`; the next module covers subclasses.

For a reference variable, "assigned once" means it always refers to the same object. The object itself can still change, unless its own class prevents that.

Override `toString()` to return a useful text form:

```
class Point {
    private final int x;
    private final int y;

    Point(int x, int y) {
        this.x = x;
        this.y = y;
    }

    @Override
    public String toString() {
        return "(" + x + ", "
            + y + ")";
    }
}
```

`@Override`, an annotation (a note to the compiler), asks it to confirm that the method really replaces an inherited one; a misspelled name then becomes a compile error.

## Model

`final` means "assigned once" or "not replaced", depending on where it appears:

When you print an object or join it to a string with `+`, Java calls its `toString()` method. The version every class inherits from `Object`, the class every class builds on, prints the class name, an `@` and a number in hexadecimal (digits 0 to 9 and a to f), such as `Card@1b6d3586`, which tells a reader almost nothing. A class can override `toString()` to return a useful text form instead.

## Recap

- A `final` variable or field is assigned only once.
- `final` on a reference freezes the reference, not the object it refers to.
- A `final` method cannot be overridden, and a `final` class cannot be extended.
- Printing or joining an object calls `toString()`; override it, with `@Override`, to show useful field values.

The Quick reference keeps this syntax handy.

## Cheat sheet

The scenario card, just above the two lane buttons. Find what is marked `final`, then ask whether the code assigns that variable a second time, or only uses or changes the object it refers to.

At a coat check, every coat gets a ticket stamped with a number. The number lets staff find the right coat, but if a friend asks what you are wearing, reading out the ticket number is useless. You describe the coat instead: the blue wool one with brass buttons.

The inherited text form is like the ticket number; your own version describes what the object actually holds.

Under the first `TODO`, inside `class Card`. Copy the method header shape from the `Point` example: the annotation line, then a public method named `toString` with no parameters that returns a `String`.

Another hint Another hint, 2 of 2 for Activity 4

The method's `return` line. Look at the target text `Q of hearts` and ask which parts come from fields and which part is the same for every card.

Quick reference Close Cheat sheet final and toString from this topic TaskSyntax Constant`final int MAX = 10;` Set-once field`private final String id;`, assigned in the constructor Final referenceCannot point elsewhere; the object can still change Readable text`@Override public String toString() { return ...; }` The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-30, for Java SE 25.

- Java Language Specification SE 25, chapter 4: Types, Values, and Variables
- Java Language Specification SE 25, chapter 8: Classes
- Object (Java SE 25 API)
- Java Language Specification SE 25, chapter 15: Expressions
- Java Language Specification SE 25, chapter 9: Interfaces

## Static interaction alternatives

### predict

Question: in main, final StringBuilder sb = new StringBuilder("a"); then sb.append("b"); then System.out.println(sb);. What happens when this code runs? Options: it prints a; a compile error at sb.append("b"); it prints ab; an exception at run time. Answer: it prints ab. final stops the variable sb from being assigned again, but append changes the builder object, which final does not protect.

### drag

Expected results and why. Does not compile: max = 20 after final int max; sb = new StringBuilder() after final; assigning a final field in setId; overriding the final method ring() in LoudBell; extending final class Coin. Compiles: sb.append("x"); scores[1] = 90; assigning a final field once in the constructor.

### mcq

Expected results and why. Without an override, printing a Ticket shows Ticket@ followed by a hexadecimal number, the form Object.toString produces. Retry: "Card: " + c calls the override, so it prints Card: Q of hearts; final does not stop c being used.

### explore

Practice editor. Starter, Card.java: class Card with private final String fields rank and suit and a constructor that sets both, then a TODO to override toString(), marked @Override, so that printing new Card("Q", "hearts") shows Q of hearts, and a TODO to make it return the rank, the word of, then the suit, as one String, keeping both fields final. Check reads the class, its fields and methods and compares them with the task; it does not compile or run the code.
