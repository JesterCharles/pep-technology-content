# Practice: Foundations course review

## Objectives

- Retrieve shell path and permission rules to make a script runnable
- Keep a secrets file out of Git with .gitignore
- Tell a verified result from an assistant's claim

## Teaching

Two rules decide whether a script runs: how you name it, and the permissions of your set.

| You type | Bash | Needs |
| --- | --- | --- |
| `report.sh` | Looks only in the folders of `PATH` | The script in one of those folders |
| `./report.sh`, `tools/report.sh` | Runs the file at that path | `r` and `x` in your set |
| `bash tools/report.sh` | Starts bash, which reads the file | `r` only |

In a `chmod` mode, each digit (owner, group, others) adds `r` 4, `w` 2 and `x` 1.

Example only: these names are not in your terminal.

```
$ chmod 754 tools/report.sh
$ ./tools/report.sh
Report written to out.txt
```

Each line of `.gitignore` is a name pattern. An untracked file that matches drops out of `git status`, and `git add .` skips it. A file Git already tracks is not affected. `>>` adds a line to a file; a single `>` replaces the whole file.

```
$ echo "coverage/" >> .gitignore
$ git add .gitignore
$ git commit -m "Ignore coverage reports"
[main 4e1a9c2] Ignore coverage reports
 1 file changed, 1 insertion(+)
```

An assistant's summary is a set of claims, not evidence. A verified result is a check you ran yourself and the output you saw. For each claim, run the command that could prove it false, then report what it printed.

Example only: these names are not in your terminal. Checking the claim “`tools/report.sh` runs”:

```
$ ./tools/report.sh
Report written to out.txt
```

The review line:

```
tools/report.sh runs: yes, it printed Report written to out.txt
```

The assistant's summary for Ana:

- `seed.env` is git-ignored, so the key stays out of Git.
- `scripts/seed.sh` runs as `./scripts/seed.sh`.

## Recap

- A script runs by its path, such as `./`name, when your set has `r` and `x`; `chmod` sets them.
- `.gitignore` keeps an untracked secrets file out of `git status` and `git add .`; commit the rule with your work.
- An assistant's summary is claims; a verified result is a check you ran and the output you saw.

## Cheat sheet

Read the script's permission string first: which set is yours, and what is missing from it? If bash says `command not found` or `No such file or directory`, compare the path you typed with where the script is.

Decide what Git must never see before you stage anything. Run `git status` after each step: `.env` should disappear, and only the files you mean to commit should be staged.

Ask of each claim: which command would show it is false if it were? A rule in `.gitignore` or an `x` in `ls -l` is still a claim about what will happen; the command that does the thing shows what happens.

Quick reference Close Cheat sheet Commands and syntax from this review, with generic examples Command or syntaxWhat it doesExample `ls -l` fileShows the file's permission string`ls -l tools/report.sh` `chmod` mode fileSets the owner, group and others digits: `r` 4, `w` 2, `x` 1`chmod 754 tools/report.sh` `./`file or folder`/`fileRuns the file at that path; your set needs `r` and `x``./tools/report.sh` `bash` fileRuns a script through bash; your set needs only `r``bash tools/report.sh` `echo "`pattern`" >> .gitignore`Adds an ignore rule as a new last line`echo "*.bak" >> .gitignore` `git status`Lists changed and untracked files; ignored files are left out`git status` `chmod` also takes letters, such as `chmod u+x tools/report.sh`.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- GNU Bash 5.3 Reference Manual: command search and execution
- GNU Bash 5.3 Reference Manual: shell scripts
- GNU Coreutils manual: numeric modes
- GNU Coreutils manual: setting permissions
- POSIX.1-2024: ls, long format output
- Linux man-pages: execve(2)
- Git reference: gitignore
- Git reference: git-status
- Git reference: git-add
- GitHub Docs: best practices for using GitHub Copilot

Not confirmed by these sources: the exact wording of the messages the practice terminal prints, and that a script run directly also needs `r`. Ubuntu prints `build.sh: command not found` without `bash:`, and sometimes a suggestion to install a package.

## Static interaction alternatives

### predict

Question: Ana is in the folder that holds build.sh, and ls -l shows -rwxr-xr-x 1 ana ana 61 Dec 2 09:10 build.sh. She types build.sh. What does bash print? Options: the script's own output; bash: build.sh: Permission denied; bash: build.sh: command not found; bash: build.sh: No such file or directory. Answer: bash: build.sh: command not found. A name without a slash is looked up only in the folders listed in PATH, not in the current folder; ./build.sh would run it, since the owner set has x.

### terminal

Terminal activity: scripts/resize.sh starts as -rw-r--r--, so ./scripts/resize.sh prints bash: ./scripts/resize.sh: Permission denied. chmod 744 scripts/resize.sh (or 755, or chmod u+x) gives the owner set rwx and no w to anyone else; then ./scripts/resize.sh prints Resized 24 product photos. Typing resize.sh alone prints command not found, because a name without a slash is looked up only in PATH.

### terminal

Terminal activity: git status lists src/map.js as modified and .env as untracked. echo ".env" >> .gitignore makes git status stop listing .env. Then git add .gitignore src/map.js (or git add ., which now skips .env) and git commit -m with a message commit the map change and the rule. A single > would replace .gitignore and drop the node_modules/ rule.

### terminal

Terminal activity: check the assistant's two claims. git status lists seed.env under Untracked files, so Git does not ignore it: the line the assistant added to .gitignore reads seeds.env. ./scripts/seed.sh runs and prints Seeded 20 demo products, so that claim is verified.

### terminal

Editing activity: after each label, write whether the claim is true and what your check showed, at least 40 characters in all, not counting spaces; Check then shows a model answer to compare with. The model answer: seed.env ignored: no, git status lists it as untracked. ./scripts/seed.sh runs: yes, it printed Seeded 20 demo products.
