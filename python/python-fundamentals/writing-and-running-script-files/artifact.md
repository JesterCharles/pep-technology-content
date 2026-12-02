# Writing and running script files

## Objectives

- Write a .py script and run it from the terminal with python (or py on Windows), then read its exit status
- Guard top-level code with if \_\_name\_\_ == "\_\_main\_\_": so the same file can be imported and run
- Read command-line arguments with sys.argv and exit with a non-zero status when an argument is missing

## Teaching

A script is a `.py` file that runs from top to bottom. The words you type after its name reach it as arguments, and it ends with a status the shell can read.

| Write | What it does |
| --- | --- |
| `python3 file.py words…` | Runs the file top to bottom; the words after the name are its arguments Example: `python3 summary.py general` |
| `sys.argv` | A list of strings: the script name, then each argument Example: `sys.argv[1]` is the first argument |
| `echo $?`, `$LASTEXITCODE` | The last exit status (bash, PowerShell): 0 worked, non-zero failed Example: `echo $?` right after a failed run |

Reading an argument that is not there raises `IndexError`, so a script counts what arrived first. On Windows, `py summary.py general` runs it.

Every module has a `__name__`. A file run directly gets `"__main__"`; a file another file imports gets its own module name, such as `"greet"`. So `if __name__ == "__main__":` marks code that runs only when the file is the program, not when a test or another module imports it.

| How the file starts | `__name__` | Guarded code |
| --- | --- | --- |
| `python3 greet.py` | `"__main__"` | Runs |
| `import greet` | `"greet"` | Skipped |

Without the guard, importing the file runs its top-level call too.

A script that cannot do its job should say why on the error stream and end with a non-zero status, and importing it should run nothing.

| Part | What it does |
| --- | --- |
| `print(text, file=sys.stderr)` | Writes to the error stream, not normal output Example: `print("no input", file=sys.stderr)` |
| `return n` from `main` | Hands back a status: 0 worked, non-zero failed Example: `return 1` |
| `if __name__ == "__main__":` | True only when this file is the program; the run-only call goes indented under it |
| `sys.exit(code)` | Ends the process with that status Example: `sys.exit(run(sys.argv))` |

## Model

Sam's project folder, `/home/sam/shop`

- **`sys.argv` on the last run**: no run yet
- **Last exit status**: none yet

`greet.py`, the version you picked

```
print("__name__ is", __name__)

def main():
    print("running main")

# choose a version above
```

## Recap

- Run a script with `python3 file.py` (Windows: `py file.py`); it runs top to bottom.
- `sys.argv` is a list of strings: the script name, then each argument.
- `sys.exit(n)` hands a status to the shell: 0 means success, and `echo $?` reads it.
- `if __name__ == "__main__":` keeps run-only code from running on import.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The placeholder inside `main`.

Next step: Count what `argv` holds, remembering the script name always comes first. When the session name is missing, write the usage line to the error stream, then return a status that is not 0.

Another hint Hint 2 of 2 for Activity 4

Where to act: The last placeholder.

Next step: The guard line ends in a colon. Under it, indented, goes the call that runs `main` and hands its status to the shell.

- Checks only the marked parts of this starter; it is not a full Python interpreter, and it never runs your code.
- A missing required part shows as Still needed; it is not a claim that other Python is invalid.
- It reads indentation in steps of four spaces, and the usage line and the status as two separate lines.

Quick reference Close Cheat sheet Script commands and syntax from this topic, with generic examples Command or syntaxWhat it doesExample `python3` file`.py` argsRuns a script with arguments (`py` on Windows)`python3 resize.py big` `sys.argv`The script name, then each argument, all strings`name = sys.argv[1]` `print(`text`, file=sys.stderr)`Writes an error message to stderr`print("disk full", file=sys.stderr)` `sys.exit(`n`)`Ends the script with status n`sys.exit(3)` `echo $?`, `$LASTEXITCODE`Shows the last exit status (bash, PowerShell)`echo $?` `if __name__ == "__main__":`Runs the indented block only when the file is the program`if __name__ == "__main__":` `run()`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-13. The practice terminal simulates bash on Linux; every output and exit status shown was produced by running the same files with CPython 3.14.

- Python tutorial: Using the Python interpreter
- Command line and environment
- __main__: Top-level code environment
- Python tutorial: Executing modules as scripts
- Using Python on Windows

## Static interaction alternatives

### predict

Question: hello.py holds one line, print("hi"). What do python3 hello.py and then echo $? print? Options: hi then 0; hi then 1; nothing, because there is no main method; hi then hello.py. Answer: hi, then 0. Python runs a script's top-level statements from top to bottom with no main method, and a script that finishes normally exits with status 0, which echo $? prints in bash.

### terminal

Terminal activity in /home/sam/shop with Sam's summary.py, simulated bash with real Python 3 results. python3 summary.py general prints Summary for session: general, and echo $? then prints 0. python3 summary.py general extra runs with sys.argv equal to ['summary.py', 'general', 'extra']. python3 summary.py with no session name prints usage: python3 summary.py SESSION to stderr, and echo $? then prints 2. Any other command run in between replaces that status.

### explore

Guard activity. greet.py prints __name__ is followed by its __name__, defines main() that prints running main, then either calls main() inside if __name__ == "__main__": (with the guard) or calls main() at top level (without it). Real Python 3 output: python3 greet.py prints __name__ is __main__ then running main. python3 -c "import greet" with the guard prints only __name__ is greet; without the guard it also prints running main.

### explore

Coding activity: complete summary.py so that a missing session name prints a usage line to stderr and returns a non-zero status, and so that main runs only when the file is run as the program, with its status handed to the shell. Importing the file runs nothing.
