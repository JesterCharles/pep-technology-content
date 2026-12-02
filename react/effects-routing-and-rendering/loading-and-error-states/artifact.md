# Loading and error states

## Objectives

- Model a request as loading, success and error states and render a distinct screen for each
- Treat a response whose status is outside 200 to 299 as an error by checking response.ok, because fetch does not reject just because the server returned an error status; handle aborted requests and malformed (non-JSON) responses separately
- Show an empty result differently from an error

## Teaching

`fetch` rejects only when the request itself fails. A reply with any status resolves, so check `res.ok`, which is `true` for statuses 200–299.

| How it ended | What fetch does | Where your code finds out |
| --- | --- | --- |
| Reply 200–299 | Resolves, `res.ok` is `true` | Read the body |
| Reply 404 or 500 | Resolves, `res.ok` is `false` | Test `res.ok` yourself |
| No network | Rejects | A `catch` |
| Body not JSON | `res.json()` rejects | A `catch` |
| You called `abort()` | Rejects with an `AbortError` | A `catch`, but it is not a failure (Activity 3) |

Keep one `status` value, such as `'loading'`, `'success'` or `'error'`, rather than separate true/false flags, so a spinner and an error can never show together; render one branch per value.

This card cancels its old request in the cleanup with an `AbortController`, as in the topic on loading data. A cancelled `fetch` rejects with an error named `AbortError`. You cancelled it because a newer request took over, so it is not a failure to show.

An empty list is a success with nothing in it: say so, rather than showing an error or a blank.

## Recap

- Check `res.ok` before you read a reply's body.
- Catch failures into one error status.
- Tell a cancelled request and an empty list apart from an error.

The Quick reference keeps this syntax handy.

## Cheat sheet

Look at east, west and elm in the preview.

east got a reply that refused; west never got a reply at all; elm's reply is not JSON.

function App() { return ( <div> <h3>north</h3> <Reviews shop="north" /> <h3>east</h3> <Reviews shop="east" /> <h3>west</h3> <Reviews shop="west" /> <h3>elm</h3> <Reviews shop="elm" /> </div> ); }

import { useState, useEffect } from 'react'; function Reviews({ shop }) { const [status, setStatus] = useState('loading'); const [reviews, setReviews] = useState([]); useEffect(() => { async function load() { const res = await fetch( '/api/reviews/' + shop ); // TODO: Treat a reply outside 200-299 as an error. setReviews(await res.json()); setStatus('success'); } // TODO: Show the error screen if the request fails. load(); }, [shop]); if (status === 'loading') { return <p>Loading…</p>; } if (status === 'error') { return <p>Could not load.</p>; } return ( <p>Reviews: {reviews.length}</p> ); }

Click acme, then birch straight away, and watch the screen in between.

Then try cedar and birch on their own.

import { useState } from 'react'; const CLIENTS = [ 'acme', 'birch', 'cedar', ]; function App() { const [client, setClient] = useState('acme'); return ( <div> {CLIENTS.map(c => ( <button key={c} onClick={() => setClient(c)}> {c} </button> ))} <Invoices client={client} /> </div> ); }

import { useState, useEffect } from 'react'; function Invoices({ client }) { const [status, setStatus] = useState('loading'); const [list, setList] = useState([]); useEffect(() => { const controller = new AbortController(); async function load() { setStatus('loading'); const res = await fetch( '/api/invoices/' + client, { signal: controller.signal } ); // TODO: Treat a reply outside 200-299 as an error. setList(await res.json()); setStatus('success'); } load().catch(err => { // TODO: Show nothing new for a cancelled request. setStatus('error'); }); return () => controller.abort(); }, [client]); if (status === 'loading') { return <p>Loading…</p>; } if (status === 'error') { return <p>Could not load.</p>; } // TODO: Say "No invoices yet." for an empty list. return ( <p>Invoices: {list.length}</p> ); }

Quick reference Close Cheat sheet Response and error-handling syntax from this topic, with generic examples Command or syntaxWhat it doesExample `res.ok``true` when the status is 200–299`console.log(res.ok, res.status);` `res.status`The reply's status number`` `Server said ${res.status}` `` `try { … } catch (err) { … }`Runs the catch when anything in the try throws, including an awaited promise that rejects`try { await save(); } catch (err) { … }` promise`.catch(`fn`)`Runs fn when the promise rejects`send().catch(showProblem);` `controller.abort()`Cancels the fetch given `controller.signal``return () => controller.abort();`

## Sources

Official sources checked on 2 December 2026.

- MDN: Using the Fetch API (checking response status; canceling a request)
- MDN: Response.ok (value: true for statuses 200–299)
- MDN: Response.json() (exceptions: the body cannot be parsed as JSON)
- MDN: AbortController (abort)
- MDN: AbortSignal (aborting a fetch operation: AbortError)
- react.dev: Reacting to input with state (avoid contradictions between several booleans)
- react.dev: Synchronizing with Effects (fetching data)

## Static interaction alternatives

### predict

Question: the order page fetches /api/orders/99, reads the reply as JSON, passes it to setOrder, and passes any error to setError in a catch. The server answers 404 with a JSON error body. Where does that body end up? Options: the catch runs, so the error state is set; fetch retries the request; the page reloads; the error JSON is stored as the order. Answer: the error JSON is stored as the order. The promise resolves for a 404, so the error body flows into setOrder unless you check res.ok.

### terminal

Editor activity: Reviews.jsx keeps one status value that starts as loading and a reviews list. Its Effect runs an async load function that fetches /api/reviews/ plus the shop, stores the parsed body as the reviews and sets the status to success; load is called with nothing to catch a failure. The component shows Loading…, Could not load. or the number of reviews, one branch per status. App.jsx, shown read-only, shows four shops: north gets a good reply with three reviews, east gets a 500 reply, west's request fails, and elm's reply is not JSON. The task is to treat a reply outside 200-299 as an error and to show the error screen when the request fails, so east, west and elm all reach the error screen.

### terminal

Editor activity: Invoices.jsx keeps one status value and an invoice list. Its Effect creates an AbortController, runs an async load function that sets the status to loading, fetches /api/invoices/ plus the client with the controller's signal, stores the parsed body and sets the status to success; a catch on load sets the status to error, and the cleanup aborts the controller. The component shows Loading…, Could not load. or the number of invoices. App.jsx, shown read-only, has buttons for the clients acme, birch and cedar. acme's reply is slow, birch's list is empty, and cedar's server answers 503. The task is to make cedar's 503 reply show the error screen, to make switching clients never show the error screen, and to make birch's empty list say No invoices yet.
