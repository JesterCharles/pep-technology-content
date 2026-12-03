# Rendering lists with keys

## Objectives

- Render an array of data as a list of JSX elements with map, and show a subset with filter
- Choose a stable, unique key from the data and explain why an array index attaches state to the wrong item after reordering and a random key loses it

## Teaching

To render a list, turn your data into JSX with `map`, the array method from the JavaScript fundamentals module. Use `filter` first to show a subset. Each element that `map` returns needs a key from the data.

```
const unread = books.filter(b => !b.read);
<ul>{unread.map(b => <li key={b.isbn}>{b.name}</li>)}</ul>
```

Parentheses return JSX directly from an arrow function. With curly braces, you must write `return`.

A key tells React which item is which between renders. State belongs to the key, not to the position.

| Key | After a reorder |
| --- | --- |
| `index` | State stays with the position, so it lands on another item |
| `item.id` | State follows the item |
| `Math.random()` | A new key on every render, so the state is lost |

Two rules decide a key: unique among siblings (the rows of one list), and stable across renders. If your data has no id, create one when the item is created and store it with the item, not during render.

## Recap

- Narrow an array with `filter`, then turn each item into an element with `map`.
- Key each element with a value from the data that is unique among its siblings and stable across renders.
- Explain why an index key leaves state on the wrong item after a reorder, and a random key loses it.

The Quick reference keeps this syntax handy.

## Cheat sheet

Start at the `open` line, then the TODOs inside the `ul`.

You need two steps on the array: one to narrow it and one to turn each lesson into JSX.

const lessons = [ { id: 'a1', title: 'JSX', done: true }, { id: 'b2', title: 'Props', done: false }, { id: 'c3', title: 'State', done: false }, ]; function Todo() { // TODO: Keep only the lessons not done yet. const open = lessons; return ( <ul> {/* TODO: Show one li per open lesson's title. */} {/* TODO: Key each li by a value from its lesson. */} </ul> ); }

Star Apples in the preview, press Reverse, and watch where the star lands.

Which value belongs to the fruit itself?

function Row({ name }) { const [on, setOn] = useState(false); const label = on ? 'Starred' : 'Star'; const flip = () => setOn(!on); return ( <li> {name} <button onClick={flip}>{label}</button> </li> ); }

import { useState } from 'react'; const start = [ { id: 'f1', name: 'Apples' }, { id: 'f2', name: 'Bananas' }, { id: 'f3', name: 'Cherries' }, ]; function Fruits() { const [fruits, setFruits] = useState(start); const reverse = () => setFruits([...fruits].reverse()); const rows = fruits.map((fruit, i) => ( // TODO: Key each row so its star stays with its fruit. <Row key={i} name={fruit.name} /> )); return ( <div> <button onClick={reverse}> Reverse </button> <ul>{rows}</ul> </div> ); }

Combine Activities 2 and 3: narrow `list`, map each item to a `Row`, and pick the field that is unique and never changes.

Then tick Milk in the preview and press Sort A-Z.

function Row({ name, qty }) { const [got, setGot] = useState(false); const label = got ? 'Got it' : 'Need'; const flip = () => setGot(!got); return ( <li> {name} x{qty} <button onClick={flip}>{label}</button> </li> ); }

import { useState } from 'react'; const start = [ { sku: 'mk1', name: 'Milk', qty: 2 }, { sku: 'br4', name: 'Bread', qty: 0 }, { sku: 'eg2', name: 'Eggs', qty: 2 }, { sku: 'ri7', name: 'Rice', qty: 1 }, ]; const byName = (a, b) => a.name.localeCompare(b.name); function Shopping() { const [list, setList] = useState(start); const sortList = () => setList([...list].sort(byName)); // TODO: Keep only items with a qty above 0. const needed = list; return ( <div> <button onClick={sortList}> Sort A-Z </button> <ul> {/* TODO: Show a Row for each needed item. */} {/* TODO: Key each Row so its tick follows it. */} </ul> </div> ); }

Quick reference Close Cheat sheet List rendering syntax from this topic, with generic examples Command or syntaxWhat it doesExample arr`.filter(`fn`)`Keeps the items that pass`books.filter(b => !b.read)` arr`.map(x => <li …/>)`Turns each item into an element`books.map(b => <li key={b.isbn}>{b.name}</li>)` `key={`value`}`Names a row: unique among siblings, stable across renders`key={b.isbn}` `x => (…)` or `x => { return …; }`Parentheses return the JSX; braces need `return``b => (<li key={b.isbn}>{b.name}</li>)`

## Sources

Official sources checked on 30 November and 2 December 2026.

- react.dev: Rendering lists (rendering data from arrays, filtering arrays of items, keeping list items in order with `key`, including index keys after a reorder and keys generated on the fly)

## Static interaction alternatives

### predict

Question: a list of Apples, Bananas and Cherries uses each row's index as its key, and each row has an input. A note is typed in the Apples row, then Apples is deleted. Where does the note go? Options: it disappears with Apples; it moves to the last row; React throws an error; it stays in row one, now beside Bananas. Answer: it stays in row one, beside Bananas. Key 0 still exists, so React keeps that row's input state and shows the new name.

### terminal

Editor activity: Todo.jsx holds three lessons, JSX (done), Props and State, each with an id, a title and done, and renders an empty ul. The task is to show only the lessons not done yet, one li per title, each keyed by a value from its lesson.

### terminal

Editor activity: Fruits.jsx renders Apples, Bananas and Cherries as Row components keyed by their position, with a Reverse button; each Row holds its own Star toggle. The task is to choose a key so that a starred fruit keeps its star after Reverse.

### terminal

Editor activity: Shopping.jsx holds Milk, Bread, Eggs and Rice, each with a sku, a name and a qty (Bread has qty 0), a Sort A-Z button and an empty ul; each Row holds its own Need toggle. The task is to show a Row only for items with a qty above 0, keyed so that a ticked item keeps its tick after Sort A-Z.
