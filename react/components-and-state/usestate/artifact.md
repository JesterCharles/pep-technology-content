# useState

## Objectives

- Add a state variable with useState and update it from an event handler
- Explain why changing a regular local variable does not update the screen while setting state does
- Predict the rendered value after several setter calls in one event handler, and use an updater function when the next state depends on the previous one

## Teaching

A local variable fails twice: changing it does not ask React for a render, and each render runs the function again, so the variable starts from scratch. State fixes both. React keeps the value between renders, and calling its setter, the function that changes it, asks for a new render.

| Value | Survives a re-render? | Asks for a re-render? |
| --- | --- | --- |
| Plain variable (`let`) | No: it starts again each render | No: changing it draws nothing |
| State (`useState`) | Yes: React keeps it | Yes: calling the setter does |

Call `useState` at the top of a component. It returns the current value and a setter, which you name with array destructuring:

```
import { useState } from 'react';

function Greeting() {
  const [name, setName] = useState('Ada');
  function handleClick() {
    setName('Grace');
  }
  return <button onClick={handleClick}>Hi {name}</button>;
}
```

Pass handlers as functions: `onClick={handleClick}`, not `onClick={handleClick()}`, which would run during render. Each copy of a component on the screen keeps its own state.

Each render has a snapshot of its state. Inside one event handler, `score` does not change, so `setScore(score + 1)` written three times sets the same value three times. A setter call queues an update, and what you pass decides how it uses the queue:

| Call | What it passes | In the queue |
| --- | --- | --- |
| `setCount(count + 1)` | A plain value worked out from this render's snapshot | Every such call in one handler sets the same value |
| `setCount(c => c + 1)` | An updater function | Gets the latest queued value and builds on it |
| `setCount(0)` | A plain value | Replaces whatever is queued; fine when the next value does not depend on the last |

React works through the queue on the next render; only then does the screen change.

A handler can call another function that sets state. Each call still reads this render's snapshot.

## Recap

- Declare state with `useState` and call its setter from a handler.
- Pass an updater when the next value depends on the last.
- Set a plain value when it does not.

The Quick reference keeps this syntax handy.

## Cheat sheet

Click the button in the preview first. Then start at `let likes = 0;`.

Declare state in the same shape as the `name` example, and call its setter where the variable was changed.

import { useState } from 'react'; function Likes() { // TODO: Keep the count in state, from 0. let likes = 0; function handleClick() { // TODO: Add 1 to the count on screen. likes = likes + 1; } return ( <button onClick={handleClick}> Likes: {likes} </button> ); }

Start at the three setter calls inside `addThree`.

Each call uses the same snapshot value. Change what you pass so that each call receives the latest queued value instead of reading the snapshot.

import { useState } from 'react'; function Score() { const [score, setScore] = useState(0); function addThree() { // TODO: Make one press add 3 in total. setScore(score + 1); setScore(score + 1); setScore(score + 1); } return ( <button onClick={addThree}> Score: {score} </button> ); }

`addTwo` calls `addOne` twice in one handler.

Ask what `reps` is during both calls.

import { useState } from 'react'; function Reps() { // TODO: Keep the count in state, from 0. let reps = 0; function addOne() { // TODO: Add 1 so two calls in a row add 2. reps = reps + 1; } function addTwo() { addOne(); addOne(); } function reset() { // TODO: Set the count back to 0. } return ( <div> <p>Reps: {reps}</p> <button onClick={addOne}> +1 </button> <button onClick={addTwo}> +2 </button> <button onClick={reset}> Reset </button> </div> ); }

Quick reference Close Cheat sheet useState syntax from this topic, with generic examples Command or syntaxWhat it doesExample `const [`v`,`setV`] = useState(`init`)`Declares state: the current value and its setter`const [name, setName] = useState('Ada');` setV`(`next`)`Sets the next value and asks for a render`setName('Grace');` setV`(`prev`=>`next`)`Updater: builds on the latest queued value`setTotal(t => t + price);` `onClick={`fn`}`Passes the handler; React calls it on click`<button onClick={handleSend}>`

## Sources

Official sources checked on 30 November and 2 December 2026.

- react.dev: State: a component's memory (when a regular variable isn't enough, adding a state variable, state is isolated and private)
- react.dev: State as a snapshot (setting state triggers renders, state over time)
- react.dev: Queueing a series of state updates (updating the same state several times, replacing state after updating it)
- react.dev: useState (reference, usage, troubleshooting "Too many re-renders")

## Static interaction alternatives

### predict

Question: Counter keeps its count in a plain variable that starts at 0, and its click handler adds 1 to it. What does the button show after three clicks? Options: 0; 1; 3; an error. Answer: 0. Changing a local variable triggers no re-render, and any later render would start again from 0.

### terminal

Editor activity: Likes.jsx keeps the like count in a plain variable that starts at 0, and its click handler adds 1 to that variable, so the button keeps reading Likes: 0. The task is to keep the count in state, starting at Likes: 0, so that each click adds 1 on screen. The check clicks the button twice and expects Likes: 2.

### terminal

Editor activity: Score.jsx calls setScore(score + 1) three times in one click handler, and one press shows Score: 1. The task is to keep the three calls and make one press take Score: 0 to Score: 3.

### terminal

Editor activity: Reps.jsx shows Reps: 0 with +1, +2 and Reset buttons. The count is a plain variable, +2 calls the +1 function twice, and Reset does nothing yet. The task is to keep the count in state from 0, make +1 add 1 and +2 add 2, and make Reset set the count back to 0.
