# async and await

## Objectives

- Rewrite a then chain with async and await
- Handle a rejected await with try and catch
- Predict that an async function always returns a promise

## Teaching

`await` pauses the surrounding `async` function until a promise settles, then gives you the fulfilment value. Other code keeps running in the meantime; only this function waits.

```
async function total() {
  const order = await loadOrder();
  return order.total;
}
```

`await` works only inside `async` functions, and at the top level of a module. The result is the same promise machinery as `then`, written in straight lines.

When an awaited promise rejects, `await` throws at that line. Handle it with ordinary `try` and `catch`.

```
try {
  const order = await loadOrder();
  show(order);
} catch (err) {
  showError(err.message);
}
```

Keep `await` inside the `try`. If you return a promise without awaiting it, the `catch` will not see its rejection.

Two `await` lines in a row run one after another: the second call does not even start until the first finishes.

```
const a = await slow(300);  // starts after nothing
const b = await slow(200);  // starts after a finishes
const [c, d] = await Promise.all([slow(300), slow(200)]);
```

When the two do not depend on each other, start them together with `Promise.all` and await the combined promise.

A `try` block only catches what throws while it is running. A call that returns a promise without `await` comes back at once, the `try` finishes, and the rejection arrives later with nobody to catch it. The symptom is an error that escapes even though a `catch` is there.

## Recap

- An `async` function always returns a promise: a returned value fulfils it, and a thrown error rejects it.
- `await` pauses only its own function until the promise settles, then gives you the value; a rejection throws at that line.
- Wrap the `await` in `try`, with a `catch` that handles the failure. Returning a promise without `await` lets its rejection slip past the `try`.
- Two awaits in a row run one after another; `Promise.all` starts independent calls together, so the total is the slowest one.

The Quick reference keeps this syntax handy.

## Cheat sheet

The first line of `showName`.

Add the keyword that makes it return a promise, then put the user in a variable with `await`.

// TODO: Mark showName as async. function showName(id) { // TODO: Pause for the user here, then // return the upper-case name. return getUser(id) .then((user) => user.name) .then((name) => name.toUpperCase()); } showName(1).then((v) => console.log(v));

Mark showName async. Inside it, put await in front of getUser(id), then return the upper-case name, with no .then in the function. The last line stays as it is and logs ADA.

Inside `loadName`.

Write a `try` block containing the `await` and a return of the name. The `catch` block returns the fallback.

async function loadName(id) { // TODO: Add a try block that returns the // name of the awaited user. // TODO: Add a catch block that returns // "Unknown". } loadName(1).then((v) => { console.log(v); return loadName(99); }).then((v) => console.log(v));

Inside loadName, put the await inside a try block and return the user name from it. The catch block returns Unknown. Output then shows Ada, then Unknown.

The readout after each run.

Add up the two delays and compare that with the measured time for each button.

Two awaits in sequence take about 500 ms, the sum of the delays. Promise.all takes about 300 ms, the longest delay, because both started together.

The line under the first TODO.

Returning the promise hands it to the caller before the `try` can see it fail. What would make the failure happen where the `catch` can see it?

Another hint Hint 2 of 2 for Activity 5

The line under the second TODO.

The `catch` block runs when the awaited call rejects. What should it hand back?

async function sendNote(text) { try { // TODO: Make a failed post reach the // catch below. Return its // result when it works. return postData(text); } catch (err) { // TODO: Return null from here. } } sendNote("hi").then((r) => console.log(r));

Make a failed post reach the catch, and return null from the catch. Returning the promise as it is lets the rejection escape the try.

Quick reference Close Cheat sheet async and await syntax from this topic, with generic examples SyntaxWhat it doesExample `async function` name`() {}`A function that always returns a promise`async function getTotal() {}` `await` promisePauses this function, then gives the fulfilment value`const order = await fetchOrder()` `try { await ... } catch (err) {}`Handles a rejection thrown at the await`catch (err) { return []; }` `Promise.all([`a, b`])`Starts independent calls together; results in input order`await Promise.all([one(), two()])`

## Sources

Retrieved from these live sources on 2026-11-04.

- MDN: await
- MDN: async function

## Static interaction alternatives

### predict

Question: an async function returns the number 1, and the next line logs the call f(). What does it log? Options: 1; undefined; a promise already fulfilled with 1; a SyntaxError. Answer: a promise already fulfilled with 1. An async function always returns a promise.

### terminal

Mark showName async. Inside it, put await in front of getUser(id), then return the upper-case name, with no .then in the function. The last line stays as it is and logs ADA.

### terminal

Inside loadName, put the await inside a try block and return the user name from it. The catch block returns Unknown. Output then shows Ada, then Unknown.

### explore

Two awaits in sequence take about 500 ms, the sum of the delays. Promise.all takes about 300 ms, the longest delay, because both started together.

### terminal

Make a failed post reach the catch, and return null from the catch. Returning the promise as it is lets the rejection escape the try.
