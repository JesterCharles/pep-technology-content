# Secrets from the environment

## Objectives

- Supply a secret such as a database password or signing key through an environment variable mapped by relaxed binding instead of committing it in application.properties
- Fail fast at startup when a required secret is missing, using a required configuration property with no default
- Keep secrets out of logs, error messages and Git history, and explain why a committed secret must be rotated, not only deleted

## Teaching

A properties file ships inside the jar as plain text, so it should hold names, not secret values. Boot names the environment variable for a key by one rule:

| Property | Environment variable |
| --- | --- |
| `spring.mail.password` | `SPRING_MAIL_PASSWORD` |
| `app.jwt.secret-key` | `APP_JWT_SECRETKEY` |
| `app.cache.time-to-live` | `APP_CACHE_TIMETOLIVE` |

Uppercase the key, turn dots into underscores and remove dashes. The team keeps every key in the file with a placeholder, so the file shows what the app needs:

```
app.jwt.secret-key=${APP_JWT_SECRETKEY}
```

and the code reads the key as usual:

```
@Value("${app.jwt.secret-key}") String key;
```

Name the variable by Boot's rule, so the same variable also overrides the key directly. Inside `${…}` Spring looks the name up exactly as you write it, and with no default a missing variable stops startup for a key read with `@Value`. A default such as `${APP_JWT_SECRETKEY:fallback}` would let the app start without the secret. Settings that Boot binds into `@ConfigurationProperties` classes, such as `spring.mail.password`, keep an unresolved placeholder as plain text instead.

Deleting a line would also work, because the variable overrides the key directly, but a commented-out line is still committed.

An endpoint logs each request with `log.info("login {} {}", username, password);` to help debug a login problem.

`NAME=value java -jar app.jar` sets a variable for that one start, as in the configuration topic. Locally, keep real values in an untracked file listed in `.gitignore`; in production, a platform secret store injects them. A secret can leak in more places than the file:

| Where it leaks | What to do |
| --- | --- |
| Git history and every clone | Rotate it: replace the secret at its source. Deleting the line is not enough. |
| Logs | Never log the value, at any level. |
| Error responses | Send the client a plain message; the cause goes to the server's log. |

The reports service reads `@Value("${app.reports.token}")`, and its committed file holds only a placeholder for that key.

## Recap

- A value in `application.properties` ships in the jar and in every clone, so the file keeps names and placeholders, never secret values.
- Boot's environment name for a key is uppercase, with dots as underscores and dashes removed (`app.jwt.secret-key` is `APP_JWT_SECRETKEY`), and that variable also overrides the key directly.
- A placeholder with no default stops startup when its variable is missing; a default would hide the gap.
- A committed secret is rotated at its source, and logs and error responses never carry it.

The Quick reference keeps this syntax handy.

## Cheat sheet

Name each variable by Boot's rule from the table. Then put that name in a placeholder.

Think about where log lines travel after they are written. Which change keeps the password out of every copy of the log, at any level?

The failure names the exact variable it could not resolve. Set that variable on the same line as the command.

Quick reference Close Cheat sheet Secrets and environment syntax from this topic, with generic examples Command or syntaxWhat it doesExample Environment variable namesUppercase the key, turn dots into underscores, remove dashes; the variable also overrides the key directly`app.jwt.secret-key` is `APP_JWT_SECRETKEY` `key=${VAR}`Reads the variable, looked up exactly as written; for a key read with `@Value`, a missing variable stops startup`app.jwt.secret-key=${APP_JWT_SECRETKEY}` `key=${VAR:fallback}`Optional: a missing variable falls back. Not for secrets`app.cache.mode=${APP_CACHE_MODE:local}` `NAME=value java -jar app.jar`Sets a variable for that one start, in a Unix shell`APP_JWT_SECRETKEY=dev-only java -jar app.jar` `.gitignore`Keeps a local file of real values out of Git`secrets.local.properties` RotationA committed secret is replaced at its source, not only deletedIssue a new key, then revoke the old one The practice editor on this page checks the file against the task's checklist; it does not start anything. The practice terminal answers with canned logs.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Externalized configuration
- Spring Boot reference: Logging
- Spring Boot reference: Common application properties
- Spring Framework reference: Using @Value

## Static interaction alternatives

### predict

Question: the repository is private, and the built jar goes to a partner's server. application.properties holds the live payment API key. Who can read the key? Options: nobody, because a jar holds compiled code; only people with access to the repository; anyone who can open the jar, because the file is copied into it as plain text; only the partner's admins, after decompiling the classes. Answer: anyone who can open the jar. Boot packages application.properties inside the jar as a plain text file, so the repository's access rules do not follow it.

### explore

Practice editor. Starter, application.properties: a spring.datasource.url line for an in-memory H2 database; a comment that the code reads both keys with @Value; a TODO and then app.payment.api-key set to a literal key; and a TODO and then app.payment.webhook-secret set to a literal secret. Run checks the file against the two checklist items; it does not start anything.

### mcq

Question: An endpoint logs log.info("login {} {}", username, password). What should the team do? Options: change the level to DEBUG; keep it because logs are private; remove the password from the log message; encode the password in Base64 first. Answer: Remove the password from the log message. Logs are copied, shipped and retained, so a logged secret spreads far.

### terminal

Practice terminal for starting the reports service with java -jar app.jar, with canned logs. A start without its token prints an Application run failed error that ends with a Caused by line about a placeholder it could not resolve. A start with the token set in the environment for that one command prints the Tomcat started line and a Started line. Commands that are not java -jar app.jar starts print Not supported here.
