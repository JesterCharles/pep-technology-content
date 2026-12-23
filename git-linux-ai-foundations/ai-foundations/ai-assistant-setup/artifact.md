# AI assistant setup: instructions, context and prompt

## Objectives

- Name three inputs you control: standing instructions, shared context and your prompt
- Predict how missing context changes an assistant's proposal
- Choose a workspace scope that gives the assistant the project it needs and nothing beyond it

## Teaching

| Input | What it is | Example |
| --- | --- | --- |
| Standing instructions | A project file of lasting rules, read with every request | “Indent with 4 spaces” |
| Shared context | The files or text the assistant can see this time | The file you are changing and its test (code that runs your code and checks the result) |
| Your prompt | What you ask for now, in your words | “Show prices with two decimals” |

Setups vary: each tool reads its own file name from its own place, and many add inputs you do not set, such as conversation history. This topic's example name is `AI-RULES.md`. Keep one-off requests out, or they follow every later request. Keep keys out too: the file is usually committed, and keys belong in environment variables.

A standing instructions file for another project:

```
# AI rules: weather-app
- Run the tests with: npm test
- Indent with 2 spaces
- Write dates as YYYY-MM-DD
```

| Missing input | Likely effect on the proposal |
| --- | --- |
| Standing instructions | Ignores your team's rules, such as the test command |
| Shared context | Guesses names, paths and values it cannot see |
| Detail in the prompt | Solves a different or wider problem than yours |

A useful prompt says where, what happens now and what should happen. Every answer is still a proposal until you check it.

A vague prompt, then one with context:

```
Fix the temperature bug.

In src/units.js, toFahrenheit(100)
returns 180; it should return 212.
Keep tests/units.test.js passing.
```

Many assistants treat the folder you open, or start them from, as their workspace: they can read files in it and its subfolders without you naming each one. What else they may read depends on the tool and its settings, so the folder is a starting scope, not a wall. A project's root folder is its top folder, the one that holds everything in the project; it is not the computer's root, `/`.

| Scope | Example | What comes into view |
| --- | --- | --- |
| Too wide | Your home folder, `~` | Private notes and every other project |
| Right size | The project's root folder | Its rules file, source code and tests |
| Too narrow | One subfolder, such as `src` | The source only: tests drop out, and some tools also miss the rules file |

Example only: these names are not in your terminal. Ben's change touches `src/` and `tests/` in `weather-app`, so he moves to its root:

```
$ cd ~/projects/weather-app
$ pwd
/home/ben/projects/weather-app
```

A project's root usually holds the rules file, `src/` and `tests/`. A new task often finds you deeper, in the folder you were editing, or higher, among several projects.

## Model

Ana's home folder (simulated)

- /home/ana/
    - ├── code/
          - │ ├── parcel-tracker/
                  - │ │ ├── AI-RULES.md
                  - │ │ ├── src/
                            - │ │ │ └── labels.py
                  - │ │ └── tests/
                            - │ │ └── test_labels.py
          - │ └── recipes-web/
                  - │ ├── AI-RULES.md
                  - │ ├── src/
                            - │ │ └── search.js
                  - │ └── tests/
                            - │ └── search.test.js
    - └── notes/
          - └── personal.md

highlighted you are here · in view inside the current folder

## Recap

- Three inputs you control shape every proposal: standing instructions, shared context and your prompt.
- A missing input gets a plausible guess: say where, what happens now and what should happen, then check the proposal.
- Open the workspace at the project's root folder: its rules, source and tests in view, and nothing beyond it.

## Cheat sheet

For each line, ask: will this still be true next month, for every request? Delete whole lines that fail it.

Pick out the ticket's facts that the assistant cannot see for itself. Exact values beat descriptions, such as the dates as they print.

Find the one folder that holds the rules file, `src/` and `tests/` together. If your notes or the other project are in view, you are too high; if `tests/` is not in view, too low.

Which folder holds both `src/` and `tests/` of this project? If the in-view marks reach `parcel-tracker`, you went one level too far.

Quick reference Close Cheat sheet Setup terms and commands from this topic, with generic examples Command or syntaxWhat it doesExample Standing instructions fileLasting project rules the tool reads with every request; name and place vary by tool`- Use tabs for indentation` Shared contextFiles or text the assistant can see for this requestThe file you are changing and its test Prompt with contextSays where, what happens now and what should happen`In src/cart.js, total() drops the cents; keep them.` `cd` folderMoves to a folder, such as the one to open as the workspace`cd ~/projects/shop` `pwd`Prints the folder you are in`pwd` `ls`Lists what is in the current folder`ls`

## Sources

Partly checked against these live sources on 2026-12-02. Terminal commands and messages follow GNU/Linux (bash and coreutils).

- GitHub Docs: repository custom instructions (one tool's instructions file)
- Claude Code Docs: project instructions files (another tool, another file name)
- Claude Code Docs: what the assistant can access
- GitHub Docs: excluding content from an assistant
- GitHub Docs: best practices (be specific; check suggested code)
- GNU Bash 5.3 Reference Manual: cd and pwd
- GNU Coreutils manual: ls invocation

Not tied to one source: that an assistant fills a missing input with a plausible guess is teaching guidance, consistent with the advice to check its work; the too wide, right size and too narrow scopes are this topic's model; `AI-RULES.md` is an example name, not a file every tool reads; some tools also read rules files from folders above the workspace. The terminal's error wording was checked against real bash, not these sources.

## Static interaction alternatives

### predict

Question: you ask an assistant to add a check that uploads stay under your size limit and share no files; the project sets the limit in its settings. The check comes back using 10 MB. Where did 10 MB most likely come from? Options: your project's settings file; a common value it filled in; a limit your team agreed on; a size limit every project must use. Answer: a common value it filled in. With no settings to read, it filled the gap with a limit that looks reasonable, so you check it before you use it. It could not read settings you did not share, cannot know what your team agreed unless a file or your prompt tells it, and no limit is shared by every project.

### terminal

Editing activity: the parcel-tracker rules file reads: Run the tests with: make test; Fix the date format in labels.py today; Store all times in UTC; API key: FAKE-KEY-3391. A fixed file keeps the test command and the UTC rule, and removes the one-off request (it belongs in a prompt) and the key (it belongs in the environment).

### terminal

Editing activity: rewrite the prompt 'Fix the date bug.' using ticket PT-41: shipping labels print dates like 03/12/2026 and should print 2026-12-03; the code is format_date() in src/labels.py. A prompt with context names src/labels.py (or format_date), says dates print as 03/12/2026 now, and says they should print as 2026-12-03.

### terminal

Terminal activity: starting in /home/ana, move to the parcel-tracker root with cd code/parcel-tracker (or cd ~/code/parcel-tracker), then run pwd, which prints /home/ana/code/parcel-tracker. From there AI-RULES.md, src/labels.py and tests/test_labels.py are in view, and the notes folder and recipes-web are not. /home/ana or /home/ana/code is too wide; src or tests is too narrow.

### terminal

Terminal activity: starting in /home/ana/code/recipes-web/src, move up one level with cd .. (or cd ~/code/recipes-web), then run ls, which prints AI-RULES.md  src  tests. Going up two levels, to /home/ana/code, is too wide: parcel-tracker comes into view.
