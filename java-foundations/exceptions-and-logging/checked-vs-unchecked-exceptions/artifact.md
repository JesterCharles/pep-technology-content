# Checked vs unchecked exceptions

## Objectives

- Tell checked exceptions from unchecked exceptions in the Throwable hierarchy
- Declare a checked exception with throws or handle it, as the compiler requires
- Decide whether a failure should be signalled with a checked or an unchecked exception

## Teaching

Every exception is an object whose class extends `Throwable`. Where a class sits in that family tree decides whether the compiler checks it.

- `Throwable`
    - `Error`, such as `OutOfMemoryError`: serious JVM problems. Unchecked.
    - `Exception`
          - `RuntimeException` and every class below it, such as `NullPointerException`. Unchecked.
          - Every other subclass, such as `IOException`. Checked.

For a checked exception, the compiler requires every method that can throw it to catch it or declare it with `throws`. Unchecked exceptions carry no such rule. A subclass keeps its parent's kind.

| Class | Extends |
| --- | --- |
| `FileNotFoundException` | `IOException` |
| `NumberFormatException` | `IllegalArgumentException` |
| `IllegalArgumentException`, `NullPointerException`, `ArithmeticException` | `RuntimeException` |
| `OutOfMemoryError` | `VirtualMachineError`, which extends `Error` |
| `InterruptedException` | `Exception`, directly |

When your own method must signal a failure, Dev.java gives one guideline: if a caller can reasonably be expected to recover, make it a checked exception; if a caller cannot do anything to recover, make it unchecked.

A missing file or a dropped connection is outside the program's control, and a caller can choose another file or try again, so the JDK uses the checked `IOException`. A bad argument from a bug in the calling code is different: the fix is to correct that code, so methods signal it with an unchecked exception such as `IllegalArgumentException`.

When a method calls code that can throw a checked exception, the compiler accepts one of two choices:

- Declare it: write `throws` and the exception type after the parameter list. The duty passes to every caller.
- Handle it: put the call inside `try { ... }` followed by `catch (TheType e) { ... }`, and decide there what the method does instead.

```
// Thread.sleep is declared:
//   throws InterruptedException
static void pause()
        throws InterruptedException {
    Thread.sleep(500);
}
```

The declared or caught type must cover what can be thrown. A broader parent such as `Exception` also compiles, but then every caller must deal with `Exception`.

## Recap

- `RuntimeException` and its subclasses, and `Error` and its subclasses, are unchecked; every other `Exception` is checked.
- For a checked exception, the compiler requires each method that can throw it to catch it or declare it with `throws`.
- Declaring a broader type passes the duty to callers in that broader form.
- Use checked exceptions for outside conditions a caller can recover from, and unchecked ones for bugs in the calling code.

The Quick reference keeps this syntax handy.

## Cheat sheet

Each class below, one at a time. Walk up its parent classes toward `Throwable`. Meeting `RuntimeException` or `Error` on the way makes it unchecked; reaching `Exception` without meeting `RuntimeException` makes it checked. A name ending in `Error` is a strong clue for Unchecked: under Error.

A courier's booking form asks what to do if nobody is home: leave the parcel with a neighbour, or bring it back tomorrow. You must tick one box before the booking is accepted, because an empty house is a normal risk you can plan for. The form has no box for writing the wrong street yourself; that mistake is fixed by correcting the address.

Checked exceptions are the risks you must plan for before the code is accepted; unchecked ones are mistakes you fix in the code.

The sentence that says what the method reads and why that read might fail. Ask who can act when that failure happens: a caller who can recover, or the author of the calling code. Then match your answer to the guideline above.

The method header, `static String firstLine(Path file)`, or around the two lines inside the method. Pick one of the two choices from the reading: tell callers that the method can fail, or deal with the failure inside the method.

Another hint Hint 2 of 2 for Activity 4

To declare, between the closing parenthesis of the parameter list and the opening brace; to handle, around both lines that read the file. Use the exact checked type named in the comment on line 1. A broader type also passes this method, but then `main`, which declares only that exact type, stops compiling.

Quick reference Close Cheat sheet Checked and unchecked exceptions, and the two ways to satisfy the compiler Kind or syntaxWhat it meansExample CheckedMust be caught or declared`IOException`, `FileNotFoundException`, `InterruptedException` UncheckedNo compiler rule`NullPointerException`, `IllegalArgumentException`, `ArithmeticException`, any `Error` `throws Type`Declare: the duty passes to every caller`static void pause() throws InterruptedException { ... }` `try { ... } catch (Type e) { ... }`Handle: decide here what happens instead`try { ... } catch (InterruptedException e) { ... }` The practice editor on this page checks one method against the compiler's checked-exception rules for the exception types used here, then calls it on two cases. It does not run real Java.

## Sources

Claims on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Compiler messages and program output were confirmed on OpenJDK 25.0.4.1 (Temurin).

- Java Language Specification, chapter 3: Lexical Structure
- Java Language Specification, chapter 11: Exceptions
- Dev.java: What Is an Exception?
- Dev.java: Unchecked Exceptions, the Controversy
- Java SE 25 API: RuntimeException
- Java SE 25 API: Error
- Java SE 25 API: Files

## Static interaction alternatives

### predict

Question: Files.readString(Path) is declared throws IOException. What happens when javac compiles a firstNote(Path file) method that calls it with no try/catch and no throws clause? Options: it compiles and a missing file returns an empty string; javac stops with unreported exception IOException, must be caught or declared to be thrown; it compiles, then crashes with NoSuchFileException when the file is missing; it compiles with a warning. Answer: javac stops, because IOException is checked and the method neither catches nor declares it.

### drag

Seven classes to sort into three lanes, Checked, Unchecked under RuntimeException, and Unchecked under Error: IOException, NumberFormatException, FileNotFoundException, NullPointerException, OutOfMemoryError, InterruptedException, ArithmeticException. Each class gets one retry; after a second miss its lane is shown and the activity stays open until Restart activity.

### mcq

Question: an importOrders(Path file) method reads an orders file that the user picked in a dialog a minute ago; the file may have been deleted since. How should it signal that it cannot read the file? Options: an unchecked IllegalArgumentException; a checked exception such as IOException, declared with throws; an Error; return null and throw nothing. A wrong first answer shows a retry about setDiscount(int percent), which accepts 0 to 100 and gets 150 from a typo in the caller's code.

### explore

Practice editor on one method in Notes.java, firstLine(Path file), which calls Files.readString (declared throws IOException); main is declared throws IOException. The starter does not compile: unreported exception IOException; must be caught or declared to be thrown. Two TODOs: declare the checked exception on the header or handle it around the two lines, and, if you handle it, give a missing file a non-empty message or an unchecked wrapper. Run checks the method with the compiler's checked-exception rules, then calls it with notes.txt, which prints hello, and with missing.txt.
