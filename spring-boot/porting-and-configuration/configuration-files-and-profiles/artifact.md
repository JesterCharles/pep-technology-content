# Configuration files and profiles

## Objectives

- Read settings from application.properties or application.yaml into a @ConfigurationProperties record and with @Value
- Activate a profile with spring.profiles.active and predict which profile-specific value wins for a given set of files
- Predict the effective value when the same property is set in a properties file, an environment variable and a command-line argument

## Teaching

Boot reads a setting into code in one of two ways:

| Annotation | What it reads |
| --- | --- |
| `@Value("${key}")` | One setting, into one constructor parameter or field. |
| `@ConfigurationProperties("prefix")` | Every key under the prefix, into a typed record. The prefix plus a component name is the key. |

With these settings in `application.properties`:

```
app.report.title=Weekly
app.report.rows=50
```

a record binds the whole group, and a parameter reads one key:

```
@ConfigurationProperties("app.report")
record ReportProperties(String title, int rows) {}

// reads one key into the parameter
ReportController(
    @Value("${app.report.title}") String title) {
  this.title = title;
}
```

Boot converts `rows` to an `int`, and `@ConfigurationPropertiesScan` on the application class finds the record. `application.yaml` holds the same keys, nested:

```
app:
  report:
    title: Weekly
    rows: 50
```

The jar has `app.limit=10`. Production sets `APP_LIMIT=50` in the environment and starts with `java -jar app.jar --app.limit=75`.

When several places set the same key, Spring Boot uses one value. The more directly a value belongs to this one run of the app, the more weight it has; the file packed in the jar has the least.

One jar runs everywhere because each place overrides only what differs. Later sources override earlier ones:

| Source | Example | Overrides |
| --- | --- | --- |
| `application.properties` in the jar | `app.report.rows=50` | Nothing: it is the default. |
| `application-profile.properties`, while that profile is active | `application-qa.properties` with `app.report.rows=60` | The base file. |
| An environment variable | `APP_REPORT_ROWS=70` | Both files. |
| A command-line argument | `--app.report.rows=80` | Everything above. |

A variable's name is the key in uppercase, with dots turned into underscores and dashes removed. In a Unix shell, `NAME=value java -jar app.jar` sets a variable for that one start.

A profile file joins only while its profile is active; with none set, Boot uses the `default` profile. Three places can activate one:

| Where | Example |
| --- | --- |
| In `application.properties` | `spring.profiles.active=qa` |
| In the environment | `SPRING_PROFILES_ACTIVE=qa` |
| On the command line | `--spring.profiles.active=qa` |

This app's givens: `application-staging.properties` holds `server.port=8081`, and the old start script is `java -jar app.jar --server.port=7000`.

## Recap

- `@ConfigurationProperties("app.report")` binds every key under a prefix to a record whose component names finish the keys; `@Value("${key}")` reads one key.
- A profile file such as `application-qa.properties` joins only while its profile is active; with none set, Boot uses the `default` profile.
- Later sources override earlier ones: the base file, then the active profile's file, then an environment variable, then a command-line argument.
- One jar runs everywhere; each place supplies only the settings that differ.

The Quick reference keeps this syntax handy.

## Cheat sheet

Each TODO is one row of the table. Which annotation binds a whole group of settings, and which one reads a single key?

Three sources set `app.limit` here, and only one value wins. Which of them sits highest in Spring Boot's order: the packaged file, an environment variable, or a command-line argument?

Read the port in the log after each start. Which source outranks the environment variable, and is it on your command line?

Quick reference Close Cheat sheet Configuration syntax from this topic, with generic examples Command or syntaxWhat it doesExample `@ConfigurationProperties("prefix")`Binds every key under the prefix to a record; component names finish the keys`@ConfigurationProperties("app.report")` `@Value("${key}")`Reads one key into a parameter or field`@Value("${app.report.title}")` `@ConfigurationPropertiesScan`On the application class: finds `@ConfigurationProperties` records`@ConfigurationPropertiesScan` `application-profile.properties`Joins only while that profile is active`application-qa.properties` `--spring.profiles.active=profile`Activates a profile from the command line`--spring.profiles.active=qa` `NAME=value java -jar app.jar`Sets an environment variable for that one start, in a Unix shell`APP_REPORT_ROWS=70 java -jar app.jar` Environment variable namesUppercase the key, turn dots into underscores, remove dashes`app.report.rows` is `APP_REPORT_ROWS` Precedence, lowest firstBase file, active profile's file, environment variable, command-line argument`--app.report.rows=80` beats `APP_REPORT_ROWS=70` The practice editor on this page checks code against the task's checklist; it does not compile or run it. The practice terminal answers with canned logs.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Externalized configuration
- Spring Boot reference: Profiles
- Spring Boot reference: Common application properties

## Static interaction alternatives

### predict

Question: application.properties has app.welcome=Hello and application-local.properties has app.welcome=Hello from local. The app starts with java -jar app.jar and no profile set. What is app.welcome? Options: Hello from local; Hello; Hello and Hello from local joined; startup fails because no profile is set. Answer: Hello. With no profile set, Boot uses the default profile, so application-local.properties never loads. A profile file joins only while its profile is active, properties do not join, and having no active profile is normal.

### explore

Practice editor. Starter, Settings.java: comments listing the three settings in application.properties (app.feed.url, app.feed.limit and app.greeting) and noting that the application class has @ConfigurationPropertiesScan; a TODO above an empty record FeedProperties to bind the app.feed keys, with a TODO inside its parentheses for one component per key; and a GreetingController with a String greeting field, a TODO above its constructor to read app.greeting into the parameter, and the constructor itself. Run checks the code against the three checklist items; it does not compile or run it.

### mcq

Question: The jar has app.limit=10, production sets APP_LIMIT=50 in the environment and starts with java -jar app.jar --app.limit=75. What is app.limit? Options: 50; 10; startup fails because of the conflict; 75. Answer: 75. Command-line arguments outrank environment variables and files.

### terminal

Practice terminal for starting the app with java -jar app.jar, with canned logs. The staging profile's file sets server.port=8081. Each start prints which profile is active and the port Tomcat started on. A profile can be activated from the command line, from the environment or with a system property, and the port can come from the profile file, an environment variable, a system property or a command-line argument; the log shows the one that wins. Commands that are not java -jar app.jar starts print Not supported here.
