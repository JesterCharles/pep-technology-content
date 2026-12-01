# Navigating files and folders in the shell

## Objectives

- Report your location with pwd and list entries with ls and ls -a
- Tell absolute, relative, home (~) and parent (..) paths apart
- Move with cd, including a folder name that contains a space

## Teaching

Folders sit inside folders, like a tree: the folder tree shows Ana's laptop in her first week as a junior developer. The shell always works from one folder, the working directory, marked you are here.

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

| Path type | Starts with | Example: reach `pep` |
| --- | --- | --- |
| Absolute | `/` (the top folder) | `/home/ana/projects/pep` |
| Relative | a name (where you are) | `projects/pep` from `/home/ana` |
| Home | `~` (your home folder) | `~/projects/pep` |
| Parent | `..` (one folder up) | `../projects/pep` from `/home/ana/notes` |

`ls` plus a path lists that folder without moving you.

Example: from `/home/ana`, list `notes` two ways.

```
$ ls notes
today.md
$ ls ~/notes
today.md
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

Ana is in the team project, `/home/ana/projects/pep`, and wants to open her notes folder, `/home/ana/notes`. The folder tree shows both.

## Model

Ana's folders (simulated)

- / (the top folder)
    - ├── home/
          - │ └── ana/ ~ home
                  - │ ├── .profile
                  - │ ├── class notes/
                            - │ │ └── lesson.txt
                  - │ ├── notes/
                            - │ │ └── today.md
                  - │ └── projects/
                            - │ └── pep/ (the team project, /home/ana/projects/pep)
                                        - │ └── README.md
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

Hidden names start with a dot. Which `ls` option from the teaching adds them to the listing?

In the folder tree, find the folder between `ana` and `pep`. A relative path starts where you are; a `~` path starts at home.

Use one `cd` per move, and `pwd` whenever you are unsure. Before each move, find your folder in the tree: is the target inside it (use its name), above it (`..`) or somewhere else (start at `/`)?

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

Question: when a new terminal window opens, which folder are you in? Options: the top folder of the whole computer; your own home folder; no folder until you pick one; the folder of the last program you used. Answer: your own home folder, such as /home/ana for a user named ana. The top folder, called the root and written /, holds everything, but a new terminal usually starts lower down, at home. The shell is always working in exactly one folder. The terminal does not follow other programs.

### terminal

Terminal activity: run pwd, then ls -a. Worked result: pwd prints /home/ana. ls -a lists every entry, including names that start with a dot: . .. .profile 'class notes' notes projects. Plain ls hides the dot entries, so .profile is the name it did not show.

### terminal

Terminal activity: from /home/ana, list the pep folder twice. Relative path, which starts where you are: ls projects/pep. Home path, which starts at your home folder: ls ~/projects/pep. Both list README.md and leave you in /home/ana.

### terminal

Terminal activity: make three moves in any order. Into the folder with a space: cd "class notes" or cd class\ notes (quote or escape the space; cd class notes fails because cd receives two words). Up one folder: cd .. . To /tmp with an absolute path: cd /tmp. Check where you are with pwd after each move.

### mcq

Apply question: you are in /home/ana/projects/pep. Which command takes you to /home/ana/notes? Options: cd ../notes (one .. only reaches projects, which has no notes folder); cd ~/projects/notes (there is no notes folder inside projects); cd /notes (a leading / starts at the top folder, and there is no /notes); cd ../../notes (correct: climbs pep to projects to ana, then enters notes). cd ~/notes and cd /home/ana/notes also work from anywhere. Retry as routes: pep to projects to ana to notes is the working route.
