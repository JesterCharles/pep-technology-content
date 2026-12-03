# Custom hooks

## Objectives

- Extract repeated stateful logic, such as loading data, into a custom hook whose name starts with use
- Explain that each component calling a custom hook gets its own independent state
- Decide when a plain function is enough instead of a custom hook, because it calls no Hooks

## Teaching

A custom Hook is your own function whose name starts with `use` and a capital letter, and which calls other Hooks. React's tools, such as its linter, then apply the Rules of Hooks to it: call Hooks only at the top level of a component or another Hook. An example adapted from react.dev:

```
function useOnlineStatus() {
  const [online, setOnline] = useState(true);
  // …logic…
  return online;
}
```

Each component that calls it gets its own state.

Make it a Hook only if it calls Hooks. A helper that just turns its inputs into a result stays a plain function: it can be called anywhere, even in a condition or a loop, and needs no `use` prefix.

A Hook can hold an Effect too. Whatever differs between callers, here the url, becomes a parameter, and the Effect lists it in its array so a new url loads again.

## Recap

- Write a `use` function that calls Hooks.
- Know that callers of a Hook share its logic, not its state.
- Keep a helper that calls no Hooks a plain function.

The Quick reference keeps this syntax handy.

## Cheat sheet

Flip both buttons in the preview first.

The only difference between Bulb and Fan is the starting value, so that becomes the Hook's parameter.

function App() { return ( <main> <Bulb /> <Fan /> </main> ); }

import { useState } from 'react'; // TODO: Write useToggle(initial) here. function Bulb() { // TODO: Use useToggle here, and the same way in Fan. const [on, setOn] = useState(false); function flip() { setOn(!on); } return ( <button onClick={flip}> Bulb: {on ? 'on' : 'off'} </button> ); } function Fan() { const [on, setOn] = useState(true); function flip() { setOn(!on); } return ( <button onClick={flip}> Fan: {on ? 'on' : 'off'} </button> ); }

Everything the two components repeat moves into the Hook.

The url, which differs, becomes its parameter.

function App() { return ( <main> <Weather /> <News /> </main> ); }

import { useState, useEffect } from 'react'; // TODO: Write useJson(url): load url, return its data. function Weather() { // TODO: Load the weather through useJson instead. const [info, setInfo] = useState(null); useEffect(() => { fetch('/api/weather') .then(res => res.json()) .then(setInfo); }, []); if (!info) { return <p>Loading…</p>; } return <p>{info.temp} °C</p>; } function News() { // TODO: Load the news through useJson instead. const [info, setInfo] = useState(null); useEffect(() => { fetch('/api/news') .then(res => res.json()) .then(setInfo); }, []); if (!info) { return <p>Loading…</p>; } return <p>{info.headline}</p>; }

Quick reference Close Cheat sheet Custom Hook syntax from this topic, with generic examples Command or syntaxWhat it doesExample `function use`Name`(…) { … }`A custom Hook: its name starts with `use` and a capital, and it calls other Hooks`function useOnlineStatus() { … }` `const x = use`Name`(`arg`);`Calls the Hook; each caller gets its own state`const online = useOnlineStatus();` `return [a, b];` / `return { a, b };`A Hook returns whatever its callers need`return { step, next };` plain functionFor a helper that calls no Hooks`function initials(name) { … }`

## Sources

Official sources checked on 2 December 2026.

- react.dev: Reusing logic with custom Hooks (Hook names always start with use; custom Hooks let you share stateful logic, not state itself; should all functions called during rendering start with the use prefix?; the useData fetching example)
- react.dev: Rules of Hooks (only call Hooks at the top level)

## Static interaction alternatives

### predict

Question: useTaps keeps taps in state starting at 0 and returns it with a tap function that adds 1. Red calls useTaps() and shows taps on a button; Red was tapped twice. Then Blue, which also calls useTaps(), appears on screen. What does Blue start at? Options: 2, because it picks up Red's taps; 0; 1; an error, because one Hook serves one component. Answer: 0. Blue's call runs useState(0) afresh, so Blue starts from the initial value, whatever Red has done.

### terminal

Editor activity: useToggle.jsx has two components that repeat the same toggle code. Bulb keeps an on value in state that starts false, Fan keeps one that starts true, and each has a flip function that sets the opposite value and a button that reads its name and on or off. App.jsx, shown read-only, renders Bulb and Fan. The task is to write useToggle(initial), which keeps the value in state and returns it with a way to flip it, and to make Bulb and Fan both call it, so Bulb starts off, Fan starts on, and each button flips only itself.

### mcq

Question: a teammate wants to turn every shared helper into a custom Hook. Which one should stay a plain function? Options: loads a user's orders when the page opens; keeps the window width, updated on resize; adds tax to a price and returns the total; remembers whether a panel is open. Work it out from whether each helper calls Hooks.

### terminal

Editor activity: Feeds.jsx has two components that repeat the same loading code. Weather keeps info in state that starts as null, fetches /api/weather in an Effect with an empty dependency array, stores the parsed JSON, and shows Loading… until it arrives, then the temperature. News does the same with /api/news and shows the headline. App.jsx, shown read-only, renders Weather and News. The task is to write useJson(url), which loads url and returns its data, null until it arrives, and to make Weather and News each get their data from it.
