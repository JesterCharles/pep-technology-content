# Running a first program

## Objectives

- Compile a source file with javac and run the resulting class with java
- Run a single source file directly with java Hello.java and say when that shortcut is enough
- Fix a program from a compiler error message by locating its file, line and cause

## Teaching

Every Java program has the same frame. This whole program is in a file named `Welcome.java`:

```
public class Welcome {
    public static void main(String[] args) {
        System.out.println("Welcome to the team!");
    }
}
```

| Part | What it does |
| --- | --- |
| `class Welcome` | Names the program. With `public`, the name must match the file name, capitals included. |
| `main` | The method where Java starts running. Copy its first line exactly for now. |
| `System.out.println` | Prints the text in quotes. The statement ends with `;`. |

Each `{` opens a block and needs a matching `}`. Then you run it in two steps, or one:

| Command | What it does |
| --- | --- |
| `javac Welcome.java` | Compiles: checks the code and writes `Welcome.class`. It prints nothing when it works. |
| `java Welcome` | Runs the compiled class. Give the class name, without `.class`. |
| `java Welcome.java` | Compiles in memory and runs, in one step. It writes no `.class` file. Enough for one small file. |

Java 25 also accepts a shorter `void main()`. Most team code still uses the full line above.

Two statements print text. One ends the line after printing, the other does not.

| Statement | Prints | The next print starts |
| --- | --- | --- |
| `System.out.println("Hi");` | `Hi` | on a new line |
| `System.out.print("Hi");` | `Hi` | on the same line, right after it |
| `System.out.println();` | nothing | on a new line, so this makes an empty line |

Text goes in double quotes. `+` joins text to more text or to a number: `"Week " + 1` prints `Week 1`.

Java is case-sensitive: `System` starts with a capital S, and `println` is all lowercase.

Three statements and what they print:

```
System.out.print("Ready");
System.out.println("!");
System.out.println("Go");
```

```
Ready!
Go
```

When `javac` finds a mistake, it writes no `.class` file and prints an error instead:

```
$ javac Score.java
Score.java:3: error: cannot find symbol
        System.out.printn("Score: 10");
                  ^
  symbol:   method printn(String)
  location: variable out of type PrintStream
1 error
```

Read it in order: `Score.java` is the file, `3` is the line, and `cannot find symbol` is the cause. The `^` marks where on the line Java noticed it, and `symbol:` names what it could not find.

| Message | Usual cause |
| --- | --- |
| `';' expected` | The statement on that line is missing its `;` at the end. |
| `cannot find symbol` | A name is misspelled or has the wrong capitals. |
| `package system does not exist` | `System` was typed with a small `s`. |
| `unclosed string literal` | Text is missing its closing `"`. |

`javac` checks the code's shape, like a missing `;`, before it checks names. So fix the first error and compile again: the next one may appear only then.

This time only the class line is there: you add `main` and everything inside it.

## Recap

- Write a class named after its file, with a `main` method where Java starts.
- Print with `println`, which ends the line, or `print`, which leaves the next print on the same line.
- Compile with `javac Hello.java` and run the class with `java Hello`, or run one file in one step with `java Hello.java`.
- Read a compile error by its file, line and cause, and fix the first one before you compile again.

The Quick reference keeps this syntax handy.

## Cheat sheet

Compare `Hello.java` with `Welcome.java` on the left. The class line is already there; what goes inside its braces in `Welcome`? Then type the commands from the table, with `Hello` in place of `Welcome`.

Run it first and read Output: where do the two texts meet? The table says which statement leaves the next print on the same line. Change that statement on the line that should end.

In Output, read only the first line of the error: the number after the file name is the line to edit. Find its message in the table on the left, change that one thing, then run again and repeat.

Quick ref, in the topic bar, has the class and `main` lines. The class name comes from the file name. Then one print statement per line of the banner, each one ending its line.

