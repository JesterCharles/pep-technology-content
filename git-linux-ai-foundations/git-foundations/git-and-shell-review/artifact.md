# Review: Git and the shell

## Objectives

- Retrieve where a change lives and which command moves it
- Choose the commands that take one change from the repository folder to a pushed branch
- Connect shell navigation to working inside a repository

## Teaching

Git looks for the project's `.git` folder in the folder your shell is in, then in each folder above it. Anywhere else, commands that work on the project, such as `git status`, stop with an error. The path you give `cd` can start from three places.

| Path | Starts from | Works from |
| --- | --- | --- |
| `/home/ana/notes` | The top folder, `/` | Any folder |
| `~/notes` | Your home folder, `/home/ana` | Any folder |
| `../notes` | The folder you are in; `..` is the one above | Any folder directly inside `/home/ana`, such as `projects` |

Leaving a repository for the notes folder:

```
$ pwd
/home/ana/projects/shop
$ cd ~/notes
$ git status
fatal: not a git repository (or any of the parent directories): .git
```

`git status` shows where each change lives: in the working copy, in the staging area, or already in a commit. Each command below moves a change one place on.

| Command | What it moves, and where |
| --- | --- |
| `git add` file | The working copy's version into the staging area |
| `git restore --staged` file | Out of the staging area; your edit stays in the working copy |
| `git commit -m "`message`"` | The staging area into a new commit on the branch you are on |
| `git switch -c` branch | Moves you onto a new branch; uncommitted changes come along |
| `git push -u origin` branch | Your branch's commits to GitHub; `-u` links the branches, so later a plain `git push` is enough |

Example only: these names are not in your terminal. Unstaging a log file, then committing the rest:

```
$ git restore --staged build.log
$ git commit -m "Sort the menu"
[sort-menu 3c4d5e6] Sort the menu
 1 file changed, 2 insertions(+), 1 deletion(-)
```

Lee shipped a typo fix in the `docs` project this way (Git's progress lines left out):

Example only: these names are not in your terminal.

```
$ cd ~/projects/docs
$ git switch -c fix-typo
Switched to a new branch 'fix-typo'
$ git add faq.md
$ git commit -m "Fix typo in FAQ"
[fix-typo 4d5e6f7] Fix typo in FAQ
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git push -u origin fix-typo
To github.com:ana-team/docs.git
 * [new branch]      fix-typo -> fix-typo
branch 'fix-typo' set up to track 'origin/fix-typo'.
```

## Model

Ana's laptop and the `shop` repository (simulated)

Shell is in `/home/ana/projects/shop`

On branch `main`

| File | Working copy | Staging area |
| --- | --- | --- |
| `shipping.js` | same as commit | same as commit |
| `shop.css` | same as commit | same as commit |
| `tax.js` | same as commit | same as commit |

Commits, newest first

1. `3573782` HEAD -> main, origin/main Add shipping and tax

Remote `origin`

1. `main` at `3573782` Add shipping and tax

## Recap

- Git works only inside a repository's folder: check where you are with `pwd` and move with `cd`.
- A change moves from the working copy to the staging area with `git add` and into a commit with `git commit`; `git restore --staged` takes it back out of the staging area.
- `git switch -c` starts a branch and brings your uncommitted changes along.
- A commit stays on your laptop until you push; the first push of a new branch is `git push -u origin` branch.

## Cheat sheet

The panel beside the terminal shows where your shell is; the worked example's `pwd` shows the project's full path. A relative path starts from the folder you are in, and `shop` is not inside `notes`.

Read `git status`: both files are under Changes to be committed. Git's own hint under that heading names the command that moves a file back out.

Run `git status` once you are in the project: one changed file is the fix, the other is left over from debugging. A brand-new branch is not on GitHub yet, so its first push names the remote and the branch.

Quick reference Close Cheat sheet Shell and Git commands reviewed in this topic, with generic examples Command or syntaxWhat it doesExample `pwd`Prints the folder the shell is in`pwd` `cd` pathMoves the shell to another folder`cd ~/Documents` `ls -a`Lists a folder, hidden names such as `.git` included`ls -a` `git status`Shows where each change lives`git status` `git add` fileStages a file`git add index.html` `git restore --staged` fileUnstages a file and keeps the edit`git restore --staged index.html` `git commit -m "`message`"`Saves the staging area as a commit`git commit -m "Update header"` `git switch -c` branchCreates a branch and moves onto it`git switch -c new-header` `git push -u origin` branchFirst push of a new branch, linking it for later pushes`git push -u origin new-header` Git's hint lines differ slightly between versions; the order of the steps does not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git (finding the repository)
- Git reference: git-status
- Git reference: git-restore
- Git reference: git-commit
- Git reference: git-switch
- Git reference: git-push
- GNU Bash 5.3 Reference Manual: cd and pwd
- GNU Bash 5.3 Reference Manual: tilde expansion

Not confirmed by these sources: the exact wording of bash's `cd` error messages (checked against bash 5.2 instead) and of Git's hint lines, which changes between versions.

## Static interaction alternatives

### predict

Question: Ana committed a fix on a new branch on her laptop and has run nothing else. What does her teammate see on GitHub? Options: the new branch with the fix; nothing new yet; the fix on main; the fix, once the teammate runs git pull. Answer: nothing new yet. A commit is saved in Ana's own repository; GitHub gets it only when she runs git push. git pull cannot download a commit that was never pushed.

### terminal

Terminal activity: the shell starts in /home/ana/notes, where git status fails with fatal: not a git repository. Move into the repository with cd ~/projects/shop, cd ../projects/shop or cd /home/ana/projects/shop, then run git status, which shows shipping.js modified and not staged. cd shop fails from notes because shop is not inside it.

### terminal

Terminal activity: tax.js and debug.txt are both staged. Take debug.txt out with git restore --staged debug.txt, then commit with git commit -m and a message such as "Fix tax rate". The commit holds only tax.js, and debug.txt stays in the working copy, untracked. Committing first would put debug.txt into the commit.

### terminal

Terminal activity: the shell starts in /home/ana. Move in with cd projects/shop or cd ~/projects/shop, create the branch with git switch -c fix-shipping, stage only the fix with git add shipping.js, commit with git commit -m and a message such as "Fix free shipping at 50", then push with git push -u origin fix-shipping. trace.txt stays out of the commit. A plain git push fails because the new branch has no upstream yet.
