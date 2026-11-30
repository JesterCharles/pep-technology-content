# Accessibility basics

## Objectives

- Identify missing alternative text, missing labels and keyboard traps in a sample page
- Choose a native HTML element over an ARIA role when both give the same behavior
- Check that every interactive control in a page can be reached and operated with the keyboard alone

## Teaching

### Guess what Enter does on a div button

A team builds a Save control as `<div role="button" onclick="save()">Save</div>`: a `div` that runs `save()` when clicked, plus a `role` attribute that tells screen readers "this is a button". It looks and clicks like a button.

How it behaves for someone using only the keyboard has not been explained yet, so make your best guess. This prediction is practice and is not scored.

### Activity checks

In progress

Your prediction and confidence are in, and you have read why each option is right or wrong.

### Audit a sample page for three barriers

- Missing alternative text: an image that carries information needs `alt` text that conveys its relevant information or purpose in this context. A purely decorative image gets `alt=""`, so screen readers skip it.
- Missing label: a form control with no linked label or other name is announced as just "edit text".
- Keyboard trap: keyboard focus moves into a part of the page and Tab, Shift+Tab or Escape cannot move it out again.

Each one blocks somebody completely: a blind user, a screen reader user, a keyboard user.

Worked example: a shop's `<img src="mug.jpg">` is the only picture of the product for sale, and it has no `alt`. A screen reader user hears only the file name, so this is Missing alt text; the fix is `alt="Blue enamel mug"`.

### Activity checks

In progress

Each of the six sample-page items is sorted into the barrier it has, or No problem.

### Fix a Save control that ignores the keyboard

ARIA attributes such as `role="button"` change only what assistive technology is told. They add no behavior: the browser does not make the element focusable or respond to keys. Control B in the task panel also has `tabindex="0"`, which puts a `div` in the Tab order but adds no key behavior.

A native `<button>` brings everything at once: it is in the Tab order, Enter and Space press it, and it is announced as a button. So when a native element gives the behavior you need, use it. Keep ARIA for the gaps HTML cannot fill.

Worked example: a dialog's close control was `<div class="close" onclick="closeDialog()">Close</div>`. As `<button type="button" class="close" onclick="closeDialog()">Close</button>` it is reached by Tab, pressed by Enter or Space and announced as a button.

### On the job

Decision: Native HTML element, or ARIA on a `div`?

Use it when: An HTML element already does the job, such as `<button>`, `<a href>` or a labelled `<input>`. Focus, keys and the announcement come free.

→ Choose something else when: No HTML element does the job, such as a set of tabs. Then add ARIA roles and write the focus and key handling yourself.

At work: Audit findings arrive as tickets such as “the Save button cannot be used with a keyboard”. You fix the markup, and the reviewer re-tests it with the keyboard before approving.

In interviews: Expect “What is ARIA, and when would you use it instead of a native element?” or “How would you test a page without a mouse?”

### Activity checks

In progress

Control B gets a fix that gives it the focus and key behaviour control A already has.

### Walk a page with the keyboard alone

- Put the mouse away. Press Tab to move forward and Shift+Tab to move back.
- Every interactive control must be reached, in a sensible order, with a visible focus indicator.
- Every control must work from the keyboard: Enter for links and buttons, Space for buttons and checkboxes.
- Focus must never get stuck: you must be able to Tab out of every part.

A control you can click but never reach with Tab fails, even if it looks fine.

Worked example, a login form: Tab moves from Email to Password to Sign in, then out of the form. A Forgot password? text that reacts only to a mouse click is never reached, so it fails.

### Activity checks

In progress

You walked the sample page with the keyboard alone and marked every control that fails.

### Fix a hand-made Pricing link

A new link-like control, written by hand: `<span class="link" onclick="go('/pricing')">Pricing</span>`. Pick the change that makes it reachable, usable and announced correctly with the least work.

This is a classic code-review comment, and “how would you make this clickable element accessible?” is a common interview question.

### Activity checks

In progress

You chose a change for the Pricing control, rated your confidence and read why each option is right or wrong.

## Model

Who each barrier blocks, and the keyboard path through a page. The audit and walk-through page is a practice simulation.

- No alt text: a screen reader user hears only "image" or a file name
- No label: a screen reader user hears "edit text" with no purpose
- Keyboard trap: a keyboard-only user cannot reach the rest of the page
- Unreachable control: a keyboard-only user cannot use it at all

Two real Save controls in this page

Save (A: button)

Save (B: div with role="button" tabindex="0")

Send Enter to both

## Recap

- Look for three barriers: an informative image without `alt`, a control without a label, and focus that cannot leave a part of the page.
- Informative images get `alt` text that conveys their information or purpose in context; decorative images get `alt=""`.
- ARIA roles describe; they do not add focus or keyboard behavior. Prefer a native element that already behaves correctly.
- Test with the keyboard alone: Tab reaches every control, Enter or Space operates it, focus is visible and never trapped.

