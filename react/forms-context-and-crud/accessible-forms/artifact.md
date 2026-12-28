# Accessible forms

## Objectives

- Give every form control a programmatically associated visible label, using htmlFor and id or a wrapping label
- Indicate required fields and connect each error message to its field with aria-describedby and aria-invalid
- Make form-level errors or success perceivable to screen-reader users by moving focus or using a live region

## Teaching

Every control needs a visible label that is programmatically associated with it. Then screen readers announce it, and clicking the label focuses the field. There are two ways:

```
<label htmlFor="city">City</label>
<input id="city" />

<label>City <input /></label>
```

`htmlFor` must match the input's `id` exactly. It is the `for` attribute from the html-css-js course's Forms and HTML5 validation page; in JSX it is spelled `htmlFor`.

Show required fields in the visible label text, and add the `required` attribute. When a field has an error, connect the message to its field:

- `aria-invalid="true"` marks the field as being in error.
- `aria-describedby` points at the `id` of the message, so it is announced with the field.

Add both only when there is an error, because `aria-describedby` must point at an element that exists.

This example, for a different field, adds both attributes and the message only while `problem` has text:

```
<label htmlFor="phone">Phone</label>
<input id="phone"
  aria-invalid={problem ? 'true' : undefined}
  aria-describedby={problem ? 'phone-help' : undefined} />
{problem && <p id="phone-help">{problem}</p>}
```

After submitting, a screen reader user must learn the outcome. Text that silently appears elsewhere goes unnoticed. Two reliable patterns:

- Live region: keep an element with `role="status"` (or `role="alert"` for urgent problems) on the page, and put the message in it. It gets announced without moving focus.
- Move focus: send keyboard focus to an error summary. In React you reach that element through a ref, a handle made with the `useRef` Hook, call its `focus()` method, and give it `tabIndex={-1}` so it can take focus.

Three connections make a form accessible: label to field, error to field, and result to the user. Check each one whenever you build or review a form.

## Recap

- Give every control a visible label, tied with `htmlFor` and `id` or by wrapping; a placeholder is a hint, not a label.
- Mark required fields in the visible text and with `required`, and connect each error with `aria-invalid` and `aria-describedby`, only while an error exists.
- Announce a form-level result with a live region, or move focus to a summary.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work on the `label` and `input` lines in `Field`.

Two ways work: a matching pair of attributes, or nesting.

function Field() { return ( <div> {/* TODO: Tie this label to the input. */} <label>Email</label> <input type="email" /> </div> ); }

Work on the label text, the input's attributes, and the error paragraph.

Give the paragraph an id, and make each attribute depend on `error`.

function Field({ error }) { return ( <div> {/* TODO: Show that Email is required. */} <label htmlFor="email">Email</label> {/* TODO: Mark the input invalid and link it to the message while there is an error. */} <input type="email" id="email" /> {/* TODO: Show the message, with an id, only while there is an error. */} <p>{error}</p> </div> ); }

Work on the label, the input and the message paragraph in `PasswordForm`.

Reuse the patterns above, one per TODO. Keep the live region on the page and change what it holds.

import { useState } from 'react'; function PasswordForm() { const [pw, setPw] = useState(''); const [error, setError] = useState(''); function change(e) { setPw(e.target.value); } function handleSubmit(event) { event.preventDefault(); setError( pw.length < 8 ? 'Use at least 8 characters' : '' ); } return ( <form onSubmit={handleSubmit}> {/* TODO: Tie this label to the input. */} <label>Password</label> {/* TODO: Mark the input invalid and link it to the message while there is an error. */} <input type="password" value={pw} onChange={change} /> {/* TODO: Make this message a live region that is on the page before the error arrives. */} <p>{error}</p> <button>Save</button> </form> ); }

Quick reference Close Cheat sheet Accessible form syntax from this topic, with generic examples Command or syntaxWhat it doesExample `htmlFor` + `id`Ties a visible label to its field`<label htmlFor="city">City</label> <input id="city" />` `<label>` wrapping the inputTies the label without ids`<label>City <input /></label>` `required` and a visible cueMarks a field as needed, in the markup and in the label text`<label htmlFor="phone">Phone (required)</label> <input id="phone" required />` `aria-invalid` and `aria-describedby`Marks a field in error and points to its message, only while the error exists`<input id="phone" aria-invalid="true" aria-describedby="phone-help" />` `role="status"`Announces text placed in an element that is already on the page`<div role="status">{note}</div>`

## Sources

Official sources checked on 30 November 2026.

- HTML Standard: The label element (label association)
- WCAG 2.2 (1.3.1 Info and Relationships; 3.3.1 Error Identification; 3.3.2 Labels or Instructions; 4.1.3 Status Messages)
- W3C WAI: Form labels (associating labels explicitly and implicitly)
- W3C WAI: User notifications (overall feedback; in-line feedback)
- W3C WAI: Form validation (validating required input)

## Static interaction alternatives

### predict

Question: an email input has a placeholder reading Email and no label. What is the main problem? Options: nothing, a placeholder works as the label for everyone; React refuses to render it; it has no label and the placeholder vanishes once you type; email inputs cannot have placeholders. Think about what a person hears or sees once they start typing, then compare with Activity 2.

### terminal

Editor activity: Field.jsx renders a label reading Email and an email input, with nothing tying them together. The task is to give the email field a visible label that the browser ties to it, so a screen reader announces Email.

### terminal

Editor activity: Field.jsx takes an error prop and renders a label tied to an email input, then a paragraph that shows the error. The task is to mark the field as required in the label text and the markup, to mark the input invalid and link it to the message only while there is an error, and to show the message, with an id, only while there is an error.

### mcq

Question: a failed sign-up adds a message in an ordinary paragraph and screen reader users hear nothing. Which change gets it announced without moving focus? Options: give the paragraph a red colour; keep an element with a status role on the page and put the message in it; add aria-invalid to the Submit button; show the message as the placeholder. Work it out from the two patterns in the reading.

### terminal

Editor activity: PasswordForm.jsx has a controlled password field, a Save button and a submit handler that sets the error Use at least 8 characters for short passwords. Its label is not tied to the input, the input has no invalid state or link to the message, and the message is an ordinary paragraph. The task is to tie the label to the input, mark the input invalid and link it to the message while there is an error, and make the message a live region that is on the page before the error arrives.
