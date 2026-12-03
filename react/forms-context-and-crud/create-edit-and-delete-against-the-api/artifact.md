# Create, edit and delete against the API

## Objectives

- Send POST, PUT or PATCH, and DELETE requests with fetch, using a JSON body and a Content-Type header
- Update the screen after a successful create, edit or delete so the list matches the server, by applying the response or reloading
- Disable the submit control while a request is in flight so a double click cannot send a duplicate

## Teaching

Requests that change data on the server are often called mutations. They use `fetch` with options, as in the POST you sent in the html-css-js course's Calling your Spring Boot API from the browser page:

```
fetch('/api/items', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name }),
});
```

- POST to the collection, the URL for the whole list such as `/api/items`, creates an item.
- PUT to one item replaces it; PATCH changes part of it.
- DELETE to one item removes it, with no body needed.
- `JSON.stringify` makes the body, and the header tells the server what it is.

A successful mutation changes the server, so the screen must catch up. Two options:

- Apply the response: add the returned item or remove it from the array, using the non-mutating updates you already know.
- Reload: fetch the list again. It is simpler, at the cost of another request.

Only update after success: check `res.ok` first, or the screen will claim something that did not happen. A DELETE often returns 204 with no body, so do not parse JSON there.

For example, after creating a note:

```
const reply = await fetch('/api/notes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text }),
});
if (!reply.ok) throw new Error('Save failed: ' + reply.status);
const saved = await reply.json();
return [...notes, saved];
```

Requests take time, and people double-click. Without protection, two identical POST requests create two records.

Keep a state value that is true while a request is in flight (sent but not yet answered), and disable the submit control while it is true:

```
<button disabled={saving}>Save</button>
```

Set it just before the request, and clear it in a `finally` block, so a failure does not leave the button stuck.

A solid save handler has one shape: set saving, send the request, check `res.ok`, update the screen from the result, and clear saving in `finally`. Most bugs are a missing step in that order.

## Recap

- Send mutations with `fetch`, using `method`, a `Content-Type` header and a `JSON.stringify` body: POST creates, PUT or PATCH edits, DELETE removes.
- After success, update the list from the response or by reloading, and only after checking `res.ok`.
- Disable the submit control while a request is in flight, clearing that state in `finally`, so a double click cannot send a duplicate.

The Quick reference keeps these forms handy.

## Cheat sheet

Where to act: Under each TODO comment in `syncItems`.

Do one change at a time. For each, decide whether you are talking to the collection or to one item, and whether a name is needed.

async function syncItems(fetch) { // TODO: rename item 1 (Lamp) to Desk lamp // TODO: remove item 2 (Chair) // TODO: add a new item named Mouse }

Where to act: The two TODO comments in `addItem`.

Compare with the example above. Then parse the response and add that object to a new array.

Another hint Hint 2 of 2 for Activity 3

Where to act: The TODO in `removeItem`.

No body is sent and none comes back, so there is nothing to parse. After the ok check, filter the list you already have.

async function addItem(fetch, items, name) { const res = await fetch('/api/items', { method: 'POST', // TODO: send a JSON body, and tell the server it is JSON body: { name }, }); // TODO: check res.ok, then return a new list with the item items.push({ name }); return items; } async function removeItem(fetch, items, id) { // TODO: send the DELETE, check ok, return a new array }

Where to act: The first TODO, and the lines around the request.

The request and the clean-up have to sit in one try and finally, so that every outcome reaches the clean-up.

Another hint Hint 2 of 2 for Activity 5

Where to act: The second and third TODOs.

Check the reply before you read it, then build a new array instead of changing the one you were given.

async function saveTask(fetch, tasks, title, setSaving) { // TODO: mark saving, and make sure it is cleared again const res = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }), }); // TODO: throw an Error when res.ok is false // TODO: return a new list with the task from the reply return tasks; }

Quick reference Close Cheat sheet Request and update syntax from this topic, with generic examples Command or syntaxWhat it doesExample `fetch(`url`, { method, headers, body })`Sends a request with options`fetch('/api/notes', { method: 'POST' });` `JSON.stringify(`value`)`Turns a value into the JSON text a body needs`body: JSON.stringify({ text });` `'Content-Type': 'application/json'`Header that tells the server the body is JSON`headers: { 'Content-Type': 'application/json' }` `res.ok`True for statuses 200 to 299`if (!res.ok) throw new Error('Failed');` `[...`list`,`item`]`Builds a new array with one more item`[...notes, saved]` `try { … } finally { … }`Runs the finally block after success or failure`try { await send(); } finally { setBusy(false); }`

## Sources

Official sources checked on 30 November 2026.

- developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch: Making a request
- developer.mozilla.org/en-US/docs/Web/API/RequestInit: Instance properties (method, headers, body)
- react.dev/learn/updating-arrays-in-state: Updating arrays without mutation
- www.rfc-editor.org/rfc/rfc9110.html: 9.3 Method Definitions (POST, PUT, DELETE)
- www.rfc-editor.org/rfc/rfc5789.html: 2. The PATCH Method

## Static interaction alternatives

### predict

Question: a create request calls fetch with method POST and a plain object as its body. What body does the server receive? Options: the text [object Object]; the JSON {"name":"Lamp"}; an empty body; fetch throws because the body must be a string. Decide, then compare with Activity 2.

### terminal

Practice editor holding requests.js. syncItems(fetch) is an empty async function with three TODO comments: rename item 1 (Lamp) to Desk lamp, remove item 2 (Chair), and add a new item named Mouse. It runs against a practice server that holds 1: Lamp and 2: Chair and answers with a status for each request. Task: make the server hold exactly Desk lamp and Mouse, using the request shapes from the reading.

### terminal

Practice editor holding items.js. addItem sends a POST whose body is a raw object with no headers, then pushes onto the input list and returns it. removeItem is empty. TODO comments mark the body and header, the res.ok check with a new list, and the DELETE. It runs against a practice fetch with a frozen input list. Task: send each change to the server, throw on a failed response, and return a new list.

### mcq

Question: a quick double click on Save sends two identical POST requests. Which change stops the second one? Options: disable Save while the request is in flight and clear that state in finally; disable Save only after the response arrives; set saving before the request and clear it only after a successful reply; switch from POST to PUT so repeats are ignored. Work it out from the reading.

### terminal

Practice editor holding save.js. saveTask(fetch, tasks, title, setSaving) posts a JSON body to /api/tasks and returns the same list it was given. Three TODO comments mark where to mark saving and make sure it is cleared again, where to throw when res.ok is false, and where to return a new list with the task. It runs against a practice fetch that can answer with success, a 500 or a network failure. Task: follow the whole save shape.
