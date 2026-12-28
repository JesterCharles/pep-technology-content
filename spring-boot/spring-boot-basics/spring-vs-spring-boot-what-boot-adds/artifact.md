# Spring vs Spring Boot: what Boot adds

## Objectives

- Distinguish the Spring Framework (the IoC container and Spring MVC) from Spring Boot (starters, auto-configuration and an embedded server) for a described application setup task
- Name what Boot adds for a web application that plain Spring leaves to the developer: curated dependency management through the spring-boot-dependencies BOM or the starter parent, starters as convenient sets of managed dependencies, auto-configured beans and an embedded server started from a main method
- Explain why a Spring Boot application runs with java -jar or mvn spring-boot:run without deploying to a separately installed server

## Teaching

Spring Framework is the engine; Spring Boot sits on top and removes setup work.

| Capability | Provided by | Without Boot, you would… |
| --- | --- | --- |
| The IoC container: creates your objects (beans) and wires them together | Spring Framework | Start and configure the container yourself |
| Request mapping: routes a request to a controller method, like a Javalin route | Spring MVC (Spring Framework) | Register the web layer by hand |
| Dependency management: the `spring-boot-dependencies` BOM (a list of compatible versions) or the starter parent | Spring Boot | Pick and match every library version yourself |
| Starters: bundles of managed dependencies for one capability | Spring Boot | List each library separately |
| Auto-configuration: beans created from the libraries your build includes (the classpath) | Spring Boot | Write the configuration for each piece |
| An embedded server, started from `main` | Spring Boot | Install a server and deploy the app into it |

A useful test: if the feature describes what your running code does, it is usually the framework. If it describes what you no longer have to set up, it is usually Boot.

A Boot application's entry point is a normal main class:

```
@SpringBootApplication
public class InventoryApplication {
  public static void main(String[] args) {
    SpringApplication.run(
        InventoryApplication.class, args);
  }
}
```

`SpringApplication.run` starts the container and, for a web app, the embedded server. Boot needs Java 17 or later.

Every Boot release comes with a tested set of library versions. A build that inherits the Boot parent, or imports the `spring-boot-dependencies` BOM, gets that set for every library Boot manages. The dependency is then declared without a `<version>`:

```
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

A starter such as this one is a bundle: one dependency that brings the libraries a capability needs, each at the managed version.

The Spring Boot Maven plugin repackages your build into an executable jar that holds your classes, your dependencies and the embedded server. These commands build and inspect one:

| Command | What it does |
| --- | --- |
| `mvn package` | Builds the executable jar in `target/`. `./mvnw package` does the same through the Maven wrapper; `-q` silences the build output. |
| `jar tf jar` | Lists every file inside the jar. |
| `unzip -p jar entry` | Prints one file from the jar. |
| `java -jar jar` | Starts the app from the jar. No Maven and no installed server are needed. |

For example, `unzip -p target/inventory-1.0.jar META-INF/MANIFEST.MF` prints the manifest of an inventory jar. The practice terminal has another project, whose jar is `target/demo-0.0.1-SNAPSHOT.jar`. Inside a jar, the files sit in fixed places:

| Entry | What it holds |
| --- | --- |
| `BOOT-INF/classes` | Your compiled classes and settings files. |
| `BOOT-INF/lib` | Your dependencies, including the embedded server library. |
| `META-INF/MANIFEST.MF` | `Main-Class` names Boot's launcher; `Start-Class` names your own main class. |

Use `mvn spring-boot:run` while you develop and `java -jar` on the packaged file wherever the service runs. A jar is not a program, so running the file directly fails: Java has to run it.

## Recap

- Spring Framework is the engine: the container and Spring MVC.
- Spring Boot adds managed versions, starters, auto-configuration and an embedded server.
- An executable jar runs with `java -jar` because the server travels inside it.

The Quick reference keeps this syntax handy.

## Cheat sheet

Start with the rows that mention beans or request mapping. For the server row, ask who had to install the server before Boot.

The question is about who decides which version of a library your project uses. Which Boot mechanism lets you declare a dependency with no version and still get a tested one?

The first table lists the commands that package, inspect and start a jar. Build the jar first, then read what is inside it. Which command starts a jar without Maven?

Quick reference Close Cheat sheet Boot commands and syntax from this topic, with generic examples Command or syntaxWhat it doesExample `@SpringBootApplication`Marks the Boot main classOn `class InventoryApplication` `SpringApplication.run(Main.class, args)`Starts the container and the embedded server`SpringApplication.run(InventoryApplication.class, args)` `mvn package`Builds the executable jarWrites `target/inventory-1.0.jar` `jar tf jar`Lists the files inside a jar`jar tf target/inventory-1.0.jar` `unzip -p jar entry`Prints one file from a jar`unzip -p target/inventory-1.0.jar META-INF/MANIFEST.MF` `java -jar jar`Starts a packaged app`java -jar target/inventory-1.0.jar` `mvn spring-boot:run`Starts the app while you developFrom the project folder The practice terminal answers the demo service's commands with canned responses.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot project page
- Spring Boot reference
- Spring Boot reference: System requirements
- Spring Framework reference: Container overview
- Spring Boot Maven plugin
- Spring Boot reference: SpringApplication
- Spring Boot reference: Nested JARs
- Spring Boot reference: Launching executable jars
- Spring Boot reference: Dependency versions

## Static interaction alternatives

### predict

Question: a team adds the Boot parent, the web MVC starter and a @SpringBootApplication main class that calls SpringApplication.run to its working Spring MVC app. What changes for them? Options: the controllers must move to a new set of Boot-only annotations; nothing at runtime changes, Boot only generates a skeleton; the app now needs a newer, separately installed Tomcat; main starts an embedded server and Boot supplies versions and setup. Answer: main starts an embedded server and Boot supplies versions and setup. Boot adds managed versions, auto-configuration and an embedded server on top of the same Spring MVC. The other options describe a replacement of Spring MVC, a skeleton generator only, or a separate server install.

### mcq

Question: A colleague wants the JSON library's version to match Spring's. What provides that? Options: Spring MVC, because it serializes JSON at runtime.; The embedded server, because it ships the library.; Boot dependency management through the BOM or starter parent.; Auto-configuration, which downloads the newest version at startup. Answer: Boot dependency management through the BOM or starter parent. Declaring a managed dependency without a version picks up the curated, tested one.

### terminal

Practice terminal for the demo service, with canned responses. mvn -q package prints nothing and builds target/demo-0.0.1-SNAPSHOT.jar. jar tf target/demo-0.0.1-SNAPSHOT.jar lists the jar, including BOOT-INF/lib/tomcat-embed-core-11.0.27.jar. unzip -p target/demo-0.0.1-SNAPSHOT.jar META-INF/MANIFEST.MF prints Main-Class (Boot's launcher) and Start-Class (com.example.DemoApplication). java -jar target/demo-0.0.1-SNAPSHOT.jar starts the app on port 8080. Running the jar file directly answers Permission denied.