## Cheat sheet

Where to act: The four barrier buttons under the item's markup.

Next step: Read the markup for three things: an image with no alt attribute, a control with no linked label or other name, and a part of the page that Tab, Shift+Tab and Escape cannot leave. If none of the three applies, the item has no problem.

Where to act: The two Save controls in the live panel, then the fix choices below them.

Next step: Compare the log for the two controls. role="button" only changes what assistive technology is told; ask which fix gives control B the focus and key behaviour control A already has.

Where to act: The simulated Tab, Shift+Tab and Escape buttons, then the control list.

Next step: Press Tab one step at a time and compare the focus marker with the list. A control the marker never reaches fails, and so does a place where Tab, Shift+Tab and Escape all leave focus where it is.

|  |  |
| --- | --- |
| `alt="Sales rose 20% in May"` | informative image |
| `alt=""` | decorative image, skipped |
| `<label for>` or `aria-label` | name for a control |
| `<button>` over `role="button"` | focus, keys and role for free |
| `<a href>` over `role="link"` | navigation for free |
| Tab, Shift+Tab, Enter, Space, Escape | the keyboard check |
| WCAG 2.2 | 1.1.1 non-text content, 2.1.1 keyboard, 2.1.2 no keyboard trap, 2.4.7 focus visible, 4.1.2 name, role, value |

## Sources

Checked against these live sources on 2026-10-13. The sample page in the audit and walk-through is fictional; the two Save controls in step 3 are real elements in this page.

- W3C: Web Content Accessibility Guidelines (WCAG) 2.2
- W3C: ARIA in HTML
- W3C WAI: ARIA Authoring Practices Guide, Read Me First

## Static interaction alternatives

### predict

Prediction (practice, not scored): a Save control is a div with role=button and an onclick handler. A keyboard user presses Tab and Enter. Options: Tab skips it and Enter cannot save (correct: a div is not focusable, and role=button adds no keyboard behavior); it works like a real button because of role=button (the role only changes what assistive technology is told); Tab reaches it but Enter does nothing (a div without tabindex is not even reachable); Enter saves twice (nothing is wired to keys at all).

### drag

Steps: 1. Where to look: The item named above the buttons, with its markup and a short description; items appear one at a time. 2. What to do: Press Missing alt text, Missing label, Keyboard trap or No problem. 3. What to expect: A right choice shows the next item; a wrong choice explains why and lets you choose again. 4. How to know it is done: The counter reads 6 of 6 sorted and Continue becomes available. Audit sorter for a fictional page. Worked answer: img src=sales-chart.png with no alt is missing alternative text, because the chart carries information; img src=divider.png alt=empty is no problem, because a decorative image should be skipped; an input with only a placeholder Search is a missing label; a button with the text Subscribe is no problem, because its text is its name; a date picker where Tab and Escape keep focus inside is a keyboard trap; a link around img alt=Acme Books home is no problem, because the alt text names the link.

### explore

Steps: 1. Where to look: The two Save controls in the live panel below, and the log under them. 2. What to do: Press Tab until control A is focused and press Enter; do the same on control B. No keyboard? Press Send Enter to both instead. Then choose a fix for B below and press Check fix. 3. What to expect: The log records what each control did when you pressed Enter. 4. How to know it is done: Check fix confirms your fix and Continue becomes available. Two real Save controls. Control A is a native button: Tab reaches it and Enter or Space presses it. Control B is a div with role=button and tabindex=0 but no key handler: Tab reaches it, yet Enter and Space fire no click, so nothing saves. The best fix is to replace B with a native button, which brings focus, keys and the button role at once; adding more ARIA does not add behavior.

### explore

Steps: 1. Where to look: The list of sample-page controls in the live panel below; a focus marker shows where focus is. 2. What to do: Press the simulated Tab, Shift+Tab or Escape buttons until focus stops moving, then tick the failing controls and press Check my findings. 3. What to expect: The focus marker moves down the list, and the feedback says when something was skipped or when focus did not move. 4. How to know it is done: Check my findings confirms both failures and Continue becomes available. Simulated keyboard walk through a fictional page with five controls in source order: a Home link, a Menu control built as a div with only a click handler, a Search field with a label, a Volume slider widget, and a Send button. Pressing Tab moves from Home to Search, skipping Menu, because the div is not focusable. From Search, Tab enters Volume, and further Tab, Shift+Tab and Escape presses keep focus there, so Send is never reached. The failing controls are Menu, unreachable, and Volume, a keyboard trap.

### mcq

Apply question: a span with class link and an onclick that goes to the pricing page. Which change fixes it best? Options: replace it with a href=/pricing (correct: a native link is focusable, opens with Enter and is announced as a link); add role=link (announced as a link but still not focusable and Enter does nothing); add tabindex=0 and role=link to the span element (reachable, but Enter still does nothing without a key handler you write yourself); add aria-label=Pricing (gives a name, which it already had from its text, and no behavior).
