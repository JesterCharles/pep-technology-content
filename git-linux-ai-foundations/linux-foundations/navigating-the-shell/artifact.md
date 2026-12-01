# Navigating files and folders in the shell

## Objectives

- Report your location with pwd and list entries with ls and ls -a
- Tell absolute, relative, home (~) and parent (..) paths apart
- Move with cd, including a folder name that contains a space

## Teaching

The folder tree shows Ana's laptop in her first week as a junior developer. The shell always works from one folder, the working directory, marked you are here.

| Command | What it shows |
| --- | --- |
| `pwd` | The path of the folder you are in, from the top folder `/` down (print working directory) |
| `ls` | What the folder holds, without hidden names, which start with a dot |
| `ls -a` | Everything, with hidden names plus `.` (this folder) and `..` (the folder above) |

`-a` is an option: an extra word that changes what a command does.

Ana opens a terminal:

```
$ pwd
/home/ana
$ ls
'class notes'  notes  projects
```

A path tells the shell how to reach a folder, with `/` between folder names. How it starts decides where it begins.

| Path type | Starts with | Example: reach `notes` |
| --- | --- | --- |
| Absolute | `/` (the top folder) | `/home/ana/notes` |
| Relative | a name (where you are) | `notes` from `/home/ana` |
| Home | `~` (your home folder) | `~/notes` |
| Parent | `..` (one folder up) | `../notes` from `~/projects` |

A `..` path is relative too: it starts where you are. `ls` plus a path lists that folder without moving you.

Example: from `/home/ana`, list `projects` two ways.

```
$ ls projects
pep
$ ls ~/projects
pep
```

`cd` (change directory) plus a path moves you there. `cd ..` goes up one folder; `cd ~`, or `cd` alone, goes home.

The shell splits what you type into words at each space, so `cd class notes` gives `cd` two words and fails. Keep the name whole with quotes, `cd "class notes"`, or a backslash, `cd class\ notes`. Tab completes a name and adds the backslash for you.

If part of the path does not exist, `cd` prints an error and you stay put.

Into the project and back home:

```
$ cd projects/pep
$ pwd
/home/ana/projects/pep
$ cd ~
```

Ana is in the team project, `/home/ana/projects/pep`. Her teammate Sam's home folder sits beside hers in `/home`.

Any path type works if it starts in the right place. `~` is always your own home folder.

## Model

Ana's folders (simulated)

- / (the top folder)
    - ├── home/
          - │ ├── ana/ ~ home
                  - │ │ ├── .profile
                  - │ │ ├── class notes/
                            - │ │ │ └── lesson.txt
                  - │ │ ├── notes/
                            - │ │ │ └── today.md
                  - │ │ └── projects/
                            - │ │ └── pep/ (the team project, /home/ana/projects/pep)
                                        - │ │ └── README.md
          - │ └── sam/ (Sam's home folder, /home/sam)
                  - │ └── notes/
                            - │ ├── .todo
                            - │ └── standup.md
    - └── tmp/

Current folder

not shown yet

Last path read

1. None yet.

highlighted you are here · outlined last path read

## Recap

- `pwd` shows where you are; `ls -a` lists a folder with its hidden names.
- `/` starts at the top folder, a plain name where you are, `~` at home; `..` is one up.
- `cd` moves you. Quote or escape spaces; a failed `cd` leaves you in place.

## Cheat sheet

Work in the practice terminal, in the folder you are in. If no name starting with a dot appears, `ls` did not get the option: type it as a separate word, with a space before the dash.

In the folder tree, find the folder between `ana` and `pep`. A relative path starts where you are; a `~` path starts at home.

Use one `cd` per move, and `pwd` whenever you are unsure. Before each move, find your folder in the tree: is the target inside it (use its name), above it (`..`) or somewhere else (start at `/`)?

Find `pep` and `sam` in the folder tree. Count the folders up from `pep` to the folder that holds `sam`, or start the path at the top folder instead.

|  |  |
| --- | --- |
| `pwd` | print the current folder |
| `ls` / `ls -a` | list entries / include hidden ones |
| `ls path` | list another folder without moving |
| `cd path` | move to a folder |
| `cd ..` | up one folder |
| `cd ~` or `cd` | home |
| `cd "class notes"` | a name with a space |

Error wording, the order and spacing of `ls` output and how it quotes names with spaces vary between shells and systems; the rules above do not.

## Sources

Partly checked against these live sources on 2026-12-01. Commands and messages follow GNU/Linux (bash and coreutils); macOS and other systems can differ.

- GNU Bash 5.3 Reference Manual: cd and other builtins
- GNU Bash 5.3 Reference Manual: quoting
- GNU Bash 5.3 Reference Manual: tilde expansion
- GNU Coreutils manual: ls invocation
- GNU Coreutils manual: Formatting the file names
- GNU Coreutils manual: pwd invocation

Not confirmed by these sources: the exact wording of the "too many arguments" error and which folder a new terminal opens in. The page labels these as varying.

## Static interaction alternatives

### predict

Question: when a new terminal window opens, which folder are you in? Options: the top folder of the whole computer; your own home folder; no folder until you pick one; the folder of the last program you used. Answer: your own home folder, such as /home/ana for a user named ana. The top folder, called the root and written /, holds everything, but a new terminal usually starts lower down, at home. The shell is always working in exactly one folder. A terminal window opened on its own usually starts in your home folder, whatever program you used last.

### terminal

Terminal activity: run pwd, then ls -a. Worked result: pwd prints /home/ana. ls -a lists every entry, including names that start with a dot: . .. .profile 'class notes' notes projects. Plain ls hides the dot entries, so .profile is the name it did not show.

### terminal

Terminal activity: from /home/ana, list the pep folder twice. Relative path, which starts where you are: ls projects/pep. Home path, which starts at your home folder: ls ~/projects/pep. Both list README.md and leave you in /home/ana.

### terminal

Terminal activity: make three moves in any order. Into the folder with a space: cd "class notes" or cd class\ notes (quote or escape the space; cd class notes fails because cd receives two words). Up one folder: cd .. . To /tmp with an absolute path: cd /tmp. Check where you are with pwd after each move.

### terminal

Terminal activity: start in /home/ana/projects/pep. Move into /home/sam/notes with any working path, for example cd /home/sam/notes (absolute) or cd ../../../sam/notes (relative: up from pep to projects, ana and home, then into sam/notes). cd ~/notes does not work here: ~ is Ana's own home, so it leads to /home/ana/notes. Then list the folder with ls -a: .  ..  .todo  standup.md.
