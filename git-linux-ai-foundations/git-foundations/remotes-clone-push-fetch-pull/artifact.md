# Remotes: SSH keys, clone, push, fetch vs pull

## Objectives

- Explain which half of an SSH key pair you share and which you never share
- Tell your local main apart from the remote-tracking ref origin/main
- Predict what clone, fetch, pull and push change on each side

## Teaching

An SSH key pair is two files in `~/.ssh`, made once with `ssh-keygen`. `id_ed25519` is the private key: it never leaves your computer, because anyone who has it can act as you. `id_ed25519.pub` is the public key: you add it to your GitHub account, and GitHub uses it to recognise your private key. Ana added hers when she set up her laptop.

`git clone` address copies a repository, with its whole history, into a new folder and names the remote `origin`.

Example only: these names are not in your terminal. Cloning the team handbook:

```
$ git clone git@github.com:ana-team/handbook.git
Cloning into 'handbook'...
$ cd handbook
$ git remote -v
origin	git@github.com:ana-team/handbook.git (fetch)
origin	git@github.com:ana-team/handbook.git (push)
```

Your clone has your branch, `main`, and a remote-tracking ref, `origin/main`: your clone's note of where GitHub's `main` was when you last talked to GitHub. It never moves by itself.

| Command | On your computer | On GitHub |
| --- | --- | --- |
| `git clone` | Creates the clone: history, working copy and `origin` | Nothing |
| `git fetch` | Downloads new commits and moves `origin/main`; your `main` and working copy stay | Nothing |
| `git pull` | Fetches, then moves your `main` and working copy forward | Nothing |
| `git push` | Moves `origin/main` to your `main` | Adds your commits and moves `main` |

In the handbook, after a `git fetch` that found one new commit:

```
$ git status
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean
```

Fast-forward means Git just moves your `main` forward to the new commit, because you have no new commits of your own.

`git push` uploads your commits, but only if your `main` already contains every commit on GitHub's `main`. Otherwise GitHub refuses, so a teammate's commit is never dropped. Never answer a refusal with `git push --force`: it replaces GitHub's history with yours.

When both sides have new commits, plain `git pull` stops and asks how to combine them. `git pull --no-rebase` merges: it makes a merge commit that joins their commits and yours. Then push again.

A refused push in the handbook and its recovery (key lines of each step):

```
$ git push
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:ana-team/handbook.git'
$ git pull
fatal: Need to specify how to reconcile divergent branches.
$ git pull --no-rebase
Merge made by the 'ort' strategy.
$ git push
   c93e0d1..8f2b6a4  main -> main
```

Your team keeps its setup guide in a second repository, `git@github.com:ana-team/docs.git`. Its `guide.md` lists three setup steps and is missing a fourth: `4. Run npm test.` Sam and Lee push to `docs` several times a day.

## Model

Ana's laptop and GitHub (simulated)

Your clone: commits, newest first

1. `4b68b00` HEAD -> main, origin/main, origin/HEAD Add cart total
2. `7b55279` Create the shop

GitHub (`origin`): commits, newest first

1. `4b68b00` main Add cart total
2. `7b55279` Create the shop

## Recap

- Share only the public key file, `.pub`; the private key never leaves your computer.
- `git clone` copies the whole history and sets up `origin`.
- `origin/main` is your clone's note of GitHub's `main`: `git fetch` moves only it, and `git pull` also moves your `main`.
- `git push` succeeds only when your `main` contains everything on GitHub; otherwise pull, then push.

## Cheat sheet

List `~/.ssh` first: both halves of the pair are there. GitHub holds the half that is safe to share. After cloning, Git commands work only inside the new folder.

Watch both lists in the panel: your clone's commits and GitHub's. If `git status` says you are up to date, ask yourself when `origin/main` last moved.

Read the hint lines Git prints: they name what to do next. A merge commit can join two lines of history; GitHub accepts a push that keeps both.

Adding a line to the end of a file is `echo` with `>>`, as in the commits topic. Before you push, compare your `main` with GitHub's: someone may have pushed since you cloned.

Quick reference Close Cheat sheet Remote commands from this topic, with generic examples Command or syntaxWhat it doesExample `git clone` addressCopies a repository with its whole history into a new folder and sets up `origin``git clone git@host:team/app.git` `git remote -v`Lists remotes and their fetch and push addresses`git remote -v` `git fetch`Downloads new commits and moves remote-tracking refs such as `origin/main``git fetch` `git pull`Runs a fetch, then integrates the remote branch into yours; stops if both sides have new commits`git pull` `git pull --no-rebase`Fetches, then merges with a merge commit when both sides have new commits`git pull --no-rebase` `git push`Uploads your commits if the remote branch has nothing you lack`git push` `git log --oneline --all`Lists the commits of every branch and remote-tracking ref`git log --oneline --all` Git's hint and progress lines differ slightly between versions; what each command changes does not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- GitHub Docs: About SSH
- GitHub Docs: Working with SSH key passphrases
- GitHub Docs: Adding a new SSH key to your GitHub account
- GitHub Docs: Generating a new SSH key
- Git reference: git-clone
- Git reference: git-fetch
- Git reference: git-pull
- Git reference: git-push (note about fast-forwards)
- Git source: builtin/push.c (push refusal hints)
- Git source: builtin/pull.c (divergent branches stop)
- Git source: builtin/fetch.c (fetch summary lines)

Not confirmed by these sources: that a successful push also moves your `origin/main`, that `git pull --no-rebase` opens your editor for the merge message, and the exact progress lines Git prints, which depend on the server and the Git version.

## Static interaction alternatives

### predict

Question: Ana commits a fix on her laptop. Where does that commit exist now? Options: in her clone and on GitHub; only in her clone; in every teammate's clone; only on GitHub. Answer: only in her clone. Committing never talks to GitHub; git push uploads the commit, and teammates get it when they fetch or pull after that.

### terminal

Terminal activity: cat ~/.ssh/id_ed25519.pub prints the public key; git clone git@github.com:ana-team/shop.git, cd shop, then git remote -v shows origin.

### terminal

Terminal activity: git fetch moves only origin/main; git status says main is 1 commit behind; git pull moves main forward.

### terminal

Terminal activity: git push is rejected; git pull --no-rebase merges Lee's commit; git push succeeds.

### terminal

Terminal activity: clone docs, append the step to guide.md with echo >>, commit; Sam pushes meanwhile, so pull --no-rebase, then push.
