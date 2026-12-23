# Stash: setting work aside

## Objectives

- Explain what git stash saves and what it leaves behind by default
- Use git stash, git stash list and git stash pop to switch tasks and come back

## Teaching

A tracked file is one Git already has in a commit or the staging area; an untracked file is new and was never added. Each `git stash` saves your changes as one entry in the stash, a stack of saved work, then puts the changed files back to the last commit.

| Change | `git stash` | With `-u` |
| --- | --- | --- |
| Tracked file, edited | Saved | Saved |
| Tracked file, staged | Saved | Saved |
| New untracked file | Stays in your working copy | Saved |

Setting aside an edit to `README.md`:

```
$ git stash
Saved working directory and index state WIP on main: 9f2c4e1 Add footer
$ git status
On branch main
nothing to commit, working tree clean
```

Ana stashed her search work, switched to `main` and committed the urgent fix. Now she comes back.

| Command | What it does |
| --- | --- |
| `git stash list` | Lists the entries: `stash@{0}` is the newest, `stash@{1}` the one before |
| `git stash pop` | Applies the newest entry to the branch you are on now, then removes it from the stash |
| `git stash apply` | Applies the newest entry and keeps it in the stash |
| `git stash drop` | Deletes the newest entry without applying it |

The label starts `WIP`, short for work in progress, then names the branch and commit the work was saved on.

So switch back to the branch you stashed on before you pop. If the entry does not apply cleanly, `pop` keeps it in the stash.

Example only: these names are not in your terminal. Bringing back the `README.md` edit:

```
$ git stash list
stash@{0}: WIP on main: 9f2c4e1 Add footer
$ git stash pop
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   README.md

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (b41f07c2e9d3a5f8c6e1d2b7a9f4c3e8d5b2a1f0)
```

Ana is on `reviews`. She has edited `product.html` and created `reviews.js`, which she has not added yet. A customer reports that the sale banner on `main` reads `Sale ends Sundy`: `banner.txt` should hold the one line `Sale ends Sunday`.

`echo "`text`" >`file replaces a file's contents with that line.

## Model

The `shop` repository (simulated)

On branch `reviews`

| File | Working copy | Staging area |
| --- | --- | --- |
| `banner.txt` | same as commit | same as commit |
| `index.html` | same as commit | same as commit |
| `product.html` | changed | same as commit |
| `reviews.js` | new, untracked | not in it |

Commits, newest first

1. `4371360` HEAD -> reviews Add reviews section
2. `a581732` main Add shop pages

Stash

1. Empty.

## Recap

- `git stash` saves changes to tracked files, staged or not, and puts those files back to the last commit.
- Untracked files stay in your working copy unless you add `-u`.
- `git stash list` shows the entries; `stash@{0}` is the newest.
- `git stash pop` applies the newest entry to the branch you are on now and removes it once it applies cleanly, so switch back first.

## Cheat sheet

One command saves both tracked changes and puts those files back. Afterwards, `git status` lists whatever stayed: ask yourself whether that file was ever added.

The entry's label names the branch the work was saved on. `git stash pop` applies to whichever branch you are on when you run it.

Plain `git stash` leaves one of your two files behind. After the fix, the entry's label tells you which branch to return to before you bring the work back.

Quick reference Close Cheat sheet git stash commands from this topic, with generic examples Command or syntaxWhat it doesExample `git stash`Saves changes to tracked files, staged or not, and puts those files back to the last commit`git stash` `git stash -u`Also saves untracked files and removes them from the working copy`git stash -u` `git stash list`Lists the entries, newest first as `stash@{0}``git stash list` `git stash pop`Applies the newest entry to the current branch and removes it once it applies cleanly`git stash pop` `git stash apply`Applies the newest entry and keeps it in the stash`git stash apply` `git stash drop`Deletes the newest entry`git stash drop` `git switch` branchMoves to another branch`git switch docs` Git's messages differ slightly between versions; what a stash saves does not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git-stash
- Git reference: git-switch
- Git reference: git-status
- GNU Bash 5.3 Reference Manual: redirections

Not confirmed by these sources: the exact wording of the messages Git prints, such as the stash entry labels and the switch refusal, which can change between Git versions.

## Static interaction alternatives

### predict

Question: Ana is halfway through an edit to cart.js when an urgent bug comes in. She runs git stash. What happens to her edit? Options: it stays in the file and Git also keeps a copy; it is set aside and the file matches its last commit; it is committed to her branch; Git throws it away. Answer: it is saved aside in the stash, and cart.js goes back to how it was in the last commit, so she can switch branches. git stash pop brings the edit back later.

### terminal

Terminal activity: on branch search, index.html has a staged change, search.js an unstaged edit, and ideas.txt is new and untracked. Run git stash, which saves both tracked changes as stash@{0} and puts those files back to the last commit, then git status, which still lists ideas.txt as untracked: plain git stash leaves untracked files behind.

### terminal

Terminal activity: you are on main, and stash@{0} holds the search work. Run git stash list, which shows stash@{0}: WIP on search, then git switch search, then git stash pop, which brings back the index.html and search.js changes and empties the stash. Popping on main is refused here, because the work belongs on search.

### terminal

Terminal activity: on branch reviews, product.html is edited and reviews.js is new and untracked. Run git stash -u, which sets both aside, git switch main, echo "Sale ends Sunday" > banner.txt, git add banner.txt and git commit -m with a message, then git switch reviews and git stash pop, which brings back both files and empties the stash. Plain git stash would leave reviews.js in the working copy, and it would travel to main.
