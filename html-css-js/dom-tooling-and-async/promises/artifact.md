# Promises

## Objectives

- Describe the pending, fulfilled and rejected states of a promise
- Chain then calls and handle a rejection with catch
- Run independent promises together with Promise.all and predict how one rejection affects it

## Teaching

A promise stands for a result that may not exist yet. It starts pending, then settles (finishes) once as either fulfilled with a value or rejected with a reason. Once settled, it never changes.

`then` registers what to do on fulfilment, and `catch` what to do on rejection.

`then` returns a new promise, so calls chain. Whatever a callback returns becomes the next value; if it returns a promise, the chain waits for it.

```
load()
  .then((order) => order.total)
  .then((total) => console.log(total))
  .catch((err) => console.log(err.message));
```

A rejection skips ahead to the next `catch`, and a thrown error inside `then` becomes a rejection too. Without a `catch`, you get an unhandled rejection.

A missing final `catch` is a common review comment.

`Promise.all` takes promises and returns one. It fulfills with an array of results in input order, not completion order, once all have fulfilled. It rejects as soon as any one rejects, with that reason. The others still run, but their results are ignored.

`Promise.allSettled` waits for all and reports each outcome.

When several lookups run together, one rejection can make the whole group fail and hide the results that did arrive. When partial results still matter, you want the group to wait for every promise and hand back what happened to each, whether it was fulfilled or rejected.

## Recap

- A promise is pending, then settles once as fulfilled or rejected; later settle calls are ignored.
- `then` returns a new promise, so a chain passes each returned value along, and a `catch` handles a rejection from any earlier step.
- `Promise.all` gives results in input order and rejects on the first failure; use it when you need every result.
- `Promise.allSettled` waits for everything and reports each outcome, so one failure does not hide the rest.

The Quick reference keeps this syntax handy.

## Cheat sheet

The three buttons at the top of the promise panel.

Settling a promise twice is the interesting case, so press a second settle button before creating a new promise.

A new promise is pending. resolve makes it fulfilled and runs the then handler. reject makes a new promise rejected and runs the catch handler. Calling either again after settling has no effect.

The first `.then` of the first chain.

The callback receives a user object and returns only the part the next step needs.

Another hint Hint 2 of 2 for Activity 3

The `.catch` calls.

The callback receives the rejection reason, an `Error`. Log the property that holds its text.

// TODO: Fill each blank so a step returns // the name, and the next logs it. // TODO: Fill each catch blank so a failure // logs its message. getUser(1) .then(___) .then(___) .catch(___); getUser(99) .then(___) .then(___) .catch(___);

In each chain, the first then returns user.name, the second logs it, and catch logs err.message. Output then shows Ada and User not found.

The readout after each run.

Compare the elapsed time with each delay, and see which results are present.

With no failures, Promise.all gives results in input order after about 300 ms. If orders rejects, it rejects at about 100 ms with that reason. allSettled waits about 300 ms and reports every outcome.

The line under the first TODO.

This call gives up at the first failure. Is there a combinator that waits for every outcome?

Another hint Hint 2 of 2 for Activity 5

The callback under the second TODO.

Each outcome is an object, not a user. Check its `status`, then read `value` or `reason`.

const calls = [getUser(1), getUser(99)]; // TODO: Wait for every lookup, even if // one of them rejects. Promise.all(calls) // TODO: Log each name, or the message // of each failed lookup. .then((results) => { results.forEach((r) => console.log(r.name)); });

Use Promise.allSettled(calls) so the rejection does not discard the other result. For each outcome, log value.name when its status is fulfilled and reason.message when it is rejected.

Quick reference Close Cheat sheet Promise syntax from this topic, with generic examples SyntaxWhat it doesExample p`.then(`fn`)`Runs fn with the fulfilment value; returns a new promise`load().then((x) => x.total)` p`.catch(`fn`)`Handles a rejection from any earlier step`load().catch((e) => e.message)` `Promise.all(`list`)`All results in input order, or the first rejection`Promise.all([a(), b()])` `Promise.allSettled(`list`)`Every outcome: status plus value or reason`Promise.allSettled([a(), b()])`

## Sources

Retrieved from these live sources on 2026-11-04.

- MDN: Using promises
- MDN: Promise

## Static interaction alternatives

### predict

Question: a promise already holds 1; code calls then to log value 1, and the next line logs after. In what order do they print? Options: value 1 then after; after then value 1; only after; it throws. Answer: after, then value 1. A then callback is always delayed until the current code finishes.

### explore

A new promise is pending. resolve makes it fulfilled and runs the then handler. reject makes a new promise rejected and runs the catch handler. Calling either again after settling has no effect.

### terminal

In each chain, the first then returns user.name, the second logs it, and catch logs err.message. Output then shows Ada and User not found.

### explore

With no failures, Promise.all gives results in input order after about 300 ms. If orders rejects, it rejects at about 100 ms with that reason. allSettled waits about 300 ms and reports every outcome.

### terminal

Use Promise.allSettled(calls) so the rejection does not discard the other result. For each outcome, log value.name when its status is fulfilled and reason.message when it is rejected.
