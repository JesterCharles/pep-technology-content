# Calling your Spring Boot API from the browser

## Objectives

- Send GET and POST requests with a JSON body and Content-Type header to a REST API
- Map API responses, including error responses, to updates in the page

## Teaching

A GET needs only a URL. A request with a JSON body needs three things: the method, the header and a string body.

```
const res = await fetch(url, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});
```

Spring reads that body into your `@RequestBody` type. A create usually answers 201 with the new record, as your `ResponseEntity.created(...)` methods did. The server in this editor is a page-local practice stand-in for your API.

Each response deserves a matching page update: 201 adds to the list, 400 shows what to fix, and 415 is a bug in your code. A rejected `fetch` means the server was unreachable.

Use the Network panel: it shows what was really sent, whatever your code intended.

Now connect the response to the page. Read the status, then update one place for each outcome.

```
if (res.status === 201) { /* add it */ }
else if (res.status === 400) { /* show detail */ }
else { /* generic message */ }
```

Use the returned record, not the input, so you show what the server stored. Use `textContent` for all of it.

A POST comes back 400 with `Failed to read request`. The Network panel shows the request payload as `[object Object]`, even though `Content-Type` is correct. The code looks right, yet the server cannot read what arrives. The Network panel shows what was really sent, whatever your code intended.

## Recap

- A JSON POST needs `method: "POST"`, a `Content-Type` of `application/json` and a body from `JSON.stringify`; `fetch` does not serialize plain objects.
- Map each answer to a page update: 201 adds the returned record, 400 shows the detail, anything else a generic message, and a rejection offers a retry.
- The Network panel shows what was really sent, whatever your code intended.

The Quick reference keeps this syntax handy.

## Cheat sheet

The `fetch` call in `createRecord`.

Pass an options object as the second argument with `method`, `headers` and `body`, following the example on this page.

Another hint Hint 2 of 2 for Activity 2

The `body` property.

A plain object cannot be sent directly, so turn it into a JSON string first.

async function listRecords() { // TODO: GET /api/records and return // the parsed array. } async function createRecord(title) { // TODO: POST { title } as JSON to // /api/records; return the // parsed new record. } listRecords() .then((all) => console.log(all.length)) .then(() => createRecord("Second")) .then((rec) => console.log(rec.title));

listRecords: await fetch("/api/records"), then return await res.json(). createRecord: fetch with method POST, a headers object with Content-Type application/json, and body JSON.stringify({ title }); then return await res.json().

The Title field and the two checkboxes.

Change one thing per save, so each result has one cause.

A valid save gives 201, and the page adds the record. A blank title gives 400 with a detail shown to the user. A missing header gives 415, which is a code bug needing a generic message and a console error. A switched-off server rejects fetch, and the page offers a retry.

After the `await fetch` call.

Branch on `res.status` first. Parse the JSON only in the 201 and 400 branches; the last branch must not parse, because an error page from a proxy may not be JSON.

const list = document.querySelector("#records"); const status = document.querySelector("#status"); async function save(title) { // TODO: POST the title as JSON to // /api/records. On 201, add the // saved title and show Saved. // TODO: On 400, show the problem's // detail; otherwise show // Could not save. } save("Buy milk");

POST the title as JSON, then branch on res.status. On 201, parse the body, add an li with the returned title via textContent and set #status to Saved. On 400, parse the problem and show its detail. Otherwise show Could not save without parsing.

The line under the TODO.

The header already claims JSON. Ask what the body holds, and what `fetch` does with a plain object.

async function sendTitle() { const res = await fetch("/api/records", { method: "POST", headers: { "Content-Type": "application/json", }, // TODO: Make the server answer 201. body: { title: "New" }, }); const rec = await res.json(); console.log(res.status, rec.title); } sendTitle();

A plain object body is sent as [object Object]. Pass body: JSON.stringify({ title: "New" }) so the payload is JSON text, and the server answers 201 with the new record.

Quick reference Close Cheat sheet JSON POST pieces from this topic, with generic examples SyntaxWhat it doesExample `method: "POST"`GET is the default`fetch(url, { method: "POST" })` `"Content-Type": "application/json"`Without it a string body goes as `text/plain``headers: { "Content-Type": "application/json" }` `body: JSON.stringify(`data`)`fetch does not serialize plain objects`body: JSON.stringify({ name })` `await res.json()`Reads what the server stored`const saved = await res.json()`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Using the Fetch API
- Spring Framework: CORS
- Spring Framework: Mapping requests

## Static interaction alternatives

### predict

Question: a controller has @PostMapping with an @RequestBody record; the browser sends fetch("/api/records", { method: "POST", body: JSON.stringify({ title: "New" }) }) with no headers. What does Spring answer? Options: 201 Created; a CORS error, always; 415 Unsupported Media Type; fetch throws before sending. Answer: 415 Unsupported Media Type. With a string body and no header, fetch sends text/plain, which Spring cannot convert to the record.

### terminal

listRecords: await fetch("/api/records"), then return await res.json(). createRecord: fetch with method POST, a headers object with Content-Type application/json, and body JSON.stringify({ title }); then return await res.json().

### explore

A valid save gives 201, and the page adds the record. A blank title gives 400 with a detail shown to the user. A missing header gives 415, which is a code bug needing a generic message and a console error. A switched-off server rejects fetch, and the page offers a retry.

### terminal

POST the title as JSON, then branch on res.status. On 201, parse the body, add an li with the returned title via textContent and set #status to Saved. On 400, parse the problem and show its detail. Otherwise show Could not save without parsing.

### terminal

A plain object body is sent as [object Object]. Pass body: JSON.stringify({ title: "New" }) so the payload is JSON text, and the server answers 201 with the new record.
