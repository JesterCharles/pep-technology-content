# Commits, diffs and .gitignore

## Objectives

- Say where a change lives: working copy, staging area or a commit
- Stage and commit only the change you mean to, and tell git diff from git diff --staged
- Keep a secrets file out of Git with .gitignore

## Teaching

Ana's team keeps its online shop in a Git repository: the project folder `shop`, whose history Git records. A change can live in three places.

| Place | What it holds | See it with |
| --- | --- | --- |
| Working copy | The files on disk that you edit | `git diff` |
| Staging area | The snapshot you are preparing for the next commit (also called the index) | `git diff --staged` |
| Commit | A saved snapshot in the history, with a message | `git log` |

`git status` lists which files differ between them. `git diff` shows the changed lines that are not staged yet: `-` marks a line taken out, `+` a line put in.

After an edit to `README.md`:

```
$ git diff
diff --git a/README.md b/README.md
index 3b18e51..8c2f4a7 100644
--- a/README.md
+++ b/README.md
@@ -1 +1 @@
-# Shop
+# Ana's shop
```

| Command | What it does |
| --- | --- |
| `git add` file | Copies the file as it is now into the staging area |
| `git diff --staged` | Shows what the next commit will hold |
| `git commit -m "`message`"` | Saves the staging area as a new commit; anything not staged stays in your working copy |
| `git restore --staged` file | Takes a file back out of the staging area and keeps your edit |

Example only: these names are not in your terminal. A focused commit of one file:

```
$ git add README.md
$ git commit -m "Rename the shop"
[main 1a2b3c4] Rename the shop
 1 file changed, 1 insertion(+), 1 deletion(-)
```

A `.env` file holds settings such as API keys, and it must never be committed. Git tracks a file once it has been staged or committed; a new file it has never been told about is untracked. A `.gitignore` file lists name patterns Git should not track: a matching untracked file disappears from `git status`, and `git add .` skips it. In a pattern, `*` matches any characters in a name.

`.gitignore` does not untrack a file Git already has.

You kept a secrets file out of Git in the environment variables topic; here you also commit the rule so the whole team shares it. As there, `>>` adds a line to the end of a file and a single `>` replaces the whole file.

Ignoring every `.tmp` file:

```
$ echo "*.tmp" >> .gitignore
$ cat .gitignore
node_modules/
*.tmp
```

Ana's reviewer approved the `config.js` change she staged earlier, `timeout = 30`. Since then she has tried one more line in the same file, `retries = 3`, which nobody has reviewed. The server has also written two log files into the project.

The files table shows `config.js` both staged and changed.

## Model

The `shop` repository (simulated)

On branch `main`

| File | Working copy | Staging area |
| --- | --- | --- |
| `.gitignore` | same as commit | same as commit |
| `price.js` | same as commit | same as commit |
| `scratch.txt` | same as commit | same as commit |

Commits, newest first

1. `cb76d78` HEAD -> main Add price and notes files

## Recap

- A change lives in your working copy until `git add` copies it into the staging area; `git commit` saves the staged snapshot as a commit.
- `git diff` shows changes not staged yet; `git diff --staged` shows what the next commit will hold.
- Stage files by name for a focused commit; `git add .` stages everything that is not ignored.
- `.gitignore` keeps untracked files such as `.env` out of Git; commit it so the team shares the rule.

## Cheat sheet

Start with the list of files, then look inside the changes. If `git diff` prints nothing, ask yourself whether you compared the right two places: plain `git diff` shows only changes that are not staged.

Name the file you want instead of staging everything. Before you commit, compare the staging area with the last commit: only the price fix should show.

The rule goes in `.gitignore`, as a new line under the one already there. Once `git status` no longer lists `.env`, stage only the file that holds the rule.

The reviewed version is already in the staging area; only the rule still needs staging. Staging `config.js` again would copy your newest edit over the reviewed one. Check with `git diff --staged` before you commit.

Quick reference Close Cheat sheet Git commands and .gitignore syntax from this topic, with generic examples Command or syntaxWhat it doesExample `git status`Lists the files that differ between working copy, staging area and the last commit`git status` `git diff`Shows changed lines that are not staged yet`git diff` `git diff --staged`Shows what the next commit will hold`git diff --staged` `git add` fileCopies a file into the staging area`git add README.md` `git restore --staged` fileTakes a file back out of the staging area`git restore --staged README.md` `git commit -m "`message`"`Saves the staging area as a commit`git commit -m "Update README"` `git log --oneline`Lists commits, one per line, newest first`git log --oneline` `echo "`pattern`" >> .gitignore`Adds an ignore rule as a new last line`echo "*.bak" >> .gitignore` `*` in a patternMatches any characters in a name`*.bak` Git's status hints and messages differ slightly between versions; the places a change lives do not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git-status
- Git reference: git-add
- Git reference: git-diff
- Git reference: git-commit
- Git reference: git-restore
- Git reference: git-log
- Git reference: gitignore
- GNU Bash 5.3 Reference Manual: redirections

Not confirmed by these sources: the exact wording of the hint lines Git prints, which changes between Git versions.

## Static interaction alternatives

### predict

Question: Ana edited price.js and saved it, then ran git commit -m "Fix total" straight away. What happens? Options: the price.js edit is committed; every changed file is committed; nothing is committed; Git throws away the saved edit. Answer: nothing is committed. A commit records only the staging area, and nothing was staged, so Git says no changes were added to commit. The saved edit stays in the working copy.

### terminal

Terminal activity: run git status, which lists price.js and scratch.txt as modified and not staged, then git diff, which shows the changed lines of both files: price.js now adds up item prices, and scratch.txt gained an idea line.

### terminal

Terminal activity: stage only price.js with git add price.js, check it with git diff --staged, then commit with git commit -m and a message such as "Fix total". scratch.txt stays changed in the working copy. git add . would stage scratch.txt too; git restore --staged scratch.txt takes it back out.

### terminal

Terminal activity: add .env to .gitignore with echo ".env" >> .gitignore, check that git status no longer lists .env, then stage and commit only the rule: git add .gitignore, then git commit -m "Ignore .env". A single > would replace the file and drop the node_modules/ rule.

### terminal

Terminal activity: ignore every log file with echo "*.log" >> .gitignore, stage only the rule with git add .gitignore, check with git diff --staged that config.js shows timeout = 30, then commit with git commit -m and a message. Running git add config.js or git commit -a would put the unreviewed retries = 3 line into the commit.
