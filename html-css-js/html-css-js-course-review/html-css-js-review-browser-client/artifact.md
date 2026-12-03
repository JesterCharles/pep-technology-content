# Review scenarios: DOM, async and the browser client

## Objectives

- Choose the list code that keeps visitor text inert and handles clicks with one delegated listener, using event.target, event.currentTarget and closest correctly
- Predict the output order of an async function, a promise callback and a timer callback around plain code
- Choose the fetch handling that separates a success, a problem details error, another HTTP error and a network failure, and shows each its matching message

## Teaching

Revisit: Selecting and changing the DOM; Events and event bubbling; Preventing cross-site scripting.

Two bugs were reported. Clicking Like, on its word or on its heart icon, does nothing. And a review whose text is `<a href="#" onmouseover="stealData()">spoiler</a>` runs `stealData` for every reader who hovers over it.

```
// <ul id="reviews"></ul>
const list = document.querySelector("#reviews");

function addReview(review) {   // review.text was written by a visitor
  list.innerHTML += "<li data-id='" + review.id + "'><button class='like'><span class='icon'></span> Like</button> " + review.text + "</li>";
}

list.addEventListener("click", (event) => {
  if (event.target.matches("li")) {
    like(event.target.dataset.id);
  }
});
```

Built as elements in an option means: each item is created with `createElement`, its `data-id` is set with `setAttribute` and the review text with `textContent`.

Revisit: Promises; async and await; The event loop.

The shelf loader mixes plain code, an `async` function, a promise callback and a timer.

```
async function loadShelf() {
  console.log("A");
  const books = await Promise.resolve(["Dune", "Emma"]);
  console.log("B");
  return books.length;
}

console.log("C");
setTimeout(() => console.log("D"), 0);
loadShelf().then((n) => console.log("E", n));
console.log("F");
```

Calling an `async` function runs its body at once, up to its first `await`, then returns a promise.

Interviewers often ask for exactly this log order.

Revisit: Fetching data; Handling HTTP errors and ProblemDetail responses; Fixing CORS: Spring Security config vs Vite dev proxy.

Posting a review calls the Spring Boot API. In development, `VITE_API_URL` is `/api` and the Vite dev proxy forwards `/api` to Spring Boot, so the page and API share one origin and CORS never blocks a response here.

```
const API = import.meta.env.VITE_API_URL;

async function saveReview(review) {
  try {
    const res = await fetch(API + "/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(review),
    });
    // the change goes here, before the body is read
    const saved = await res.json();
    addReview(saved);
    showMessage("Saved");
  } catch (err) {
    showMessage("Check your internet connection");
  }
}
```

Two bug reports came in:

1. An empty review gets 400 from the API's exception handler, typed `application/problem+json`, with `title` `Bad Request` and `detail` `Review text must not be blank`. Yet the page says Saved and adds an empty review.
2. During a backend outage, the Vite proxy cannot reach Spring Boot and answers 502 with an empty plain-text body, and the page tells people to check their internet connection, although it is fine.

Choose the code for the comment's place: a stored review is added, a problem response says what to fix, another error gets a server message, and only a network failure mentions the connection.

## Recap

- Insert untrusted data as text with `textContent`, or with `setAttribute` on a harmless attribute such as a `data-` attribute (never an event handler, `href` or `src`); `innerHTML` and `insertAdjacentHTML` parse it as HTML.
- In a delegated listener, `event.target` is where the click started and `event.currentTarget` is the element with the listener; `closest` walks up from the target to the item.
- Calling an `async` function runs it up to its first `await`; the rest waits as a microtask. Plain code finishes, then all microtasks, then the next task such as a timer.
- `fetch` rejects when no response can be read: a network failure, or a cross-origin response that CORS blocks. Otherwise it fulfills, even on 400 or 502, so check `res.ok` before reading the body, read problem details only when the type says so, and show `detail` for what to fix.

The Quick reference keeps this syntax handy.

## Cheat sheet

The listener's `if` line and the `innerHTML` line.

For the first bug, ask which element `event.target` is when someone clicks the word Like, and which when they click the heart icon. For the second, ask whether the review text is parsed as HTML or inserted as text.

Another hint Hint 2 of 2 for Activity 2

How each option builds the item and how its listener finds the item.

For each option, ask whether the review text passes through anything that builds elements from a string. Then follow a click on the heart icon through each listener and see whether it still reaches the item's `data-id`.

