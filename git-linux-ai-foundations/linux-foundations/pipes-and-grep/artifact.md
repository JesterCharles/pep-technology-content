# Pipes and grep

## Objectives

- Explain what a pipe (|) passes from one command to the next
- Filter lines with grep, including -i and -v
- Count matching lines by piping grep into wc -l

## Teaching

Ana's team runs an orders service, and its log, `app.log`, is in the folder you are in. `cat` prints a whole file. `grep` prints only the lines that contain a pattern, here a plain word.

Type the pattern first, then the file: `grep` pattern file. `grep` matches exact case, so `WARN` and `warn` are different patterns. If no line matches, it prints nothing.

Ana looks for warnings:

```
$ grep WARN app.log
09:02 WARN slow response from /orders
09:07 WARN disk 85% full
```

An option goes after `grep` and before the pattern. Two options change which lines are kept:

| Command | Keeps | From `app.log` |
| --- | --- | --- |
| `grep WARN app.log` | Lines that contain `WARN`, exact case | 2 lines |
| `grep -i warn app.log` | Lines that contain `warn` in any case (`-i`: ignore case) | 2 lines |
| `grep -v WARN app.log` | Lines that do not contain `WARN` (`-v`: invert the match) | 6 lines |

With `-i`, a lowercase pattern also finds `WARN`. With `-v`, every line that does not match is kept.

A pipe, `|`, joins two commands. The left command's output, its standard output, becomes the right command's input, its standard input. Data flows left to right. A command line joined by pipes is a pipeline, and each command in it is a stage. Error messages travel separately, on standard error, and a plain pipe does not pass them on.

`wc -l` counts the lines it receives. Given a file name instead, it counts that file and prints the name after the number.

Counting the `INFO` lines, then the whole log:

```
$ grep INFO app.log | wc -l
3
$ wc -l app.log
8 app.log
```

A pipeline can hold more than one filter. Each `grep` keeps or drops lines from what it receives, and every stage sees only what the stage before it printed. So count last: once `wc -l` has run, the next stage receives only the number.

The `INFO` lines that are not about `ben`:

```
$ grep INFO app.log | grep -v ben
09:00 INFO server started on port 8080
09:01 INFO user ana signed in
```

## Model

`app.log`, the orders service log (simulated)

1. 1 09:00 INFO server started on port 8080
2. 2 09:01 INFO user ana signed in
3. 3 09:02 WARN slow response from /orders
4. 4 09:03 ERROR database timeout
5. 5 09:04 error retry failed for job 7
6. 6 09:05 INFO user ben signed in
7. 7 09:06 ERROR payment service unavailable
8. 8 09:07 WARN disk 85% full

Last command line

1. None yet.

outlined lines the last command printed or counted

## Recap

- Keep matching lines with `grep` pattern file, in exact case unless you add `-i`; `-v` keeps the lines that do not match.
- Join commands with `|`: the left command's standard output becomes the right command's standard input, left to right, and error messages are not passed on.
- Chain filters and count with `wc -l` in the last stage: each stage sees only what the one before it printed.

## Cheat sheet

Find the word that marks the failures in the log, and note its exact case. If `grep` prints nothing, compare your pattern letter by letter with the log; if it says `No such file`, check the file name after the pattern.

For each view, decide first whether it keeps the matching lines or drops them. Then decide whether the case of the word matters, and pick the option from the table that does that.

Build it in two stages: get the right lines first, then turn them into a number. Once the lines look right, press ↑ to bring that command back and add the counting stage after a `|`.

Write the filters for each number first and check the lines they print before you count. For warnings and errors, ask which lines are left out. For the second number, start from every error line, then add a stage that drops one kind.

Quick reference Close Cheat sheet Commands and syntax from this topic, with generic examples Command or syntaxWhat it doesExample `cat` filePrints a whole file`cat build.log` `grep` pattern filePrints the lines that contain the pattern, exact case`grep fail build.log` `grep -i` pattern fileSame, ignoring case`grep -i fail build.log` `grep -v` pattern filePrints the lines that do not contain the pattern`grep -v test build.log` `"`…`"` around a patternKeeps a pattern with a space as one word`grep "build ok" build.log` a `|` bSends the standard output of a to the standard input of b`cat build.log | grep fail` `wc -l` fileCounts lines and prints the file name`wc -l build.log` … `| wc -l`Counts the lines a command printed`cat build.log | wc -l` `grep` treats some characters, such as `.` and `*`, as special; plain words like the ones here match exactly. On some systems, such as macOS, `wc` pads the number with spaces.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow GNU/Linux (bash, coreutils and GNU grep); macOS and other systems can differ.

- GNU Bash 5.3 Reference Manual: pipelines
- GNU grep manual: introduction
- GNU grep manual: matching control, -i and -v
- GNU Coreutils manual: wc invocation
- GNU Coreutils manual: cat invocation

Not confirmed by these sources: the exact wording of the error and usage messages the practice terminal prints, and that `wc` pads the number with spaces on macOS. The page labels both as varying between systems.

## Static interaction alternatives

### predict

Question: app.log holds eight lines, two with ERROR in capitals (09:03 and 09:06) and one with lowercase error (09:04). What does grep error app.log print? Options: all three error lines, whatever their case; only the lowercase error line at 09:04; the number 1; nothing, because grep needs a pipe. Answer: only the lowercase error line at 09:04. grep matches the exact case you type, so the two ERROR lines in capitals are left out. grep prints the matching lines, not a count, and it reads a file you name without any pipe.

### terminal

Terminal activity: print app.log with cat app.log, then keep only the ERROR lines with grep ERROR app.log (or cat app.log | grep ERROR). Worked result: grep prints 09:03 ERROR database timeout and 09:06 ERROR payment service unavailable; the lowercase error line at 09:04 is not printed, because grep matches exact case.

### terminal

Terminal activity: show the error lines in any case with grep -i error app.log (prints 09:03, 09:04 and 09:06), then every line that is not INFO with grep -v INFO app.log (prints the five WARN and error lines). Plain grep error app.log finds only the lowercase line, because grep matches exact case.

### terminal

Terminal activity: show the sign-in lines with grep signed app.log (or grep user app.log): 09:01 INFO user ana signed in and 09:05 INFO user ben signed in. Then count them with grep signed app.log | wc -l, which prints 2. A pattern with a space needs quotes: grep "signed in" app.log.

### terminal

Terminal activity: the warnings and errors together are every line that is not INFO: grep -v INFO app.log | wc -l prints 5. The error lines in any case that are not about the database: grep -i error app.log | grep -v database | wc -l prints 2 (09:04 and 09:06). Counting first, as in wc -l app.log | grep -v INFO, fails: wc prints one line, 8 app.log, and that is all the next stage receives.
