# Generating a Spring Boot project and its structure

## Objectives

- Generate a Maven Spring Boot project with Spring Initializr, choosing the Java version, group, artifact and the web starter
- Locate the main application class, application.properties, src/main and src/test, and the parent and starter dependencies in pom.xml of a generated project
- Build and run the generated project's tests with Maven and start the application, then read the startup log to find the port it listens on

## Teaching

Spring Initializr at start.spring.io turns a few choices into a ready-to-build project:

| Initializr choice | Example | What it becomes |
| --- | --- | --- |
| Project | Maven | A `pom.xml` and the `./mvnw` wrapper |
| Language | Java | Source files under `src/main/java` |
| Java version | 25 | `<java.version>` in `pom.xml` |
| Group | `com.acme` | `groupId`, and the first part of the base package |
| Artifact | `workshops` | `artifactId`: the project folder and jar name, and the end of the base package |
| Dependencies | Spring Web | A starter in `pom.xml`: `spring-boot-starter-webmvc`. Spring Reactive Web is the separate WebFlux stack. |

The generated project, trimmed to its key files:

```
workshops/
├── pom.xml
├── mvnw
└── src/
    ├── main/
    │   ├── java/com/acme/workshops/
    │   │   └── WorkshopsApplication.java
    │   └── resources/
    │       └── application.properties
    └── test/java/com/acme/workshops/
        └── WorkshopsApplicationTests.java
```

- workshops/ (the project folder)
    - pom.xml
    - mvnw
    - src/
          - main/
                  - java/com/acme/workshops/WorkshopsApplication.java
                  - resources/application.properties
          - test/java/com/acme/workshops/WorkshopsApplicationTests.java

Settings live in `src/main/resources` and tests in `src/test/java`. The main class carries `@SpringBootApplication`; by default, component scanning finds your classes in its package or below it. In the practice terminal, `cat path` prints a file.

A teammate moves `RoomController` to the package `com.other.web`, while the main class stays in `com.acme.workshops`. The app starts without an error, but requests to the controller return 404.

A generated project includes the Maven wrapper, so `./mvnw` works even when Maven is not installed. Three commands show it is healthy:

| Command | What it proves |
| --- | --- |
| `./mvnw test` | The generated test passes: the application context loads. |
| `./mvnw spring-boot:run` | The app starts. The startup log names the port. |
| `curl localhost:port/` | The app answers on that port. |

The default port is 8080 unless settings say otherwise, so read the log instead of assuming.

## Recap

- Initializr generates the build file, main class, settings file and a test.
- Choose the group and artifact with care: together they form the base package.
- Code belongs in or below the main class package, so component scanning finds it.
- `./mvnw test` proves it builds, and the startup log shows the port.

The Quick reference keeps this syntax handy.

## Cheat sheet

The tree shows each file's path from the project folder. The settings file does not sit beside `pom.xml`: which folder holds the files that are not Java code?

The 404 started only after `RoomController` changed package, while the main class stayed where it was. Which packages does Spring scan to find controllers, given the class that carries `@SpringBootApplication`?

The table lists one command for each item. The port in the startup log is the one to call.

Quick reference Close Cheat sheet Project layout and commands from this topic, with a generic inventory project Command or syntaxWhat it doesExample `pom.xml`The build file: Boot parent, Java version and startersAt the project root `src/main/java`Your code, in or below the main class's package`com/acme/inventory/InventoryApplication.java` `src/main/resources`Settings and other non-code files`application.properties` `src/test/java`Tests`InventoryApplicationTests.java` `./mvnw test`Runs the tests, including the context loadFrom the project folder `./mvnw spring-boot:run`Starts the app; the log names the portFrom the project folder `server.port=n`Sets the port the app listens on`server.port=9090` `Tomcat started on port n (http)`The log line that names the real port`Tomcat started on port 9090 (http)` The practice terminals answer a generated project's commands with canned output.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot tutorial: Your first application
- Spring Boot reference: Build systems
- Spring Boot reference: Structuring your code
- Spring Boot reference: Using the @SpringBootApplication annotation
- Spring Boot reference: Running your application
- Spring Initializr (start.spring.io)
- Spring Initializr reference
- Maven in five minutes
- Spring Boot Maven plugin

## Static interaction alternatives

### predict

Question: your team wants a Maven service on Java 25 whose code lives under com.acme.workshops and that answers REST requests. Which Initializr settings give you that? Options: Group com.acme, Artifact workshops, Java 25, dependency Spring Web; Group workshops, Artifact com.acme, Java 25, dependency Spring Web; Group com.acme, Artifact workshops, Java 25, dependency Spring Reactive Web; Group com.acme, Artifact workshops, Java 25, no dependencies. Answer: the first. The group and artifact join to make the base package, and Spring Web brings Spring MVC and an embedded server. Swapping them would put the code under workshops.com.acme, Spring Reactive Web is the separate WebFlux stack, and with no dependency nothing serves HTTP requests.

### terminal

Practice terminal for the generated workshops project, with canned responses. cat pom.xml prints the build file: the spring-boot-starter-parent, groupId com.acme, artifactId workshops, java.version 25 and the spring-boot-starter-webmvc starter. cat src/main/java/com/acme/workshops/WorkshopsApplication.java prints the main class with @SpringBootApplication and SpringApplication.run. cat src/main/resources/application.properties prints spring.application.name=workshops. A path that does not exist answers No such file or directory.

### mcq

Question: a teammate moved RoomController to the package com.other.web while the main class stays in com.acme.workshops, and every request to it now returns 404. Why? Options: controllers must live in src/main/resources; by default, Spring scans only the main class's package and below; the pom.xml must list every controller class by its full package name first; port 8080 only serves the main class package. Answer: by default, Spring scans only the main class's package and below, so the moved controller was never registered.

### terminal

Practice terminal for the workshops project, with canned responses. ./mvnw test runs the generated test and ends with BUILD SUCCESS. ./mvnw spring-boot:run prints a startup log whose Tomcat line names the port the app listens on. curl to that port answers with the JSON body of Spring Boot's 404 error page, because no controller maps the path yet. curl to another port cannot connect.
