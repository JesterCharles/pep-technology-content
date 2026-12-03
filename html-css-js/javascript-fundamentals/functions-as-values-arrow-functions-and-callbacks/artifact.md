# Functions as values: arrow functions and callbacks

## Objectives

- Store a function in a variable and pass it to another function as a callback
- Rewrite a function expression as an arrow function, including the concise body form
- Predict whether a callback runs immediately or later in a given call

## Teaching

A function is a value, so you can store it in a variable or pass it to another function. A function passed in this way is a callback: the receiver decides when to call it.

```
function applyOnce(fn, start) { return fn(start); }
const square = function (n) { return n * n; };
console.log(applyOnce(square, 3)); // 9: applyOnce calls square
```

A function written after `=` like `square` is a function expression.

Writing `square` hands over the function. Writing `square(3)` calls it now and hands over the result. Mixing these up is the most common callback bug.

Timers and click handlers take callbacks this way. Passing `handle()` where `handle` was meant is a bug reviewers catch often.

An arrow function is a shorter function expression. The parameters come first, then `=>`, then the body.

```
const area = (w, h) => w * h;       // concise: returns w * h
const log = (msg) => { console.log(msg); }; // block: no return value
```

A concise body has no braces and returns its expression automatically. With braces you must write `return` yourself. To return an object concisely, wrap it in parentheses: `() => ({ ok: true })`.

```
const half = function (n) { return n / 2; }; // before
const half = (n) => n / 2;                   // after
```

The function receiving your callback decides when it runs. Synchronous callbacks run during the call, before the next line: `forEach`, `map` and `sort` work this way.

Asynchronous callbacks run later, after the current code has finished. `setTimeout` runs its callback after a delay of at least the time given, even 0, and an event listener runs when the event happens, perhaps never.

A teammate expected this script to log A B C D. Interviewers show snippets like it too. Trace it line by line.

```
console.log("A");
setTimeout(() => console.log("B"), 0);
[1].forEach(() => console.log("C"));
console.log("D");
```

## Recap

- A function is a value: store it, pass it, or return it. A name without parentheses hands over the function; parentheses call it now.
- Arrow functions are the short form of a function expression; a concise body has no braces and returns its expression, while a block body needs `return`.
- The receiver decides timing: array methods call back during the call, while timers and listeners call back later.
- Pass the function itself to `setTimeout`; calling it inside the parentheses runs it immediately.

The Quick reference keeps this syntax handy.

## Cheat sheet

The `result` line.

Pass the name of your function without parentheses, because `applyTwice` is the one that calls it.

Another hint Hint 2 of 2 for Activity 2

The body of `applyTwice` near the top of the file.

Trace it by hand from 1: it calls your function once, then calls it again on that result.

function applyTwice(fn, start) { return fn(fn(start)); } // TODO: Store a function that returns // its argument plus 5. const addFive = ___; // TODO: Pass it to applyTwice, starting // from 1. const result = ___; console.log(result);

Store a function that adds 5, hand the function itself to applyTwice with a start of 1, and log the result. Starting from 1, two calls give 6 then 11.

The `double` definition.

Delete the word `function`, put `=>` after the parameter list, then keep only the expression that follows `return`.

// TODO: Rewrite double as a concise arrow. const double = function (n) { return n * 2; }; // TODO: Rewrite isLong as a concise arrow. const isLong = function (text) { return text.length > 5; }; console.log(double(4)); console.log(isLong("callback"));

Rewrite each function expression using an arrow, keeping only the returned expression as the body. The output stays 8, then true.

The row with `setTimeout`.

Consider what the current code must finish first. A delay of zero does not change the order rule on this page.

- `[1, 2].forEach(cb)`: during the call. `forEach` calls the callback for each item before it returns.
- `setTimeout(cb, 0)`: later. Even at 0 ms it waits until the current code has finished.
- `button.addEventListener("click", cb)`: later. It only registers the callback; it runs on each click.
- `[3, 1].map(cb)`: during the call. `map` builds its result by calling the callback before it returns.

The `setTimeout` line.

Look at what is inside the parentheses: `setTimeout` needs a function to call later, and that line runs `greet` straight away instead.

function greet(name) { console.log("Hello, " + name); } console.log("loading"); // TODO: Make greet run from the timer, // after ready. setTimeout(greet("Ada"), 0); // TODO: Run it: Hello, Ada prints last. console.log("ready");

The timer must be handed a function to call later, so greet("Ada") runs after the rest of the script. The output order is loading, ready, then Hello, Ada.

Quick reference Close Cheat sheet Function and callback syntax from this topic, with generic examples SyntaxWhat it doesExample `(`x`) =>`exprA concise arrow: returns its expression`(n) => n + 1` `(`x`) => { return`expr`; }`A block arrow: needs `return``(n) => { return n + 1; }` `() => ({`key`:`value`})`A concise arrow that returns an object: wrap it in parentheses`() => ({ ok: true })` list`.map(`f`)` vs f`()`The first passes the function; the second calls it now`prices.map(round)` `setTimeout(`fn`,`ms`)`Runs a callback later, after at least that many milliseconds`setTimeout(save, 500)`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Callback function
- MDN: Functions guide
- MDN: Arrow function expressions

## Static interaction alternatives

### predict

Question: line 4 assigns shout to speak without parentheses; what does line 5 print? function shout(text) { return text.toUpperCase(); } const speak = shout; console.log(speak("hi"), typeof speak); Options: HI string; it throws because shout was called with no argument; undefined function; HI function. Answer: HI function. Without parentheses, shout is the function itself, so speak refers to it and calling speak runs the same code.

### terminal

Store a function that adds 5, hand the function itself to applyTwice with a start of 1, and log the result. Starting from 1, two calls give 6 then 11.

### terminal

Rewrite each function expression using an arrow, keeping only the returned expression as the body. The output stays 8, then true.

### explore

- `[1, 2].forEach(cb)`: during the call. `forEach` calls the callback for each item before it returns.
- `setTimeout(cb, 0)`: later. Even at 0 ms it waits until the current code has finished.
- `button.addEventListener("click", cb)`: later. It only registers the callback; it runs on each click.
- `[3, 1].map(cb)`: during the call. `map` builds its result by calling the callback before it returns.

### terminal

The timer must be handed a function to call later, so greet("Ada") runs after the rest of the script. The output order is loading, ready, then Hello, Ada.
