# Reading: logging in Spring

## Objectives

- Log with an SLF4J logger at the right level and set levels per package with logging.level properties
- Read Spring Boot's default console log line to find the time, level, thread, logger and message
- Keep secrets and personal data out of log messages

## Teaching

Spring uses the same SLF4J API you met in Java Foundations. A `{}` placeholder is filled in only if the line is actually logged.

```
private static final Logger log =
    LoggerFactory.getLogger(BookingService.class);

log.info("Booking {} created", id);
log.warn("Workshop {} nearly full", wid);
log.error("Payment failed for booking {}", id, ex);
```

Four levels cover most messages:

| Level | Use it for | Example |
| --- | --- | --- |
| `ERROR` | Something failed | Payment failed for booking 42 |
| `WARN` | Something odd, but the work still succeeded | Workshop 7 nearly full |
| `INFO` | Key business events | Booking 42 created |
| `DEBUG` | Developer detail, useful while investigating | Loaded 18 rows |

Set levels per package:

```
logging.level.com.acme=debug
logging.level.org.hibernate.SQL=debug
```

Like any property, a level can also be set at startup with a `--logging.level...` argument, as in Configuration files and profiles. An environment variable works for packages such as `com.acme`, but not for `org.hibernate.SQL`, because the variable cannot carry its capital letters.

A default console line has fixed parts:

```
2026-11-04T09:14:03.218Z  INFO 4312 --- [shop] [nio-8080-exec-1] c.acme.BookingService : Booking 42 created
```

| Part | In the line above | What it tells you |
| --- | --- | --- |
| Time | `2026-11-04T09:14:03.218Z` | When the line was written |
| Level | `INFO` | How serious the message is |
| Process id | `4312` | Which process wrote it |
| Application name | `[shop]` | Shown when `spring.application.name` is set |
| Thread | `[nio-8080-exec-1]` | Which thread ran the code, which helps you follow one request among concurrent ones |
| Logger | `c.acme.BookingService` | The class that wrote the line |
| Message | `Booking 42 created` | What the code chose to say |

Keep secrets and personal data out of messages: never log passwords, tokens (strings that prove who is calling, often sent after the word `Bearer`) or full card numbers. Log an id rather than the person's details.

Production shows no debug output from your package. You need more detail about one package briefly, without changing code.

Activity 2's per-package level settings apply here.

## Recap

- Log with SLF4J and `{}` placeholders, at the level that matches the meaning.
- Read a default log line: time, level, process id, thread, logger and message.
- Keep passwords, tokens and personal data out of messages; log an id instead.
- Set levels per package with `logging.level.*`; the root level is the default for every other logger.
- Change a level without editing code: a property, environment variable or startup argument, then restart.

The Quick reference keeps this syntax handy.

## Cheat sheet

Read the definitions in the reading. For each message, first ask whether the user's request still succeeded. If not, it is the failure level. If it did, ask whether someone watching production needs to see it.

Look for anything that works as a credential or identifies a person, not only at the level. Which of the four lines carry a password, an email address or a token?

You need a change that is narrow (one package), temporary, and made without touching code. Which option changes a level through configuration rather than through code or output calls?

Quick reference Close Cheat sheet Logging calls and properties from this topic, with generic examples Command or syntaxWhat it doesExample `log.info("text {}", value)`Logs at INFO; each `{}` is filled only if the line is logged`log.info("Order {} shipped", id)` `log.error("text", value, exception)`An exception passed last is logged with its stack trace`log.error("Charge failed for {}", id, ex)` `logging.level.name=LEVEL`Sets the level of one package or class, and everything beneath it`logging.level.org.example.shop=warn` `logging.level.root=LEVEL`Sets the level every logger starts from`logging.level.root=warn` `--logging.level.name=LEVEL`The same property as a startup argument`java -jar shop.jar --logging.level.org.example.shop=debug` `ERROR` · `WARN` · `INFO` · `DEBUG`From most to least serious; the default level is INFO, so DEBUG lines are droppedA `log.debug` line does not print by default

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Logging
- Spring Boot reference: Common application properties

## Static interaction alternatives

### predict

Question: a class has log.debug("Loaded {} rows", rows.size()); and the app runs with default logging settings. Does the line appear? Options: yes, because every log call prints; only on the first call; no, because the default level is INFO and DEBUG lines are dropped; it throws an exception because DEBUG is disabled by default. Answer: no. Levels below the threshold are dropped, and a filtered line is simply ignored.

### mcq

Question: which of four log lines should never have been written? Line 1: INFO c.acme.BookingService, Booking 42 created. Line 2: DEBUG c.acme.AuthService, Login for ana@example.com with password winter2026. Line 3: WARN c.acme.PartnerClient, Partner replied in 2400 ms. Line 4: INFO c.acme.TokenFilter, a Bearer token. Options: lines 2 and 4; line 2 only; lines 1 and 3; all four. Answer: lines 2 and 4. Line 2 logs a password and an email address, and line 4 logs a bearer token, which works as a credential. Lines 1 and 3 hold only an id and a timing.

### mcq

Question: you need debug detail from one package in production, briefly, without changing code. What do you change? Options: change every log.debug call to log.error so the detail always prints; set logging.level.com.acme.booking=debug in config, then remove it; set the root level to TRACE permanently; add System.out.println lines. Answer: set logging.level.com.acme.booking=debug in config. A property sets the level for one package, and an environment variable or argument can supply it. It takes effect when the app restarts with the new setting. Changing calls to error makes normal detail look like failures, a permanent TRACE root floods the logs and may expose data, and println bypasses levels and structure and needs a rebuild.
