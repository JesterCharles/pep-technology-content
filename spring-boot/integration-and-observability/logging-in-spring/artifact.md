# Reading: logging in Spring

## Objectives

- Log with an SLF4J logger at the right level and set levels per package with logging.level properties
- Read Spring Boot's default console log line to find the time, level, thread, logger and message
- Keep secrets and personal data out of log messages

## Teaching

You chose log levels in Java Foundations Logging. What is new is Spring Boot's default level, so guess.

A class has `log.debug("Loaded {} rows", rows.size());` and the app runs with default logging settings.

Spring uses the same SLF4J API you met in Java Foundations. A `{}` placeholder is filled in only if the line is actually logged.

```
private static final Logger log = LoggerFactory.getLogger(BookingService.class);

log.info("Booking {} created", id);
log.warn("Workshop {} nearly full", wid);
log.error("Payment failed for booking {}", id, ex);
```

ERROR something failed. WARN something odd, still working. INFO key business events. DEBUG developer detail. Set levels per package:

```
logging.level.com.acme=debug
logging.level.org.hibernate.SQL=debug
```

Like any property, a level can also be set at startup with an environment variable or a `--logging.level...` argument, as in Configuration files and profiles.

A default console line has fixed parts:

```
2026-11-04T09:14:03.218Z  INFO 4312 --- [shop] [nio-8080-exec-1] c.acme.BookingService : Booking 42 created
```

That is the time, level, process id, application name (when `spring.application.name` is set), thread, logger and message. The thread name helps you follow one request among concurrent ones.

Keep secrets and personal data out of messages: never log passwords, tokens (strings that prove who is calling, often sent after the word Bearer) or full card numbers. Log an id rather than the person's details.

Production shows no debug output from your package. You need more detail about one package briefly, without changing code.

Activity 2's per-package level settings apply here.

## Recap

Every activity is answered, but this topic is not complete yet: 0 of 4 activities are done. Open an activity that did not pass and use Restart activity to try it again.

- Use SLF4J with `{}` placeholders, at the level that matches the meaning.
- Set levels per package with `logging.level.*`.
- Read the time, level, thread and logger on each line, and keep secrets out.

## Cheat sheet

Where to act: Read the definitions in the teaching panel.

Next step: For each message, first ask whether the user's request still succeeded. If not, it is the failure level. If it did, ask whether someone watching production needs to see it.

Where to act: Find the logger part, then read the message after it.

Next step: Ask whether the value could harm someone if the log were shared.

- The default root level is INFO.
- To log an exception, pass it as the last argument.

## Sources

Status: Sources checked on 30 November 2026.

- https://docs.spring.io/spring-boot/reference/features/logging.html
- https://docs.spring.io/spring-boot/appendix/application-properties/index.html

## Static interaction alternatives

### predict

**Why each option is right or wrong**

- **A. Not this one:** Levels exist so that you can filter.
- **B. Not this one:** Logging is not rate-limited this way by default.
- **C. Correct answer:** Right. Levels below the threshold are dropped.
- **D. Not this one:** A filtered line is simply ignored.

### drag

**Answer and reason for each row**

- **Booking 42 was created: INFO.** A key business event.
- **Payment call failed, and the booking was not saved: ERROR.** An operation failed.
- **Partner replied slowly but successfully: WARN.** Odd, but the work still succeeded.
- **Mapping 18 entities to DTOs: DEBUG.** Detail useful only while investigating.

### mcq

**What each line shows**

- **Line 1 (leave):** A plain id and event is fine.
- **Line 2 (mark):** AuthService wrote this line: a password must never be logged, at any level.
- **Line 3 (leave):** No secret or personal data.
- **Line 4 (mark):** TokenFilter wrote this line: a bearer token works as a credential, so logging it gives away access.

### mcq

**Why each option is right or wrong**

- **A. Not this one:** That makes normal detail look like failures.
- **B. Correct answer:** Right. A property sets the level for one package, and an environment variable or argument can supply it. It takes effect when the app restarts with the new setting.
- **C. Not this one:** That floods the logs and may expose data.
- **D. Not this one:** That bypasses levels and structure, and it needs a rebuild.
