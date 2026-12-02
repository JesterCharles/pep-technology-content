---
name: PEP learner artifacts
description: Visual contract for standalone PEP learner HTML pages that embed in the Evolv Learner app.
colors:
  dark-page: "#1C1F26"
  dark-card: "#252A33"
  dark-control: "#2D333E"
  dark-sunken: "#16191F"
  dark-line: "#333A48"
  dark-line-strong: "#7A8396"
  dark-text-strong: "#E7EBF1"
  dark-text: "#C3CAD6"
  dark-text-muted: "#9AA2B1"
  dark-accent-fill: "#5B3FD6"
  dark-accent-fill-hover: "#4C33BD"
  dark-on-accent-fill: "#FFFFFF"
  dark-accent: "#8B78FF"
  dark-accent-text: "#A595FF"
  dark-accent-soft: "#2E2D4D"
  dark-success: "#22E58A"
  dark-success-soft: "#254841"
  dark-danger: "#FF6B6B"
  dark-danger-soft: "#362F37"
  dark-warning: "#FFC24D"
  dark-warning-soft: "#484237"
  dark-focus: "#8B78FF"
  light-page: "#FFFFFF"
  light-card: "#F6F7F9"
  light-control: "#EEF0F3"
  light-sunken: "#F6F7F9"
  light-line: "#E4E7EC"
  light-line-strong: "#737C8A"
  light-text-strong: "#171A20"
  light-text: "#38414E"
  light-text-muted: "#5A616E"
  light-accent-fill: "#5B3FD6"
  light-accent-fill-hover: "#4C33BD"
  light-on-accent-fill: "#FFFFFF"
  light-accent: "#5B3FD6"
  light-accent-text: "#5B3FD6"
  light-accent-soft: "#F2F0FC"
  light-success: "#067647"
  light-success-soft: "#EBF4F0"
  light-danger: "#B42318"
  light-danger-soft: "#F9EDED"
  light-warning: "#B54708"
  light-warning-soft: "#F9F0EB"
  light-focus: "#5B3FD6"
  dark-syntax-keyword: "#A595FF"
  dark-syntax-string: "#F0A27A"
  dark-syntax-comment: "#9AA2B1"
  dark-syntax-number: "#F59CC9"
  dark-syntax-type: "#4FD1C5"
  dark-syntax-tag: "#79B8FF"
  dark-syntax-attribute: "#E5C07B"
  dark-syntax-bracket-1: "#FFD54F"
  dark-syntax-bracket-2: "#E07EDC"
  dark-syntax-bracket-3: "#5AAEFF"
  dark-syntax-selection: "#2E2D4D"
  light-syntax-keyword: "#5B3FD6"
  light-syntax-string: "#9C3D18"
  light-syntax-comment: "#555C69"
  light-syntax-number: "#9E2169"
  light-syntax-type: "#006570"
  light-syntax-tag: "#1C59A3"
  light-syntax-attribute: "#7E4D00"
  light-syntax-bracket-1: "#7F5300"
  light-syntax-bracket-2: "#9A2696"
  light-syntax-bracket-3: "#165DB5"
  light-syntax-selection: "#E4DFFB"
typography:
  title:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "36px"
    letterSpacing: "-0.01em"
  heading:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: "28px"
  subheading:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "24px"
  body:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body-sm:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  label:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "20px"
  caption:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
  code:
    fontFamily: "Source Code Pro, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  "4": "4px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "32": "32px"
  "48": "48px"
components:
  button-primary:
    backgroundColor: "{colors.dark-accent-fill}"
    textColor: "{colors.dark-on-accent-fill}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.dark-accent-fill-hover}"
  card:
    backgroundColor: "{colors.dark-card}"
    rounded: "{rounded.lg}"
    padding: "24px"
  option:
    backgroundColor: "{colors.dark-page}"
    textColor: "{colors.dark-text-strong}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.dark-control}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  code-block:
    backgroundColor: "{colors.dark-sunken}"
    textColor: "{colors.dark-text-strong}"
    typography: "{typography.code}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: PEP learner artifacts

