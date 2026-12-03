# Forms and HTML5 validation

## Objectives

- Give each visible user-input control an associated visible label, and give controls without a label an accessible name
- Apply required, type, pattern, min and max so the browser blocks invalid input before submission
- Explain why server-side validation is still required when the browser validates a form

## Teaching

Give each visible control a visible `label`. Link them by setting the label's `for` to the control's `id`, or by wrapping the control inside the label. Clicking the label then focuses the control, and screen readers read the label as its name.

- A `placeholder` is not a label: it disappears as soon as someone types.
- A `for` value that does not match any `id` links nothing.
- A control with no room for visible text, such as an icon-only button, still needs a name: add `aria-label`, an attribute whose text becomes the control's name without being shown.

Worked example, a city field linked by `for` and `id`. Clicking the word City focuses the field, and a screen reader announces it as City:

```
<label for="city">City</label>
<input id="city" type="text">
```

| Attribute | Rule it adds | Watch for |
| --- | --- | --- |
| `required` | An empty value is invalid | Does nothing for a value that is filled in |
| `type` | `email` must look like an address; `number` must be a number | A different type changes which rules apply |
| `min` and `max` | The lowest and highest value of a number or date | They do nothing on a text field |
| `pattern` | A regular expression the whole value must match, on text-like fields | An empty value is not checked, so add `required` too |

When a form is submitted, the browser checks every control and blocks the submission while one is invalid. This page has no real form, so the practice runs the same browser check, `checkValidity()`, on real fields.

Worked example, a donation field from 5 to 500 and a three-letter airport code:

```
<input type="number" required min="5" max="500">
<input type="text" required pattern="[A-Z]{3}">
```

Browser validation runs on the user's computer, so it is help for honest users, not protection. Anyone can remove an attribute in the browser's developer tools, or send a request to your server without using your page at all.

So validate twice: in the browser for fast, friendly feedback, and on the server for every rule that protects your data. A rule that only the server can know, such as whether an email is already registered, lives on the server alone.

On a Spring Boot server, those rules are the Bean Validation you met in the Spring Boot course: annotations such as `@NotBlank` on the request class, checked by `@Valid`.

A booking page needs a number-of-guests field: it must be filled in, and it takes a whole number from 1 to 8. Pick the markup that makes the browser enforce all of that.

Reviewers check form markup for exactly this: that the browser enforces every part of the field's rule.

## Model

Two layers check a form: the browser first, then the server. The fields are a practice simulation; the validity results come from this browser.

1. Browser: labels, `required`, `type`, `min`, `max`, `pattern`; can be edited or skipped by the user
2. Server: every rule again, plus rules only it can know

## Recap

- Every visible control gets a visible `label`, linked by `for` and `id` or by wrapping; a placeholder is not a label.
- A control without visible text, such as an icon-only button, gets `aria-label`.
- `required`, `type`, `min`, `max` and `pattern` let the browser block invalid input before submission; `pattern` skips empty values, and `min` and `max` need a number or date type.
- Browser checks can be bypassed, so the server validates every rule again.

The Quick reference keeps these rules handy.

## Cheat sheet

The fix choices for each of the four controls, then Apply fixes.

A placeholder disappears when someone types, and a for value with no matching id links nothing. A control with no room for visible text gets its name from an attribute instead.

The attribute buttons for Tickets and Postcode, then Check the rules.

Work on one row that does not match. min and max only work on a number field, and pattern skips an empty value, so an empty value needs one more attribute to count as invalid.

The Browser only, Server only and Both buttons.

Ask two questions about the check: does it help an honest user before they submit, and does it protect your data? A rule only the server can know cannot run in the browser.

Quick reference Close Cheat sheet Form labelling and validation attributes from this topic, with generic examples SyntaxWhat it doesExample `<label for="`id`">`A visible label linked to the control with that `id``<label for="qty">Quantity</label>` `aria-label="`text`"`A name for a control with no visible text`<button aria-label="Close">` `required`An empty value is invalid`<input required>` `type="email"`The value must look like an email address`<input type="email">` `min` and `max`Lowest and highest value of a number or date; ignored on text fields`<input type="number" min="0" max="10">` `pattern="`regex`"`The whole value must match; an empty value skips the check`<input pattern="[A-Z]{3}">` Server-side validationRepeats every rule, because the browser check can be skipped`@NotBlank` on a request class, checked by `@Valid` Browser checks help honest users; the server protects the data.

## Sources

Checked against these live sources on 2026-10-13. The practice fields run this browser's own constraint validation.

- WHATWG HTML Living Standard: forms, the label element
- WHATWG HTML Living Standard: the input element (required, pattern, min and max)
- WHATWG HTML Living Standard: form control infrastructure, constraint validation
- MDN: Using HTML form validation and the Constraint Validation API
- W3C: ARIA in HTML (aria-label)

## Static interaction alternatives

### predict

Prediction : someone removes required from an email field in developer tools and sends the form empty. What reaches the server? Options: a request with an empty email (correct: browser checks run on the user's computer and can be edited away); nothing, because the server reads the required attribute from the page (the server never sees the page's attributes); nothing, because the browser re-checks a hidden copy of the rules (the browser checks only the page as it is now); an error, because HTTP refuses empty values (HTTP carries whatever is sent).

### explore

Label fixer: four controls need names. Worked answer: the Full name field has only a placeholder, so add a visible label linked by for and id; the Email field's label says for=mail but the field's id is email, so fix the for value to match; the Subscribe checkbox is already wrapped in its label, so leave it; the search button shows only a magnifier icon and has no room for visible text, so add aria-label=Search. The preview reports each control's linked labels from the browser's labels property.

### explore

Rule builder: two fields, run through the browser's real checkValidity. Tickets must be filled in and be a whole number from 1 to 6: switch on type=number, required, min=1 and max=6; then the empty value, 0 and 7 are blocked and 3 and 6 are accepted. min and max do nothing without type=number. Postcode must be exactly five digits and filled in: switch on required and pattern=[0-9]{5}, and leave type=email off; then the empty value, 1234, 12a45 and 123456 are blocked and 12345 is accepted.

### drag

Where-checks-run sorter. Worked answer: show a message before sending when the email field is empty runs in the browser, and the server checks again; reject a quantity of minus 3 sent with a hand-made request is the server, because that request never passed through the page; refuse an email that is already registered is the server only, because only the server knows its users; mark a field red while the user types is the browser only, because it is a display convenience; reject a postcode that is not five digits is both, because the browser helps honest users and the server protects the data.

### mcq

Apply question: a number-of-guests field must be filled in and take a whole number from 1 to 8. Which markup? Options: input type=number required min=1 max=8 (correct); input type=text required min=1 max=8 (min and max do nothing on a text field); input type=number min=1 max=8 without required (an empty value passes); input type=number required pattern=[1-8] (pattern does not apply to number fields, so 9 would pass).
