# Logging

## Objectives

- Explain why a program logs instead of printing with System.out
- Choose a log level for an event, from debug to error
- Log an exception with its stack trace and without sensitive data

## Teaching

Every log message carries a level, and configuration sets a threshold. Messages at or above the threshold are written; the rest are dropped without changing the code.

```
private static final Logger log =
    LoggerFactory.getLogger(
        Checkout.class);
// {} is replaced by orderId
log.info("order {} placed", orderId);
```

SLF4J's levels, from most to least detailed:

| Level | What it is for |
| --- | --- |
| TRACE and DEBUG | Details that help a developer follow what the code did |
| INFO | Normal milestones, such as a server starting or an order being placed |
| WARN | Something unexpected that the program handled, such as a retry |
| ERROR | An operation failed |

With a threshold of INFO, INFO, WARN and ERROR are written; DEBUG and TRACE are dropped.

`System.out.println` writes every line the same way, every time, to one place. A logger separates what the code reports from how it is handled: the code says the level and the message, and configuration decides the threshold, the format, such as time and class name, and the destination, such as the console or a file. Changing any of those needs no code change.

To log a failure with its stack trace, pass the exception itself as the last argument. SLF4J then prints the stack trace after the message. Passed anywhere else, or as `e.getMessage()`, it is only text.

```
log.error("could not save invoice {}",
    invoiceId, e);
```

Logs are copied to files and monitoring tools and read by many people. OWASP lists data to keep out of them, including passwords, session ids, access tokens and payment card data. Identify what failed by a safe id, such as an order number.

## Recap

- A logger attaches a level to each message; configuration sets the threshold, format and destination without code changes.
- Levels from most to least detailed: TRACE, DEBUG, INFO, WARN, ERROR.
- Pass the exception as the last argument to log its stack trace.
- Keep passwords, tokens, session ids and payment card data out of logs; identify things by safe ids.

The Quick reference keeps this syntax handy.

## Cheat sheet

Each event below, one at a time. Ask who needs the message and when: only a developer tracing code, anyone watching normal operation, someone who should know a problem was handled, or someone who must act because something failed.

A ship's crew writes every event in a logbook and marks each entry as routine, notable or urgent. At sea the captain reads only the urgent entries each hour; after a storm the engineers read every routine entry too. Nobody rewrites the logbook for each reader; each reader just chooses which marks to read.

Levels are the marks, and configuration is each reader choosing which marks to see.

What the operations team and the developers each want, in the question. Match each wish to what a logger adds to every message and what configuration chooses, then check which option covers all of them without changing any code.

The `System.out.println` call at the end of the editor. The payment failed and the order was not placed. Pick the matching level method on `log`, and decide which of the two variables in the comments is safe to show.

Another hint Hint 2 of 2 for Activity 4

Inside the parentheses of your `log` call. Write a message with one `{}` for the safe id, then list the arguments in order: the id for the `{}`, and after it the caught exception variable itself, not its message.

Quick reference Close Cheat sheet SLF4J logging syntax from this topic, with generic examples Command or syntaxWhat it doesExample CreateA logger for one class`private static final Logger log = LoggerFactory.getLogger(Checkout.class);` PlaceholderEach `{}` is replaced by the next argument`log.info("order {} placed", orderId);` With stack traceThe exception goes last`log.error("could not save invoice {}", invoiceId, e);` Keep outNever written to a logpasswords, tokens, session ids, card numbers The practice editor on this page reads one logging statement and shows what a simple SLF4J logger set to INFO writes for it. It does not run real Java.

## Sources

Claims on this page were checked against these live pages on 6 November 2026 (UTC). Logger output was confirmed with SLF4J 2.0.17 and its simple backend on OpenJDK 25.0.4.1 (Temurin).

- Java Language Specification, chapter 3: Lexical Structure
- Javalin documentation: Logging
- SLF4J user manual
- SLF4J FAQ
- OWASP Logging Cheat Sheet

## Static interaction alternatives

### predict

Question: an SLF4J logger set to INFO receives a debug, an info and a warn call. Which lines appear? Options: all three lines; the INFO line order A-1001 placed and the WARN line payment service slow, retry 1 of 3; only the WARN line; the INFO and WARN lines with {} as typed. Answer: the INFO and WARN lines, with each {} replaced by the next argument; DEBUG is below the threshold.

### drag

Seven events to sort into four levels, DEBUG, INFO, WARN and ERROR: server started and listening on port 7070; computed discount 0.10 for cart 98 from 3 rules; payment service timed out, retrying, attempt 2 of 3; could not save order A-1001, so the customer saw an error page; user 1042 signed in; configured theme value is invalid, using the default; the two values compared on each pass of a matching loop. Each event gets one retry; after a second miss its level is shown and the activity stays open until Restart activity.

### mcq

Question: a service prints everything with System.out.println; operations want only warnings and errors with a time stamp in a file, and developers want debug details locally. What does switching to a logger give you? Options: faster code because a logger never builds message strings; nothing new, println output can be filtered the same way; automatic removal of secrets from every message; a level on every message, while configuration chooses the threshold, format and destination without code changes. A wrong first answer shows a retry about deleting and retyping debug println lines.

### explore

Practice editor on one statement inside catch (PaymentException e), where orderId is A-1001, cardNumber is 1234-5678-9012-3456 and the logger threshold is INFO. Three TODOs above the starter's println line: log at the level for a failed operation instead of println; name the order by its safe id and keep the card number out; include the stack trace. Run checks the statement, then shows what it writes. A debug call writes nothing at an INFO threshold; passing e.getMessage() logs card declined as text but no stack trace; a {} with no argument left for it is printed as {}.
