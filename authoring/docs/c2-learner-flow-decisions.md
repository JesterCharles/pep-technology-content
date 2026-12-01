# C2 learner-flow decisions (2026-12-01)

Provenance: the captain's decisions of 2026-12-01, taken while reviewing learner-tester tickets and ten pilot drafts of `git-linux-ai-foundations/linux-foundations/navigating-the-shell`, which the captain approved as draft 10 ("draft 10 is perfection"). The rules they produced live in `authoring/docs/html-artifact-contract.md` §4 and §11, root `DESIGN.md` (Context-first flow) and `authoring/docs/c2-sweep-checklist.md`. This file records why each rule exists, so future changes can weigh the reason and not only the rule.

Pages authored before these rules keep their behaviour until they are next re-authored (contract §4, Transition). The reference page for the updated C2 path anatomy is the approved pilot page named above.

## 1. Source: learner-tester tickets

Seven tickets from learner testing on the Evolv kanban board started the work. Five were about content, so they were fixed in this repository. Two were about the platform, so they were left to the platform team.

| Ticket | What the tester reported | Kind | Outcome |
| --- | --- | --- | --- |
| #1 | The folder tree uses indentation only, with no tree glyphs. | Content | Tree-glyph rule (contract §11, checklist F7). |
| #2 | Too many back and forward buttons. | Platform | Out of scope here. Later, the pages dropped their own Back to activity links (§2, draft 4). |
| #3 | The page opens with an interactive activity before any context. | Content | Context first (§2). |
| #4 | Activities are marked complete automatically. | Platform | Out of scope here. |
| #5 | Commands such as `ls` are not set in a code font. | Content | Code-font rule (contract §11, checklist F6). |
| #6 | The opening question is buried in a simulator, a success box and a confidence row. | Content | Context first with a light guess (§2). |
| #7 | What is the confidence rating for? | Content | No confidence step (§2). |

**Pushback on #3.** The review did not move all practice to the end of the page. Practising right after each idea beats one quiz at the end, so the page stays teach-then-do rather than read-everything-then-quiz. The fix for #3 was the opening: context before any interaction.

## 2. Pilot decisions, in order

Each entry gives the captain's decision and the reason for it. Draft numbers are the review copies in which the decision was made or first seen; where several decisions came from one review, they share a draft.

