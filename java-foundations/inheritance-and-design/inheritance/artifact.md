# Inheritance

## Objectives

- Extend a class and reuse its fields and methods in the subclass
- Call a superclass constructor with super(...) and predict the order of constructor calls
- Recognize an is-a relationship that justifies inheritance

## Teaching

`class Dog extends Animal` gives `Dog` every field and method `Animal` makes visible to it, so a `Dog` can use `name` and `describe()` without repeating them. A subclass adds its own members, such as `bark()`. Constructors are not inherited.

Inheritance says is-a: every subclass object can stand in wherever the superclass is expected. A `Dog` is an `Animal`, and a `Truck` is a `Vehicle`. Test a design by reading it aloud: "every B is an A" must be true for every B, always.

When the sentence is really has-a or uses-a, such as a `Bike` that has a `Wheel`, give the class a field instead. Extending only to reuse a few methods drags in every other public method too.

A subclass object contains a complete superclass part. Java builds that part first, through a superclass constructor, then runs the rest of the subclass constructor.

A subclass constructor calls a superclass constructor with `super(...)`, usually as its first statement. If it does not, Java inserts `super()` with no arguments, which fails to compile when the superclass has no such constructor.

Constructor calls chain upward: each constructor first calls its superclass constructor, so the class at the top finishes first.

This `Animal` has one constructor, and it needs a name. A `Dog` that extends it must pass that name up with `super(...)`:

```
class Animal {
    protected String name;
    Animal(String name) {
        this.name = name;
        System.out.println(
            "Animal constructor");
    }
    String describe() {
        return name + " the animal";
    }
}
```

## Recap

- A class header that names a superclass with `extends` makes every object of the subclass also an object of the superclass: it reuses the fields and methods the superclass makes visible and adds its own.
- Constructors are not inherited. A subclass constructor calls one with `super(...)`; if it does not, Java inserts `super()`.
- Superclass parts are built first, so constructors finish from the top of the hierarchy down.
- Extend only for a true is-a; a has-a or uses-a link becomes a field.

The Quick reference keeps this syntax handy.

## Cheat sheet

The pair shown above the two buttons. Say the sentence "every first-class object is a second-class object". If it sounds wrong, or only some of them would be, the classes have a different relationship.

A food truck is built on a delivery van. The factory finishes the van first: wheels, engine and cab. Only then does the conversion shop add the kitchen and serving hatch. The finished truck still drives like any van, because it is one.

A subclass object is built the same way: the superclass part first, then the subclass's own additions.

Optional time: about 4 minutes, in addition to this topic's time.

Add a third class, `Puppy`, that extends `Dog`. Its constructor takes a name, passes it up, and prints `Puppy constructor`. Then create `new Puppy("Bo")` in any Java 25 setup you already use.

Success criteria: you predict all three constructor lines and their order before running it, and `Puppy` can call both `describe()` and `bark()` without declaring them.

The line `class Dog {` near the top of the editor. The reading shows the keyword that names a superclass after the class name. Add it, followed by the superclass's name.

Another hint Hint 2 of 2 for Activity 4

The second `TODO`, inside the `Dog(String name)` constructor. `Animal` has only one constructor, and it needs a `String`. Call it with the keyword for the superclass constructor and pass the constructor's own parameter.

Quick reference Close Cheat sheet Inheritance syntax and rules from this topic IdeaSyntax or rule Subclass`extends` and the superclass name, in the class header Call the superclass constructor`super(...)` with the arguments a superclass constructor needs No `super(...)` writtenJava inserts `super()` Construction orderSuperclass first, then subclass Is-a test"every B is an A" is always true The practice compiler on this page models only the Java this task uses: your `Dog` class with `Animal` and three fixed lines of `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin).

- Dev.java: Inheritance
- JLS 25, chapter 8: Classes
- JLS 25, chapter 12: Execution

## Static interaction alternatives

### predict

Question: class Animal has a constructor that prints Animal ready; class Dog extends Animal has a constructor that prints Dog ready; main runs new Dog(); What does it print? Options: Dog ready only; Animal ready, then Dog ready; Dog ready, then Animal ready; a compile error because Dog never calls Animal(). Answer: Animal ready, then Dog ready. The Dog constructor first calls super(), which Java inserts for you, so the superclass part is built first.

### drag

Sorting activity. Dog and Animal: inheritance fits, every dog is an animal. Truck and Vehicle: inheritance fits. Bike and Wheel: use a field, a bike has a wheel. Teacher and StaffMember: inheritance fits when every teacher is on the staff list. Playlist and ArrayList: use a field, a playlist uses a list but should not expose every list method. Order and Customer: use a field, an order has a customer.

### mcq

Question: Device() prints D; Phone extends Device and Phone(String s) prints P plus s; Smart extends Phone and Smart() calls super("!") then prints S. What does new Smart(); print? Options: a compile error because Phone has no Phone() constructor; D P! S; P! S; S P! D. Answer: D P! S. Smart() calls Phone("!"), which first calls Device().

### explore

Practice editor. Starter, Dog.java: a TODO to make Dog a subclass of Animal above class Dog {; inside the constructor Dog(String name), a TODO to pass name to the Animal constructor, then System.out.println("Dog constructor"); and a method bark() that returns name plus says woof. Animal has one constructor, Animal(String name), which stores the name and prints Animal constructor. The expected output is: Animal constructor, Dog constructor, Rex the animal, Rex says woof. The starter does not compile: Dog has no field called name. Extending Animal without calling super(name) also fails, because Java then inserts super() and Animal has no no-argument constructor. The check also builds a Dog named Max, so the name must come from the constructor's parameter.
