# Encapsulation with getters and setters

## Objectives

- Hide fields behind private access and expose them through getters
- Write a setter or method that validates input and rejects an invalid state
- Decide when a field should have no setter at all

## Teaching

Not every field deserves a setter. A value fixed at creation is set once in the constructor and never again. A value that changes only by rules, such as a card's points, changes through methods named for those actions, such as `earn`.

Apply the setter decision to a new class.

A setter checks its argument before it changes the field. To refuse a value, it can throw an exception: the statement `throw new IllegalArgumentException("message");` stops the method at once and reports the bad argument to the caller, so the field keeps its old valid value. Exceptions get a full module later; here you need only this one statement. The access modifiers page clamped a target into range; refusing instead tells the caller the value was wrong.

```
class Player {
    private int lives = 3;

    public int getLives() {
        return lives;
    }

    public void setLives(int lives) {
        if (lives < 0) {
            throw new
              IllegalArgumentException(
                "lives must be 0 or more");
        }
        this.lives = lives;
    }
}
```

## Model

Encapsulation makes the fields `private` and lets other classes reach the data only through methods the class controls. A getter such as `getLives()` returns a field's value. A setter such as `setLives(int lives)` changes it, and can refuse a value that would leave the object in an invalid state.

## Recap

- Encapsulation: fields are `private`, and other classes reach the data only through methods the class controls.
- A getter returns a field's value; a setter changes it after checking the new value.
- A setter can refuse a bad value with `throw new IllegalArgumentException(...)`, before the field changes.
- Give a field no setter when it is fixed at creation or changes only by a rule through action methods.

The Quick reference keeps this syntax handy.

## Cheat sheet

The scenario card, just above the three lane buttons. Ask two questions: may the value change after the object is created at all, and if so, may a caller set it to any new value or only move it by a rule?

A hotel keeps guest keys behind the front desk instead of on an open hook board. A guest who asks gets their key handed over. Someone who asks for a key to a room that does not exist is turned away, and the board stays exactly as it was.

The desk is the class: values go out through one window, and requests to change them are checked before anything changes.

Optional time: about 5 minutes, in addition to this topic's time.

Write the `ClickCounter` from Activity 2: a private `count` field, a getter, and action methods `click()` and `reset()`, with no setter. Try it in your IDE.

Success criteria: no code outside the class can make `count` negative or skip a number, and you can explain why leaving out a setter achieves that.

The field line, then the space under the second and third `TODO`. Follow the `Player` example member by member: the field, then a getter with the same type as the field, then a setter with one parameter.

Another hint Another hint, 2 of 2 for Activity 4

The setter's body, under the third `TODO`. The check comes first and must catch values on either side of the allowed range: build one `if` condition from two comparisons joined by `||`. Only after the `if` does the field change.

Quick reference Close Cheat sheet Encapsulation syntax from this topic TaskSyntax Private field`private int lives = 3;` Getter`public int getLives() { return lives; }` Refuse a value`throw new IllegalArgumentException("...");` SetterCheck the argument first, then `this.lives = lives;` The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-26, for Java SE 25.

- Java Language Specification SE 25, chapter 6: Names
- Java Language Specification SE 25, chapter 14: Blocks, Statements, and Patterns
- IllegalArgumentException (Java SE 25 API)
- Dev.java: More on Classes

## Static interaction alternatives

### predict

Question: class Player has a field int lives = 3. In main, Player p = new Player(); p.lives = -5; then it prints p.lives. What does the last line print? Options: -5; 3; 0; an exception. Answer: -5. The field is open to direct assignment, and Java performs no check, so the nonsense value is stored.

### drag

Expected results and why. Member memberId: no setter, set once in the constructor. LoyaltyCard points: no setter; changed by earn and redeem. Customer email: validating setter. Thermostat targetTemperature: validating setter. Order createdAt: no setter, set once in the constructor. ClickCounter count: no setter; changed by click() and reset().

### mcq

Expected results and why. loanNumber identifies the loan and never changes, so it gets no setter and is set in the constructor; renewals changes by a rule; borrowerNote may be edited. Retry: status moves only forward through packed, shipped and delivered, so action methods should change it; trackingCode never changes and deliveryInstructions suits a setter.

### explore

Practice editor. Starter, Thermostat.java: class Thermostat with a TODO to make the field int target = 20 private, a TODO to add a public getter getTarget(), and a TODO to add a public setter setTarget(int target) that throws IllegalArgumentException below 10 or above 30 and otherwise stores the value. Check reads the class, its fields and methods and compares them with the task; it does not compile or run the code.
