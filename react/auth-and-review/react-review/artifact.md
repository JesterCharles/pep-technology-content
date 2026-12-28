# React review

## Objectives

- Apply components, props, state, effects, routing, forms and context together on short mixed problems, including every re-render trigger taught (a state update, a parent re-render and a changed context value)
- Diagnose common React bugs (mutated state, a missing or unstable key, a wrong dependency array, an unhandled error status) and name the fix

## Teaching

Most React bugs fall into a few families: mutated state (screen stays stale), unstable keys (state lands on the wrong row), wrong dependency array (stale data, or endless fetching), and unhandled error status (error body treated as data). Name the family first, and the fix usually follows.

An Effect's dependency array must match what it reads. With no array, it runs after every render; with `[]`, once (twice in development's Strict Mode); with values, when they change. A fetch that stores a new object in state after every render is a loop.

Good React code has one owner for each value, and data flowing down through props or context, with events flowing back up. Forms are controlled, Effects sync with the outside, and the server enforces the rules.

Rendering a list needs a stable key from the data. Toggling one item needs a new array and a new object for that item, not an assignment into state. For example, pinning one note held in state, and keying a list row:

```
setNote({ ...note, pinned: !note.pinned });
<li key={note.id}>
```

Work one bug at a time: Problems reports what the practice runtime sees, and the check then clicks a row.

## Recap

- Three things re-render a component: a state update, a parent re-render, and a changed context value.
- Common bugs come in families: mutated state leaves the screen stale, so make new objects; unstable keys put state on the wrong row, so use stable ids; a wrong dependency array leaves stale data or endless requests, so list what the Effect reads; and an unhandled status treats errors as data, so check `res.ok`.

The Quick reference keeps these forms handy.

## Cheat sheet

The `key` prop on the `li`.

Which property of a todo belongs to that item, however the list changes?

Another hint Hint 2 of 2 for Activity 5

The body of `toggle`.

Build a new array in which one item is replaced by a copy with done flipped. You have done this in Updating state immutably.

import { useState } from 'react'; function Todos() { const [todos, setTodos] = useState([ { id: 'a', title: 'Learn', done: false }, { id: 'b', title: 'Build', done: false }, ]); function toggle(id) { // TODO: Build new state, not an edit of state. const todo = todos.find(t => t.id === id); todo.done = !todo.done; setTodos(todos); } return ( <ul> {todos.map((t, i) => ( // TODO: Key each row from its data. <li key={i}> <button onClick={() => toggle(t.id)} > {t.title}:{' '} {t.done ? 'done' : 'open'} </button> </li> ))} </ul> ); }

Quick reference Close Cheat sheet React patterns from this review, with generic examples Command or syntaxWhat it doesExample setList`([...`list`,` item`])`Sets state to a new array instead of changing the old one`setTags([...tags, 'new']);` set`({ ...`obj`,` key`:` value `})`Sets state to a copy with one property changed`setNote({ ...note, pinned: true });` `key={`item`.id}`Gives each list row an identity that comes from its data`<Row key={order.id} />` `useEffect(`fn`, [`deps`])`Runs after a render in which a listed value changed`useEffect(() => { load(page); }, [page]);` `if (!res.ok)`Handles a non-2xx status before reading the body`if (!res.ok) throw new Error(res.status);` `useContext(`Ctx`)`Reads the nearest provider value; a changed value re-renders the reader`const theme = useContext(ThemeContext);`

## Sources

Official sources checked on 2 December 2026.

- MDN: Response.ok (Value)
- react.dev: Rendering lists (Keeping list items in order with key)
- react.dev: Updating arrays in state (Updating arrays without mutation)
- react.dev: useEffect (Troubleshooting)
- react.dev: Versions (Latest version: 19.3)

## Static interaction alternatives

### predict

Question: which list names all three things that make a React component render again? Options: a state update, a changed local variable, and a parent re-render; a click, a scroll and a fetch; a state update, a mutated array in state, and a changed context value; a state update, a parent re-render, and a changed context value. Commit to one, then read Activity 2.

### mcq

Question: a failed save shows undefined in the list, because the code calls res.json() and adds the result without looking at the status. Which bug family and fix match? Options: mutated state, pass a new array; wrong dependency array, list what it reads; unhandled status, check res.ok first; unstable key, use a stable id. Work it out from the four families in the reading.

### mcq

Question: an Effect runs fetch('/api/items/' + id), parses the JSON and calls setItem, with no dependency array, and the Network tab shows the same request over and over. What is the correct fix? Options: wrap the component in memo; add [id] as the dependency array; add an empty array; remove the setItem call. Work it out from the dependency-array rules in the reading.

### mcq

Question: a deep toolbar and every screen need the signed-in user, which changes on login and logout. Where should it live? Options: in state near the top, shared through context and read with useContext; in local state in the toolbar; in a plain global variable; passed down by props through every layer, including layers that never use it. Work it out from the one-owner rule in the reading.

### terminal

Practice editor holding a Todos component with two todos, Learn and Build, each with an id, a title and a done flag, shown as a list of buttons that read like Learn: open. The li key is the map index, and the toggle function changes the todo found in state and passes the same array to the setter, so clicking does nothing. Two TODO comments mark the key and the toggle body. Task: give each row a key from its data, and make toggle build new state instead of changing the state it already has, keeping the button text format.
