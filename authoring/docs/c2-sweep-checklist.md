# C2 sweep checklist

Provenance: adopted from the new-learner review of six PEP pages (2026-11-25) as the per-page checklist for re-authoring learner pages into the C2 path anatomy (`data-pep-anatomy="path"`, root `DESIGN.md`).

Apply every item to every re-authored page. An item whose condition does not hold on the page (for example A6 on a page that is not a lab, or C3 on a page without a guess) is recorded as not applicable, with a reason. The author checks each item before handing the page to critics, and the educational and technology SME critics (`authoring/docs/workflow.md` §2.3) record a finding for each item that fails. Each item is a yes/no check. ★ marks items a beginner notices first.

Items marked **Pending captain decision** state the open question. Do not record them as a failure until the captain decides; note the page's current behaviour instead.

Structural gates cover only part of this list: on path pages T08 checks the structure behind A2 and G4 (the On the job card's presence, heading, rows, order and non-empty text). Whether the card's content meets those items, and everything else, is a review judgment.

## A. Job, interview and career

- [ ] ★ **A1. Ties concept and exercise to job, interview and career use.** The page says, in plain words, (a) where this shows up in a developer's work on a real team, framed around the work itself ("in the first programs you run", "when you open a project", "every time you…") and never around a claimed time such as "in your first week as a junior developer", and (b) how an interviewer is likely to probe it. Both are specific to this topic, not a generic "this is important". On path pages these are the On the job card's **At work** and **In interviews** rows, mirrored in the topic's `career` object.
- [ ] A2. An open **On the job** card is present. Its decision is phrased as the question a practitioner actually asks, and its boundary names the concrete alternative to use instead.
- [ ] A3. At least one exercise uses a workplace scenario (customers and orders, tickets, a colleague's pull request, a failing build) rather than only toy objects.
- [ ] A4. Where a common interview question or code-review comment matches an exercise or quiz item, the page says so.
- [ ] A5. The page links back to related work the learner has already done in an earlier course (for example, a Spring `@Valid` page links back to HTML forms validation, and a JDBC repository page links back to SQL joins).
- [ ] A6. A coding lab opens with ticket framing: who asked for the work, what the tests stand in for (CI), and what a reviewer would check.

## B. Beginner language

- [ ] ★ B1. Every technical term is defined in plain words at or before first use on the page, including in objectives, options, feedback, hints and On the job rows, unless a prerequisite or an earlier topic in `topicOrder` already taught it. Otherwise it is removed.
- [ ] B2. No feature from a later topic or module is needed to understand a sentence. Check against the module's `topicOrder` and the topic's `prerequisites`.
- [ ] B3. No definition is circular.
- [ ] B4. No authoring or grader vocabulary is visible to learners: "the model", "settle", "counted run", "credit", "lesson check", track or calendar codes, "review pending", or authoring estimates. See `authoring/docs/practice-feedback-policy.md`, including its known gaps in shared components.
- [ ] B5. Status and button wording follow one shared vocabulary across courses.

## C. Teaching

- [ ] ★ C1. Before any task asks the learner to write or recognise something, the reading column shows one complete worked example of exactly that thing (markup, a conflict block, a query with its result).
- [ ] C2. Any data a question refers to (people, tables, files) is visible when the question is asked.
- [ ] C3. Any guess sits in the first activity's workspace, after its context, and is just the question and its options, plus a short read-only code sample (at most about 8 lines) when the question is about code: no separate guess activity, no task steps, checklist, Skip or Check button of its own, simulator panel, success box or confidence row, and no wording that calls it unscored or optional. The one primary button reads Continue, Check once an option is picked, then Continue again after feedback, and Continue stays available whether or not the learner answers.
- [ ] C4. Notation in sample data (arrows, compressed rows) is explained or replaced with a plain table. Data the page never uses is removed.
- [ ] ★ C5. **Context first.** The first activity is the context step: its reading column holds the step heading and a short conversational paragraph (about 4–5 sentences, under about 90 words) that reads the way a senior teammate would explain it: what this is, why developers use it and what this topic covers, and its workspace holds at most the optional guess, then Continue. Readings stay left and interactions right. The order is context and guess, teach, do, apply (`authoring/docs/html-artifact-contract.md` §4).
- [ ] C6. **Compare in a table.** A teaching step that presents three or more parallel items (path types, command options, status codes, annotations) shows them as one compact comparison table, not prose bullets: a real `<table>` in `.pep-table-wrap` with a `<caption>` and `<th scope>` headers, the same columns in every row and, where possible, the same worked target, readable at 390 px (root `DESIGN.md`, Reading and instruction panel).

## D. Exercises

- [ ] ★ D1. The goal is stated in one sentence, the **Your task** lead line, before any controls, with one button per checked thing.
- [ ] D2. If the objective is to write code or markup, the learner types it (the Real Task Rule). Selectors are used only for genuinely discrete choices. When an activity teaches syntax (props, a selector, a function call), the learner edits the code in an editor with a live preview, never a form field or slider that stands in for it; fields and sliders are for exploring non-syntax values.
- [ ] D3. Lanes and options use the vocabulary the page just taught. No item depends on an untaught distinction.
- [ ] D4. A simulated tool that stands in for a real one names the real one (for example, "these buttons match VS Code's Accept Current Change and Accept Incoming Change").
- [ ] D5. Every activity that can stall has at least one hint that adds a reasoning step. A hint never repeats the teaching and never gives the answer.
- [ ] D6. Where real problems come in more than one shape (combine both sides of a conflict, several matches), at least one shape beyond the trivial one is practised or named.
- [ ] D7. Option positions are planned with the answer-order tools (`authoring/tools/html/answer-order.mjs`, `authoring/tools/gift/answer-order.mjs`), and the correct option is not the longest. T26 reports both.
- [ ] D8. The topic's practice quiz (`artifact.gift`) has at least one question for every objective in `topic.json`, does not repeat a page question's stem or options near-verbatim, and never depends on content taught only in the optional video. T16 enforces the first and reports the second (`authoring/docs/tools/validators.md`).
- [ ] ★ D9. **One list instead of two.** A task's steps and its success criteria are one checklist under the goal line, inside the task. Each item ticks as the learner completes it. There is no separate **What success looks like** region and no second numbered list, and mechanics the interface already makes obvious ("type X and press Enter", "Press Continue") are left out.
- [ ] ★ D10. **Hands-on apply.** The last activity is a hands-on task (simulator, editor or terminal) whenever the topic has a hands-on surface, not a multiple-choice question, because the topic quiz (D8) follows the page. A multiple-choice apply check appears only on a topic with no hands-on surface.
- [ ] ★ D11. **Editor starters.** Every editor starter states the work as TODO comments in the language's comment syntax (`// TODO:`, `# TODO:`, `-- TODO:` and so on), each naming what to accomplish, never the finished code, and matching the task's checklist items one to one. Each TODO sits directly above the line to edit, or marks the exact spot where new code goes; none are stacked at the top of the file, and they follow the checklist order where the code allows. Code lines stay within about 36 characters where they can (props and arguments on their own lines, comments on their own lines), TODO lines within about 60 with longer ones continued on an indented comment line, and worked examples put one clause per line.
- [ ] D12. **Data tables fit.** Data tables (sample data, result grids) never break a header mid-word, and one wider than its column scrolls inside a focusable, labelled region rather than the page. Code in comparison-table cells is about 20 characters or wraps at spaces.
- [ ] D13. **Editor behaviour.** Result tabs are named for the engine (Output for console engines, Preview first for UI engines); Output keeps its columns and only Problems wraps; checklist items tick from the latest run, each Problem names its goal, and ticks never decide completion; the editor has one scroller and no `overflow: hidden` frame; an HTML/CSS preview renders in a shadow root at a stated fixed width; every live preview updates as the learner types (debounced about 100 ms), never submits, uses an attempt or awards credit, and leaves settling to a separate Check button; an indentation editor that captures Tab says how to leave it (Esc, then Tab).

## E. Feedback and attempts

- [ ] ★ E1. Every error or failure message says what to do next in beginner words, and translates real tool errors (for example, "ambiguous column" becomes "qualify it: `s.student_id`").
- [ ] E2. **Pending captain decision.** Syntax and parse errors do not use up an attempt, on any engine. See the proposed section of `authoring/docs/practice-feedback-policy.md`.
- [ ] E3. A near-miss (the same rows without the secondary sort; one missing attribute) leads with a specific nudge, not a "not passed" verdict. Correct code in a different style is not a near-miss (E7).
- [ ] E4. **Pending captain decision.** The attempt budget for code editors allows real iteration, and a page with limited attempts says so kindly before the first Run.
- [ ] E5. An error location points at the line the learner must change.
- E6. Retired on 2026-12-01, when confidence ratings were dropped (`authoring/docs/html-artifact-contract.md` §4). Older evidence that cites E6 refers to the confidence calibration reply. The number is not reused; E8 holds the rule that replaced it.
- [ ] ★ E7. **Practice checks are good-enough emulation** (`authoring/docs/html-artifact-contract.md` §5, Good-enough practice checks). At least three common correct variants pass, and the topic's core misconception fails. A correct answer the checker cannot recognise is reported as unsupported, never given a failure or near-miss verdict. Other wrong variants are left as known limits of the checker. Record the variants that were tried.
- [ ] ★ E8. A choice check asks for no confidence rating. Once an answer settles (correct, or revealed after the retry), feedback shows the correct answer and explains why each other option is wrong. This holds when the learner picked correctly, so a lucky guess still sees the reasoning (`authoring/docs/html-artifact-contract.md` §4).

## F. Page hygiene

- [ ] F1. The first screen a learner sees is the learning goal and the first activity's context step (C5), not metadata.
- [ ] F2. Grading internals, anti-cheat detail and test mechanics sit after the tasks, not before them.
- [ ] F3. No paragraph in learner-facing instructions runs over about 80 words. Troubleshooting uses "If you see X, do Y" lines.
- [ ] ★ F4. **Say it once.** No sentence restates what a visible control, label or the checklist already says: no "Use the buttons below to…", no feedback line describing what the options now show, no task paragraph that repeats the checklist, and no task text duplicated in adjacent blocks.
- [ ] F5. Simulator disclaimers agree with status messages. A page never says both "not real SQL" and "PostgreSQL rejected the statement".
- [ ] ★ F6. **Code font in prose.** Every command, flag, file name, path, identifier and piece of literal output inside a sentence is in `<code>`, and every key the learner presses is in `<kbd>`, in teaching, tasks, options, feedback, hints and the On the job card (`authoring/docs/html-artifact-contract.md` §11).
- [ ] F7. **File trees.** A folder or file structure uses `├──`, `└──` and `│` tree glyphs in a monospace block, not indentation alone. The glyphs are hidden from assistive technology, and a nested list (or an equivalent structure) gives screen readers the same tree (root `DESIGN.md`, Code and terminal surfaces).

## G. Path-anatomy content

The layout cannot supply these; the author writes them.

- [ ] ★ G1. Every lesson-path row title names the skill in beginner words and, where it fits, the job situation. No "Apply it" or "Activity N".
- [ ] G2. The **Your task** lead line (at most about 160 characters) states the real-work goal ("List each enrolled student with their course"), not the mechanics ("Choose one and press Check answer").
- [ ] G3. Every worked example, sample query or sample code the task depends on sits in the reading column, with any sample data it refers to.
- [ ] G4. The On the job decision headline is a question a practitioner would ask. Its **Choose something else when** alternative is already taught or explained in a clause. The card carries the **At work** and **In interviews** rows (A1).
- [ ] G5. The activity checks read sensibly before the task, because on a narrow column they come first. Not applicable on context-first pages, where the checklist sits inside the task (D9).
- [ ] G6. **Pending captain decision.** Scenario cards present real situations. When the thing sorted is a code fragment, DESIGN.md's "scenario, never item" rule still applies; whether a plain label such as "code part" is allowed instead is not decided.
- [ ] G7. The page is checked in the narrow frame (about 570 px) as the main learner view, not only at desktop width.
- [ ] G8. On a context-first page, the current lesson-path row is the activity's visible name. No visible heading repeats it under the row; the activity's `h2` is visually hidden while JavaScript runs and shows in print and without JavaScript.
- [ ] G9. On a context-first page there is no **Back to activity N** link; Previous activity and the lesson-path titles go back, with and without JavaScript.
- [ ] G10. **Quick reference modal.** A **Quick reference** control sits in the topic bar after **Topic objectives** and opens a centred native dialog (`showModal()`, about `min(720px, 92vw)` wide, at most about 80vh, scrolling inside, a full-width sheet on phones) that Escape, the backdrop and a Close button close, with focus moving in and back to the trigger. It holds the cheat sheet as one Command or syntax / What it does / Example table, then the sources, and nothing of either is left at the bottom of the page. The cheat sheet is syntax reference, never a finished graded answer; without JavaScript the dialog reads as a section at the end of the page, and it prints expanded.
- [ ] G11. **Recap in the last activity.** The recap closes the final activity's reading column, revealed on completion, rather than sitting under the whole page; it reads and prints in full without JavaScript.
- [ ] ★ G12. **Topic complete.** Finishing the final required activity shows a success-styled completion panel with an icon and words (**Topic complete**, one line on what the learner did, **Next: take the topic quiz**), no Continue after the final step, the topic bar reading **Topic complete · N of N done** with every pill filled, and the recap in the final step's reading column. It is announced once, focus moves to the panel heading, there is no motion under reduced motion, and Restart on the final activity clears it.