- Built as elements. Listener: `if (event.target.matches("button.like"))`, call `like(event.target.closest("li").dataset.id)`.: not correct. A click on the word Like has the button as its target, so that works, but a click on the heart icon has the `span` as its target. `matches` is then `false` and nothing happens. `closest` walks up from wherever the click started.
- Keep building the string, but insert it with `list.insertAdjacentHTML("beforeend", ...)`. Listener: `const button = event.target.closest("button.like")`; return if it is `null`; call `like(button.closest("li").dataset.id)`.: not correct. `insertAdjacentHTML` parses its string as HTML just like `innerHTML`, so the link's `onmouseover` handler is still created and runs. Visitor text must go in as text.
- Built as elements. Listener: call `like(event.currentTarget.dataset.id)`.: not correct. In a delegated listener, `event.currentTarget` is the element whose listener is running: the `ul`, which has no `data-id`. So every Like calls `like(undefined)`. The item is found from `event.target`.
- Built as elements. Listener: `const button = event.target.closest("button.like")`; return if it is `null`; call `like(button.closest("li").dataset.id)`.: correct. `textContent` keeps visitor text inert, so the link shows as plain text, and `setAttribute` on a `data-` attribute stores only a value. Wherever the click starts, on the word or the icon, `closest` walks up from `event.target` to the button, then to its item. One listener on the list also covers items added later.

The line that calls `loadShelf()`.

Say which of its lines run during the call itself, before the caller reaches `console.log("F")`, and which wait.

Another hint Hint 2 of 2 for Activity 3

The queues after the plain code ends.

Put each waiting piece in its queue: the rest of `loadShelf` after the `await` (it waits even when the promise is already fulfilled), the `then` callback, and the timer callback. Recall which queue is emptied completely before the next task runs.

- ```
  C
  F
  A
  B
  E 2
  D
  ```
  : not correct. An `async` function is not postponed: the call runs its body at once up to the `await`, so A prints before the caller reaches F.
- ```
  C
  A
  F
  B
  E 2
  D
  ```
  : correct. C is plain code. Calling `loadShelf` prints A and pauses at `await`, so F is next. Then the microtasks: the rest of `loadShelf` prints B and fulfills its promise with 2, so the `then` callback prints E 2. The timer task prints D last.
- ```
  C
  A
  B
  F
  E 2
  D
  ```
  : not correct. `await` always pauses the function, even on a promise that is already fulfilled. The rest of the body is queued as a microtask, so F prints before B.
- ```
  C
  A
  F
  D
  B
  E 2
  ```
  : not correct. Which queue does the timer callback wait in, and which queue is emptied completely first?

The line that reads the body with `res.json()`.

Decide what `fetch` does when the server answers 400 or 502: does it reject and jump to `catch`, or fulfill with a response? Then ask what `res.json()` does with a body that is not JSON.

Another hint Hint 2 of 2 for Activity 4

The branch each option takes when `res.ok` is `false`.

Follow the 400 and the 502 through each option and see which message each one ends with. Then read the 400 body in the report: which member's value would tell the reviewer what to change?

- ```
  if (!res.ok) {
    throw new Error("Request failed: " + res.status);
  }
  ```
  : not correct. Checking `res.ok` first is right, but throwing sends the 400 and the 502 into the same `catch` as a network failure, so both blame the connection, although a response did arrive.
- ```
  const body = await res.json();
  if (body.detail) {
    showMessage(body.detail);
    return;
  }
  ```
  : not correct. It parses before checking the status, so the 502's empty plain-text body makes `res.json()` reject and the page still blames the connection. Worse, a successful save then reads the same body a second time, which a body cannot allow, so it lands in `catch` too.
- ```
  if (!res.ok) {
    const type = res.headers.get("content-type") || "";
    if (type.includes("application/problem+json")) {
      const problem = await res.json();
      showMessage(problem.detail);
    } else {
      showMessage("The server had a problem. Try again later.");
    }
    return;
  }
  ```
  : correct. `fetch` fulfills on 400 and 502, so the status is checked before the body is read. A problem details body is parsed and its `detail` says what to fix. Any other error, such as the proxy's plain-text 502, gets a server message without parsing, and a network failure still reaches the connection message in `catch`.
- ```
  if (!res.ok) {
    const type = res.headers.get("content-type") || "";
    if (type.includes("application/problem+json")) {
      const problem = await res.json();
      showMessage("Error: " + problem.title);
    } else {
      showMessage("The server had a problem. Try again later.");
    }
    return;
  }
  ```
  : not correct. `title` only names the kind of problem, so the person sees "Error: Bad Request" and still does not know what to fix.

Quick reference Close Cheat sheet Browser-client syntax from this review, with generic examples SyntaxWhat it doesExample el`.textContent`Sets the text of an element`li.textContent = note.text` `event.target.closest(`selector`)`Finds the nearest element that matches a selector`event.target.closest("li")` `await` and `.then`Wait for a promise before continuing`const data = await load()` `res.ok`Whether the response status is in the success range`if (!res.ok) { /* handle */ }`

