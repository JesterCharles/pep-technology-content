# Installing Java and the IDE

## Objectives

- Install a JDK 25 LTS build and Apache Maven, then confirm both with java -version and mvn -v
- Tell the JDK from a JRE and explain why javac, java and Maven must each be found on the PATH
- Open a Maven project in the IDE and select JDK 25 as its project SDK

## Teaching

The JDK holds `javac`, `java` and other tools. A JRE, a runtime, can only run programs and has no `javac`; some download pages still offer one, so always pick the full JDK 25, the current long-term support (LTS) release.

When you type a command, the shell searches the folders in `PATH` from left to right and runs the first match. These commands show and change what it finds:

| Command | What it does |
| --- | --- |
| `which java` | Prints the folder the shell found `java` in |
| `echo $PATH` | Prints the `PATH` folders, separated by `:` |
| `export PATH="/opt/tool/bin:$PATH"` | Puts a folder first and keeps the old ones, for this terminal session |
| `export JAVA_HOME=/opt/tool` | Tells Maven which Java to use: the one in `$JAVA_HOME/bin` |
| `java -version`, `javac -version`, `mvn -v` | Print the version each tool runs with |

Maven runs Java from `JAVA_HOME` if it is set, and otherwise the `java` found on `PATH`.

This course uses IntelliJ IDEA; VS Code with Java support is a documented alternative. Two settings make a Maven project work:

| Step | Where | Why |
| --- | --- | --- |
| Open the project | File \| Open, choose the project's `pom.xml`, then Open as Project | The IDE reads the POM and imports the Maven project |
| Set the JDK | File \| Project Structure \| Project, then the SDK list | The IDE compiles and checks the code with this JDK |

The IDE keeps its own JDK list, separate from your terminal's `PATH`. If the JDK you need is not listed, Add JDK from disk and choose its home folder.

The same two rules fix most install problems: what is in each folder, and which folder comes first. `ls` lists a folder, so `ls /opt/tool/bin` shows which tools a folder holds.

### Now install on your own computer

These lesson pages need nothing installed, but the coding labs run as real Java projects on your own computer. Install by following each vendor's official guide, linked below; those pages keep their steps current.

1. Find your architecture. macOS: Apple menu | About This Mac shows Chip on Apple silicon (choose aarch64) or Processor on Intel (choose x64). Windows: Settings | System | About, then System type: x64-based means x64. The Temurin Windows installer supports only x64 Windows, so if it says ARM-based, ask your instructor first. Linux: `uname -m` prints `x86_64` (x64) or `aarch64`.
2. Install JDK 25. On the Eclipse Temurin releases page, choose your system, your architecture, JDK 25 - LTS and the package type JDK, not JRE. Then follow the guide for your system: macOS .pkg, Windows .msi (keep the PATH feature and also turn on the `JAVA_HOME` feature) or Linux packages (the package is `temurin-25-jdk`).
3. Install Maven. Follow Installing Apache Maven: download the binary archive from the Maven download page, extract it, and add its `bin` folder to `PATH`.
4. Check in a new terminal, so it reads the new `PATH`: `java -version`, `javac -version` and `mvn -v` should each show 25. Your exact numbers may differ.
5. Install the IDE. Follow the JetBrains installation guide, open the lab's `starter/pom.xml` as a project and set JDK 25 as its SDK, as in IntelliJ IDEA: SDKs.

If a check fails: `command not found` (Windows: `is not recognized`) means that tool's `bin` folder is not on `PATH`; an older version means another Java comes first. If an installer shows an error or asks for an administrator password you do not have, stop and ask your instructor rather than removing other Java versions.

## Recap

- Install the full JDK 25: it has `javac` as well as `java`; a runtime only runs programs.
- The shell runs the first match it finds in `PATH`, left to right; put the JDK's and Maven's `bin` folders first.
- Maven uses `JAVA_HOME` when it is set; check each tool with `java -version`, `javac -version` and `mvn -v` in a new terminal.
- In the IDE, open the project's `pom.xml` as a project and select JDK 25 as the project SDK.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run `echo $PATH` and `which java`, and compare the folders with where JDK 25 and Maven live. A new `PATH` that lists both `bin` folders before `$PATH` puts them first and keeps the old folders.

