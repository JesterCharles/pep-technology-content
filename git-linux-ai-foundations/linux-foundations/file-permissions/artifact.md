# File permissions

## Objectives

- Read an ls -l permission string for owner, group and others
- Change permissions with chmod using numeric modes such as 750
- Explain why a script needs x permission to run directly as ./script.sh, but not when passed to an interpreter as bash script.sh

## Teaching

`ls -l` shows one line per file. It starts with a ten-character permission string, then the link count (a number you can ignore here), owner, group, size in bytes, last change time and name.

Example only: these names are not in your terminal.

```
$ ls -l stats.sh
-rw-r--r-- 1 ana ops 188 Nov 27 14:05 stats.sh
```

A group is a named set of accounts, such as `ops` for Ana's team; the group set covers its members other than the file's owner.

| Part | Shows | Covers |
| --- | --- | --- |
| Type | `-` | A regular file; `d` marks a directory |
| Owner set | `rw-` | The owner, `ana` |
| Group set | `r--` | Members of the group `ops` |
| Others set | `r--` | Every other account |

In each set, `r` is read, `w` is write (change) and `x` is execute (run). A `-` means that permission is off.

`chmod` mode file sets all three sets at once. The mode has three digits: owner, group, others. Each digit adds the permissions that are on: `r` is 4, `w` is 2, `x` is 1.

| Digit | Set | Means |
| --- | --- | --- |
| `7` | `rwx` | Read, change and run (4 + 2 + 1) |
| `5` | `r-x` | Read and run (4 + 1) |
| `4` | `r--` | Read only |
| `0` | `---` | Nothing |

Example only: these names are not in your terminal. Ana lets everyone run `setup.sh`, but only she can change it. `chmod` prints nothing when it works:

```
$ chmod 755 setup.sh
$ ls -l setup.sh
-rwxr-xr-x 1 ana ops 120 Nov 27 10:02 setup.sh
```

Linux checks one set for you: the owner set for your own files, the group set if you are in the file's group, otherwise the others set.

`./stats.sh` asks Linux to run the file itself (`./` means this folder), so your set needs `x`, and `r` too, because bash reads the script. `bash stats.sh` runs the program `bash`, which only reads the file, so `r` is enough.

Example only: these names are not in your terminal. With `stats.sh` still `-rw-r--r--`:

```
$ ./stats.sh
bash: ./stats.sh: Permission denied
$ bash stats.sh
12 reports filed this week
```

`api.env` holds an API key, a secret code the app sends to use another company's service. Give each set only what its people need, and check each change.

Example only: these names are not in your terminal. Ana lets the group read and run `cleanup.sh`, and others only read it:

```
$ chmod 754 cleanup.sh
$ ls -l cleanup.sh
-rwxr-xr-- 1 ana ops 97 Nov 26 13:20 cleanup.sh
```

## Recap

- Read an `ls -l` string as a type character, then the owner, group and others sets; Linux checks the one set that applies to you.
- Set a mode with `chmod` and three digits, owner, group, others, each adding `r` 4, `w` 2 and `x` 1.
- `./`script needs `x` in your set; `bash` script needs only `r`, because bash reads the file.

## Cheat sheet

Look for `w` in each permission string, then work out which set it sits in. Skip the first character; the owner, group and others sets follow, three characters each. `ls -l` with a file name shows just that line.

Write each set as three letters first, then turn each set into one digit. A set with nothing on is `0`. Check the result with `ls -l` and the file name.

Decide which of the two ways to run a script needs `x`; the first item keeps the permissions as they are. For the mode, start from the current string, add `x` to the owner set only, then turn each set into a digit.

Write the three sets each file needs as letters, then as digits. If the script says `Permission denied`, read its string with `ls -l` and check your own set.

Quick reference Close Cheat sheet Commands and syntax from this topic, with generic examples Command or syntaxWhat it doesExample `ls -l`Lists each entry with its permission string, owner, group, size, date and name`ls -l` `ls -l` fileShows the line for one file`ls -l tool.sh` `r` `w` `x` valuesRead 4, write 2, execute 1; add them for each set`r-x` = 4 + 1 = 5 `chmod` mode fileSets the owner, group and others digits`chmod 755 tool.sh` `./`fileRuns a file in this folder directly; your set needs `x` (and `r` for a script)`./tool.sh` `bash` fileRuns a script through bash; your set needs only `r``bash tool.sh` `chmod` also takes letters: who (`u`, `g`, `o` or `a`), then `+`, `-` or `=`, then the permissions, as in `chmod g-w tool.sh`. The administrator account, `root`, can usually read and change files whatever their permissions.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow GNU/Linux (bash and coreutils); macOS and other systems can differ.

- POSIX.1-2024: ls, long format output
- Linux man-pages: path_resolution(7), permission checks
- GNU Coreutils manual: numeric modes
- GNU Coreutils manual: chmod invocation
- GNU Bash 5.3 Reference Manual: command search and execution
- GNU Bash 5.3 Reference Manual: shell scripts
- Linux man-pages: execve(2)

Not confirmed by these sources: the exact wording of the messages the practice terminal prints, that `chmod` prints nothing when it works, and that a script run directly also needs `r`. Some systems print a longer suggestion instead of `command not found`.

## Static interaction alternatives

### predict

Question: you own stats.sh and ls -l shows -rw-r--r-- 1 ana ops 188 Nov 27 14:05 stats.sh. What happens when you type ./stats.sh? Options: it runs, because you own the file; it refuses with Permission denied; it runs, because the name ends in .sh; it asks for your password first. Answer: it refuses with Permission denied (bash prints bash: ./stats.sh: Permission denied). Running a file directly needs x (execute), and no set in -rw-r--r-- has it, so Linux refuses to run it. Owning the file, the .sh ending and passwords do not change that.

### terminal

Terminal activity: ls -l lists the team folder /home/ana/ops: api.env -rw-r--r--, backup.sh -rw-r--r--, handover.md -rw-r--r--, archive drwxr-x---, roster.csv -rw-rw----, rotate-logs.sh -rw-r--r--, schedule.csv -rw-rw-rw-. The file every account can change is schedule.csv (others set rw-): ls -l schedule.csv. The file only the owner and the ops group can change is roster.csv (group set rw-, others ---): ls -l roster.csv.

### terminal

Terminal activity: schedule.csv starts as -rw-rw-rw-. Owner and group keep rw- (6) and others get --- (0): chmod 660 schedule.csv gives -rw-rw----. handover.md starts as -rw-r--r--; read-only for everyone is r-- (4) in each set: chmod 444 handover.md gives -r--r--r--.

### terminal

Terminal activity: backup.sh is -rw-r--r--. ./backup.sh prints bash: ./backup.sh: Permission denied, because no set has x. bash backup.sh runs it (prints Backup finished), because bash only reads the file and r is enough. chmod 744 backup.sh (or chmod u+x backup.sh) gives -rwxr--r--, x for the owner only; then ./backup.sh prints Backup finished.

### terminal

Terminal activity: api.env starts as -rw-r--r--; only the owner reads and changes it with chmod 600 api.env (-rw-------). rotate-logs.sh starts as -rw-r--r--; owner and group get rwx (7) and others nothing with chmod 770 rotate-logs.sh (-rwxrwx---). Then ./rotate-logs.sh prints Log rotation finished.
