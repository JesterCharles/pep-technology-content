# Loading data with useEffect

## Objectives

- Fetch data inside an Effect with useEffect and store the result in state
- Set an Effect's dependency array so it re-runs exactly when the values it reads change, and state what an empty array means
- Write an Effect cleanup that ignores or aborts a stale request, and explain why Strict Mode runs Effects twice in development

## Teaching

An Effect runs after React updates the screen. Call `fetch` there and pass the parsed JSON to a state setter; storing it renders the component again with the data. The first render has no data yet, so show `Loading` until it arrives.

The second argument to `useEffect`, the dependency array, decides when the Effect runs again:

| Second argument | When the Effect runs |
| --- | --- |
| none | After every render |
| `[]` | Once, after the component first appears (mounts) |
| `[ticketId]` | After mount, and again when `ticketId` changes |

List every prop and state value the Effect reads. A value it does not read only adds runs. This practice editor uses a fake `fetch`, so nothing leaves the browser.

An Effect can return a cleanup function. React runs it before the Effect runs again, and when the component leaves the screen (unmounts):

```
useEffect(() => {
  const id = setInterval(poll, 5000);
  return () => clearInterval(id);
}, []);
```

In development, Strict Mode (the app wrapped in `<StrictMode>`) runs one extra setup and cleanup cycle before the real setup, to expose Effects that have no cleanup. It does not happen in production. A correct Effect with a cleanup looks the same to the user either way.

Replies can arrive in any order. Open person 1, switch to person 2, and a slow reply for person 1 can land last and overwrite the screen. Fix it in the cleanup, which runs before the next run:

```
let ignore = false;
fetchResults(query).then(json => {
  if (!ignore) setResults(json);
});
return () => { ignore = true; };
```

An `AbortController` cleanup works too: `abort()` makes the old `fetch` reject with an `AbortError`, so catch it and ignore it.

## Recap

- Fetch in an Effect and store the parsed JSON in state.
- List in the dependency array what the Effect reads.
- Return a cleanup so a stale reply is ignored, which Strict Mode tests in development.

The Quick reference keeps this syntax handy.

## Cheat sheet

Press Next ticket and Theme in the preview and watch the Requests line.

Which value is the URL built from?

import { useState } from 'react'; // requests() counts this page's practice requests. function App() { const [id, setId] = useState(7); const [theme, setTheme] = useState('light'); function nextTicket() { setId(id + 1); } function flipTheme() { setTheme(theme === 'light' ? 'dark' : 'light'); } return ( <div> <button onClick={nextTicket}> Next ticket </button> <button onClick={flipTheme}> Theme </button> <Ticket ticketId={id} theme={theme} /> <p>Requests: {requests()}</p> </div> ); }

import { useState, useEffect } from 'react'; function Ticket({ ticketId, theme }) { const [ticket, setTicket] = useState(null); useEffect(() => { // TODO: Load /api/tickets/ plus the id into state. // TODO: Load again only when the ticket shown changes. }); if (!ticket) { return <p>Loading</p>; } return ( <article className={theme}> {ticket.title} </article> ); }

Press Show person 2 right after the card appears, and watch who ends on screen.

Then let each run of the Effect know when it is out of date.

import { useState } from 'react'; function App() { const [id, setId] = useState(1); function showSecond() { setId(2); } return ( <div> <button onClick={showSecond}> Show person 2 </button> <Assignee personId={id} /> </div> ); }

import { useState, useEffect } from 'react'; function Assignee({ personId }) { const [person, setPerson] = useState(null); useEffect(() => { // TODO: Load /api/people/ plus the id into state. // TODO: Make a late reply for an old person do nothing. // TODO: Load again when another person must show. }, []); if (!person) { return <p>Loading</p>; } return <p>{person.name}</p>; }

Quick reference Close Cheat sheet useEffect syntax from this topic, with generic examples Command or syntaxWhat it doesExample `useEffect(`fn`, [a, b])`Runs fn after render, and again when `a` or `b` changes`useEffect(() => { … }, [query]);` `useEffect(`fn`, [])`Runs once, after the component first appears`useEffect(() => { … }, []);` `return () => { … };`Cleanup: runs before the next run and on unmount`return () => clearInterval(id);` `await res.json()`Reads the reply body as JSON`const data = await res.json();` `<StrictMode>`In development, runs each Effect's setup and cleanup one extra time`<StrictMode><App /></StrictMode>`

## Sources

Official sources checked on 2 December 2026.

- react.dev: useEffect (parameters: dependencies; fetching data with Effects; "My Effect runs twice when the component mounts"; "My Effect keeps re-running in an infinite cycle")
- react.dev: Synchronizing with Effects (specify the Effect dependencies; add cleanup if needed; how to handle the Effect firing twice in development; don't use refs to prevent Effects from firing; fetching data)
- react.dev: StrictMode (fixing bugs found by re-running Effects in development)
- MDN: AbortController (instance methods: abort)

## Static interaction alternatives

### predict

Question: inside a teammate's Alerts component, an Effect with no dependency array fetches /api/alerts and stores the parsed list with setList; the component shows the list's length. What happens once it is on screen? Options: it never fetches, because an Effect needs an array to start; it fetches once and shows the count; it fetches again after every render, without end; React rejects it as a syntax error. Answer: it fetches again after every render, without end. No array means it runs after each render, and storing a new array renders again.

### terminal

Editor activity: Ticket.jsx holds ticket state that starts as null and shows Loading until a ticket is stored, then the ticket's title in an article styled by the theme prop. Its Effect is empty and has no second argument. App.jsx, shown read-only, renders Ticket with ticketId 7 and a theme, a Next ticket button that adds 1 to the id, a Theme button, and a line counting the practice requests. The task is to load /api/tickets/ plus the id into state inside the Effect, so the card shows ticket 7's title after its reply, and to make the Effect run again only when the ticket shown changes: Next ticket loads the new ticket and Theme sends no request.

### mcq

Question: the Network tab shows each ticket request twice, only in development. What should the Effect have so this is harmless? Options: a ref flag that skips the second run; remove StrictMode; a cleanup that ignores or cancels the earlier request; remove the dependency array. Work it out from what a cleanup does in the reading.

### terminal

Editor activity: Assignee.jsx holds person state that starts as null and shows Loading until a person is stored, then the person's name. Its Effect is empty and has an empty dependency array. App.jsx, shown read-only, renders Assignee with personId 1 and a Show person 2 button. In the preview, person 1's reply is slow and person 2's is quick. The task is to load /api/people/ plus the id into state, so the card replaces Loading with the person's name; to make a late reply for an old person do nothing, so person 1's late reply changes nothing after a switch; and to make Show person 2 send a new request.
