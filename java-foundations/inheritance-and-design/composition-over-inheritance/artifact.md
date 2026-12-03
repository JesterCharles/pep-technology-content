# Composition over inheritance

## Objectives

- Refactor a design to hold another object as a field and delegate to it instead of extending it
- Tell a has-a relationship from an is-a relationship in a design
- Explain how a deep inheritance chain makes change harder

## Teaching

Composition means a class holds another object in a field and delegates work to it: it calls that object's methods instead of inheriting them.

Read each relationship aloud. "An oak is a tree" suits `extends` or `implements`. "A thermostat has a sensor" suits a field. When both readings sound possible, prefer the field: it is easier to change later.

Every class in a chain inherits from all the classes above it. A change high in the chain reaches every class below, including overrides that relied on the old behavior, so each of them may need changes and retesting.

The starter double counts because `Logger.logAll` happens to call `log`, which `CountingLogger` overrides. A subclass silently depends on such internal calls. With a private `Logger` field, `inner.logAll(ms)` calls `Logger`'s own `log`, never yours, so each message is counted exactly once.

```
class Logger {
    void log(String m) {
        System.out.println(
            "log: " + m);
    }
    void logAll(String... ms) {
        for (String m : ms) log(m);
    }
}
```

## Recap

- Composition: hold another object in a field and delegate to it, instead of extending its class.
- A subclass can break when the superclass changes how it calls its own methods, as the double count showed.
- Is-a suits `extends` or `implements`; has-a and uses-a suit a field.
- A change high in a deep chain reaches every class below it, so deep chains make change harder.

The Quick reference keeps these patterns handy.

## Cheat sheet

The pair shown above the two buttons. Try the sentence "every first one is a second one". If it is false, or true only for part of what the second one can do, the first one should hold the second one instead.

A bakery once rebuilt its own oven around a supplier's design, and every time the supplier changed a part, the bakery's modifications broke. Now it simply rents an oven from the supplier, uses the bake button, and keeps its own recipe book separate.

Holding another object and calling it keeps you safe from changes inside it, unlike rebuilding on top of it.

Optional time: about 5 minutes, in addition to this topic's time.

Sketch the `Payment` chain from activity 3 again using composition: a `Payment` that holds a `Rounding` field, which might be a `BankRounding` or a `CashRounding`, plus an optional `Rewards` field.

Success criteria: each feature lives in its own small class, a payment's rounding can change without a new subclass, and you can name which classes a change to `CashRounding` can affect.

The class header and the second `TODO`. After removing `extends Logger`, `super.log` and `super.logAll` no longer reach `Logger`. Declare a `private final` field of type `Logger` named `inner` and give it a new `Logger`, so there is a `Logger` to call.

Another hint Hint 2 of 2 for Activity 4

The two `super.` calls inside `log` and `logAll`. Each call should go to the object in your field, keeping the same method names and arguments, so that `Logger`'s own `logAll` runs its own `log`.

Quick reference Close Cheat sheet Composition terms and patterns from this topic IdeaPattern or rule HoldA field that refers to the other object DelegateEach method does its own work, then calls the same job on that field Is-a`class Oak extends Tree`, `class EmailNotifier implements Notifier` Has-a`class Bike { private final Wheel[] wheels; }` Deep chain riskA superclass change reaches every subclass The practice compiler on this page models only the Java this task uses: your `CountingLogger` with `Logger` and three fixed lines of `main`. It reports the compiler errors `javac` gives for those forms; other forms are shown as not supported.

## Sources

Java language facts on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Program output and compiler messages were confirmed on OpenJDK 25.0.4.1 (Eclipse Temurin); the practice compiler's responses were checked on sample inputs against OpenJDK 25.0.5 (Eclipse Temurin). Preferring composition is widely taught design practice rather than a rule stated in these references; the double count it avoids is real Java behavior, shown by the programs on this page.

- Dev.java: Inheritance
- Dev.java: Overriding and Hiding Methods
- JLS 25, chapter 8: Classes

## Static interaction alternatives

### predict

Question: CountingLogger extends Logger, overrides logAll to add the number of messages and call super.logAll, and overrides log to add one and call super.log. Logger's logAll calls log for each message. main runs c.logAll("a", "b") and prints count. What count prints? Options: count = 2; count = 4; count = 0; a compile error. Answer: count = 4: 2 from the logAll override, plus 1 for each of the two log calls Logger's loop makes, which run the counting override.

### drag

Sorting activity. Thermostat and Sensor: has-a, hold a field. Oak and Tree: is-a. Invoice and List<LineItem>: has-a. EmailNotifier and the Notifier interface: is-a, implement it. Bike and Wheel: has-a. Scheduler and Clock: has-a, the scheduler reads the time from a clock it holds.

### mcq

Question: in the chain Payment, CardPayment, CreditCardPayment, RewardsCreditCardPayment, each extending the one before, you change how Payment.total() rounds amounts. Which classes' behavior can change? Options: none, because each subclass has its own copy of total(); only Payment; Payment and CardPayment only; all four classes. Answer: all four classes, because each inherits total() or calls it through super.

### explore

Practice editor. Starter, CountingLogger.java: a TODO to stop extending Logger above class CountingLogger extends Logger {; an int count field; a TODO to hold a Logger in a field named inner; a TODO to call inner instead of super in log and logAll and remove both @Override lines; then log, which adds one to count and calls super.log(m), and logAll, which adds ms.length and calls super.logAll(ms). The starter prints log: a, log: b, count = 4. The expected output is log: a, log: b, count = 2. The check also runs one log call and one logAll call with two messages, which must count 3.
