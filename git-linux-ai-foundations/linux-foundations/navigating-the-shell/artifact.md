# Navigating files and folders in the shell

## Objectives

- Report your location with pwd and list entries with ls and ls -a
- Tell absolute, relative, home (~) and parent (..) paths apart
- Move with cd, including a folder name that contains a space

## Teaching

The shell is a text window where you type commands to work with the files and folders on a computer.

On a team you use it from your first week: to find the team's project on your laptop, look inside it and get to the right folder before you run its commands.

Here you learn three commands for that: `pwd`, `ls` and `cd`.

Folders sit inside folders, like a tree: the folder tree shows Ana's laptop in her first week as a junior developer. The shell always works from one folder, the working directory, marked you are here.

- `pwd` (print working directory) prints that folder's full path, starting from the top folder `/`.
- `ls` lists what the folder holds. It skips hidden names, which start with a dot.
- `ls -a` lists everything. `-a` is an option: an extra word that changes what a command does. It adds hidden names plus `.` (this folder) and `..` (the folder above).

Ana opens a terminal:

```
$ pwd
/home/ana
$ ls
'class notes'  notes  projects
```

A path names a folder by the steps to reach it, separated by `/`. Its start decides where to begin:

- Absolute: starts with `/`, read from the top folder: `/home/ana/projects/pep`.
- Relative: starts with a name, read from where you are. From `/home/ana`, `projects/pep` reaches the same folder.
- Home: starts with `~`, your home folder: `~/projects/pep`.
- Parent: `..` means one folder up. From `/home/ana/notes`, `../projects` reaches `/home/ana/projects`.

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

Ana is in the team project, `/home/ana/projects/pep`, and a teammate asks her to open `/home/ana/notes`. The folder tree shows both.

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

filled you are here outlined path read

## Recap

- `pwd` shows where you are; `ls -a` lists a folder with its hidden names.
- `/` starts at the top folder, a plain name where you are, `~` at home; `..` is one up.
- `cd` moves you. Quote or escape spaces; a failed `cd` leaves you in place.

## Cheat sheet

Type in the command line after the `$` prompt. Run one command at a time and compare its output with the filled row in the folder tree.

In the folder tree, find the folder between `ana` and `pep`. A relative path starts where you are; a `~` path starts at home.

Use one `cd` per move, and `pwd` whenever you are unsure. Keep the spaced name as one word, climb with `..`, and start the last path at `/`.

|  |  |
| --- | --- |
| `pwd` | print the current folder |
| `ls` / `ls -a` | list entries / include hidden ones |
| `ls path` | list another folder without moving |
| `cd path` | move to a folder |
| `cd ..` | up one folder |
| `cd ~` or `cd` | home |
| `cd "class notes"` | a name with a space |

Error wording, the order `ls` lists names in and how it quotes names with spaces vary between shells and systems; the rules above do not.

## Sources

Partly checked against these live sources on 2026-10-12. Commands and messages follow GNU/Linux (bash and coreutils); macOS and other systems can differ.

- GNU Bash 5.3 Reference Manual: cd and other builtins
- GNU Bash 5.3 Reference Manual: quoting
- GNU Bash 5.3 Reference Manual: tilde expansion
- GNU Coreutils manual: ls invocation
- GNU Coreutils manual: pwd invocation

Not confirmed by these sources: the exact wording of the "too many arguments" error, GNU `ls` quoting a spaced name by default on a terminal, and which folder a new terminal opens in. The page labels these as varying.

## Static interaction alternatives

### predict

Optional question: when a new terminal window opens, which folder are you in? Options: the top folder of the whole computer; your own home folder; no folder until you pick one; the folder of the last program you used. Answer: your own home folder, such as /home/ana for a user named ana. The top folder, called the root and written /, holds everything, but a new terminal usually starts lower down, at home. The shell is always working in exactly one folder. The terminal does not follow other programs.

### terminal

Terminal activity: run pwd, then ls -a. Worked result: pwd prints /home/ana. ls -a lists every entry, including names that start with a dot: . .. .profile 'class notes' notes projects. Plain ls hides the dot entries, so .profile is the name it did not show.

### terminal

Terminal activity: from /home/ana, list the pep folder twice. Relative path, which starts where you are: ls projects/pep. Home path, which starts at your home folder: ls ~/projects/pep. Both list README.md and leave you in /home/ana.

### terminal

Terminal activity: make three moves in any order. Into the folder with a space: cd "class notes" or cd class\ notes (quote or escape the space; cd class notes fails because cd receives two words). Up one folder: cd .. . To /tmp with an absolute path: cd /tmp. Check where you are with pwd after each move.

### mcq

Apply question: you are in /home/ana/projects/pep. Which command takes you to /home/ana/notes? Options: cd ../notes (one .. only reaches projects, which has no notes folder); cd ~/projects/notes (there is no notes folder inside projects); cd /notes (a leading / starts at the top folder, and there is no /notes); cd ../../notes (correct: climbs pep to projects to ana, then enters notes). cd ~/notes and cd /home/ana/notes also work from anywhere. Retry as routes: pep to projects to ana to notes is the working route.
