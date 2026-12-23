# Environment variables and keeping secrets out of code

## Objectives

- Set, read and export an environment variable in the shell
- Explain why an unexported variable is not seen by a program you start
- Keep a secret out of commits by reading it from an environment variable and git-ignoring the .env file before it is ever added, and revoke or rotate any secret that was committed

## Teaching

A variable is a name that holds a value in your shell. Names are case-sensitive; environment ones are usually in capitals. Set one with no spaces around `=`; read it with `$` before the name.

| You type | What bash does |
| --- | --- |
| `TEAM=orders` | Sets `TEAM`; prints nothing |
| `echo "$TEAM"` | Prints `orders`, the value |
| `echo TEAM` | Prints the word `TEAM` |
| `TEAM = orders` | Looks for a command named `TEAM`: `bash: TEAM: command not found` |

Quotes keep a value with spaces as one word.

A shell variable stays inside this shell. An environment variable is one you exported: every program you start, such as a script, gets a copy of the environment. `env` lists it.

| You type | Effect |
| --- | --- |
| `NAME=value` | Sets a shell variable only |
| `export NAME` | Exports a variable that is already set |
| `export NAME=value` | Sets and exports in one step |

Exporting `GREETING`, checked with `env` and `grep`:

```
$ GREETING=hello
$ env | grep GREETING
$ export GREETING
$ env | grep GREETING
GREETING=hello
```

Variables last only as long as their shell: a new terminal starts without them, and each activity here opens a new one.

A key typed into code ends up in a commit, a snapshot git keeps even after you delete the line. A key that was ever committed counts as leaked: revoke (cancel) or rotate (replace) it with the service that issued it.

So code reads the key from an environment variable, and the value sits in a local `.env` file. List `.env` in `.gitignore` before git starts tracking (recording) it: `.gitignore` has no effect on tracked files.

| File | Holds | Committed? |
| --- | --- | --- |
| `payments.sh` | Code that reads `$PAYMENTS_KEY` | Yes |
| `.env` | The real value | No: `.gitignore` lists it |
| `.env.example` | A placeholder teammates copy | Yes |
| `.gitignore` | Names git leaves out | Yes |

In another project, Ana adds `tmp/` to its `.gitignore`. `>>` adds a line to the end of a file; `>` would replace the whole file:

```
$ echo "tmp/" >> .gitignore
$ cat .gitignore
*.log
tmp/
```

`source` file (or `.` file) runs a file's lines in this shell as if you typed them, so `NAME=value` lines become shell variables. Many tools and libraries load `.env` for you.

Example only: these names are not in your terminal. Loading a teammate's `colors.env`:

```
$ cat colors.env
THEME=dark
$ source colors.env
$ echo "$THEME"
dark
```

## Model

This terminal, in `~/orders-api` (simulated)

Shell variables

- None yet.

Environment variables

- None yet.

Lines in `.gitignore`

- *.log

## Recap

- `NAME=value` sets a shell variable; `$NAME` reads it.
- Programs you start get only exported variables (`export`, checked with `env`). A new terminal starts without them.
- Code reads a secret from the environment; its `.env` file is git-ignored before git tracks it, and a committed key is revoked or rotated.

## Cheat sheet

Setting and reading are two lines: one stores the value, the next asks for it. If you see `command not found`, look for spaces around `=`.

Ask whether `./app.sh` is part of this shell or a separate program it starts. If `env | grep` prints nothing, the variable is not in the environment yet.

You are adding a line, not replacing the file. Print the file after each change to see which lines it holds.

Ask which of this shell's variables a program you start receives. If the job says the key is not set, check the environment with `env | grep`.

Quick reference Close Cheat sheet Commands and syntax from this topic, with generic examples Command or syntaxWhat it doesExample NAME`=`valueSets a shell variable`GREETING=hello` `$`NAMEIs replaced by the variable's value`echo "$GREETING"` `export` NAMEPasses a variable that is set to the programs you start`export GREETING` `export` NAME`=`valueSets it and passes it on in one step`export GREETING=hello` `env`Lists the environment`env | grep GREETING` `source` fileRuns a file's lines in this shell`source colors.env` command `>>` fileAdds the output to the end of a file; `>` replaces it`echo "tmp/" >> .gitignore` `.env` and `.env.example` are a common convention, not part of bash or git. A real `env` lists more variables, in an order that varies.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow GNU/Linux (bash and coreutils); macOS and other systems can differ.

- GNU Bash 5.3 Reference Manual: shell parameters
- GNU Bash 5.3 Reference Manual: environment
- GNU Bash 5.3 Reference Manual: export, source and other builtins
- GNU Bash 5.3 Reference Manual: redirections
- GNU Bash 5.3 Reference Manual: history
- GNU Coreutils manual: env invocation
- GNU Coreutils manual: printenv invocation
- Git documentation: gitignore
- GitHub Docs: removing sensitive data from a repository

Not confirmed by these sources: the `.env` and `.env.example` convention, which no official bash or git source defines; that many tools and libraries load `.env` for you; that variable names are case-sensitive; that environment variable names are usually in capitals; and the exact wording of bash's error messages. GitHub's guide says to revoke or rotate a secret that is in a project's git history as the first step.

## Static interaction alternatives

### predict

Question: hello.sh holds echo "Hi, $FRIEND". You type FRIEND=Sam, then ./hello.sh. What does it print? Options: Hi, Sam; Hi, $FRIEND; Hi, with nothing after it; bash: FRIEND: command not found. Answer: Hi, with nothing after it. FRIEND=Sam set a shell variable only, and the script runs as a separate program that receives only exported variables, so $FRIEND is empty inside it.

### terminal

Terminal activity: set LOG_LEVEL with LOG_LEVEL=warn (no spaces around =), then print it with echo "$LOG_LEVEL", which prints warn. LOG_LEVEL = warn prints bash: LOG_LEVEL: command not found, and echo LOG_LEVEL prints the word LOG_LEVEL.

### terminal

Terminal activity: export LOG_LEVEL=debug (or LOG_LEVEL=debug, then export LOG_LEVEL). env | grep LOG_LEVEL prints LOG_LEVEL=debug. ./app.sh then prints log level: debug. Without export, ./app.sh prints log level: with nothing after it, because a program you start receives only exported variables.

### terminal

Terminal activity: cat .gitignore prints *.log. echo ".env" >> .gitignore adds .env as a new last line, and cat .gitignore then prints *.log and .env. Using > instead of >> replaces the file, so the *.log line is lost.

### terminal

Terminal activity: source .env sets PAYMENTS_KEY as a shell variable, so ./payments.sh still prints payments: PAYMENTS_KEY is not set. export PAYMENTS_KEY, then ./payments.sh prints payments: key loaded. set -a before source .env also exports what it sets.
