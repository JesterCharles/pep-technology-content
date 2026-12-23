# Merge conflicts

## Objectives

- Explain why Git stops a merge with a conflict
- Read the \<\<\<\<\<\<\<, ======= and \>\>\>\>\>\>\> markers and name each side
- Resolve a conflict: write the final text, remove markers, git add, then commit

## Teaching

| Since the branches split | What Git does |
| --- | --- |
| Only one branch changed a file | Takes that change |
| Both changed different parts | Combines both |
| Both changed nearby lines | Stops with a conflict |

Nearby means the same line, the line next to it, or new lines added at the same spot: Git needs at least one unchanged line between two changes to combine them.

`git status` lists merged and unmerged files; `git merge --abort` backs out.

`git merge` branch brings that branch into the branch you are on, so run it from the branch that receives the work.

On `main`, merging a `docs` branch:

```
$ git merge docs
Auto-merging README.md
CONFLICT (content): Merge conflict in README.md
Automatic merge failed; fix conflicts and then commit the result.
```

Git writes both versions into the file between three marker lines.

| Marker line | What it means |
| --- | --- |
| `<<<<<<< HEAD` | Start of the block. Your version follows; `HEAD` is the branch you are on. |
| `=======` | End of your version, start of the incoming one |
| `>>>>>>> docs` | End of the block, named after the branch being merged in |

To resolve, write the final text and delete the marker lines. `git add` marks the file resolved; `git commit` records the merge.

Keeping the incoming `docs` line:

```
<<<<<<< HEAD
Start with npm start
=======
Start with npm run dev
>>>>>>> docs
```

Example only: these names are not in your terminal. The file now holds only `Start with npm run dev`:

```
$ git add README.md
$ git commit -m "Merge docs"
```

The right result is not always one side:

```
<<<<<<< HEAD
Ships in 2 days
=======
Free returns
>>>>>>> faq
```

| Way | Result | VS Code button |
| --- | --- | --- |
| Keep yours | `Ships in 2 days` | Accept Current Change |
| Keep incoming | `Free returns` | Accept Incoming Change |
| Keep both | `Ships in 2 days` `Free returns` | Accept Both Changes |
| Write new text | `Ships in 2 days, free returns` | None: you type it |

Ana and Sam changed the same line of `contact.html`.

## Model

The `shop` repository (simulated)

On branch `main`

| File | Working copy | Staging area |
| --- | --- | --- |
| `index.html` | same as commit | same as commit |
| `styles.css` | same as commit | same as commit |

Commits, newest first

1. `db81c7d` HEAD -> main Mention the delivery minimum
2. `e9d8621` sale-banner Add summer sale banner
3. `ef2c3b9` Add home page

## Recap

- Git stops a merge only where both branches changed the same part of a file.
- Your version (`HEAD`) comes first in a conflict block; the incoming one follows `=======`.
- Resolve: write the final text, delete the markers, then `git add` and `git commit`.
- `git merge --abort` backs out of a stopped merge.

## Cheat sheet

The merge output names the file Git stopped on; `git status` also shows what Git did merge. A stopped merge stays in progress until you finish it or back out with a `git merge` option.

The marker lines say where each version came from. Saving is not enough: until you stage the file, Git still lists it as unmerged.

<h1>Shop</h1> <<<<<<< HEAD <p>Free delivery over $50</p> ======= <p>Summer sale: 20% off</p> >>>>>>> sale-banner <a href="/shop">Browse</a>

Neither link is wrong: each branch added a different one. Before you stage, read the whole file once more: no line may start with `<<<<<<<`, `=======` or `>>>>>>>`.

<nav> <a href="/">Home</a> <a href="/shop">Shop</a> <<<<<<< HEAD <a href="/gifts">Gifts</a> ======= <a href="/sale">Sale</a> >>>>>>> sale-link </nav>

Each side kept one old value. Compare the two versions part by part: which side changed the hours, and which changed the number?

<h2>Contact</h2> <p>Open 8-18, call 555-0100</p>

Quick reference Close Cheat sheet Git merge commands and conflict markers from this topic, with generic examples Command or syntaxWhat it doesExample `git merge` branchMerges a branch into the one you are on`git merge docs` `git status`During a merge, lists merged files and unmerged paths`git status` `git merge --abort`Backs out of a stopped merge`git merge --abort` `<<<<<<<`Starts a conflict block`<<<<<<< HEAD` `=======`Separates the two versions`=======` `>>>>>>>`Ends a conflict block`>>>>>>> docs` `git add` fileStages a file; during a merge, marks it resolved`git add README.md` `git commit -m "`message`"`Records the staged snapshot; during a merge, the merge commit`git commit -m "Merge docs"` Git's status hints differ slightly between versions; the marker lines do not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Git 2.56 and bash on Linux.

- Git reference: git-merge (how conflicts are presented and resolved)
- Pro Git: basic merge conflicts
- Git reference: git-status
- Git reference: git-commit
- VS Code docs: resolve merge conflicts

Not confirmed by these sources: that Git commits leftover marker lines without a warning, and the exact wording of the hint lines Git prints, which changes between Git versions.

## Static interaction alternatives

### predict

Question: Ana changed the shop's page title on main, and on Sam's branch Sam changed the same line differently. Ana merges Sam's branch into main. What does Git do? Options: Git keeps Ana's line; Git stops and shows you both; Git keeps the incoming branch's line; Git puts back the original line. Answer: Git stops and shows you both. Both branches changed the same line, so Git cannot know which version is right; it writes both into the file with marker lines and waits for you.

### terminal

Terminal activity: run git merge sale-banner, which merges styles.css and stops with a conflict in index.html; run git status, which lists styles.css under Changes to be committed and index.html under Unmerged paths as both modified; then run git merge --abort, which puts main back as it was.

### terminal

Editor and terminal activity: index.html holds a conflict block. Between <<<<<<< HEAD and ======= is main's banner, Free delivery over $50; between ======= and >>>>>>> sale-banner is Sam's banner, Summer sale: 20% off. Delete main's line and the three marker lines, save, then run git add index.html and git commit -m with a message. Keeping main's line keeps the wrong side; staging the file with marker lines still in it marks it resolved anyway.

### terminal

Editor and terminal activity: menu.html holds a conflict block with Ana's Gifts link on the HEAD side and Sam's Sale link on the sale-link side. Keep both links, delete the three marker lines, save, then run git add menu.html and git commit -m with a message. Keeping only one link drops the other branch's work.

### terminal

Editor and terminal activity: run git merge new-phone, which stops with a conflict in contact.html. The HEAD side has the new hours 8-18 with the old number 555-0100; the new-phone side has the old hours 9-17 with the new number 555-0199. Write one line, <p>Open 8-18, call 555-0199</p>, delete the marker lines, save, then run git add contact.html and git commit -m with a message.
