# Fetching data

## Objectives

- Request JSON with fetch and await and read the parsed body
- Explain why fetch resolves on HTTP error statuses and check response.ok
- Render fetched data into the page safely

## Teaching

`fetch(url)` is the browser's built-in function for sending an HTTP request, and it returns a promise. Spring's `RestClient`, from the Spring Boot course, throws on a 404. You have not been taught how `fetch` behaves yet, so guess.

```
try {
  const res = await fetch("/api/missing");
  console.log("got", res.status);
} catch (err) {
  console.log("caught");
}
```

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

A teammate's loader logs `undefined`. The DevTools Network panel, which lists each request, shows a 200 with a correct JSON body. A missing `await` is a very common review comment.

```
async function loadUser() {
  const res = await fetch("/api/user");
  const user = res.json();
  console.log(user.name);
}
```

## Recap

`fetch` gives a promise for a Response, and `res.json()` a promise for the parsed body: two awaits. `fetch` rejects only on a network error, so check `res.ok` and throw for HTTP failures. Render data with `textContent`, because response data is untrusted.

## Cheat sheet

What is logged?

- `caught`: not correct. `fetch` rejects only on a network error, such as no connection or a server that is switched off; any HTTP status fulfills it.
- Nothing, because the promise stays pending: not correct. The server answered, so the promise does not stay pending.
- `got undefined`: not correct. A response object always has a numeric `status`.
- `got 404`: correct. The `fetch` promise fulfills whenever the server answers. A 404 is a successful HTTP exchange, so you must check the status yourself.

Where to act: Inside `loadBooks`.

Next step: Compare the example with your task: change the function name and the URL, and keep both awaits.

async function loadBooks() { ___ } loadBooks().then((books) => console.log(books.length, books[0].title));

Await fetch for the response, then await res.json() for the parsed body, and return it. The array has 2 books, the first titled Clean Code.

Where to act: After the `await fetch` line.

Next step: Test the `ok` property before reading the body. Include `res.status` in the error message.

async function loadBook(id) { ___ } loadBook(1) .then((book) => console.log(book.title)) .then(() => loadBook(99)) .catch((err) => console.log(err.message));

Await fetch, test res.ok, throw an Error containing res.status when it is false, and otherwise return await res.json(). Book 1 logs Clean Code, and book 99 logs a message containing 404.

Where to act: After you have the parsed array.

Next step: Get the array first, with both awaits from activity 2. Then loop as in the example, using each book's `title`.

async function showBooks() { const list = document.querySelector("#books"); ___ } showBooks();

After reading the JSON, loop over the books, create a list item for each, set textContent from the title, and append it. The title with markup shows literally, and no extra elements are created.

Why is it undefined?

- The server sent JSON without a `name` field, so the bug is in the API: not correct. The Network panel shows the body is right. The bug is on the client.
- It needs `JSON.parse(res)`: not correct. `res` is a Response object, not text. `res.json()` is the right call; it only needs awaiting.
- `user` is a promise, because `res.json()` was not awaited: correct. Reading the body is asynchronous. Without `await`, you read a property from the promise rather than from the data.
- `res.ok` must be checked before `json()` will work: not correct. You should check it, but skipping the check does not cause this.

```
async function getJson(url) {
  const res = await fetch(url);
  // check res.ok here before you read the body
  return res.json();
}
```

## Sources

- MDN: Using the Fetch API, retrieved 2026-11-04
- MDN: Response.json, retrieved 2026-11-04
- WHATWG Fetch standard, retrieved 2026-11-04
- Spring Framework: REST clients, added 2026-11-30

Sources checked on 2026-11-04 and re-checked on 2026-11-30.

## Static interaction alternatives

### predict

### Static alternative

What is logged?

- `caught`: not correct. `fetch` rejects only on a network error, such as no connection or a server that is switched off; any HTTP status fulfills it.
- Nothing, because the promise stays pending: not correct. The server answered, so the promise does not stay pending.
- `got undefined`: not correct. A response object always has a numeric `status`.
- `got 404`: correct. The `fetch` promise fulfills whenever the server answers. A 404 is a successful HTTP exchange, so you must check the status yourself.

### terminal

### Static alternative

Await fetch for the response, then await res.json() for the parsed body, and return it. The array has 2 books, the first titled Clean Code.

### terminal

### Static alternative

Await fetch, test res.ok, throw an Error containing res.status when it is false, and otherwise return await res.json(). Book 1 logs Clean Code, and book 99 logs a message containing 404.

### terminal

### Static alternative

After reading the JSON, loop over the books, create a list item for each, set textContent from the title, and append it. The title with markup shows literally, and no extra elements are created.

### mcq

### Static alternative

Why is it undefined?

- The server sent JSON without a `name` field, so the bug is in the API: not correct. The Network panel shows the body is right. The bug is on the client.
- It needs `JSON.parse(res)`: not correct. `res` is a Response object, not text. `res.json()` is the right call; it only needs awaiting.
- `user` is a promise, because `res.json()` was not awaited: correct. Reading the body is asynchronous. Without `await`, you read a property from the promise rather than from the data.
- `res.ok` must be checked before `json()` will work: not correct. You should check it, but skipping the check does not cause this.
