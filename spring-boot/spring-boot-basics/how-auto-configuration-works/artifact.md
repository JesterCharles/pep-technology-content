# How auto-configuration works

## Objectives

- Explain how @SpringBootApplication combines configuration, component scanning and auto-configuration
- Predict whether an auto-configured bean is created from its conditions, such as a class on the classpath, a property value or a missing user-defined bean
- Use the --debug condition evaluation report to find why an auto-configuration did or did not apply

## Teaching

Auto-configuration classes are ordinary configuration classes guarded by conditions:

| Condition | Matches when | The report says when it does not |
| --- | --- | --- |
| `@ConditionalOnClass` | A class is on the classpath | It did not find the required class, and names it. |
| `@ConditionalOnMissingBean` | You have not defined a bean of that type | It found a bean of that type already. |
| `@ConditionalOnProperty` | A property has the expected value. `@ConditionalOnBooleanProperty` does the same for true or false. | It did not find the property, or found a different value. |

Your own bean usually wins: the auto-configured one backs off when it finds yours.

Two arguments after the jar name help you see and change what Boot did:

| To do this | Add after the jar name | Example |
| --- | --- | --- |
| Print the conditions evaluation report | `--debug` | `java -jar target/inventory.jar --debug` |
| Set a property for one run | `--name=value` | `java -jar target/inventory.jar --server.port=9090` |

The report has a Positive matches part for what applied and a Negative matches part for what was skipped, with the reason:

```
Positive matches:
-----------------
   WebMvcAutoConfiguration matched:
      - @ConditionalOnClass found required classes 'jakarta.servlet.Servlet', ... (OnClassCondition)

Negative matches:
-----------------
   DataSourceConfiguration.Dbcp2:
      Did not match:
         - @ConditionalOnClass did not find required class 'org.apache.commons.dbcp2.BasicDataSource' (OnClassCondition)
```

The shop's `pom.xml` has the web MVC starter, the JPA starter, H2 and `spring-boot-h2console`, the Boot 4 module that holds the H2 console's auto-configuration. It is packaged as `target/shop-0.0.1-SNAPSHOT.jar`. A teammate expects the console at `/h2-console`, but it never appears.

The shop defines its own `JsonMapper` bean, the object that turns Java objects into JSON. A teammate worries that Boot will now also create one and that the two will conflict.

`@SpringBootApplication` is a shortcut for three annotations. Writing them out lets you change one without the others:

| Annotation | What it adds |
| --- | --- |
| `@SpringBootConfiguration` | Makes the class a source of bean definitions. |
| `@EnableAutoConfiguration` | Applies the conditional auto-configuration classes from the last activity. |
| `@ComponentScan` | Finds your components from the class's package down. Explicit base packages replace that default. |

```
@ComponentScan({"com.example.a", "com.example.b"})
```

That example scans only those two packages. The shop's main class, `ShopApplication`, is in `com.acme.shop`, and a teammate's `OrderController` lives in `com.acme.web`, which the default scan does not reach.

## Recap

- `@SpringBootApplication` turns on auto-configuration and scanning.
- Conditions on the classpath, missing beans and properties decide what is created.
- Run with `--debug` to read positive and negative matches.
- Written out, each part can change on its own: explicit scan packages replace the default.

The Quick reference keeps this syntax handy.

## Cheat sheet

The second table shows the argument that prints the report and the one that sets a property. Read the report's Negative matches for the console: the property it names is the one to set, in full.

The shop declared its own `JsonMapper` bean, and Boot's version is registered conditionally. What condition does Boot's auto-configured bean check before it is created?

Each TODO is one row of the table. Explicit scan packages replace the default, so list the shop's own package as well as the new one.

Quick reference Close Cheat sheet Conditions, report options and annotations from this topic, with generic examples Command or syntaxWhat it doesExample `@ConditionalOnClass`Matches when a class is on the classpath`@ConditionalOnClass(DataSource.class)` `@ConditionalOnMissingBean`Matches when you defined no bean of that typeOn an auto-configured `@Bean` method `@ConditionalOnProperty`Matches when a property has the expected value`@ConditionalOnProperty(name = "inventory.audit", havingValue = "true")` `--debug` or `debug=true`Prints the conditions evaluation report at startup`java -jar target/inventory.jar --debug` `--name=value`Sets a property for one run`--server.port=9090` Positive and Negative matchesThe report's two parts: what applied, and what was skipped with the reasonRead Negative matches for a missing feature `@SpringBootApplication(exclude = …)`Turns one auto-configuration off`@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)` `@ComponentScan({…})`Scans only the listed packages`@ComponentScan({"com.acme.inventory", "com.acme.billing"})` The practice editor checks code against the task's checklist; it does not compile or run it. The practice terminal answers with canned responses.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Auto-configuration
- Spring Boot reference: Using the @SpringBootApplication annotation
- Spring Boot reference: Creating your own auto-configuration
- Spring Boot reference: SpringApplication
- Spring Boot 4.1 reference: JSON

## Static interaction alternatives

### predict

Question: your app has the JPA starter and H2 on the classpath, and you wrote no DataSource bean. What does Boot do at startup? Options: it sets up a DataSource for the H2 database; it fails until you write a DataSource bean by hand; it downloads a database server; it ignores the database until a request arrives. Answer: it sets up a DataSource for the H2 database. The class is on the classpath and you defined no bean of your own, so the conditions match. Boot does not download or install anything, and auto-configuration runs while the app starts.

### terminal

Practice terminal for the shop, with canned responses. java -jar target/shop-0.0.1-SNAPSHOT.jar --debug starts the app and prints a conditions evaluation report whose Negative matches list H2ConsoleAutoConfiguration as not matching because the spring.h2.console.enabled property was not found. Starting with --spring.h2.console.enabled=true adds the log line that the H2 console is available at /h2-console. Other jar names, JVM options and Maven's own flags answer with an error or a note.

### mcq

Question: the shop added its own JsonMapper bean, and a teammate fears a clash with Boot's. What happens? Options: both are created and startup fails; the shop's bean is ignored because auto-configuration runs last; Boot's JsonMapper backs off, so the shop's bean is the one used; Boot deletes the shop's bean. Answer: Boot's JsonMapper backs off, so the shop's bean is the one used.

### explore

Practice editor. Starter, ShopApplication.java: package com.acme.shop; three TODOs, each followed by an empty line where an annotation goes (make the class a source of bean definitions, turn on auto-configuration, scan com.acme.shop and com.acme.web); then public class ShopApplication with a main method that runs SpringApplication.run(ShopApplication.class, args) over two lines. Run checks the code against the three checklist items; it does not compile or run it.
