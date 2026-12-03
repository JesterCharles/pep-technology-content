# Constructors

## Objectives

- Write a constructor that initializes every field from its parameters
- Use this to tell a field from a parameter with the same name, and chain constructors with this(...)
- Explain when the compiler supplies a default constructor and when it does not

## Teaching

If a class declares no constructor at all, the compiler supplies a default constructor with no parameters. Declare any constructor and that default is gone:

```
class Point {
    int x, y;
    Point(int x, int y) {
        this.x = x;
        this.y = y;
    }
}
new Point(3, 4); // compiles
new Point();     // does not compile:
                 // no default now
```

Match each `new` expression against the constructors the class really has.

A constructor can call another constructor of the same class with `this(...)`, passing the arguments that constructor needs. This keeps the field assignments in one place:

```
class Timer {
    String label;
    int seconds;
    Timer(String label, int seconds) {
        this.label = label;
        this.seconds = seconds;
    }
    Timer(String label) {
        // default: 60 seconds
        this(label, 60);
    }
}
```

In this task, write `this(...)` as the first statement. Since Java 25, a few simple statements, such as checking an argument, may come before it.

## Model

A constructor has the class's name and no return type, and it runs once for each `new` to give the new object its starting state. `this.x` always means the field of the object being built, so `this.x = x;` copies the parameter into the field.

## Recap

- A constructor runs for each `new` and sets the object's starting state.
- When a parameter has a field's name, `this.name` is the field and plain `name` is the parameter.
- `this(...)` runs another constructor of the same class, so assignments stay in one place.
- The compiler supplies a no-argument default constructor only when a class declares no constructor.

The Quick reference keeps this syntax handy.

## Cheat sheet

The scenario card, just above the two lane buttons. First check whether the class declares any constructor. Then compare the number and types of arguments in the `new` expression with the constructors the class really has.

Optional time: about 4 minutes, in addition to this topic's time.

Add a third constructor to your `Ticket`: `Ticket()`, for an unnamed event, that chains to `Ticket(String event)` rather than to the two-parameter constructor. Print the fields of a ticket made by each constructor in your IDE. Teams use chains like this to keep one place that sets every field.

Success criteria: each constructor sets fields only by calling another constructor or, for the full one, by `this.` assignments, and all three tickets print the values you expect.

Under the first `TODO`, inside `class Ticket`. A constructor line starts with the class name and its parameter list, with no return type. Because the parameters share the field names, each assignment needs `this.` on the field side.

Another hint Another hint, 2 of 2 for Activity 4

Under the second `TODO`. This constructor has one parameter. Its body is a single `this(...)` call whose two arguments line up, in order, with the first constructor's parameters.

Quick reference Close Cheat sheet Constructor syntax from this topic TaskSyntax Constructor`Timer(String label, int seconds) { this.label = label; this.seconds = seconds; }` Chain`Timer(String label) { this(label, 60); }` Default constructorSupplied only if the class declares no constructor Call`new Timer("tea", 180)` The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-26, for Java SE 25.

- Java Language Specification SE 25, chapter 8: Classes
- Java Language Specification SE 25, chapter 6: Names
- Java Language Specification SE 25, chapter 15: Expressions
- Dev.java: Calling Methods and Constructors
- Dev.java: More on Classes

## Static interaction alternatives

### predict

Question: class Point has int fields x and y and a constructor Point(int x, int y) whose body is x = x; y = y;. In main, Point p = new Point(3, 4); then it prints p.x, a comma and p.y. What does the last line print? Options: 3,4; 0,0; a compile error; null,null. Answer: 0,0. Inside the constructor the parameters shadow the fields, so x = x; copies the parameter into itself and the fields keep their default value 0.

### drag

Expected results and why. class Cup { int ml; } then new Cup(): compiles; the default constructor is supplied. Mug(int ml) declared, then new Mug(): does not compile; declaring a constructor removes the default. new Mug(250): compiles; it matches Mug(int ml). Jar() and Jar(int ml) declared, then new Jar(): compiles. new Cup(250): does not compile; the default constructor takes no arguments. new Pot("big"): does not compile; String does not match int.

### mcq

Expected results and why. With Heater(boolean on) declared, only new Heater(true) compiles: there is no default constructor, the String "on" is not a boolean, and a constructor needs new. Retry: Fan declares no constructor, so only new Fan() compiles.

### explore

Practice editor. Starter, Ticket.java: class Ticket with fields String event and int seat, then a TODO to write Ticket(String event, int seat) that sets both fields, and a TODO to write Ticket(String event) that calls the first constructor with this(...), using seat 0. Check reads the class, its fields and constructors and compares them with the task; it does not compile or run the code.
