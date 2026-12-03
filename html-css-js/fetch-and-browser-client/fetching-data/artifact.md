# Fetching data

## Objectives

- Request JSON with fetch and await and read the parsed body
- Explain why fetch resolves on HTTP error statuses and check response.ok
- Render fetched data into the page safely

## Teaching

The promise from `fetch(url)` gives you a `Response`: the status and headers, with a body not read yet. Reading the body is a second asynchronous step, so a loader has two awaits.

```
async function loadOrders() {
  const res = await fetch("/api/orders");
  return await res.json();
}
```

`res.json()` parses the body into the list or object your Spring `@GetMapping` method returned. It rejects if the body is not JSON. Here, `fetch` talks to a practice server inside the page.

A 404 still fulfills the `fetch` promise, so checking is your job. `res.ok` is `true` for statuses 200 to 299, and `res.status` holds the number, such as the 404 from Spring's `ResponseEntity.notFound()`.

```
if (!res.ok) {
  throw new Error("Request failed: " + res.status);
}
```

Throwing turns the HTTP failure into a rejection, so one `catch` in your caller can handle both this and network failures. Check before you parse: an error body may not be the JSON you expect.

Fetched data is untrusted, even from your own API, because it may hold text that visitors wrote. Build elements and insert values with `textContent`, as you did in the cross-site scripting topic.

```
for (const user of users) {
  const row = document.createElement("li");
  row.textContent = user.name;
  panel.append(row);
}
```

Never build HTML strings from response data.

A teammate's loader logs `undefined`, although the DevTools Network panel shows a 200 with a correct JSON body. The request is fine, so the bug is in how the code reads the answer.

## Recap

- `fetch` gives a promise for a `Response`, and `res.json()` a promise for the parsed body: two awaits. Forgetting the second one leaves you holding a promise, and its properties read as `undefined`.
- `fetch` rejects only on a network error. Check `res.ok` and throw for HTTP failures, so one `catch` handles both kinds.
- Response data is untrusted: render it with `textContent`, never by building HTML strings.

The Quick reference keeps this syntax handy.

## Cheat sheet

Inside `loadBooks`.

Compare the example with your task: change the function name and the URL, and keep both awaits.

async function loadBooks() { // TODO: Request /api/books and return // the parsed list. } loadBooks().then((books) => console.log(books.length, books[0].title));

Request /api/books with fetch, await the response, then await res.json() and return the parsed list.

After the `await fetch` line.

Test the `ok` property before reading the body. Include `res.status` in the error message.

async function loadBook(id) { // TODO: Fetch "/api/books/" + id. Throw // an Error with the status in its // message when it is not ok. // TODO: Return the parsed book. } loadBook(1) .then((book) => console.log(book.title)) .then(() => loadBook(99)) .catch((err) => console.log(err.message));

fetch fulfills on a 404, so test res.ok after the fetch and throw an Error that includes res.status when it is false; otherwise return await res.json().

After you have the parsed array.

Get the array first, with both awaits from activity 2. Then loop as in the example, using each book's `title`.

async function showBooks() { const list = document.querySelector("#books"); // TODO: Fetch /api/hostile and get // the parsed array. // TODO: Add one li per book, holding // its title as plain text. } showBooks();

Fetch /api/hostile, await res.json() for the array, then for each book create an li, set its textContent to the title and append it to #books.

The line under the TODO.

Ask what `user` holds on that line. Reading the body is asynchronous, so something must wait for it.

async function loadUser() { const res = await fetch("/api/profile"); // TODO: Make Output show Grace // instead of undefined. const user = res.json(); console.log(user.name); } loadUser();

res.json() returns a promise, so without await the variable user holds a promise and user.name is undefined. Await the call: const user = await res.json().

Quick reference Close Cheat sheet Fetch syntax from this topic, with generic examples SyntaxWhat it doesExample `await fetch(`url`)`Sends a GET; the promise fulfills for any HTTP status`const res = await fetch("/api/items")` `res.ok`True for statuses 200 to 299`if (!res.ok) throw new Error(res.status)` `await res.json()`Reads and parses the body`const items = await res.json()` el`.textContent =`valueInserts text, never markup`li.textContent = item.name`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Using the Fetch API
- MDN: Response.json
- WHATWG Fetch standard
- Spring Framework: REST clients

## Static interaction alternatives

### predict

Question: the server answers fetch("/api/missing") with 404 Not Found; the code logs got plus the status, or caught in a catch block. What is logged? Options: caught; nothing, because the promise stays pending; got undefined; got 404. Answer: got 404. fetch rejects only on a network error; any HTTP status fulfills it.

### terminal

Request /api/books with fetch, await the response, then await res.json() and return the parsed list.

### terminal

fetch fulfills on a 404, so test res.ok after the fetch and throw an Error that includes res.status when it is false; otherwise return await res.json().

### terminal

Fetch /api/hostile, await res.json() for the array, then for each book create an li, set its textContent to the title and append it to #books.

### terminal

res.json() returns a promise, so without await the variable user holds a promise and user.name is undefined. Await the call: const user = await res.json().
