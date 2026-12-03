# Interfaces and default methods

## Objectives

- Declare an interface and implement it in more than one class
- Add a default method and predict when an implementing class's own method replaces it
- Choose between an interface and an abstract class for a design

## Teaching

An interface lists methods without saying which class provides them. `int price();` is abstract: every implementing class must define it. Interface methods are implicitly `public`, so implementations must be declared `public` too.

A `default` method has a body that implementing classes inherit, such as `label()` built on `price()`. A class may declare its own version, which then replaces the default for that class, as `Pen` does.

```
interface Priced {
    int price();
    default String label() {
        return "$" + price();
    }
}
class Pen implements Priced {
    public int price() { return 3; }
    public String label() {
        return "Pen, $" + price();
    }
}
```

A class can implement many interfaces but extend only one class. Interfaces hold no instance fields and no constructors; abstract classes can hold both.

So reach for an interface to describe a capability that unrelated classes share, and for an abstract class when closely related classes share state and code.

Both classes below implement `Speaker`, so both inherit its default `intro()`, and one of them also writes an `intro()` of its own. Trace each call to the version it runs.

Declare `Sized` the way `Priced` from activity 2 is declared: an abstract method, then a `default` method built on it.

```
interface Priced {
    int price();
    default String label() {
        return "$" + price();
    }
}
```

## Recap

- An interface declares methods; `class Book implements Priced` promises to define each abstract one, as a `public` method.
- Many unrelated classes can implement one interface, and a variable of the interface type can hold any of them.
- A `default` method has a body that classes inherit; a class's own method with the same signature replaces it.
- Interface for a capability many classes add; abstract class for related classes sharing fields, constructors and code.

The Quick reference keeps this syntax handy.

## Cheat sheet

The design need shown above the two buttons. Ask whether the classes must share instance fields or a constructor, which only an abstract class can hold, or only promise methods, which unrelated classes can do through an interface.

Any shop can join a city gift-card scheme by agreeing to two things: accept the card at the till, and print its balance on request. The scheme also provides a standard receipt layout that most shops simply use, while a few design their own.

Joining the scheme is implementing the interface; the standard receipt is a default method a class may replace.

Optional time: about 4 minutes, in addition to this topic's time.

Add a third class, `GiftCard`, that implements `Priced` with a price of 25 and its own `label()`. Try it alongside `Pen` and a `Book` that costs 12 and keeps the default `label()`, in any Java 25 setup you already use.

Success criteria: all three objects sit in one `Priced[]` array, each prints through the same loop, and you can say which of the three uses the default `label()`.

The first `TODO`, where `Sized` is declared. Copy the shape of `Priced` with the new names: an abstract method that ends in `;`, and a `default` method whose body calls it and joins the text with `+`.

Another hint Hint 2 of 2 for Activity 4

The headers `class Box {` and `class Tube {`, and the comment inside each. Add `implements Sized` to each header, then replace each comment with one `public` method that has the same return type and name as the abstract method and returns that class's size. Do not write `tag()` in the classes.

Quick reference Close Cheat sheet Interface syntax and rules from this topic IdeaSyntax or rule Declare`interface Priced { int price(); }` Default method`default String label() { return "$" + price(); }` Implement`class Book implements Priced { public int price() { ... } }` Several at once`class Pen implements Priced, Comparable<Pen>` Replace a defaultDeclare the same method in the class The practice compiler on this page models only the Java this task uses: your `Sized`, `Box` and `Tube` with the fixed loop in `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin).

- Dev.java: Defining an Interface
- Dev.java: Implementing an Interface
- Dev.java: Abstract Methods and Classes
- JLS 25, chapter 9: Interfaces
- JLS 25, chapter 8: Classes

## Static interaction alternatives

### predict

Question: interface Signal has a default method beep() that returns beep; class Alarm implements Signal and declares its own beep() returning BEEP; class Timer implements Signal and declares nothing. main prints new Alarm().beep(), a space, and new Timer().beep(). What prints? Options: beep beep; BEEP beep; a compile error because Timer implements nothing; BEEP null. Answer: BEEP beep. Alarm's own method wins, and Timer falls back to the default.

### drag

Sorting activity. Shareable for unrelated Recipe and Video classes that already extend other classes: interface. Vehicle subclasses that all store wheels and share a constructor: abstract class. One class that must be both Comparable and Shareable: interface. Account kinds sharing a balance field and deposit() code, each computing interest(): abstract class. A capability with one abstract method and a convenience default built on it: interface. Subclasses that update shared protected helper state: abstract class.

### mcq

Question: Speaker declares name() and a default intro() returning I am plus name(). Robot defines only name() as R2; Parrot defines name() as Polly and its own intro() returning name() plus wants a cracker. main prints new Robot().intro(), a slash, and new Parrot().intro(). Options: I am R2 / I am Polly; I am R2 / Polly wants a cracker; a compile error because Robot does not define intro(); I am null / Polly wants a cracker. Answer: I am R2 / Polly wants a cracker. Robot uses the default with its name(); Parrot's own intro() wins.

### explore

Practice editor. Starter, Sized.java: a TODO to declare the interface Sized; a TODO to make Box implement Sized above class Box {, with a comment that a Box has size 30; a TODO to make Tube implement Sized above class Tube {, with a comment that a Tube has size 50. The expected output of the main loop is 30 cm, then 50 cm. The starter does not compile: main uses the type Sized, which is not declared yet. Box and Tube must keep the default tag() rather than declare their own.