## Sources

Claims on this page were checked against these official sources, retrieved 2026-11-09.

- MDN: Event.target
- MDN: Event.currentTarget
- MDN: Element.closest()
- MDN: Element.innerHTML
- MDN: Element.insertAdjacentHTML()
- MDN: Node.textContent
- MDN: async function
- MDN: Using microtasks
- WHATWG HTML: Web application APIs
- MDN: Element.setAttribute()
- Vite: server.proxy
- Vite 8.3.6 source: proxy middleware
- MDN: Using the Fetch API
- MDN: Response.ok
- RFC 9457: Problem Details for HTTP APIs
- Spring Framework: Error Responses
- Vite: Env Variables and Modes

## Static interaction alternatives

### mcq

- Built as elements. Listener: `if (event.target.matches("button.like"))`, call `like(event.target.closest("li").dataset.id)`.: not correct. A click on the word Like has the button as its target, so that works, but a click on the heart icon has the `span` as its target. `matches` is then `false` and nothing happens. `closest` walks up from wherever the click started.
- Keep building the string, but insert it with `list.insertAdjacentHTML("beforeend", ...)`. Listener: `const button = event.target.closest("button.like")`; return if it is `null`; call `like(button.closest("li").dataset.id)`.: not correct. `insertAdjacentHTML` parses its string as HTML just like `innerHTML`, so the link's `onmouseover` handler is still created and runs. Visitor text must go in as text.
- Built as elements. Listener: call `like(event.currentTarget.dataset.id)`.: not correct. In a delegated listener, `event.currentTarget` is the element whose listener is running: the `ul`, which has no `data-id`. So every Like calls `like(undefined)`. The item is found from `event.target`.
- Built as elements. Listener: `const button = event.target.closest("button.like")`; return if it is `null`; call `like(button.closest("li").dataset.id)`.: correct. `textContent` keeps visitor text inert, so the link shows as plain text, and `setAttribute` on a `data-` attribute stores only a value. Wherever the click starts, on the word or the icon, `closest` walks up from `event.target` to the button, then to its item. One listener on the list also covers items added later.

### mcq

- ```
  C
  F
  A
  B
  E 2
  D
  ```
  : not correct. An `async` function is not postponed: the call runs its body at once up to the `await`, so A prints before the caller reaches F.
- ```
  C
  A
  F
  B
  E 2
  D
  ```
  : correct. C is plain code. Calling `loadShelf` prints A and pauses at `await`, so F is next. Then the microtasks: the rest of `loadShelf` prints B and fulfills its promise with 2, so the `then` callback prints E 2. The timer task prints D last.
- ```
  C
  A
  B
  F
  E 2
  D
  ```
  : not correct. `await` always pauses the function, even on a promise that is already fulfilled. The rest of the body is queued as a microtask, so F prints before B.
- ```
  C
  A
  F
  D
  B
  E 2
  ```
  : not correct. Which queue does the timer callback wait in, and which queue is emptied completely first?

### mcq

- ```
  if (!res.ok) {
    throw new Error("Request failed: " + res.status);
  }
  ```
  : not correct. Checking `res.ok` first is right, but throwing sends the 400 and the 502 into the same `catch` as a network failure, so both blame the connection, although a response did arrive.
- ```
  const body = await res.json();
  if (body.detail) {
    showMessage(body.detail);
    return;
  }
  ```
  : not correct. It parses before checking the status, so the 502's empty plain-text body makes `res.json()` reject and the page still blames the connection. Worse, a successful save then reads the same body a second time, which a body cannot allow, so it lands in `catch` too.
- ```
  if (!res.ok) {
    const type = res.headers.get("content-type") || "";
    if (type.includes("application/problem+json")) {
      const problem = await res.json();
      showMessage(problem.detail);
    } else {
      showMessage("The server had a problem. Try again later.");
    }
    return;
  }
  ```
  : correct. `fetch` fulfills on 400 and 502, so the status is checked before the body is read. A problem details body is parsed and its `detail` says what to fix. Any other error, such as the proxy's plain-text 502, gets a server message without parsing, and a network failure still reaches the connection message in `catch`.
- ```
  if (!res.ok) {
    const type = res.headers.get("content-type") || "";
    if (type.includes("application/problem+json")) {
      const problem = await res.json();
      showMessage("Error: " + problem.title);
    } else {
      showMessage("The server had a problem. Try again later.");
    }
    return;
  }
  ```
  : not correct. `title` only names the kind of problem, so the person sees "Error: Bad Request" and still does not know what to fix.