Choose one option in each group, then Apply; feedback names any setting that is wrong. A Maven project is described by its `pom.xml`. Then match the SDK to the Java version the lab needs.

Start with `which java`, then `ls` that folder: is `javac` there? Look in `/usr/lib/jvm` for another Java folder, and check its `bin` folder. Maven lives in `~/tools`, as on Ana's machine.

Quick reference Close Cheat sheet Commands and IDE settings from this topic, with generic examples Command or syntaxWhat it doesExample `java -version`Shows which Java runs, and its version`java -version` `javac -version`Shows whether the compiler is found, and its version`javac -version` `mvn -v`Shows Maven's version and the Java it uses`mvn -v` `which tool`Shows the folder the shell found a tool in (macOS, Linux)`which java` `echo $PATH`Shows the folders the shell searches, in order`echo $PATH` `export PATH="folder:$PATH"`Puts a folder first, keeping the rest, for this session`export PATH="/opt/tool/bin:$PATH"` `export JAVA_HOME=folder`Sets the Java that Maven uses`export JAVA_HOME=/opt/tool` File | Project Structure | ProjectSets the project SDK in IntelliJ IDEASDK: 25 An `export` line lasts for the current terminal only; add it to your shell's startup file (for example `~/.bashrc` or `~/.zshrc`) to keep it. On Windows, the Temurin installer can set `PATH` and `JAVA_HOME` for the JDK; you add Maven's `bin` folder to `Path` yourself. Version numbers on your machine will differ from the practice terminals.

## Sources

Checked against these live official sources on 2026-12-02.

- Oracle Java SE Support Roadmap
- OpenJDK: JDK 25
- JDK 25 Installation Guide: overview
- Eclipse Temurin releases page
- macOS .pkg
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
- Apple: Mac computers with Apple silicon (About This Mac)
- Microsoft: 32-bit and 64-bit Windows (System type)
- uname(1) manual page

## Static interaction alternatives

### predict

Question: Ana installed JDK 25 and Maven. In a new terminal, java -version reports Java 17 and mvn -v prints command not found. What is the most likely cause? Options: an older Java folder comes first on PATH, and Maven's bin folder is not on PATH; the JDK 25 download was only a runtime; Maven only runs inside an IDE; the terminal needs JAVA_HOME and nothing else. Answer: the first. The shell runs the first java it finds in PATH order, and it cannot find mvn until Maven's bin folder is on PATH.

### terminal

Practice terminal on Ana's simulated machine. PATH starts with /usr/lib/jvm/java-17/bin, then /opt/jdk-25/bin, /usr/bin and /bin; Maven is in /home/ana/tools/apache-maven-3.10.0/bin, which is not on PATH. which java prints /usr/lib/jvm/java-17/bin/java, and mvn -v prints bash: mvn: command not found. Worked result: export PATH="/opt/jdk-25/bin:$HOME/tools/apache-maven-3.10.0/bin:$PATH". Then java -version and javac -version report 25.0.4.1, and mvn -v prints Apache Maven 3.10.0 with Java version: 25.0.4.1.

### explore

Practice IDE settings. To open the lab project, File | Open offers the src folder, pom.xml then Open as Project, or Main.java only; File | Project Structure | Project | SDK offers No SDK, 17 (/usr/lib/jvm/java-17) or 25 (/opt/jdk-25). Worked result: pom.xml then Open as Project, and SDK 25. Opening only src or one .java file does not import the Maven project; JDK 17 is older than the Java 25 the lab needs, and with no SDK the IDE cannot compile the code.

### terminal

Practice terminal on Raj's simulated machine. PATH starts with /opt/jre-25/bin, a runtime-only folder holding java but no javac, then /usr/bin and /bin. A full JDK 25 is in /usr/lib/jvm/jdk-25, and Maven in /home/raj/tools/apache-maven-3.10.0/bin, which is not on PATH. JAVA_HOME is not set. Worked result: export PATH="/usr/lib/jvm/jdk-25/bin:$HOME/tools/apache-maven-3.10.0/bin:$PATH" and export JAVA_HOME=/usr/lib/jvm/jdk-25. Then javac -version reports 25.0.4.1 and mvn -v reports Java version: 25.0.4.1 with runtime /usr/lib/jvm/jdk-25.