This file is the authoritative visual contract for every learner-facing standalone HTML page in this repository (`artifact.html` and course- or module-level learner pages).
It governs how a page looks and how its interaction is presented.
Behavior, accessibility gates, metadata and companions stay governed by [`authoring/docs/html-artifact-contract.md`](authoring/docs/html-artifact-contract.md).
The page anatomy aligns with the HTML contract: position and required minutes live in the topic bar, while course objectives live in a compact native disclosure and per-activity completion criteria stay beside the task.
Existing pages are not restyled by this file; it applies when a page is authored or re-authored. Re-authored pages MAY opt into the [path anatomy](#path-anatomy-data-pep-anatomypath), which moves navigation into a lesson path beside the reading column.

Keywords: **MUST** is required for new or re-authored pages, **SHOULD** is the default unless a recorded reason says otherwise, **MAY** is optional.
Provenance tags: **[T]** stated in the source's Learner token table or HTML-artifact rules; **[G]** measured from the source guide's own light document styling; **[S]** sampled from the source's Learner app screenshots (approximate, JPEG); **[R]** read from the annotated page-anatomy reference; **[A]** a learner-content adaptation made here.
The sources and every tag are explained in [Provenance](#provenance).

## Overview

**Creative North Star: "The quiet lab bench inside the Learner app."**
A PEP page sits in a content column of the Evolv Learner app, under the app's own title, kind badge and duration.
It should read as part of that app: dark graphite surfaces that layer by tone, one violet accent, Figtree-style humanist sans text, rounded but not bubbly cards, and status colors used only for meaning.
It is not a dashboard or an admin tool: a compact topic bar, a reading and instruction panel beside the real workspace, and calm feedback.

**Key characteristics**

- One topic bar, then two regions: instructions on the left, the interactive workspace on the right, stacked on narrow screens. [R][A]
- The interaction is the real task: learners who must write code write it in an editor. [R][A]
- Tonal layering (page → card → control) with 1 px lines; no shadows. [T][S]
- Repeatable semantic sections use the same restrained surface, border and rail roles on every activity; labels and placement still identify them without color. [A]
- One accent: violet `#5B3FD6` fills, `#8B78FF` highlights. [T]
- Green, red and amber mean correct, wrong and warning, and nothing else. [T]
- A six-step type scale (12, 13, 14, 16, 20, 28 px), body at 16 px. [T]
- A 4 px spacing grid and 8 / 12 / 16 px radii. [T]
- Fluid layout that fits a ~570 px column without horizontal scrolling. [T]
- Light theme for OS light mode and print; dark values match the Learner dark theme. [A]

## Page anatomy

The annotated reference marks page material in red (remove), green (topic bar; reading and instruction panel) and purple (interactive workspace).
**Those colors are explanatory annotation only.** They are not palette: every color on a page comes from the [token reference](#token-reference), which is derived from the Evolv design-system source.

### Wireframe

Wide frame (≥960 px, usually a standalone window):

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ Topic (h1)  Activity 2 of 4 ▰▰▱▱  [Objectives] [Restart activity]        │
│ [1 complete] [2 current] [3 locked] [4 locked]                           │
├─────────────────────────────┬────────────────────────────────────────────┤
│ READING + INSTRUCTIONS  5fr │ WORKSPACE                              7fr │
│ h2 Step heading             │ h2 Your task                               │
│ Concept (≤120 words)        │ Exact action and location                   │
│ Where this fits             │ ┌ editor · model · manipulation ─────────┐ │
│ What success looks like     │ │                                        │ │
│ [Need a hint?]              │ └────────────────────────────────────────┘ │
│ [Optional anecdote]         │ Problems | Output · status and why         │
│                             │ [Previous activity] [Next activity]         │
└─────────────────────────────┴────────────────────────────────────────────┘
```

Narrow frame (<960 px, including the ~570 px Evolv column and phones). The topic bar and navigation wrap without becoming horizontal scrollers:

```text
┌──────────────────────────────────┐
│ Topic (h1) [Objectives] [Restart]│
│ Activity 2 of 4 · step links     │
├──────────────────────────────────┤
│ h2 Step heading · concept        │
│ Where this fits · success checks │
│ Need a hint?                     │
├──────────────────────────────────┤
│ h2 Your task · workspace         │
│ Run / Reset · Problems | Output  │
│ Previous activity · Next activity│
└──────────────────────────────────┘
```

### Remove (red in the reference)

- In-page breadcrumb or course / module / topic trail, and "Topic N of M". Evolv already shows where the learner is. [R][T]
- Loose metadata rows such as "About N minutes · 4 activities · Python 3.10 or later". [R]
- A page-wide, task-like **Goals** panel. Course objectives inform the destination; they do not behave like extra completion work. [A]
- Any other page-level chrome above the activity: intro banners, version stamps, duplicate titles and kind badges. [R][T]

Nothing the learner needs to finish the activity is removed:

- The honest minutes label and activity position remain quiet text in the topic bar. [A]
- Course objectives move to a compact native **Objectives**, **What you’ll learn** or, on path-anatomy pages, **Topic objectives** disclosure in that bar. It keeps `data-pep-objectives` and one `li` per objective for companion derivation. [A]
- Observable requirements move beside their activity under **What success looks like** or **Activity checks** (`data-pep-activity-checks`). They are not labeled Goals. [A]
- A required runtime or version note becomes one sentence in the first instruction that depends on it. [A]

### Topic bar (green top band)

One compact wrapping row holds the topic `h1`, progress text and segments, the native objectives disclosure, and **Restart activity**. The objectives summary is the visible control and has a relationship to its body; native click, focus, keyboard and tap always work. Desktop hover MAY additionally open it, but must never be the only path. Escape and outside click close an enhanced disclosure, print expands it, and no JavaScript leaves ordinary `<details>` behavior. [A]

### Reading and instruction panel (green left)

The narrower region holds the step heading, complete core concept, nearby success checks and optional hint or anecdote disclosures. When the concept presents a meaningful practitioner choice, a separate **Where this fits** pattern states the authentic decision, a good-fit use and an important when-not-to-use boundary; omit it rather than manufacture context when no useful choice exists. It is practical context, not the anecdote repeated under a new heading. [A]

New and re-authored pages open with a context step, not a question; see [Context-first flow](#context-first-flow-data-pep-flowcontext-first). [A]

**Compare parallel items in a table.** On new and re-authored pages, when a teaching step presents three or more parallel items (path types, command options, status codes, annotations), show them as one compact comparison table rather than prose bullets. Use a real `<table class="pep-table">` inside `.pep-table-wrap`, with a `<caption>` that says what is compared (visually hidden with `.vh` when the sentence just above already introduces the table, as on the reference page) and `<th scope="col">` / `<th scope="row">` headers. Every row has the same columns and, where possible, works on the same target (the same folder, the same request), so the rows compare at a glance. Keep it within the [table rules](#figures-diagrams-charts-and-tables): five columns or fewer, readable at 390 px without page-level horizontal scroll, and code in cells set in `<code>`. Two items, or items that are not parallel, stay in prose. Code in a comparison-table cell may wrap at spaces; keep each example to about 20 characters, and put a longer one in a `pre` under the table. [A]

```html
<div class="pep-table-wrap">
  <table class="pep-table">
    <caption>Three ways to reach <code>notes</code> from <code>/home/sam/project</code></caption>
    <thead><tr><th scope="col">Path type</th><th scope="col">Example</th><th scope="col">Starts from</th></tr></thead>
    <tbody>
      <tr><th scope="row">Absolute</th><td><code>/home/sam/project/notes</code></td><td>The root, <code>/</code></td></tr>
      <tr><th scope="row">Relative</th><td><code>notes</code></td><td>The current folder</td></tr>
      <tr><th scope="row">Home</th><td><code>~/project/notes</code></td><td>Your home folder</td></tr>
    </tbody>
  </table>
</div>
```

### Interactive workspace (purple)

The wider region opens with **Your task**, naming the exact action and where to perform it, then holds only the current activity's interaction and feedback: editor, model or manipulation; Run and Reset; Problems and Output; and status with verdict and explanation. Results appear next to the control that produced them. [R][A]

### Alignment, scrolling and activity state

- **Wide frames** (≥960 px): two columns, `minmax(0, 5fr) minmax(0, 7fr)`, top-aligned, with a 24 px gap. [R][A]
- **Narrow frames** (<960 px): one column in source order: topic bar → complete instruction → optional guidance → workspace → feedback → reversible navigation. [A]
- **Bounded scrolling.** Only the editor body, Problems/Output, the Quick reference dialog, a data table's labelled scroll region, a live preview's labelled region, and a terminal log's sideways scroll for tabular rows (see [Figures, diagrams, charts and tables](#figures-diagrams-charts-and-tables)) may scroll internally, at the maxima in [Editor workspace](#editor-workspace). [T][A]
- **One activity at a time with reversible access.** JavaScript-enhanced pages show one current activity. Completed and current timeline steps are links; future steps remain visibly locked. **Previous activity** sits beside Continue/Next. Moving either direction preserves completed work, attempts, open feedback and current inputs. [A]
- **State model.** Keep `currentActivity`, a monotonic `unlockedThrough` frontier, and each activity's live inputs, attempts, settled feedback, completion, credit, grade contribution and Continue availability separately. Navigation changes only `currentActivity`; it never issues credit, except that Continue on a context-first page's context step completes that step ([Context-first flow](#context-first-flow-data-pep-flowcontext-first)). Restart restores only the current authored controls, attempts, settled UI, feedback, completion, credit, grade and Continue state; it preserves every other activity, the unlocked frontier and required time. Because it clears that activity's credit, page completion is false until the activity passes again. The authored Restart route proves one bounded credit on re-completion; grade remains separate from settlement/completion. Expose these values through the stable `data-pep-current-activity`, `data-pep-unlocked-through`, `data-pep-required-minutes`, `data-pep-attempts`, `data-pep-settled`, `data-pep-completed`, `data-pep-credit`, `data-pep-grade`, `data-pep-continue` and `data-pep-feedback` QA hooks. [A]
- **History and fallback.** Push `#activity-N` on explicit navigation and respond to Back/Forward (`popstate` or `hashchange`) without recreating activity state. Ignore a deep link beyond `unlockedThrough`. Without JavaScript, render every activity as an ordinary anchored section with a table-of-contents link and a **Back to activity N** link; do not author later sections with `hidden`. Context-first pages drop the **Back to activity N** link: the lesson-path links are that table of contents and the way back ([Context-first flow](#context-first-flow-data-pep-flowcontext-first)). [A]
- After explicit keyboard or pointer navigation, focus the destination activity heading. Do not move focus for browser Back/Forward. Native buttons and links provide keyboard and screen-reader names; all remain 44 px touch targets. [A]

### Interaction matches the objective

Choose the workspace from the objective's verb. [R][A]

| Objective asks the learner to… | Workspace | Not this |
| --- | --- | --- |
| Write, fix or predict the output of code | The self-contained editor shell (Monaco-style; see [Editor workspace](#editor-workspace)). The learner types small statements, presses Run and reads Problems or Output. | Operand and operator radio builders, "pick the pieces to build the expression" selectors, drag-to-assemble code |
| Choose between genuinely discrete options (which rule applies, which output is right) | Option rows ([Assessment](#assessment-options-and-feedback)) with one retry and every option explained, also after a correct pick | Free text when only one of a few answers is meaningful |
| Explore a parameter's effect | A direct manipulation (slider, stepper, toggle) bound to a live model | Choosing values from radio grids and pressing Run |
| Run shell commands | The practice terminal, with honest "not available" messages | Clickable command menus |

**The Real Task Rule.** When typing a short statement is simpler and more authentic than choosing its pieces, the page MUST use the editor. Selectors are reserved for objectives that genuinely test a discrete choice. [R][A]

**Edit the code, see the result.** On context-first pages, when an activity teaches syntax (passing props, writing a selector, calling a function), the learner edits that code in an editor with a live preview of the result, so they see how the code changes the output. Form fields, sliders or pickers must not stand in for the code, for example a text field that sets a prop's value while the JSX stays hidden. Fields and sliders stay right for exploring values that are not syntax, such as dragging a size to watch a layout change. [A]

Execution stays honest and bounded:

- Run evaluates only the supported subset, deterministically and offline.
- Anything outside that subset produces a visible "not supported in this practice editor" problem rather than a guess.
- Reset code restores the starter.
- Restart activity clears only the current activity without duplicate credit or loss in earlier activities.
- Previous/Next, completed/current timeline links, browser Back/Forward and the no-JavaScript anchors all reach the same activity order.
- Every control works by keyboard and touch, with no keyboard, focus or scroll trap.

These rules restate the repository contract's honest-simulator, restart and accessibility requirements; they do not add behavior. [A]

### Path anatomy (`data-pep-anatomy="path"`)

Pages opt in with `data-pep-anatomy="path"` on the enrolled `main`, beside `data-pep-guidance-contract`. Adopt it per engine family when a page is re-authored. Every rule above still applies except where this section replaces it. Pages without the marker keep the anatomy above unchanged. [A]

The path anatomy keeps the 5fr / 7fr regions and fixes three things learners met on the earlier anatomy: a near-empty reading column beside a long workspace, task copy ("the editor below", "under **Your prediction**") that only reads correctly when the task sits on top of its controls, and course navigation squeezed into the topic bar. [A]

Wide frame (≥960 px):

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ Topic (h1)    Activity 3 of 5 · about 10 min ▰▰▱▱▱  [ⓘ Topic objectives] │
├─────────────────────────────┬────────────────────────────────────────────┤
│ ✓ 1 What flexbox is for     │ Your task                                  │
│ ✓ 2 One axis at a time      │ The question, in one line                  │
│ ┃ 3 Step heading            │ Steps · Need a hint?                       │
│ ┃ Concept (≤120 words)      │ ┌ model · editor · scenario card ────────┐ │
│ ┃ On the job (decision)     │ │                                        │ │
│ ┃ Activity checks · status  │ └────────────────────────────────────────┘ │
│   4 Later activity  Locked  │ Feedback beside the control                │
│   5 Later activity  Locked  │ [Restart activity]  [Previous] [Continue]  │
└─────────────────────────────┴────────────────────────────────────────────┘
```

Narrow frame (<960 px), one column in source order:

```text
┌──────────────────────────────────┐
│ Topic (h1) · progress            │
│ [ⓘ Topic objectives ▾]           │
├──────────────────────────────────┤
│ ✓ 1 … ✓ 2 …  (completed rows)    │
│ 3 Step heading · concept         │
│ On the job · Activity checks     │
├──────────────────────────────────┤
│ Your task · workspace · feedback │
│ Restart · Previous · Continue    │
├──────────────────────────────────┤
│ 4 … 5 … (later rows)             │
└──────────────────────────────────┘
```

- **Lesson path replaces the topic-bar timeline.** The activity links (`a[data-pep-activity-link]`, one per activity, in order) live in the lesson path, never in the topic bar. Each row shows the activity's own title, never "Activity N", plus a status word: Done, Open or Locked. Rows for earlier activities sit above the current activity's reading content, and rows for later activities sit after the activity, in a container marked `data-pep-path`. Each activity has two slots, `data-pep-path-slot="before"` at the start of its reading column and `data-pep-path-slot="after"` after its workspace. Each slot is itself a `data-pep-path` list. Each row exists once in the document. On navigation, script moves the earlier rows and the current row into the current activity's before-slot and the later rows into its after-slot, the way the model moves into `data-model-slot`. It never clones a row. Without JavaScript it stays where it was authored, directly after the topic bar, as the table of contents. Print hides it. [A]
- **Current activity marker.** The current row and its reading content share one 2 px accent inline-start line, drawn by the path slot wrapper. `data-pep-instructions` itself stays on the page surface with no rail, so the instruction-surface check still holds. [A]
- **Reading column.** `data-pep-instructions` holds, in order: the step heading, the complete teaching, the **On the job** card (mandatory on path pages; see [Where this fits](#where-this-fits)), and the activity checks. It is the complete instruction block and immediately precedes the workspace in source and visual order. [A]
- **Your task leads the workspace.** `data-pep-task` stays the first child of `data-pep-workspace`, so directional task copy ("below", "under", "above") reads correctly. Open the task with one short question or instruction line (at most about 160 characters, set at 20/28 bold); worked examples and sample code are teaching and belong in the reading column. Hints stay inside the task. [A]
- **Activity checks as a tracker.** The activity-check block (`data-pep-activity-checks`, same label and criteria rules) moves out of the workspace to the end of the reading column. It shows a status word, "In progress" or "Done", taken from the activity's `data-pep-completed`, in its own element beside the heading, never inside it, so the heading text stays exactly **What success looks like** or **Activity checks**. "Done" uses the accent with a check icon, because completion is not correctness; status green stays reserved for verified correct results. Where the engine verifies criteria one by one, each criterion shows its own state. Because source order is fixed, on narrow frames the checks appear before the task; do not move them by breakpoint. [A]
- **Restart lives with the activity.** **Restart activity** (`data-pep-reset`) leaves the topic bar and sits at the foot of the current workspace, left of **Previous activity** and **Continue**, inside the activity-navigation group. It keeps every Restart rule above. [A]
- **Topic objectives.** The objectives disclosure stays in the topic bar, labelled **Topic objectives**, after the progress text. Its summary is a bordered 44 px control with an information icon drawn by CSS or an inline SVG with no text, so the summary's text is exactly the label. At ≥640 px the open body floats under the summary, right-aligned, 360 px wide, above the page (`position: absolute`, which is not page-level fixed positioning) without moving content. Below 640 px it opens inline. Escape and an outside click close it. Objectives are not repeated anywhere else on the page. [A]
- **Scenario card.** Activities that present one scenario at a time (lane sorting and similar) show the live scenario in a card directly under the task's lead line ("Sort the following scenario:"). The card holds the "n of m sorted" count, a **Scenario** label, the scenario itself, its answer buttons and that scenario's feedback. The card re-runs the 200 ms reveal when the next scenario arrives. Name the thing being judged a scenario, never an item, in the legend, feedback and hints. [A]

Gate changes for the path anatomy (T08 and the QA harness):

- Activity checks are owned by the activity's `data-pep-instructions`, are not inside the task, and precede the task in source order. This replaces "checks follow the task" and "checks share the task's parent".
- No `a[data-pep-activity-link]` sits inside `.pep-topicbar`; every one sits inside a `[data-pep-path]` container.
- The topic-bar objectives label may also be **Topic objectives** (accepted on every page).
- The decision card may be headed **On the job** on every page; on path pages it must be.
- Every path page has at least one On the job card (`section[data-pep-where-fits]`) headed **On the job**. Each card has exactly one directly owned `data-pep-fit-decision`, `data-pep-fit-good`, `data-pep-fit-boundary`, `data-pep-fit-work` and `data-pep-fit-interview` row, in that order, each with text beyond its leading `<strong>` label. This replaces the optional three-field rule on path pages only; the existing placement and ownership rules still apply.

### Context-first flow (`data-pep-flow="context-first"`)

Learner testing (2026-12-01) found pages that open with a question buried in a simulator, and activities that say the same thing three times: a **Your task** line, numbered steps, then a **What success looks like** list restating the steps. New and re-authored path pages add `data-pep-flow="context-first"` to the enrolled `main` and follow this flow. Every path-anatomy rule above still applies except where this section replaces it; pages without the marker are unchanged. [A]

**Reference page.** `git-linux-ai-foundations/linux-foundations/navigating-the-shell` is the reference page for this updated C2 path anatomy: the captain approved it on 2026-12-01 as pilot draft 10. The foundation re-author, and every later re-author, follows it. Where this section and the reference page differ, raise it, and do not guess. Why each rule exists, from the learner-tester tickets through the ten pilot drafts, is recorded in [`authoring/docs/c2-learner-flow-decisions.md`](authoring/docs/c2-learner-flow-decisions.md). [A]

- **Order.** Context and guess, teach, do, apply. Readings stay in the reading column on the left and interactions in the workspace on the right, on every activity. The first activity is the context step (`section[data-pep-activity]` with `data-pep-activity-kind="context"`); it carries no grade and never holds back Continue. There is no separate guess activity. [A]
- **Context step.** The first activity. Its reading column holds the step heading and, in one `[data-pep-context]` block, a short conversational paragraph of about 4–5 sentences and under about 90 words, written the way a senior teammate would explain it at your desk: what this is, why developers use it, and what this topic covers. It should read like a person talking, not a definition. Frame it around the work itself ("in the first programs you run", "when you open a project", "every time you…"), never around a claimed time such as "in your first week as a junior developer". Its workspace holds at most the optional guess, then Continue. No task, steps, checklist, text field or button of its own. Continue is available on arrival (`data-pep-continue="true"`, nothing settled or completed). Pressing it completes the step (settled, completed, one credit, grade 0) as it advances. Restart clears only the guess and leaves the step complete with Continue available. [A]
- **Guess.** Optional, in the context step's workspace, before the teaching it previews: a plain question and its option rows, as a `fieldset` whose `legend` states the question. That legend is also the workspace's visible label, so the context step's workspace needs no **Your task** line. No task steps, checklist, Skip or Check button of its own, simulator panel, success box or confidence row, and no wording that calls it unscored or optional: the learner just answers or moves on. The activity's one primary button changes with the state: **Continue** while nothing is picked, **Check** once an option is picked, **Continue** again after feedback. It carries `data-pep-next-mode="continue"` or `"check"`, and its accessible name is its visible text. Continue stays available either way. Feedback follows [Assessment](#assessment-options-and-feedback). When the question is about code, a short read-only sample (at most about 8 lines, in a `pre.pep-code`) sits inside the fieldset under the legend; the sample is the only extra content the guess may carry. [A]
- **Hands-on apply.** The last activity is hands-on (simulator, editor or terminal task) whenever the topic has a hands-on surface, because the platform quiz follows the page; ending on another multiple-choice question only makes that quiz feel repetitive. A multiple-choice apply check is for topics with no hands-on surface. [A]
- **Editor starters: TODO comments and line length.** Every editor starter states the work as TODO comments in the language's own comment syntax (`// TODO:`, `# TODO:`, `-- TODO:`, `<!-- TODO: -->`, `/* TODO: */`), the same convention as the lab starters, so the habit carries into labs. Each TODO names what to accomplish, never the finished code, and the TODOs match the task's checklist items one to one. Each TODO sits directly above the exact line the learner must edit; where new code must be added, it marks the exact spot the code goes (inside the method body, after the line it follows). TODOs are never stacked at the top of the file, and they follow the checklist order where the code allows. Keep code lines to about 36 characters where they can and TODO lines to about 60, continuing a longer TODO on an indented comment line ([Editor workspace](#editor-workspace), Line length). See [Editor workspace](#editor-workspace) for the editor itself. [A]
- **No Back to activity link.** Previous activity and the lesson-path titles already go back, so the page carries no **Back to activity N** link (`data-pep-back-link`). The titles are real `<a href="#activity-N">` links, so they are also the no-JavaScript way back. [A]
- **Activity name.** The current lesson-path row, set in bold (other rows stay regular weight), is the activity's visible name, so no visible heading repeats it under the row. The activity's `h2` (its `aria-labelledby` target, `tabindex="-1"`) stays for focus and screen readers, visually hidden while JavaScript runs (`.pep-js .pep-activity-heading`) and shown in print and without JavaScript, where the lesson path is not beside it. After explicit navigation, focus still moves to that heading, and screen readers announce it. [A]
- **One list instead of two.** A task keeps its one-sentence **Your task** lead line. Directly under it, inside `data-pep-task`, one checklist (`data-pep-activity-checks` holding a single `ul` or `ol`, no heading) is both the steps and the success check. Each item shows its own state as the learner completes it: an unticked box and "To do", then the accent check icon and "Done", never colour alone, and never status green, because done is not the same as correct. Leave out mechanics the interface already makes obvious ("type X and press Enter", "Press Continue"). There is no separate **What success looks like** region and no other numbered list in the task; the reading column ends with the On the job card. [A]
- **Readability.** Running text stays regular weight. Semibold marks the task's goal line, headings, legends, control labels and table header cells, and the current lesson-path row is bold; nothing else is emphasised by weight. Teaching text runs at about 1.6 line height with 12 px between paragraphs and list items; the reading column's blocks sit 24 px apart, and the primary button sits 12 px below the content above it. Panels are flat: one surface per region, no card nested inside another card, no shadows. Use DESIGN.md tokens only, and keep text at 4.5:1 or better. [A]
- **Say it once.** No sentence restates what a visible control, label or the checklist already says: no "Use the buttons below to…", no feedback line describing what the options now show, no task paragraph that repeats the checklist. [A]
- **Compact topic bar.** At desktop width the topic bar is one line: the title takes the free space, then a progress block whose pills (`.pep-progress` segments) sit stacked above the "N activities · about M min" text, then the compact **Topic objectives** control, whose open body is anchored to the right. Below 640 px the bar wraps with the title on its own line, and the open body sits inline. Nothing scrolls sideways at 320 or 390 px. The text comes first in source order, so screen readers read it; the pills are `aria-hidden` and the text is their equivalent. The objectives stay a native disclosure that works by keyboard, touch and screen reader, and print in full. The lesson path and its rows (`data-pep-path`) are unchanged. **Progress text.** Before JavaScript runs it reads "N activities · about M min"; while the learner works it reads "Activity n of N · k of N done · about M min"; when the topic is complete it reads "Topic complete · N of N done · about M min". **Short labels.** To save space the two topic-bar controls show short visible labels, **Objectives** and **Quick ref**, while their accessible names stay in full, **Topic objectives** and **Quick reference** (`aria-label`), and the Quick reference dialog is titled in full. Each short label is contained in its accessible name, so speech commands that use the visible words still work. [A]
- **Quick reference modal.** Every page has a **Quick reference** control in the topic bar, right after **Topic objectives**. With JavaScript it opens the Quick reference as a modal native `<dialog>` (`showModal()`), centred over the page on desktop and a full-width sheet on phones: about `min(720px, 92vw)` wide and at most about 80vh tall, scrolling inside. Escape, a click on the backdrop outside the dialog box, and its **Close** button all close it. Focus moves into it when it opens (its heading or Close) and returns to the trigger when it closes. Without JavaScript the Quick reference reads as an ordinary section at the end of `main`, and in print it is expanded in place with Close hidden. Two builds meet this: the recipe below, where the trigger is a link to a `<dialog>` that is itself the last child of `main`; and the reference page, where the trigger is a button shown only with JavaScript and script moves an `<aside class="pep-quickref" data-section-skip>` into a `<dialog>` while it is open. The container carries `data-section-skip`; the recipe's `data-pep-quickref` hook is optional. It holds two sections, always in this order: [A]
  - **Cheat sheet** (`data-pep-cheat-sheet`): one table with the same three columns on every page, **Command or syntax**, **What it does** and **Example**, one row per command or construct the topic teaches. It is syntax reference only and never the finished answer to a graded task; the answer-safety scan covers it like the rest of the page. Write an example that could itself be a task's answer as an assignment to a name the task does not use (`sizes = [len(w) for w in words]`, not a bare comprehension), so it reads as syntax and passes the answer-safety scan. At ≤480 px each row stacks (syntax, then what it does, then "Example: …"), with the header row visually hidden but kept in the table, so code is never broken mid-token.
  - **Sources** (`data-pep-sources`): the official sources and their review date, which replace the bottom-of-page "Sources and review date" disclosure.
  It replaces the bottom-of-page cheat sheet and sources blocks and stays out of required time (`data-section-skip`). [A]
- **Topic complete.** When the final required activity completes, its workspace ends with a completion panel instead of a Continue button: a `pep-callout` in success styling (success-soft surface, success rail, check icon plus words, never colour alone) headed **Topic complete**, one line on what the learner did ("You found, listed and moved between folders from the shell."), and **Next: take the topic quiz**, which points to the platform quiz that follows the page. The `data-pep-next` button stays in the DOM but is hidden on the completed final step. The topic bar text reads **Topic complete · N of N done** and every progress pill is filled. Completion is announced once through an `aria-live="polite"` region, and focus moves to the panel heading (`tabindex="-1"`). The panel uses the 200 ms reveal, or none under `prefers-reduced-motion`. Restart on the final activity removes the panel and restores Continue's authored state. The completion hooks (`data-pep-complete`, `data-pep-completed`, `data-pep-continue`) behave as before. [A]
- **Recap in the last activity.** The recap (`data-pep-recap`) closes the final activity's reading column, after its teaching, instead of sitting under the whole page. With JavaScript it is revealed when that activity is complete; in source it is not `hidden`, so it reads in full without JavaScript and prints in full. [A]

Wide frame (≥640 px):

```text
┌────────────────────────────────────────────────────────────────────────────────────────────┐
│ Topic (h1)                       ▰▰▰▰ ▰▰▰▰ ▱▱▱▱ ▱▱▱▱ ▱▱▱▱    [ⓘ Objectives ▾]  [Quick ref] │
│                                  5 activities · about 13 min                               │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

Narrow frame (<640 px):

```text
┌──────────────────────────────────┐
│ Topic (h1)                       │
│ ▰▰▰▰ ▰▰▰▰ ▱▱▱▱ ▱▱▱▱ ▱▱▱▱         │
│ 5 activities · about 13 min      │
│ [ⓘ Objectives ▾]  [Quick ref]    │
└──────────────────────────────────┘
```

```html
<header class="pep-topicbar">
  <h1>Topic name</h1>
  <div class="pep-topicbar__progress" data-pep-progress>
    <span>5 activities · about 13 min</span>
    <span class="pep-progress" aria-hidden="true"><span class="is-done"></span><span class="is-current"></span><span></span><span></span><span></span></span>
  </div>
  <div class="pep-topicbar__actions">
    <details class="pep-objectives" data-pep-objectives>
      <summary aria-controls="pep-objectives-body" aria-label="Topic objectives">Objectives</summary>
      <div id="pep-objectives-body"><ul><li>Explain the topic outcome.</li></ul></div>
    </details>
    <a class="pep-quickref-trigger pep-noprint" href="#pep-quickref" aria-haspopup="dialog" aria-label="Quick reference" data-pep-quickref-open>Quick ref</a>
  </div>
</header>
<!-- … activities … -->
<!-- Last child of main: -->
<dialog id="pep-quickref" class="pep-quickref" data-pep-quickref data-section-skip aria-labelledby="pep-quickref-title">
  <div class="pep-quickref__head">
    <h2 id="pep-quickref-title">Quick reference</h2>
    <button type="button" class="pep-btn" data-pep-quickref-close>Close</button>
  </div>
  <section data-pep-cheat-sheet aria-labelledby="pep-cheat-title">
    <h3 id="pep-cheat-title">Cheat sheet</h3>
    <div class="pep-table-wrap"><table class="pep-table">
      <caption>Commands from this topic</caption>
      <thead><tr><th scope="col">Command or syntax</th><th scope="col">What it does</th><th scope="col">Example</th></tr></thead>
      <tbody><tr><th scope="row"><code>pwd</code></th><td>Prints the folder you are in</td><td><code>pwd</code> → <code>/home/sam</code></td></tr></tbody>
    </table></div>
  </section>
  <section data-pep-sources aria-labelledby="pep-sources-title">
    <h3 id="pep-sources-title">Sources</h3>
    <ul><li><a href="https://example.org/docs">Official documentation, section name</a>, checked 2026-12-01</li></ul>
  </section>
</dialog>
```

```js
// Quick reference: open as a modal; Escape closes natively; backdrop click and Close close it; focus returns to the trigger.
const quickref = document.getElementById("pep-quickref");
const quickrefOpen = document.querySelector("[data-pep-quickref-open]");
quickrefOpen.addEventListener("click", (event) => { event.preventDefault(); quickref.showModal(); quickref.querySelector("[data-pep-quickref-close]").focus(); });
quickref.querySelector("[data-pep-quickref-close]").addEventListener("click", () => quickref.close());
quickref.addEventListener("click", (event) => {
  const box = quickref.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  if (event.target === quickref && outside) quickref.close();
});
quickref.addEventListener("close", () => quickrefOpen.focus());
```

```css
/* Activity name: the lesson-path row is visible; the heading is hidden only while JavaScript runs on screen. */
@media screen {
  .pep-js [data-pep-flow="context-first"] .pep-activity-heading {
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;
  }
}
/* Added after the topic-bar and progress recipes, for context-first pages. */
[data-pep-flow="context-first"] .pep-topicbar { flex-wrap: nowrap; }
[data-pep-flow="context-first"] .pep-topicbar h1 { flex: 1 1 auto; min-width: 0; }
[data-pep-flow="context-first"] .pep-topicbar__progress { display: flex; flex: 0 0 auto; flex-direction: column-reverse; align-items: stretch; gap: 4px; }
[data-pep-flow="context-first"] .pep-topicbar__progress .pep-progress { width: 100%; }
[data-pep-flow="context-first"] .pep-topicbar__actions { flex: 0 0 auto; }
@media (min-width: 640px) {
  [data-pep-flow="context-first"] .pep-objectives[open] > div { position: absolute; right: 0; left: auto; z-index: 2; width: 360px; }
}
@media (max-width: 639px) {
  [data-pep-flow="context-first"] .pep-topicbar { flex-wrap: wrap; }
  [data-pep-flow="context-first"] .pep-topicbar h1 { flex-basis: 100%; }
  [data-pep-flow="context-first"] .pep-topicbar__actions { flex: 1 1 100%; flex-wrap: wrap; } /* the two controls never overflow a 320 px bar */
}
/* Quick reference modal: centred dialog, scrolling inside, nearly full-screen on phones. */
.pep-quickref-trigger { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 12px; border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-sm); background: var(--pep-page); color: var(--pep-accent-text); font-weight: 600; text-decoration: none; }
.pep-quickref { box-sizing: border-box; width: min(720px, 92vw); max-height: 80vh; overflow: auto; padding: 0 24px 24px; border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-lg); background: var(--pep-card); color: var(--pep-text); }
.pep-quickref::backdrop { background: rgb(0 0 0 / 0.5); }
.pep-quickref__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 0 8px; }
.pep-quickref > section + section { margin-top: 16px; }
@media (max-width: 480px) { .pep-quickref { width: 100vw; max-width: 100vw; max-height: 100dvh; margin: auto 0 0; border-radius: var(--pep-radius-lg) var(--pep-radius-lg) 0 0; padding: 0 16px 16px; } }
/* Without JavaScript and in print, the dialog is an ordinary section at the end of the page. */
html:not(.pep-js) dialog.pep-quickref { display: block; position: static; width: auto; max-height: none; overflow: visible; margin: 24px 0 0; }
html:not(.pep-js) [data-pep-quickref-close] { display: none; }
@media print { dialog.pep-quickref { display: block; position: static; width: auto; max-height: none; overflow: visible; margin: 24px 0 0; border: 0; padding: 0; } [data-pep-quickref-close] { display: none; } }
```

Gate changes for the context-first flow (T08 and the QA harness):

- The marker is valid only on a guidance-contract path page, and `data-pep-activity-kind` is valid only under it.
- The first activity is a context activity, and the only kinds are `context` and `task`. A context activity owns exactly one visible non-empty `[data-pep-context]` and no task, checklist, hint, text field, select or button other than navigation and Restart. It may own one guess: one `[data-interaction]` fieldset with a non-empty `legend` and at least two radio options of one group, no input outside it, after the context in source order. In the T12/T13 surface audit, that legend is the visible label of the context step's workspace.
- `data-pep-next-mode` is valid only on the Continue button (`button[data-pep-next]`) of a context-first page, with the value `continue` or `check`.
- A task activity owns one visible checklist inside its task with at least one non-empty list item, and no other `ol` in the task outside hints. This replaces the labelled activity-check region and its placement rules on these pages; the **Your task** heading rule still applies.
- The harness accepts a completed context step whose Continue stays available: when it checks Restart on a prior settled activity it prefers one that is not a context step, and if only the context step qualifies it checks that Restart restores the authored guess, clears its attempts and feedback, keeps the step's completion and Continue, and changes no other activity.
- The harness checks the rendered context text and any guess, or the task checklist, for the current activity, and does not require an activity-check heading or surface on these pages. The harness refuses to navigate with a Continue button in check mode, so QA setup routes check the guess or leave it unpicked.
- No `a[data-pep-back-link]` on the page; the per-activity back-link rule does not apply. The harness goes back through the predecessor's lesson-path link, with and without JavaScript.
- The visually hidden activity heading needs no gate change: T08 and the harness require a labelled, focusable heading, not a visible one.
- The compact topic bar needs no gate change: the objectives disclosure stays inside `.pep-topicbar` with an accepted label, and the 320/390 px no-overflow checks still apply.
- The Topic complete panel needs no gate change: the harness never presses Continue on the final step, its setup ends on an incomplete activity, and T08 only needs `button[data-pep-next]` to exist.
- The Quick reference modal and the recap in the last activity need no gate change: `artifact.md` derivation (T18) finds the recap, cheat sheet and sources by their hooks wherever they sit, T08's answer-safety scan covers the whole page, and `data-section-skip` keeps the dialog out of required time.

## Colors

Each role is a CSS custom property; pages use the roles, never raw hex in component rules. [T]
Dark values are the Learner app's published tokens. Light values come from the source guide's own light styling where it shows a role, and from contrast-checked adaptations elsewhere.

### Primary

- **Accent fill** (`--pep-accent-fill`): primary button and selected-step backgrounds. Labels on it use **on-accent fill** (white, 6.72:1). [T] Hover/active deepens to **accent fill hover** (`#4C33BD`, the guide's link hover). [G]
- **Accent** (`--pep-accent`): non-text highlights such as progress fill, the selected-option border and the focus ring. Dark `#8B78FF` [T]; light uses the fill value, because `#8B78FF` falls under 3:1 on light cards. [A]
- **Accent text** (`--pep-accent-text`): violet text and icons such as links, chip labels and "Selected". Dark `#A595FF` (≥4.92:1 on every dark surface) is lighter than `#8B78FF` because `#8B78FF` measures only 4.27:1 on cards. [A]
- **Accent soft** (`--pep-accent-soft`): tint behind the selected step, the active chip and info callouts. [S] Exact value [A].

### Status

- **Success** (`--pep-success`), **Danger** (`--pep-danger`) and **Warning** (`--pep-warning`): dark `#22E58A` correct, `#FF6B6B` wrong, `#FFC24D` warning. [T] Light `#067647` and `#B54708` [A], with red `#B42318` from the guide's "Enforced" label. [G]
- Each has a `-soft` tint for the container behind it. Status text passes 4.5:1 on its own tint in both themes. [A]

### Neutral

- **Page** (`--pep-page`): `body` background, so the frame is seamless with the host. Dark `#1C1F26` [T], light white [G].
- **Card** (`--pep-card`): panels, question cards and callouts. Dark `#252A33` [T], light `#F6F7F9` (the guide's table header) [G].
- **Control** (`--pep-control`): chips, letter tiles, progress tracks and inputs. Dark `#2D333E` [T], light `#EEF0F3` [A].
- **Sunken** (`--pep-sunken`): code, terminal and editor wells. [A]
- **Line** (`--pep-line`): decorative dividers only (1.4:1). Dark `#333A48` [T], light `#E4E7EC` [G].
- **Line strong** (`--pep-line-strong`): any border that identifies a control or carries meaning, ≥3:1 on every surface. [A]
- **Text strong / Text / Text muted**: headings and option labels / body copy / metadata and captions. [T][G] All ≥4.5:1 on page, card and control in both themes.

**The One Voice Rule.** Violet is the only accent. Do not introduce a second brand hue, and never color content by Learner artifact kind (green reading, orange video, blue audio and so on); those badges belong to the host. [S][A]

**The Meaning-Only Rule.** Green, red and amber appear only for correct, wrong and warning states. They always come with an icon and a word, never color alone. [T][A]

## Typography

**Text font:** Figtree, falling back to `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. [T]
**Code font:** Source Code Pro, falling back to `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`. [T]

**The No-Font-File Rule.** Pages MUST NOT embed or load a font file (`@font-face`, data URI or network URL). The repository contract requires system font stacks. Naming Figtree first lets machines that have it installed match the Learner app exactly, while everyone else gets the system face at the same sizes. [A]

### Hierarchy

The only sizes are 12, 13, 14, 16, 20 and 28 px; nothing smaller than 12 px. [T] Line heights sit on the 4 px grid. [A]

| Role | Size / line | Weight | Use |
| --- | --- | --- | --- |
| Title | 28 / 36, −0.01em | 700 | A one-sentence lead claim opening a step, at most one per step. [T][G][S] |
| Heading | 20 / 28 | 700 | The topic-bar `h1`, step `h2`s in both regions, question stems. [T][S][R] |
| Subheading | 16 / 24 | 600 | `h3`, card titles, option labels that need weight. [A] |
| Body | 16 / 24 | 400 | Teaching text, option text. Max measure 68ch. [T][A] |
| Body small | 14 / 20 | 400 | Table cells, feedback detail, secondary UI. [T] |
| Label | 13 / 20 | 600 | Chips, topic-bar progress text, tab labels, legends. [T][A] |
| Caption | 12 / 16 | 400 | Figure captions, axis labels. Never for instructions. [T][G] |
| Code | 14 / 20 mono | 400 | Code blocks and terminal; inline code is 0.875em. [T][A] |

- Headings never go deeper than `h3`; use one `h1` per page. [T][A]
- Use sentence case, no trailing period on headings, and no emoji as headings or icons. [T]
- Numerals in progress, timers and tables SHOULD use `font-variant-numeric: tabular-nums`. [A]

## Layout

### Evolv embed boundaries

The page runs in a sandboxed frame inside the Learner topic page. [T]

- The host owns the artifact title, kind badge, duration, status, course navigation, topic list, assistant panel and completion. The page MUST NOT imitate any of them: no app bars, breadcrumbs, side rails, sprint carousels, avatar or role switchers, "AI" badges, or a "mark complete" control. [T][A]
- **Width.** The column can be as narrow as about 570 px on a laptop. Lay out with flex or grid that wraps; no fixed width over 560 px and no horizontal page scroll. [T] Pages MUST remain fully usable—not merely stacked—at 320, 390 and 768 CSS px, practical phone/tablet portrait and landscape sizes, and 200% zoom. Long titles, progress text, tabs and controls wrap without clipping. [A]
- **Height and scroll.** The host page scrolls, not the document. Pages MUST NOT use `position: fixed` or `sticky`, viewport-height page layouts (`100vh`, `100dvh`), or an inner scrolling region for the main flow, and MUST NOT take over window scroll. [T]
- **Size.** Inline HTML is capped at 512 KB by the platform, so keep embedded images and SVG lean. [T]
- **Seams.** The `body` background is `--pep-page`. Do not frame the whole page in an outer card, sheet, margin or drop shadow. [S][A]
- **Theme.** The frame cannot read the app's theme toggle. Follow `prefers-color-scheme`, and honor a `data-theme` override when the page offers its own toggle (see [Token reference](#token-reference)). [A]

### Grid, widths and spacing

- Spacing uses only 4, 8, 12, 16, 20, 24, 32 and 48 px. [T]
- **Page gutter:** 24 px, or 16 px at ≤480 px. [A]
- **Content max width:** 1200 px, centered. It only takes effect when the file is opened standalone on a wide screen, because inside Evolv the column is narrower. [A]
- **Reading measure:** teaching prose is capped at 68ch. [A]
- **Regions:** see [Page anatomy](#page-anatomy). Two regions sit side by side at ≥960 px viewport width (the frame's own width inside Evolv) and stack below that. [R][A]
- Every grid or flex child that holds text sets `min-width: 0`. [A]
- Option grids go to one column at ≤480 px. Topic-bar progress and steppers wrap rather than becoming horizontal scrollers; Restart activity remains a visible 44 px target. [A]
- At every width, source and visual order keep the complete instruction block immediately before its workspace. Problems and Output remain adjacent to that workspace, after Run/Reset, so reaching results does not discard context. [A]
- Mobile input layouts reserve no fixed viewport height. Text-entry controls are at least 16 px below 480 px and use `scroll-margin-block: 16px`; no fixed action bar can be covered by the virtual keyboard because fixed and sticky positioning are forbidden. [A]
- **Rhythm:** 8 px inside a group, 16 px between related blocks, 32 px between sections, and 48 px before the recap. [A]
- **Density:** one card per idea, and one workspace interaction visible per step. Data-management density (filters, bulk actions, many-column tables) does not belong in learner pages. [A]

### Print

Print always uses the light tokens; the recipe scopes dark values to `screen`. [A]
Cards, figures, tables, code blocks and optional disclosures avoid page breaks inside (`break-inside: avoid`). [G]
Every enrolled page prints non-empty activity and teaching content, activity-check headings/criteria, the Objectives label/body/list, each hint label/target/step, each optional label/cue/body/time or criteria, and an actually rendered representation for every static alternative. Timeline, Previous/Next and back-link controls disappear. The print helper opens closed disclosures for `beforeprint`, remembers every exact prior state, and restores that complete state array on `afterprint`; without JavaScript, learners can open native disclosures before printing. Buttons and toggles MAY be hidden with a `pep-noprint` class, and backgrounds drop to white except status tints. [A]

## Elevation & Depth

The system is flat. Depth comes from tone: page → card → control, each a step lighter in dark mode, with a 1 px line where two equal surfaces meet. [T][S]

**The No-Shadow Rule.** Learner surfaces carry no `box-shadow`. The shadow seen in the source is its print-preview sheet, not Learner UI, and is not carried over. [S][A] The focus ring is the only "raised" visual.

## Shapes

- **8 px** (`--pep-radius-sm`): buttons, inputs, letter tiles, code wells, small chips that are not pills. [T][S]
- **12 px** (`--pep-radius-md`): option rows, callouts, stepper items, table wrappers. [T][S]
- **16 px** (`--pep-radius-lg`): cards and panels. [T][S]
- **Pill** (`999px`): status and meta chips only. [S]
- Borders are 1 px. Selection, correctness and focus use 2 px. [T][A]
- Nested radii shrink inward: a 12 px row inside a 16 px card padded 16 px or more. [A]

## Components

Recipes assume the [token reference](#token-reference) is pasted first. Class names use a `pep-` prefix so they never collide with embedded `components/` fragments.

### Base, focus and motion

New or re-authored pages use `<main class="pep-main" data-pep-responsive>`. The stable marker enrolls that page in the current 320/390/768, touch and zoom QA matrix; add it only when the page actually meets this contract, never as a marker-only migration. Add `data-pep-guidance-contract` only when the page also adopts objectives, reversible navigation, activity checks, applicable hint hooks and any meaningful fit guidance below; the marker and complete `qa-paths.json` `guidance` object are mandatory together. Mark the complete instruction block with `data-pep-instructions` and its following interaction with `data-pep-workspace` so reading order is deterministic.

```css
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; max-width: 100%; overflow-x: clip; }
body {
  background: var(--pep-page);
  color: var(--pep-text);
  font: 400 16px/24px var(--pep-font-sans);
  -webkit-text-size-adjust: 100%;
}
h1, h2, h3 { color: var(--pep-text-strong); margin: 0; text-wrap: balance; }
h1, h2 { font-size: 20px; line-height: 28px; font-weight: 700; }
h3 { font-size: 16px; line-height: 24px; font-weight: 600; }
p, li { max-width: 68ch; overflow-wrap: anywhere; }
img, svg, video, canvas { max-width: 100%; height: auto; }
button, input, select, textarea, summary { font: inherit; }
a { color: var(--pep-accent-text); text-underline-offset: 3px; }
a:hover { text-decoration-thickness: 2px; }
code, kbd, samp { font-family: var(--pep-font-mono); font-size: 0.875em; }
:focus-visible { outline: 2px solid var(--pep-focus); outline-offset: 2px; }
::selection { background: var(--pep-accent-fill); color: var(--pep-on-accent-fill); }
.pep-lead { font-size: 28px; line-height: 36px; font-weight: 700; letter-spacing: -0.01em; color: var(--pep-text-strong); }
.pep-main { max-width: 1200px; margin: 0 auto; padding: 24px; min-width: 0; }
@media (max-width: 480px) {
  .pep-main { padding: 16px; }
  input, select, textarea { font-size: 16px; scroll-margin-block: 16px; }
}

/* Motion: state feedback only (color, border, opacity, small transforms). */
button, .pep-option, .pep-step { transition: background-color var(--pep-dur-1) var(--pep-ease), border-color var(--pep-dur-1) var(--pep-ease), color var(--pep-dur-1) var(--pep-ease); }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0s !important; animation-iteration-count: 1 !important; transition-duration: 0s !important; scroll-behavior: auto !important; }
}
```

- The focus ring is 2 px accent and always visible on keyboard focus. Never remove an outline without replacing it. [T]
- Every tap target is at least 44 × 44 px, with at least 8 px between adjacent targets. Nothing works only on hover. [T][A]
- **Motion** lasts 120 ms for color and border and 200 ms for reveal (opacity plus ≤8 px translate), eased with `cubic-bezier(0.2, 0, 0, 1)`. Do not animate layout properties, loop decoration, or use parallax. Under reduced motion the state change still happens, instantly. [A]

### Topic bar, objectives, regions and activity checks

```html
<header class="pep-topicbar">
  <h1>Topic name</h1>
  <span class="pep-topicbar__progress">Activity 2 of 4 · about 14 min</span>
  <details class="pep-objectives" data-pep-objectives>
    <summary aria-controls="pep-objectives-body">Objectives</summary>
    <div id="pep-objectives-body"><ul><li>Explain the topic outcome.</li></ul></div>
  </details>
  <button class="pep-btn" type="button" data-pep-reset>Restart activity</button>
</header>
```

```css
.pep-topicbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px;
  padding: 12px 16px; margin: 0 0 24px;
  border: 1px solid var(--pep-line); border-block-start: 4px solid var(--pep-accent);
  border-radius: var(--pep-radius-md); background: var(--pep-accent-soft);
}
.pep-topicbar h1 { flex: 1 1 240px; min-width: 0; }
.pep-topicbar__progress { flex: 1 1 220px; min-width: 0; color: var(--pep-text); font: 600 13px/20px var(--pep-font-sans); font-variant-numeric: tabular-nums; }
.pep-objectives { position: relative; break-inside: avoid; }
.pep-objectives > summary { display: flex; align-items: center; min-height: 44px; padding: 8px 12px; cursor: pointer; color: var(--pep-accent-text); font-weight: 600; }
.pep-objectives > div { width: min(360px, 100%); padding: 12px 16px; border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-md); background: var(--pep-card); }
.pep-regions { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; }
@media (min-width: 960px) { .pep-regions { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: start; } }
.pep-region { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.pep-region--workspace, [data-pep-workspace] {
  padding: 24px; border: 1px solid var(--pep-line-strong);
  border-radius: var(--pep-radius-lg); background: var(--pep-card);
}
.pep-activity-checks, [data-pep-activity-checks] {
  padding: 12px 16px; border: 1px solid var(--pep-accent); border-block-start-width: 4px;
  border-radius: var(--pep-radius-md); background: var(--pep-accent-soft);
}
@media (max-width: 480px) { .pep-region--workspace, [data-pep-workspace] { padding: 16px; } }
@media print { .pep-objectives > div { display: block !important; width: auto; } }
```

The topic/progress bar is the clearest brand-accent surface; the interactive workspace is one quiet elevated card, while reading and instructions remain on the page surface. Required checks use the accent tint and rail, but never success green before success exists. Native `<details>` is the required no-JavaScript fallback. If script adds hover for a fine pointer, focus and click/tap MUST still open it; Escape closes and returns focus to the summary, outside click closes, and `aria-controls` keeps the visible relationship. The print helper opens objectives before print and restores only what it opened. Restart remains a secondary 44 px button and clears only the current activity. [A]

### Where this fits

Use this pattern after the core explanation and before task instructions **only when the topic or activity presents a meaningful practitioner choice**. One topic-level decision is enough unless activities genuinely involve different choices. Omit the entire section when no useful decision exists; do not create boilerplate. Keep it separate from the optional anecdote. On `data-pep-anatomy="path"` pages the card is mandatory and carries two career rows; see **On the job (path anatomy)** below.

```html
<section data-pep-where-fits aria-labelledby="where-fits">
  <h2 id="where-fits">Where this fits</h2>
  <p data-pep-fit-decision><strong>Decision:</strong> Name the real choice a practitioner faces.</p>
  <p data-pep-fit-good><strong>Good fit:</strong> Name the bounded situation where this concept helps.</p>
  <p data-pep-fit-boundary><strong>Choose something else when:</strong> Name one important boundary.</p>
</section>
```

```css
[data-pep-where-fits] {
  padding: 12px 16px; border: 1px solid var(--pep-line); border-block-start: 4px solid var(--pep-accent);
  border-radius: var(--pep-radius-md); background: var(--pep-card);
}
```

The decision is authentic rather than rhetorical. The good fit describes actual scale and purpose. The boundary names a materially different tool or structure, not merely “when it is hard.” This section may use necessary domain terms, but contains no answer to the activity. It is a peer—not a descendant—of teaching, task, workspace, hints and optional content. Topic-level placement uses the nearest preceding topic teaching and following task/workspace; an activity-local instance belongs to that activity, follows its local/applicable teaching and precedes its own task. Structural QA checks direct ownership, order, non-empty fields and placement; independent education and technology-SME review judges whether the choice is meaningful, authentic and technically true. [A]

**On the job (path anatomy).** On `data-pep-anatomy="path"` pages the same section is headed **On the job**, so it reads as the practitioner judgment it is, and it stays open; never collapse it into a disclosure. It keeps its surface, accent top rail, hooks and placement. Inside, the decision sentence is the headline (16/24, 600, text-strong, with its "Decision:" label visually hidden), followed by four labelled rows in this order: **Use it when** (accent label, 2 px accent inline-start line), **→ Choose something else when**, **At work** and **In interviews** (each a text-strong label with a 2 px line-strong inline-start line). No row uses status green or red or check/cross glyphs; they are guidance, not verdicts. Phrase the decision as the real question a practitioner asks ("Comprehension or ordinary loop?"), and end the boundary by naming the alternative to use instead ("…write a named method instead"), so the card always answers what to reach for. The alternative is either already taught on this page or an earlier one, or explained in a clause where it is named ("…use a generator, which produces values one at a time"). [A]

The card is **mandatory on path pages**. The optional rule above ("omit the entire section when no useful decision exists") still governs pages without the marker, but every path page carries at least one On the job card, and every card on a path page carries all five rows. One card per page is the minimum; it sits in the reading column (`data-pep-instructions`) of the activity whose decision it states, after that activity's teaching and before its activity checks, and a further card is added only for an activity with a genuinely different decision (the distinct-owner rule above). The card may not sit inside teaching, so mark the teaching inside the reading column with its own `data-pep-teaching` element rather than putting `data-pep-teaching` on the `data-pep-instructions` wrapper. Frame the decision at the level a junior developer meets it on a team ("Do I need a join here, or is one table enough?"). When review still finds no authentic decision, the finding is escalated to the captain (`authoring/docs/workflow.md` §2.4) rather than resolved with boilerplate. The two career rows tie the concept and the activity to the job:

- **At work** (`data-pep-fit-work`): one sentence naming a concrete place this shows up in a developer's work on a team, such as a ticket, a code review, a failing build or a colleague's question. On context-first pages, frame it around the work itself ("when you open a project", "every time you…"), never around a claimed time such as "in your first week". Name this topic's situation; never write a generic "this is important".
- **In interviews** (`data-pep-fit-interview`): one sentence naming how an interviewer is likely to probe this, as a question or task the learner could be asked. Point to the activity when it practises exactly that probe.

Like the other rows, the career rows contain no activity answer: an interview probe names the question, never its solution. They use only terms already taught or explained in a clause. Never badge a career line as verified. Whether career lines need a recorded source at all, or may stand as practitioner advice, and whether an unsourced line is listed in the topic's `freshness.unverifiedItems`, is pending a captain decision; until then the topic's optional `career.sourceIds` may name sources but is not required. When a topic records its optional `career` object (`atWork`, `interviewProbe`) in `topic.json`, it mirrors the page's first On the job card. The card's order runs from the decision to its use: the first three rows answer what to reach for, and the two career rows then place that choice at work and in an interview. [A]

```html
<section data-pep-where-fits aria-labelledby="on-the-job-3">
  <h2 id="on-the-job-3">On the job</h2>
  <p data-pep-fit-decision><strong>Decision:</strong> Comprehension or ordinary loop?</p>
  <p data-pep-fit-good><strong>Use it when:</strong> You build one new list from a list you already have.</p>
  <p data-pep-fit-boundary><strong>→ Choose something else when:</strong> Each item needs several steps or error handling; write an ordinary loop instead.</p>
  <p data-pep-fit-work><strong>At work:</strong> Code reviewers often comment on how a pull request builds new lists from existing data.</p>
  <p data-pep-fit-interview><strong>In interviews:</strong> You may be asked to compare two ways of building a list and say which one you would keep.</p>
</section>
```

```css
[data-pep-anatomy="path"] [data-pep-where-fits] > h2 { margin: 0 0 4px; font: 700 16px/24px var(--pep-font-sans); color: var(--pep-accent-text); }
[data-pep-anatomy="path"] [data-pep-fit-decision] { margin: 0 0 12px; font: 600 16px/24px var(--pep-font-sans); color: var(--pep-text-strong); }
[data-pep-anatomy="path"] [data-pep-fit-decision] > strong { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
[data-pep-anatomy="path"] [data-pep-fit-good], [data-pep-anatomy="path"] [data-pep-fit-boundary],
[data-pep-anatomy="path"] [data-pep-fit-work], [data-pep-anatomy="path"] [data-pep-fit-interview] { margin: 0; padding: 8px 0 8px 12px; border-top: 1px solid var(--pep-line); border-inline-start: 2px solid var(--pep-accent); }
[data-pep-anatomy="path"] [data-pep-fit-boundary], [data-pep-anatomy="path"] [data-pep-fit-work],
[data-pep-anatomy="path"] [data-pep-fit-interview] { border-inline-start-color: var(--pep-line-strong); }
[data-pep-anatomy="path"] [data-pep-fit-good] > strong, [data-pep-anatomy="path"] [data-pep-fit-boundary] > strong,
[data-pep-anatomy="path"] [data-pep-fit-work] > strong, [data-pep-anatomy="path"] [data-pep-fit-interview] > strong { display: block; font: 600 13px/20px var(--pep-font-sans); color: var(--pep-text-strong); }
[data-pep-anatomy="path"] [data-pep-fit-good] > strong { color: var(--pep-accent-text); }
```

Each row's label is its first child, a `<strong>` ending in a colon so screen readers pause before the row's text; the row's own text follows it. The gate ignores that leading label when it checks that a row is non-empty. [A]

### Progressive optional hints

Put a native disclosure inside each `data-pep-task data-pep-may-stall` task; this canonical containment implements “beside the task” visually and gives QA one unambiguous local owner. Hints are optional guidance, not delayed error feedback. Multi-hint sequences are nested so a later hint does not exist in the rendered or keyboard path until its predecessor opens.

```html
<details class="pep-hint" data-pep-hint data-pep-hint-for="task-3"
         data-pep-hint-order="1" data-section-skip>
  <summary><span>Need a hint?</span><span>Hint 1 of 2 for Activity 3</span></summary>
  <div class="pep-hint__body">
    <p data-pep-hint-target><strong>Where to act:</strong> In the first placeholder in the editor.</p>
    <p data-pep-hint-step><strong>Next step:</strong> Identify the value collected on each matching pass.</p>
    <details class="pep-hint" data-pep-hint data-pep-hint-for="task-3"
             data-pep-hint-order="2" data-section-skip>
      <summary><span>Another hint</span><span>Another hint, 2 of 2 for Activity 3</span></summary>
      <div class="pep-hint__body">
        <p data-pep-hint-target><strong>Where to act:</strong> In the source part of that placeholder.</p>
        <p data-pep-hint-step><strong>Next step:</strong> Identify which collection supplies each candidate value.</p>
      </div>
    </details>
  </div>
</details>
```

```css
.pep-hint, details[data-pep-hint] {
  min-width: 0; padding: 0 12px; border: 1px solid var(--pep-line);
  border-block-start: 4px solid var(--pep-accent); border-radius: var(--pep-radius-md);
  background: var(--pep-accent-soft); break-inside: avoid;
}
.pep-hint > summary { min-height: 44px; color: var(--pep-text-strong); font-weight: 600; cursor: pointer; }
.pep-hint > summary::marker { color: var(--pep-accent-text); }
.pep-hint .pep-hint {
  margin-inline-start: 12px; padding: 0; border: 0; border-block-start: 1px solid var(--pep-line);
  border-radius: 0; background: transparent;
}
```

Use one hint when one reasoning step is enough. Every task has a unique non-empty `id`, and every contained hint's `data-pep-hint-for` resolves to that exact task in the same activity. Multiple hints use `1..N` in source order and nest each later disclosure inside its predecessor. Visible and browser-computed summary names begin with **Need a hint?** / **Another hint**, include activity and ordinal, and remain unique even with ARIA naming attributes. Closing an ancestor makes later hints unavailable without deleting them. Each hint owns exactly one non-empty target and step; normalized clues cannot duplicate. A hint never supplies the final answer, finished expression, reference implementation, private test or exact required output. It carries no objective, interaction, progress, grade or completion hook, is excluded from required time with `data-section-skip`, and remains keyboard/touch/screen-reader operable without JavaScript. Machine checks establish structure, sequence, naming and high-confidence answer safety; independent education and SME review decides whether each clue genuinely adds reasoning help and remains semantically answer-safe. [A]

### Optional Anecdote and Challenge disclosures

These are optional authoring patterns, not required page furniture. Use at most one of each, omit them when they add no value, and keep the required explanation and practice complete when they stay closed. Their stable hooks are contract-owned; do not rename or reuse them for required content.

```html
<!-- Place after the complete core explanation. -->
<details class="pep-optional pep-optional--anecdote"
         data-pep-optional="anecdote" data-section-skip>
  <summary>
    <span>Another way to think about it</span>
    <span class="pep-optional__cue">Optional example</span>
  </summary>
  <div class="pep-optional__body">
    <p data-pep-anecdote-story>Imagine a labeled shelf in a busy stockroom: the label stays while different parcels come and go.</p>
    <p data-pep-anecdote-map>A variable likewise keeps its name while the value it holds can change.</p>
  </div>
</details>

<!-- Place after required practice and feedback; it never gates Continue. -->
<details class="pep-optional pep-optional--challenge"
         data-pep-optional="challenge" data-section-skip>
  <summary>Challenge (optional)</summary>
  <div class="pep-optional__body">
    <p data-pep-optional-time><strong>Optional time:</strong> about 3 minutes</p>
    <p data-pep-success-criteria><strong>Success criteria:</strong> Change the starter so it prints both already-taught values.</p>
    <!-- A resettable starter may follow; never embed an answer or hidden solution. -->
  </div>
</details>
```

```css
.pep-optional {
  min-width: 0; padding: 0 12px; border: 1px solid var(--pep-line);
  border-block-start: 4px solid var(--pep-line-strong); border-radius: var(--pep-radius-md);
  background: var(--pep-card); break-inside: avoid;
}
.pep-optional--challenge {
  border-color: var(--pep-line-strong); background: var(--pep-control);
}
.pep-optional > summary {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 4px 12px; min-height: 44px; padding: 8px 0; cursor: pointer;
  color: var(--pep-text-strong); font-weight: 600;
}
.pep-optional > summary::marker { color: var(--pep-accent-text); }
.pep-optional__cue, [data-pep-optional-time] {
  color: var(--pep-text-muted); font: 600 13px/20px var(--pep-font-sans);
}
.pep-optional__body { padding: 4px 0 16px; }
.pep-optional__body > :first-child { margin-top: 0; }
.pep-optional__body > :last-child { margin-bottom: 0; }
@media forced-colors {
  .pep-topicbar, [data-pep-where-fits], details[data-pep-hint], [data-pep-activity-checks], .pep-optional { border-color: CanvasText; }
  .pep-topicbar, [data-pep-where-fits], details[data-pep-hint], [data-pep-activity-checks] { border-block-start-color: Highlight; }
}
@media print {
  .pep-topicbar, .pep-region--workspace, [data-pep-workspace], [data-pep-where-fits], details[data-pep-hint], [data-pep-activity-checks], .pep-optional {
    print-color-adjust: exact; -webkit-print-color-adjust: exact;
  }
  .pep-optional > summary { list-style: none; }
  .pep-optional > summary::-webkit-details-marker { display: none; }
}
```

These role treatments are stable, not author-selected decoration: the same section type uses the same tokens everywhere. Required fit/check content remains primary; anecdote, help and challenge remain visibly secondary. Green, amber and red are reserved for actual success, warning and error states. Every region keeps its literal label, border/rail and consistent placement so forced-colors users and people with common color-vision deficiencies receive the same hierarchy. Do not create per-activity hues, a rainbow card grid, neon outlines or an accent on every paragraph. [A]

```html
<script>
  (() => {
    let printOpened = [];
    addEventListener('beforeprint', () => {
      printOpened = [...document.querySelectorAll(
        'details[data-pep-optional]:not([open]), details[data-pep-objectives]:not([open]), details[data-pep-hint]:not([open])'
      )];
      printOpened.forEach(details => { details.open = true; });
    });
    addEventListener('afterprint', () => {
      printOpened.forEach(details => { details.open = false; });
      printOpened = [];
    });
  })();
</script>
```

Both disclosures are closed in authored HTML (no `open` attribute). Native `<summary>` supplies keyboard, touch and screen-reader behavior; scripts do not replace it or move focus after toggling. The print helper changes disclosure state only for printing and restores the authored state.

An anecdote contains exactly one non-empty `data-pep-anecdote-story`: a concrete everyday story, analogy or plain-language mental model. It is code-free and contains no syntax, pseudocode, API name, terminal command, exact program output, or second copy of the ordinary technical explanation. It needs no magic cue such as “imagine”; ordinary words such as “terminal” and “prints,” generic call-shaped prose and ordinary parentheticals are not code by themselves. One optional non-empty `data-pep-anecdote-map` sentence (at most 25 words) may connect the story back to the concept in plain language. Parsed QA applies one-pass canonical UTF-8 base64, percent and hex-byte decoding, then rejects high-confidence syntax, dotted API calls, explicit `sorted(...)` / `open(...)` forms, common executable command forms and exact exception/output text. Independent education and SME review—not a broad keyword heuristic—judges concreteness, usefulness, disguised technical restatement and truth. Core teaching remains complete while it is closed. A challenge extends only taught objectives and labels time as additional. Optional descendants carry no `data-interaction`, `data-confidence`, objectives, required progress or completion hook. Opening, attempting, resetting or printing them cannot change required progress, completion, grade, Continue or `pep:budget-minutes`. [A]

### Cards and callouts

```css
.pep-card { background: var(--pep-card); border: 1px solid var(--pep-line); border-radius: var(--pep-radius-lg); padding: 24px; min-width: 0; }
@media (max-width: 480px) { .pep-card { padding: 16px; } }
.pep-callout {
  display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 12px; align-items: start;
  padding: 12px 16px; border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-md);
  background: var(--pep-card); color: var(--pep-text);
}
.pep-callout > svg { width: 20px; height: 20px; margin-top: 2px; }
.pep-callout strong { color: var(--pep-text-strong); }
.pep-callout p { margin: 0; }
.pep-callout--info    { background: var(--pep-accent-soft);  border-color: var(--pep-accent);  } .pep-callout--info    > svg { color: var(--pep-accent-text); }
.pep-callout--success { background: var(--pep-success-soft); border-color: var(--pep-success); } .pep-callout--success > svg { color: var(--pep-success); }
.pep-callout--warning { background: var(--pep-warning-soft); border-color: var(--pep-warning); } .pep-callout--warning > svg { color: var(--pep-warning); }
.pep-callout--danger  { background: var(--pep-danger-soft);  border-color: var(--pep-danger);  } .pep-callout--danger  > svg { color: var(--pep-danger); }
```

- A callout starts with a bold word ("Note", "Watch out", "Correct") so its meaning survives without color. [A]
- At most one callout per teach step. Never put a card inside a card; use a line or spacing instead. [A]

### Buttons

```css
.pep-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 10px 20px; border-radius: var(--pep-radius-sm);
  font: 600 16px/24px var(--pep-font-sans); cursor: pointer;
  border: 1px solid var(--pep-line-strong); background: var(--pep-control); color: var(--pep-text-strong);
}
.pep-btn--primary { background: var(--pep-accent-fill); border-color: var(--pep-accent-fill); color: var(--pep-on-accent-fill); }
.pep-btn--primary:hover { background: var(--pep-accent-fill-hover); border-color: var(--pep-accent-fill-hover); }
.pep-btn--ghost { background: transparent; border-color: transparent; color: var(--pep-accent-text); }
.pep-btn:disabled, .pep-btn[aria-disabled="true"] { cursor: not-allowed; background: var(--pep-control); border-color: var(--pep-line); color: var(--pep-text-muted); }
```

Use one primary button per step ("Check", "Next step"), with secondary actions beside it. Never disable a button just to hide it; disabled text stays at text-muted contrast. [T][S][A]

### Assessment: options and feedback

The Learner quiz shows a card holding "Question 1 of 3", a type chip and a segmented progress bar, then a 20 px question and full-width option rows that each have a lettered tile. [S] PEP checks reuse that shape.

```css
.pep-options { display: grid; gap: 8px; margin: 16px 0 0; padding: 0; border: 0; min-width: 0; }
.pep-option {
  display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; align-items: center;
  min-height: 48px; padding: 10px 16px; border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-md);
  background: var(--pep-page); color: var(--pep-text-strong); cursor: pointer;
}
.pep-option__key { display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--pep-radius-sm); background: var(--pep-control); font: 600 13px/1 var(--pep-font-sans); color: var(--pep-text); }
.pep-option:hover { border-color: var(--pep-accent); }
.pep-option:has(input:checked), .pep-option[aria-pressed="true"] { border: 2px solid var(--pep-accent); background: var(--pep-accent-soft); padding: 9px 15px; }
.pep-option.is-correct { border: 2px solid var(--pep-success); background: var(--pep-success-soft); padding: 9px 15px; }
.pep-option.is-wrong   { border: 2px dashed var(--pep-danger); background: var(--pep-danger-soft); padding: 9px 15px; }
.pep-option.is-correct .pep-option__key { background: var(--pep-success); color: var(--pep-page); }
.pep-option.is-wrong   .pep-option__key { background: var(--pep-danger);  color: var(--pep-page); }
.pep-option input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.pep-option:has(input:focus-visible) { outline: 2px solid var(--pep-focus); outline-offset: 2px; }
.pep-explain { grid-column: 2; margin: 4px 0 0; font: 400 14px/20px var(--pep-font-sans); color: var(--pep-text); }
.pep-verdict { display: flex; align-items: center; gap: 8px; font-weight: 700; }
.pep-verdict--correct { color: var(--pep-success); } .pep-verdict--wrong { color: var(--pep-danger); } .pep-verdict--revealed { color: var(--pep-warning); }
.pep-verdict--near { color: var(--pep-warning); }
```

- The correct state uses a solid border, a check icon and "Correct answer". The chosen wrong answer uses a dashed border, a cross icon and "Your answer". Locked options stay at full text contrast, never faded below 4.5:1. [T][A]
- **Colour follows the result, never the option.** Answer controls stay neutral until the learner commits, even when their labels carry meaning ("Compiles" / "Does not compile", "Yes" / "No", "Same" / "Changed"). Pre-colouring options green or red breaks the Meaning-Only Rule, pulls learners toward the green option and leaves a colour-only cue. After a pick: the chosen wrong control takes the dashed danger style with a cross and words ("✗ not this one") until the scenario changes; a right pick shows the success verdict in the feedback and marks the scenario where it lands. Never leave a success state on a control that the next scenario reuses. [A]
- **Guess.** A guess before teaching is the question and its option rows, with the activity's Continue button standing in as Check ([Context-first flow](#context-first-flow-data-pep-flowcontext-first)). Its feedback still marks the answer and explains each option. [A]
- **No confidence step.** A check goes straight from the pick to feedback and never asks how sure the learner is. Pages authored before 2026-12-01 keep their existing confidence row until they are next re-authored (`authoring/docs/html-artifact-contract.md` §4, transition). [A]
- Feedback sits directly under the options in a `pep-callout`. Once the answer settles (correct, or revealed after the retry), the verdict word comes first, then the correct answer, then why each other option is wrong. A correct pick gets the same explanation of the other options, so a lucky guess still sees the reasoning. [A]
- **Near-miss verdict.** An answer that is right in substance but differs in one named detail (`authoring/docs/practice-feedback-policy.md`) opens with "Almost" in `pep-verdict--near`: warning tone, no cross glyph, never the danger red or the dashed wrong-answer style, because the learner's work is not wrong. A specific nudge follows at once, naming the detail and the line to change without writing the finished answer. [A]
- The correct option's position is planned, never authored first: page-build sources use `authoring/tools/html/answer-order.mjs` and topic GIFT banks use `authoring/tools/gift/answer-order.mjs`. Keep option lengths comparable, so the longest option is not a cue to the answer.

### Progress, stepper, timelines and process maps

```css
.pep-progress { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; }
.pep-progress > span { height: 6px; border-radius: var(--pep-radius-pill); background: var(--pep-control); }
.pep-progress > span.is-done, .pep-progress > span.is-current { background: var(--pep-accent); }