Quick reference Close Cheat sheet Java syntax, commands and compile errors from this topic, with generic examples Command or syntaxWhat it doesExample `public class Name { … }`A class; with `public`, its name matches the file name`public class Greeter` in `Greeter.java` `public static void main(String[] args) { … }`The method where Java starts runningInside the class braces `System.out.println(x);`Prints x, then ends the line`System.out.println("Ready");` `System.out.print(x);`Prints x and stays on the same line`System.out.print("Total: ");` `System.out.println();`Ends the line, or prints an empty line`System.out.println();` `"text" + value`Joins text with more text or a number`"Week " + 1` prints `Week 1` `javac Name.java`Compiles; writes `Name.class` and prints nothing when it works`javac Greeter.java` `java Name`Runs a compiled class; no `.class` ending`java Greeter` `java Name.java`Compiles in memory and runs one file, in one step`java Greeter.java` `File.java:line: error: cause`A compile error: the file, the line, then the cause`Score.java:3: error: cannot find symbol` `';' expected`The statement on that line is missing its `;``System.out.println("Hi")` `cannot find symbol`A name is misspelled or has the wrong capitals`System.out.printn("Hi");` `package system does not exist``System` was typed with a small `s``system.out.println("Hi");` `unclosed string literal`Text is missing its closing `"``System.out.println("Hi);` The practice compiler on this page reads small programs that print. Real `javac` checks much more, and can report several errors in one run.

## Sources

Checked against these live sources on 2026-12-01, and every compiler and launcher message on this page against a real JDK 25.0.5 run on the same day.

- Dev.java: Getting Started with Java
- Dev.java: Launching Simple Source-Code Programs
- JEP 330: Launch Single-File Source-Code Programs
- JEP 512: Compact Source Files and Instance Main Methods (JDK 25)
- The java command, JDK 25
- The javac command, JDK 25
- PrintStream (print and println), Java SE 25 API

## Static interaction alternatives

### predict

Question: when javac Hello.java works, what does it print? Options: the program's output; a message such as Compiled successfully; nothing at all; a list of the files it made. Answer: nothing at all. When javac succeeds it prints nothing and quietly writes Hello.class. It only compiles, so nothing runs until the java command. It has no success message, and it does not list the file it wrote; ls shows it.

### terminal

Editor and practice terminal. Starter, Hello.java: public class Hello { // TODO: add main, so the program prints Hello, Java! } Worked result: inside the class, write public static void main(String[] args) { System.out.println("Hello, Java!"); }. In the terminal, javac Hello.java prints nothing and creates Hello.class; java Hello prints Hello, Java!; java Hello.java also prints Hello, Java! and writes no class file. java Hello.class fails with Error: Could not find or load main class Hello.class, because java takes the class name.

### explore

Practice editor. Starter, Badge.java: a main method with System.out.print("Name: Ana"); and System.out.print("Team: Payments");, each under a TODO that names the line it should print, which prints Name: AnaTeam: Payments on one line. Worked result: use System.out.println for the first statement (or both), so the output is Name: Ana on the first line and Team: Payments on the second.

### explore

Practice editor. Starter, Invoice.java: a main method with system.out.println("Invoice ready"); on line 4 and System.out.println("Invoice sent") without a semicolon on line 6, each under a TODO that asks to fix the error javac reports on that line. javac first reports Invoice.java:6: error: ';' expected. After adding the semicolon at the end of line 6, it reports Invoice.java:4: error: package system does not exist, because system needs a capital S. With both fixed, it compiles and prints Invoice ready, then Invoice sent.

### explore

Practice editor. Starter, Banner.java: public class Banner { // TODO: add the main method, so it compiles and runs // TODO: inside main, print the banner's first line // TODO: then print its second line, and nothing after it }. Worked result: public class Banner { public static void main(String[] args) { System.out.println("== Payments build =="); System.out.println("Status: passing"); } }. javac Banner.java prints nothing, and java Banner prints the two lines.
