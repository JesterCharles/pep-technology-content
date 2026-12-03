# Accessibility basics

## Objectives

- Identify missing alternative text, missing labels and keyboard traps in a sample page
- Choose a native HTML element over an ARIA role when both give the same behavior
- Check that every interactive control in a page can be reached and operated with the keyboard alone

## Teaching

| Barrier | What it is | Who it blocks |
| --- | --- | --- |
| Missing alternative text | An image that carries information needs `alt` text that conveys its information or purpose in this context. A purely decorative image gets `alt=""`, so screen readers skip it. | A blind user, who hears only "image" or a file name |
| Missing label | A form control with no linked label or other name is announced as just "edit text". | A screen reader user, who cannot tell what to type |
| Keyboard trap | Keyboard focus moves into a part of the page and Tab, Shift+Tab or Escape cannot move it out again. | A keyboard user, who cannot reach the rest of the page |

Worked example: a shop's `<img src="mug.jpg">` is the only picture of the product for sale, and it has no `alt`. A screen reader user hears only the file name, so this is Missing alt text; the fix is `alt="Blue enamel mug"`.

ARIA attributes such as `role="button"` change only what assistive technology is told. They add no behavior: the browser does not make the element focusable or respond to keys. Control B in the workspace also has `tabindex="0"`, which puts a `div` in the Tab order but adds no key behavior.

A native `<button>` brings everything at once: it is in the Tab order, Enter and Space press it, and it is announced as a button. So when a native element gives the behavior you need, use it. Keep ARIA for the gaps HTML cannot fill.

Worked example: a dialog's close control was `<div class="close" onclick="closeDialog()">Close</div>`. As `<button type="button" class="close" onclick="closeDialog()">Close</button>` it is reached by Tab, pressed by Enter or Space and announced as a button.

Put the mouse away. Press Tab to move forward and Shift+Tab to move back, and check three things on every page.

| Check | Passes when | Fails when |
| --- | --- | --- |
| Reach | Tab reaches every interactive control, in a sensible order, with a visible focus indicator | A control you can click is never reached with Tab, even if it looks fine |
| Operate | Enter works a link or button, and Space works a button or checkbox | The control takes focus but ignores the key |
| Escape | You can Tab out of every part of the page | Tab, Shift+Tab and Escape all leave focus where it is |

Worked example, a login form: Tab moves from Email to Password to Sign in, then out of the form. A `Forgot password?` text that reacts only to a mouse click is never reached, so it fails.

A new link-like control, written by hand: `<span class="link" onclick="go('/pricing')">Pricing</span>`. Pick the change that makes it reachable, usable and announced correctly with the least work.

This is a classic code-review comment, and “how would you make this clickable element accessible?” is a common interview question.

## Model

A fictional page, walked with a simulated keyboard.

Save (A: button)

Save (B: div with role="button" tabindex="0")

Send Enter to both

## Recap

- Look for three barriers: an informative image without `alt`, a control without a label, and focus that cannot leave a part of the page.
- Informative images get `alt` text that conveys their information or purpose in context; decorative images get `alt=""`.
- ARIA roles describe; they do not add focus or keyboard behavior. Prefer a native element that already behaves correctly.
- Test with the keyboard alone: Tab reaches every control, Enter or Space operates it, focus is visible and never trapped.

The Quick reference keeps these rules handy.

## Cheat sheet

The four barrier buttons under the item's markup.

Read the markup for three things: an image with no alt attribute, a control with no linked label or other name, and a part of the page that Tab, Shift+Tab and Escape cannot leave. If none of the three applies, the item has no problem.

Tab to each Save control and press Enter, then choose a fix below. No keyboard? Press Send Enter to both.

Compare the log for the two controls. `role="button"` only changes what assistive technology is told; ask which fix gives control B the focus and key behaviour control A already has.

Press the simulated Tab, Shift+Tab and Escape buttons, then tick the failing controls.

Press Tab one step at a time and compare the focus marker with the list. A control the marker never reaches fails, and so does a place where Tab, Shift+Tab and Escape all leave focus where it is.

Compare what each change adds: a name, a role, focus, or key behaviour.

Ask which single change gives the span all of the behaviour a link needs, with the least work.

Quick reference Close Cheat sheet Accessibility syntax and checks from this topic, with generic examples SyntaxWhat it doesExample `alt="…"`Text alternative that conveys an informative image's information or purpose`<img src="chart.png" alt="Sales rose 20% in May">` `alt=""`Marks a decorative image so screen readers skip it`<img src="divider.png" alt="">` `<label for>`Gives a form control a linked, visible name`<label for="email">Email</label>` `aria-label`Names a control that has no visible text`<input type="search" aria-label="Search">` `<button>` over `role="button"`Focus, Enter and Space, and the button role come built in`<button type="button">Save</button>` `<a href>` over `role="link"`Focus, Enter and the link role come built in`<a href="/docs">Docs</a>` Tab, Shift+Tab, Enter, Space, EscapeThe keys for a keyboard-only checkTab to a control, then press Enter WCAG 2.2 criteria behind this topic: 1.1.1 non-text content, 2.1.1 keyboard, 2.1.2 no keyboard trap, 2.4.7 focus visible, 4.1.2 name, role, value.

## Sources

Checked against these live sources on 2026-10-13. The sample page in the audit and walk-through is fictional; the two Save controls in activity 3 are real elements in this page.

- W3C: Web Content Accessibility Guidelines (WCAG) 2.2
- W3C: ARIA in HTML
- W3C WAI: ARIA Authoring Practices Guide, Read Me First

## Static interaction alternatives

### predict

Question: a Save control is a div with role=button and an onclick handler. A keyboard user presses Tab and Enter. Options: Tab skips it and Enter cannot save (correct: a div is not focusable, and role=button adds no keyboard behavior); it works like a real button because of role=button (the role only changes what assistive technology is told); Tab reaches it but Enter does nothing (a div without tabindex is not even reachable); Enter saves twice (nothing is wired to keys at all).

### drag

Audit sorter for a fictional page. Worked answer: img src=sales-chart.png with no alt is missing alternative text, because the chart carries information; img src=divider.png alt=empty is no problem, because a decorative image should be skipped; an input with only a placeholder Search is a missing label; a button with the text Subscribe is no problem, because its text is its name; a date picker where Tab and Escape keep focus inside is a keyboard trap; a link around img alt=Acme Books home is no problem, because the alt text names the link.

### explore

Two real Save controls. Control A is a native button: Tab reaches it and Enter or Space presses it. Control B is a div with role=button and tabindex=0 but no key handler: Tab reaches it, yet Enter and Space fire no click, so nothing saves. The best fix is to replace B with a native button, which brings focus, keys and the button role at once; adding more ARIA does not add behavior.

### explore

Simulated keyboard walk through a fictional page with five controls in source order: a Home link, a Menu control built as a div with only a click handler, a Search field with a label, a Volume slider widget, and a Send button. Pressing Tab moves from Home to Search, skipping Menu, because the div is not focusable. From Search, Tab enters Volume, and further Tab, Shift+Tab and Escape presses keep focus there, so Send is never reached. The failing controls are Menu, unreachable, and Volume, a keyboard trap.

### mcq

Question: a span with class link and an onclick that goes to the pricing page. Which change fixes it best? Options: replace it with a href=/pricing (correct: a native link is focusable, opens with Enter and is announced as a link); add role=link (announced as a link but still not focusable and Enter does nothing); add tabindex=0 and role=link to the span element (reachable, but Enter still does nothing without a key handler you write yourself); add aria-label=Pricing (gives a name, which it already had from its text, and no behavior).