.pep-steps { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.pep-step { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 6px 12px 6px 6px; border: 1px solid transparent; border-radius: var(--pep-radius-md); color: var(--pep-text-muted); font-weight: 600; }
.pep-step__n { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--pep-control); color: var(--pep-text); font-size: 13px; }
.pep-step[aria-current="step"] { background: var(--pep-accent-soft); border-color: var(--pep-accent); color: var(--pep-text-strong); }
.pep-step[aria-current="step"] .pep-step__n { background: var(--pep-accent-fill); color: var(--pep-on-accent-fill); }

.pep-timeline { list-style: none; margin: 0; padding: 0; }
.pep-timeline > li { position: relative; display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; padding-bottom: 16px; }
.pep-timeline > li::before { content: ""; position: absolute; left: 13px; top: 28px; bottom: 0; width: 2px; background: var(--pep-line-strong); }
.pep-timeline > li:last-child::before { display: none; }
```

- **Stepper.** Numbered pills with the current step tinted, as in the Learner reference interactive. [S] On narrow widths it wraps; it never scrolls sideways. [A]
- **Progress.** Segmented, one segment per step, with a text equivalent ("Step 2 of 5") always present. [S][A]
- **Timelines and process maps.** Activity steps are anchors. Completed and current anchors are operable; future anchors use `aria-disabled="true"`, are guarded in script, and are not unlocked by URL fragments. A horizontal map MAY be used only when it fits 560 px with labels at 13 px or larger. [A]

Use ordinary anchored sections first, then enhance them. The live page owns richer state than this compact navigation recipe; `renderActivity` must never recreate controls or overwrite values.

```html
<nav aria-label="Activities"><ol class="pep-steps">
  <li><a class="pep-step" href="#activity-1" data-pep-activity-link>Activity 1</a></li>
  <li><a class="pep-step" href="#activity-2" data-pep-activity-link aria-disabled="true">Activity 2</a></li>