1. **No confidence step** (before draft 1, ticket #7). Asking learners how sure they are before feedback "feels like an additional blocker". Lucky guesses are handled by explaining every option instead: once an answer settles, feedback shows the correct answer and why each other option is wrong, including after a correct pick. Checklist E6 (the calibration reply) is retired rather than reused, because older evidence cites it. New components `mcq@1` and `predict-choice@1` replace `mcq-with-confidence@1` and `predict@1`.
2. **Context before any forced interaction** (before draft 1, tickets #3 and #6). The captain's direction: "context first, light guess". The first thing a learner meets is two or three plain sentences on what this is and why it matters on the job.
3. **Code font and tree glyphs** (before draft 1, tickets #5 and #1). Commands, flags, paths, identifiers and output in prose use `<code>`, and keys use `<kbd>`. File trees use `├──`, `└──` and `│` over an accessible nested list.
4. **Remove repeated wording and steps** (draft 1 review). The captain asked: "do we really need the steps for this particular task? It should be intuitive yes? No need to mention it's not scored". As a result:
   - The guess carries no "not scored" or "optional" label.
   - Each task keeps one goal line and one ticking checklist, which serves as both the steps and the success check, instead of numbered steps plus a "What success looks like" list.
   - No sentence restates what a visible control, label or the checklist already says.
5. **Header layout** (draft 2 review). "Everything lands on a single line". The title, a progress block with the pills stacked above the count, and the objectives control share one line at desktop width, and the bar wraps on phones.
6. **Readability** (draft 3). Semibold only on the current step, the goal and headings; teaching text at about 1.6 line height with 12 px between items; regions 24 px apart; flat panels; DESIGN.md tokens only, with contrast at 4.5:1 or better.
7. **Title in the stepper** (draft 3 review). "Why pull name down at all and not just open up and bolden the 1 & 2 title there". The bold current lesson-path row is the activity's visible name. The activity's `h2` stays as the focus target and screen-reader heading, visually hidden while JavaScript runs.
8. **One-button guess** (draft 3 review). "The check feels like an odd block … once check is done it converts to continue". The guess has no button of its own. The primary button reads Continue, Check once an option is picked, then Continue again after feedback.
9. **No back links** (draft 4 review). "Why even have the back to activity if we have the restart/previous buttons". Previous activity and the lesson-path titles go back, and the titles are real links that also work without JavaScript.
10. **Comparison tables** (draft 5 review). The teaching panel "feels like a lot". Three or more parallel items become one compact comparison table instead of prose bullets.
11. **Light guess folded into activity 1** (draft 6 review). "Keep it how you did before with the question on the side panel, interactions kept to the right with readings on the left". A separate context step followed by a separate guess was tried and dropped. Activity 1 holds the context in its reading column and the optional guess in its workspace.
12. **Hands-on final task** (draft 6 review). "Ending with a quiz style question only makes the quiz at the very end of the topic activity even more awkward". The platform quiz follows the page, so the last activity is a simulator, editor or terminal task wherever the topic has one.
13. **Quick reference and recap placement** (drafts 8–9). "The cheatsheet and source material plus recap happen underneath the whole html page". The cheat sheet (one uniform Command or syntax / What it does / Example table) and the sources move into a Quick reference, and the recap closes the final activity's reading column. A left-side drawer was tried first. The captain preferred a centred modal because the drawer "fills up too much of the space", so it is now a centred modal, and a full-width sheet on phones.
14. **Short labels** (drafts 8–9). The topic-bar controls read "Objectives" and "Quick ref" to save space, while their accessible names and the dialog title stay in full.
15. **Topic complete state** (drafts 8–9). After the last activity the captain did not "feel a 'done' state". The final workspace now shows a success-styled Topic complete panel with one summary line and "Next: take the topic quiz". There is no Continue after the final step, and the topic bar reads "Topic complete · N of N done".
16. **`~` versus another user's home, and the rename to Lee** (draft 9, correction loop 3). Activity 5 teaches that `~` means your own home, so `~/notes` cannot reach a teammate's notes. The frozen GIFT bank keys `cd ~/notes` as the way to reach `/home/sam/notes` while signed in as sam. The page and the quiz clashed because they used the same name and path. The GIFT bank stays frozen, and the page's teammate became Lee (`/home/lee/notes`).
17. **Colour variant considered and rejected** (draft 7 colour copy, final review). A CSS-only variant was reviewed and rejected: "no need for color variant". It used tonal layering by lightness, violet only by role, a new `--pep-info` hue and 60-30-10 proportions. The palette stays Evolv's single violet accent with the existing tokens; `--pep-info` and the 60-30-10 changes are not adopted. The variant would also have failed T12's topic-bar surface rule.
18. **A context paragraph a person would say** (after approval). "The initial context feels too short and brief, doesn't read like a human would tell you what a terminal is and why we care to use it." The context step became a short conversational paragraph of about 4–5 sentences and under about 90 words. It is written the way a senior teammate would explain it: what the thing is, why developers use it, and what the topic covers. It replaces the earlier "2–3 plain sentences".
19. **Career framing without claimed timing** (after approval). "Careful about mentioning 'in first week' rather than 'in your first few programs you would have'." Career and context lines are framed around the work itself ("in the first programs you run", "when you open a project", "every time you…"), never around a claimed time such as "in your first week as a junior developer".

## 3. Gate changes these rules forced

The gates relax only for pages that opt in with `data-pep-flow="context-first"` on the enrolled `main`, which is valid only on path-anatomy pages. Pages without the marker run unchanged code paths and messages.

| Gate | Change | Why |
| --- | --- | --- |
| T08 | `data-pep-activity-kind` (`context` or `task`) is valid only under the marker, and the first activity must be `context`. | Context first (decision 2). |
| T08 | A context activity owns one visible `[data-pep-context]` and at most one guess: a `[data-interaction]` fieldset with a non-empty `legend` and at least two radios of one group, after the context. It has no task, checklist, hint, text field or button of its own. | Combined activity 1 (decision 11) and the one-button guess (decision 8). |
| T08 | A task's success criteria are one checklist inside `[data-pep-task]`, with no other `ol` in the task. This replaces the labelled "What success looks like" region and its placement rules. | One list instead of two (decision 4). |
| T08 | `data-pep-next-mode` (`continue` or `check`) is valid only on the marked page's `button[data-pep-next]`. | One-button guess (decision 8). |
| T08 | There is no `data-pep-back-link`, and the per-activity back-link rule does not apply. | No back links (decision 9). |
| T11 harness | The rendered-guidance invariant checks the context text and any guess, or the task checklist, instead of the labelled activity-check region. Print does not require that region's heading. | Decisions 4 and 11. |
| T11 harness | A context step completes when Continue is pressed. Restart on it clears only the guess and keeps its completion and Continue. The Restart check prefers a prior settled activity that is not a context step. | The context step must not lock Continue, and the harness's Restart check needs authored controls. |
| T11 harness | Navigation refuses to press Continue while it is in check mode. | A navigation press must not check a picked guess. |
| T11 harness | Back navigation, with and without JavaScript, uses the predecessor's lesson-path link. | No back links (decision 9). |
| T12/T13 surface audit | The checklist is part of the task and needs no labelled surface of its own. The context step's workspace is labelled by its guess's `legend`. | Draft 8 failed "interactive workspace 1 lacks its visible non-color label". |
| T24 | No change. The confidence-free components ship under new names at version 1. | A component directory holds one version, so bumping in place would break the 33 pages that embed `@1`. |
| T14, T18, T15 | No change. The timing estimator still counts `data-confidence` on older pages. `artifact.md` derivation finds the recap, cheat sheet and sources by their hooks wherever they sit. | No regression for existing pages. |

Editing T08 and the harness changes the bytes that private-success QA receipts bind. On main, 107 of the 111 receipts already reported those bindings as stale. The other 4 already failed T06 for another reason, so whole-repo T06 output did not change.

## 4. Per-language fit check

Before the updated design is final, the approved layout is rendered once per learner language and engine. The aim is to confirm that the context step, the guess, the single task checklist, the hands-on final task, the Quick reference and the Topic complete panel fit every editor and simulator. Each render is a review copy, as the pilot drafts were. A rule gap a render exposes is fixed as an amendment to the rules above and recorded here.

| Language or engine | Review render | Fits the rules as written | Amendment |
| --- | --- | --- | --- |
| Shell (terminal simulator) | `git-linux-ai-foundations/linux-foundations/navigating-the-shell` (reference page) | Yes, approved as draft 10 | None |
| Java (editor) | Java pilot (`java-foundations` running a first program) | No: the starters did not say what the learner had to do | Editor starters state the work as TODO comments in the language's comment syntax, matching the lab starters ("use the TODO for comments for what they need to accomplish this will also aid them as they get to labs"); each says what to accomplish, never the code, and they match the checklist items one to one. Contract §4, `DESIGN.md`, checklist D11, education critic. Faded scaffolding and taught entry points were proposed in the same review and dropped ("nvm just the todo"). |
| SQL (query editor) | `sql-jdbc-foundations/crud-aggregates-and-joins/filtering-and-sorting` (review render on main `921f2664`) | Mostly. T08, T12 and T13 pass; 22 check variants grade as on main. Wide `SELECT *` output, mid-word header breaks in sample-data tables, long starter comments, and long code in comparison tables did not fit. | Data tables: headers never break mid-word, and a wider table scrolls in a focusable, labelled region. Phone Output up to 260 px. Starter and TODO lines about 60 characters, one clause per line in examples. Comparison-table code wraps at spaces, about 20 characters. Decorative borders recorded as decorative. |
| Python (editor) | `python/python-fundamentals/slicing-and-comprehensions` (review render on main `921f2664`) | Mostly. T08, T12 and T13 pass; 18 check variants pass. The phone editor hid the indented block, TODO lines ran past the visible columns, and bare comprehension examples tripped the answer-safety scan. The hands-on final needed a new adapter. | Phone editor shows the whole starter up to about 14 lines. Starter and TODO lines about 60 characters. Cheat-sheet examples that could be answers are written as assignments. Comparison-table code wraps at spaces. |
| JavaScript (editor) | `html-css-js/javascript-fundamentals/let-const-and-equals` (review render on main `921f2664`) | Mostly. T12 and T13 pass; graded variants match main except one deliberate fix. The guess needed code to make sense, starter lines ran off a phone screen, and editor ticks needed a rule. | A guess may carry a short read-only code sample. Two line budgets: about 36 characters for code and about 60 for TODOs. Editor checklist items tick from the latest run and never decide completion. Read-only samples stay uncoloured until `code-highlight` supports them. |
| JSX (React editor) | `react/components-and-state/props` (review render on main `921f2664`) | Mostly. T12 and T13 pass after two shared editor-CSS fixes; the 7 `Panel.jsx` variants match main. The preview hid behind an Output tab, JSX lines are long, and a clipped editor frame failed T13. | Preview tab first for UI engines; props on their own lines past about 36 characters; guess code sample up to about 8 lines; no `overflow: hidden` editor frame and an uncapped Problems list. Syntax is taught by editing the code with a live preview, never through an input field that stands in for it ("we should be editing the code instead of messing with the input field, this way we can see how it edits the ui"). |
| HTML and CSS (markup editor and preview) | `html-css-js/html-and-css/the-box-model` (review render; main had no editor in this module) | Yes, with a new preview pattern. T12 and T13 pass once the preview moved from an iframe to a shadow root. | Stacked editor, preview and measured readout; the preview renders in a shadow root at a fixed, stated page width inside its own labelled scroll region; grading measures the rendered result. Result tab named Preview for UI engines. Live previews update as the learner types, debounced about 100 ms, and never submit or use an attempt; a separate Check settles the answer ("it's not rendered until after you hit measure which submits too, it should be rendered as they enter the number"). |
| Dockerfile (config editor) | `containers-cicd/containers-and-compose/multi-stage-builds` (review render on main `921f2664`) | Mostly. T08, T12 and T13 pass; 20 inputs grade as on main. Phones show about 29 columns, Output lost its indentation when wrapped, the textarea and code area both scrolled, and the topic bar and cheat sheet overflowed at 320 px. | Phone padding trimmed for about 4 more columns; Output keeps its columns; one scroller per editor; topic-bar actions wrap below 640 px; cheat-sheet rows stack on phones; hanging-indent wrap for reading-column code; control frames at `--pep-line-strong`. |
| Compose YAML (config editor and terminal) | `containers-cicd/containers-and-compose/compose-spring-boot-and-database` (review render on main `921f2664`) | Mostly. T08, T12 and T13 pass; 14 editor inputs and 5 terminal sequences match main. Indenting with Tab, wrapped YAML in the reading column, wide terminal tables and wording-coupled editor ticks did not fit. | Opt-in indent mode (Tab indents, Esc then Tab leaves, with a visible hint); hanging-indent wrap; tabular terminal output scrolls sideways in the log; each Problem names its checklist goal. |

### Open questions from the language renders

These need the captain's decision. The rules above do not settle them yet.

- **Settling across engines.** After two missed runs, main's SQL editor completes on any later passing run, main's Python editor needs Restart first, and the pilot's terminal never settles. Which single rule applies to every engine? And what does a settled-but-incomplete final activity show: the recap, and a completion message? The original brief kept attempt and credit rules unchanged, so this is not decided here.
- **Engine work for a hands-on final.** "Hands-on apply" can require a new or extended engine when the final concept is outside the page's engine. The Python render needed a new receipt adapter, and `qa-paths.schema.json` has no answer-safety enum entry for it. Either budget that engine work, with its review and schema entry, or allow a multiple-choice final where the existing engine cannot express the task.
- **Misses in the topic bar.** Main's Python page adds "· N to try again" to the progress text, and the approved compact bar does not. Should the compact bar count settled misses?
- **Recap on phones.** Below 960 px the reading column stacks above the workspace, so the recap sits above the task, far from the Topic complete panel. Should it move under the panel on phones, or is scrolling up for it acceptable?
- **Per-state contrast audit.** T12's contrast audit checks only the page as loaded, so states revealed later (feedback, Output, Topic complete) are not audited. Should T12 audit each activity state?
- **Answer-free QA routes for hands-on finals.** A runnable answer to a comprehension task contains the comprehension, which T08 reads as an answer in public `qa-paths.json`. Hands-on finals like this need a private success fixture or a route rule in the harness.
- **Keep-indent on Enter.** A new line starting at the previous line's indent is the biggest help for typing YAML on a phone. T12's keyboard route types the file key by key, so every typed indent doubled. Turning it on needs the harness to insert text, not type it, for indent-aware editors.
- **Responsive topics with a live preview.** A shadow-root preview's media queries follow the page viewport, not the preview's width. Responsive-layout topics need either the harness to ignore console messages from sandboxed preview frames, or container queries.
- **Answer-safety languages for CSS and HTML.** T08 and `qa-paths.schema.json` have no `css-editor` or `html-editor` language, and the schema's target pattern rejects selectors such as `.sidebar`, so a CSS editor cannot be declared answer-sensitive. This is tooling work.
- **An `editor` interaction kind.** Editors in the container renders inherit `data-interaction="terminal"`, which the timing estimator costs as terminal steps. Should there be an `editor` kind?
- **Editor and terminal in one workspace.** A Compose or Dockerfile task that edits a file and then runs it needs both in one workspace, and the approved design has no pattern for that.
- **Component follow-ups for `code-highlight` (#179, not this PR).** Colour read-only `pre` samples; mark leading tabs in YAML with the wavy underline and use `tab-size: 2`; add optional indent guides; colour `${…}` inside YAML scalars.

## 5. Process lessons

- **Review drafts as single HTML files first.** Each pilot draft was a standalone review copy (`draft-N.html`) that the captain clicked through before any critic ran. Most of the decisions above came from using the page, not from reading rules, so authors should show a clickable draft early.
- **Correction loops have a ceiling.** Run at most three correction loops, and run the third only with the captain's authorisation. After loop 2, the remaining findings were escalated with proposed fixes rather than looped again.
- **Relax gates only behind the opt-in marker.** Every gate change is scoped to `data-pep-flow="context-first"`. Each was checked by running the gate across the whole repository against main, and the gate code for pages without the marker is unchanged.
- **Do not change a shared component in place.** Ship a new name at version 1 and leave the old one for the pages that embed it.
- **Do not reuse a retired checklist number.** Evidence cites item IDs, so E6 is retired and its replacement is E8.
- **Record the captain's words with each rule.** The reasons above kept later reviews from undoing earlier decisions, for example when the separate guess step was folded back into activity 1.
