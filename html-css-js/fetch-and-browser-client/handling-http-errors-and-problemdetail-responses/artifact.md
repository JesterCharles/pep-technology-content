# Handling HTTP errors and ProblemDetail responses

## Objectives

- Distinguish a network failure from an HTTP error response in fetch code
- Read the type, title, status and detail members of an application/problem+json response
- Show the learner-facing message that matches a 4xx or 5xx response

## Teaching

A network failure rejects the `fetch` promise. An HTTP error fulfills it with `ok` false. In the Spring Boot course, `ProblemDetail` sent errors as RFC 9457 problem details: JSON of content type `application/problem+json` with `type`, `title`, `status`, `detail` and `instance`.

`title` summarizes the kind of problem, and `detail` explains this occurrence. Do not assume every error body is JSON: a gateway (a server in front of your API) may send HTML.

A loader that handles three outcomes separates success, a described failure, and everything else.

```
const res = await fetch("/api/users/" + id);
const type = res.headers.get("content-type") || "";
if (type.includes("application/problem+json")) {
  const problem = await res.json();
  // problem.title, problem.detail, problem.status
}
```

Return a small result object, so the caller decides what to show. On the Spring side, your `@ExceptionHandler` methods returned this body as a `ProblemDetail`.

The message should help the person do something next. Client errors (4xx) usually mean they can act, while server errors (5xx) are not their fault. RFC 9110 defines these meanings: 400 is a bad request, 401 means authentication is needed, 403 means refused, and 404 means not found.

A rejection means nothing arrived, so point to the connection and offer a retry.

“401 or 403?” is a classic interview question; Spring Security sends both.

A page shows "No connection" during a backend outage, and users are confused because their connection works. The gateway is answering 502 with an HTML page. `fetch` fulfills, so the failure is not in the request: it is `res.json()`, which tries to parse HTML, rejects, and lands in the `catch` that blames the network. The page should tell users the server failed, and say "No connection" only when no answer arrives.

## Recap

- A rejection means no response arrived. An HTTP error fulfills with `ok` false, and you read it yourself.
- RFC 9457 problem details carry `type`, `title`, `status` and `detail` as `application/problem+json`, but check the content type first because not every error body is JSON.
- Check `res.ok` before `res.json()`, and choose each message by who can act next.

The Quick reference keeps this syntax handy.

## Cheat sheet

The readout for the 502 scenario.

Note the content type, and consider what `res.json()` would do with that body.

A 200 reaches the success branch. A 404 fulfills with ok false and a problem body you can read. A 502 with HTML fulfills with ok false, and res.json() would reject, so check the content type first. A switched-off server rejects fetch with a TypeError.

After the `await fetch` line.

Handle `res.ok` first and return early. The remaining code only sees failures.

Another hint Hint 2 of 2 for Activity 3

Where you handle failures.

Read the content type header before calling `res.json()`, so an HTML body never reaches the parser.

async function loadOrder(id) { const res = await fetch("/api/orders/" + id); // TODO: On success, return ok true and // the parsed data. // TODO: On failure, return ok false. A // problem+json body gives its title, // status and detail; anything else // gives "Server error" and the status. } loadOrder(404).then((r) => console.log(r));

After the fetch, if res.ok return { ok: true, data: await res.json() }. If the content-type includes application/problem+json, parse it and return { ok: false, title, status, detail }. Otherwise return { ok: false, title: "Server error", status: res.status } without parsing the body.

The rows with 401 and 403.

Ask whether the server knows who the user is yet. One status means it does not; the other means it does, and still refuses.

- 400 with detail naming a blank field: Show the problem detail so they can fix the input. The person can correct this, and the detail says how.
- 401 on a protected page: Ask them to sign in. 401 means the request lacks valid authentication.
- 403 for a signed-in user: Say they do not have permission. The server knows who they are and refuses. Signing in again will not help.
- 503 from the API: Apologize and suggest trying again later. This is a server-side condition, so do not blame the person.
- fetch rejects with a TypeError: Say the server cannot be reached and offer a retry. No response arrived, so no status or detail exists.

The line under the TODO.

The 502 body is HTML, so `res.json()` throws. Check `res.ok` before it, log, and stop.

async function showOrder(id) { try { const res = await fetch("/api/orders/" + id); // TODO: Output must show "Server // error 502" for order 8. const data = await res.json(); console.log("order", data.id); } catch (err) { console.log("No connection"); } } showOrder(7).then(() => showOrder(8));

After the fetch, test res.ok. When it is false, log "Server error" with res.status and return before res.json(). Order 7 then logs order 7, and the 502 for order 8 logs Server error 502 instead of the connection message.

Quick reference Close Cheat sheet Error handling pieces from this topic, with generic examples SyntaxWhat it doesExample `fetch` rejectsNo response arrived at all`catch (err) { /* offer a retry */ }` `res.ok` falseA response arrived: read it yourself`if (!res.ok) { /* handle */ }` `res.headers.get("content-type")`Tells you whether the body is a problem`type.includes("problem+json")` `title`, `detail`, `status`Fields of a ProblemDetail body`const { title, detail } = await res.json()`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Response.ok
- Spring Framework: Error responses
- RFC 9110: HTTP semantics
- RFC 9457: Problem Details for HTTP APIs

## Static interaction alternatives

### predict

Question: the code awaits fetch("/api/orders"), logs "status" and res.status, and logs "no response" in a catch. What does it log when the API answers 500, and when the server is off? Options: both log no response; 500 logs status 500 and server off logs no response; both log a status; 500 logs no response and server off logs status 0. Answer: 500 logs status 500, and server off logs no response. A 500 is a response, so fetch fulfills; with the server off there is no response, so fetch rejects.

### explore

A 200 reaches the success branch. A 404 fulfills with ok false and a problem body you can read. A 502 with HTML fulfills with ok false, and res.json() would reject, so check the content type first. A switched-off server rejects fetch with a TypeError.

### terminal

After the fetch, if res.ok return { ok: true, data: await res.json() }. If the content-type includes application/problem+json, parse it and return { ok: false, title, status, detail }. Otherwise return { ok: false, title: "Server error", status: res.status } without parsing the body.

### explore

- 400 with detail naming a blank field: Show the problem detail so they can fix the input. The person can correct this, and the detail says how.
- 401 on a protected page: Ask them to sign in. 401 means the request lacks valid authentication.
- 403 for a signed-in user: Say they do not have permission. The server knows who they are and refuses. Signing in again will not help.
- 503 from the API: Apologize and suggest trying again later. This is a server-side condition, so do not blame the person.
- fetch rejects with a TypeError: Say the server cannot be reached and offer a retry. No response arrived, so no status or detail exists.

### terminal

After the fetch, test res.ok. When it is false, log "Server error" with res.status and return before res.json(). Order 7 then logs order 7, and the 502 for order 8 logs Server error 502 instead of the connection message.