</ol></nav>
<section id="activity-1" data-pep-activity>…</section>
<section id="activity-2" data-pep-activity>… <a href="#activity-1" data-pep-back-link>Back to activity 1</a></section>
<div class="pep-activity-actions" role="group" aria-label="Activity navigation">
  <button class="pep-btn" type="button" data-pep-previous>Previous activity</button>
  <button class="pep-btn pep-btn--primary" type="button" data-pep-next>Next activity</button>
</div>
```

```css
.pep-activity-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.pep-activity-actions .pep-btn { flex: 1 1 180px; }
@media (min-width: 481px) { .pep-activity-actions .pep-btn { flex: 0 1 auto; } }
@media print { .pep-activity-actions, nav[aria-label="Activities"] { display: none; } [data-pep-activity] { display: block !important; } }
```

```js
const state = { currentActivity: 1, unlockedThrough: 1, completed: new Set() };
function go(number, mode = 'push', moveFocus = true) {
  if (number < 1 || number > state.unlockedThrough) return;
  state.currentActivity = number; // Do not rebuild controls: their values remain in the DOM.
  document.querySelectorAll('[data-pep-activity]').forEach((section, index) => {
    section.hidden = index + 1 !== number;
  });
  document.querySelectorAll('[data-pep-activity-link]').forEach((link, index) => {
    const n = index + 1;
    if (n === number) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
    if (n > state.unlockedThrough) link.setAttribute('aria-disabled', 'true');
    else link.removeAttribute('aria-disabled');
  });
  history[mode === 'replace' ? 'replaceState' : 'pushState']({ activity: number }, '', `#activity-${number}`);
  if (moveFocus) document.querySelector(`#activity-${number} h2`)?.focus();
}
addEventListener('popstate', () => go(Number(location.hash.match(/activity-(\d+)/)?.[1]), 'replace', false));
```

A production page also binds Previous/Next and ordinary back links, guards timeline clicks, sets disabled states and reflects the stable state hooks above. Completion advances `unlockedThrough`; revisiting does not. Locked activation and every future fragment change neither current activity nor frontier; a disallowed fragment normalizes to the canonical allowed fragment. Back/Forward restores an unlocked activity without changing activity state. Author QA arrays establish meaningful inputs in at least two activities, a prior honestly settled/completed activity with one credit, and a later unlocked, attempted but incomplete current activity; they never choose the assertions. The harness preserves pre-setup authored controls and required time, then verifies the author-established setup state before it owns navigation and Restart. It requires the current task and directly owned check heading/criteria to stay visibly rendered at initial load, after setup and at every harness destination, rejecting structural hiding, ordinary zero opacity and computed `filter: opacity(0)` (including percentage or combined-filter serialization). This is bounded full-element-transparency coverage, not pixel, contrast, clipping, blending or arbitrary-paint proof. It then activates navigation and current-only Restart across top-level and sandbox pointer, keyboard and 320/390 touch; the sandbox child viewport is asserted as the exact configured desktop or phone dimensions. Type-aware divergence changes eligible text/editor, checkbox, radio-group and select controls only to prove authored restoration and is never submitted. The harness does not force fresh completion or reactivate a settled disabled control; the direct authored Restart route proves bounded re-completion. Hint and optional checks use the wrong-twice route and harness-owned timeline navigation to reach every unlocked owner, including later activities. Because state lives entirely in the standalone page and guarded storage is optional, navigation works offline and in the sandbox. [A]

### Figures, diagrams, charts and tables

Diagrams are inline SVG, never raster screenshots of diagrams. They scale to the column (`width: 100%; height: auto`) and color everything through tokens so both themes work. SVG text scales with the drawing, so labels MUST still render at 12 px or more at the narrowest required viewport of 320 px (288 px content width with the phone gutter). A 360-unit-wide `viewBox` with 16-unit labels meets that; a wider diagram stacks vertically below 480 px or uses HTML labels:

```html
<figure class="pep-figure">
  <svg viewBox="0 0 360 120" role="img" aria-labelledby="fig1-t">
    <title id="fig1-t">Key to bucket: hash, then index</title>
    <rect class="node" x="8" y="36" width="140" height="48" rx="8"/>
    <text class="label" x="78" y="66" text-anchor="middle">key</text>
    <path class="edge" d="M148 60 H212"/>
    <rect class="node is-focus" x="212" y="36" width="140" height="48" rx="8"/>
    <text class="label" x="282" y="66" text-anchor="middle">hashCode()</text>
  </svg>
  <figcaption>Each key maps to exactly one bucket index.</figcaption>
