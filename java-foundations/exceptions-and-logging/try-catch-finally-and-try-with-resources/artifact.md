# try/catch/finally and try-with-resources

## Objectives

- Catch a specific exception and order catch blocks from most to least specific
- Predict when a finally block runs
- Close a resource automatically with try-with-resources

## Teaching

When the `try` block throws, Java walks down the `catch` blocks and runs only the first one whose type matches. A `finally` block, if present, runs as the `try` statement ends.

A `catch` block for a type also matches every subclass of that type. So order the blocks from most specific to least specific:

- `NumberFormatException` extends `IllegalArgumentException`, which extends `RuntimeException`, which extends `Exception`.
- `ArithmeticException`, thrown by integer division by zero, also extends `RuntimeException`.

A `catch (Exception e)` placed first would match all of them. The compiler then rejects any later block for a subclass with `exception ... has already been caught`, because that block could never run. Catch the specific types you can respond to differently.

A `finally` block comes after the `try` block and any `catch` blocks. It runs whenever the `try` statement ends, whichever way it ends:

- the `try` block finishes, or a `catch` block handles the exception and finishes: `finally` runs, then the code after the statement;
- an exception that no `catch` matches, a new exception thrown from a `catch`, or a `return`: `finally` runs first, then the method is left.

That makes `finally` the place for clean-up that must always happen. One exception: `System.exit` stops the whole JVM and never returns, so a pending `finally` block never runs.

A file reader or a database connection must be closed when you are done. try-with-resources declares such resources in parentheses after `try`; each must implement `AutoCloseable`.

When the block ends, normally or by an exception, Java calls `close()` on every resource for you, in the reverse order of opening. A `catch` or `finally` written after it runs after the resources are already closed.

In a different case, one header might declare an `InputStream source` and then an `OutputStream sink`. A semicolon separates those declarations, both resources stay open for the body, and `sink` closes before `source`.

```
try (BufferedReader in =
        Files.newBufferedReader(path)) {
    return in.readLine();
} // in.close() has run here
```

## Recap

- Only the first matching `catch` block runs, and a block also matches subclasses, so order blocks from most to least specific.
- A later `catch` for a subclass of an earlier one does not compile: it could never run.
- `finally` runs however the `try` statement ends, including a `return` or an uncaught exception; only stopping the JVM skips it.
- try-with-resources closes every resource automatically, in reverse order, before any `catch` or `finally` block runs.

The Quick reference keeps this syntax handy.

## Cheat sheet

The two `catch` blocks after the `try` block, starting at the line the compiler names in Problems. Ask which of the two caught types is the more specific one, using the family line in the reading.

Another hint Hint 2 of 2 for Activity 2

The whole `catch` block for the more specific type, from `catch` to its closing brace. Java checks the blocks from the top, so the block that should win for `"12a"` must come before the block that matches everything.

A hotel asks every guest to hand back the key card at the front desk on the way out. Whether you leave after a calm stay, after the staff sorted out a broken shower, or in a hurry because your plans changed, you pass the desk and return the card. Only when the whole building is evacuated does nobody stop at the desk.

The desk stop is the `finally` block: it happens on every way out, unless the whole program stops.

Each situation below, one at a time. First ask whether the JVM keeps running. If it does, `finally` runs; then ask whether the statement ended in a handled, normal way or by leaving the method with a `return` or an exception.

Optional time: about 5 minutes, in addition to this topic's time.

Take the `Res` class from the task. On paper or in any Java 25 setup you already use, write one `try` statement that opens a single `Res` named `log`, prints `working`, catches `IllegalStateException` to print `caught`, and has a `finally` block that prints `finished`. Then predict its output twice: once as written, and once after adding a line that throws `IllegalStateException` after `working`.

Success criteria: your statement compiles, and both predictions match a real run: in each, `close log` appears before any `catch` or `finally` line, and `finished` is always last.

Inside the empty `useBoth` method body. Start the resource-management statement whose header owns every resource that must close automatically.

Another hint Hint 2 of 2 for Activity 4

In that statement's resource header, then its body. Declare the two resources in opening order, separate their declarations correctly, then put the one print call in the body.

Quick reference Close Cheat sheet try, catch, finally and try-with-resources syntax from this topic, with generic examples Command or syntaxWhat it doesExample Specific firstThe first matching `catch` runs; put subclasses above their parents`catch (NumberFormatException e) { ... } catch (Exception e) { ... }` Several types, one blockOne block for unrelated types only`catch (NumberFormatException | ArithmeticException e)` `finally { ... }`Always runs as the `try` statement ends`finally { ... }` `try (resource) { ... }`Auto-close, in reverse order of opening`try (BufferedReader in = Files.newBufferedReader(path)) { ... }` The practice editors on this page read one method each: the first checks the order of its `catch` blocks and calls it on three inputs; the second reads how the resource statement is built. Neither runs real Java.

## Sources

Claims on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Compiler messages and program output were confirmed on OpenJDK 25.0.4.1 (Temurin).

- Java Language Specification, chapter 3: Lexical Structure
- Java Language Specification, chapter 14: Blocks, Statements, and Patterns
- Dev.java: Catching and Handling Exceptions
- Java SE 25 API: AutoCloseable
- Java SE 25 API: Runtime

## Static interaction alternatives

### predict

Question: NumberFormatException is a subclass of RuntimeException. A try block parses 12a and prints parsed n; a catch for NumberFormatException prints not a number; a catch for RuntimeException prints something else; finally prints done. What does it print? Options: not a number, something else, done; parsed 12, done; not a number, done; something else, done. Answer: not a number, then done. Only the first matching catch block runs, then finally.

### explore

Practice editor on one method in Ratio.java, ratio(String input). Its try block parses input and returns 100 divided by it; a catch for Exception returns Something went wrong, then a catch for NumberFormatException returns Enter digits only. As given it does not compile: exception NumberFormatException has already been caught. Two TODOs: order the catch blocks so every block can be reached, and make 12a get the digits message. Run checks the catch blocks, then calls ratio with 4, 12a and 0.

### drag

Six situations to sort into three lanes, Runs then the code after it, Runs then the method is left, and Does not run: the try block finishes; a matching catch handles a NumberFormatException; an ArithmeticException that no catch matches; return total; a catch throws a new IllegalStateException; System.exit(0). Each situation gets one retry; after a second miss its lane is shown and the activity stays open until Restart activity.

### explore

Practice editor on one method in UseBoth.java, static void useBoth(), whose body holds two TODOs: open Res a, then Res b, in one try-with-resources header, and print use once while both are open. Check reads how the method is built; it does not compile or run it. After the construction passes, a question asks which lines print and in what order.

### mcq

Question, shown after the construction passes: for the method you composed, which lines print and in what order? Options: open a, open b, use, close a, close b; open a, open b, use; open a, open b, use, close b, close a; open a, use, close a, open b, use, close b. A wrong first answer shows a retry: resources left then right, the body throws IllegalStateException stopped, and a matching catch prints handled stopped.
