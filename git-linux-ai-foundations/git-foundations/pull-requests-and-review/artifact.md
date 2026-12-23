# Pull requests and review comments

## Objectives

- Explain what a pull request asks: merge a branch into a base branch after review
- Answer a review comment by pushing a new commit to the same branch
- Say what must happen before a PR, including an AI-made one, is merged

## Teaching

A pull request (PR) asks to merge one branch into another after review. It belongs to the hosting site, not to Git, so the site needs your branch first: you push it, then open the pull request on the site's web page.

| Part | What it is |
| --- | --- |
| Base branch | The branch the change goes into, usually `main` |
| Head branch | Your branch, with the commits to review |
| Review | Teammates comment on lines, then approve or request changes |
| Checks | Automated jobs, such as the tests, that run on your commits |

Example only: these names are not in your terminal. Publishing a footer fix on its own branch:

```
$ git switch -c fix-footer
Switched to a new branch 'fix-footer'
$ git add footer.html
$ git commit -m "Fix footer link"
[fix-footer 5e6f7a8] Fix footer link
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git push -u origin fix-footer
To github.com:ana-team/shop.git
 * [new branch]      fix-footer -> fix-footer
branch 'fix-footer' set up to track 'origin/fix-footer'.
```

`-u` links the branch to its copy on `origin`, so a later plain `git push` knows where to go.

The pull request is open, and Lee has requested a change. You answer on the same branch: commit the fix and push. The pull request follows its head branch as the hosting site has it, so your new commit shows there once it is pushed.

Example only: these names are not in your terminal. Answering a comment on the footer pull request:

```
$ git add footer.html
$ git commit -m "Use https in footer link"
[fix-footer 9b0c1d2] Use https in footer link
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git push
To github.com:ana-team/shop.git
   5e6f7a8..9b0c1d2  fix-footer -> fix-footer
```

On a team, a pull request is merged, usually with a button on the hosting site, only when three things are true.

| Condition | What it means |
| --- | --- |
| Approval | A reviewer approves the change |
| Required checks | Every required check, such as the tests, has finished and passed |
| Resolved comments | Every review comment is answered and resolved |

A protected branch, usually `main`, can have rules on the hosting site that enforce all three; without such rules, anyone with write access can press Merge, so the team's habit is what keeps them. A pull request an AI coding assistant opened needs all three, and a reviewer who reads it at least as carefully. The AI Foundations topic on checking AI-made changes covers how.

## Model

The `shop` repository and its pull request (simulated)

On branch `main`

| File | Working copy | Staging area |
| --- | --- | --- |
| `README.md` | same as commit | same as commit |
| `checkout.js` | same as commit | same as commit |

Commits, newest first

1. `b3bff86` HEAD -> main, origin/main Add checkout

Pull request on the hosting site (read-only)

No pull request yet

The hosting site has no `discount-code` branch yet, so there is nothing to open a pull request from.

## Recap

- A pull request asks to merge a head branch into a base branch, usually `main`, after review. It lives on the hosting site, so you push the branch first.
- You answer a review comment with a new commit on the same branch; the pull request shows it once you push.
- Teams merge a pull request only with an approval, passing required checks and resolved comments, whoever or whatever wrote it.

## Cheat sheet

Make the branch before you commit, so the commit lands on it and not on `main`. If `git push` says the branch has no upstream (no linked copy on `origin` yet), name the remote and the branch, as its message suggests.

The reviewer follows `discount-code`, and you are already on it. After you commit, compare your branch with `origin/discount-code` in the commits list: the pull request shows only what `origin` has.

Check which branch you are on before you commit anything. Add the line with `>>` so the rest of `README.md` stays, then commit and push from the branch the pull request follows.

Quick reference Close Cheat sheet Git commands from this topic, with generic examples Command or syntaxWhat it doesExample `git switch -c` branchCreates a branch and switches to it; uncommitted changes come along`git switch -c fix-footer` `git switch` branchSwitches to a branch that exists`git switch main` `git push -u origin` branchPublishes a branch and links it to its copy on `origin``git push -u origin fix-footer` `git push`Sends new commits on the current branch to its linked copy`git push` `git status`Says which branch you are on and whether it is ahead of `origin``git status` `git log --oneline`Lists commits with the branches that point at them`git log --oneline` Pull requests, reviews and merging happen on the hosting site; their buttons and labels differ between sites and change over time.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- GitHub Docs: pull requests
- GitHub Docs: creating a pull request
- GitHub Docs: pull request reviews
- GitHub Docs: about protected branches
- GitHub Docs: merging a pull request
- GitHub Docs: events that trigger workflows
- Git reference: git-push
- Git reference: git-switch

Not confirmed by these sources: that a site can open a pull request only from a branch it has, and that AI-made changes need at least as careful a review, which is this course's rule.

## Static interaction alternatives

### predict

Question: Ana finished a change on a branch on her laptop, and her teammates will review it in a pull request. What has to happen first? Options: she merges the branch into main on her laptop; she pushes the branch to the hosting site; her teammates run git pull to get it from her laptop; nothing, the hosting site reads her laptop's branches. Answer: she pushes the branch. A pull request lives on the hosting site and compares branches the site has.

### terminal

Terminal activity: create and switch to the branch with git switch -c discount-code (the uncommitted checkout.js edit comes along), stage and commit it with git add checkout.js and git commit -m and a message, then publish it with git push -u origin discount-code. The pull request panel then says the hosting site has the branch with one new commit, so a pull request can be opened: base main, head discount-code.

### terminal

Terminal activity: on discount-code, stage the edited checkout.js with git add checkout.js, commit it with git commit -m and a message such as "Round total to cents", then run git push. The pull request panel then lists the new commit and marks Lee's comment as answered. Committing on a new branch, or not pushing, leaves the pull request unchanged.

### terminal

Terminal activity: switch to the pull request's branch with git switch discount-code, add the line with echo "Discount codes work at checkout." >> README.md, stage and commit it with git add README.md and git commit -m and a message, then run git push. The pull request panel then marks Lee's comment as answered and shows the tests running on the new commit; merging still waits for the tests, Lee's approval and the resolved comment. Committing on main would leave the pull request unchanged.
