# The event loop

## Objectives

- Predict the output order of synchronous code, promise callbacks and setTimeout callbacks
- Explain why a long synchronous task freezes the page

## Teaching

JavaScript on a page runs on one main thread: one line of work that does one thing at a time. The call stack holds what is running now. Timer callbacks and events wait in a task queue, and promise callbacks wait in the microtask queue.

The rule: run a task to completion, then drain all microtasks, then let the browser render if it needs to, then take the next task. Nothing interrupts running code.

You can now predict order by asking where each callback waits. Plain code finishes first, then every microtask, then one task at a time. A microtask queued during a microtask runs before any task, so endless microtasks would starve the page.

```
setTimeout(() => console.log("later"), 0);        // a task
Promise.resolve().then(() => console.log("soon")); // a microtask
```

Because one thread does everything, long synchronous work blocks the event loop. No timers run, no clicks are handled and nothing paints until it ends.

Splitting work into small pieces with `setTimeout` lets the loop breathe between chunks. Heavy calculations can also move to a Web Worker: a separate background thread that runs a script but cannot touch the page. `async` alone does not help: code with no `await` still runs without a break.

An `async` function runs normally until its first `await`, and `await` alone only waits on a promise, whose callback is a microtask. Every microtask runs before the next task, so a timer callback still has to wait. To give the loop a turn, make the function wait on something that finishes in a later task, such as a promise that a timer resolves. This one, for a loading message, is settled after 300 ms:

```
const shownLongEnough = new Promise((resolve) => {
  setTimeout(resolve, 300);
});
```

## Recap

- One thread runs a task to completion, then drains all microtasks, then may render, then takes the next task.
- Promise callbacks (`then`, `await` continuations) are microtasks; timer and event callbacks are tasks. So a promise callback runs before a timer set earlier.
- A long synchronous stretch freezes timers, clicks and painting. Split the work into chunks, or move heavy work to a Web Worker.
- `async` alone does not yield: only a task boundary, such as a timer, lets the loop run other tasks.

The Quick reference keeps this syntax handy.

## Cheat sheet

The queues after the plain code has ended.

Before stepping, say which queue the loop takes from next, and why.

Line 1 logs 1. setTimeout puts callback 2 in the task queue. then puts callback 3 in the microtask queue. Line 4 logs 4 and the stack empties. All microtasks run, logging 3. The next task runs, logging 2.

The space between the two `console.log` lines.

For each callback, ask which queue it must wait in, and which queue the loop empties first. The order of your two lines will not change their result.

console.log("start"); // TODO: Add a timer callback that logs // timeout. // TODO: Add a promise callback that logs // promise. console.log("end");

Between the two console.log lines, add a setTimeout callback that logs timeout, and a promise then callback that logs promise. The promise callback is a microtask, so it runs before the timer.

The readout after each run.

Compare the longest gap in each case with the 50 ms the timer asked for.

A 1.2 second synchronous loop stops the timer for about 1200 ms, and the page ignores input during that time. The same work split into chunks of about 20 ms with setTimeout keeps the longest gap near the 50 ms tick interval, at most about one chunk (20 ms) longer.

The line under the TODO, inside the loop.

Waiting on a promise that is already settled only queues a microtask. Wait on a promise that settles from a timer instead.

const rows = [10, 20, 30, 40]; setTimeout(() => console.log("tick"), 0); async function totalReport() { let sum = 0; for (const row of rows) { // TODO: Let the event loop run a task // before adding each row. sum += row; } return sum; } totalReport().then((sum) => console.log(sum));

Inside the loop, give the event loop a turn that lets a task run. A timer callback is a task, so the earlier tick timer runs before the total is logged.

Quick reference Close Cheat sheet Event loop order from this topic, with generic examples SyntaxWhat it doesExample Plain codeRuns now, on the call stack`console.log("a")` Promise callbacksMicrotask queue: all run after the current code, before the next task`p.then(fn)` Timer and event callbacksTask queue: one runs per turn of the loop`setTimeout(fn, 0)` Yielding between chunksSchedule the next chunk as a task so other tasks can run in between`setTimeout(next, 0)`

## Sources

Retrieved from these live sources on 2026-11-04.

- MDN: Using microtasks
- MDN: JavaScript execution model
- WHATWG HTML: Web application APIs

## Static interaction alternatives

### predict

Question: the code logs 1, schedules a timer with delay 0 that logs 2, schedules a promise callback that logs 3, then logs 4. In what order are the four numbers printed? Options: 1 2 3 4; 1 4 2 3; 1 3 2 4; 1 4 3 2. Answer: 1 4 3 2. Plain code finishes first, then the promise callback (a microtask), then the timer callback (a task).

### explore

Line 1 logs 1. setTimeout puts callback 2 in the task queue. then puts callback 3 in the microtask queue. Line 4 logs 4 and the stack empties. All microtasks run, logging 3. The next task runs, logging 2.

### terminal

Between the two console.log lines, add a setTimeout callback that logs timeout, and a promise then callback that logs promise. The promise callback is a microtask, so it runs before the timer.

### explore

A 1.2 second synchronous loop stops the timer for about 1200 ms, and the page ignores input during that time. The same work split into chunks of about 20 ms with setTimeout keeps the longest gap near the 50 ms tick interval, at most about one chunk (20 ms) longer.

### terminal

Inside the loop, give the event loop a turn that lets a task run. A timer callback is a task, so the earlier tick timer runs before the total is logged.
