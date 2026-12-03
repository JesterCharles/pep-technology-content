# Polymorphism: overriding vs overloading

## Objectives

- Override a method with @Override and predict which version runs from the object's runtime type
- Tell overriding (same signature in a subclass) from overloading (different parameters)
- Call methods through a superclass reference that holds subclass objects

## Teaching

The declared type decides which methods you may call; the object's runtime type decides which overriding version runs.

A subclass overrides an inherited method by declaring one with the same name and the same parameter types. Its return type must be the same or a subtype, and its access cannot be narrower. A call through a superclass reference, such as `Animal p`, runs the version from the object's own class.

```
class Animal {
    String sound() { return "..."; }
}
class Dog extends Animal {
    @Override
    String sound() { return "Woof"; }
}
```

Overloading is different: methods in the same class, or inherited into it, share a name but take different parameter types. The compiler picks an overload from the declared argument types; nothing waits for run time.

Each item starts from `class Image { double area() {...} void scale(double f) {...} }`. A same-signature method in a subclass overrides; a different parameter list overloads; a clash breaks compilation.

Overloads are chosen while compiling, from the declared type of each argument. Overrides are chosen while running, from the object's class.

Put `@Override` on the method. It changes nothing at run time, but the compiler then reports an error if the method does not actually override anything. Run uses these two classes:

```
class Animal {
    String sound() { return "..."; }
}
class Dog extends Animal {
    @Override
    String sound() { return "Woof"; }
}
```

## Recap

- Overriding: a subclass declares a method with the same name and parameter types; the object's runtime class picks which version runs.
- Overloading: same name, different parameter types; the compiler picks one from the declared argument types.
- `@Override` makes the compiler check that a method really overrides one.
- A superclass reference, such as `Animal p`, can hold any subclass object and still calls each object's own override.

The Quick reference keeps this syntax handy.

## Cheat sheet

The declaration shown above the three buttons. Compare its parameter list with `area()` and `scale(double f)` first. Same parameters in a subclass means overriding, unless the return type or an annotation makes it illegal.

A school office calls every class with the same request: send your representative to the front desk. Each class decides for itself who walks down; the office never needs to know which class answered or how it chose.

The same call reaches different objects, and each object's own version decides what actually happens.

Optional time: about 4 minutes, in addition to this topic's time.

Change only the declaration of `a` in the first question of activity 3 so that `Printer.show(a)` prints `dog: Woof`. Predict first, then try it in any Java 25 setup you already use.

Success criteria: you can say which change moves the choice to `show(Dog)` and why the object itself did not need to change.

Inside the braces of `class Cat extends Animal`, where the `TODO` lines are. Copy the shape of `Dog`'s method: the annotation line, then a method with the same return type, name and empty parameter list as `Animal`'s `sound()`.

Another hint Hint 2 of 2 for Activity 4

The body of your new method. Return the text the expected output shows for the cat, written as a `String` literal in double quotes.

Quick reference Close Cheat sheet Overriding and overloading syntax and rules from this topic IdeaSyntax or rule Override`@Override String sound() { ... }` in a subclass Overload`scale(double f)` and `scale(double f, double g)` Chosen whenOverride: at run time; overload: at compile time Override rulesSame parameters; compatible return type; access not narrower Call through a superclass reference`Animal p = new Cat(); p.sound();` The practice compiler on this page models only the Java this task uses: your `Cat` class with `Animal`, `Dog` and the fixed loop in `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin).

- Dev.java: Overriding and Hiding Methods
- Dev.java: Polymorphism
- JLS 25, chapter 8: Classes
- JLS 25, chapter 9: Interfaces
- JLS 25, chapter 15: Expressions

## Static interaction alternatives

### predict

Question: class Vehicle has String horn() returning three dots; class Bike extends Vehicle overrides horn() to return Ring; main runs Vehicle v = new Bike(); System.out.println(v.horn()); What does the last line print? Options: three dots; Ring; a compile error; ClassCastException. Answer: Ring. Java picks an overridden method from the object's runtime type, and the object is a Bike.

### drag

Sorting activity, starting from class Image with double area() and void scale(double f). In Photo extends Image: double area() overrides. void scale(int f) overloads. In Image itself, void scale(double f, double g) overloads. @Override void scale(int f) is a compile error, because it overrides nothing. int area() is a compile error, because the return type is not compatible. @Override public double area() overrides, because wider access is allowed.

### mcq

Question: Printer has static String show(Animal a) returning animal: plus a.sound(), and static String show(Dog d) returning dog: plus d.sound(); main runs Animal a = new Dog(); System.out.println(Printer.show(a)); Options: dog: Woof; animal: Woof; animal: three dots; a compile error because the call is ambiguous. Answer: animal: Woof. show(Animal) is chosen from the declared type; inside it, a.sound() runs Dog's override.

### explore

Practice editor. Starter, Cat.java: class Cat extends Animal with two TODOs inside its braces: mark the next method with @Override, and declare sound() so a Cat answers with the expected text. Run compiles Cat with Animal, whose sound() returns three dots, and Dog, which overrides sound() to return Woof, then loops over an Animal array holding a Dog and a Cat and prints each p.sound(). Expected output: Woof, then Meow. A sound(String s) method is an overload, so the loop still prints three dots for the cat; with @Override on it, the compiler reports that it overrides nothing.
