# Branches and switching between them

## Objectives

- Describe a branch as a movable name that points at a commit, and HEAD as the branch you are on
- Create and switch branches with git switch -c and git switch
- Predict which branch name moves when you commit

## Teaching

A branch is a name that points at one commit. Creating one copies no files; Git only writes the name. `HEAD` marks the branch you are on.

| Command | What it does |
| --- | --- |
| `git branch` | Lists the branches; `*` marks the one you are on |
| `git branch` name | Creates a branch at the commit you are on; you stay where you are |
| `git log --oneline --all` | Lists every commit with the branch names that point at it |

Creating `hotfix` while on `main`:

```
$ git branch hotfix
$ git log --oneline --all
4e1d2c7 (HEAD -> main, hotfix) Add cart page
9a03b5e Add product list
```

`HEAD -> main` says you are on `main`; `hotfix` points at the same commit.

| Command | Creates a branch | Moves `HEAD` to it |
| --- | --- | --- |
| `git branch` name | Yes | No |
| `git switch` name | No; the branch must exist | Yes |
| `git switch -c` name | Yes | Yes |

When `HEAD` moves, Git makes your working-copy files match that branch's newest commit, so files can appear or disappear.

Example only: these names are not in your terminal. Visiting `hotfix` and coming back:

```
$ git switch hotfix
Switched to branch 'hotfix'
$ git switch main
Switched to branch 'main'
```

A new commit's parent is the commit you were on. Git then moves only the branch `HEAD` is on to the new commit; every other branch name stays where it was.

Example only: these names are not in your terminal. One commit on `hotfix`:

```
$ git add cart.html
$ git commit -m "Fix cart total"
[hotfix 7c3e9f1] Fix cart total
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git log --oneline --all
7c3e9f1 (HEAD -> hotfix) Fix cart total
4e1d2c7 (main) Add cart page
9a03b5e Add product list
```

Ana is on `coupons`, whose work is not ready to ship, and she has already fixed a tax bug in `tax.js` without committing it. The fix should ship from `main` on its own.

A new branch starts at the commit `HEAD` is on. Uncommitted edits come with you when you switch, as long as the file is the same on both branches. If it differs, Git refuses rather than overwrite your edit:

Example only: these names are not in your terminal.

```
$ git switch docs
error: Your local changes to the following files would be overwritten by checkout:
	README.md
Please commit your changes or stash them before you switch branches.
Aborting
```

## Model

The `shop` repository (simulated)

On branch `main`

| File | Working copy | Staging area |
| --- | --- | --- |
| `checkout.html` | same as commit | same as commit |
| `index.html` | same as commit | same as commit |
| `tax.js` | same as commit | same as commit |

Commits, newest first

1. `9f23e99` HEAD -> main Add checkout page
2. `a4da524` Add product page

## Recap

- A branch is a name that points at one commit; `HEAD` marks the branch you are on.
- `git switch` name moves `HEAD` to an existing branch and makes your files match it; `git switch -c` name creates the branch and switches in one step.
- A commit moves only the branch `HEAD` is on, and a new branch starts at the commit `HEAD` is on.
- `git log --oneline --all` shows which commit each name points at.

## Cheat sheet

Creating the name and looking at it are two separate commands. Plain `git branch` lists names but no commits; you need the command that prints commits with their names.

Moving onto a branch that already exists needs no option. After each switch, compare the files table: the files follow the branch `HEAD` is on.

Ask which branch `HEAD` is on before you commit: that is the name that will move. The files table and `git status` both say which branch you are on.

Right now `HEAD` is on `coupons`, so a branch made here would carry the coupon work. `tax.js` is the same on `coupons` and `main`, so your edit survives a switch.

Quick reference Close Cheat sheet Git branch commands from this topic, with generic examples Command or syntaxWhat it doesExample `git branch`Lists branches; `*` marks the one you are on`git branch` `git branch` nameCreates a branch at the commit you are on, without switching`git branch docs-update` `git switch` nameMoves `HEAD` to an existing branch and updates your files`git switch docs-update` `git switch -c` nameCreates a branch and switches to it`git switch -c new-header` `git checkout -b` nameOlder command with the same effect as `git switch -c``git checkout -b new-header` `git log --oneline --all`Lists every commit with the names that point at it`git log --oneline --all` Commit ids differ in every repository; the names and their moves do not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git-branch
- Git reference: git-switch
- Git reference: git-commit
- Git reference: git-log
- Git reference: git-checkout

Not confirmed by these sources: the exact wording and order of the messages Git prints when you switch, such as the list of files with uncommitted edits, which can change between Git versions.

## Static interaction alternatives

### predict

Question: Ana is on main. She runs git switch -c promo, then commits a change. Which branch names point at her new commit? Options: main only; promo only; both main and promo; neither name points at it. Answer: promo only. git switch -c created promo and put HEAD on it, and a commit moves only the branch HEAD is on, so main stays where it was.

### terminal

Terminal activity: create the branch with git branch gift-cards, then run git log --oneline --all, which shows (HEAD -> main, gift-cards) on the newest commit: both names point at it and HEAD is still on main.

### terminal

Terminal activity: git switch dark-mode, then ls, which lists checkout.html, index.html, tax.js and theme.css, then git switch main, after which theme.css is no longer in the working copy. git switch -c dark-mode is refused because the branch already exists.

### terminal

Terminal activity: git switch -c coupons, git add coupons.js, git commit -m and a message such as "Add coupon codes", then git log --oneline --all, which shows HEAD -> coupons on the new commit and main one commit behind. Committing before switching would move main instead.

### terminal

Terminal activity: git switch main (the tax.js edit comes along), git switch -c fix-tax, git add tax.js, then git commit -m and a message such as "Fix tax rate". Only fix-tax moves; main and coupons stay where they were. Running git switch -c fix-tax while still on coupons would start the branch at the coupon commit.
