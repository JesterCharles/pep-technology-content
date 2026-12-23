# Undoing mistakes: revert and reset

## Objectives

- Undo a shared commit with git revert, which adds a new commit
- Say what git reset --soft and --hard change: branch, staging area, working copy
- Choose revert for commits other people already have and reset only for commits that exist only in your own local history

## Teaching

Ana's team shares the `shop` project through a shared copy on a server, called a remote; Git names it `origin`. In the commit list, `origin/main` marks the newest commit your laptop knows is on that shared copy. It and every commit below it are shared: teammates may already have them.

`git revert` commit adds a new commit with the opposite change. The original stays in history, so teammates just get one more commit. Name the commit by its id from `git log --oneline`.

A real `git revert` opens your text editor for the message, which starts as `Revert "…"`. `--no-edit` keeps that message and skips the editor.

Example only: your commit ids will differ. Undoing the newest commit, which is already shared:

```
$ git log --oneline
4c1d2e9 (HEAD -> main, origin/main) Shorten the footer
9a7b3f0 Add the cart page
$ git revert --no-edit 4c1d2e9
[main 6e8f1a2] Revert "Shorten the footer"
 Date: Tue Dec 1 09:20:00 2026 +0000
 1 file changed, 1 insertion(+), 1 deletion(-)
```

`git reset` commit moves your branch to an earlier commit, so the commits after it leave the branch. Name that commit by its id, or count back from `HEAD`, the commit you are on: `HEAD~1` is one before it, `HEAD~2` two before. Every option moves the branch; the option decides what happens to the changes you took back.

| Option | Staging area | Working copy |
| --- | --- | --- |
| `--soft` | Unchanged, so the changes show as staged | Unchanged |
| `--mixed` (default) | Reset to the earlier commit | Unchanged, so the changes show as unstaged |
| `--hard` | Reset to the earlier commit | Reset too: uncommitted changes to tracked files are lost |

Taking back two local commits and keeping their changes staged:

```
$ git reset --soft HEAD~2
$ git status
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	modified:   README.md
```

`--hard` is the reset that throws work away. It resets the staging area and working copy as well as the branch, so uncommitted changes to tracked files are lost. Run `git status` first, so you know what you are discarding.

Example only: your commit ids will differ. Going back to a known good commit, named by its id:

```
$ git reset --hard 9a7b3f0
HEAD is now at 9a7b3f0 Add the cart page
$ git status
On branch main
nothing to commit, working tree clean
```

The shop stopped working after your last two commits, and both need undoing. Before you undo anything, ask of each commit: does anyone else already have it?

## Model

The `shop` repository (simulated)

On branch `main`

| File | Working copy | Staging area |
| --- | --- | --- |
| `README.md` | same as commit | same as commit |
| `contact.html` | same as commit | same as commit |
| `price.js` | same as commit | same as commit |

Commits, newest first

1. `7ad5e27` HEAD -> main, origin/main Add a contact page
2. `db5a2b3` Round prices up
3. `6f57d66` Start the shop

## Recap

- `git revert --no-edit` commit adds a new commit that undoes an earlier one, and the original stays in history.
- `git reset` moves your branch back: `--soft` keeps the changes staged, the default `--mixed` keeps them unstaged, and `--hard` throws them away.
- Revert commits others already have, at or below `origin/main`; reset only commits that exist only in your local history.

## Cheat sheet

The bad commit is not the newest one, so find its id in the log first. `git revert` names the commit to undo, not the commit to go back to.

Only your own commit should leave `main`: `origin/main` sits just below it. In the table, find the option that leaves the staging area alone.

The team's version is the commit marked `origin/main`. The tweak lives only in your working copy, so the option you pick must reset that too.

Every commit at or below `origin/main` is shared; any commit above it is yours alone. A reset takes commits off the top of the branch, so deal with the newest commit first.

Quick reference Close Cheat sheet Git undo commands from this topic, with generic examples Command or syntaxWhat it doesExample `git log --oneline`Lists commits newest first, one per line, with labels such as `origin/main``git log --oneline` `git revert --no-edit` commitAdds a new commit that undoes commit, with Git's message`git revert --no-edit 4c1d2e9` `git revert` commitThe same, but opens your editor for the message first`git revert 4c1d2e9` `git reset --soft` commitMoves the branch; staging area and working copy stay as they are`git reset --soft HEAD~3` `git reset` commitSame as `--mixed`: moves the branch and resets the staging area`git reset HEAD~3` `git reset --hard` commitMoves the branch and resets the staging area and working copy`git reset --hard 9a7b3f0` `HEAD~`nThe commit n steps before the one you are on`HEAD~3` Commit ids differ in every repository; copy them from your own `git log --oneline`.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git-revert
- Git reference: git-reset
- Git reference: gitrevisions
- Git reference: gitglossary
- Git reference: git-log
- Git reference: git-status

Not confirmed by these sources: the exact wording of the lines Git prints, such as the revert summary and `HEAD is now at`, which can change between Git versions, and the default `Revert "…"` message subject.

## Static interaction alternatives

### predict

Question: Ana's commit broke the order totals, and her teammates already have it. Which undo keeps their copies of the project in step with hers? Options: move main back to the commit before the bad one; add a new commit that reverses it; edit the bad commit to take the bug out; delete the bad commit from the history. Answer: add a new commit that reverses it. That is git revert: teammates keep the original commit and get one more on top. Moving main back is git reset, which leaves your history different from theirs; Git never edits a commit once it is made; deleting it from your history does not delete it from theirs.

### terminal

Terminal activity: run git log --oneline to find Round prices up, below origin/main, then undo it with git revert --no-edit and its id (or HEAD~1). Running git log --oneline again shows Revert "Round prices up" on top, with the original commit still in the history. Without --no-edit, a real git revert opens your text editor for the message.

### terminal

Terminal activity: take back the local commit Add a sale banner with git reset --soft HEAD~1 (or git reset --soft origin/main). main moves back to Add the cart page, and git status lists banner.txt under Changes to be committed. git reset HEAD~1 leaves the change unstaged, so git add banner.txt stages it again; --hard throws the change away.

### terminal

Terminal activity: run git status to see what will be discarded, then git reset --hard origin/main (or git reset --hard HEAD~2). Both experiment commits leave main, and the tweak to cart.html is gone, so the files match Add the cart page. --soft would keep the changes staged; git reset HEAD~2 followed by git restore . also works.

### terminal

Terminal activity: Log every request is only on your laptop, above origin/main, so take it off with git reset --hard HEAD~1. Bump the tax rate is at origin/main, so the team has it: undo it with git revert --no-edit HEAD (or its id). Reverting the local commit leaves it in the history, and resetting past origin/main puts main behind the team.