</figure>
```

```css
.pep-figure { margin: 16px 0; }
.pep-figure svg { display: block; width: 100%; height: auto; }
.pep-figure .node { fill: var(--pep-card); stroke: var(--pep-line-strong); stroke-width: 1.5; }
.pep-figure .node.is-focus { fill: var(--pep-accent-soft); stroke: var(--pep-accent); stroke-width: 2; }
.pep-figure .edge { fill: none; stroke: var(--pep-line-strong); stroke-width: 2; }
.pep-figure .label { fill: var(--pep-text-strong); font: 600 16px var(--pep-font-sans); }
.pep-figure figcaption { margin-top: 8px; font: 400 12px/16px var(--pep-font-sans); color: var(--pep-text-muted); }

.pep-table-wrap { border: 1px solid var(--pep-line); border-radius: var(--pep-radius-md); overflow: hidden; }
.pep-table { width: 100%; border-collapse: collapse; font: 400 14px/20px var(--pep-font-sans); }
.pep-table th { text-align: left; font-weight: 600; color: var(--pep-text-strong); background: var(--pep-card); border-bottom: 1px solid var(--pep-line-strong); padding: 8px 12px; }
.pep-table td { padding: 8px 12px; border-bottom: 1px solid var(--pep-line); vertical-align: top; overflow-wrap: anywhere; }
.pep-table tr:last-child td { border-bottom: 0; }
.pep-table td:first-child { font-weight: 600; color: var(--pep-text-strong); }
```

- **Tables.** Five columns or fewer. [T] The header row and the bold first column follow the guide's table style. [G] At ≤480 px a table either still fits or stacks rows into labeled blocks; it never forces page-level horizontal scroll. [A]
- **Data tables** (sample data in the reading column, result grids in the workspace). Header cells never break mid-word (`th { white-space: nowrap; }`). A table wider than its column, which is any data table of four or more columns on a phone, scrolls sideways inside its own focusable, labelled region: `<div class="pep-table-wrap" role="region" tabindex="0" aria-labelledby="<caption id>">`. The region shows a visible focus ring and is the only part that scrolls; the page never does. [A]
- **Decorative and meaningful borders.** A border that only groups content is decorative and may use `--pep-line`, even though that is below 3:1. Examples are the table wrap, the recap's top rule, and a button's resting border when its label and the focus ring carry its state. A border that is the only cue for a control's boundary or a state must reach 3:1: use `--pep-line-strong`, `--pep-accent` or `--pep-focus`. The language review renders found the decorative ones below 3:1 on main and on the reference page (1.24:1 light, 1.44:1 dark; a focused Run border 1.98:1 in dark). They are recorded as decorative rather than restyled, because focus and state already have their own 3:1 cues. The frames of interactive surfaces, such as the editor, the practice terminal and a live preview, are control boundaries, so they use `--pep-line-strong`. The language renders also found the comparison-table cell rules, the On the job row rules and the dark `.primary:hover` border below 3:1. These stay decorative: the table text and headers, the card's labels and the button's fill carry the meaning. [A]
- **Charts.** Highlight the one series that carries the lesson in accent, and draw the rest in text-muted or line-strong. Label values and series directly, keep gridlines in line color, and never rely on hue alone. No 3D, no gradients, no decorative charts. The data is also stated in text or in a table. [A]
- **Imagery.** Raster images are a last resort. When used they are embedded, count toward the 512 KB cap, carry alt text, and sit on a transparent or dark background. White-boxed screenshots glare in the dark theme. [T]
- **Icons.** Use inline SVG line icons, 16 or 20 px, `stroke: currentColor`, 1.5 to 2 px stroke, and `aria-hidden="true"` when the adjacent text already names them. No icon fonts and no emoji as icons. [S][T][A]

### Code and terminal surfaces

```css
.pep-code {
  margin: 0; padding: 12px 16px; background: var(--pep-sunken); color: var(--pep-text-strong);
  border: 1px solid var(--pep-line); border-radius: var(--pep-radius-sm);
  font: 400 14px/20px var(--pep-font-mono); white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2;
}
.pep-code .tok-key { color: var(--pep-accent-text); }
.pep-code .tok-str { color: var(--pep-success); }
.pep-code .tok-com { color: var(--pep-text-muted); }
.pep-code mark { background: var(--pep-accent-soft); color: inherit; border-radius: var(--pep-radius-sm); }
:not(pre) > code { padding: 1px 6px; border-radius: var(--pep-radius-sm); background: var(--pep-control); color: var(--pep-text-strong); }
.pep-terminal { padding: 12px 16px; background: var(--pep-sunken); color: var(--pep-text-strong); border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-sm); font: 400 14px/20px var(--pep-font-mono); overflow-wrap: anywhere; }
.pep-terminal:focus-within { border-color: var(--pep-focus); box-shadow: 0 0 0 1px var(--pep-focus); }
.pep-terminal .prompt { color: var(--pep-accent-text); font-weight: 600; }
.pep-terminal .err { color: var(--pep-danger); }
```

- Code blocks are under 30 lines, and under 15 in a question. Wrap long lines rather than scroll sideways. [T][A]
- Syntax color is limited to three roles (keyword, string, comment). Never use green or red for anything that could read as a verdict, except `tok-str`, which never sits next to a correctness badge. [A]
- **Code in the reading column wraps with a hanging indent.** A worked example in the reading column never scrolls sideways. Each source line is its own block, and when it wraps, the continuation hangs at that line's own indent plus 2 columns, so it never starts at column 0 and reads like a new line or key. This matters most in YAML, Python and Dockerfile examples. [A]
- **Tabular terminal output** (`docker compose ps`, `volume ls`, aligned tables) keeps its columns (`white-space: pre`) and scrolls sideways inside the log's bounded box; other log lines still wrap. [A]
- An unsupported command shows a warning callout ("Not available in this practice terminal"), not danger red; the learner did nothing wrong. [A]
- **Code font in prose.** Inside a sentence, wrap every command, flag, file name, path, identifier and piece of literal output in `<code>` (`git status`, `--force`, `pom.xml`, `src/main/java`, `userId`, `Already up to date.`), and every key or key combination the learner presses in `<kbd>` (<kbd>Ctrl</kbd>+<kbd>C</kbd>). The base `code, kbd, samp` rule and `:not(pre) > code` above style them. This holds in teaching, tasks, options, feedback, hints and the On the job card. [A]
- **File and folder trees.** Show a folder or file structure with tree glyphs in a monospace block, never indentation alone. The glyphs are decorative and hidden from assistive technology; a nested list carries the same structure for screen readers. [A]

```html
<figure class="pep-tree">
  <pre class="pep-code" aria-hidden="true">shop-api/
