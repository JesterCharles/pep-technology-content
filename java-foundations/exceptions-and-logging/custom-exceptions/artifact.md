# Custom exceptions

## Objectives

- Define a custom exception class with a constructor that takes a message and a cause
- Throw a custom exception for a broken business rule
- Wrap a low-level exception in a custom one without losing its cause

## Teaching

Dev.java suggests writing your own exception class when the Java platform has no type for the failure, or when callers benefit from telling your failures apart from everyone else's.

A broken business rule, such as an order for more units than are in stock, fits that well: callers can catch your `OutOfStockException` on its own and show a helpful message. A plain programming mistake already has a precise standard type:

| Mistake | Standard type |
| --- | --- |
| A bad argument | `IllegalArgumentException` |
| A forbidden `null` | `NullPointerException` |
| A bad index | `IndexOutOfBoundsException` |

Wrapping turns a low-level failure into one that speaks your program's language, while `getCause()` still leads back to what really happened. A caller can handle your exception, and a developer reading the stack trace still sees the original under `Caused by:`.

An exception is an object with a type, a message and an optional cause. A custom exception adds a type that names a failure in your program's own terms.

A custom exception is a class that extends `Exception` (checked) or `RuntimeException` (unchecked). Its constructors forward to the parent with `super(...)`. `Exception` has a constructor for a message, and one for a message plus a `Throwable` cause.

```
class StockException
        extends Exception {
    StockException(String message) {
        super(message);
    }
}
```

Throw it where a business rule breaks: `throw new StockException("only 2 left");`. When you catch a low-level exception and throw your own, pass the caught one as the cause. Otherwise its message and stack trace are lost.

## Recap

- A custom exception extends `Exception` (checked) or `RuntimeException` (unchecked), and its constructors forward a message, and optionally a cause, with `super(...)`.
- Throw it where a rule of your domain breaks; use standard JDK exceptions for ordinary programming mistakes.
- When you wrap a low-level exception, pass it as the cause so `getCause()` and `Caused by:` still show the original.

The Quick reference keeps this syntax handy.

## Cheat sheet

Each failure below, one at a time. Ask whether the failure would make sense in any Java program, like a bad index, or only in this business, like an empty stock shelf.

A shop assistant tells a customer, "Your order cannot ship this week," and staples the warehouse's original note, "Forklift broken in aisle 4," to the back of the order form. The customer gets a message they understand, and the manager who later reads the form still learns exactly what went wrong.

Your exception is the message for the customer; the cause is the stapled original note.

The `catch` block, and the constructor it calls. Read the two arguments of the `new InventoryException(...)` call, then recall what the reading says `getCause()` still leads back to.

Inside the `QuantityException` class, below its existing constructor. Copy the shape of the existing constructor, add a second parameter of type `Throwable`, and forward both parameters to the parent constructor that accepts a message and a cause.

Another hint Hint 2 of 2 for Activity 4

The `throw` in the `catch` block, then the TODO about the business rule. The caught exception is the variable named in `catch (NumberFormatException e)`; add it as a second argument. For the rule, test `n` with an `if` and throw the new exception inside it, before `return n;`.

Quick reference Close Cheat sheet Custom exception syntax from this topic, with generic examples Command or syntaxWhat it doesExample Checked custom typeNames a failure of your own domain`class StockException extends Exception { ... }` Message onlyForwards the message to the parent`super(message);` Throw for a ruleStops the operation where a rule breaks`throw new StockException("only 2 left");` Read the causeThe exception that led to this one, or `null``ex.getCause()` The practice editor on this page reads one exception class and one method, checks them with javac's rules for the types it uses, then calls the method on five inputs. It does not run real Java.

## Sources

Claims on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Compiler messages and program output were confirmed on OpenJDK 25.0.4.1 (Temurin).

- Java Language Specification, chapter 3: Lexical Structure
- Dev.java: How to Throw Exceptions
- Java SE 25 API: Exception
- Java SE 25 API: Throwable

## Static interaction alternatives

### predict

Question: inside a catch for NumberFormatException, new RuntimeException("bad quantity") is created and its getCause() printed. What does the last line print? Options: java.lang.NumberFormatException: For input string: "ten"; null; bad quantity; it does not compile. Answer: null. The caught exception was never passed to the new one, so it has no cause.

### drag

Six failures to sort into two lanes, Custom exception and Standard exception: an order for more units than are in stock; a null argument that must not be null; a transfer below an account's overdraft limit; a list index past the end; a booking for a flight that has already departed; a month number of 13 from buggy calling code. Each failure gets one retry; after a second miss its lane is shown and the activity stays open until Restart activity.

### mcq

Question: InventoryException has a message constructor and a message-and-cause constructor; stock.csv does not exist, so Files.readString throws java.nio.file.NoSuchFileException: stock.csv, and the catch block throws new InventoryException("cannot load stock", e). What does the caller's ex.getCause() print? Options: null; cannot load stock; java.nio.file.NoSuchFileException: stock.csv; InventoryException: cannot load stock. A wrong first answer shows a retry where only the message is passed.

### explore

Practice editor on a QuantityException class and a parseQuantity(String text) method in Quantity.java. Three TODOs: add a constructor that takes a message and a cause; keep the caught exception e as the cause in the catch block; throw quantity must be at least 1 when n is less than 1. Run checks the code with javac's rules for the types it uses, then calls parseQuantity with 3, 1, ten, 0 and -1; for an exception it prints getMessage(), then | cause: and getCause(). Passing e before the class has a matching constructor fails to compile: constructor QuantityException in class QuantityException cannot be applied to given types.
