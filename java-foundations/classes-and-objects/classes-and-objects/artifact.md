# Classes and objects

## Objectives

- Define a class with fields and instance methods
- Create several objects with new and explain that each object has its own field values
- Tell a class, an object and a reference variable apart in code

## Teaching

A class is the blueprint written in code. It declares fields (data each object holds) and instance methods (its actions). `new` followed by the class name creates an object while the program runs, with its own copy of every instance (non-static) field. A reference variable does not hold the object: it holds a value that points to one object, the way a note with a street address points to one house.

```
class Lamp {
    boolean on;
    void toggle() { on = !on; }
}
// inside main:
Lamp desk = new Lamp();
Lamp hall = desk;
```

Here `Lamp` is the class, `new Lamp()` creates one object, and `desk` and `hall` both point to that same object.

In the code you write here, `new` is how you create an object of your own class. Assigning one reference variable to another copies the reference, so both variables then point to the same object. Interviewers ask about this often.

A field is declared in the class body with a type and a name, such as `int count;`. An instance method is written without `static` and runs on one object, the way `a.add()` changed only `a`'s count. A yes-or-no method returns `boolean`:

```
class Counter {
    int count;
    boolean isEmpty() {
        return count == 0;
    }
}
// inside main:
Counter c = new Counter();
Counter d = new Counter();
c.count = 5;
```

Fields you never set start at a default: `0` for numbers, `false` for `boolean`, `null` (no object) for references.

## Recap

- A class declares fields and instance methods once; it is the blueprint.
- Each `new` creates a separate object with its own copy of every instance field.
- A reference variable points to an object; assigning it to another variable copies the reference, not the object.

The Quick reference keeps this syntax handy.

## Cheat sheet

An architect draws one plan for a house. A builder then puts up three houses from that plan on different streets. Painting the door of one house leaves the other doors as they were. A sticky note with a street address is not a house either: it only tells you which house to visit, and two notes can carry the same address.

The plan is the class, each built house is an object, and each address note is a reference.

The scenario card, just above the three lane buttons. Ask whether the highlighted part is written once as a plan, runs to make something new, or only points to something that already exists.

Optional time: about 4 minutes, in addition to this topic's time.

Extend your `Book` class from this task with an instance method `describe()` that returns a `String` made from the title and the page count. In `main`, set `pages` on both books and print `describe()` for each. Check it in your IDE. Teams expect a readable description like this in log lines and bug reports.

Success criteria: the two printed lines differ because each object keeps its own field values, and you can point to the line where each object was created.

Inside the braces of `class Book`, under the first `TODO`. Each field is one line: the type, then the name, then a semicolon. Leave out `static` so every book gets its own values.

Another hint Another hint, 2 of 3 for Activity 4

Under the second `TODO`, still inside `Book`. The method's return type is `boolean`, and its body can return the result of comparing `pages` with 300 directly, as `isEmpty()` does with `count`.

Another hint Another hint, 3 of 3 for Activity 4

Under the third `TODO`, inside `main`. Use the `Counter c = new Counter();` line from the teaching as the pattern, once per book, then set each object's field through its own variable name.

Quick reference Close Cheat sheet Class and object syntax from this topic TaskSyntax Declare a class`class Lamp { boolean on; void toggle() { on = !on; } }` Create an object`Lamp desk = new Lamp();` Set a field`desk.on = true;` Call an instance method`desk.toggle();` Field defaults`0`, `false`, `null` The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-30, for Java SE 25.

- Java Language Specification SE 25, chapter 8: Classes
- Java Language Specification SE 25, chapter 4: Types, Values, and Variables
- Java Language Specification SE 25, chapter 15: Expressions
- Dev.java: Creating Classes
- Dev.java: Creating and Using Objects

## Static interaction alternatives

### predict

Question: class Counter has an int field count and a method add() that runs count++. In main, a and b each get a new Counter; a.add() runs twice and b.add() once, then the program prints a.count, a space and b.count. What does the last line print? Options: 0 0; 1 2; 3 3; 2 1. Answer: 2 1. Each new Counter() makes a separate object with its own count field, and a.add() changes only the object a points to.

### drag

Expected results and why. class Lamp { ... }: class; it declares the blueprint. new Lamp(): object creation. desk in Lamp desk = new Lamp(): reference variable. The lines boolean on; and void toggle(): class; fields and methods are written once in the class. hall in Lamp hall = desk: reference variable; it copies the reference and no object is created. new Lamp() inside a loop body: object creation; each run of the body creates one more object.

### mcq

Expected results and why. First code: 2 objects, because two new expressions run and c = a copies a reference. Retry code: 1 object, because only one new runs and y and z copy the reference. Answering 3 counts variables instead of objects.

### explore

Practice editor. Starter, Shelf.java: class Book with two TODOs, one to add a String field named title and an int field named pages, one to add an instance method isLong() that returns true when pages is over 300; then class Shelf with main and a TODO to create two Book objects with new, each in its own variable, with different titles. Check reads the classes, fields and methods and compares them with the task; it does not compile or run the code.
