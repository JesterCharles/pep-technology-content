# Reading: records

## Objectives

- Declare a record and list the constructor, accessors, equals, hashCode and toString it provides
- Explain why a record's fields are final and when a record fits better than a class
- Add validation in a compact canonical constructor

## Teaching

`record Pixel(int row, int col) { }` declares a final class with two `private final` fields and generates: a canonical constructor `Pixel(int row, int col)`, accessors `row()` and `col()` (no `get` prefix), and `equals`, `hashCode` and `toString` based on every component.

Because the fields are `final`, no component can be reassigned after construction, and a record cannot declare extra instance fields. That makes a record shallowly immutable: if a component refers to a mutable object, such as a `List`, that object itself can still change. To change a value, create a new record. Records fit plain data such as coordinates, distances or query results.

The generated `equals` compares every component, so two records with the same values are equal, even though `==` still tells two different objects apart.

A compact canonical constructor runs your checks first; Java then assigns every component to its field for you.

To check values, add a compact canonical constructor: the record's name, then a body, with no parameter list. Inside it, the parameters, such as `min` and `max` for `Range`, are already in scope. Throw an exception for bad values; when the body finishes, Java assigns the fields automatically.

Do not assign the fields yourself in a compact constructor: `this.min = min;` does not compile.

```
record Temperature(double celsius) {
    Temperature {
        if (celsius < -273.15) throw
            new IllegalArgumentException(
                "below absolute zero");
    }
}
```

## Recap

- `record Pixel(int row, int col) { }` generates the canonical constructor, accessors `row()` and `col()`, and `equals`, `hashCode` and `toString`.
- Record fields are `private final`: no setters, no extra instance fields; create a new record to change a value.
- A compact canonical constructor `Pixel { ... }` validates the parameters; Java then assigns the fields.
- Use a record for shallowly immutable data identified by its values; use a class for changing state or hidden representation.

The Quick reference keeps this syntax handy.

## Cheat sheet

A printed concert ticket lists the date, the seat and the price. Nobody edits a ticket with a pen; if the seat changes, the box office prints a new ticket. Two tickets with the same date, seat and price are interchangeable at the door.

A record is that ticket: fixed values, replaced rather than edited, and equal when all its values match.

The member shown above the three buttons. First ask whether Java already generates it from the component list. If not, ask whether it would add per-object state or change a field, which a record forbids.

Optional time: about 4 minutes, in addition to this topic's time.

Give `Distance` a compact constructor that rejects a negative `amount` and a blank `unit`, plus a method `Distance plus(Distance other)` that returns a new record. Try it in any Java 25 setup you already use.

Success criteria: invalid values throw on construction, `plus` leaves both originals unchanged, and you can explain why `plus` returns a new `Distance` instead of changing one.

The first `TODO`, inside `record Range`. Follow the `Temperature` example: the record's own name, then braces, with no parentheses after the name.

Another hint Hint 2 of 2 for Activity 4

Inside the braces of your compact constructor. Write one `if` statement whose condition compares the two components in the direction the task names, and whose body throws a new `IllegalArgumentException`.

Quick reference Close Cheat sheet Record syntax and rules from this topic IdeaSyntax or rule Declare`record Distance(String unit, long amount) { }` Read a component`d.amount()` ValidateA compact canonical constructor: the record's name, then a body with the checks Equality`a.equals(b)` compares every component Not allowedInstance fields, setters assigning fields, `extends` The practice compiler on this page models only the Java this task uses: your `Range` record with the fixed `main` lines. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language and API facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin).

- Dev.java: Using Records to Model Immutable Data
- Record (Java SE 25 API)
- JLS 25, chapter 8: Classes
- JEP 395: Records

## Static interaction alternatives

### predict

Question: record Pixel(int row, int col) has an empty body; main runs System.out.println(new Pixel(1, 2)). What does it print? Options: Pixel@ followed by a hexadecimal hash code; Pixel[row=1, col=2]; (1, 2); a compile error because Pixel has no constructor. Answer: Pixel[row=1, col=2]. A record generates toString, showing its name and each component.

### drag

Sorting activity about record Pixel(int row, int col). The accessor row(): provided automatically. equals, hashCode and toString: provided automatically. static int created;: you may add it, static fields belong to the type. int sum() returning row plus col: you may add it, records may declare extra methods. void setRow(int row) assigning this.row: not allowed, the field is final. private int count;: not allowed, no extra instance fields. record Pixel(int row, int col) extends Shape: not allowed, a record cannot extend another class.

### mcq

Question: record Distance(String unit, long amount); a and b are both new Distance("km", 5); both are added to a HashSet named trips; what does trips.size() print? Options: 2; 1; 0; a compile error because records cannot go in a HashSet. Answer: 1. The generated equals and hashCode make b a duplicate of a, so the set keeps one.

### explore

Practice editor. Starter, Range.java: record Range(int min, int max) with an empty body that holds a TODO to add a compact canonical constructor and a TODO to reject a range whose min is greater than max. main prints new Range(1, 5), then tries new Range(5, 1) and prints rejected when an IllegalArgumentException is caught. The expected output is Range[min=1, max=5], then rejected. The starter prints Range[min=5, max=1] instead of rejected, because nothing checks the values. Assigning this.min inside a compact constructor does not compile. The check also tries other ranges, so the condition must compare min with max itself.
