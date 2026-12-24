# Installing Java and the IDE

## Objectives

- Install a JDK 25 LTS build and Apache Maven, then confirm both with java -version and mvn -v
- Tell the JDK from a JRE and explain why javac, java and Maven must each be found on the PATH
- Open a Maven project in the IDE and select JDK 25 as its project SDK

## Teaching

A JRE only runs programs and has no `javac`, so pick the full JDK 25, the current long-term support (LTS) release.

As in the Linux course, the shell searches the `PATH` folders from left to right and runs the first match.

| Command | What it does |
| --- | --- |
| `which java` | Prints where the shell found `java` |
| `echo $PATH` | Prints the `PATH` folders, separated by `:` |
| `export PATH="dir:$PATH"` | Puts dir first, keeping the old folders, for this session |
| `export JAVA_HOME=dir` | Tells Maven to use the Java in `dir/bin` |
| `java -version` | Prints the version of the `java` found first; `javac -version` and `mvn -v` do the same |

The shell looks only inside the folders `PATH` lists, not in their subfolders, so list the folder that holds the commands themselves, usually called `bin`. For a tool installed in `/opt/gradle`, that is `export PATH="/opt/gradle/bin:$PATH"`.

Maven runs Java from `JAVA_HOME` if it is set, and otherwise the `java` found on `PATH`.

This course uses IntelliJ IDEA. Two settings make a Maven project work:

| Step | Where | Why |
| --- | --- | --- |
| Open the project | File \| Open, choose the project's `pom.xml`, then Open as Project | The IDE reads `pom.xml`, Maven's project file |
| Set the JDK | File \| Project Structure \| Project, then the SDK list | The project SDK is the JDK the IDE compiles with |

The IDE keeps its own JDK list, separate from your terminal's `PATH`. If the JDK you need is not listed, Add JDK from disk and choose its home folder.

Most install problems come down to what each folder holds and which comes first. `ls` with a folder lists the tools in it: try `ls /opt/jre-25/bin`.

### Now install on your own computer

1. JDK 25: get the JDK, not JRE, for your system and architecture from Eclipse Temurin's releases page. Windows (x64 only): keep the `PATH` feature, turn on `JAVA_HOME`. Linux: `temurin-25-jdk`.
2. Maven: Installing Apache Maven; put its `bin` folder on `PATH`.
3. IDE: JetBrains installation guide; open `starter/pom.xml` as a project with JDK 25.
4. Check: in a new terminal, `java -version`, `javac -version` and `mvn -v` show 25.

If you see `command not found` (Windows: `is not recognized`), put that tool's `bin` folder on `PATH`; if an installer wants an administrator password, ask your instructor.

## Recap

- Install the full JDK 25: it has `javac` as well as `java`; a JRE only runs programs.
- The shell runs the first match it finds in `PATH`, left to right; put the JDK's and Maven's `bin` folders first.
- Maven uses `JAVA_HOME` when it is set; check each tool with `java -version`, `javac -version` and `mvn -v` in a new terminal.
- In the IDE, open the project's `pom.xml` as a project and select JDK 25 as the project SDK.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run `echo $PATH` and `which java`, and compare the folders with where JDK 25 and Maven live. A new `PATH` that lists both `bin` folders before `$PATH` puts them first and keeps the old folders.

The table names the file to open and the menu that sets the SDK. A Maven project is described by its `pom.xml`. Then match the SDK to the Java version the lab needs.

Start with `which java`, then `ls` that folder: is `javac` there? Look in `/usr/lib/jvm` for another Java folder, and check its `bin` folder.

Quick reference Close Cheat sheet Commands and IDE settings from this topic, with generic examples Command or syntaxWhat it doesExample `java -version`Shows which Java runs, and its version`java -version` `javac -version`Shows whether the compiler is found, and its version`javac -version` `mvn -v`Shows Maven's version and the Java it uses`mvn -v` `which tool`Shows where the shell found a tool (macOS, Linux)`which java` `echo $PATH`Shows the folders the shell searches, in order`echo $PATH` `export PATH="folder:$PATH"`Puts a folder first, keeping the rest, for this session`export PATH="/opt/tool/bin:$PATH"` `export JAVA_HOME=folder`Sets the Java that Maven uses`export JAVA_HOME=/opt/tool` File | Project Structure | ProjectSets the project SDK in IntelliJ IDEASDK: 25 An `export` line lasts for the current terminal only; add it to your shell's startup file (for example `~/.bashrc` or `~/.zshrc`) to keep it. On Windows, the Temurin installer can set `PATH` and `JAVA_HOME` for the JDK; you add Maven's `bin` folder to `Path` yourself. Version numbers on your machine will differ from the practice terminals.

## Sources

Checked against these live official sources on 2026-12-02.

- Oracle Java SE Support Roadmap
- OpenJDK: JDK 25
- JDK 25 Installation Guide: overview
- Eclipse Temurin releases page
- Linux packages
- Windows .msi
- Dev.java: Getting started with Java (JDK, JRE and PATH)
- Installing Apache Maven
- Maven download page
- JetBrains installation guide
- IntelliJ IDEA: Maven (open an existing Maven project)
- IntelliJ IDEA: SDKs
- Dev.java: Building a Java application in IntelliJ IDEA
- Dev.java: Building a Java application in VS Code

## Static interaction alternatives

### predict

Question: Ana installed JDK 25 and Maven. In a new terminal, java -version reports Java 17 and mvn -v prints command not found. What is the most likely cause? Options: PATH lists an older Java first, and lacks Maven's bin folder; the JDK 25 download was only a runtime, so the compiler is missing; Maven only runs inside an IDE, not in a terminal; the terminal needs JAVA_HOME set, and nothing more. Answer: the first. The shell runs the first java it finds in PATH order, and it cannot find mvn until Maven's bin folder is on PATH.

### terminal

Practice terminal on Ana's simulated machine. PATH starts with /usr/lib/jvm/java-17/bin, then /opt/jdk-25/bin, /usr/bin and /bin; Maven is in /home/ana/tools/apache-maven-3.10.0/bin, which is not on PATH. which java prints /usr/lib/jvm/java-17/bin/java, and mvn -v prints bash: mvn: command not found. Worked result: export PATH="/opt/jdk-25/bin:$HOME/tools/apache-maven-3.10.0/bin:$PATH". Then java -version and javac -version report 25.0.4.1, and mvn -v prints Apache Maven 3.10.0 with Java version: 25.0.4.1.

### explore

Practice IDE settings. To open the lab project, File | Open offers the src folder, pom.xml then Open as Project, or Main.java only; File | Project Structure | Project | SDK offers No SDK, 17 (/usr/lib/jvm/java-17) or 25 (/opt/jdk-25). Worked result: pom.xml then Open as Project, and SDK 25. Opening only src or one .java file does not import the Maven project; JDK 17 is older than the Java 25 the lab needs, and with no SDK the IDE cannot compile the code.

### terminal

Practice terminal on Raj's simulated machine. PATH starts with /opt/jre-25/bin, a runtime-only folder holding java but no javac, then /usr/bin and /bin. A full JDK 25 is in /usr/lib/jvm/jdk-25, and Maven in /home/raj/tools/apache-maven-3.10.0/bin, which is not on PATH. JAVA_HOME is not set. Worked result: export PATH="/usr/lib/jvm/jdk-25/bin:$HOME/tools/apache-maven-3.10.0/bin:$PATH" and export JAVA_HOME=/usr/lib/jvm/jdk-25. Then javac -version reports 25.0.4.1 and mvn -v reports Java version: 25.0.4.1 with runtime /usr/lib/jvm/jdk-25.