├── pom.xml
└── src/
    └── main/
        └── java/
            └── App.java</pre>
  <ul class="pep-tree__list">
    <li>shop-api (folder)
      <ul><li>pom.xml</li>
        <li>src (folder)<ul><li>main (folder)<ul><li>java (folder)<ul><li>App.java</li></ul></li></ul></li></ul></li>
      </ul>
    </li>
  </ul>
</figure>
```

```css
.pep-tree__list { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
```

Keep the `<pre>` and the list in step: same names, same nesting, folders marked in words. A CSS-drawn tree over one visible nested list (borders or `::before` glyphs on the `li`) is an equivalent alternative, as long as the drawn glyphs are not read aloud. Keep the tree under the code-block line limits above. [A]

### Python comprehension activity correction recipe

For Python Slicing and Comprehensions Activity 3, keep the bounded editor but replace the vague “type the loop as comprehensions” prompt with the following downstream contract. This is a correction recipe, not learner-byte content for this change.

- Put a concise **Your task** block immediately adjacent to `comprehensions.py`, before the editor in source and visual order.
- Name two edits in order: (1) replace the `result` placeholder with a **list comprehension** equivalent to the shown loop; (2) replace the `doubled` placeholder with a **set or dict comprehension** that doubles only prices over 10. Say explicitly that each `___` stands for one whole comprehension, not one number or keyword.
- Explain the shown loop before asking for the rewrite: it visits `prices`, keeps values over 10, doubles each kept value, and produces `[24, 24, 60]`; the repeated 24 is retained because the loop builds a list. This observable loop result is context, not a client-visible finished comprehension.
- Keep **Problems**, **Output**, Run, Reset code and the bounded editor visible. Problems identifies an unsupported shape or a location to fix; Output compares the learner's resulting values with the shown loop behavior. Never embed a complete expression, answer key, hidden solution, reference implementation or private test in HTML, JavaScript, static alternatives or hint copy.
- Consolidate the existing applicable **Where this fits** teaching rather than adding a duplicate: comprehensions fit a bounded iterable already in memory when the transform/filter remains clear as one expression and the whole result is needed. Consider a generator or iterator approach for large or streaming inputs. Prefer an ordinary loop for side effects, multi-step branching, per-item exception handling, early exit, or whenever it states the control flow more clearly.
- Supply nested progressive hints in this order: identify the **collected value**; identify the `for` **source**; decide whether the optional **filter** is needed; then, for the second placeholder, distinguish set uniqueness from dict key-to-value association. Each later disclosure is nested in its predecessor and cannot provide a final expression.
- Declare the task and its two targets through the answer-sensitive hooks shown below. QA inventories decoded text and attributes from the document element and every descendant—including the head, styles and body content outside the enrolled main—plus document-wide comments, no-JavaScript/templates/static alternatives, embedded JavaScript strings/escapes/literal concatenation and every QA string. It decodes canonical UTF-8 base64, percent and hex-byte forms, rejects target-associated decoders/digests, then uses CPython `tokenize` and recursive `ast` target/value pairing (including prose spans, wrappers and tuple targets). Target assignments fail anywhere; standalone comprehensions fail only on answer-bearing surfaces so unrelated teaching remains legal. This scanner does not prove semantic equivalence or opaque provenance; an independent Python SME still judges leakage.

```html
<section id="task-3" data-pep-task data-pep-may-stall data-pep-instructions
         data-pep-answer-sensitive="python-comprehension"
         data-pep-answer-targets="result doubled">
  <h2>Your task</h2>
  <ol>
    <li>In <code>result = ___</code>, replace the placeholder with one list comprehension that matches the shown loop.</li>
    <li>In <code>doubled = ___</code>, replace the placeholder with one set or dict comprehension for doubled prices over 10.</li>
  </ol>
  <p>Each <code>___</code> stands for one whole comprehension. The shown loop keeps qualifying prices, doubles them, and builds <code>[24, 24, 60]</code>.</p>
  <details class="pep-hint" data-pep-hint data-pep-hint-for="task-3" data-pep-hint-order="1" data-section-skip>
    <summary><span>Need a hint?</span><span>Hint 1 of 4 for Activity 3</span></summary>
    <div class="pep-hint__body">
      <p data-pep-hint-target><strong>Where to act:</strong> Start in the first placeholder after <code>result =</code>.</p>
      <p data-pep-hint-step><strong>Next step:</strong> Name the value the loop adds on each qualifying pass; that becomes the collected-value part.</p>
      <!-- Nest hint 2 here; nest hints 3 and 4 in the same strict sequence. -->
    </div>
  </details>
</section>
<div data-pep-workspace="code"><!-- bounded editor, then Problems and Output --></div>
```

**Semantic review boundary.** Machine checks prove structure and reject detectable completed expressions; they do not prove transfer. Education review asks whether, after only **Your task** and hint 1, a learner can state what to type and where without seeing the answer. The Python SME separately checks technical truth, representative practice, collection semantics and when-not-to-use boundaries. [A]

### Editor workspace

A code-writing step uses the PEP `lesson-editor` shell, the self-contained Monaco-style editor introduced with the Python fundamentals pilot. It is inlined into the page, never loaded from a CDN, and uses no Monaco runtime. [R][A]
Its anatomy, top to bottom:

1. A toolbar with the file tab, Run and Reset code.
2. The code area, with a line-number gutter.
3. Problems | Output tabs.
4. A status bar with a live summary.

This file styles that anatomy; it does not change the shell's behavior or bytes.

```css
.pep-editor { border: 1px solid var(--pep-line-strong); border-radius: var(--pep-radius-md); background: var(--pep-sunken); overflow: hidden; }
.pep-editor__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; background: var(--pep-card); border-bottom: 1px solid var(--pep-line); }
.pep-editor__file { min-width: 0; overflow-wrap: anywhere; font: 400 13px/20px var(--pep-font-mono); color: var(--pep-text-strong); padding: 4px 8px; border-bottom: 2px solid var(--pep-accent); margin-inline-end: auto; }
.pep-editor__code { display: grid; grid-template-columns: auto minmax(0, 1fr); max-height: 400px; overflow: auto; overscroll-behavior: contain auto; font: 400 14px/20px var(--pep-font-mono); }
.pep-editor__gutter { padding: 12px 8px 12px 12px; text-align: right; color: var(--pep-text-muted); user-select: none; font-variant-numeric: tabular-nums; }
.pep-editor__input { margin: 0; padding: 12px; border: 0; resize: vertical; min-width: 0; min-height: 160px; max-height: 400px; scroll-margin-block: 16px; background: transparent; color: var(--pep-text-strong); font: inherit; caret-color: var(--pep-accent-text); white-space: pre; overflow-wrap: normal; tab-size: 4; }
.pep-editor__input:focus-visible { outline: 2px solid var(--pep-focus); outline-offset: -2px; }
.pep-editor__tabs { display: flex; gap: 4px; padding: 0 12px; background: var(--pep-card); border-top: 1px solid var(--pep-line); }
.pep-editor__tabs [role="tab"] { min-height: 44px; padding: 0 12px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--pep-text-muted); font: 600 13px/20px var(--pep-font-sans); }
.pep-editor__tabs [role="tab"][aria-selected="true"] { color: var(--pep-text-strong); border-bottom-color: var(--pep-accent); }
.pep-editor__panel { max-height: 240px; overflow: auto; overscroll-behavior: contain auto; padding: 12px; font: 400 14px/20px var(--pep-font-mono); color: var(--pep-text); }
.pep-editor__problem { display: block; width: 100%; min-height: 44px; text-align: left; padding: 8px; border: 0; border-radius: var(--pep-radius-sm); background: none; color: var(--pep-text); font: inherit; }
.pep-editor__problem .kind-error { color: var(--pep-danger); } .pep-editor__problem .kind-limit { color: var(--pep-warning); }
.pep-editor__status { padding: 8px 12px; background: var(--pep-control); color: var(--pep-text); font: 400 13px/20px var(--pep-font-sans); }
@media (max-width: 480px) {
  .pep-editor__bar { align-items: stretch; }
  .pep-editor__file { flex: 1 1 100%; margin-inline-end: 0; }
  .pep-editor__bar .pep-btn { flex: 1 1 calc(50% - 4px); }
  .pep-editor__secondary { display: none; }
  .pep-editor__code, .pep-editor__input { max-height: 240px; }
  .pep-editor__input { min-height: 160px; font-size: 16px; line-height: 24px; }
  .pep-editor__tabs { flex-wrap: wrap; }
  .pep-editor__tabs [role="tab"] { flex: 1 1 120px; }
  .pep-editor__panel { max-height: 180px; }
}
```

- The code area is the one place where lines do not wrap. It scrolls inside its own bounded box; the page never scrolls sideways. Boundary scrolling returns to the host page rather than trapping wheel, touch or keyboard users. [A]
- Starter code is short: 3 to 12 lines, with the learner's edit area obvious from a comment. [A]
- **Problems.** An error the real language certainly raises is danger. An unsupported construct ("limit") is warning. A hint is muted. Each problem moves the caret to its line. [A]
- **Output.** A pass, mismatch, runtime error or stop is announced in the status bar with words. Verdict color follows the [Meaning-Only Rule](#colors). [A]
- **Mobile reduction.** Below 480 px, hide only `.pep-editor__secondary` chrome such as shortcut legends or extra metadata. Keep file name, Run, Reset code, Problems, Output and status visible. Toolbar controls and tabs wrap into equal flexible rows; the code area is at most 240 px and Problems/Output at most 180 px. At 481 px and above the maxima are 400 px and 240 px. [A]
- **Context-first phone maxima.** On context-first pages, at ≤480 px the code area shows the whole starter, up to about 14 lines (`calc(14 * 24px + 16px)`, 352 px), so an indented block is never below the fold. Output is at most 260 px with 13/18 px type, enough for eight result rows plus a footer. At 481 px and above the maxima stay 400 px and 240 px. [A]
- **Result tabs.** Name the result tab by what the engine produces: **Output** for console engines (SQL, Python, Java, JavaScript, Dockerfile, Compose) and **Preview** for UI engines (JSX, HTML and CSS). On a UI engine, Preview is the first tab and is selected after a run with no problems; Problems is selected when there are problems. Output keeps its columns and indentation (`white-space: pre`) and scrolls inside its panel; only Problems wraps. [A]
- **Checklist ticks in an editor.** Items tick on Run, from the latest run that completed. A run that stops on a syntax error leaves the earlier ticks in place. A tick shows progress and never decides completion; only the check's own pass completes the activity. Each check returns a result per checklist goal and tags each Problem with the goal it belongs to, so ticks never depend on matching message wording, and a Problem with no goal leaves the activity open. [A]
- **One scroller per editor.** The textarea grows with its content, and the code area (the maxima above) is the only scroller, so the gutter never drifts. The editor frame does not use `overflow: hidden`, because T13 counts content clipped by it, including a grown textarea, as clipped essentials. Its rounded corners come from the bar and status rows. The Problems list grows with its rows rather than scrolling in a capped panel. [A]
- **Live previews update as the learner types.** Any live preview (a CSS box, a layout, rendered HTML, component output, a measured practice box) re-renders as the learner enters values or code, debounced to about 100 ms. Previewing never submits, never uses an attempt and never awards credit; a separate Check button settles the answer. Computed readouts may sit in an `aria-live="polite"` region, but the preview itself is not announced on every keystroke. [A]
- **Live preview (HTML and CSS).** Stack, top to bottom: file tabs, code, a preview label, the preview, a measured readout, then status. The workspace may grow taller for this. The preview renders the learner's files in a shadow root, not an iframe: the QA harness runs script in every frame, so a sandboxed iframe preview fails T12 and T13 on console errors. The shadow root isolates CSS both ways. Parse the learner's markup inert, and drop scripts, frames, external resources, `on*` attributes, `@import` and `url()`. The preview renders at a fixed page width, stated in its label (for example "Your page at 480 px"), and scrolls inside its own focusable, labelled region, so grading is the same at every screen width. Grade by measuring the rendered result (`getBoundingClientRect`, computed styles), never by matching CSS text. A shadow-root preview's media queries follow the page viewport, not the preview's width, so responsive-layout topics are an open question. [A]
- **Indent mode (opt-in).** An editor for an indentation-significant language (YAML, Python) may set `data-pep-indent="  "`. Tab then inserts that indent or indents the selected lines, and Shift+Tab outdents. **Escape, then Tab** leaves the editor, so there is no keyboard trap. A visible hint in the editor bar says so ("Tab indents · Esc then Tab leaves"), and it is also in the textarea's `aria-describedby`; phones, which have no Tab key, may hide the visible hint. Edits go through `insertText`, so undo works. Without the attribute, Tab keeps its browser meaning. [A]
- **Read-only code samples** (`pre`) are not coloured by `code-highlight@1`, which upgrades only editor textareas. Keep them plain until that component supports static samples. [A]
- **Line length.** The code area shows about 63 columns at 1280 px, and about 28 at 390 px and 21 at 320 px with 16 px phone type. Two budgets apply to starters and examples: **code** lines stay within about 36 characters where they can, with a component's props, a call's arguments or a long instruction's parts on their own lines once a line passes that (Prettier style), and comments on their own lines rather than trailing; **TODO and other comment** lines stay within about 60 characters, continuing a longer one on an indented comment line. In worked examples, put one clause per line (`SELECT …` / `FROM …` / `WHERE …`). On phones, longer lines scroll sideways inside the code area. Soft wrap is not used, because it misaligns the gutter and the Problems line jumps. At ≤480 px, the workspace padding drops to 12 px and the code padding to 8 px, which gains about 4 columns; the type stays 16 px so iOS does not zoom on focus. [A]
- **Virtual keyboard.** Phone editor text is 16/24 px and the input has 16 px block scroll margin. No editor action is fixed or sticky, so Run/Reset stay discoverable above the field rather than being covered by the keyboard. [A]
- **Loading and error states** use the empty and error patterns below. A `<noscript data-pep-no-js>` block inside `[data-pep-workspace="code"]` restates the task, starter, supported subset and how to compare expected results as honest plain text without exposing a graded answer. The editor is progressive enhancement of that complete reading. [A]

### Editor syntax colouring (`code-highlight@1`)

Editor pages may colour the code the learner types, the way a desktop editor does, with the shared `code-highlight@1` component. It is display only: the page's engine, starter, checks and grading stay byte-for-byte the same, and a page without it remains complete. [A]

- **Setup.** Embed the component's `css` and `js` fragments ([Shared components](authoring/docs/tools/components.md)), declare `"code-highlight": "1"` in the topic manifest and add `data-pep-highlight="<language>"` to the editor `<textarea>`. Languages: `java`, `sql`, `python`, `javascript`, `jsx`, `html`, `css`, `yaml`, `dockerfile`, `shell`. The page's token block must include the `--pep-syntax-*` tokens from the [Token reference](#token-reference). [A]
- **Roles.** Keyword, string, comment, number, type (class names, annotations, decorators, JSX components), tag and attribute, plus three bracket colours that repeat by nesting depth for `()`, `{}` and `[]`. Brackets inside strings and comments are text, not brackets. [A]
- **Scoped exception.** These hues live only inside an editor well. They never colour UI chrome, labels, options or feedback, and none reuses a status value, so the [One Voice and Meaning-Only rules](#colors) still hold for everything outside the code. Static `.pep-code` blocks keep their three roles. [A]
- **Same metrics.** Token styles change colour only: no bold, italic, size or border, so coloured text sits exactly on the textarea's own glyphs. The caret's bracket pair gets a 1 px `--pep-text-muted` outline. A closing bracket with no opening partner keeps its colour and gets a wavy `--pep-text-muted` underline: a cue that does not rely on colour and is not a status colour, because it is a reading aid, not a verdict. Opening brackets are never marked: while a learner types a new block, the starter's later closer pairs with the new opener and leaves an untouched earlier opener unclosed, so marking openers would flag code the learner did not change. The page's own checker still reports a genuinely missing bracket. [A]
- **Accessibility.** The `<textarea>` stays the only control and the only thing assistive technology reads; the coloured layer is `aria-hidden` and ignores the pointer. The component hides the textarea's glyphs with `-webkit-text-fill-color` only after it has attached, and leaves the textarea's `color` as the real text colour. Under `forced-colors: active`, in print, during IME composition and whenever the script fails, the coloured layer is hidden and the plain textarea shows normally. Nothing animates. [A]
- **Behaviour it must not change.** Value, caret, selection, undo, IME composition, paste, the page's own Tab handling, Run and Reset, and every check, grading and QA hook. The component reads the value and never writes it; `authoring/tests/code-highlight.test.mjs` proves that the coloured text equals the textarea value after typing, paste, Tab, Shift+Tab, undo and a programmatic reset, and that the coloured glyphs sit on the textarea's own glyphs. [A]

### Empty, error and success states

- **Empty** (nothing tried yet): a muted one-line prompt saying what to do next, inside the control's own card, with no illustration. [A]
- **Error** (input the page cannot parse): a danger callout next to the input, naming the fix ("Use a whole number from 1 to 16"). Never blame the learner, and never use a modal. [A]
- **Success** (step or page finished): a success callout followed by the next step. The final recap ends the page plainly; completion is recorded in the host, so do not add celebratory overlays or confetti. [T][A]

### Components bridge (`components/*@1`)

Embedded fragments from `components/` read the older variable names. Do not edit their copied bytes, which the drift gate checks. Alias the old names to the tokens after the token block instead:

```css
:root {
  --bg: var(--pep-page); --surface: var(--pep-card); --ink: var(--pep-text-strong); --muted: var(--pep-text-muted);
  --rule: var(--pep-line-strong); --line: var(--pep-line); --focus: var(--pep-focus);
  --teal: var(--pep-accent-text); --on-teal: var(--pep-page); --teal-soft: var(--pep-accent-soft);
  --red: var(--pep-danger); --red-soft: var(--pep-danger-soft); --amber: var(--pep-warning); --amber-soft: var(--pep-warning-soft);
  --code: var(--pep-sunken); --term: var(--pep-sunken);
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s6: 24px; --s8: 32px;
  --sans: var(--pep-font-sans); --mono: var(--pep-font-mono);
}
```

New and re-authored pages embed `mcq@1` and `predict-choice@1`, which have no confidence step, rather than `mcq-with-confidence@1` and `predict@1` (`authoring/docs/tools/components.md`).

Known `@1` gaps, accepted until a component version changes them: some fragments use 15 px text and 3–4 px radii, and they mark "correct" in the accent (with a badge and solid border) rather than green.

## Do's and Don'ts

**MUST**

- Paste the [token reference](#token-reference) and use roles, not raw hex, in every rule.
- Keep text at ≥4.5:1 and meaningful borders and icons at ≥3:1 in both themes. The tokens are pre-checked; re-check any new pairing.
- Show a visible 2 px focus ring, make targets at least 44 × 44 px, and never depend on hover.
- Respect `prefers-reduced-motion`; stay fully usable at 320, 390, 768 and 200% zoom with no horizontal page scroll; and use no fixed or sticky positioning.
- Keep the page offline and standalone: no external or embedded fonts, scripts, stylesheets, images, frameworks or runtime requests.
- Convey state with words and icons as well as color.

- Follow the [Page anatomy](#page-anatomy): one topic bar, a reading and instruction panel, and a workspace, stacking below 960 px.
- On new and re-authored pages, follow the [Context-first flow](#context-first-flow-data-pep-flowcontext-first): open with a context step whose only interaction is an optional plain guess, keep readings left and interactions right, give each task one goal line and one checklist, end on a hands-on task where the topic has one, and say each thing once.
- Set commands, flags, file names, paths, identifiers and literal output in prose as `<code>`, and keys as `<kbd>`; draw file trees with decorative tree glyphs over an accessible nested list.
- Keep course objectives in the topic-bar native disclosure (`data-pep-objectives`, labelled **Objectives**, **What you'll learn** or **Topic objectives**) and per-activity completion criteria beside the task (`data-pep-activity-checks`), or, on path-anatomy pages, at the end of the reading column as the activity tracker.
- Put **Previous activity** beside Next/Continue; preserve activity work across both directions and browser history while keeping future steps locked.
- Put native progressive **Need a hint?** disclosures beside tasks where a learner may reasonably stall, outside required progress, grading and time.
- Include a separate **Where this fits** decision, good fit and when-not-to-use boundary when the concept presents a meaningful practitioner choice; otherwise omit it. On path-anatomy pages, always include the **On the job** card with its decision, **Use it when**, **Choose something else when**, **At work** and **In interviews** rows, and name an alternative that is already taught or explained in a clause.
- Give code-writing objectives the editor workspace, not piece selectors; keep its instructions first, mobile controls visible, heights bounded and no-JavaScript reading complete.
- Keep Optional Anecdote and Challenge disclosures native, closed by default, public-safe and outside all required objective, progress, completion and time accounting. Keep anecdotes concrete, everyday and code-free.

**SHOULD**

- Use one accent, one primary button per step, and one workspace interaction visible at a time.
- Use the six type sizes and the 4 px spacing scale exactly.
- Draw diagrams in inline SVG with token colors.

**MAY**

- Open a step with one 28 px lead claim (`pep-lead`).
- Offer a page-level theme toggle through `data-theme`.
- Hide pure controls in print with `pep-noprint`.

**Don't**

- Recreate Learner app chrome: top bar, breadcrumbs, sprint or topic rails, assistant buttons, "AI" badges, avatars, role or device switchers, kind badges, or completion buttons.
- Put a breadcrumb, a "Topic N of M" line, a loose metadata row, a page-wide Goals panel, or objectives outside the topic bar, including a repeat of the objectives under a task.
- Rely on hover for objectives, hints or navigation.
- Use an anecdote for code, syntax, commands, output or a second technical explanation.
- Write generic On the job career lines ("this is important for your career"), put an activity answer in an **In interviews** probe, or give On the job rows status colours or check/cross glyphs.
- Make learners assemble code from operand, operator or token radio grids when they could type it.
- Stack several activities' controls in one long enhanced workspace, lock completed steps, discard inputs during navigation, or put results away from the control that made them.
- Reuse the reference annotation colors (red, green, purple) as UI colors.
- Carry over admin patterns: preview-state toggles, dashed debug chips, bulk-action toolbars, dense data grids, settings forms.
- Use orange or kind colors, gradients, glassmorphism, drop shadows, neon glows, or decorative motion.
- Use white-boxed screenshots, text inside images, or any text under 12 px.

## Token reference

Paste this block first in every page's `<style>`. Light values are the default and print palette; dark values apply on screen for OS dark mode or `data-theme="dark"`. Keep both dark blocks identical.

```css
:root {
  color-scheme: light dark;
  --pep-font-sans: "Figtree", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --pep-font-mono: "Source Code Pro", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --pep-radius-sm: 8px; --pep-radius-md: 12px; --pep-radius-lg: 16px; --pep-radius-pill: 999px;
  --pep-space-4: 4px; --pep-space-8: 8px; --pep-space-12: 12px; --pep-space-16: 16px;
  --pep-space-20: 20px; --pep-space-24: 24px; --pep-space-32: 32px; --pep-space-48: 48px;
  --pep-dur-1: 120ms; --pep-dur-2: 200ms; --pep-ease: cubic-bezier(0.2, 0, 0, 1);
  /* light */
  --pep-page: #FFFFFF; --pep-card: #F6F7F9; --pep-control: #EEF0F3; --pep-sunken: #F6F7F9;
  --pep-line: #E4E7EC; --pep-line-strong: #737C8A;
  --pep-text-strong: #171A20; --pep-text: #38414E; --pep-text-muted: #5A616E;
  --pep-accent-fill: #5B3FD6; --pep-accent-fill-hover: #4C33BD; --pep-on-accent-fill: #FFFFFF;
  --pep-accent: #5B3FD6; --pep-accent-text: #5B3FD6; --pep-accent-soft: #F2F0FC;
  --pep-success: #067647; --pep-success-soft: #EBF4F0;
  --pep-danger: #B42318; --pep-danger-soft: #F9EDED;
  --pep-warning: #B54708; --pep-warning-soft: #F9F0EB;
  --pep-focus: #5B3FD6;
  --pep-syntax-keyword: #5B3FD6; --pep-syntax-string: #9C3D18; --pep-syntax-comment: #555C69;
  --pep-syntax-number: #9E2169; --pep-syntax-type: #006570; --pep-syntax-tag: #1C59A3; --pep-syntax-attribute: #7E4D00;
  --pep-syntax-bracket-1: #7F5300; --pep-syntax-bracket-2: #9A2696; --pep-syntax-bracket-3: #165DB5; --pep-syntax-selection: #E4DFFB;
}
@media screen and (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --pep-page: #1C1F26; --pep-card: #252A33; --pep-control: #2D333E; --pep-sunken: #16191F;
    --pep-line: #333A48; --pep-line-strong: #7A8396;
    --pep-text-strong: #E7EBF1; --pep-text: #C3CAD6; --pep-text-muted: #9AA2B1;
    --pep-accent-fill: #5B3FD6; --pep-accent-fill-hover: #4C33BD; --pep-on-accent-fill: #FFFFFF;
    --pep-accent: #8B78FF; --pep-accent-text: #A595FF; --pep-accent-soft: #2E2D4D;
    --pep-success: #22E58A; --pep-success-soft: #254841;
    --pep-danger: #FF6B6B; --pep-danger-soft: #362F37;
    --pep-warning: #FFC24D; --pep-warning-soft: #484237;
    --pep-focus: #8B78FF;
    --pep-syntax-keyword: #A595FF; --pep-syntax-string: #F0A27A; --pep-syntax-comment: #9AA2B1;
    --pep-syntax-number: #F59CC9; --pep-syntax-type: #4FD1C5; --pep-syntax-tag: #79B8FF; --pep-syntax-attribute: #E5C07B;
    --pep-syntax-bracket-1: #FFD54F; --pep-syntax-bracket-2: #E07EDC; --pep-syntax-bracket-3: #5AAEFF; --pep-syntax-selection: #2E2D4D;
  }
}
@media screen {
  :root[data-theme="dark"] {
    --pep-page: #1C1F26; --pep-card: #252A33; --pep-control: #2D333E; --pep-sunken: #16191F;
    --pep-line: #333A48; --pep-line-strong: #7A8396;
    --pep-text-strong: #E7EBF1; --pep-text: #C3CAD6; --pep-text-muted: #9AA2B1;
    --pep-accent-fill: #5B3FD6; --pep-accent-fill-hover: #4C33BD; --pep-on-accent-fill: #FFFFFF;
    --pep-accent: #8B78FF; --pep-accent-text: #A595FF; --pep-accent-soft: #2E2D4D;
    --pep-success: #22E58A; --pep-success-soft: #254841;
    --pep-danger: #FF6B6B; --pep-danger-soft: #362F37;
    --pep-warning: #FFC24D; --pep-warning-soft: #484237;
    --pep-focus: #8B78FF;
    --pep-syntax-keyword: #A595FF; --pep-syntax-string: #F0A27A; --pep-syntax-comment: #9AA2B1;
    --pep-syntax-number: #F59CC9; --pep-syntax-type: #4FD1C5; --pep-syntax-tag: #79B8FF; --pep-syntax-attribute: #E5C07B;
    --pep-syntax-bracket-1: #FFD54F; --pep-syntax-bracket-2: #E07EDC; --pep-syntax-bracket-3: #5AAEFF; --pep-syntax-selection: #2E2D4D;
  }
}
@media print {
  body { background: #FFFFFF; }
  .pep-noprint { display: none !important; }
  .pep-card, .pep-callout, .pep-figure, .pep-table-wrap, .pep-code, .pep-optional, .pep-hint, .pep-objectives { break-inside: avoid; }
  .pep-callout { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
```

Measured contrast (WCAG 2.x), lowest pairing per role:

| Pair | Dark | Light |
| --- | --- | --- |
| Text muted on control | 4.94 | 5.46 |
| Accent text on control | 5.04 | 5.88 |
| On-accent fill on accent fill | 6.72 | 6.72 |
| Success / danger / warning on own soft tint | 6.07 / 4.68 / 6.20 | 5.08 / 5.75 / 4.83 |
| Line strong on control (non-text, ≥3) | 3.33 | 3.69 |
| Focus on control (non-text, ≥3) | 3.76 | 5.88 |

Syntax tokens (`code-highlight@1`), measured 2026-12-01 with the WCAG 2.x formula the T12 contrast audit uses. "On sunken" is the editor well. "Lowest other" is the lowest ratio against page, card, control and `--pep-syntax-selection`, the selected-text background. Every token clears 4.5:1 against all five in both themes.

| Token | Light | On sunken | Lowest other | Dark | On sunken | Lowest other |
| --- | --- | --- | --- | --- | --- | --- |
| `--pep-syntax-keyword` | `#5B3FD6` | 6.27 | 5.20 | `#A595FF` | 6.99 | 5.04 |
| `--pep-syntax-string` | `#9C3D18` | 6.33 | 5.25 | `#F0A27A` | 8.51 | 6.14 |
| `--pep-syntax-comment` | `#555C69` | 6.28 | 5.21 | `#9AA2B1` | 6.85 | 4.94 |
| `--pep-syntax-number` | `#9E2169` | 6.81 | 5.65 | `#F59CC9` | 8.79 | 6.33 |
| `--pep-syntax-type` | `#006570` | 6.33 | 5.25 | `#4FD1C5` | 9.44 | 6.80 |
| `--pep-syntax-tag` | `#1C59A3` | 6.51 | 5.40 | `#79B8FF` | 8.48 | 6.11 |
| `--pep-syntax-attribute` | `#7E4D00` | 6.64 | 5.51 | `#E5C07B` | 10.19 | 7.35 |
| `--pep-syntax-bracket-1` | `#7F5300` | 6.24 | 5.17 | `#FFD54F` | 12.48 | 8.99 |
| `--pep-syntax-bracket-2` | `#9A2696` | 6.34 | 5.26 | `#E07EDC` | 6.86 | 4.95 |
| `--pep-syntax-bracket-3` | `#165DB5` | 6.00 | 4.97 | `#5AAEFF` | 7.49 | 5.40 |

The selection background is `#E4DFFB` light and `#2E2D4D` dark (the dark accent soft). The caret-pair outline and the stray-closer underline use `--pep-text-muted`: 5.81 light and 6.85 dark on sunken (non-text, at least 3:1).

## Provenance

**Source.** A supplied, read-only HTML design reference, "Content rules for the Learner app": an Evolv content-team guide sourced from the Learner app's API and renderer, read 2026-10-15. It was inspected as rendered in headless Chrome at 1440 × 900 and at narrow mobile width, and through its embedded CSS, fonts and six Learner-app screenshots. The source file is not committed.

**[T] Stated by the source** ("Match the Learner look" and the HTML-artifact rules):

- Figtree for text and Source Code Pro for code.
- Type sizes 12, 13, 14, 16, 20 and 28 px only, body 16 px, nothing under 12 px.
- Dark surfaces `#1C1F26` page, `#252A33` card, `#2D333E` control and `#333A48` line.
- Text `#E7EBF1` primary, `#C3CAD6` body and `#9AA2B1` secondary, at 4.5:1 or better.
- Accent `#5B3FD6` buttons and `#8B78FF` highlights; green `#22E58A` correct, red `#FF6B6B` wrong, amber `#FFC24D` warnings.
- Radii 8, 12 and 16 px; spacing 4, 8, 12, 16, 20, 24, 32 and 48 px.
- 44 × 44 px tap targets, a 2 px `#8B78FF` focus ring, and nothing hover-only.
- Inline HTML up to 512 KB, run in a sandboxed frame.
- A column of about 570 px, no fixed widths over 560 px, no horizontal scroll, no fixed-height pages, and no fixed or sticky elements.
- Self-contained, with no trackers; completion is marked in the app.
- Images use alt text and avoid white boxes; tables have five columns or fewer; code blocks stay under 30 lines (15 in questions); readings use sentence-case titles with no emoji.
- The Learner app has light and dark themes.

**[G] The guide's own light styling:**

- Ink `#171A20`, body `#38414E` and muted `#5A616E`.
- Rules `#E4E7EC` and `#D7DCE3`; table header `#F6F7F9` with bold first column.
- Link `#5B3FD6`, hover `#4C33BD`, and "Enforced" red `#B42318`.
- Heading line-height 1.15 with −0.01em tracking; body line-height 1.55.
- Figures avoid page breaks.

**[S] Learner screenshots** (923 × 540 JPEG, sampled ±3 levels):

- Page ≈ `#1B1F28`, card ≈ `#272B34`, control ≈ `#2C3441`, button ≈ `#5C3ED5` and progress fill ≈ `#8777FA`. All match [T] within JPEG error.
- Pill chips with tinted backgrounds.
- 16 px question cards and 12 px option rows with 8 px lettered tiles.
- A segmented progress bar.
- A numbered stepper whose current step is tinted.
- Line icons.
- No shadows on learner surfaces.

**[R] Annotated page-anatomy reference.** This is a supplied, read-only captain screenshot of an existing PEP topic page, annotated freehand. It is not committed, and its annotations are not reproduced.

- Red strokes cross out the breadcrumb and topic position, the minutes · activities · version row, and the "Objectives" disclosure.
- A green band frames the topic name, an activity counter with completion squares, and Restart activity.
- A green box on the left frames the step heading, the concept text, a goal checklist with open/done states, numbered steps, and a goal summary.
- A purple box on the right frames the interactive area, measured at about 42% / 58% of the width.
- The captain's note rejects the area's operand and operator radio "build the expression" selectors in favor of the Monaco-style editor.
- The red, green and purple strokes are annotation semantics only; the page's own teal colors are not adopted either.

**[A] Adaptations made here, and why:**

- **Light theme.** The source gives only dark values. Light roles reuse [G] where it shows them; light `#EEF0F3` control, `#737C8A` line strong, and `#067647` / `#B54708` status values were chosen to pass contrast on white.
- **Contrast fixes.** Accent text is `#A595FF` because `#8B78FF` measures 4.27:1 on cards. Line strong is added because `#333A48` measures 1.4:1 and cannot mark controls. The sunken well and soft tints are each computed and contrast-checked.
- **System fonts.** Font files are not embedded, because the repository contract requires system font stacks.
- **Layout and motion.** Breakpoints at 480 and 960 px, the 1200 px standalone max width, the 68ch measure, motion tokens, print scoping, the components bridge, and all recipe compositions.
- **Anatomy.** The 5fr / 7fr split rounds the [R] proportions. The stacked order, bounded editor and output heights, topic-bar objectives, activity-local checks, reversible navigation and the minutes label keep required context without page-wide Goals furniture.
- **Learner testing, 2026-12-01.** Captain decisions after learner testing: no confidence step, with settled feedback that explains why each other option is wrong; the context-first flow (a first activity of context with at most a plain guess, before teaching; readings left and interactions right; one goal line and one checklist per task; a hands-on last activity; each thing said once; a Quick reference modal for the cheat sheet and sources; the recap inside the last activity; a Topic complete panel that points to the quiz). A CSS-only colour variant (tonal layering by lightness, violet only by role, a new `--pep-info` hue and 60-30-10 proportions) was reviewed and rejected; the palette stays Evolv's single violet accent and the tokens above. The decisions and their reasons are in [`authoring/docs/c2-learner-flow-decisions.md`](authoring/docs/c2-learner-flow-decisions.md); code font for commands and code in prose; tree glyphs over an accessible list for file trees. They apply to new and re-authored pages (`authoring/docs/html-artifact-contract.md` §4, transition).

**Not carried over** (app or admin chrome, or print-only):

- The app top bar, breadcrumbs and sprint carousel with its orange current-item state.
- The topic rail and the assistant and "AI" badges.
- Notifications, the avatar, and role, device and theme switchers.
- The coding-lab "Preview state" dashed chips.
- Kind colors and badges.
- The guide's fixed 8.5 in print sheet with shadow, which scrolls sideways on phones.
- Its bundled `@font-face` fonts and React runtime.
