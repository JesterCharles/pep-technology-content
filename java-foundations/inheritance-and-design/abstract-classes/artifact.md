# Abstract classes

## Objectives

- Declare an abstract class with abstract and concrete methods
- Explain why an abstract class cannot be instantiated and what a subclass must implement
- Choose an abstract class when subclasses share state and code

## Teaching

Mark a class `abstract` when it should never be created on its own. It may declare abstract methods: a signature ending in `;` with no body. Its concrete methods, such as `describe()`, may call them anyway.

`new Plot(...)` does not compile, because some of a `Plot`'s behavior is missing. A concrete subclass must implement every inherited abstract method; until it does, it must be declared `abstract` too. Abstract classes still have constructors, which subclasses call with `super(...)`.

```
abstract class Plot {
    private final String label;
    Plot(String label) {
        this.label = label;
    }
    abstract int area();
    String describe() {
        return label + " with area "
            + area();
    }
}
class RectPlot extends Plot {
    private final int w, h;
    RectPlot(int w, int h) {
        super("rectangle");
        this.w = w;
        this.h = h;
    }
    @Override
    int area() { return w * h; }
}
```

You may declare a variable or array of an abstract type, such as `Plot p` or `new Plot[3]`; it simply holds subclass objects. You may not create the abstract class itself, give an abstract method a body, or leave a concrete subclass with an abstract method unimplemented.

An abstract class fits when related subclasses share fields and finished code, and each must supply one or more missing steps.

Follow the `Plot` class from activity 2: one abstract step, ending in `;`, and a finished method that calls it.

```
abstract class Plot {
    private final String label;
    Plot(String label) {
        this.label = label;
    }
    abstract int area();
    String describe() {
        return label + " with area "
            + area();
    }
}
```

## Recap

- An `abstract` class can hold fields, constructors and concrete methods, plus abstract methods that have no body.
- `new` on an abstract class does not compile; variables and arrays of the abstract type are fine.
- A concrete subclass must implement every inherited abstract method, or be declared `abstract` itself.
- Choose an abstract class when subclasses share state and code and each supplies a missing step.

The Quick reference keeps this syntax handy.

## Cheat sheet

The line shown above the two buttons. Ask two questions: does it create an object of an abstract class with `new`, and does every concrete class end up with a body for `area()`?

A wedding invitation printer sells a card with the border, the fonts and the reply slip already printed, and a blank box in the middle. The shop will not mail a card with the box still empty; every couple must fill in their own names and date first.

The abstract class is the preprinted card; each concrete subclass fills in the blank step before anything is created.

Optional time: about 4 minutes, in addition to this topic's time.

Write the abstract `Payment` class from the activity 3 scenario and one subclass, `CardPayment`, in any Java 25 setup you already use.

Success criteria: `new Payment(50)` is rejected by the compiler, `new CardPayment(50).receipt()` shows the amount plus the fee, and removing `fee()` from `CardPayment` makes compilation fail.

The header `class Drink {` and the first `TODO` inside `Drink`. Put `abstract` in front of `class`, then replace the first `TODO` inside `Drink` with a signature like `Plot`'s `area()`: the keyword `abstract`, the return type and name, and a `;` instead of a body.

Another hint Hint 2 of 2 for Activity 4

The last `TODO` inside `Drink`. Write `receipt()` the way `Plot` writes `describe()`: a method with a body that joins the field, the text and a call to the abstract method with `+`.

Quick reference Close Cheat sheet Abstract class syntax and rules from this topic IdeaSyntax or rule Abstract class`abstract class Plot { ... }` Abstract method`abstract int area();` Concrete subclass`class RectPlot extends Plot { int area() { ... } }` Not allowed`new Plot(...)`; an abstract method with a body Allowed`Plot p = new RectPlot(3, 4);` and `new Plot[3]` The practice compiler on this page models only the Java this task uses: your `Drink` and `Tea` classes with two fixed lines of `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin).

- Dev.java: Abstract Methods and Classes
- JLS 25, chapter 8: Classes
- JLS 25, chapter 15: Expressions

## Static interaction alternatives

### predict

Question: abstract class Plot has a label field, a constructor, an abstract int area() with no body, and a describe() method that returns the label, with area, and area(). main runs Plot p = new Plot("blob"); then prints p.describe(). What happens? Options: it prints blob with area 0; it does not compile because Plot is abstract; it compiles, then fails at run time when area() is called; it prints blob with area null. Answer: it does not compile. The compiler rejects new on an abstract class: Plot is abstract; cannot be instantiated.

### drag

Sorting activity using abstract class Plot. Plot p = new RectPlot(3, 4): compiles. Plot p = new Plot("x"): compile error, Plot is abstract. Plot[] all = new Plot[3]: compiles, an array of Plot references holds no Plot object yet. An abstract class declaring a constructor: compiles. abstract int area() { return 0; }: compile error, abstract methods have no body. class SquarePlot extends Plot with a constructor but no area(): compile error. abstract class Raised extends Plot without area(): compiles.

### mcq

Question: card, bank-transfer and voucher payments each store an amount and share a receipt() method that shows the amount plus fee(); each kind computes fee() its own way, and a payment of no particular kind should never exist. Which design fits? Options: an abstract class Payment with amount and receipt(), and an abstract fee(); three unrelated classes, each with its own amount and receipt(); an ordinary class Payment whose fee() returns 0; an interface Payment declaring only fee(). Answer: the abstract class Payment with an abstract fee().

### explore

Practice editor. Starter, Drink.java: a TODO to mark Drink as abstract above class Drink {; Drink keeps a private final String name set in its constructor; inside Drink, a TODO to declare the abstract method price() and a TODO to declare the concrete method receipt(). Below, class Tea extends Drink calls super("tea") and overrides price() to return 3. The expected output is tea costs 3. The starter does not compile: Tea's @Override reports method does not override or implement a method from a supertype, because Drink has no price(). The check also builds a Coffee named coffee with price 4, so the receipt must be built from the name and price().
