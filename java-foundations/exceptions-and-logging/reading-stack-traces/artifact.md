# Reading stack traces

## Objectives

- Find the exception type, message and first line of your own code in a stack trace
- Follow a Caused by: chain to the root cause
- Explain what a helpful NullPointerException message says about which value was null

## Teaching

A stack trace is a snapshot of the call stack at the moment the exception was created, newest call on top.

Read it from the top. The first line names the exception class, with its package, then a colon and the message.

Each `at` line below is one method call that was still running: package and class, method, then file name and line number in parentheses. A `java.base/` prefix marks JDK code, which is very rarely the bug.

Scan down to the first `at` line in your own package: that is where your code made the call that failed. The lines below it show how the program got there.

Code often catches one exception and throws another with the first as its cause. The trace then prints the outer exception first, then a `Caused by:` section for its cause, then that cause's cause, and so on.

The last `Caused by:` is the root cause: the original failure, and usually where the fix belongs. A line such as `... 1 more` means the rest of that section's frames match the bottom frames of the section above, so Java leaves them out.

A `NullPointerException` message on current JDKs, including Java 25, says what failed and which value was `null`:

```
Cannot invoke "String.length()" because "code" is null
```

First comes the action that failed, then the value that was `null`, here a local variable named `code`. A field of the current object is shown as `this.` followed by the field name. A value returned by a method is shown as `the return value of "Class.method()"`. A local variable's name appears only when the class was compiled with debug information (`javac -g`); otherwise you see a placeholder such as `"<local4>"`.

## Recap

- The first line gives the exception type and message; the `at` lines list running calls, newest first.
- Start with the first `at` line in your own package, not the JDK lines above it.
- With `Caused by:` sections, the last one is the root cause, usually where the fix belongs.
- A `NullPointerException` message names the failed action and the exact value that was `null`.

The Quick reference keeps these patterns handy.

## Cheat sheet

Each piece below, then the same text in the trace above. A piece from the first line is either before the colon or after it. For an `at` line, check its prefix, then count which line in your own package comes first from the top.

A shop tells you your delivery is late because the courier was late. The courier was late because the depot released the parcel late. The depot was late because a truck broke down. Complaining to the shop changes nothing; the broken truck is what someone has to repair.

Each excuse points to an earlier one, and the last one in the chain is the real problem to fix.

Each line below, then the same line in the trace above. Count the `Caused by:` headers above that line: none means the outer section, one means the middle section, two means the last section.

Optional time: about 5 minutes, in addition to this topic's time.

In any Java 25 setup you already use, write a short program whose `main` declares `String code = null;` and then prints `code.length()`. Compile and run it twice: once with plain `javac`, once with `javac -g`.

Success criteria: you can point to the part of each message that names the `null` value, and explain why only one run shows the name `code`.

The part of the message after the word `because`. It names one value in the failing line; match its wording to the pieces of that line, then choose the option that refers to it.

Quick reference Close Cheat sheet Stack trace patterns from this topic, with examples PatternWhat it tells youExample First lineException type, a colon, then the message`java.lang.NumberFormatException: For input string: "x2"` One frameClass and method, then file and line`at shop.Basket.quantity(Basket.java:5)` Root causeThe original failure, usually where the fix belongsThe last `Caused by:` section Null fieldA field of the current object was `null``because "this.orders" is null`

## Sources

Claims on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25. Every stack trace and message was produced on OpenJDK 25.0.4.1 (Temurin).

- Java SE 25 API: Throwable
- Java SE 25 API: StackTraceElement
- Java SE 25 API: NullPointerException
- JEP 358: Helpful NullPointerExceptions

## Static interaction alternatives

### predict

Question: a program in the package shop stopped with a NumberFormatException trace: three java.base frames, then shop.PriceList.price line 8, total line 14 and main line 20. Which line points to the code you should open first? Options: the NumberFormatException.forInputString frame; the Integer.parseInt line 565 frame; shop.PriceList.price(PriceList.java:8); shop.PriceList.main(PriceList.java:20). Answer: shop.PriceList.price(PriceList.java:8), the first line of your own code, where the bad text was passed to parseInt.

### drag

Six pieces of the Basket trace to sort into four lanes, Exception type, Message, First line of your own code and Another frame: java.lang.NumberFormatException; For input string: "twelve"; at java.base/java.lang.Integer.parseInt(Integer.java:565); at shop.Basket.quantity(Basket.java:5); at shop.Basket.addItem(Basket.java:9); at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67). Each piece gets one retry; after a second miss its lane is shown and the activity stays open until Restart activity.

### drag

Five lines of the ReportLoader trace to sort into three lanes, Outer exception, Middle cause and Root cause: java.lang.IllegalStateException: cannot load report; java.lang.IllegalArgumentException: bad line: ink, x2; at shop.ReportLoader.amount(ReportLoader.java:10); java.lang.NumberFormatException: For input string: "x2"; at shop.ReportLoader.amount(ReportLoader.java:8). Each line gets one retry; after a second miss its lane is shown and the activity stays open until Restart activity.

### mcq

Question: line 9 of Mailer.java is return order.customer().email().toLowerCase(); and the program stopped with java.lang.NullPointerException: Cannot invoke String.toLowerCase() because the return value of shop.Customer.email() is null. Which value was null? Options: order itself; the value returned by order.customer(); the value returned by email(); the result of toLowerCase(). A wrong first answer shows a retry: line 13 is return orders.size(); and the message says because this.orders is null.
