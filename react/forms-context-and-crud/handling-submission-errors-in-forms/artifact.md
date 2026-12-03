# Handling submission errors in forms

## Objectives

- Show field-level validation errors returned by the API next to the fields they belong to
- Show a form-level message for network and server errors while keeping what the user typed
- Check required fields on the client before sending, while still handling the server's validation as the authority

## Teaching

Different failures belong in different places:

- Field errors: a 400 with per-field messages. Show each one next to its field.
- Form-level message: a 5xx status (a server error) or a network failure. It is not about any one field, so show one message for the form.

Either way, keep what the user typed. Only clear the form after success. In this page's example API, a 400 body looks like `{"errors": {"email": "..."}}`. Your API contract decides the real shape.

Check required fields in the browser first, for a quick answer without waiting for the server, as the `required` attribute did in the html-css-js course's Forms and HTML5 validation page. That is only a convenience: the server remains the authority, because browser checks can be bypassed, and only the server knows things such as whether an email is already taken.

```
if (!values.name) return { fieldErrors: { name: '...' } };
```

Then send the request and sort what comes back. This example, for a different API, returns one result for each outcome:

```
try {
  const res = await fetch('/api/orders', options);
  if (res.ok) return { ok: true };
  if (res.status === 409) return { conflict: true };
  return { problem: 'Something went wrong. Try again.' };
} catch {
  return { problem: 'No connection. Try again.' };
}
```

Treat client checks as a courtesy and server checks as the rule. The client catches obvious slips quickly. The server catches everything, including requests that never came through your form. Always handle server validation, even if the client check has passed.

A real handler joins the pieces: a quick client check, one request, and a next state for every outcome, with what the user typed kept until a submit succeeds.

## Recap

- Show field errors returned by the API next to their fields, and show a form-level message for server and network failures.
- Keep what the user typed, clearing the form only after success.
- Check required fields on the client for a fast answer, but treat the server as the authority and always handle its validation response.

The Quick reference keeps these forms handy.

## Cheat sheet

A clerk returns a form with a pencil mark beside the one box that is wrong, not a blank copy to start over. When the office system is down, a sign says so and your form stays yours.

Point at the field when it is the field, and say so plainly when it is not.

Where to act: The first TODO, at the start of `submit`.

Handle the empty email before any request, returning in the same shape as the teaching example.

Another hint Hint 2 of 2 for Activity 3

Where to act: The second and third TODOs, around the `fetch`.

Wrap it in try and catch for the network failure. After the response arrives, test ok first, then the 400 status, and treat the rest as form-level.

async function submit(fetch, values) { // TODO: no email? return its field error, send nothing // TODO: catch a failed request (try and catch) const res = await fetch('/api/signups', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values), }); // TODO: sort the reply: ok, 400, anything else return { ok: true }; }

Where to act: The three TODOs, from the top.

Start from a copy of the state with the old messages cleared, then change only what each outcome needs.

Another hint Hint 2 of 2 for Activity 5

Where to act: The last TODO.

Only a successful submit empties the fields; every failure returns the typed text unchanged.

async function handleSubmit(fetch, state) { // TODO: empty email? field error, send nothing // TODO: a failed request returns a form message const res = await fetch('/api/signups', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: state.email, name: state.name, }), }); // TODO: return the next state for this reply return state; }

Quick reference Close Cheat sheet Submit-handling syntax from this topic, with generic examples Command or syntaxWhat it doesExample `res.ok`True for statuses 200 to 299`if (res.ok) return { done: true };` `res.status`The numeric status of the reply`if (res.status === 409) { … }` `await res.json()`Reads the reply body as parsed JSON`const data = await res.json();` `try { … } catch { … }`Catches a fetch that rejects, such as a lost connection`try { await send(); } catch { setNote('Offline'); }` `{ ...`state`,`key`:`value`}`Copies an object with one field changed`{ ...form, note: '' }` `required` attributeA quick browser check; the server still decides`<input name="city" required />`

## Sources

Official sources checked on 30 November 2026.

- developer.mozilla.org/en-US/docs/Web/API/Response/ok: Value
- www.rfc-editor.org/rfc/rfc9110.html: 15.5.1 400 Bad Request; 15.6 Server Error 5xx
- www.w3.org/WAI/tutorials/forms/notifications/: Overall feedback; In-line feedback
- www.w3.org/WAI/tutorials/forms/validation/: Validating required input; Client-side validation benefits

## Static interaction alternatives

### predict

Question: a submit handler prevents the default, clears the email and message state, then awaits a fetch POST. The server is down, so the request fails. What does the person see? Options: their text with an error message; a browser error dialog; empty fields with no explanation, their text gone; React restores the fields automatically. Decide, then compare with Activity 2.

### mcq

Question: a sign-up form holds an email and a name, and the server answers with a 500 status. What should the form do? Options: show one form-level message and keep both fields as typed; show an error next to the email field and keep both fields; show one form-level message and clear the form; show nothing, because a 500 probably means the data was saved. Work it out from the reading.

### terminal

Practice editor holding submit.js. submit(fetch, values) sends a JSON POST to /api/signups and always returns ok. Three TODO comments mark where to handle an empty email, where to catch a failed request, and where to sort the reply. It runs against a practice fetch that answers with success, a 400 with field errors, a 500 or a network failure. Task: return fieldErrors or a formError for each outcome and keep the success shape.

### mcq

Question: a pull request adds complete client-side checks and removes the handling for 400 responses. What should you say? Options: agree, because complete client checks mean the server cannot reject; remove the client checks instead, since they duplicate the server; show a generic error for all failures; keep the 400 handling, because only the server can check things like a taken email. Choose using the reading.

### terminal

Practice editor holding handle.js. handleSubmit(fetch, state) sends a JSON POST of the email and name to /api/signups and returns the state it was given. Three TODO comments mark the empty-email check, the failed-request case and the next state for the reply. It runs against a practice fetch with a frozen state. Task: return the next state for every outcome, keeping typed text on failure and clearing it on success.
