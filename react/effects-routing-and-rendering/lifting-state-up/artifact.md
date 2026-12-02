# Lifting state up

## Objectives

- Move state that two components need into their closest common parent and pass it down as props
- Pass an event handler prop so a child can ask the parent to change its state
- Keep a single source of truth by removing state that can be computed from props or other state

## Teaching

To lift state up:

1. Remove the state from the children.
2. Keep it in their closest common parent.
3. Pass each child what it needs as props.

A child can't change its parent's state directly. Instead the parent passes a function as a prop, an event handler prop named `onSomething` by convention, and the child calls it.

```
<Chip
  picked={size === 'M'}
  onPick={() => setSize('M')}
/>
```

Read the prop directly; copying it into the child's own state keeps a stale copy.

Keep one source of truth for each value. If a value can be calculated from props or other state, calculate it during render instead of storing a copy: a copy can disagree, a calculation can't.

| Value | Store it in state? | Why |
| --- | --- | --- |
| The list of drinks | Yes | Clicks change it |
| How many drinks | No | It is the list's length |
| The total price | No | It follows from the list and the prices |

```
const done = tasks.filter(t => t.done).length;
```

## Recap

- Lift shared state to the closest common parent and pass it down as props.
- Pass an `onSomething` handler so a child can ask for a change.
- Calculate what you can during render instead of storing it.

The Quick reference keeps this syntax handy.

## Cheat sheet

Click Show on both panels in the preview first.

Then give `Accordion` one value that says which panel is open.

import { useState } from 'react'; // TODO: Take open/closed and a show handler from props. function Panel({ title, children }) { const [open, setOpen] = useState(false); function show() { setOpen(true); } return ( <section> <h3>{title}</h3> {open ? ( <p>{children}</p> ) : ( <button onClick={show}> Show </button> )} </section> ); } function Accordion() { // TODO: Keep which panel is open; start with the first. return ( <main> <Panel title="Hours"> Open nine to five </Panel> <Panel title="Returns"> Within thirty days </Panel> </main> ); }

Start in `Cafe`: it is the closest parent of `Menu` and `Bill`.

Then ask which value `Bill` could calculate instead of keeping.

import { useState } from 'react'; const PRICES = { tea: 3, coffee: 4 }; const DRINKS = ['tea', 'coffee']; function Menu() { // TODO: Ask Cafe to add the drink instead. const [order, setOrder] = useState([]); function add(drink) { setOrder([...order, drink]); } return ( <div> {DRINKS.map(d => ( <button key={d} onClick={() => add(d)}> Add {d} </button> ))} </div> ); } function Bill() { // TODO: Work the total out from the order. const [total, setTotal] = useState(0); return <p>Total: ${total}</p>; } function Cafe() { // TODO: Keep the order here and share it. return ( <main> <Menu /> <Bill /> </main> ); }

Quick reference Close Cheat sheet Lifting state up, with generic examples Command or syntaxWhat it doesExample State in the closest common parentOne owner both children read from`const [size, setSize] = useState('M');` `<`Child value`={`v`}` onX`={`fn`} />`Passes a value and an event handler prop down`<Chip picked={size === 'M'} onPick={() => setSize('M')} />` Calculate during renderA value worked out from state is never stored`const done = tasks.filter(t => t.done).length;`

## Sources

Official sources checked on 2 December 2026.

- react.dev: Sharing state between components (lifting state up by example; a single source of truth for each state)
- react.dev: Choosing the state structure (avoid redundant state; don't mirror props in state)
- react.dev: Responding to events (passing event handlers as props; naming event handler props)

## Static interaction alternatives

### predict

Question: a help page renders two Panel components, titled Hours and Returns. Each Panel keeps its own open flag in state, starting false, and shows its title once open, or a Show button that sets the flag. You click Show on Hours, then on Returns. What is on screen? Options: only Returns is open; both are open; both are closed; an error, because two components cannot use the same state name. Answer: both are open. Each Panel owns its state and knows nothing about the other, so nothing closes Hours.

### terminal

Editor activity: Accordion.jsx has a Panel component that keeps its own open flag in state, starting false, and shows its paragraph once open or a Show button that sets the flag. Accordion renders two Panels, Hours and Returns, and keeps no state. Both panels start closed, and opening one never closes the other. The task is to make the accordion open one panel at a time, starting with Hours: Panel reads whether it is open from props and asks to be shown, and Accordion keeps which panel is open.

### terminal

Editor activity: Cafe.jsx prices tea at 3 dollars and coffee at 4. Menu keeps its own order list in state and shows an Add button for each drink; Bill keeps its own total in state, starting at 0, and shows Total: $0; Cafe renders Menu and Bill and keeps no state. Clicking Add changes only Menu's list, so the bill never changes. The task is to make each Add button ask Cafe to add the drink, have Cafe keep the order and share it, and have Bill work the total out from the order instead of storing it.
