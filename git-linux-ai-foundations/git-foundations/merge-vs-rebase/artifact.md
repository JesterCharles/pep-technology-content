# Merge vs rebase

## Objectives

- Describe how a merge joins diverged histories with a merge commit, while a fast-forward merge only moves the branch pointer
- Describe how a rebase replays your commits as new commits on a new base
- Apply the rule: do not rebase commits other people already have

## Teaching

`git merge` branch brings the named branch into the branch you are on.

| History | What `git merge` does |
| --- | --- |
| Only the other moved | Fast-forward: moves your branch up to the other branch's last commit. No new commit. |
| Both moved (diverged) | Makes a merge commit whose two parents are the two branch tips. |
| Either, with `--no-ff` | Always makes a merge commit, so the branch stays visible in history. |

A fast-forward, on `main`:

```
$ git merge typo-fix
Updating 2e8c6a1..9f4b7d2
Fast-forward
 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

A merge commit prints `Merge made by the 'ort' strategy.` instead (`ort` is the name of Git's default way of combining the two sides; you do not choose it).

`git rebase` base takes the commits on your branch that base does not have and replays them, one by one, on top of base. A commit's id is computed from everything in it, its parent included, so each replayed commit gets a new id. The old commits stay in the repository for a while, but no branch points at them.

Rebasing the branch `faq`; watch its commit's id:

```
$ git log --oneline -1
5d2e8a1 (HEAD -> faq) Add FAQ page
$ git rebase main
Successfully rebased and updated refs/heads/faq.
$ git log --oneline -2
b71c4f0 (HEAD -> faq) Add FAQ page
c93a2d4 (origin/main, main) Add delivery times
```

A name such as `origin/main` marks where that branch was on the shared remote, `origin`, the last time your Git talked to it (a fetch, pull or push). That commit and every commit under it are shared: teammates may have built on them.

Rebasing shared commits gives them new ids on your laptop only, so your history no longer matches everyone else's. Never rebase commits other people already have; merge instead, which keeps every commit and its id.

The `docs` branch is shared, so it gets a merge:

```
$ git log --oneline --all
c93a2d4 (origin/main, main) Add delivery times
d41f9a2 (HEAD -> docs, origin/docs) Write setup guide
2e8c6a1 Start the shop
$ git merge main
Merge made by the 'ort' strategy.
 index.html | 1 +
 1 file changed, 1 insertion(+)
$ git log --oneline -3
7e0b5c3 (HEAD -> docs) Merge branch 'main' into docs
c93a2d4 (origin/main, main) Add delivery times
d41f9a2 (origin/docs) Write setup guide
```

You just pulled the latest `main`. Two of your branches, `wishlist` and `sizes`, are behind it. Before you choose for each one, check who else has its commits.

## Model

The `shop` repository (simulated)

On branch `main`

Commits on every branch, newest first

1. `23e8e18` HEAD -> main Start the shop

Left behind: no branch points at these any more

## Recap

- `git merge` brings a branch into the one you are on: a fast-forward only moves the branch, and diverged histories get a merge commit with two parents.
- `git rebase` replays your commits on a new base as new commits with new ids.
- Never rebase commits other people already have, such as commits under an `origin/` name; merge those instead.
- `git log --oneline --all` shows every branch, `origin/` ones included, so you can see what is shared.

## Cheat sheet

You are on `main`, the branch that receives the work, so stay there. After the first merge, check the commit list: does the other branch still start from `main`'s last commit?

Run the rebase from the branch whose commits should move. Name the branch that should end up underneath your commits, not your own branch.

Shared commits sit at or under an `origin/` name. Ask which of the two ways keeps those commits' ids unchanged.

Look at each branch's commits for an `origin/` name before you change it. A branch only you have can take the straight-line option; a shared one cannot.

Quick reference Close Cheat sheet Merge and rebase commands from this topic, with generic examples Command or syntaxWhat it doesExample `git merge` branchBrings branch into the current branch: a fast-forward when possible, otherwise a merge commit`git merge hotfix` `git merge --no-ff` branchAlways makes a merge commit`git merge --no-ff hotfix` `git rebase` baseReplays the current branch's own commits on top of base, as new commits`git rebase release` `git log --oneline --all`Lists the commits on every branch, with branch and `origin/` names`git log --oneline --all` `git switch` branchMoves to another branch`git switch hotfix` `origin/`branchWhere branch was on the remote the last time you fetched, pulled or pushed; commits there are shared`origin/release` Commit ids in this page are simulated. Git's messages differ slightly between versions.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git-merge
- Git reference: git-rebase
- Git reference: git-log
- Pro Git: Rebasing
- Pro Git: Remote branches
- Pro Git: Git objects

Not confirmed by these sources: the exact wording of Git's output lines, such as `Successfully rebased and updated`, and how long Git keeps commits that no branch points at.

## Static interaction alternatives

### predict

Question: Ana's branch receipt has two new commits, and main has not moved since she created it. On main she runs git merge receipt. What happens? Options: Git makes a new merge commit with two parents; main moves forward to receipt's last commit; her two commits are copied onto main with new ids; Git refuses until main has a commit of its own. Answer: main moves forward to receipt's last commit. This is a fast-forward: no new commit is needed.

### terminal

Terminal activity: on main, run git merge coupon, which fast-forwards main because only coupon had moved, then git merge banner, which makes a merge commit with two parents because main and banner had both moved. Running git merge main from another branch merges the wrong way round.

### terminal

Terminal activity: on reviews, run git rebase main, which replays Add reviews list and Show star ratings on top of main's Add store hours as new commits with new ids, then git log --oneline to see the new ids. git merge main would keep the old ids and add a merge commit instead.

### terminal

Terminal activity: on filters, run git log --oneline --all, which shows origin/filters on Add colour filter, so both filter commits are shared; then git merge main, which adds a merge commit and keeps their ids. git rebase main would give them new ids, and the commit list would show each filter commit twice.

### terminal

Terminal activity: you start on wishlist, which is on origin, so it is shared: git merge main. sizes has no origin/sizes, so only you have it: git switch sizes, then git rebase main for a straight history. Rebasing wishlist would rewrite shared commits; merging sizes would add a merge commit where a rebase was safe.
